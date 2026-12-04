"""Write a text-only portfolio into a new, non-overwriting child directory."""
import errno
import os
from pathlib import Path
import re
import shutil
import tempfile
import unicodedata

MAX_BYTES = 24 * 1024 * 1024
MAX_FILES = 1000
_TAG = re.compile(r'[a-z0-9][a-z0-9-]{0,59}')
_NAME = re.compile(r'[\w-][\w .-]*')
_DEV = re.compile(r'CON|PRN|AUX|NUL|(?:COM|LPT)[1-9¹²³]', re.I)
_EXT = {'.py','.cpp','.h','.hpp','.js','.mjs','.cjs','.ts','.java','.md',
        '.json','.txt','.csv','.ino','.html','.css','.yml','.yaml'}
_BAD_PATH = '포트폴리오 파일의 경로와 이름을 확인하세요.'


def entries(tag, files):
    if not isinstance(tag, str) or not _TAG.fullmatch(tag) or _DEV.fullmatch(tag):
        raise ValueError('폴더 이름은 영문 소문자나 숫자로 시작하고 붙임표를 포함해 60자 이내로 적어 주세요.')
    if not isinstance(files, dict) or not 1 <= len(files) <= MAX_FILES:
        raise ValueError('포트폴리오에는 파일을 1~1,000개까지 담을 수 있어요.')
    paths = {}
    result = []
    size = 0
    for name, value in files.items():
        if (not isinstance(name, str) or len(name.encode('utf-8')) > 240
                or not isinstance(value, str)):
            raise ValueError(_BAD_PATH)
        parts = name.split('/')
        if (len(parts) > 12 or (parts[-1] not in ('.gitignore', 'LICENSE')
                               and Path(parts[-1]).suffix.lower() not in _EXT)):
            raise ValueError(_BAD_PATH)
        for i, component in enumerate(parts):
            leaf = i == len(parts)-1
            if not (leaf and component == '.gitignore'):
                if (not _NAME.fullmatch(component) or component.endswith((' ', '.'))
                        or _DEV.fullmatch(component.partition('.')[0].rstrip())):
                    raise ValueError(_BAD_PATH)
            relative = '/'.join(parts[:i+1])
            key = unicodedata.normalize('NFC', relative).casefold()
            if key in paths and (leaf or paths[key] != (relative, False)):
                raise ValueError('폴더와 파일 이름이 중복돼요. 대소문자도 확인하세요.')
            paths[key] = (relative, leaf)
        data = value.encode('utf-8')
        size += len(data)
        if size > MAX_BYTES:
            raise ValueError('포트폴리오 전체 크기를 24 MiB 이하로 줄여 주세요.')
        result.append((parts, data))
    return result


def publish(source, target):
    # Windows rename rejects an existing destination. On Linux os.rename can
    # replace an empty directory, so request no-replace atomically instead.
    if os.name == 'nt':
        os.rename(source, target)
        return
    import ctypes
    rename = ctypes.CDLL(None, use_errno=True).renameat2
    rename.argtypes = (ctypes.c_int, ctypes.c_char_p, ctypes.c_int, ctypes.c_char_p, ctypes.c_uint)
    rename.restype = ctypes.c_int
    if rename(-100, os.fsencode(source), -100, os.fsencode(target), 1):
        err = ctypes.get_errno()
        if err in (errno.EEXIST, errno.ENOTEMPTY):
            raise FileExistsError(err, os.strerror(err), target)
        raise OSError(err, os.strerror(err), target)


def export(parent, tag, files, protected=()):
    payload = entries(tag, files)
    destination = Path(parent).resolve(strict=True)
    if not destination.is_dir() or any(destination.is_relative_to(Path(p).resolve()) for p in protected):
        raise ValueError('CodeStep 설치 및 데이터 폴더 밖에 저장해 주세요.')
    stage = Path(tempfile.mkdtemp(dir=destination, prefix='.codestep-'))
    published = False
    try:
        folders = {stage}
        for parts, data in payload:
            folder = stage
            for part in parts[:-1]:
                folder = folder / part
                if folder not in folders:
                    folder.mkdir(mode=0o700)
                    folders.add(folder)
                if folder.is_symlink() or folder.resolve(strict=True) != folder:
                    raise ValueError(_BAD_PATH)
            with (folder / parts[-1]).open('xb') as file:
                file.write(data)
        for n in range(1, 10001):
            child = destination / (tag if n == 1 else f'{tag}-{n}')
            if os.path.lexists(child):
                continue
            try:
                publish(stage, child)
            except FileExistsError:
                continue
            published = True
            return str(child)
        raise ValueError('같은 이름의 폴더가 너무 많아요. 다른 위치를 선택해 주세요.')
    finally:
        if not published:
            shutil.rmtree(stage, ignore_errors=True)
