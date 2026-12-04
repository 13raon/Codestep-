"""CodeStep Python debugger. Run only trusted projects, as in the regular runner.

The long-lived controller owns the worker and its deadline. Only the worker
imports learner modules. A pause is a real stop in the worker's trace function.
"""
import itertools
import json
import os
from pathlib import Path
import queue
import re
import signal
import subprocess
import sys
import tempfile
import threading
import time
import traceback
import types

LIMIT = 65536
SECONDS = 5
WINDOWS = os.name == 'nt'


def validate(req):
    files = req.get('files')
    if not isinstance(files, dict) or not 1 <= len(files) <= 20 or req.get('entry') not in files:
        raise ValueError('실행할 Python 파일을 지정하세요.')
    seen = set()
    for name, value in files.items():
        if (not re.fullmatch(r'[A-Za-z_][A-Za-z0-9_-]{0,47}\.py', name)
                or re.fullmatch(r'(?:CON|PRN|AUX|NUL|COM[1-9]|LPT[1-9])\.py', name, re.I)
                or name.lower() in seen):
            raise ValueError('Python 파일 이름 또는 중복된 이름을 확인하세요.')
        seen.add(name.lower())
        if not isinstance(value, str) or len(value) > 64000:
            raise ValueError('한 파일에는 64,000자까지 작성할 수 있어요.')
    if sum(map(len, files.values())) > 256000 or not isinstance(req.get('input', ''), str) or len(req.get('input', '')) > 64000:
        raise ValueError('프로젝트는 총 256,000자, 입력은 64,000자 이내로 줄여 주세요.')


def preview(value, depth=0):
    # Do not run learner-defined __repr__ or consume iterators to show a value.
    kind = type(value)
    if kind in (str, bytes):
        return repr(value[:150])[:200] + ('…' if len(value) > 150 else '')
    if kind is int and value.bit_length() > 1024:
        return '<큰 정수>'
    if kind in (int, float, complex, bool, type(None)):
        return repr(value)
    if kind in (list, tuple, dict, set, frozenset):
        if depth >= 2:
            return f'<{kind.__name__} · {len(value)}>'
        left, right = {list:'[]', tuple:'()', dict:'{}', set:'{}', frozenset:'{}'}[kind]
        if not value and kind in (set, frozenset):
            return kind.__name__+'()'
        if kind is dict:
            parts = [preview(k, depth+1)+': '+preview(v, depth+1)
                     for k, v in itertools.islice(value.items(), 6)]
        else:
            parts = [preview(v, depth+1) for v in itertools.islice(value, 6)]
        if len(value) > 6:
            parts.append('…')
        text = left+', '.join(parts)+(',' if kind is tuple and len(value) == 1 else '')+right
        return text if len(text) <= 200 else text[:199]+'…'
    return '<'+kind.__name__[:80]+'>'


def worker():
    control = sys.stdin.detach()
    start = json.loads(control.readline())
    mark = start['mark'].encode('ascii')
    wire = sys.stdout.buffer
    # Project input is separate from debugger commands, even for stdin.buffer.
    source = tempfile.TemporaryFile()
    source.write(start['input'].encode('utf-8'))
    source.seek(0)
    import io
    sys.stdin = sys.__stdin__ = io.TextIOWrapper(source, encoding='utf-8')
    sys.stdout.reconfigure(encoding='utf-8', errors='replace', newline='\n')
    sys.stderr = sys.stdout
    here = os.getcwd()
    paths = {os.path.normcase(os.path.join(here, n)):n for n in start['names']}
    points = start['breakpoints']
    stepping = not any(points.values())

    def pause(frame, event, arg):
        nonlocal stepping, points
        name = paths.get(os.path.normcase(frame.f_code.co_filename))
        if not name:
            return None
        if event != 'line' or not (stepping or frame.f_lineno in points.get(name, ())):
            return pause
        values = {}
        for key, value in frame.f_locals.items():
            if not isinstance(key, str) or key.startswith('__') or type(value) in (
                    types.ModuleType, types.FunctionType, types.BuiltinFunctionType, type):
                continue
            values[key[:80]] = preview(value)
            if len(values) == 32:
                break
        chain = []
        cursor = frame
        while cursor is not None and len(chain) < 20:
            f = paths.get(os.path.normcase(cursor.f_code.co_filename))
            if f:
                chain.append(f'{f}:{cursor.f_lineno} · {cursor.f_code.co_name[:80]}')
            cursor = cursor.f_back
        record = dict(status='paused', file=name, line=frame.f_lineno, locals=values, stack=chain)
        wire.write(b'\n'+mark+json.dumps(record).encode('ascii')+b'\n')
        wire.flush()
        line = control.readline()
        if not line:
            os._exit(0)
        msg = json.loads(line)
        stepping = msg['cmd'] == 'step'
        points = msg['breakpoints']
        return pause

    entry = start['entry']
    path = os.path.join(here, entry)
    sys.path.insert(0, here)
    sys.argv = [path]
    main = types.ModuleType('__main__')
    main.__file__ = path
    sys.modules['__main__'] = main
    try:
        code = compile(Path(path).read_text(encoding='utf-8-sig'), path, 'exec')
        sys.settrace(pause)
        exec(code, main.__dict__)
    except SystemExit:
        raise
    except BaseException as exc:
        sys.settrace(None)
        traceback.print_exception(type(exc), exc, exc.__traceback__.tb_next)
        return 1
    finally:
        sys.settrace(None)
    return 0


