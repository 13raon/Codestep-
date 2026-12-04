// Per-course plan. Slots are study estimates, independent of XP and elapsed time.
const Week46=(()=>{
 const labels={lesson:'레슨',review:'복습',practice:'실습'},days='월화수목금토일';
 const defaults=[30,30,30,30,30,15,15],choices=[0,15,30,45,60];
 const courses=['start','cpp','js','py','ts','java','arduino','pi','piCpp','piOS','piServer','github'];
 const cost=Schedule46.cost,iso=(day,n)=>new Date(Date.parse(day)+86400000*n).toISOString().slice(0,10);
 const md=d=>Number(d.slice(5,7))+'/'+Number(d.slice(8,10));
 const get=()=>S.week46?.[lang()];
 const back=()=>get()?btn('주간 계획 보기',"nav('week')",'outline full'):'';
 const sum=rows=>rows.reduce((a,s)=>a+cost[s.kind],0);
 const todayRows=p=>p.slots.filter(s=>s.day===date());
 const button=(text,action,cls='')=>'<button type="button" class="weekBtn46 '+cls+'" onclick="Week46.'+action+'">'+text+'</button>';
 function valid(all){
  return !!all&&typeof all==='object'&&!Array.isArray(all)&&Object.entries(all).every(([k,v])=>
   courses.includes(k)&&v&&typeof v==='object'&&Schedule46.valid(v.plan)&&v.plan.minutes.some(Boolean)&&
   (v.rest===''||typeof v.rest==='string'&&/^\d{4}-\d\d-\d\d$/.test(v.rest)&&Number.isFinite(Date.parse(v.rest))&&iso(v.rest,0)===v.rest))
 }
 function sync(minutes,rest,priority){
  const old=get(),today=date();
  const off=rest??(old?.rest===today?today:'');
  const plan=Schedule46.build(old?.plan,today,minutes||old?.plan.minutes||defaults,priority||Targets46.priority(),off);
  if(old||minutes){
   if(old?.rest!==off||JSON.stringify(old?.plan)!==JSON.stringify(plan)){
    (S.week46??={})[lang()]={plan,rest:off};save()
   }
  }
  return plan
 }
 function credit(kind,title){
  const record=get();if(!record)return;
  const today=date();
  if(record.rest===today)return;
  // Match the activity the learner actually completed, before recommendation
  // changes caused by that result can replace the scheduled slot.
  let p=record.plan;
  if(today<p.monday||today>iso(p.monday,6)||p.slots.some(s=>!s.done&&s.day<today)){
   const priority=Targets46.priority();
   if(!priority.includes(kind))priority.push(kind);
   p=record.plan=Schedule46.build(p,today,p.minutes,priority)
  }
  const s=p.slots.find(v=>!v.done&&v.day===today&&v.kind===kind);
  if(!s)return;
  s.done=true;s.title=String(title||labels[kind]).slice(0,240);
  toast('주간 계획 · '+labels[kind]+' 완료')
 }
 function link(){
  const r=get();if(!r)return '';
  const rows=todayRows(sync()),n=rows.filter(s=>s.done).length;
  return '<button class="weekLink46" onclick="nav(\'week\')"><span>오늘의 계획</span><b>'+(rows.length?n+' / '+rows.length+'개 완료':'쉬는 날')+'　›</b></button>'
 }
 function courseSelect(){
  if(piWindow)return '<strong>'+safe(label())+'</strong>';
  return '<select aria-label="계획 과정" id="course46" onchange="choose(this.value)">'+courses.filter(k=>!isPi(k)&&k!=='github').map(k=>'<option value="'+k+'" '+(k===lang()?'selected':'')+'>'+safe(names[k])+'</option>').join('')+'</select>'
 }
 function view(){
  const today=date(),active=!!get(),priority=Targets46.priority(),p=sync(null,null,priority);
  const rows=p.slots,done=rows.filter(t=>t.done),total=rows.length,index=Array.from(days).findIndex((_,i)=>iso(p.monday,i)===today);
  const off=get()?.rest===today;
  const moved=rows.filter(s=>s.day>s.from&&!s.done),queue=p.queue;
  const card=(d,i)=>{
   const group=rows.filter(s=>s.day===d),paid=group.filter(t=>t.done),past=d<today;
   const message=group.length?sum(group)+'분':past?'기록 없음':!p.minutes[i]||d===today&&off?'휴식':'예정 없음';
   return `<button class="date46" aria-pressed="${i===index}" onclick="Week46.day(${i})">
    <span>${days[i]} ${d===today?'· 오늘':''}</span><b>${md(d)}</b>
    <div class="bands46">${group.map(s=>'<i class="'+s.kind+'46 '+(s.done?'done46':'')+'" style="flex:'+cost[s.kind]+'"></i>').join('')}</div>
    <small>${message}${paid.length?' · ✓'+paid.length:''}</small></button>`
  };
  return `<div id="week46">
   <div class="wHeader46"><div><h1>주간 계획</h1><p>${safe(label())} · ${advanced()?'심화':'기본'} 학습　/　${md(p.monday)} – ${md(iso(p.monday,6))}</p></div>
   <div class="wButtons46">${courseSelect()}${button('시간 설정','settings()')}</div></div>
   ${active?'':`<div id="preview46"><div><strong>이 과정의 첫 일정을 만들어요</strong><p>평일 최대 30분, 주말 최대 15분으로 짰어요. 요일별로 시간을 바꿀 수 있어요.</p></div>${button('이 계획으로 시작','activate()','primary46')}</div>`}
   <section class="weekBox46"><div class="wHeader46"><h2>${active?'이번 주':'계획 미리보기'}　<span>${done.length} / ${total}개 완료</span></h2>
   <div class="legend46">${Object.entries(labels).map(([k,t])=>'<span><i class="'+k+'46"></i>'+t+'</span>').join('')}<span><i class="done46"></i>완료</span></div></div>
   <div id="dates46">${Array.from(days,(_,i)=>card(iso(p.monday,i),i)).join('')}</div>
   <div class="wHeader46 foot46"><span>계획한 시간 ${sum(rows)}분 · 완료한 활동 ${sum(done)}분 분량</span>${button('배정 기준','help()')}</div></section>
   ${moved.length||queue.length?`<div class="notice46">${moved.length?'미완료 활동 '+moved.length+'개를 남은 시간에 옮겼어요. ':''}${queue.length?'대기 중 '+queue.length+'개 · 다음 학습일에 다시 배정합니다.':''}${button('이동 내역','moves()')}</div>`:''}
   <div id="detail46">${detail(p,index,active)}</div>
   </div>`
 }
 function detail(p,i,active){
  const d=iso(p.monday,i),now=d===date(),past=d<date(),off=get()?.rest===d;
  const list=p.slots.filter(v=>v.day===d),todo=list.filter(v=>!v.done),seen=new Set();
  const rows=list.map(s=>{
   const first=now&&!s.done&&!seen.has(s.kind);
   if(!s.done)seen.add(s.kind);
   const t=first?Targets46.pick(s.kind):null;
   const name=s.done?s.title||labels[s.kind]:t?.title||('다음 '+labels[s.kind]);
   const why=s.done?'완료한 활동':t?.why||({lesson:'이전 진도에 이어 다음 레슨이나 유닛 과제를 추천해요.',review:'오답과 복습일을 기준으로 다시 풀 문제를 골라요.',practice:lang()==='github'?'가상 터미널 또는 PR 실습에서 변경 사항을 다뤄요.':lang()==='piOS'?'가상 터미널에서 다음 미션에 도전해요.':'실습 기록에 따라 연습할 문제를 골라요.'})[s.kind];
   return `<div class="task46"><span class="type46 ${s.kind}46">${labels[s.kind]}</span>
   <div><b>${safe(name)}</b>${s.from!==s.day?'<small class="moved46">'+md(s.from)+'에서 이동</small>':''}<p>${safe(why)}</p></div>
   <small>약 ${cost[s.kind]}분</small>${s.done?'<strong class="tick46">✓ 완료</strong>':t&&active?button('시작하기',"launch('"+s.kind+"')",'primary46'):'<span class="later46">'+(now&&!first?'순서 대기':'예정')+'</span>'}</div>`
  }).join('');
  const empty=past?'이날 완료한 활동이 없어요.':off||!p.minutes[i]?'쉬는 날이에요.':'지금 배정할 수 있는 활동이 없어요.';
  return `<div class="wHeader46"><h2>${now?'오늘 할 일':md(d)+' '+days[i]+'요일'}　<span>${todo.length?'남은 분량 '+sum(todo)+'분':list.length?'계획 완료':''}</span></h2>
   ${now&&active&&(off||todo.length)?button(off?'오늘 계획 다시 열기':'오늘은 쉬기',off?'rest(false)':'askRest()'):''}</div>
   ${rows||'<p class="empty46">'+empty+'</p>'}${off&&list.length?'<p>남은 일정은 다음 학습일로 옮겼어요.</p>':''}`
 }
 function day(i){
  const p=sync();
  if(!$('#dates46'))return;
  $('#dates46').querySelectorAll('button').forEach((el,j)=>el.setAttribute('aria-pressed',String(j===i)));
  $('#detail46').innerHTML=detail(p,i,!!get())
 }
 function activate(){sync(defaults);nav('week')}
 function launch(kind){
  const p=sync();
  if(!todayRows(p).some(t=>!t.done&&t.kind===kind)||!Targets46.start(kind)){nav('week');toast('학습 기록에 맞춰 일정을 갱신했어요.')}
 }
 function settings(){
  const minutes=get()?.plan.minutes||defaults;
  popup('요일별 학습 시간',`<form id="weekForm46"><p>${safe(label())} 과정에서 매주 반복할 시간을 선택하세요. 오늘부터 적용하며 완료 기록은 유지돼요.</p>
    <div class="wButtons46">${button('매일 15분','preset(15)')}${button('평일 30분','preset(30)')}${button('주말 60분','preset(60)')}</div>
    ${Array.from(days,(d,i)=>'<label>'+d+'요일<select aria-label="'+d+'요일 시간">'+choices.map(n=>'<option value="'+n+'" '+(minutes[i]===n?'selected':'')+'>'+(n?n+'분':'휴식')+'</option>').join('')+'</select></label>').join('')}
    <div class="wHeader46"><b id="total46" role="status"></b><button id="apply46" class="weekBtn46 primary46">계획 적용</button></div></form>`);
  const form=$('#weekForm46');
  form.onchange=total;total();
  form.onsubmit=e=>{e.preventDefault();const values=read();if(!values.some(Boolean))return;sync(values,'');nav('week')}
 }
 const fields=()=>Array.from($('#weekForm46').querySelectorAll('select'));
 const read=()=>fields().map(t=>Number(t.value));
 function total(){
  const n=read().reduce((a,v)=>a+v,0);
  $('#apply46').disabled=!n;$('#total46').textContent=n?'주 '+n+'분':'하루 이상 선택하세요.'
 }
 function preset(n){fields().forEach((el,i)=>el.value=n===15||n===30&&i<5||n===60&&i>=5?n:0);total()}
 function askRest(){
  popup('오늘은 쉴까요?','<p>완료한 활동은 남겨 두고, 남은 활동을 다음 학습일에 우선 배정해요. 매주 반복하는 시간 설정은 그대로예요.</p><div class="wButtons46">'+button('취소','close()')+button('오늘만 쉬기','rest(true)','primary46')+'</div>')
 }
 function rest(v){sync(null,v?date():'');nav('week')}
 function moves(){
  const p=get().plan;
  popup('미완료 활동 이동 내역','<div id="moves46">'+[...p.slots.filter(s=>!s.done&&s.from!==s.day),...p.queue].map(s=>'<p>'+md(s.from)+'　'+labels[s.kind]+' · '+cost[s.kind]+'분　→　'+(p.queue.includes(s)?'배정 대기':md(s.day))+'</p>').join('')+'</div>')
 }
 function help(){
  popup('계획을 세우는 기준','<div class="guide46"><h3>과정별로 달라지는 추천</h3><p>진행 중인 학습, 틀린 문제와 복습일, 실습에서 자주 막힌 유형을 반영해요. 기본과 심화는 같은 시간표를 사용하고 현재 선택한 단계에서 문제를 골라요.</p><h3>시간과 완료 기준</h3><p>레슨 10분, 복습 5분, 실습 15분은 예상 분량이에요. 남은 시간에 맞는 활동만 넣습니다. 오늘 예정된 유형의 레슨·평가를 마치거나 실습을 통과하면 한 칸이 완료돼요. 맞춤·간격 복습은 한 문제 이상 맞히고 세트를 끝내세요. 따로 XP를 더하지 않아요.</p><h3>밀린 활동은 어떻게 되나요?</h3><p>최근 7일의 미완료 활동부터 다시 배정해요. 시간이 부족하면 대기로 남기고, 원래 예정일에서 7일이 지나면 대기에서 제외해요. 다음 주에는 같은 요일별 설정을 사용해요.</p></div>')
 }
 return {view,valid,link,back,credit,activate,day,launch,settings,preset,askRest,rest,close:()=>modal.close(),moves,help}
})();
