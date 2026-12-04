// A wiring report is derived from the same connectivity graph as the simulator.
const Wiring38=(()=>{
 const categories={error:'충돌',warn:'확인 필요',ok:'연결 완료'};
 const dataPin=(i,j)=>'m:'+i+':'+j;
 function report(board,scene,net,source){
  const first=board===2?54:14,analog=[6,8,16][board];
  const pin=n=>n<first?'D'+n:'A'+(n-first);
  const pwm=board===2?[2,3,4,5,6,7,8,9,10,11,12,13,44,45,46]:[3,5,6,9,10,11];
  const networks=net.networks,byEnd=new Map(),rows=[];
  const row=(kind,title,tip,groups=[],line=0)=>rows.push({kind,title,tip,line,groups});
  const claimed=new Set(networks.flatMap(g=>g.io));
  const free=pins=>pins.filter(n=>!claimed.has(n)).slice(0,3).map(pin).join(', ');
  const analogPins=Array.from({length:analog},(_,i)=>first+i),digitalPins=Array.from({length:first-2},(_,i)=>i+2);
  const target=i=>free(i===1||i===3?analogPins:i===2?pwm:digitalPins);
  for(const g of networks){
   for(const e of g.ends)byEnd.set(dataPin(e.i,partPins[e.i].indexOf(e.label)),g);
   if(!g.conflict)continue;
   const hint=g.power.length>1?'전원 레일을 따로 사용하세요. 서로 다른 전원 단자를 이어 주는 전선을 제거해 주세요.':
    g.io.length>1?'각 핀에서 나온 선을 서로 다른 열로 옮기세요. A~E와 F~J는 가운데 홈을 기준으로 나뉩니다.':
    g.ends.some(e=>e.label==='GND'||e.label==='5V')?'각 모듈의 5V와 GND를 보드의 같은 이름 단자에 연결하세요. 신호는 별도의 열을 사용하세요.':
    '신호 단자마다 독립된 입출력 핀을 배정하고 전원과 연결된 점퍼선을 분리하세요.';
   row('error',g.conflict,hint,[g])
  }
  const available=new Map();
  for(const {i} of scene.parts){
   const name=modules[i][0],assigned=[],groups=[];
   for(const [j,label] of partPins[i].entries()){
    const g=byEnd.get(dataPin(i,j));groups.push(g);
    if(!g||g.conflict)continue;
    const power=label==='5V'||label==='GND',n=g.io[0];
    const title=name+' · '+label;
    const suggested=target(i),alt=suggested?' 사용 가능한 예시 핀은 '+suggested+'입니다.':' 사용 중인 핀을 재배치하세요.';
    if(power&&!g.power.includes(label)){
     row('warn',title+' 연결 필요',(g.power.length?'지금은 '+g.power[0]+'에 연결돼 있어요. ':'')+'모듈의 '+label+' 단자와 보드의 '+label+' 단자를 직접 연결하거나 같은 전원 레일에 연결하세요.',[g])
    }else if(!power){
     if(n===undefined)row('warn',title+' 신호선 누락','보드의 신호 핀까지 연결된 선이 없어요.'+alt,[g]);
     else if((i===1||i===3)&&n<first)row('warn',title+' · '+pin(n),'아날로그 값을 읽으려면 A로 시작하는 핀으로 옮기세요.'+alt,[g]);
     else if(board===1&&n>=20&&i!==1&&i!==3)row('warn',title+' · '+pin(n),'Nano의 A6와 A7은 아날로그 입력 전용이에요. 디지털 핀으로 옮기세요.'+alt,[g]);
     else{
      assigned.push(label+' → '+pin(n));available.set(n,{i,label,g});
      if(i===2&&!pwm.includes(n))row('warn',title+' · '+pin(n)+'은 PWM 미지원','이 핀에서는 밝기가 켜짐과 꺼짐으로만 바뀌어요. 밝기 조절에는 PWM 핀을 사용하세요.'+alt,[g])
     }
    }
   }
   if(net.status[i]==='ok')row('ok',name,assigned.join('　·　')+'　·　'+partPins[i].filter(t=>['5V','GND'].includes(t)).join(' / '),groups)
  }
  // Only literal arguments and simple numeric constants have a known pin.
  const clean=source.replace(/\/\*[\s\S]*?\*\/|\/\/[^\n]*|"(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*'/g,m=>m.replace(/[^\n]/g,' '));
  const constants=new Map([['LED_BUILTIN','13']]);
  const seen=new Set();
  for(const [offset,line] of clean.split('\n').entries()){
   const definition=/(?:#\s*define\s+([a-zA-Z_]\w*)\s+|\b(?:const|constexpr)\s+(?:\w+\s+)*?(\w+)\s*=\s*)([AD]?\d+)\s*(?:;|$)/.exec(line);
   if(definition)constants.set(definition[1]||definition[2],definition[3]);
   for(const m of line.matchAll(/(?:\b(analogRead|analogWrite|digitalRead|digitalWrite|tone|noTone|pulseIn)\b|\bDHT\s+\w+|\.\s*attach)\s*\(\s*(\w+)\s*[,)]/g)){
    const op=m[1]||(m[0].startsWith('DHT')?'DHT':'attach');
    const arg=constants.get(m[2])??m[2];
    if(!/^[AD]?\d{1,2}$/.test(arg))continue;
    let n=Number(arg.replace(/^[AD]/,''));
    if(arg[0]==='A'||(op==='analogRead'&&n<analog))n+=first;
    if(op==='digitalWrite'&&n===13)continue;
    const accepts=({analogRead:[1,3],analogWrite:[2],digitalRead:[0,1,3,4],digitalWrite:[2,5,7],tone:[7],noTone:[7],attach:[6],DHT:[8],pulseIn:[5]})[op];
    const fits=e=>accepts.includes(e.i)&&(e.i!==5||e.label===(op==='pulseIn'?'ECHO':'TRIG'));
    const linked=available.get(n);
    if((linked&&fits(linked))||seen.has(op+':'+n))continue;
    const options=Array.from(available).filter(([,e])=>fits(e));
    const invalid=n>=first+analog||op==='analogRead'&&n<first;
    if(!invalid&&!options.length&&!linked)continue;
    const description=invalid?'이 보드에서 해당 입력 번호를 쓸 수 없어요.':linked?'이 핀은 '+modules[linked.i][0]+' '+linked.label+'에 연결돼 있어요.':'이 핀에 해당 모듈의 신호선이 없어요.';
    row('warn',op+' · '+(invalid?arg:pin(n))+' 확인',description+(options.length?' 코드에 쓴 핀과 실제 배선('+options.map(([v,e])=>modules[e.i][0]+' '+e.label+' → '+pin(v)).join(', ')+')을 맞추세요.':' 함수와 배선의 용도가 맞는지 확인하세요.'),[...new Set([linked?.g,...options.map(([,e])=>e.g)].filter(Boolean))],offset+1);
    seen.add(op+':'+n)
   }
  }
  return rows.sort((a,b)=>['error','warn','ok'].indexOf(a.kind)-['error','warn','ok'].indexOf(b.kind))
 }
 function show(rows,locate){
  const count=k=>rows.filter(r=>r.kind===k).length;
  const head='<div class="w38summary">'+Object.entries(categories).map(([k,v])=>'<span class="w38'+k+'">'+v+' '+count(k)+'</span>').join('')+'</div>';
  const items=rows.map((r,i)=>'<section class="w38row w38'+r.kind+'"><b>'+safe(r.title)+'</b><p>'+safe(r.tip)+'</p><div>'+(r.groups.length?'<button data-locate38="'+i+'">회로에서 보기</button>':'')+(r.line?'<button data-line38="'+r.line+'">코드 '+r.line+'행으로 이동</button>':'')+'</div></section>').join('');
  popup('배선 검사','<div id="w38">'+head+(items||'<p>검사할 외부 모듈이 없어요. 부품 탭에서 모듈을 추가해 보세요.</p>')+'<small>전선이 교차해도 끝점을 연결하지 않으면 전기가 통하지 않아요. A~E와 F~J는 같은 번호의 구멍 5개씩 연결됩니다. 스케치는 숫자와 단순 상수로 적힌 일부 핀만 비교합니다. 실제 전류와 안전성은 검증하지 않아요.</small></div>');
  $('#w38').onclick=e=>{
   const d=e.target.dataset;
   if(d.locate38!=null){modal.close();locate(rows[+d.locate38])}
   if(d.line38){
    modal.close();BB.tab('code');const a=$('#sim-source'),line=+d.line38,lines=a.value.split('\n'),start=lines.slice(0,line-1).reduce((n,t)=>n+t.length+1,0);
    a.focus();a.setSelectionRange(start,start+lines[line-1].length);a.scrollTop=Math.max(0,line-4)*(parseFloat(getComputedStyle(a).lineHeight)||22)
   }
  }
 }
 return {report,show}
})();
