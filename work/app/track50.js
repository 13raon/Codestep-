// An isolated differential-drive model. The source language is data, never host code.
const Track50=(()=>{
 const courseNames=['직선 주행','라인 추종','장애물 회피'];
 const presets=['DRIVE 35 35','FOLLOW 32 1.6','IF X >= 185 GO 288 80\nIF X >= 100 GO 192 128\nIF Y > 81 GO 105 128\nIF RANGE < 60 DRIVE 0 32\nDRIVE 36 36'];
 const missions=[
  '중심선에서 5 cm 이내로 직진해 도착선을 통과하세요.',
  '곡선과 로봇 중심의 세로 차이를 12 cm 이내로 유지하세요.',
  '주황색 장애물을 피해 도착선 중앙에서 ±12 cm 이내로 통과하세요.'
 ];
 const tips=['두 바퀴 속도와 회전 방향을 비교하세요. 오른쪽이 더 빠르면 로봇이 왼쪽으로 돌아요.',
  'FOLLOW의 두 번째 수가 클수록 선을 더 강하게 따라가요. 센서 편차를 바꾼 뒤 보정 전후를 비교해 보세요.',
  '앞이 막히면 왼쪽으로 돌아 중간 지점을 거치세요. RANGE 기준을 줄이면 너무 늦게 회전할 수 있어요.'];
 const get=id=>document.getElementById('t50'+id);
 const clamp=(x,a,b)=>Math.max(a,Math.min(b,x)), wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
 const fmt=v=>v.toFixed(1),signed=v=>(v>0?'+':'')+fmt(v);
 const dt=.05,base=16,radius=11,sensor=13,limit=1200;
 const number=/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)$/;
 const compare={'<':(x,v)=>x<v,'>':(x,v)=>x>v,'<=':(x,v)=>x<=v,'>=':(x,v)=>x>=v};
 let root,frame=0,course=0,mode='code',rate=1,drive=[34,34],bias=0,offset=0,s,program,playing=false;
 function compile(src){
  const rules=[];let fallback=false;
  for(const [n,row] of src.split(/\r?\n/).entries()){
   const fail=m=>{throw Error((n+1)+'행 · '+m)};
   const text=row.split('#')[0].trim().toUpperCase();if(!text)continue;
   if(fallback)fail('조건 없는 명령은 마지막 한 줄에만 쓰세요.');
   const words=text.split(/\s+/);let condition=null;
   if(words[0]==='IF'){
    const [,field,op,v]=words.splice(0,4);
    if(!['X','Y','LINE','RANGE','TIME','ANGLE'].includes(field)||!Object.hasOwn(compare,op)||!number.test(v)||!Number.isFinite(+v))fail('조건을 확인하세요. 예시 IF RANGE < 35 DRIVE 0 30');
    condition=data=>compare[op](data[field],+v)
   }else fallback=true;
   const [cmd,a,b]=words;
   if(words.length!==3||!['GO','DRIVE','FOLLOW'].includes(cmd)||!number.test(a)||!number.test(b))fail('명령과 숫자 두 개를 공백으로 구분하세요. 예시 DRIVE 30 30');
   if(cmd==='DRIVE'&&(Math.abs(+a)>50||Math.abs(+b)>50))fail('바퀴 속도는 −50~50 cm/s로 입력하세요.');
   if(cmd==='FOLLOW'&&!(+a>=0&&+a<=50&&+b>=0&&+b<=5))fail('기본 속도는 0~50, 이득은 0~5예요.');
   if(cmd==='GO'&&!(+a>=0&&+a<=300&&+b>=0&&+b<=160))fail('목표 좌표는 X 0~300, Y 0~160 범위예요.');
   rules.push({condition,cmd,a:+a,b:+b,line:n+1})
  }
  if(!fallback)throw Error('마지막에 기본 동작을 넣으세요. 예시 DRIVE 30 30');
  return rules
 }
 function reference(x){return course===1?80+30*Math.sin((x-24)*2*Math.PI/252):80}
 function ranges(){
  const c=Math.cos(s.a),v=Math.sin(s.a);
  const x=s.x+sensor*c,y=s.y+sensor*v;
  const distX=c>0?(300-x)/c:c<0?-x/c:Infinity;
  const distY=v>0?(160-y)/v:v<0?-y/v:Infinity;
  let t=Math.min(120,distX,distY);
  if(course===2){
   const dx=144-x,dy=80-y,project=dx*c+dy*v,side=dx*v-dy*c;
   if(project>=0&&Math.abs(side)<=23)t=Math.min(t,project-Math.sqrt(Math.max(0,529-side*side)))
  }
  const delta=bias-offset;
  return {X:s.x,Y:s.y,TIME:s.tick*dt,ANGLE:wrap(s.a)*180/Math.PI,
   RANGE:clamp(t+delta,0,120),LINE:clamp(reference(x)-y+delta,-30,30),x,y,c,v,ray:Math.max(0,t)}
 }
 function motors(data){
  if(mode==='manual')return drive;
  const rule=program.find(r=>!r.condition||r.condition(data));
  const {cmd,a,b,line}=rule;
  s.line=line;
  if(cmd==='DRIVE')return [a,b];
  let speed,turn;
  if(cmd==='FOLLOW'){
   speed=a;turn=b*data.LINE
  }else{
   const dx=a-s.x,dy=b-s.y,angle=wrap(Math.atan2(dy,dx)-s.a);
   speed=Math.min(36,Math.hypot(dx,dy)*3)*Math.max(0,Math.cos(angle));
   turn=clamp(24*angle,-30,30)
  }
  return [clamp(speed-turn,-50,50),clamp(speed+turn,-50,50)]
 }
 function tick(){
  const [l,r]=motors(ranges());
  const distance=(l+r)*dt/2,da=(r-l)*dt/base;
  // Exact circular arc midpoint integral, positive angles are counterclockwise.
  const length=da===0?distance:distance*Math.sin(da/2)/(da/2);
  s.x+=length*Math.cos(s.a+da/2);s.y+=length*Math.sin(s.a+da/2);
  s.a=wrap(s.a+da);s.tick++;s.path+=Math.abs(distance);s.left=l;s.right=r;
  if(distance)s.trace+=' '+fmt(s.x)+','+fmt(160-s.y);
  const diff=Math.abs(reference(s.x)-s.y);
  s.max=Math.max(s.max,diff);
  if(s.x<radius||s.x>300-radius||s.y<radius||s.y>160-radius)s.end='벽에 닿았어요. 방향 전환 시점을 바꿔 보세요.';
  else if(course===2&&Math.hypot(s.x-144,s.y-80)<=radius+23)s.end='장애물에 닿았어요. 더 일찍 회전해 보세요.';
  else if(course!==2&&diff>(course===1?12:5))s.end='허용 범위를 벗어났어요. 속도 차이와 편차를 확인하세요.';
  else if(s.x>=276){
   if(diff>12)s.end='도착선 밖이에요. 중앙을 향해 돌아오세요.';
   else {
    s.success=true;s.end='완주 성공 · '+(s.tick*dt).toFixed(2)+'초';
    const prev=S.track50.best[course];
    if(!prev||s.tick<prev){S.track50.best[course]=s.tick;save();s.end+=' · 새 기록'}
   }
  }else if(s.tick>=limit)s.end='60초가 지났어요. 이동 거리를 확인해 보세요.';
  if(s.end)stop()
 }
 function stop(){playing=false;cancelAnimationFrame(frame);frame=0}
 function start(single){
  if(playing){stop();paint();return}
  if(s.end)reset();
  if(mode==='code'){
   try{program=compile(get('code').value);s.error=''}
   catch(e){s.error=e.message;paint();return}
  }
  if(single){tick();paint();return}
  playing=true;paint();
  let last=performance.now(),acc=0;
  function run(now){
   if(!playing||!root?.isConnected){stop();return}
   acc+=Math.min(.25,Math.max(0,(now-last)/1000))*rate;last=now;
   while(acc>=dt&&playing){tick();acc-=dt}
   paint();if(playing)frame=requestAnimationFrame(run)
  }
  frame=requestAnimationFrame(run)
 }
 function reset(){
  stop();s={x:24,y:80,a:course===1?Math.atan(30*2*Math.PI/252):0,path:0,tick:0,max:0,left:0,right:0,line:0,trace:'24,80',end:'',error:'',success:false};
  paint()
 }
 function stage(){
  const route=Array.from({length:127},(_,i)=>`${24+i*2},${fmt(160-reference(24+i*2))}`).join(' ');
  return `<svg viewBox="-5 -5 310 170" role="img" aria-label="${courseNames[course]} 주행장 · 왼쪽에서 오른쪽으로 주행">
  <defs><pattern id="grid50" width="10" height="10" patternUnits="userSpaceOnUse"><path d="M10 0H0V10" fill="none" stroke="#d3ded4" stroke-width=".4"/><circle r=".65" fill="#adbfaf"/></pattern>
  <pattern id="finish50" width="6" height="6" patternUnits="userSpaceOnUse"><rect width="6" height="6" fill="#f6faf3"/><path d="M0 0h3v3H0zM3 3h3v3H3z" fill="#315c4d"/></pattern>
  <pattern id="stripe50" width="6" height="6" patternTransform="rotate(45)" patternUnits="userSpaceOnUse"><rect width="3" height="6" fill="#f8b15c"/></pattern></defs>
  <rect x="-4" y="-4" width="308" height="168" rx="7" fill="#d8e2d7"/>
  <rect width="300" height="160" rx="4" fill="#f4f7ee"/><rect width="300" height="160" rx="4" fill="url(#grid50)"/>
  <rect x="12" y="67" width="24" height="26" rx="4" fill="#d3ebd8" stroke="#70a984" stroke-width=".7"/>
  ${course===2?'<circle cx="144" cy="81" r="23" fill="#ae6236"/><circle cx="144" cy="80" r="23" fill="#faddb1" stroke="#c77a37"/><circle cx="144" cy="80" r="19" fill="url(#stripe50)" stroke="#eab16c"/><circle cx="144" cy="80" r="6" fill="#ffedca"/><path d="M144 76v5m0 2v1" stroke="#944923" stroke-width="1.7"/>':
   `<polygon points="${route.split(' ').map(p=>{const [x,y]=p.split(',');return x+','+(+y-(course?12:5))}).join(' ')} ${route.split(' ').reverse().map(p=>{const [x,y]=p.split(',');return x+','+(+y+(course?12:5))}).join(' ')}" fill="#cfe4d8" opacity=".68"/><polyline points="${route}" fill="none" stroke="#647f70" stroke-width="1.7" stroke-dasharray="${course?'none':'5 3'}"/>`}
  <rect x="276" y="68" width="6" height="24" fill="url(#finish50)"/>
  <g font-size="6.3" font-weight="700" fill="#315c4d" text-anchor="middle"><text x="24" y="61">출발</text><text x="279" y="61">도착</text></g>
  <path d="M12 143v4h40v-4" fill="none" stroke="#628472"/><text x="32" y="141" fill="#557460" font-size="5.6" text-anchor="middle">40 cm</text>
  <polyline id="t50trace" fill="none" stroke="#15987c" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/>
  <line id="t50ray" stroke="#d68132" stroke-width="1.2" stroke-dasharray="2 2"/><circle id="t50point" r="1.75" fill="#d68132"/>
  <g id="t50vehicle">
  <circle r="11" fill="#24493e" opacity=".11"/>
  <rect x="-8" y="-8" width="17" height="16" rx="4" fill="#fed575" stroke="#845721" stroke-width=".8"/>
  <g fill="#183b34"><rect x="-6.5" y="-10" width="13" height="4.6" rx="1.4"/><rect x="-6.5" y="5.4" width="13" height="4.6" rx="1.4"/></g>
  <path d="M-4 -9v2m4-2v2m4-2v2M-4 7v2m4-2v2m4-2v2" stroke="#8ea298" stroke-width="1.4"/>
  <rect x="-6" y="-4.3" width="10" height="8.6" rx="2" fill="#1a6356"/><path d="M-2-2.3 1 0l-3 2.3" fill="none" stroke="white" stroke-width="1.4"/>
  <rect x="7" y="-4.5" width="3.4" height="9" rx="1" fill="#2b5349"/><circle cx="9" cy="2.4" r="1.2" fill="#def7ef"/><circle cx="9" cy="-2.4" r="1.2" fill="#def7ef"/>
  </g></svg>`
 }
 function paint(){
  if(!root?.isConnected)return;
  const r=ranges(),endX=r.x+r.ray*r.c,endY=160-(r.y+r.ray*r.v);
  const attr=(id,o)=>{const el=get(id);for(const [k,v] of Object.entries(o))el.setAttribute(k,v)};
  const text=(id,t)=>{get(id).textContent=t};
  attr('vehicle',{transform:`translate(${s.x} ${160-s.y}) rotate(${-r.ANGLE})`});
  attr('trace',{points:s.trace});attr('ray',{x1:r.x,y1:160-r.y,x2:endX,y2:endY});attr('point',{cx:endX,cy:endY});
  text('run',playing?'일시 정지':s.end?'다시 실행':s.tick?'계속 실행':'실행');
  get('step').disabled=playing;
  text('status',s.error||s.end||(playing?'주행 중':s.tick?'일시 정지':'준비 완료'));
  get('status').dataset.state=s.error||s.end&&!s.success?'error':s.success?'pass':'';
  text('wheels',fmt(s.left)+' / '+fmt(s.right));text('range',fmt(r.RANGE));text('line',signed(r.LINE));
  text('elapsed',(s.tick*dt).toFixed(2)+' s');text('position',fmt(s.x)+', '+fmt(s.y));text('angle',signed(r.ANGLE)+'°');
  text('distance',fmt(s.path)+' cm');
  text('best',S.track50.best[course]?(S.track50.best[course]*dt).toFixed(2)+'초':'기록 없음');
  text('delta',signed(bias-offset)+' cm');text('offset',signed(bias)+' cm');
  text('action',mode==='manual'?'수동 제어':s.line?'최근 실행 '+s.line+'행':'자동 저장');
  get('cal').disabled=bias===offset;
  text('leftVal',drive[0]);text('rightVal',drive[1])
 }
 const btn=(id,t)=>`<button type="button" id="t50${id}">${t}</button>`;
 function view(){return '<div id="track50"></div>'}
 function mount(){
  stop();root=document.getElementById('track50');if(!root)return;
  if(!S.track50)S.track50={programs:[...presets],best:[0,0,0]};
  root.innerHTML=`<div class="t50row t50head"><div class="t50row">${courseNames.map((c,i)=>btn('course'+i,'0'+(i+1)+'　'+c)).join('')}</div><span>최단 시간　<b id="t50best"></b></span></div>
  <div class="t50grid"><section class="t50board"><div class="t50row t50head"><strong id="t50status" role="status"></strong><b id="t50elapsed"></b></div>
  <p>${missions[course]} 제한 시간은 60초예요.</p>
  <div id="t50stage">${stage()}</div>
  <div class="t50row t50buttons">${btn('run','실행')}${btn('step','한 단계')}${btn('reset','출발점으로')}
  <select aria-label="시뮬레이션 재생 속도" id="t50rate">${[1,2,4].map(n=>`<option value="${n}" ${rate===n?'selected':''}>${n}배속</option>`).join('')}</select></div>
  <div class="t50stats">${[['wheels','왼쪽 / 오른쪽 · cm/s'],['range','전방 거리 · cm'],['line','선 오차 · cm'],['position','좌표 X, Y · cm'],['angle','방향각'],['distance','이동 거리']].map(([k,v])=>`<span>${v}<b id="t50${k}"></b></span>`).join('')}</div>
  </section>
  <section class="t50panel"><div class="t50row">${btn('program','제어 코드')}${btn('manual','직접 조작')}</div>
  <div id="t50editor"><div class="t50row t50head"><label for="t50code">주행 명령</label><small id="t50action"></small></div>
  <textarea id="t50code" rows="6" maxlength="2000" autocomplete="off" spellcheck="false"></textarea>
  <div class="t50row">${btn('example','예제 불러오기')}${btn('validate','문법 확인')}</div>
  <details><summary>주행 명령 작성법</summary><p>0.05초마다 위에서부터 처음 맞는 한 줄을 실행해요. 마지막 줄은 조건 없이 쓰세요. # 뒤는 주석이에요.</p>
  <code>DRIVE 20 35</code>왼쪽과 오른쪽 바퀴 속도(−50~50 cm/s). 음수는 후진이에요.
  <code>FOLLOW 32 1.6</code>기본 속도(0~50)에서 선 오차 × 이득(0~5)을 왼쪽은 빼고 오른쪽은 더해요.
  <code>GO 190 125</code>목표 좌표로 향하는 자동 조향이에요. 왼쪽 아래는 (0, 0), 오른쪽 위는 (300, 160)이에요.
  <code>IF RANGE &lt; 35 DRIVE 0 30</code>IF 뒤에 X, Y, TIME(초), ANGLE(반시계 방향 +도), LINE 또는 RANGE를 쓰고 &lt;, &lt;=, &gt;, &gt;= 중 하나와 숫자를 입력하세요.</details></div>
  <div id="t50sliders">${[0,1].map((i)=>`<label>${i?'오른쪽':'왼쪽'} 바퀴 · cm/s　<output id="t50${i?'right':'left'}Val"></output><input id="t50${i?'right':'left'}" type="range" min="-50" max="50" value="${drive[i]}"></label>`).join('')}${btn('same','두 바퀴 35 cm/s')}${btn('brake','바퀴 정지')}</div>
  <p>${tips[course]}</p>
  <div class="t50bias"><label>센서 편차　<output id="t50offset"></output><input id="t50bias" type="range" min="-15" max="15" value="${bias}"></label><div class="t50row t50head">남은 편차 <b id="t50delta"></b>${btn('cal','영점 보정')}</div></div>
  </section></div>
  <details class="t50explain"><summary>센서와 주행 모형 이해하기</summary><p>한 칸은 10 cm, 한 단계는 0.05초예요. 바퀴 간격은 16 cm이며 미끄러짐과 관성은 생략해요. 초록색은 로봇 중심의 자취, 주황색 점선은 실제 전방 광선이에요. RANGE는 중심에서 앞쪽 13 cm인 센서부터 벽이나 장애물까지 최대 120 cm를 읽어요. LINE은 같은 지점에서 기준선까지의 세로 차이(±30 cm)예요. 기준선이 위에 있으면 양수이고 회피 코스에서는 Y = 80을 기준으로 해요.</p><p>센서 두 개에 같은 편차를 더해요. 영점 보정은 현재 편차를 기준값으로 저장해 이후 측정에서 빼요. 출발점으로 돌아가도 보정은 유지돼요. 완주 시간은 가상 시간이며 코드와 최단 기록을 기기에 저장해요. 전용 주행 명령만 실행하며 실제 기기를 제어하지 않아요.</p></details>`;
  const on=(id,fn)=>get(id).onclick=fn;
  courseNames.forEach((_,i)=>{
   get('course'+i).setAttribute('aria-pressed',i===course);
   on('course'+i,()=>{if(i===course)return;course=i;mount()})
  });
  function controls(next){
   mode=next;stop();s.error='';s.line=0;
   get('program').setAttribute('aria-pressed',mode==='code');get('manual').setAttribute('aria-pressed',mode==='manual');
   get('editor').hidden=mode==='manual';get('sliders').hidden=mode==='code';paint()
  }
  on('program',()=>controls('code'));on('manual',()=>controls('manual'));
  get('code').value=S.track50.programs[course];
  get('code').oninput=()=>{stop();s.error='';s.line=0;S.track50.programs[course]=get('code').value;save();paint()};
  on('example',()=>{stop();const t=get('code');if(t.value===presets[course])return reset();
   if(!confirm('현재 코드를 예제로 바꿀까요? 취소하면 작성한 코드를 유지해요.'))return paint();
   t.value=presets[course];t.oninput();reset()});
  on('validate',()=>{stop();try{compile(get('code').value);s.error='';paint();get('status').textContent='문법 확인 완료'}catch(e){s.error=e.message;paint()}});
  get('rate').onchange=e=>rate=+e.target.value;
  for(const [i,id] of ['left','right'].entries())get(id).oninput=e=>{drive[i]=+e.target.value;paint()};
  function pair(v){drive=[v,v];get('left').value=get('right').value=v;paint()}
  on('same',()=>pair(35));on('brake',()=>{pair(0);stop();s.left=s.right=0;paint()});
  get('bias').oninput=e=>{bias=+e.target.value;paint()};
  on('cal',()=>{offset=bias;paint()});
  on('run',()=>start(false));on('step',()=>start(true));on('reset',reset);
  reset();controls(mode)
 }
 return {view,mount,stop}
})();
