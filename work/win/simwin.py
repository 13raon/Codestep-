"""Trusted-code simulator bridge. The desktop host confirms execution first.

UTF-8 JSON lines on stdin: simStart, simTick, simStop (original UI requests).
stdout: {"sid": id, "value": ready/frame/error}. Stop is silent. EOF shuts down.
Each session has one worker so frames stay ordered while a stop can interrupt
a build or a blocked sketch. Process limits here do not provide a sandbox.
"""
import json
import os
from pathlib import Path
import queue
import shutil
import signal
import subprocess
import sys
import tempfile
import threading
import time

_WIN = os.name == "nt"
_LIMIT = 64 * 1024
_BUILD_TIMEOUT = 25
_STEP_TIMEOUT = 3
_BASE = Path(__file__).resolve().parent
_BIN = next((p / "mingw" / "bin" for p in (_BASE, _BASE.parent, Path(sys.executable).parent.parent)
             if (p / "mingw" / "bin" / "g++.exe").is_file()), None)
_PATH = os.environ.get("PATH", "")
if _BIN:
    _PATH = str(_BIN) + os.pathsep + _PATH

_job = None
if _WIN:
    try:
        import ctypes as ct
        from ctypes import wintypes as wt
    except ImportError:
        # Some minimal Windows compatibility layers omit OLE, which _ctypes
        # imports. Direct process termination still works without job objects.
        ct = None
if _WIN and ct is not None:
    _kernel = ct.WinDLL("kernel32", use_last_error=True)
    _job = _kernel.CreateJobObjectW
    _job.argtypes, _job.restype = [ct.c_void_p, wt.LPCWSTR], wt.HANDLE
    _attach = _kernel.AssignProcessToJobObject
    _attach.argtypes, _attach.restype = [wt.HANDLE, wt.HANDLE], wt.BOOL
    _end = _kernel.TerminateJobObject
    _end.argtypes, _end.restype = [wt.HANDLE, wt.UINT], wt.BOOL
    _release = _kernel.CloseHandle
    _release.argtypes, _release.restype = [wt.HANDLE], wt.BOOL


class Child:
    def __init__(self, argv, folder, compiling):
        env = os.environ.copy()
        env.update(PATH=_PATH, LANG="C.UTF-8", TEMP=folder, TMP=folder, TMPDIR=folder)
        self.proc = subprocess.Popen(
            argv, cwd=folder, shell=False, bufsize=0, env=env,
            creationflags=subprocess.CREATE_NO_WINDOW if _WIN else 0,
            start_new_session=not _WIN,
            stdin=subprocess.DEVNULL if compiling else subprocess.PIPE,
            stdout=subprocess.PIPE, stderr=subprocess.STDOUT)
        self.job = None
        if _job is not None:
            handle = _job(None, None)
            if handle:
                if _attach(handle, int(self.proc._handle)):
                    self.job = handle
                else:
                    _release(handle)
        self.closed = threading.Event()
        self.chunks = queue.Queue(maxsize=10)
        self.reader = threading.Thread(target=self._pump, daemon=True)
        self.reader.start()

    def _pump(self):
        # Windows selectors do not support subprocess pipes. Bound the backlog
        # even if a sketch prints continuously before the next sensor tick.
        while not self.closed.is_set():
            try:
                chunk = self.proc.stdout.read(8192)
            except (OSError, ValueError):
                chunk = b""
            while not self.closed.is_set():
                try:
                    self.chunks.put(chunk, timeout=0.1)
                    break
                except queue.Full:
                    pass
            if not chunk:
                break

    def read(self, deadline, compiling=False):
        output = bytearray()
        while not self.closed.is_set():
            try:
                chunk = self.chunks.get(timeout=max(0, deadline - time.monotonic()))
            except queue.Empty:
                raise RuntimeError("컴파일 시간이 25초를 넘었어요." if compiling else
                                   "보드가 3초 동안 응답하지 않았어요. 무한 반복을 확인해 주세요.") from None
            if not chunk:
                if compiling:
                    return output.decode("utf-8", "replace")
                raise RuntimeError("시뮬레이션이 응답을 보내기 전에 종료됐어요.")
            output.extend(chunk)
            if len(output) > _LIMIT:
                raise RuntimeError("출력이 64KB를 넘었어요. 출력 횟수를 줄여 주세요.")
            if not compiling and b"\n" in chunk:
                if output.find(b"\n") != len(output) - 1:
                    raise RuntimeError("한 단계에서 여러 응답이 도착했어요. Serial로 출력해 주세요.")
                return bytes(output)
        raise RuntimeError("시뮬레이션이 중단됐어요.")

    def close(self):
        if self.closed.is_set():
            return
        self.closed.set()
        try:
            self.chunks.put_nowait(b"")
        except queue.Full:
            pass
        if self.job:
            _end(self.job, 1)
            _release(self.job)
        elif not _WIN:
            try:
                os.killpg(self.proc.pid, signal.SIGKILL)
            except ProcessLookupError:
                pass
        if self.proc.poll() is None:
            self.proc.kill()
        self.proc.wait(timeout=2)
        if self.proc.stdin:
            self.proc.stdin.close()
        self.reader.join(timeout=0.3)
        self.proc.stdout.close()


