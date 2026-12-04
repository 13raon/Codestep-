// Static checks for the seven fixed devices in piLib and cs_gpio, never host GPIO.
const PiCheck38=(()=>{
 const parts=[
  [17,11,'빨강 LED','LED','digitalWrite(17, HIGH)'],
  [27,13,'초록 LED','LED','digitalWrite(27, HIGH)'],
  [18,12,'PWM LED','PWMLED','pwmWrite(18, 50)'],
  [23,16,'부저','Buzzer','digitalWrite(23, HIGH)'],
  [12,32,'서보','Servo','servoWrite(12, 90)'],
  [22,15,'버튼','Button','digitalRead(22)'],
  [24,18,'움직임 센서','MotionSensor','digitalRead(24)']
 ];
 const devices=new Map(parts.map(row=>[row[0],row]));
 const cppPins={digitalRead:[22,24],digitalWrite:[17,27,23],servoWrite:[12],pwmWrite:[18],pinMode:parts.map(r=>r[0])};
 const pyPins={LED:[17,27],PWMLED:[18],Buzzer:[23],Button:[22],MotionSensor:[24],Servo:[12]};
 const allowed=n=>n===22?['INPUT','INPUT_PULLUP']:n===24?['INPUT']:['OUTPUT'];
 const example=(row,cpp)=>cpp?row[4]:row[3]+'('+row[0]+')';
 // Preserve offset and newlines while hiding comments and literal contents.
 function mask(text,cpp){
  const arr=text.split('');let end='',comment=false;
  for(let i=0;i<text.length;){
   const c=text[i],pair=text.slice(i,i+2);
   if(end){
    if(text.startsWith(end,i)){
     if(c!=='\n')arr.fill(' ',i,i+end.length);
     i+=end.length;end='';continue
    }
    if(c!=='\n')arr[i]=' ';
    if(c==='\\'&&!comment&&i+1<text.length){i++;if(text[i]!=='\n')arr[i]=' '}
    i++;continue
   }
   comment=true;
   if(cpp&&pair==='/*')end='*/';
   else if(cpp?pair==='//':c==='#')end='\n';
   else if(c==='"'||c==="'"){
    comment=false;end=!cpp&&text.startsWith(c.repeat(3),i)?c.repeat(3):c;
    arr.fill(' ',i,i+end.length);i+=end.length;continue
   }
   if(end)arr[i]=' ';
   i++
  }
  return arr.join('')
 }
 function analyze(k,source){
  const cpp=k==='cpp',rules=cpp?cppPins:pyPins,lines=mask(source,cpp).split('\n');
  const constants=new Map(),aliases=new Map(),calls=[],issues=[],outputs=new Set(),seen=new Map();
  const val=s=>/^-?\d+$/.test(s)?Number(s):constants.get(s);
  function add(r,title,hint,warn=false){issues.push({pin:r.pin,line:r.line,title,hint,warn})}
  let pending=null;
  for(let i=0;i<lines.length;i++){
   const line=lines[i];
   if(!cpp&&/^\s*from\s+gpiozero\s+import\b/.test(line))
    for(const [,name,key] of line.matchAll(/\b(\w+)\s+as\s+(\w+)/g))if(Object.hasOwn(rules,name))aliases.set(key,name);
   const def=cpp?/^\s*(?:#\s*define\s+(\w+)\s+|(?:(?:constexpr|const|static|unsigned|int|auto|long|short|uint8_t|byte)\s+)*(\w+)\s*=\s*)(-?\d+|[A-Za-z_]\w*)\s*(?:;|$)/:/^\s*([A-Za-z_]\w*)\s*(?::\s*int\s*)?=\s*(-?\d+|[A-Za-z_]\w*)\s*(?:;|$)/;
   const m=line.match(def);
   if(m)constants.set(m[1]||m[2],val(m[cpp?3:2]));
   else {const assign=line.match(/^\s*(\w+)\s*=(?!=)/);if(assign)constants.delete(assign[1])}
   const words=/\b([A-Za-z_]\w*)[ \t]*\(/g;
   function read(name,num,tail){
    const split=tail.match(/^\s*([^,()]*?)\s*([(),])/);
    if(!split&&tail.length<200){pending={name,num,tail};return}
    const first=(split?.[1]||'').replace(/^pin\s*=\s*/,'').trim();
    let second='';
    if(split?.[2]===','){
     const rest=tail.slice(split[0].length);
     if(!/[()]/.test(rest)&&tail.length<200){pending={name,num,tail};return}
     second=(rest.match(/^\s*([^()]*)\)/)?.[1]||'').trim()
    }
    const pin=split?.[2]==='('?undefined:val(first);
    calls.push({line:num,name,pin,second})
   }
   if(pending){const old=pending;pending=null;read(old.name,old.num,old.tail+' '+line)}
   let token;
   while((token=words.exec(line))){
    const name=aliases.get(token[1])||token[1];
    if(Object.hasOwn(rules,name))read(name,i+1,line.slice(words.lastIndex,words.lastIndex+300))
   }
  }
  for(const r of calls){
   const {name,pin,second}=r,row=devices.get(pin);
   if(pin===undefined){
    add(r,name+'의 핀 번호를 확인해 주세요.','계산식이나 동적으로 정한 값은 추적하지 않아요. 사용할 수 있는 BCM 번호는 '+rules[name].join(', ')+'입니다.',true);continue
   }
   if(!row||!rules[name].includes(pin)){
    const physical=parts.find(item=>item[1]===pin&&rules[name].includes(item[0]));
    const target=physical?[physical[0]]:rules[name];
    const msg=physical?'물리 '+pin+'번에 연결된 '+physical[2]+'의 BCM 번호는 '+physical[0]+'입니다. ':row?'이 핀은 '+row[2]+'에 연결돼요. '+example(row,cpp)+' 형태로 사용하세요. ':'가상 장치가 없는 핀이에요. ';
    add(r,'BCM '+pin+' · '+name+' 연결 불일치',msg+name+'에 쓸 수 있는 BCM 번호는 '+target.join(', ')+'입니다.');continue
   }
   if(name==='pinMode'){
    const mode=({0:'INPUT',1:'OUTPUT',2:'INPUT_PULLUP'})[second]||second;
    if(!allowed(pin).includes(mode)){
     const unknown=!/^(INPUT|INPUT_PULLUP|OUTPUT|-?\d+)$/.test(mode);
     add(r,'BCM '+pin+' · '+(unknown?'입출력 모드 확인':'입출력 모드 불일치'),row[2]+'에는 '+allowed(pin).map(x=>'pinMode('+pin+', '+x+')').join(' 또는 ')+'를 사용하세요.',unknown);continue
    }
    if(mode==='OUTPUT')outputs.add(pin)
   }
   const range={pwmWrite:100,servoWrite:180,digitalWrite:1}[name];
   if(range&&/^-?\d+$/.test(second)&&(+second<0||+second>range)){
    add(r,'BCM '+pin+' · 출력 범위 초과',name+'의 두 번째 인자는 0부터 '+range+'까지예요. '+example(row,true)+'처럼 지정하세요.');continue
   }
   if(!seen.has(pin))seen.set(pin,r.line)
  }
  const asked=new Set();
  for(const r of calls)if(r.name==='digitalWrite'&&cppPins.digitalWrite.includes(r.pin)&&!outputs.has(r.pin)&&!asked.has(r.pin)){
   asked.add(r.pin);add(r,'BCM '+r.pin+' · 출력 설정 확인','digitalWrite를 호출하기 전에 pinMode('+r.pin+', OUTPUT)을 실행하세요. 코드에서 해당 설정을 찾지 못했어요.',true)
  }
  issues.sort((a,b)=>Number(a.warn)-Number(b.warn)||a.line-b.line);
  return {issues,seen,count:calls.length}
 }
 function jump(line,pin){
  const el=$('#pi-code');if(!el)return;
  modal.close();
  const lines=el.value.split('\n'),n=line-1;
  const left=lines.slice(0,n).reduce((v,s)=>v+1+s.length,0);
  el.focus();el.setSelectionRange(left,left+lines[n].length);
  el.scrollTop=Math.max(0,n*(parseFloat(getComputedStyle(el).lineHeight)||22)-el.clientHeight/3);
  const node=$('#pi-pin-'+pin);if(node)node.animate?.([{stroke:'#fff',strokeWidth:4},{stroke:'#e44745',strokeWidth:6},{stroke:'#fff',strokeWidth:4}],{duration:700,iterations:3})
 }
 function open(k,source){
  const {issues,seen,count}=analyze(k,source);
  const errors=issues.filter(x=>!x.warn).length,warnings=issues.length-errors;
  const head=issues.length?'연결 오류 '+errors+'건 · 확인 필요 '+warnings+'건':count?'확인한 호출의 핀과 역할이 일치해요.':'검사할 GPIO 호출을 찾지 못했어요.';
  const link=(line,pin)=>'<button type="button" onclick="PiCheck38.jump('+line+','+(devices.has(pin)?pin:0)+')">'+line+'행 이동 ↗</button>';
  const cards=issues.slice(0,30).map(r=>'<div class="pc38-issue '+(r.warn?'pc38-warn':'')+'"><div><b>'+safe(r.title)+'</b>'+link(r.line,r.pin)+'</div><p>'+safe(r.hint)+'</p></div>').join('');
  const table=parts.map(row=>'<tr><td>'+row[2]+'</td><td>'+row[0]+' <small>· 물리 '+row[1]+'</small></td><td><code>'+example(row,k==='cpp')+'</code></td><td>'+(seen.has(row[0])?link(seen.get(row[0]),row[0]):'—')+'</td></tr>').join('');
  popup('라즈베리파이 배선 점검','<section class="pc38"><div class="pc38-head '+(issues.length?'pc38-attn':'')+'">'+head+'</div><p>가상 보드의 고정 배선과 '+(k==='cpp'?'C++':'Python')+' 코드를 비교했어요. 핀 번호는 BCM 기준입니다.</p>'+cards+(issues.length>30?'<p>처음 30건을 표시했어요. 수정 후 다시 검사하세요.</p>':'')+'<h3>고정 배선 7개 · 인식한 핀 '+seen.size+'개</h3><div class="pc38-grid"><table><thead><tr><th>장치</th><th>BCM</th><th>사용 예</th><th>코드 위치</th></tr></thead><tbody>'+table+'</tbody></table></div><p>줄 번호를 누르면 해당 코드로 이동해요. 숫자와 간단한 상수만 확인하며 실행 순서, 조건문과 실제 보드의 연결은 검사하지 않아요.</p></section>')
 }
 return {open,jump,analyze}
})();
