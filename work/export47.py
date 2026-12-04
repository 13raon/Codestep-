from pathlib import Path
import json,zipfile,subprocess
root=Path(__file__).resolve().parent
raw=subprocess.check_output(['node','-e',"global.window=global;require('./app/fieldkits31.js');require('./app/java-tasks33.js');FIELDKITS.java=JAVA_TASKS33.kit;console.log(JSON.stringify(window.FIELDKITS))"],cwd=root)
kits=json.loads(raw)
assert set(kits)==set('java start cpp py js ts arduino pi piCpp piOS piServer github'.split())
with zipfile.ZipFile(root.parent/'outputs/CodeStep-Projects-4.7.zip','w',zipfile.ZIP_DEFLATED) as z:
 for key,data in kits.items():
  assert 'README.md' in data['files'] and len(data['steps'])>=1
  for f,body in data['files'].items():
   assert not Path(f).is_absolute() and '..' not in Path(f).parts and isinstance(body,str)
   z.writestr('CodeStep-Projects/'+key+'/'+f,body)
print('kits',len(kits),'files',sum(len(v['files']) for v in kits.values()))
(root/'kits31.json').write_bytes(raw)
