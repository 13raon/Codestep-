"""Run the learner's Node entry point with a local Inspector worker preloaded."""
import json
import os
from pathlib import Path
import queue
import signal
import subprocess
import threading
import time

import debug37
import project37


def _capture(stream, events):
    try:
        while True:
            data = os.read(stream.fileno(), 8192)
            if not data:
                break
            events.put(('jsout', data))
    finally:
        events.put(('jsexit', None))


def _drive(argv, root, events, send, req=None):
    env = {k: os.environ[k] for k in ('PATH', 'LANG', 'SystemRoot', 'WINDIR', 'COMSPEC', 'PATHEXT') if k in os.environ}
    env.update(HOME=str(root), TMPDIR=str(root), TMP=str(root), TEMP=str(root))
    files = req['files'] if req else {}
    note = root / '.cs41-paused'
    reply = root / '.cs41-command'
    points = None

    def publish(value):
        temp = root / '.cs41-writing'
        temp.write_text(json.dumps(value), encoding='utf-8')
        temp.replace(reply)

    if req:
        points = debug37.point_map(req, files)
        publish(dict(entry=req['entry'], names=list(files), breakpoints=points))
    stdin = root / '.cs41-input'
    stdin.write_bytes((req or {}).get('input', '').encode('utf-8'))
    with stdin.open('rb') as source:
        proc = subprocess.Popen(argv, cwd=root, env=env, stdin=source,
                                stdout=subprocess.PIPE, stderr=subprocess.STDOUT,
                                start_new_session=os.name != 'nt')
    job = None
    output = bytearray()

    def text():
        return output.decode('utf-8', 'replace').replace(str(root)+os.sep, '')

    try:
        if os.name == 'nt':
            job = debug37.winjob(proc)
        threading.Thread(target=_capture, args=(proc.stdout, events), daemon=True).start()
        deadline = time.monotonic() + (debug37.SECONDS if req else 25)
        while True:
            if deadline and time.monotonic() >= deadline:
                send('error', text()+ ('\n실행 시간이 5초를 넘었어요. 반복문을 확인하세요.' if req else '\n타입 검사 시간이 초과됐어요.'))
                return False
            try:
                kind, data = events.get(timeout=.025 if deadline else None)
            except queue.Empty:
                if not req or not note.exists():
                    continue
                pause = json.loads(note.read_bytes())
                note.unlink()
                if pause.get('error'):
                    send('error', text()+'\n'+pause['error'])
                    return False
                if pause['file'] not in files:
                    raise ValueError('실행 위치에 해당하는 파일이 없습니다.')
                deadline = None
                send('paused', text(), file=pause['file'], line=pause['line'],
                     locals=pause['locals'], stack=pause['stack'])
                continue
            if kind == 'eof':
                return False
            if kind == 'jsout':
                output.extend(data)
                if len(output) > debug37.LIMIT:
                    send('error', '출력과 오류 메시지가 합계 64KB를 넘었어요.')
                    return False
            if kind == 'jsexit':
                result = proc.wait(timeout=1)
                if result:
                    send('error', text() or '종료 코드 '+str(result))
                    return False
                if req:
                    send('done', text())
                return True
            if kind == 'cmd':
                cmd = data.get('cmd')
                if cmd == 'stop':
                    send('stopped', text())
                    return False
                if not deadline and cmd in ('step', 'continue'):
                    if 'breakpoints' in data:
                        points = debug37.point_map(data, files)
                    publish(dict(cmd=cmd, breakpoints=points))
                    deadline = time.monotonic() + debug37.SECONDS
    finally:
        if job:
            api, handle = job
            api.TerminateJobObject(handle, 1)
            api.CloseHandle(handle)
        elif os.name != 'nt':
            try:
                os.killpg(proc.pid, signal.SIGKILL)
            except ProcessLookupError:
                pass
        if proc.poll() is None:
            proc.kill()
        proc.wait()
        proc.stdout.close()


def run(req, events, folder, paths, send):
    root = Path(folder).resolve()
    tool = str(paths['node'])
    check = Path(paths['check']).resolve()
    entry = req['entry']
    if req['lang'] == 'ts':
        (root / '.codestep.d.ts').write_text(project37._TS_TYPES, encoding='utf-8')
        # Reuse the exact build options from the project runner, adding source maps.
        build = project37._TSC.replace('const options = {', 'const options = { sourceMap: true,', 1)
        if not _drive([tool, '--no-warnings', '-e', build, str(check/'typescript.js'),
                       '.codestep.d.ts', *req['files']], root, events, send):
            return
        entry = Path(entry).stem+'.js'
    _drive([tool, '--no-warnings', '--enable-source-maps',
            str(check/'js41.cjs'), entry], root, events, send, req)
