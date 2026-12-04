"""Persistent, locally compiled Arduino simulations for trusted user code.

The caller confirms execution and serializes start/step. A UI thread may stop
the compiler or simulation at any time via close(). This is not a sandbox.
"""
import json
import os
from pathlib import Path
import selectors
import shutil
import signal
import subprocess
import tempfile
import threading
import time


_PATH = "/usr/local/bin:/usr/bin:/bin"
_LIMIT = 64 * 1024
_BUILD_TIMEOUT = 25
_STEP_TIMEOUT = 3


def _read(fd, deadline, compiling=False):
    """Read through compiler EOF or exactly one simulation response."""
    output = bytearray()
    with selectors.DefaultSelector() as poll:
        poll.register(fd, selectors.EVENT_READ)
        while True:
            left = deadline - time.monotonic()
            if left <= 0 or not poll.select(left):
                raise RuntimeError("컴파일 시간이 25초를 넘었어요." if compiling else
                                   "보드가 3초 동안 응답하지 않았어요. 무한 반복을 확인해 주세요.")
            chunk = os.read(fd, min(8192, _LIMIT + 1 - len(output)))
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


def _stop(proc):
    if proc is None:
        return
    try:
        os.killpg(proc.pid, signal.SIGKILL)
    except ProcessLookupError:
        pass
    if proc.stdin:
        proc.stdin.close()
    proc.stdout.close()
    proc.wait(timeout=2)


class Simulator:
    def __init__(self,pi=False):
        self.pi=pi
        self._lock = threading.RLock()
        self._proc = self._tmp = None
        self._ready = False

    def close(self):
        with self._lock:
            proc, tmp = self._proc, self._tmp
            self._proc = self._tmp = None
            self._ready = False
        try:
            _stop(proc)
        finally:
            if tmp:
                tmp.cleanup()

    @staticmethod
    def _launch(argv, folder, compiling=False):
        return subprocess.Popen(
            argv, cwd=folder, shell=False, start_new_session=True, bufsize=0,
            env={"PATH": _PATH, "LANG": "C.UTF-8", "TMPDIR": folder, "HOME": folder},
            stdin=subprocess.DEVNULL if compiling else subprocess.PIPE,
            stdout=subprocess.PIPE, stderr=subprocess.STDOUT)

    def start(self, source):
        self.close()
        if not isinstance(source, str) or not source.strip() or len(source) > 524288:
            raise RuntimeError("시뮬레이션 코드가 비어 있거나 너무 길어요.")
        if self.pi is True:
            with self._lock:
                self._tmp = tempfile.TemporaryDirectory(prefix="codestep-pi-")
                folder = self._tmp.name
                (Path(folder) / "gpio_sim.py").write_text(source, encoding="utf-8")
                self._proc = self._launch(["/usr/bin/python3","-I","-u","gpio_sim.py"], folder)
                os.set_blocking(self._proc.stdin.fileno(),False)
                self._ready=True
            return
        compiler = shutil.which("g++", path=_PATH)
        if not compiler:
            raise RuntimeError("시뮬레이션에는 g++ 컴파일러가 필요해요.")
        try:
            with self._lock:
                self._tmp = tempfile.TemporaryDirectory(prefix="codestep-board-")
                folder = self._tmp.name
                (Path(folder) / "sketch.cpp").write_text(source, encoding="utf-8")
                self._proc = build = self._launch(
                    [compiler, "-std=c++20", "-O0", "-fmax-errors=5", "-fdiagnostics-color=never",
                     "sketch.cpp", "-o", "board"], folder, True)
                # Keep the descriptor valid even if close() retires the process.
                fd = os.dup(build.stdout.fileno())
            deadline = time.monotonic() + _BUILD_TIMEOUT
            try:
                log = _read(fd, deadline, True)
            finally:
                os.close(fd)
            rc = build.wait(timeout=max(0, deadline - time.monotonic()))
            with self._lock:
                if self._proc is not build:
                    raise RuntimeError("시뮬레이션 준비를 중단했어요.")
                self._proc = None
                _stop(build)
                if rc:
                    raise RuntimeError("컴파일 오류\n" + log.replace(folder + "/", ""))
                self._proc = self._launch([str(Path(folder) / "board")], folder)
                os.set_blocking(self._proc.stdin.fileno(), False)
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
                proc = self._proc
                if os.write(proc.stdin.fileno(), line) != len(line):
                    raise RuntimeError("보드에 입력을 보내지 못했어요.")
                fd = os.dup(proc.stdout.fileno())
            try:
                raw = _read(fd, time.monotonic() + _STEP_TIMEOUT)
                if self.pi:
                    frame=json.loads(raw)
                    if not isinstance(frame,dict):raise ValueError()
                else:
                    frame = _frame(raw)
            finally:
                os.close(fd)
            with self._lock:
                if self._proc is not proc:
                    raise RuntimeError("시뮬레이션이 중단됐어요.")
            return frame
        except Exception as exc:
            self.close()
            if isinstance(exc, RuntimeError):
                raise
            raise RuntimeError("보드와 통신하지 못했어요. 다시 실행해 주세요.") from exc
