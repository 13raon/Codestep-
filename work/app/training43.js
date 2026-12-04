const Training43=(()=>{
 const courses=['start','cpp','js','ts','py','java','arduino','pi','piCpp','piServer'];
 const focus={boundary:'기준값 바로 전과 직후에 결과가 어떻게 달라지는지 확인해요.',loop:'반복할 횟수와 멈춰야 할 순간을 구분해요.',sequence:'원소의 위치와 순서를 바꿔 가며 배열을 다뤄요.',text:'문자열을 한 글자씩 읽고 필요한 부분만 바꿔요.',math:'계산 순서를 정하고 몫과 나머지를 활용해요.',format:'출력할 순서와 공백, 기호를 예시와 맞춰요.',branch:'여러 조건이 겹칠 때 어떤 규칙을 먼저 적용할지 정해요.',state:'입력을 차례로 처리하며 이전 값과 현재 값을 추적해요.'};
 const runner=k=>({start:'py',pi:'py',piServer:'py',piCpp:'cpp',arduino:'cpp'}[k]||k);
 const engine=k=>({py:'Python 3',cpp:'C++20',java:'Java 17 · Main.java',js:'JavaScript · Node.js',ts:'TypeScript · Node.js'}[runner(k)]);
 const store=()=>S.training43?.[lang()]?.tasks||{};
 const count=(key,data=store())=>[0,1,2].filter(i=>data[key+'-'+i]?.passed).length;
 const done=()=>Object.values(store()).filter(t=>t.passed).length;
 const labelOf=k=>Drills43.labels[k];
 const task=(k,i)=>Drills43.get(k,i);
 const text=s=>'<pre>'+safe(s)+'</pre>';
 let current=null,busy=false;
 function recommend(){
  const ranking=Rank43.analyze(lang()),data=store();
  const group=ranking.find(g=>count(g.key,data)<3)||ranking[0];
  const choices=[0,1,2],key=group.key;
  const item=i=>data[key+'-'+i];
  const i=choices.find(i=>item(i)&&!item(i).passed)??choices.find(i=>!item(i)?.passed)??0;
  return {ranking,group,key,i}
 }
 function link(){
  if(!courses.includes(lang()))return '';
  const {key,i}=recommend();
  return '<button class="jump43" onclick="nav(\'training\')"><span><small>맞춤 훈련　·　'+safe(labelOf(key))+'</small><b>'+safe(task(key,i).title)+'</b></span><span>'+done()+' / 24　›</span></button>'
 }
 function guide(){
  popup('맞춤 훈련 추천 기준','<div class="about43"><p>지금 선택한 과정에서 최근 실습 제출의 테스트 결과와 이전 학습 기록을 살펴보고 연습할 유형을 고릅니다. 한 번 틀렸다고 원인이 확정되는 것은 아니에요.</p><p>기록이 부족하면 시작 문제를 안내합니다. 실행 도구 오류나 채점 취소는 실습 오답으로 세지 않습니다. 유형별로 다른 세 문제를 준비했어요.</p><p>예제 실행은 연습용입니다. 제출하면 공개 예제 2개와 숨은 테스트 4개를 검사해요. 문제마다 최초 통과 시 15 XP를 받습니다. 기본·심화 과정과 마스터 달성 조건은 그대로입니다.</p><p>코드와 최근 서로 다른 제출 두 건은 이 기기에 저장합니다. 채점 기록을 비교할 때는 같은 입력에 대한 결과를 비교합니다.</p></div>')
 }
 function view(){
  current=null;
  const k=lang();if(!courses.includes(k))return '<p>코딩 실습을 지원하는 과정에서 열어 주세요.</p>';
  const {ranking,group,key,i}=recommend(),data=store(),n=done(),item=data[key+'-'+i],t=task(key,i);
  const select=piWindow?'<b>'+safe(names[k])+'</b>':'<select aria-label="맞춤 훈련 과정" onchange="choose(this.value)">'+courses.slice(0,7).map(v=>'<option value="'+v+'" '+(k===v?'selected':'')+'>'+safe(names[v])+'</option>').join('')+'</select>';
  const groups=ranking.map(g=>{
   const key=g.key,completed=count(key,data);
   return `<section class="group43"><div class="row43"><h3>${safe(labelOf(key))}</h3><small>${completed} / 3 완료</small></div><p>${g.attempts?'최근 실습 테스트 '+(g.attempts-g.wrong)+' / '+g.attempts+' 통과　·　':''}${g.score===0&&!g.attempts&&!completed?focus[key]:safe(g.reason)}</p>
   <div class="tasks43">${[0,1,2].map(i=>{
    const r=data[key+'-'+i],status=r?.passed?'완료':r?.tries?'다시 풀기':r?'이어서':'시작';
    return '<button onclick="Training43.open(\''+key+'\','+i+')" class="'+(r?.passed?'cleared43':'')+'"><span><em>'+(r?.passed?'✓':'0'+(i+1))+'</em>'+safe(task(key,i).title)+'</span><small>'+status+'　›</small></button>'
   }).join('')}</div></section>`
  }).join('');
  return `<div id="train43"><header class="row43"><h1>맞춤 훈련</h1><div class="actions43">${select}<button class="link" onclick="Training43.guide()">추천 기준</button></div></header>
   <div class="hero43"><div><small>${n===24?'전체 훈련 완료 · 다시 풀기':'추천 문제'}　/　${safe(labelOf(key))}</small><h2>${safe(t.title)}</h2><p>${safe(group.reason)}</p>
   <button class="btn" id="start43" onclick="Training43.open('${key}',${i})">${item?.passed?'다시 풀기':item?'이어서 풀기':'훈련 시작하기'}　›</button></div>
   <div class="meter43" style="--arc:${n*15}deg"><span><b>${n} / 24</b>문제 완료</span></div></div>
   <div class="row43 sub43"><h2>유형별 연습</h2><small>${engine(k)}　·　첫 통과 +15 XP</small></div><div class="groups43">${groups}</div></div>`
 }
 function open(key,i){
  if(busy||!Drills43.keys.includes(key)||![0,1,2].includes(i))return;
  modal.close();
  const k=lang(),t=task(key,i),id=key+'-'+i;
  const course=(S.training43??={})[k]??={tasks:{}};
  const r=course.tasks[id]??={src:starters[runner(k)],tries:0,passed:false,marks:[],versions:[],hint:false};
  current={key,i,k,t,r};editor='training43';session=null;page='training';save();
  root.innerHTML=`<div id="solve43"><header class="row43"><button class="link" id="back43" onclick="nav('training')">‹　맞춤 훈련</button><b>${safe(names[k])}　·　${engine(k)}</b></header>
   <div class="work43"><section><small>${safe(labelOf(key))}　/　변형 문제 ${i+1} / 3</small><h1>${safe(t.title)}</h1><p>${safe(t.description)}</p>
   <h3>입력</h3><p>${safe(t.input)}</p><h3>출력</h3><p>${safe(t.output)}</p>
   <div class="examples43">${t.tests.slice(0,2).map((test,j)=>'<div><h3>예제 '+(j+1)+'</h3><small>입력</small>'+text(test.input)+'<small>출력</small>'+text(test.output)+'</div>').join('')}</div>
   <details id="hint43" ${r.hint?'open':''}><summary>풀이 힌트</summary><p>${safe(t.hint)}</p></details></section>
   <section><div class="row43"><h2>내 풀이</h2><small id="save43">자동 저장</small></div>
   <textarea id="src43" aria-label="맞춤 훈련 코드" spellcheck="false" maxlength="16000" autocapitalize="off"></textarea>
   <div class="row43"><button id="compare43" class="link" onclick="Training43.compare()">수정 전후 비교</button><div class="actions43"><button class="btn outline" id="sample43" onclick="Training43.run(false)">예제 실행</button><button class="btn" id="submit43" onclick="Training43.run(true)">제출하기</button></div></div>
   <div id="result43" aria-live="polite"></div></section></div></div>`;
  const area=$('#src43');area.value=r.src;
  area.oninput=()=>{r.src=area.value;save();$('#save43').textContent='저장됨';sync();$('#result43').innerHTML=history(r)};
  area.onkeydown=e=>{if(e.key==='Tab'&&!e.shiftKey&&!busy&&area.value.length<15997){e.preventDefault();area.setRangeText('    ',area.selectionStart,area.selectionEnd,'end');area.oninput()}};
  $('#hint43').ontoggle=e=>{if(e.target.open&&!r.hint){r.hint=true;save()}};
  $('#result43').innerHTML=history(r);sync();scrollTo(0,0)
 }
 function pair(){
  const {r}=current,[a,b]=r.versions;
  if(a&&a.src!==r.src)return [a,{src:r.src}];
  return [b,a]
 }
 function sync(){
  $('#compare43').disabled=busy||!pair()[0]
 }
 function compare(){
  if(!current||busy)return;
  const [before,after]=pair();if(!before)return;
  popup('수정 전후 비교','<div id="compareBox43"><p>'+(after.total?'최근 서로 다른 제출 두 건입니다.':'마지막 제출과 현재 작성 중인 코드입니다. 다시 제출하면 테스트 결과도 비교할 수 있어요.')+'</p>'+Diff43.html(before,after)+'</div>')
 }
 function history(r){
  const v=r.versions[0];
  return v?'<p class="caption43">제출 '+r.tries+'회　·　최근 '+v.passed+' / '+v.total+' 통과'+(r.passed?'　·　첫 통과 보상 지급 완료':'')+(r.src!==v.src?'　·　수정 후 미제출':'')+'</p>':'<p class="caption43">예제 2개를 실행한 뒤 전체 6개 테스트에 도전하세요. 첫 통과 시 15 XP를 받아요.</p>'
 }
 function next(){
  if(!current||busy)return;
  const {key}=current;
  const local=[0,1,2].find(i=>!store()[key+'-'+i]?.passed);
  if(local!==undefined)return open(key,local);
  if(done()===24)return nav('training');
  const pick=recommend();open(pick.key,pick.i)
 }
 const norm=x=>String(x??'').replace(/\r\n?/g,'\n').trimEnd();
 async function run(all){
  if(busy||!current)return;
  const ctx=current,{t,r}=ctx,area=$('#src43'),out=$('#result43'),src=area.value;
  if(!src.trim()){out.textContent='먼저 코드를 작성해 주세요.';return}
  const tests=all?t.tests:t.tests.slice(0,2);
  const buttons=[...document.querySelectorAll('#solve43 button')];
  busy=true;buttons.forEach(el=>el.disabled=true);area.readOnly=true;
  out.textContent='테스트 '+tests.length+'개 실행 중…';
  try{
   const rows=await runNative(tests.map(test=>test.input.replace(/\n?$/,'\n')),src);
   if(!out.isConnected||current!==ctx)return;
   const first=rows?.[0];
   if(!first||['missing','busy','cancelled'].includes(first.status)){out.textContent=first?.output||'실행 결과를 받지 못했어요. 다시 시도하세요.';return}
   const marks=tests.map((v,j)=>rows[j]?.status==='ok'&&norm(rows[j].output)===norm(v.output));
   const passed=marks.filter(Boolean).length,ok=passed===tests.length;
   let reward=0;
   if(all){
    const v={src,marks,total:tests.length,passed,tags:tests.map((v,j)=>j<2?'예제 '+(j+1):'숨은 테스트 '+(j-1))};
    const prev=r.versions.find(old=>old.src!==src);
    r.versions=prev?[v,prev]:[v];r.tries++;r.marks=marks;
    if(ok)Week46.credit('practice',t.title);
    if(ok&&!r.passed){r.passed=true;reward=15;earn(reward,!r.hint&&r.tries===1)}
    save();tone(ok)
   }
   const issue=rows.find(row=>row.status!=='ok');
   const summary=issue?text(rows.indexOf(issue)>1?'숨은 테스트에서 실행이 중단됐어요. 입력 범위와 종료 조건을 확인하세요.':issue.output||'실행을 마치지 못했어요. 입력과 반복문을 확인하세요.'):'';
   const lines=tests.map((v,j)=>{
    const row=rows[j],good=marks[j];
    const result=good?'통과':!row?'미실행':row.status==='timeout'?'시간 초과':row.status!=='ok'?'실행 오류':'오답';
    const details=!good&&row?.status==='ok'?(j<2?text('기대 출력\n'+v.output+'\n\n내 출력\n'+(row.output||'(출력 없음)')):'<p>'+safe(v.tag)+'</p>'):'';
    return '<li class="'+(good?'pass43':'fail43')+'"><span>'+(j<2?'공개 예제 '+(j+1):'숨은 테스트 '+(j-1))+'</span><b>'+result+'</b>'+details+'</li>'
   }).join('');
   out.innerHTML='<h3>'+(all?'전체 테스트':'예제 실행')+'　'+passed+' / '+tests.length+' 통과'+(reward?'　+15 XP':'')+'</h3>'+summary+'<ul>'+lines+'</ul>'+
    (all?history(r):'')+(ok&&all?'<button class="btn full" onclick="Training43.next()">'+(done()===24?'훈련 결과 보기':'다음 훈련　›')+'</button>':'')+(all?Week46.back():'');
   out.scrollIntoView({block:'nearest'})
  }catch(e){out.textContent='실행을 마치지 못했어요. '+e.message}
  finally{busy=false;buttons.forEach(el=>el.disabled=false);area.readOnly=false;if(out.isConnected)sync()}
 }
 function valid(data){
  const obj=v=>!!v&&typeof v==='object'&&!Array.isArray(v);
  const src=s=>typeof s==='string'&&s.length<=16000;
  const marks=v=>Array.isArray(v)&&v.length===6&&v.every(x=>typeof x==='boolean');
  const version=v=>obj(v)&&src(v.src)&&marks(v.marks)&&v.total===6&&v.passed===v.marks.filter(Boolean).length&&Array.isArray(v.tags)&&v.tags.length===6&&v.tags.every(t=>typeof t==='string'&&t.length<=100);
  return obj(data)&&Object.entries(data).every(([k,c])=>courses.includes(k)&&obj(c)&&obj(c.tasks)&&Object.entries(c.tasks).every(([id,r])=>{
   const [key,i]=id.split('-');
   return Drills43.keys.includes(key)&&/^[0-2]$/.test(i)&&id===key+'-'+i&&obj(r)&&src(r.src)&&Number.isSafeInteger(r.tries)&&r.tries>=0&&typeof r.passed==='boolean'&&typeof r.hint==='boolean'&&Array.isArray(r.versions)&&r.versions.length<=Math.min(2,r.tries)&&r.versions.every(version)&&
    (r.tries?marks(r.marks)&&r.versions.length>0&&r.marks.every((m,j)=>r.versions[0].marks[j]===m):!r.passed&&Array.isArray(r.marks)&&!r.marks.length)
  }))
 }
 return {view,link,open,run,next,guide,compare,valid,recommend}
})();
