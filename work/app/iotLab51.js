// A repeatable, offline telemetry stream. Transformations always replay the raw packets.
const IotLab51=(()=>{
 const sensors={
  temp:{label:'온도',unit:'°C',low:16,high:36,limit:26,values:[21,22,24,25,26,27,29,31,33,32,26,23]},
  hum:{label:'습도',unit:'%',low:30,high:90,limit:70,values:[72,69,66,62,60,55,51,47,43,48,55,64]}
 };
 const goals=['같은 번호로 온 기록을 한 번만 집계하세요.','빠진 두 지점을 앞뒤 측정값의 중간값으로 채우세요.','온도 경보를 30°C 이상으로 설정하세요.'];
 const get=k=>document.getElementById('i51'+k);
 const fmt=n=>n==null?'—':n.toFixed(1);
 let root,timer=null,elapsed=12,packets=[],sensor='temp',gap='skip',dup='keep',rate=1;
 const limits={temp:sensors.temp.limit,hum:sensors.hum.limit};
 function collect(n){
  const raw=[];
  for(let t=1;t<=n;t++){
   if(t%5===0)continue;
   const p={t};
   for(const [key,s] of Object.entries(sensors)){
    const drift=Math.floor((t-1)/12);
    p[key]=s.values[(t-1)%12]+(key==='temp'?0.3:-1.5)*drift;
   }
   raw.push(p);
   if(t%7===0)raw.push({...p})
  }
  return raw
 }
 function replay(raw,n,key){
  const byId=Array.from({length:n},()=>[]);
  for(const p of raw)byId[p.t-1].push(p[key]);
  let missing=0,repeated=0,filled=0,count=0,total=0,alarms=0;
  const points=byId.map((rows,i)=>{
   const t=i+1;
   let value=rows[0],kind='측정',copies=rows.length;
   if(!copies){
    missing++;kind='누락';
    const left=byId[i-1]?.[0],right=byId[i+1]?.[0];
    // The generator drops isolated samples only. Never extrapolate a trailing gap.
    if(gap==='hold'&&left!=null){value=left;kind='이전 값'}
    if(gap==='linear'&&left!=null&&right!=null){value=(left+right)/2;kind='보간'}
    if(value!=null){filled++;copies=1}
    else if(gap==='linear')kind='보간 대기';
   }else if(copies>1){
    repeated+=copies-1;
    if(dup==='drop'){copies=1;kind='중복 제거'}else kind='중복 포함'
   }
   const alarm=rows.length>0&&value>=limits[key];
   if(alarm)alarms+=copies;
   if(copies){total+=value*copies;count+=copies}
   return {t,value,kind,copies,alarm,raw:rows.length}
  });
  return {points,missing,repeated,filled,count,alarms,mean:count?total/count:null}
 }
 function chart(data){
  const s=sensors[sensor],limit=limits[sensor],from=Math.max(0,elapsed-24);
  const items=data.points.slice(from),x=t=>46+(t-1-from)*511/Math.max(11,items.length-1),y=v=>18+148*(s.high-v)/(s.high-s.low);
  let grid='',line='',dots='',connected=false;
  for(let i=0;i<=4;i++){
   const v=s.low+(s.high-s.low)*i/4;
   grid+='<path d="M39 '+y(v)+'H565" stroke="#dce4db"/><text x="30" y="'+(y(v)+4)+'" text-anchor="end">'+v+'</text>'
  }
  for(const p of items){
   const cx=x(p.t),cy=y(p.value);
   if((p.t-from-1)%(items.length>12?4:2)===0||p.t===from+12&&items.length===12)
    grid+='<text x="'+cx+'" y="188" text-anchor="middle">'+p.t+'s</text>';
   if(p.value==null){
    connected=false;
    dots+='<path d="M'+(cx-4)+' 159l8 8m0-8-8 8" stroke="#ab5d24" stroke-width="2.6"><title>'+p.t+'초 · '+p.kind+'</title></path>';continue
   }
   const color=!p.raw?'#a36516':p.alarm?'#b34529':'#16755e';
   line+=(connected?'L':'M')+cx+' '+cy;connected=true;
   if(p.raw>1)dots+='<circle cx="'+cx+'" cy="'+cy+'" r="8" stroke="#5773aa" stroke-width="1.8" fill="none"/>';
   dots+='<circle cx="'+cx+'" cy="'+cy+'" r="4.5" stroke="'+color+'" stroke-width="2" fill="'+(p.raw?color:'#fffefa')+'"><title>'+p.t+'초 · '+fmt(p.value)+s.unit+' · '+p.kind+'</title></circle>'
  }
  return `<svg viewBox="0 0 592 202" role="img" aria-label="${s.label} 추이, 최근 ${items.length}초. 경보 기준 ${limit}${s.unit}"><g font-size="13" fill="#52665d">${grid}</g>
  <path d="M39 ${y(limit)}H565" stroke="#c36d53" stroke-dasharray="6 5" stroke-width="1.6"/>
  <path d="${line}" fill="none" stroke="#30836d" stroke-width="2.8" stroke-linejoin="round"/>${dots}
  ${items.length?'':'<text x="301" y="96" fill="#345746" text-anchor="middle">수집을 시작하면 기록이 쌓여요.</text>'}</svg>`
 }
 function paint(){
  if(!root?.isConnected)return stop();
  const d=replay(packets,elapsed,sensor),s=sensors[sensor],last=d.points.at(-1);
  const text=(key,value)=>get(key).textContent=value;
  text('status',(timer?'수집 중':elapsed===60?'수집 종료':elapsed?'일시 정지':'대기 중')+' · '+elapsed+' / 60초');
  text('run',timer?'일시 정지':elapsed===60?'다시 수집':'수집 시작');
  get('step').disabled=get('batch').disabled=!!timer||elapsed>=60;
  text('value',fmt(last?.value)+s.unit);
  text('kind',last?(last.alarm?'경보 · ':'')+last.kind:'기록 없음');
  get('kind').classList.toggle('hot',!!last?.alarm);
  text('limit',limits[sensor]+s.unit+' 이상');
  text('mean',fmt(d.mean)+s.unit);text('alarms',d.alarms+'건');text('missing',d.missing+'건');text('dupCount',d.repeated+'건');
  text('count',d.count+'건');text('filled',d.filled+'건');
  text('raw',packets.length+'건 수신');
  get('chart').innerHTML=chart(d);
  get('log').innerHTML=d.points.slice(-12).reverse().map(p=>`<tr><td>${p.t}초</td><td>${p.raw?fmt(p.value)+' × '+p.raw:'—'}</td><td>${p.kind}</td><td>${fmt(p.value)}</td><td>${p.copies}건</td><td>${p.alarm?'경보':'—'}</td></tr>`).join('')||'<tr><td colspan="6">수신 대기 중</td></tr>';
 }
 function stop(){if(timer!==null)clearInterval(timer);timer=null}
 function advance(n){
  if(!root?.isConnected)return stop();
  elapsed=Math.min(60,elapsed+n);packets=collect(elapsed);
  if(elapsed>=60)stop();paint()
 }
 function start(){
  if(elapsed===60)elapsed=0;
  stop();timer=setInterval(()=>advance(1),1000/rate);advance(0)
 }
 function showGoals(results){
  const wins=S.iotLab51.wins;
  get('goals').innerHTML=goals.map((g,i)=>`<li class="${results?results[i]?'pass':'retry':wins[i]?'pass':''}"><b>${results?results[i]?'통과':'재시도':wins[i]?'완료':'0'+(i+1)}</b>${g}</li>`).join('');
  get('wins').textContent='누적 '+wins.filter(Boolean).length+' / 3';
 }
 function check(){
  const data=replay(collect(12),12,'temp');
  const results=[data.points[6].copies===1,data.points[4].value===26&&data.points[9].value===29.5,limits.temp===30];
  results.forEach((ok,i)=>{if(ok)S.iotLab51.wins[i]=true});save();showGoals(results);
  get('result').textContent=results.every(Boolean)?'모두 통과했어요. 실측값 10건과 보간값 2건을 집계하고 실측 경보 2건을 찾았어요.':
   !results[0]?'7초에 같은 기록이 두 번 왔어요. 번호를 기준으로 중복을 제거해 보세요.':!results[1]?'5초의 온도는 4초와 6초의 평균인 26°C로 추정해 보세요.':'온도 센서를 선택하고 경보 기준을 30°C로 맞춰 보세요.'
 }
 function view(){return '<div id="iotLab51"></div>'}
 function mount(){
  stop();root=document.getElementById('iotLab51');if(!root)return;
  S.iotLab51??={wins:[false,false,false]};
  root.innerHTML=`<div class="i51grid"><section>
   <div class="i51row"><strong>온실 01　·　가상 센서</strong><span id="i51status"></span></div>
   <div class="i51row i51reading"><div><b id="i51value"></b> <span id="i51kind"></span></div>
   <select aria-label="표시 센서" id="i51sensor"><option value="temp">온도 · °C</option><option value="hum">습도 · %</option></select></div>
   <div id="i51chart"></div>
   <div class="i51legend"><span>● 측정</span><span>× 누락　○ 추정</span><span>◎ 중복 수신</span><span>┄ 경보 기준</span></div>
   <div class="i51row i51controls"><button id="i51run">수집 시작</button><button id="i51step">+1초</button><button id="i51batch">+12초</button><button id="i51reset">초기화</button>
   <select aria-label="수집 속도" id="i51rate"><option value="1">1배속</option><option value="4">4배속</option><option value="10">10배속</option></select></div>
   <div class="i51row"><strong>전체 집계</strong><span id="i51raw"></span></div>
   <div class="i51stats">${[['mean','평균'],['count','집계 대상'],['alarms','실측 경보'],['missing','누락'],['filled','추정으로 채움'],['dupCount','중복 수신']].map(([k,l])=>'<span>'+l+'<b id="i51'+k+'"></b></span>').join('')}</div>
  </section><section>
   <strong>처리 규칙</strong>
   <label>중복 기록<select id="i51dup"><option value="keep">모두 집계</option><option value="drop">같은 번호는 한 번만</option></select></label>
   <label>누락 지점<select id="i51gap"><option value="skip">비워 두기</option><option value="hold">이전 값 유지</option><option value="linear">선형 보간 · 앞뒤 평균</option></select></label>
   <label>경보 기준<output id="i51limit"></output><input id="i51threshold" type="range" step="1"></label>
   <p>규칙을 바꾸면 전체 자료를 다시 계산해요. 추정값은 평균에만 반영하고 경보에서 제외해요.</p>
   <div class="i51row i51test"><strong>첫 12초로 검증</strong><span id="i51wins"></span></div><ol id="i51goals"></ol>
   <button id="i51check">규칙 검사</button><p id="i51result" role="status"></p>
  </section></div>
  <details open><summary>수신 기록과 처리 결과 · 최근 12초</summary>
   <p>처음에는 예시 12초가 들어 있어요. 온도와 습도는 매초 같은 번호로 전송돼요. 5의 배수 초에는 기록이 빠지고, 수신한 번호가 7의 배수이면 같은 기록이 두 번 와요. 그래프는 최근 24초까지 그려요.</p>
   <div class="i51table"><table><thead><tr><th>번호</th><th>원본 × 횟수</th><th>처리</th><th>결과</th><th>집계</th><th>경보</th></tr></thead><tbody id="i51log"></tbody></table></div>
   <p>선형 보간은 다음 값이 올 때까지 기다려요. 비워 둔 값은 평균에서 제외해요. 초기화하면 수신 기록만 비워요. 검사에는 항상 첫 12초의 온도 예시가 쓰이고 통과 기록은 기기에 저장돼요.</p>
  </details>`;
  function sync(){
   const s=sensors[sensor],slider=get('threshold');
   slider.min=s.low;slider.max=s.high;slider.value=limits[sensor];paint()
  }
  function changed(){showGoals();get('result').textContent='';paint()}
  get('run').onclick=()=>{if(timer){stop();paint()}else start()};
  get('reset').onclick=()=>{stop();elapsed=0;advance(0)};
  get('step').onclick=()=>advance(1);get('batch').onclick=()=>advance(12);
  for(const [key,value] of Object.entries({sensor,rate,gap,dup}))get(key).value=value;
  get('sensor').onchange=e=>{sensor=e.target.value;sync()};
  get('rate').onchange=e=>{rate=+e.target.value;if(timer)start()};
  get('gap').onchange=e=>{gap=e.target.value;changed()};
  get('dup').onchange=e=>{dup=e.target.value;changed()};
  get('threshold').oninput=e=>{limits[sensor]=+e.target.value;changed()};
  get('check').onclick=check;
  packets=collect(elapsed);showGoals();sync()
 }
 return {view,mount,stop}
})();
