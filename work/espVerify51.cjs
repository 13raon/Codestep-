const fs=require('fs'),assert=require('assert/strict'),cp=require('child_process');
const rows=eval(fs.readFileSync(__dirname+'/app/espAdvanced51.js','utf8')+';EspAdvanced51');
assert.equal(rows.length,32);
let code='#include <cstdint>\n#include <cassert>\nint main(){\n';
for(const r of rows){
 for(const [i,j] of [[2,3],[6,7],[8,9],[12,13]]){
  const x=Number(r[i].match(/x = (\d+)/)[1]);
  code+='{int x='+x+';'+r[16].split('\n')[1]+' assert(result=='+r[j]+');}\n';
 }
}
const dir=fs.mkdtempSync('/tmp/esp51-');cp.execFileSync('g++',['-std=c++17','-x','c++','-o',dir+'/test','-'],{input:code+'}'});
cp.execFileSync(dir+'/test');console.log('PASS ESP32 C++ expressions',rows.length*4);
