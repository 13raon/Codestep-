#!/usr/bin/env bash
set -euo pipefail
base="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")" && pwd)"
root="$(cd "$base/../.." && pwd)"
stage="${CODESTEP_STAGE:-$base/stage}"
out="${CODESTEP_BUNDLE:-$root/outputs/CodeStep-5.1.0-Setup-x64.exe}"
tools="$base/nsis-tools"
if [[ ! -x "$tools/usr/bin/makensis" || ! -f "$tools/usr/share/nsis/Include/MUI2.nsh" ]]; then
  mkdir -p "$tools"
  (cd "$tools"; apt download nsis nsis-common; for pkg in nsis_*.deb nsis-common_*.deb; do dpkg-deb -x "$pkg" .; done)
fi
export NSISDIR="$tools/usr/share/nsis"
tmp="$(mktemp -d "$tools/compile.XXXXXXXX")"
trap 'rm -rf -- "$tmp"' EXIT
python3 - "$stage" "$tmp/manifest.nsh" <<'PY'
from pathlib import Path
import sys
stage=Path(sys.argv[1]).resolve(strict=True)
if not (stage/'CodeStep.exe').is_file():
    raise SystemExit('The staging directory must contain CodeStep.exe')
def escaped(s):
    return str(s).replace('$','$$')
paths=sorted(stage.rglob('*'))
seen=set()
dirs=[stage]
files=[]
for path in paths:
    rel=path.relative_to(stage)
    if path.is_symlink() or not (path.is_file() or path.is_dir()):
        raise SystemExit(f'Unsupported stage entry: {rel}')
    if any(any(ch in name for ch in '<>:"/\\|?*\n\r') or name.endswith((' ','.')) for name in rel.parts):
        raise SystemExit(f'Invalid Windows path: {rel}')
    key=str(rel).casefold()
    if key=='uninstall.exe' or key in seen:
        raise SystemExit(f'Name collision: {rel}')
    seen.add(key)
    (dirs if path.is_dir() else files).append(path)
def win(path):
    return '$INSTDIR'+''.join('\\'+escaped(name) for name in path.relative_to(stage).parts)
lines=['!define SIZEKB '+str((sum(p.stat().st_size for p in files)+1023)//1024),'!macro InstallStage']
bydir={d:[] for d in dirs}
for p in files:bydir[p.parent].append(p)
for d in dirs:
    lines.append(f'  SetOutPath "{win(d)}"')
    lines.extend(f'  File "{escaped(p)}"' for p in bydir[d])
lines.extend(['!macroend','!macro RemoveStage'])
lines.extend(f'  Delete "{win(p)}"' for p in files)
lines.extend(f'  RMDir "{win(d)}"' for d in reversed(dirs[1:]))
lines.append('!macroend')
Path(sys.argv[2]).write_text('\n'.join(lines)+'\n',encoding='utf-8-sig')
print(f'CodeStep: {len(files)} files, {len(dirs)} directories')
PY
"$tools/usr/bin/makensis" -V2 -INPUTCHARSET UTF8 "-DMANIFEST=$tmp/manifest.nsh" "-DAPPICON=$root/work/app/icon.ico" "-DBUNDLE=$tmp/CodeStep-Setup.exe" "$base/setup.nsi"
mkdir -p -- "$(dirname -- "$out")"
mv -f -- "$tmp/CodeStep-Setup.exe" "$out"
printf '%s\n' "$out"