def _frame(raw):
    try:
        data = json.loads(raw.decode("utf-8"))
        if (not isinstance(data, dict) or set(data) != {"ms", "led", "pwm", "serial", "servo", "hz"}
                or type(data["ms"]) is not int or not 0 <= data["ms"] <= 2**53 - 1
                or type(data["led"]) not in (int, bool) or data["led"] not in (0, 1)
                or type(data["pwm"]) is not int or not 0 <= data["pwm"] <= 255
                or type(data["servo"]) is not int or not 0 <= data["servo"] <= 180
                or type(data["hz"]) is not int or not 0 <= data["hz"] <= 20000
                or not isinstance(data["serial"], str)):
            raise ValueError
        data["serial"].encode("utf-8")
        return data
    except (ValueError, RecursionError) as exc:
        raise RuntimeError("보드 응답 형식이 올바르지 않아요. 출력에는 Serial을 사용해 주세요.") from exc


class Simulator:
    def __init__(self, pi=False):
        self.pi = pi
        self._lock = threading.RLock()
        self._child = self._tmp = None
        self._closed = False
        self._ready = False

    def close(self):
        with self._lock:
            self._closed = True
            child, tmp = self._child, self._tmp
            self._child = self._tmp = None
            self._ready = False
        try:
            if child:
                child.close()
        finally:
            if tmp:
                tmp.cleanup()

    def start(self, source):
        if not isinstance(source, str) or not source.strip() or len(source) > 262144:
            raise RuntimeError("시뮬레이션 코드가 비어 있거나 너무 길어요.")
        try:
            with self._lock:
                if self._closed:
                    raise RuntimeError("시뮬레이션이 중단됐어요.")
                self._tmp = tempfile.TemporaryDirectory(prefix="codestep-board-", ignore_cleanup_errors=True)
                folder = self._tmp.name
                if self.pi is True:
                    (Path(folder) / "gpio_sim.py").write_text(source, encoding="utf-8")
                    self._child = Child([sys.executable, "-I", "-X", "utf8", "-u", "gpio_sim.py"], folder, False)
                    self._ready = True
                    return
                compiler = str(_BIN / "g++.exe") if _BIN else shutil.which("g++", path=_PATH)
                if not compiler:
                    raise RuntimeError("시뮬레이션에는 g++ 컴파일러가 필요해요.")
                (Path(folder) / "sketch.cpp").write_text(source, encoding="utf-8")
                self._child = build = Child(
                    [compiler, "-std=c++20", "-O0", "-fmax-errors=5", "-fdiagnostics-color=never",
                     "-finput-charset=UTF-8", "-fexec-charset=UTF-8", "sketch.cpp", "-o", "board.exe"], folder, True)
            deadline = time.monotonic() + _BUILD_TIMEOUT
            log = build.read(deadline, True)
            rc = build.proc.wait(timeout=max(0, deadline - time.monotonic()))
            with self._lock:
                if self._child is not build:
                    raise RuntimeError("시뮬레이션 준비를 중단했어요.")
                build.close()
                if rc:
                    raise RuntimeError("컴파일 오류\n" + log.replace(folder + os.sep, ""))
                self._child = Child([str(Path(folder) / "board.exe")], folder, False)
                self._ready = True
        except Exception as exc:
            self.close()
            if isinstance(exc, RuntimeError):
                raise
            if isinstance(exc, subprocess.TimeoutExpired):
                raise RuntimeError("컴파일 시간이 25초를 넘었어요.") from exc
            raise RuntimeError("시뮬레이션을 준비하지 못했어요. " + str(exc)) from exc

    def step(self, delta, button, a0, a1, pir, distance, temperature, humidity, mask):
        values = (delta, button, a0, a1, pir, distance, temperature, humidity, mask)
        limits = ((0, 1000), (0, 1), (0, 1023), (0, 1023), (0, 1), (2, 400),
                  (-20, 60), (0, 100), (0, 511))
        for i, (value, (low, high)) in enumerate(zip(values, limits)):
            if (type(value) is not int and not (i in (1, 4) and type(value) is bool)
                    or not low <= value <= high):
                raise RuntimeError("시뮬레이터의 시간, 센서 값과 모듈 설정 범위를 확인해 주세요.")
        line = (" ".join(str(int(v)) for v in values) + "\n").encode("ascii")
        try:
            with self._lock:
                if not self._ready:
                    raise RuntimeError("시뮬레이션을 먼저 시작해 주세요.")
                child = self._child
                if child.proc.stdin.write(line) != len(line):
                    raise RuntimeError("보드에 입력을 보내지 못했어요.")
            raw = child.read(time.monotonic() + _STEP_TIMEOUT)
            if self.pi:
                frame = json.loads(raw)
                if not isinstance(frame, dict):
                    raise ValueError
                json.dumps(frame, allow_nan=False)
            else:
                frame = _frame(raw)
            return frame
        except Exception as exc:
            self.close()
            if isinstance(exc, RuntimeError):
                raise
            raise RuntimeError("보드와 통신하지 못했어요. 다시 실행해 주세요.") from exc


