const Check32=(()=>{
 const all={...CHECK_CORE32,...CHECK_WEB32,...CHECK_BOARD32};
 const half=(k,a)=>Math.ceil(Path3.order(k,a).length/2);
 const range=(k,i)=>{const a=i>=2,ids=Path3.order(k,a),n=half(k,a);return i%2?ids.slice(n):ids.slice(0,n)};
 const name=i=>['기본 중간','기본 마무리','심화 중간','심화 마무리'][i];
 const base=()=>advanced()?2:0;
 const active=i=>(P().checks32??={})[i]??={round:0,step:0,marks:[]};
 const passed=(k,i)=>!!S.courses[k]?.checks32?.[i]?.passed;
 const cleared=(k,i)=>passed(k,i)||!!S.courses[k]?.kept32?.[i];
 function migrate(k,c){
  if(c.kept32)return;
  const keep=c.kept32={};
  for(const a of [false,true]){
   const d=a?c.advanced:c;if(!d)continue;
   const i=a?2:0,second=range(k,i+1);
   if(d.done.some(x=>second.includes(Math.floor(x/5)))||d.labs.some(x=>second.includes(x))||second.includes(d.unit))keep[i]=true;
  }
  if(c.priorAccess||c.advanced||Path3.complete(k))keep[0]=keep[1]=true;
  if(c.master?.exam||c.master?.signed||c.master?.best>=90)keep[2]=keep[3]=true
 }
 const blocked=u=>!cleared(lang(),base())&&unitOrder().indexOf(u)>=half(lang(),advanced());
 const complete=(c,u)=>c?.labs.includes(u)&&[0,1,2,3,4].every(n=>c.done.includes(5*u+n));
 function needed(){
  for(const i of [base(),base()+1])if(!cleared(lang(),i)&&range(lang(),i).every(u=>complete(C(),u)))return i;
  return null
 }
 function guard(u){
  if(!blocked(u))return false;
  prompt(base());return true
 }
 function prompt(i){
  popup(name(i)+' 평가','<p>다음 구간은 개념 확인, 오류 수정, 직접 구현, 응용 설계 기록을 마치면 열려요. 중간 평가는 준비가 되면 미리 도전할 수 있어요.</p>'+btn('단계 평가 보기','Check32.hub()','full')+btn('앞 구간 이어가기','Check32.study('+i+')','outline full'))
 }
 function study(i){
  const a=i>=2;
  if(a&&!unlocked())return lockedInfo();
  P().track=a?'advanced':'basic';
  const ids=range(lang(),i);goUnit(ids.find(u=>!complete(C(),u))??ids[0])
 }
 function display(body){
  session=null;editor=null;modal.close();
  root.innerHTML='<div class="road31 exam32"><div class="spread"><button class="link" onclick="nav(\'learn\')">‹　학습으로</button><button class="link" onclick="Skills32.open()">내 숙련도　›</button></div>'+body+'</div>';scrollTo(0,0)
 }
 const eligible=i=> (i<2||unlocked())&&(!(i%2)||cleared(lang(),i-1));
 function hub(){
  const k=lang();
  display('<h1>'+label()+' · 단계 평가</h1><p>개념·예측 5문제 중 4개 이상 정답 → 오류 수정 → 직접 구현 → 응용 설계 자기 평가 순서로 진행해요. 처음 통과하면 단계마다 80 XP를 받아요.</p><div class="roadPair">'+all[k].map((t,i)=>{
   const r=active(i),ids=range(k,i),adv=i>=2,c=adv?P().advanced:P(),n=ids.filter(u=>complete(c,u)).length;
   const status=r.passed?(r.assisted?'힌트 활용 통과':'힌트 없이 통과'):!eligible(i)?'잠김':cleared(k,i)?'기존 진도 유지':r.keys?'이어서 평가':'응시 가능';
   return '<section class="roadBox"><small>'+name(i)+'　/　'+status+'</small><h2>'+safe(t.title)+'</h2><p>관련 유닛 '+n+' / '+ids.length+'개 완료</p>'+bar(n,ids.length,'#138477')+'<div class="kit-tabs">'+(eligible(i)?btn(r.passed?'결과 보기':r.keys?'이어서 평가':'평가 시작','Check32.open('+i+')'):btn(adv&&!unlocked()?'기본 과정 안내':'중간 평가 먼저 보기',adv&&!unlocked()?'lockedInfo()':'Check32.open('+(i-1)+')','outline'))+(eligible(i)?btn('관련 유닛','Check32.study('+i+')','outline'):'')+'</div></section>'
  }).join('')+'</div><p>중간 평가를 통과하면 다음 절반을 공부할 수 있어요. 기본 마무리 평가와 기본 진도를 모두 마치면 심화가 열려요. 심화 마무리 평가는 종합 시험에 반영돼요.</p>')
 }
 function init(i,r){
  const pool=range(lang(),i),rank=pool.map(Skills32.summary).sort((a,b)=>b.wrong-a.wrong||a.score-b.score);
  const weak=rank.find(x=>x.wrong||x.seen&&x.score<75);
  r.keys=Array.from({length:5},(_,j)=>{
   const u=j===0&&weak?weak.u:pool[(Math.floor(j*pool.length/5)+r.round)%pool.length];
   const id=5*u+[0,1,2,1,4][j],l=lessons()[id],n=(j+r.round)%l.questions.length,q=l.questions[n];
   const order=q.choices.map((_,k)=>k);
   for(let p=order.length-1;p>0;p--){const x=Math.floor(Math.random()*(p+1));[order[x],order[p]]=[order[p],order[x]]}
   return [id,n,order]
  });save()
 }
 function open(i){
  if(!eligible(i))return hub();
  P().track=i>=2?'advanced':'basic';C();
  const r=active(i),t=all[lang()][i];if(!r.keys)init(i,r);save();
  const head='<button class="link" onclick="Check32.hub()">‹　단계 평가 목록</button><h1>'+name(i)+' · '+safe(t.title)+'</h1><div class="steps32">'+['개념과 예측','오류 수정','직접 구현','응용 설계'].map((x,n)=>'<span class="'+(r.step===n?'selected':r.step>n?'done':'')+'">'+(r.step>n?'✓ ':n+1+'. ')+x+'</span>').join('')+'</div>';
  if(r.passed)return report(i,r,t,head);
  if(!r.step){
   const j=r.marks.length;if(j===5)return summary(i,r,head);
   const [id,n,order]=r.keys[j],q=lessons()[id].questions[n];
   display(head+'<section class="roadBox"><small>문제 '+(j+1)+' / 5　·　'+safe(unit(Math.floor(id/5)))+'</small><h2>'+safe(q.prompt)+'</h2>'+(q.code?'<pre>'+safe(q.code)+'</pre>':'')+'<div class="stack">'+order.map(v=>btn(safe(q.choices[v]),'Check32.answer('+i+','+v+','+j+')','outline')).join('')+'</div></section>');return
  }
  if(r.step===3){
   display(head+'<section class="roadBox"><small>응용 미니 프로젝트　·　자기 평가</small><h2>'+safe(t.extension)+'</h2><details><summary>제출한 풀이 보기</summary><pre>'+safe(r.src)+'</pre></details><label>'+(t.answers?'응용 명령과 작업 순서 · 실행되지 않아요':'변경한 프로그램 · 원래 제출본은 보존돼요')+'<textarea id="prototype32" class="source" spellcheck="false" maxlength="64000"></textarea></label>'+(t.answers?'':'<div class="testpair"><label>직접 만든 입력<textarea id="sample32" maxlength="8000"></textarea></label><label>예상 출력<textarea id="expected32" maxlength="8000"></textarea></label></div>'+btn('변경안 시험하기','Check32.experiment('+i+')','outline')+'<pre id="trial32" aria-live="polite">'+safe(r.trial||'내 예상과 실제 출력을 비교해 보세요.')+'</pre>')+'<label>바꿀 부분과 선택한 이유<textarea id="plan32" maxlength="3000" placeholder="어떤 책임을 분리하거나 어느 흐름을 바꿀지 적으세요."></textarea></label><label>직접 시험한 조건과 결과<textarea id="proof32" maxlength="3000" placeholder="입력, 기대 결과, 실제 결과와 차이를 적으세요."></textarea></label><label><input id="ack32" type="checkbox"> 변경안을 시험하고 결과를 직접 확인했어요.</label><p>이 단계는 작성 내용을 자동으로 평가하지 않아요.</p>'+btn('평가 마치기','Check32.sign('+i+')')+'</section>');
   bind($('#prototype32'),r,'prototype',r.src);
   if(!t.answers){bind($('#sample32'),r,'sample',t.tests[0].input);bind($('#expected32'),r,'expected')}
   for(const key of ['plan','proof'])bind($('#'+key+'32'),r,key);return
  }
  const bug=r.step===1,cmd=!!t.answers,tests=bug?t.bugTests:t.tests;
  display(head+'<div class="roadPair"><section class="roadBox"><small>'+(cmd?'가상 명령 · 실제 실행 없음':['arduino','piCpp','cpp'].includes(lang())?'C++20 · 표준 입력':lang()==='java'?'Java 17 · Main.java':['ts','js'].includes(lang())?(lang()==='ts'?'TypeScript · Node.js':'JavaScript · Node.js'):'Python 3 · 표준 입력')+'</small><h2>'+(bug?'잘못된 부분을 찾아 고치세요':'처음부터 작성하세요')+'</h2><p>'+safe(bug?t.bugPrompt:t.description)+'</p>'+(cmd?'<p>예시와 일치하는 명령을 채점해요. 다른 표현은 인식하지 못할 수 있어요.</p>':'<pre>예제 입력\n'+safe(tests[0].input||'(없음)')+'\n예제 출력\n'+safe(tests[0].output)+'</pre><small>테스트 '+tests.length+'개 전체 통과가 필요해요. '+(lang()==='ts'?'타입 표기를 제거해 실행해요.':'')+'</small>')+(bug?'<details><summary>원래 코드 보기</summary><pre>'+safe(t.broken)+'</pre></details>':'<details id="tip32"><summary>힌트 보기 · 사용 기록이 남아요</summary><p>'+safe(t.hint)+'</p></details>')+'</section><section class="roadBox"><label>답안 · 자동 저장<textarea id="solution32" class="source" maxlength="64000" spellcheck="false"></textarea></label><div class="kit-tabs">'+btn('제출하고 채점','Check32.submit('+i+')')+(cmd?'':btn('코드 피드백','Check32.coach('+i+')','outline'))+'</div><pre id="result32" aria-live="polite">'+safe(r.message||'직접 작성하거나 신뢰하는 코드만 실행하세요.')+'</pre><small>코드 피드백도 힌트로 기록합니다.</small></section></div>');
  bind($('#solution32'),r,bug?'bug':'src',bug?t.broken:'');
  if($('#tip32'))$('#tip32').ontoggle=()=>{if($('#tip32')?.open){r.help=true;save()}}
 }
 function bind(el,r,key,init=''){
  el.value=r[key]??init;el.oninput=()=>{r[key]=el.value;r.message='';save()};
  el.onkeydown=e=>{if(e.key==='Tab'&&!e.shiftKey){e.preventDefault();el.setRangeText('    ',el.selectionStart,el.selectionEnd,'end');el.oninput()}}
 }
 function answer(i,v,j){
  const r=active(i);if(r.marks.length!==j||r.step)return;
  const [id,n]=r.keys[j],ok=lessons()[id].questions[n].answer===v;
  r.marks.push(ok);Skills32.record(C(),Math.floor(id/5),ok,false,[id,n],'단계 평가');save();open(i)
 }
 function summary(i,r,head){
  const score=r.marks.filter(Boolean).length;
  display(head+'<section class="roadBox"><h2>개념과 예측　'+score+' / 5</h2>'+r.keys.map(([id,n],j)=>r.marks[j]?'':'<p><b>'+safe(unit(Math.floor(id/5)))+'</b>　'+safe(lessons()[id].questions[n].why)+'</p>').join('')+btn(score>=4?'오류 수정으로':'다른 문항으로 재도전','Check32.advance('+i+')')+'</section>')
 }
 function advance(i){
  const r=active(i);if(r.marks.length!==5||r.step)return;
  if(r.marks.filter(Boolean).length>=4)r.step=1;
  else{r.round++;r.marks=[];delete r.keys}
  open(i)
 }
 async function submit(i){
  if(running)return;
  const r=active(i),t=all[lang()][i],bug=r.step===1,key=bug?'bug':'src',src=$('#solution32').value,out=$('#result32');
  if(!src.trim()){out.textContent='답안을 먼저 작성하세요.';return}
  r[key]=src;
  if($('#tip32')?.open)r.help=true;
  let ok;
  if(t.answers){
   ok=(bug?t.bugAnswers:t.answers).some(v=>v.trim()===src.trim());
   if(!ok)out.textContent='명령과 옵션의 순서, 인자를 확인하세요.'
  }else{
   ok=await Road31.grade(src,bug?t.bugTests:t.tests,out);
   if(out.dataset.skip==='yes')return
  }
  Skills32.challenge('exam'+i+key,ok,null,C(),!!r.help);r.attempts=(r.attempts||0)+1;
  if(!ok){r.message=out.textContent.slice(0,2500);save();return}
  r.assisted=!!(r.assisted||r.help);r.help=false;r.message='';r.step++;save();open(i);toast('통과했어요. 다음 과제를 시작하세요.')
 }
 let reviewer;
 const oldReply=window.feedbackReply;
 window.feedbackReply=payload=>{if(payload[0]!==-32)return oldReply(payload);const cb=reviewer;reviewer=null;cb?.(payload[1])};
 function coach(i){
  if(!native||reviewer||running)return toast('앱에서 실행하거나 이전 검사가 끝날 때까지 기다려 주세요.');
  const r=active(i),src=$('#solution32').value,out=$('#result32');if(!src.trim())return toast('코드를 입력하세요.');
  r.help=true;save();out.textContent='검토 중…';
  reviewer=data=>{out.textContent=data.error||(data.rows||[]).slice(0,6).map(x=>x.line+'줄 · '+x.title+'\n'+x.tip+(x.example?'\n'+x.example:'')).join('\n\n')||'자동 검사에서 지적할 항목이 없어요. 직접 경계값도 확인하세요.'};
  sendNative('feedback',{id:-32,source:src,lang:['cpp','arduino','piCpp'].includes(lang())?'cpp':['ts','js','java'].includes(lang())?lang():'py'})
 }
 async function experiment(i){
  if(running)return;
  const out=$('#trial32'),src=$('#prototype32').value,input=$('#sample32').value,output=$('#expected32').value;
  if(!src.trim()||!output.trim()){out.textContent='변경한 코드와 예상 출력을 작성하세요.';return}
  await Road31.grade(src,[{input,output}],out,true);
  active(i).trial=out.textContent.slice(0,3000);save()
 }
 function sign(i){
  const r=active(i);if(r.passed||r.step!==3||running)return;
  if(!r.plan?.trim()||!r.proof?.trim()||!$('#ack32').checked)return toast('두 기록을 작성하고 확인란을 선택하세요.');
  r.passed=true;r.date=date();r.step=4;Week46.credit('lesson','단계 평가');earn(80,!r.assisted&&r.marks.every(Boolean)&&r.attempts===2);open(i);toast('단계 통과　+80 XP')
 }
 function report(i,r,t,head){
  display(head+'<section class="roadBox"><h2>통과　·　'+(r.assisted?'힌트 활용':'힌트 없이 해결')+'</h2><p>'+r.date+'　·　개념 '+r.marks.filter(Boolean).length+'/5　·　실습 제출 '+r.attempts+'회</p><details><summary>수정한 답과 직접 구현한 답</summary><pre>'+safe(r.bug)+'\n\n'+safe(r.src)+'</pre></details><details><summary>응용 작업 기록</summary><pre>'+safe(r.prototype??r.src)+'</pre><p>'+safe(r.trial)+'</p></details><h3>'+safe(t.extension)+'</h3><p>'+safe(r.plan)+'</p><p>'+safe(r.proof)+'</p>'+btn(i%2===0?'다음 구간으로':i===1&&unlocked()?'심화 학습 시작':i===3?'종합 시험 준비':'남은 기본 학습',i%2===0?'Check32.study('+(i+1)+')':i===1&&unlocked()?"setTrack('advanced')":i===3?"nav('master')":'Master.next()')+'</section>')
 }
 return {migrate,cleared,blocked,guard,needed,prompt,name,study,hub,open,answer,advance,submit,coach,experiment,sign}
})();
