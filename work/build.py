from pathlib import Path
import zipfile,subprocess,os
base=Path(__file__).resolve().parent
os.chdir(base)
dest=base.parent/'outputs'/'CodeStep'
subprocess.run(['gcc','-Os','-s','linux/launcher.c','-o','launcher'],check=True)
dest.write_bytes(Path('launcher').read_bytes())
with zipfile.ZipFile(dest,'a',zipfile.ZIP_DEFLATED) as z:
 for name in ['__main__.py','runner.py','simulator.py','learntrace.py','java33.py','project37.py','release40.py','portfolio42.py','github44.py']:z.write('linux/'+name,name)
 for p in sorted(Path('app').glob('*')):
  if p.suffix!='.ico':z.write(p,'assets/'+p.name)
 for sub in ('ts','analyze'):
  for p in sorted(Path('deps',sub).glob('*')):
   z.write(p,'analysis/'+p.name)
 for f in ['feedback.py','feedback.cjs','debug37.py','project37.py','cpp41.py','java41.py','js41.py','js41.cjs']:z.write('linux/'+f,'analysis/'+f)
 helpers=list(Path('java').glob('Debug41*.class'))
 assert Path('java/Debug41.class') in helpers
 for f in helpers:z.write(f,'analysis/'+f.name)
 z.write('java/JavaSteps.class','analysis/JavaSteps.class')
 z.write('java/jre33.tar.gz','jre33.tar.gz',compress_type=zipfile.ZIP_STORED)
 z.write('kits31.json','kits31.json')
 z.write('icon.png','assets/icon.png')
 z.write('deps/LICENSE','assets/Node-LICENSE.txt')
 z.write('deps/node-v22.22.0-linux-x64.tar.xz','node.tar.xz',compress_type=zipfile.ZIP_STORED)
dest.chmod(0o755)
print(dest,dest.stat().st_size)