def reply(sid, value):
    raw = json.dumps({"sid": sid, "value": value}, allow_nan=False, separators=(",", ":"))
    sys.stdout.buffer.write(raw.encode("ascii") + b"\n")
    sys.stdout.buffer.flush()


class Session:
    def __init__(self, req):
        self.sid = req["id"]
        board = req.get("board")
        self.sim = Simulator("cppPi" if board == "cppPi" else board == "pi")
        self.ticks = queue.Queue(maxsize=8)
        self.cancel = threading.Event()
        self.worker = threading.Thread(target=self.run, args=(req.get("source"),), daemon=True)
        self.worker.start()

    def run(self, source):
        try:
            self.sim.start(source)
            if not self.cancel.is_set():
                reply(self.sid, {"ready": True})
            while not self.cancel.is_set():
                args = self.ticks.get()
                if self.cancel.is_set():
                    break
                if not isinstance(args, list) or len(args) != 9:
                    raise RuntimeError("센서 입력 형식을 확인해 주세요.")
                value = self.sim.step(*args)
                if not self.cancel.is_set():
                    reply(self.sid, value)
                if value.get("error") or value.get("done"):
                    break
        except Exception as exc:
            if not self.cancel.is_set():
                reply(self.sid, {"error": str(exc) or "시뮬레이션을 시작하지 못했어요."})
        finally:
            self.cancel.set()
            self.sim.close()

    def close(self):
        self.cancel.set()
        try:
            self.ticks.put_nowait(None)
        except queue.Full:
            pass
        self.sim.close()
        self.worker.join(timeout=2)


def main():
    session = None
    try:
        for line in sys.stdin.buffer:
            try:
                req = json.loads(line.decode("utf-8-sig"))
                if not isinstance(req, dict):
                    continue
                action = req.get("action")
                if action in ("simStart", "simStop") and session:
                    session.close()
                    session = None
                if action == "simStart" and type(req.get("id")) is int:
                    session = Session(req)
                elif (action == "simTick" and session and req.get("id") == session.sid
                      and not session.cancel.is_set()):
                    try:
                        session.ticks.put_nowait(req.get("args"))
                    except queue.Full:
                        session.close()
                        reply(session.sid, {"error": "센서 입력이 너무 빨라요. 다시 실행해 주세요."})
            except (ValueError, RecursionError):
                continue
    finally:
        if session:
            session.close()


if __name__ == "__main__":
    main()
