"""GDB/MI2 controller for the local C++ project currently open in CodeStep."""
import os
from pathlib import Path
import queue
import re
import signal
import subprocess
import threading
import time

WIN = os.name == 'nt'
LIMIT = 65536
# Keep debugger traffic separate from the student's stdin/stdout on both
# native GDB and MinGW GDB. The student's files and line numbers stay intact.
_STREAMS = r'''
#include <cstdio>
#include <cstdlib>
#ifndef _WIN32
#include <sys/resource.h>
#endif
namespace {
struct Streams {
    Streams() {
#ifndef _WIN32
        struct rlimit cap = {1048576, 1048576};
        setrlimit(RLIMIT_FSIZE, &cap);
#endif
        if (!std::freopen(".stdin", "rb", stdin)
                || !std::freopen(".stdout", "wb", stdout)
                || !std::freopen(".stderr", "wb", stderr))
            std::exit(125);
        std::setvbuf(stdout, nullptr, _IONBF, 0);
    }
} streams;
}
'''
# GDB's MI strings contain C escapes, including octal UTF-8 bytes.
_QUOTED = rb'"(?:[^"\\]|\\.)*"'
_PAIR = re.compile(rb'([\w-]+)=(' + _QUOTED + rb')')
_RECORD = re.compile(rb'\{((?:[^"{}]|' + _QUOTED + rb')*)\}')
_ESC = re.compile(rb'\\([0-7]{1,3}|.)')


def _unescape(m):
    ch = m[1]
    if ch.isdigit() and ch[:1] in b'01234567':
        return bytes([int(ch, 8) & 255])
    return {b'n': b'\n', b'r': b'\r', b't': b'\t'}.get(ch, ch)


def _fields(raw):
    return {key.decode(): _ESC.sub(_unescape, val[1:-1]).decode('utf-8', 'replace')
            for key, val in _PAIR.findall(raw)}


def _records(raw):
    return [_fields(record) for record in _RECORD.findall(raw)]


def _reader(stream, events):
    try:
        for line in iter(lambda: stream.readline(1048576), b''):
            if line.startswith((b'^', b'*stopped')):
                events.put(('mi', line))
    finally:
        events.put(('exit', None))


class _Stopped(Exception):
    pass


