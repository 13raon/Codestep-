"""Launch our JDI helper for a single trusted learner project."""
import base64
import json
import os
from pathlib import Path
import queue
import signal
import subprocess
import threading
import time

from debug37 import winjob, point_map


def run(req, events, folder, paths, send):
    windows = os.name == 'nt'
    java = Path(paths['java']) / 'bin' / ('java.exe' if windows else 'java')
    entry = Path(req['entry']).stem
    files = req['files']
    (Path(folder) / '.stdin41').write_bytes(req.get('input', '').encode('utf-8'))
    args = [str(java), '-Xmx192m', '-Duser.language=en', '-Dfile.encoding=UTF-8',
            '-Dstdout.encoding=UTF-8', '-Dstderr.encoding=UTF-8',
            '-cp', str(paths['check']), 'Debug41', entry, *files]
    env = {k: os.environ[k] for k in ('PATH','LANG','SystemRoot','WINDIR','COMSPEC','PATHEXT') if k in os.environ}
    env.update(HOME=folder, TMPDIR=folder, TMP=folder, TEMP=folder)
    p = subprocess.Popen(args, stdin=subprocess.PIPE, stdout=subprocess.PIPE,
                         stderr=subprocess.STDOUT, cwd=folder, env=env, start_new_session=not windows)
    job = None
    captured = bytearray()
    points = point_map(req,files)
    done = threading.Event()

    def read():
        # Relay commands and output in order. A stalled UI must not block cleanup.
        while not done.is_set():
            line = p.stdout.readline(262144)
            msg = ('java41', line)
            while not done.is_set():
                try:
                    events.put(msg, timeout=0.1)
                    break
                except queue.Full:
                    continue
            if not line:
                return

    def write(cmd):
        lines = [cmd] + [f'{f}:{line}' for f, rows in points.items() for line in rows]
        p.stdin.write(('\t'.join(lines)+'\n').encode('ascii'))
        p.stdin.flush()

    def output():
        return captured.decode('utf-8','replace').replace(folder+os.sep,'').replace('\r\n','\n')

    try:
        if windows:
            job = winjob(p)
        reader = threading.Thread(target=read, daemon=True)
        reader.start()
        write('start')
        deadline = time.monotonic()+25
        while True:
            kind,data=events.get(timeout=None if deadline is None else max(0, deadline-time.monotonic()))
            if kind == 'eof':
                return
            if kind == 'cmd':
                cmd = data.get('cmd')
                if cmd == 'stop':
                    return send('stopped',output())
                if deadline is None and cmd in ('step','continue'):
                    if 'breakpoints' in data:
                        points=point_map(data,files)
                    write(cmd)
                    deadline=time.monotonic()+5
                continue
            if kind != 'java41':
                continue
            if not data:
                rc=p.wait(timeout=1)
                return send('error' if rc else 'done', output() or (f'종료 코드 {rc}' if rc else ''))
            try:
                record=json.loads(data[6:]) if data.startswith(b"@cs41 ") else {}
            except (ValueError,UnicodeError):
                record={}
            if not isinstance(record,dict):
                record={}
            if record.get('status')=='ready':
                deadline=time.monotonic()+5
            elif record.get('status')=='paused' and record.get('file') in files:
                deadline=None
                send(output=output(), **record)
            elif 'bytes' in record:
                captured.extend(base64.b64decode(record['bytes']))
            else:
                captured.extend(data)
            if len(captured)>65536:
                return send('error','출력과 오류 메시지가 합계 64KB를 넘었어요.')
    except (queue.Empty,subprocess.TimeoutExpired):
        return send('error',output()+'\nJava 디버깅 제한 시간을 넘었어요. 반복문 또는 빌드 상태를 확인하세요.')
    finally:
        done.set()
        if job:
            api,handle=job
            api.TerminateJobObject(handle,1)
            api.CloseHandle(handle)
        elif not windows:
            try:
                os.killpg(p.pid,signal.SIGKILL)
            except ProcessLookupError:
                pass
        elif p.poll() is None:
            subprocess.run(['taskkill','/T','/F','/PID',str(p.pid)], capture_output=True, timeout=3)
        if p.poll() is None:
            p.kill()
        p.wait()
        p.stdin.close()
        p.stdout.close()
