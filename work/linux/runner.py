"""Run trusted, locally authored practice code. This is not a security sandbox."""

import os
from pathlib import Path
import selectors
import shutil
import signal
import subprocess
import tempfile
import time


_RUN_SECONDS = 5
_BUILD_SECONDS = 25
_OUTPUT_BYTES = 64 * 1024


def _result(status, output):
    return {"status": status, "output": output}


def _execute(argv, folder, data, *, build=False):
    # Forking from WebKit inflates the child high-water mark before exec.
    # A separate, tiny time process measures only the actual submission.
    if build or not os.access('/usr/bin/time',os.X_OK):
        return _invoke(argv,folder,data,build=build)
    with tempfile.NamedTemporaryFile() as log:
        row=_invoke(['/usr/bin/time','-q','-f','%M','-o',log.name,'--',*argv],folder,data)
        raw=log.read(64).strip()
        if raw.isdigit() and int(raw)>0:row['peakKiB']=int(raw)
        return row


def _invoke(argv, folder, data, *, build=False):
    limit = _BUILD_SECONDS if build else _RUN_SECONDS
    streams = [bytearray(), bytearray()]
    remaining = _OUTPUT_BYTES
    env = {"PATH": "/usr/local/bin:/usr/bin:/bin", "LANG": "C.UTF-8",
           "HOME": folder, "TMPDIR": folder, "PYTHONIOENCODING": "utf-8"}
    with tempfile.TemporaryFile(dir=folder) as stdin, selectors.DefaultSelector() as selector:
        stdin.write(data.encode("utf-8"))
        stdin.seek(0)
        started = time.monotonic()
        proc = subprocess.Popen(argv, cwd=folder, env=env, stdin=stdin,
                                stdout=subprocess.PIPE, stderr=subprocess.PIPE,
                                start_new_session=True, shell=False)
        deadline = time.monotonic() + limit
        try:
            selector.register(proc.stdout, selectors.EVENT_READ, 0)
            selector.register(proc.stderr, selectors.EVENT_READ, 1)
            while selector.get_map():
                left = deadline - time.monotonic()
                if left <= 0:
                    raise subprocess.TimeoutExpired(argv, limit)
                for key, _ in selector.select(left):
                    chunk = os.read(key.fd, min(8192, remaining + 1))
                    if not chunk:
                        selector.unregister(key.fileobj)
                        continue
                    remaining -= len(chunk)
                    if remaining < 0:
                        return _result("error", "출력과 오류 메시지가 합계 64KB를 넘었어요. 반복문을 확인해 주세요.")
                    streams[key.data].extend(chunk)
            rc = proc.wait(timeout=max(0, deadline - time.monotonic()))
        except subprocess.TimeoutExpired:
            stage = "컴파일" if build else "실행"
            return _result("timeout", f"{stage} 시간이 {limit}초를 넘었어요.")
        finally:
            # Children may outlive the direct process, even on a successful exit.
            try:
                os.killpg(proc.pid, signal.SIGKILL)
            except ProcessLookupError:
                pass
            proc.wait()
            proc.stdout.close()
            proc.stderr.close()
    stdout, stderr = (b.decode("utf-8", errors="replace") for b in streams)
    if rc:
        return _result("error", (stderr or stdout or f"종료 코드 {rc}").replace(folder + "/", ""))
    return dict(_result("ok", stdout), ms=round((time.monotonic()-started)*1000,1))


def run(lang, source, inputs, node_path):
    """Return results in input order. Stop on the first build or runtime failure."""
    if lang not in ("py", "cpp", "js", "ts"):
        return [_result("error", "지원하지 않는 언어예요.")]
    if not inputs:
        return []
    results = []
    try:
        if lang in ("js", "ts"):
            tool = os.path.abspath(node_path) if node_path else shutil.which("node")
            label = "Node.js"
        else:
            label = "python3" if lang == "py" else "g++"
            tool = shutil.which(label, path="/usr/local/bin:/usr/bin:/bin")
        if not tool or not os.path.isfile(tool) or not os.access(tool, os.X_OK):
            return [_result("missing", f"{label} 실행 파일을 찾을 수 없어요. 설치 상태와 실행 권한을 확인해 주세요.")]
        with tempfile.TemporaryDirectory(prefix="codestep-") as folder:
            filename = {"cpp":"main.cpp", "py":"main.py", "js":"main.cjs", "ts":"main.ts"}[lang]
            (Path(folder) / filename).write_text(source, encoding="utf-8")
            if lang == "cpp":
                built = _execute([tool, "-std=c++20", "-O2", "-fmax-errors=5", filename, "-o", "solution"],
                                 folder, "", build=True)
                if built["status"] != "ok":
                    return [built]
                argv = [str(Path(folder) / "solution")]
            elif lang == "py":
                argv = [tool, "-I", "-B", "-X", "utf8", filename]
            else:
                argv = [tool, "--no-warnings"]
                if lang == "ts":
                    argv.append("--experimental-strip-types")
                argv.append(filename)
            for data in inputs:
                result = _execute(argv, folder, data)
                results.append(result)
                if result["status"] != "ok":
                    break
    except (OSError, UnicodeError) as err:
        results.append(_result("error", f"실행 환경을 준비하지 못했어요. {err}"))
    return results
