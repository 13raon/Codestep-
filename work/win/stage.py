from pathlib import Path
import shutil,zipfile,os
os.chdir(Path(__file__).resolve().parent)
d=Path('stage');d.mkdir(exist_ok=True)
p=d/'resources/app';p.mkdir(exist_ok=True,parents=True)
if not (d/'CodeStep.exe').exists():
 with zipfile.ZipFile('downloads/electron.zip') as z:
  for n in z.namelist():
   if n.startswith('locales/') and n not in ('locales/ko.pak','locales/en-US.pak'):continue
   if n!='resources/default_app.asar':z.extract(n,d)
 (d/'electron.exe').rename(d/'CodeStep.exe')
shutil.copy2('downloads/node.exe',d)
with zipfile.ZipFile('downloads/python.zip') as z:z.extractall(d/'python')
m=Path('downloads/w64devkit')
if not (d/'mingw/bin/g++.exe').exists():
 for sub in ['include','lib','libexec','src','etc']:
  shutil.copytree(m/sub,d/'mingw'/sub,dirs_exist_ok=True,ignore=shutil.ignore_patterns('32','f951.exe','ccache'))
 for f in m.glob('*'):
  if f.is_file() and f.suffix in ['.txt','.md','']:shutil.copy2(f,d/'mingw')
 (d/'mingw/bin').mkdir(exist_ok=True)
 for exe in 'as ld g++ gcc gdb ar nm objdump ranlib strip'.split():
  shutil.copy2(m/'bin'/(exe+'.exe'),d/'mingw/bin')
 shutil.copy('/usr/share/common-licenses/GPL-3',d/'mingw/COPYING.GPL3.txt')
(d/'mingw/SOURCES.txt').write_text('w64devkit x64 2.11.0 (64-bit GCC/GDB toolchain)\nBuild scripts, licenses and corresponding source archive:\nhttps://github.com/skeeto/w64devkit/releases/tag/v2.11.0\nhttps://github.com/skeeto/w64devkit/releases/download/v2.11.0/source.tar\nhttps://gcc.gnu.org/onlinedocs/libstdc++/manual/license.html\n')
for name in ['backend.py','simwin.py','../kits31.json']:shutil.copy2(name,d)
for name in ['main.cjs','preload.cjs','package.json']:shutil.copy2(name,p)
shutil.copytree('../app',p/'app',dirs_exist_ok=True)
shutil.copy2('bridge.js',p/'app')
for name in ['index.html','main.js','feedback.js','practice.js','simulator.js','pi-sim.js','studio31.js']:
 file=p/'app'/name
 s=file.read_text().replace('window.webkit?.messageHandlers?.codestep','window.codeStepHost').replace('리눅스용','Windows용')
 if name=='index.html':s=s.replace('<script>', '<script src="bridge.js"></script><script>',1)
 file.write_text(s)
(d/'linux').mkdir(exist_ok=True)
for f in ['learntrace.py','runner.py','java33.py','project37.py','debug37.py','release40.py','portfolio42.py','github44.py','cpp41.py','java41.py','js41.py']:shutil.copy2('../linux/'+f,d/'linux')
for sub in ['ts','analyze']:shutil.copytree('../deps/'+sub,d/'analysis',dirs_exist_ok=True)
for f in ['feedback.cjs','feedback.py','js41.cjs']:shutil.copy2('../linux/'+f,d/'analysis')
shutil.copy2('../deps/LICENSE',d/'LICENSE-Node.txt')
for entry in (d/"java17").rglob("*"):
 if entry.is_file() and not entry.is_symlink():entry.chmod(entry.stat().st_mode | 0o200)
shutil.copytree('../java/rt-win',d/'java17',dirs_exist_ok=True)
shutil.copy2('../java/JavaSteps.class',d/'analysis')
helpers=list(Path('../java').glob('Debug41*.class'))
assert Path('../java/Debug41.class') in helpers
for f in (d/'analysis').glob('Debug41*.class'):f.unlink()
for f in helpers:shutil.copy2(f,d/'analysis')
print('files',sum(x.is_file() for x in d.rglob('*')))
