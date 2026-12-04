"""Generate a flat release archive from the exact source snapshot supplied by the app."""
import io
import re
import zipfile

_NAME = re.compile(r'[\w-][\w .-]{0,94}\.(?:py|cpp|h|hpp|js|mjs|cjs|ts|java|md|json|txt|csv|ino|html|css|yml|yaml)', re.I)
_RESERVED = re.compile(r'(?:AUX|CON|NUL|PRN|COM[1-9¹²³]|LPT[1-9¹²³])', re.I)


def make_zip(files):
    if not isinstance(files, dict) or not 1 <= len(files) <= 40:
        raise ValueError('배포 파일은 1~40개까지 지원해요.')
    entries = {}
    seen = set()
    total = 0
    for name, value in files.items():
        if (not isinstance(name, str) or not _NAME.fullmatch(name)
                or _RESERVED.fullmatch(name.partition('.')[0].rstrip())
                or name.casefold() in seen or len(name.encode('utf-8')) > 250):
            raise ValueError('배포 파일의 이름과 확장자를 확인하세요. 폴더나 중복 이름은 사용할 수 없어요.')
        if not isinstance(value, str) or len(value) > 1024*1024:
            raise ValueError('배포할 파일은 각각 1 MiB 이내의 텍스트여야 해요.')
        data = value.encode('utf-8')
        total += len(data)
        if len(data) > 1024*1024 or total > 2*1024*1024:
            raise ValueError('배포 파일은 각각 1 MiB, 전체 2 MiB까지 지원해요.')
        seen.add(name.casefold())
        entries[name] = data
    blob = io.BytesIO()
    with zipfile.ZipFile(blob, 'w', zipfile.ZIP_DEFLATED, compresslevel=6) as archive:
        for name, data in entries.items():
            archive.writestr(name, data)
    return blob.getvalue()