def run(req, events, folder, paths, send):
    root, files = Path(folder), req['files']
    if not paths.get('cpp') or not paths.get('gdb'):
        return send('error', 'C++ 디버깅에는 g++과 GDB가 필요해요. 설치 상태를 확인하세요.')
    prog = 'project.exe' if WIN else 'project'
    args = [str(paths['cpp']), '-std=c++20', '-O0', '-g', '-gdwarf-4', '-fmax-errors=5',
            '-fdiagnostics-color=never', '-finput-charset=UTF-8', '-fexec-charset=UTF-8',
            '.streams.cpp', req['entry'], *[f for f in files if f != req['entry'] and f.endswith('.cpp')],
            '-o', prog]
    env = {k: v for k, v in os.environ.items() if k.upper() in
           ('PATH', 'SYSTEMROOT', 'WINDIR', 'COMSPEC', 'PATHEXT')}
    env.update(HOME=folder, TMPDIR=folder, TEMP=folder, TMP=folder, LANG='C.UTF-8',
               LC_ALL='C.UTF-8', DEBUGINFOD_URLS='')
    if WIN:
        env['PATH'] = str(Path(paths['cpp']).parent) + os.pathsep + env.get('PATH', '')
    (root/'.streams.cpp').write_text(_STREAMS, encoding='ascii')
    (root/'.stdin').write_bytes(req.get('input', '').encode())
    logs = [root/'.stdout', root/'.stderr']
    proc = job = None
    deadline = time.monotonic() + 25

    def start(argv, inp, out):
        nonlocal proc, job
        proc = subprocess.Popen(argv, stdin=inp, stdout=out, stderr=subprocess.STDOUT,
                                env=env, cwd=folder, start_new_session=not WIN,
                                creationflags=subprocess.CREATE_NO_WINDOW if WIN else 0)
        if WIN:
            from debug37 import winjob
            job = winjob(proc)

    def close():
        nonlocal proc, job
        if proc is None:
            return
        if job:
            api, handle = job
            api.TerminateJobObject(handle, 1)
            api.CloseHandle(handle)
            job = None
        elif not WIN:
            try:
                os.killpg(proc.pid, signal.SIGKILL)
            except ProcessLookupError:
                pass
        if proc.poll() is None:
            proc.kill()
        proc.wait()
        if proc.stdin:
            proc.stdin.close()
        if proc.stdout:
            proc.stdout.close()
        proc = None

    def output():
        chunks = []
        for f in logs:
            if f.is_file():
                with f.open('rb') as stream:
                    chunks.append(stream.read(LIMIT+1))
        return b''.join(chunks)[:LIMIT].decode('utf-8', 'replace').replace('\r\n', '\n')

    def receive(paused=False, building=False):
        while True:
            if not paused:
                if time.monotonic() > deadline:
                    raise TimeoutError('빌드 시간이 25초를 넘었어요.' if building else
                                       '실행 시간이 5초를 넘었어요. 반복문을 확인하세요.')
                if sum(f.stat().st_size for f in logs if f.exists()) > LIMIT:
                    raise ValueError('출력과 오류 메시지가 합계 64KB를 넘었어요.')
            try:
                kind, msg = events.get(timeout=None if paused else 0.04)
            except queue.Empty:
                if building and proc.poll() is not None:
                    return
                continue
            if kind == 'eof' or (kind == 'cmd' and msg.get('cmd') == 'stop'):
                raise _Stopped()
            if kind == 'exit':
                raise ValueError('GDB 연결이 종료됐어요. 디버거 설치 상태를 확인하세요.')
            if kind == 'mi' or (paused and msg.get('cmd') in ('step', 'continue')):
                return msg

    def ask(cmd):
        proc.stdin.write(cmd.encode('ascii') + b'\n')
        proc.stdin.flush()
        response = receive()
        if response.startswith(b'^error'):
            raise ValueError(_fields(response).get('msg', 'GDB 명령을 처리하지 못했어요.'))
        return response

    points = set()

    def update(msg, initial=False):
        nonlocal points
        if not initial and 'breakpoints' not in msg:
            return
        requested = msg.get('breakpoints') or {}
        new = {(f, line) for f in files for line in requested.get(f, [])
               if type(line) is int and 1 <= line <= 64001}
        if len(new) > 256:
            raise ValueError('C++ 중단점을 256개 이하로 줄여 주세요.')
        if points != new:
            if points:
                ask('-break-delete')
            for f, line in sorted(new):
                ask(f'-break-insert {f}:{line}')
            points = new
        if initial and not points:
            ask('-break-insert -t main')

    def location(frame):
        name = frame.get('file', '').replace('\\', '/').rsplit('/', 1)[-1]
        line = int(frame.get('line', 0))
        if name in files and 0 < line <= files[name].count('\n')+1:
            return name, line
        return None

    try:
        with (root/'.build').open('wb') as diag:
            start(args, subprocess.DEVNULL, diag)
            receive(building=True)
            failed = proc.returncode
            close()
        if failed:
            with (root/'.build').open('rb') as diag:
                return send('error', diag.read(LIMIT).decode('utf-8', 'replace') or 'C++ 빌드 실패')
        deadline = time.monotonic()+10
        start([str(paths['gdb']), '-nx', '-q', '--interpreter=mi2'], subprocess.PIPE, subprocess.PIPE)
        threading.Thread(target=_reader, args=(proc.stdout, events), daemon=True).start()
        for setting in ('confirm off', 'pagination off', 'auto-load off', 'print elements 8',
                        'print repeats 3', 'print max-depth 2', 'auto-solib-add off'):
            ask('-gdb-set '+setting)
        if not WIN:
            ask('-gdb-set disable-randomization off')
        ask('-file-exec-and-symbols ./'+prog)
        update(req, True)
        action = '-exec-run'
        deadline = time.monotonic()+5
        while True:
            ask(action)
            stopped = receive()
            info = _fields(stopped)
            reason = info.get('reason')
            if reason == 'exited-normally':
                return send('done', output())
            if reason in ('signal-received', 'exited-signalled', 'exited'):
                detail = info.get('signal-name', info.get('exit-code', reason))
                return send('error', output() + '\nC++ 실행 중단 · ' + detail)
            frames = _records(ask('-stack-list-frames 0 19'))
            loc = location(frames[0]) if frames else None
            if not loc:
                # A source step can enter the standard library. Run back to a project frame.
                action = '-exec-finish' if any(map(location, frames)) else '-exec-continue'
                continue
            name, line = loc
            stack = []
            for frame in frames:
                pos = location(frame)
                if pos:
                    stack.append(f"{frame.get('func','?')[:90]} · {pos[0]}:{pos[1]}")
            values = {}
            for row in _records(ask('-stack-list-variables --all-values')):
                key = row.get('name', '')
                if not key or key.startswith('__') or key in values:
                    continue
                values[key[:80]] = row.get('value', '—')[:200]
                if len(values) == 32:
                    break
            send('paused', output(), file=name, line=line, locals=values, stack=stack)
            msg = receive(paused=True)
            deadline = time.monotonic()+5
            update(msg)
            action = '-exec-step' if msg['cmd'] == 'step' else '-exec-continue'
    except _Stopped:
        send('stopped', output())
    except (ValueError, OSError) as exc:
        send('error', output() + '\n' + str(exc))
    finally:
        close()
