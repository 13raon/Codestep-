const Master=(()=>{
 const state=()=>P().master??={done:[],draft:{},notes:[],best:0};
 const outstanding=(k=lang())=>{
  const b=S.courses[k];return (b?.errors?.length||0)+(b?.advanced?.errors?.length||0)
 };
 const practiced=(k=lang())=>!!(k==='github'&&S.courses[k]?.legacyGit31)||Array.from({length:taskCount(k)},(_,i)=>i).every(i=>S.courses[k]?.solved?.includes(i));
 const tasksFor=()=>PROJECTS[lang()];
 const theory=(k=lang())=>{
  const a=S.courses[k]?.advanced;
  return Path3.complete(k)&&Check32.cleared(k,3)&&Check32.cleared(k,2)&&!!a&&ADVANCED[k].lessons.every((_,i)=>a.done.includes(i))&&ADVANCED[k].labs.every((_,i)=>a.labs.includes(i))
 };
 function passed(k=lang()){
  const m=S.courses[k]?.master;
  return !!m&&theory(k)&&practiced(k)&&PROJECTS[k].every((_,i)=>m.done.includes(i))&&m.best>=90&&!!m.signed
 }
 const back=()=>'<button class="link" onclick="nav(\'master\')">‹　실전 프로젝트</button>';
 function badge(k){
  const m=S.courses[k]?.master;
  return passed(k)?'마스터 달성 ✓':'실전 '+(m?.done.length||0)+' / '+PROJECTS[k].length+'　·　종합 시험 '+(m?.best?m.best+'%':'미통과')
 }
 function strip(){
  return `<button class="master-strip spread" onclick="nav('master')"><span class="row">${icon('trophy',23)}실전 프로젝트</span><small>${badge(lang())}　›</small></button>`
 }
 function revisit(){
  if(!P().errors.length&&!unlocked())return lockedInfo();
  P().track=P().errors.length?'basic':'advanced';save();nav('review')
 }
 function next(){
  if(Path3.complete(lang())&&!unlocked())return Check32.hub();
  const adv=Path3.complete(lang()),d=adv?P().advanced:P();
  const ids=Path3.order(lang(),adv);
  const u=ids.find(i=>!d?.labs.includes(i)||[0,1,2,3,4].some(j=>!d?.done.includes(i*5+j)));
  if(u===undefined)return Check32.hub();
  P().track=adv?'advanced':'basic';goUnit(u??0)
 }
 function hub(){
  const m=state(),done=theory(),a=ADVANCED[lang()],b=COURSES[lang()],count=b.length+a.lessons.length,finished=P().done.length+(P().advanced?.done.length||0);
  const cards=tasksFor().map((t,i)=>{
   const lock=i>=2&&!unlocked(),ok=m.done.includes(i);
   return (i===0?'<h2>기본 적용</h2>':i===2?'<h2>심화 적용</h2>':'')+`<button class="listbtn" onclick="Master.open(${i})"><span class="chip ${ok?'':'gray'}">${ok?icon('check',20):lock?icon('lock',18):i+1}</span><div><small>${t.steps?'모의 작업 · '+t.steps.length+'단계':'직접 구현 · '+t.tests.length+'개 테스트'}</small>${safe(t.title)}</div><small>${ok?'통과':lock?'잠김':m.draft[i]?'이어서':'도전'}　›</small></button>`
  }).join('');
  const mid=(!outstanding()||m.exam)&&practiced()&&m.done.length===tasksFor().length;
  return `<div class="stack master-hub"><button class="link" onclick="nav('learn')">‹　학습으로</button>
  <div class="master-hero"><small>${label()}　 /　${passed()?'마스터 달성 ✓':'숙련도 평가'}</small><h1>실전 프로젝트</h1><p>기본부터 심화까지 모든 레슨과 유닛 과제, 과정별 실습과 실전 과제, 종합 시험 90% 이상, 마지막 프로젝트의 자기 평가를 모두 마치세요.</p>
  <div class="master-counts"><div>레슨<b>${finished} / ${count}</b></div><div>유닛 과제<b>${P().labs.length+(P().advanced?.labs.length||0)} / ${count/5}</b></div><div>실전 과제<b>${m.done.length} / ${tasksFor().length}</b></div></div>
  ${done?'':btn('남은 유닛 이어가기','Master.next()','outline full')}</div>
  ${Cap40.link()}
  <button class="listbtn" onclick="nav('${['piOS','github'].includes(lang())?'osLab':'tasks'}')">${icon('code',28)}<div><small>필수 실습 · ${P().solved.length} / ${taskCount(lang())}</small>${['piOS','github'].includes(lang())?'가상 터미널 미션':'과정별 코딩 실습'}</div>›</button>
  ${outstanding()?'<button class="listbtn" onclick="Master.revisit()">'+icon('book',26)+'<div><small>시험 전 필수 복습</small>남은 오답 '+outstanding()+'문제</div>›</button>':''}
  ${btn('단계 평가와 통과 기록','Check32.hub()','outline full')}${Road31.card()}${Studio31.kitCard()}${cards}<h2>최종 평가</h2>
  <div class="card"><h3>종합 시험　${m.best?'최고 '+m.best+'%':''}</h3><p>유닛마다 한 문제씩 총 ${count/5}문제예요. 보기 순서를 섞고 시험을 끝내면 오답과 복습할 유닛을 알려드려요.</p>
  ${done&&mid?btn(m.exam?'시험 이어가기':m.last?'다시 응시하기':'시험 시작','Master.exam()','full'):'<p class="master-lock">단계 평가와 모든 레슨, 유닛 과제, 과정별 실습과 실전 과제를 통과하고 남은 오답을 복습하면 열려요.</p>'}
  ${m.last?btn('최근 결과와 오답 보기','Master.report()','outline full'):''}</div>
  <div class="card"><h3>${safe(BRIEFS[lang()][0])}</h3><p>${safe(BRIEFS[lang()][1])}</p>${btn(m.signed?'완료한 기록 보기':unlocked()?'프로젝트 수행 기록':'프로젝트 요구 사항 보기','Master.portfolio()','outline full')}</div></div>`
 }
 let index=0;
 function open(i){
  if(i>=2&&!unlocked())return lockedInfo();
  index=i;const t=tasksFor()[i],m=state(),cmd=!!t.steps;
  const mode=({start:'py',pi:'py',piServer:'py',arduino:'cpp',piCpp:'cpp'})[lang()]||lang();
  root.innerHTML=`<div class="workbench master-work"><div class="spread">${back()}<b>${label()} · ${i<2?'기본':'심화'}</b></div><div class="bench"><section>
  <span class="tag">${m.done.includes(i)?'통과 ✓':'프로젝트 '+(i+1)}</span><h1>${safe(t.title)}</h1><p>${safe(t.goal)}</p><h3>${cmd?'작업 순서':'입력과 출력'}</h3><p>${safe(t.format)}</p>
  ${cmd?'<ol>'+t.steps.map((r,j)=>'<li id="mstep'+j+'">'+safe(r[0])+'</li>').join('')+'</ol>':'<h3>예제 입력</h3><pre>'+safe(t.tests[0].input)+'</pre><h3>예제 출력</h3><pre>'+safe(t.tests[0].output)+'</pre>'}
  ${t.starter?'<details><summary>자동으로 붙는 코드</summary><pre>'+safe((t.prefix||'')+'\n…\n'+(t.suffix||''))+'</pre></details>':''}<details data-hint><summary>설계 힌트</summary><p>${safe(t.hint)}</p></details></section>
  <section><div class="spread"><h2>${cmd?'단계별 답안':({java:'Java 17',cpp:'C++20',py:'Python 3',js:'Node.js 22',ts:'TypeScript'})[mode]}</h2><small>자동 저장</small></div>
  <textarea class="source" maxlength="64000" spellcheck="false" aria-label="실전 답안" placeholder="${cmd?'1단계부터 한 줄에 답 하나씩 적으세요.':'한 줄을 읽어 결과를 출력하세요.'}"></textarea>
  <div class="spread controls"><small>${cmd?'가상 환경 · 실제 명령 실행 안 함':'한 줄 입력 · 공백 구분'}</small><div class="row">${btn(cmd?'중간 점검':'예제 실행','Master.grade(false)','outline')}${btn('제출하고 채점','Master.grade(true)')}</div></div>
  <div class="sideNote" id="mresult" aria-live="polite">${cmd?'제시한 명령과 옵션을 기준으로 검사해요. 동등한 다른 구문은 인식하지 못할 수 있어요.':'신뢰하는 코드만 실행하세요. 첫 제출 통과 시 50 XP를 받아요.'+(['pi','arduino','piCpp'].includes(lang())?' 실제 보드 없이 표준 입력으로 제어 로직을 검증해요.':'')+(mode==='ts'?' 제출 전 타입도 검사해요.':'')}</div></section></div></div>`;
  Skills32.watch('project'+i);const el=$('.source');el.value=m.draft[i]??t.starter??(cmd?'':lang()==='start'?starters.start:starters[mode]);
  el.oninput=()=>{m.draft[i]=el.value;save()};
  el.onkeydown=e=>{if(e.key==='Tab'&&!e.shiftKey){e.preventDefault();el.setRangeText('    ',el.selectionStart,el.selectionEnd,'end');el.oninput()}};
  if(!cmd)Review36.attach(el,$('#mresult'),lang());
  scrollTo(0,0)
 }
 let typeResolve;
 const reply=window.feedbackReply;
 window.feedbackReply=payload=>{
  if(payload[0]===-20&&typeResolve){const r=typeResolve;typeResolve=null;r(payload[1]);return}reply(payload)
 };
 async function grade(all){
  if(running)return;
  const t=tasksFor()[index],el=$('.source'),src=el.value,out=$('#mresult'),m=state(),program=t.starter?(t.prefix||'')+'\n'+src+'\n'+(t.suffix||''):src;
  if(!src.trim()){out.textContent='답안을 먼저 입력하세요.';return}
  const lock=v=>{running=v;el.readOnly=v;document.querySelectorAll('.workbench button').forEach(b=>b.disabled=v)};
  lock(true);out.textContent='답안을 검토하고 있어요…';
  try{
   if(t.steps){
    const lines=src.trim().split('\n').map(x=>x.trim().replace(/\s+/g,' '));
    for(let j=0;j<t.steps.length;j++){
     const [,answers,hint]=t.steps[j];
     if(!lines[j]&&!all){out.textContent=j+'단계까지 맞았어요. 다음 작업을 작성하세요.';return}
     if(!answers.split(/\|(?=\S)/).includes(lines[j])){
      out.innerHTML='<b>'+(j+1)+'단계 확인</b><p>'+safe(hint)+'</p><details><summary>정답 예시 보기</summary><pre>'+safe(answers.split(/\|(?=\S)/)[0])+'</pre></details>';return
     }
    }
    if(lines.length!==t.steps.length){out.textContent='단계 수에 맞춰 불필요한 줄을 지워 주세요.';return}
   }else{
    if(all&&lang()==='ts'&&native){
     const data=await new Promise(r=>{typeResolve=r;sendNative('feedback',{id:-20,lang:'ts',source:program})});
     const err=data.rows?.find(x=>x.level==='error');
     if(data.error||err){out.textContent=data.error||err.line+'줄 · '+err.tip+' '+err.raw;return}
    }
    const tests=all?t.tests:t.tests.slice(0,1),rows=await runNative(tests.map(x=>x.input+'\n'),program);
    for(const [j,test] of tests.entries()){
     const r=rows[j];
     if(r?.status!=='ok'){out.textContent=r?.output||'실행을 완료하지 못했어요.';return}
     if(r.output.trim().replace(/\s+/g,' ')!==test.output){
      out.innerHTML='<b>테스트 '+(j+1)+'에서 결과가 달라요.</b><pre>'+safe('입력\n'+test.input+'\n기대 출력\n'+test.output+'\n내 출력\n'+r.output.slice(0,1500))+'</pre>';return
     }
    }
   }
   if(all)Skills32.challenge('project'+index,true);
   const first=all&&!m.done.includes(index);
   if(first){m.done.push(index);m.draft[index]=src;earn(50,true)}
   out.innerHTML=all?'<b>전체 통과! '+(first?'+50 XP':'')+'</b>'+btn('실전 프로젝트로','nav(\'master\')','outline full'):'확인한 예제를 통과했어요. 제출하면 완료로 기록돼요.';tone(true);if(all&&!t.steps)Review36.refresh()
  }finally{lock(false);out.scrollIntoView({block:'nearest'})}
 }
 const shuffle=a=>{for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
 const item=([adv,id,n])=>(adv?ADVANCED[lang()].lessons:COURSES[lang()])[id].questions[n];
 function exam(){
  if((outstanding()&&!state().exam)||!theory()||!practiced()||!tasksFor().every((_,i)=>state().done.includes(i)))return;
  const m=state();
  if(!m.exam){
   const keys=[];
   for(const adv of [false,true]){
    const list=adv?ADVANCED[lang()].lessons:COURSES[lang()];
    for(let j=0;j<list.length;j+=5){
     const id=j+Math.floor(Math.random()*5),l=list[id];
     keys.push([adv,id,Math.floor(Math.random()*(l.field?2:l.questions.length)),shuffle([0,1,2,3])])
    }
   }
   m.exam={keys:shuffle(keys),answers:[]};save()
  }
  const {keys,answers}=m.exam,i=answers.length,key=keys[i],q=item(key);
  root.innerHTML=`<div class="play"><div class="row">${back()}${bar(i,keys.length)}<b>${i+1} / ${keys.length}</b></div>
  <section class="quiz"><small>${label()} · 종합 시험</small><h1>${safe(q.prompt)}</h1>${q.code?'<pre>'+safe(q.code)+'</pre>':''}<div class="answers">${key[3].map((n,j)=>'<button class="choice" onclick="Master.mark('+n+')"><span>'+(j+1)+'</span>'+safe(q.choices[n])+'</button>').join('')}</div>
  ${btn(i===keys.length-1?'채점하기':'다음 문제','Master.advance()','full')}<p class="soft">정답과 해설은 제출 후 확인할 수 있어요. 진행 상황은 자동 저장됩니다.</p></section></div>`;
  $('.quiz .btn').disabled=true;if(Number.isInteger(m.exam.pick))mark(m.exam.pick);scrollTo(0,0)
 }
 function mark(n){
  const e=state().exam;e.pick=n;save();
  document.querySelectorAll('.choice').forEach((b,i)=>b.classList.toggle('on',e.keys[e.answers.length][3][i]===n));$('.quiz .btn').disabled=false
 }
 function advance(){
  const m=state(),e=m.exam;if(!Number.isInteger(e.pick))return;
  e.answers.push(e.pick);delete e.pick;
  if(e.answers.length<e.keys.length){save();return exam()}
  const misses=e.keys.flatMap((k,i)=>item(k).answer===e.answers[i]?[]:[[k,e.answers[i]]]);
  const score=Math.floor(100*(e.keys.length-misses.length)/e.keys.length),bonus=score>=90&&m.best<90;
  m.last={score,total:e.keys.length,misses};m.best=Math.max(score,m.best);delete m.exam;
  if(bonus)earn(100,!misses.length);else save();nav('master');report()
 }
 function report(){
  const {score,total,misses}=state().last;
  popup('종합 시험 · '+score+'%',`<p>${total}문제 중 ${total-misses.length}개 정답 · ${score>=90?'통과':'90% 이상이 목표예요. 오답을 복습하고 다시 응시하세요.'}</p><div class="stack">${misses.map(([k,sel])=>{
   const q=item(k),[a,id]=k,l=(a?ADVANCED[lang()].lessons:COURSES[lang()])[id];
   return `<div class="card"><h3>${safe(l.title)}</h3><p>${safe(q.prompt)}</p>${q.code?'<pre>'+safe(q.code)+'</pre>':''}<p>내 답 · ${safe(q.choices[sel])}</p><b>정답 · ${safe(q.choices[q.answer])}</b><p>${safe(q.why)}</p>${btn('해당 유닛 복습','serverVisit('+a+','+Math.floor(id/5)+')','outline full')}</div>`
  }).join('')}</div>`+btn('확인','modal.close()','full'))
 }
 function portfolio(){
  const m=state(),[title,brief,...criteria]=BRIEFS[lang()];
  const locked=!unlocked(),ready=m.best>=90&&theory()&&practiced()&&tasksFor().every((_,i)=>m.done.includes(i));
  root.innerHTML=`<div class="play master-log">${back()}<section class="quiz"><small>${label()} · 최종 프로젝트</small><h1>${safe(title)}</h1><p>${safe(brief)}</p>${Studio31.kitCard(true)}<div class="sideNote">직접 만든 결과물을 기준으로 각 항목에 구현 방법과 관찰 결과를 적으세요. 앱은 이 기록을 자동 채점하지 않아요. 비공개 정보는 적지 마세요.</div>
  ${criteria.map((r,i)=>`<label><b>${i+1}. ${safe(r)}</b>${locked?'':`<textarea maxlength="3000" data-note="${i}" placeholder="구현한 내용, 테스트 결과 또는 작업 파일 위치" oninput="Master.note(${i},this.value)">${safe(m.notes[i])}</textarea>`}</label>`).join('')}
  <p class="soft">${locked?'기본 학습을 마치면 기록할 수 있어요.':!ready?'기록은 자동 저장돼요. 실전 과제와 종합 시험을 통과하면 자기 평가를 마칠 수 있어요.':m.signed?'자기 평가 완료 · '+m.signed:'네 항목을 직접 확인한 뒤 제출하세요.'}</p>
  ${ready?btn('직접 구현하고 검증했습니다','Master.sign()','full'):''}${btn('실전 프로젝트로 돌아가기',"nav('master')",'outline full')}</section></div>`;scrollTo(0,0)
 }
 function note(i,v){const m=state();m.notes[i]=v;delete m.signed;save()}
 function sign(){
  const m=state();
  if(m.best<90||!theory()||!practiced()||!tasksFor().every((_,i)=>m.done.includes(i)))return;
  if([0,1,2,3].some(i=>!m.notes[i]?.trim()))return toast('네 항목의 구현과 검증 내용을 모두 기록하세요.');
  m.signed=date();save();nav('master');popup(label()+' 마스터 달성', '<p>모든 유닛과 실전 과제, 종합 시험, 최종 프로젝트 자기 평가를 마쳤어요. 이 표시는 앱 안에서의 성취 기록이에요.</p>'+btn('완료','modal.close()','full'))
 }
 function field(){
  const brief=(advanced()?ADV_BRIEFS:BASIC_BRIEFS)[lang()][C().unit];
  if(!brief)return '';
  return '<div class="master-mini"><small>'+(advanced()?'심화':'기본')+' 적용 · 미니 프로젝트</small><h3>'+safe(brief[0])+'</h3><details><summary>검증 기준</summary><p>'+safe(brief[1])+'</p></details><label>내 풀이와 확인 결과<textarea maxlength="2400" oninput="Master.memo(this.value)" placeholder="직접 만든 예시나 관찰한 결과를 적으세요. 자동 저장됩니다.">'+safe(C().mini?.[C().unit])+'</textarea></label><small>자율 연습 · 직접 검증</small></div>'
 }
 function memo(v){(C().mini??={})[C().unit]=v;save()}
 function worked(l){
  if(l.reading)return '';
  const q=l.questions[0];
  return '<details class="server-reading"><summary>풀이 과정 살펴보기</summary><p>'+safe(q.prompt)+'</p>'+(q.code?'<pre>'+safe(q.code)+'</pre>':'')+'<div><strong>'+safe(q.choices[q.answer])+'</strong><p>'+safe(q.why)+'</p></div></details>'
 }
 return {hub,revisit,strip,field,memo,next,grade,open,exam,mark,advance,report,portfolio,note,sign,badge,passed,worked}
})();