def winjob(proc):
    # The worker blocks for its start request until after assignment.
    import ctypes as c
    from ctypes.wintypes import HANDLE, BOOL, DWORD
    api = c.WinDLL('kernel32')
    for name, args, ret in (
        ('CreateJobObjectW', [c.c_void_p, c.c_wchar_p], HANDLE),
        ('AssignProcessToJobObject', [HANDLE, HANDLE], BOOL),
        ('TerminateJobObject', [HANDLE, DWORD], BOOL),
        ('CloseHandle', [HANDLE], BOOL)):
        fn = getattr(api, name)
        fn.argtypes, fn.restype = args, ret
    handle = api.CreateJobObjectW(None, None)
    if handle:
        if api.AssignProcessToJobObject(handle, int(proc._handle)):
            return api, handle
        api.CloseHandle(handle)


def commands(events):
    # os.read keeps the GUI's stdin pipe interruptible at interpreter exit.
    buf = bytearray()
    try:
        while True:
            chunk = os.read(0, 8192)
            if not chunk:
                return
            buf.extend(chunk)
            if len(buf) > 5_000_000:
                return
            while b'\n' in buf:
                line, _, buf = buf.partition(b'\n')
                events.put(('cmd', json.loads(line)))
    finally:
        events.put(('eof', None))


def output_reader(stream, events):
    try:
        while True:
            line = stream.readline(262144)
            if not line:
                return
            events.put(('out', line))
    finally:
        events.put(('exit', None))


def point_map(req, files):
    raw = req.get('breakpoints') or {}
    return {n: sorted({i for i in raw.get(n, []) if type(i) is int and 1 <= i <= 64001})
            for n in files}


def send(status, output='', **extra):
    print(json.dumps(dict(status=status, output=output, **extra)), flush=True)


