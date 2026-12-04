const Missions44=(()=>{
 let k='',spec=null,r=null,job=0,serial=-1000000,before=null;
 const key=(l,m)=>l+'-'+m.id, data=(l,m)=>S.missions44?.[key(l,m)];
 const view=()=>'<div id="missions44"></div>';
 const button=(text,action,cls='')=>'<button class="mBtn44 '+cls+'" onclick="Missions44.'+action+'">'+text+'</button>';
 const norm=v=>String(v??'').replace(/\r\n?/g,'\n').trim().split('\n').map(s=>s.trimEnd()).join('\n');
 function mount(){
  if(!k)k=Bugs44.keys.includes(lang())?lang():'py';
  hub(k)
 }
 function leave(){
  if(job){toast('채점이 끝나면 이동할 수 있어요.');return false}
  if(r)Workshop37.leave();
  before=null;return true
 }
 function hub(l){
  if(!leave())return;
  k=l;spec=r=null;
  const count=l=>Bugs44.list(l).filter(m=>data(l,m)?.done).length;
  const total=Bugs44.keys.flatMap(l=>Bugs44.list(l)).length,done=Bugs44.keys.reduce((a,l)=>a+count(l),0);
  $('#missions44').innerHTML=`<div class="mHead44"><div><h1>디버깅 미션</h1>
  <p>예상과 달라지는 순간을 찾고, 코드를 고쳐 테스트를 통과하세요.</p></div>
  <div class="mCount44"><strong>${done} / ${total}</strong> 미션 완료${bar(done,total,'var(--pine)')}</div></div>
  <div class="mTabs44">${Bugs44.keys.map(l=>`<button aria-pressed="${k===l}" onclick="Missions44.hub('${l}')">${icon(l,32)}<b>${names[l]}</b><small>${count(l)} / ${Bugs44.list(l).length}</small></button>`).join('')}</div>
  <div class="mList44">${Bugs44.list(k).map((s,i)=>{
   const p=data(k,s);
   return `<button onclick="Missions44.start(${i})"><span class="mNum44">${p?.done?'✓':'0'+(i+1)}</span><span><strong>${safe(s.title)}</strong><span>${safe(s.brief)}</span></span><b>${p?.done?'복습':p?'이어하기':'시작'}　›</b></button>`
  }).join('')}</div>
  <div class="mGuide44"><b>처음이라면</b>　디버깅을 누르면 코드 왼쪽에 표시된 줄에서 멈춰요. 한 단계를 누르고 변수 값을 비교한 뒤 종료를 눌러 수정하세요. 미션마다 처음 통과할 때 25 XP를 받아요.</div>`;
  scrollTo(0,0)
 }
 function start(i,reset=false){
  if(!leave())return;
  spec=Bugs44.list(k)[i];const id=key(k,spec);S.missions44??={};
  const old=S.missions44[id];
  if(!old||reset)S.missions44[id]={draft:{...Workshop37.make(k,spec.title,true),entry:spec.entry,current:spec.entry,files:{...spec.files},input:spec.tests[0].input,breakpoints:structuredClone(spec.points)},trace:null,note:'',marks:[],tries:0,done:old?.done||false};
  r=S.missions44[id];save();
  $('#missions44').innerHTML=`<div class="mRow44">${button('‹　미션 목록',"hub('"+k+"')")}<div>${button('힌트','hint()')}${button('처음부터','reset()')}</div></div>
  <h1>${safe(spec.title)}</h1><p>${safe(spec.brief)}</p>
  <div class="mTests44">${spec.tests.slice(0,2).map(t=>'<div><small>입력</small><code>'+safe(t.input.trim())+'</code> → <small>기대 출력</small><code>'+safe(t.output)+'</code></div>').join('')}</div>
  <div class="mGuide44"><b>관찰할 값</b>　${safe(spec.focus)}<div id="progress44" aria-live="polite"></div></div>
  ${Workshop37.view()}
  <div id="trace44"></div>
  <label for="note44">원인 메모 · 자동 저장</label><textarea maxlength="1200" rows="2" id="note44" placeholder="어떤 값이 왜 예상과 달랐나요?">${safe(r.note)}</textarea>
  <div class="mRow44">${button('변경 내용 비교','diff()')}${button('테스트 6개로 채점','grade()','submit44')}</div>
  <div id="results44" role="status"></div>`;
  $('#note44').oninput=e=>{r.note=e.target.value;save()};
  Workshop37.mount(r.draft,()=>{if(r.marks.length){r.marks=[];results()}});
  trace();results();scrollTo(0,0)
 }
 function snap(v){
  return {at:v.file+' · '+v.line+'행',vars:Object.entries(v.locals||{}).slice(0,30).map(([n,x])=>[n.slice(0,100),String(x).slice(0,200)])}
 }
 function observe(cmd,v){
  const now=snap(v);
  if(cmd==='step'&&before?.vars.length){
   r.trace=[before,now];save()
  }
  before=now;trace()
 }
 function trace(){
  $('#progress44').textContent=r.trace?'✓ 변수 비교 기록 저장됨　·　디버깅을 종료한 뒤 코드를 수정하고 채점하세요.':before?'② 아래의 한 단계를 눌러 실행 전후를 비교하세요.':'① 디버깅을 눌러 미리 지정한 중단점에서 멈추세요.';
  const host=$('#trace44');host.innerHTML='';
  if(!r.trace)return;
  const [a,b]=r.trace,prev=new Map(a.vars),next=new Map(b.vars);
  const rows=[...new Set([...prev.keys(),...next.keys()])].map(n=>`<tr class="${prev.get(n)!==next.get(n)?'changed44':''}"><th>${safe(n)}</th><td>${safe(prev.get(n)??'—')}</td><td>${safe(next.get(n)??'—')}</td></tr>`).join('');
  host.innerHTML=`<h2>마지막 한 단계 · 변수 비교</h2><table><thead><tr><th>지역 변수</th><th>${safe(a.at)} 실행 전</th><th>${safe(b.at)} 도착</th></tr></thead><tbody>${rows}</tbody></table>`
 }
 function diff(){
  const files=r.draft.files;
  popup('변경 내용 비교',[...new Set([...Object.keys(spec.files),...Object.keys(files)])].map(n=>'<h3>'+safe(n)+'</h3>'+Diff43.html({src:spec.files[n]||''},{src:files[n]||''})).join(''))
 }
 function reset(){
  if(job||Workshop37.locked())return toast('실행을 먼저 마쳐 주세요.');
  popup('처음부터 다시 풀까요?','<p>이 미션의 코드와 관찰 기록, 메모가 초기화됩니다. 완료 기록과 받은 XP는 유지돼요.</p>'+button('취소','close()')+button('초기화','restart()','submit44'))
 }
 function grade(){
  if(job||Workshop37.locked())return toast('실행이나 디버깅을 먼저 종료하세요.');
  if(!r.trace)return toast('먼저 디버깅을 누르고 지역 변수가 보이면 한 단계를 눌러 보세요.');
  const d=r.draft;
  if(d.entry===spec.entry&&Object.keys(d.files).length===Object.keys(spec.files).length&&Object.keys(spec.files).every(n=>d.files[n]===spec.files[n]))return toast('관찰한 내용을 바탕으로 코드를 수정하세요.');
  if(!native)return toast('설치한 CodeStep에서 채점할 수 있어요.');
  job=--serial;$('#missions44').inert=true;$('#results44').textContent='테스트 6개 실행 중…';
  sendNative('project37',{id:job,lang:k,entry:d.entry,files:d.files,inputs40:spec.tests.map(t=>t.input)})
 }
 function reply(id,res){
  if(!job||id!==job)return;
  job=0;$('#missions44').inert=false;
  if(res.status!=='batch'||res.rows?.length!==spec.tests.length){
   results();if(res.status==='cancelled')return toast('채점을 취소했어요.');
   return popup('실행 결과 확인','<pre>'+safe(res.output||res.error||'다시 실행해 주세요.')+'</pre>')
  }
  r.tries++;r.marks=spec.tests.map((t,i)=>res.rows[i]?.status==='ok'&&norm(res.rows[i].output)===norm(t.output));
  const reward=!r.done&&r.marks.every(Boolean);
  if(reward){r.done=true;earn(25,true);tone()}else save();
  results(res.rows,reward);$('#results44').scrollIntoView({block:'nearest'})
 }
 function index(){return Bugs44.list(k).findIndex(m=>m.id===spec.id)}
 function results(rows=[],reward=false){
  const passed=r.marks.filter(Boolean).length,ok=passed===spec.tests.length;
  $('#results44').innerHTML=!r.marks.length?'<p>공개 예시 2개와 비공개 테스트 4개로 확인합니다.</p>':
   `<h2>${passed} / 6 통과　${reward?'+25 XP':'제출 '+r.tries+'회'}</h2>`+
   r.marks.map((v,i)=>'<div class="mark44 '+(v?'':'fail44')+'">'+(v?'✓ ':'× ')+safe(spec.tests[i].tag)+(!v&&i<2&&rows[i]?'<pre>기대 출력　'+safe(spec.tests[i].output)+'\n내 출력　'+safe(rows[i].output||rows[i].status)+'</pre>':'')+'</div>').join('')+
   (ok?'<div class="mGuide44"><b>해결 원리</b>　'+safe(spec.why)+'</div>'+(index()+1<Bugs44.list(k).length?button('다음 미션　›','start('+(index()+1)+')','submit44'):button('목록으로',"hub('"+k+"')")):'<p>실패한 조건을 확인하고 입력을 바꿔 다시 실행해 보세요.</p>')
 }
 function valid(records,workshop){
  const obj=v=>v&&typeof v==='object'&&!Array.isArray(v),str=v=>typeof v==='string';
  const catalog=new Map(Bugs44.keys.flatMap(l=>Bugs44.list(l).map(s=>[key(l,s),l])));
  const snapshot=t=>obj(t)&&str(t.at)&&Array.isArray(t.vars)&&t.vars.length<=30&&t.vars.every(pair=>Array.isArray(pair)&&pair.length===2&&pair.every(str));
  return obj(records)&&Object.entries(records).every(([id,x])=>{
   if(!catalog.has(id)||!obj(x)||x.draft?.lang!==catalog.get(id))return false;
   workshop({index:0,projects:[x.draft]});
   return str(x.note)&&x.note.length<=1200&&typeof x.done==='boolean'&&Number.isSafeInteger(x.tries)&&x.tries>=0&&Array.isArray(x.marks)&&[0,6].includes(x.marks.length)&&x.marks.every(v=>typeof v==='boolean')&&(x.trace===null||Array.isArray(x.trace)&&x.trace.length===2&&x.trace.every(snapshot))
  })
 }
 return {view,mount,hub,start,leave,observe,grade,reply,diff,reset,valid,close:()=>modal.close(),restart:()=>{modal.close();start(index(),true)},hint:()=>popup('디버깅 힌트','<p>'+safe(spec.hint)+'</p>')};
})();