def session(req, events, folder):
    files = req['files']
    for name, text in files.items():
        (Path(folder)/name).write_text(text, encoding='utf-8')
    mark = ('@'+os.urandom(16).hex()+':').encode('ascii')
    points = point_map(req, files)
    env = {k:os.environ[k] for k in ('PATH','LANG','SystemRoot','WINDIR','COMSPEC','PATHEXT') if k in os.environ}
    env.update(HOME=folder, TMPDIR=folder, TMP=folder, TEMP=folder)
    proc = subprocess.Popen([sys.executable, '-I', '-B', '-u', '-X', 'utf8',
                             str(Path(__file__).resolve()), '--worker'],
                            stdin=subprocess.PIPE, stdout=subprocess.PIPE, stderr=subprocess.STDOUT,
                            start_new_session=not WINDOWS, cwd=folder, env=env)
    job = None
    captured = bytearray()

    def output():
        return captured.decode('utf-8', 'replace').replace(folder+os.sep, '')

    def write(msg):
        proc.stdin.write(json.dumps(msg).encode('ascii')+b'\n')
        proc.stdin.flush()

    try:
        if WINDOWS:
            job = winjob(proc)
        threading.Thread(target=output_reader, args=(proc.stdout, events), daemon=True).start()
        write(dict(mark=mark.decode(), names=list(files), input=req.get('input',''),
                   entry=req['entry'], breakpoints=points))
        deadline = time.monotonic()+SECONDS
        while True:
            remaining = deadline-time.monotonic() if deadline else None
            if remaining is not None and remaining <= 0:
                raise queue.Empty
            kind, data = events.get(timeout=remaining)
            if kind == 'eof':
                return
            if kind == 'cmd':
                cmd = data.get('cmd')
                if cmd == 'stop':
                    return send('stopped', output())
                if deadline is None and cmd in ('step', 'continue'):
                    if 'breakpoints' in data:
                        points = point_map(data, files)
                    write(dict(cmd=cmd, breakpoints=points))
                    deadline = time.monotonic()+SECONDS
            elif kind == 'exit':
                rc = proc.wait(timeout=1)
                return send('error' if rc else 'done', output() or (f'종료 코드 {rc}' if rc else ''))
            elif data.startswith(mark):
                # Strip the one protocol newline before the marker.
                if captured.endswith(b'\n'):
                    captured.pop()
                deadline = None
                send(output=output(), **json.loads(data[len(mark):]))
            else:
                captured.extend(data)
                if len(captured) > LIMIT+1:
                    return send('error', '출력과 오류 메시지가 합계 64KB를 넘었어요.')
    except (queue.Empty, subprocess.TimeoutExpired):
        send('error', output()+'\n실행 시간이 5초를 넘었어요. 반복문을 확인하세요.')
    finally:
        if job:
            api, handle = job
            api.TerminateJobObject(handle, 1)
            api.CloseHandle(handle)
        elif not WINDOWS:
            try:
                os.killpg(proc.pid, signal.SIGKILL)
            except ProcessLookupError:
                pass
        if proc.poll() is None:
            proc.kill()
        proc.wait()
        proc.stdin.close()
        proc.stdout.close()


def project_session(req, events):
    # The isolated Python host only imports helpers shipped beside this script.
    import shutil
    lib = Path(__file__).resolve().parent
    sys.path.insert(0, str(lib))
    sys.modules.setdefault('debug37', sys.modules[__name__])
    import project37
    issue = project37.validate(req)
    if issue:
        return send('error', issue)
    lang = req['lang']
    req['breakpoints'] = point_map(req, req['files'])
    root = lib.parent
    if WINDOWS:
        tools = root / 'mingw' / 'bin'
        os.environ['PATH'] = str(tools) + os.pathsep + os.environ.get('PATH','')
        paths = dict(cpp=tools/'g++.exe', gdb=tools/'gdb.exe', node=root/'node.exe',
                     java=root/'java17', check=root/'analysis')
    else:
        paths = dict(cpp=shutil.which('g++'), gdb=shutil.which('gdb'),
                     node=root/'node-22.22.0', java=root/'java17-33', check=lib)
    paths = {k:str(v) if v else '' for k,v in paths.items()}
    if lang == 'cpp':
        if not paths['cpp'] or not paths['gdb']:
            return send('error', 'C++ 디버깅에 필요한 g++와 GDB 설치를 확인하세요.')
        from cpp41 import run
    elif lang == 'java':
        from java41 import run
    elif lang in ('js','ts'):
        from js41 import run
    else:
        return send('error', '프로젝트 언어를 확인하세요.')
    with tempfile.TemporaryDirectory(prefix='codestep41-', ignore_cleanup_errors=True) as folder:
        project37.write_files(req, folder)
        run(req, events, folder, paths, send)


def main():
    events = queue.Queue(maxsize=64)
    threading.Thread(target=commands, args=(events,), daemon=True).start()
    kind, req = events.get()
    if kind == 'eof':
        return
    try:
        if req.get('lang', 'py') != 'py':
            return project_session(req, events)
        validate(req)
        with tempfile.TemporaryDirectory(prefix='codestep-dbg-') as folder:
            session(req, events, folder)
    except Exception as exc:
        send('error', '디버거를 시작하거나 실행하지 못했어요. '+str(exc))


if __name__ == '__main__':
    if '--worker' in sys.argv:
        sys.exit(worker())
    else:
        main()
