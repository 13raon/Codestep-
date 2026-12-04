const Road31=(()=>{
 const stages=['메모리란 무엇인가요?','변수가 저장되는 원리','메모리 주소 이해하기','주소 연산자 &','포인터 선언과 초기화','역참조 연산자 *','메모리 시각화','포인터로 값 변경하기','배열과 포인터','다중 포인터','동적 메모리 할당','메모리 누수와 수명 관리','스마트 포인터','코드 오류 수정','자료구조 직접 구현','종합 프로젝트와 평가'];
 const ids=[21,22,23,24,25,26,27,28,29,31,32,33,34,35,36,37];
 const stage=()=>lang()!=='cpp'||advanced()?-1:C().unit===8?15:ids.indexOf(C().unit-Path3.prev.cpp[0]===30?29:C().unit-Path3.prev.cpp[0]);
 const store=i=>(P().pointerRoad??={})[i]??={read:[]};
 const done=i=>store(i).read.length===3&&store(i).pass;
 const count=()=>stages.filter((s,i)=>done(i)).length;
 const link=(text,action)=>'<button class="link" onclick="'+action+'">‹　'+text+'</button>';
 const back=()=>link('학습으로',"nav('learn')");
 function show(header,body){modal.close();session=null;root.innerHTML='<div class="road31">'+header+body+'</div>';scrollTo(0,0)}
 function card(){
  const i=stage();
  return '<div class="tools31">'+(writing(lang()).length?'<button onclick="Road31.list()">처음부터 코딩</button>':'')+(lang()==='cpp'?'<button onclick="Road31.hub()">포인터 16단계 <b>'+count()+'/16</b></button>':'')+'<button onclick="Road31.fix()">오류 수정 훈련</button><button onclick="Road31.design()">프로젝트 설계 <b>'+(P().design31||[]).filter(x=>x?.done).length+'/5</b></button><button onclick="Road31.lab()">'+(i>=0?'포인터 '+(i+1)+'단계 실습':'유닛 직접 실습')+'</button></div>'
 }
 function hub(){
  const next=stages.findIndex((s,i)=>!done(i));
  show(back(),'<div class="roadTitle"><small>C++　 /　메모리와 포인터</small><h1>포인터 16단계</h1><p>단계마다 예제 세 개를 풀고 C++ 코드를 작성하세요. 마지막에는 빈 편집기에서 프로그램 전체를 구현해요.</p>'+bar(count(),16)+(next>=0?btn((next+1)+'단계 이어가기','Road31.step('+next+')'):'<b>16단계 완료 ✓</b>')+'</div><div class="roadGrid">'+stages.map((s,i)=>'<button class="roadTile '+(done(i)?'ok':i===next?'now':'')+'" onclick="Road31.step('+i+')"><small>'+String(i+1).padStart(2,'0')+'　/　'+(done(i)?'완료 ✓':'예제 '+store(i).read.length+'/3　·　'+(store(i).pass?'코딩 통과':'직접 코딩'))+'</small><strong>'+safe(s)+'</strong></button>').join('')+'</div>')
 }
 function step(i,j){
  const a=store(i);if(j===undefined){j=[0,1,2].find(x=>!a.read.includes(x))??3}
  const line=link('포인터 16단계','Road31.hub()')+'<h1>'+(i+1)+'. '+safe(stages[i])+'</h1><div class="kit-tabs">'+[...PTR_GUIDE31[i].map(x=>x.title),'직접 코딩'].map((s,n)=>'<button aria-pressed="'+(j===n)+'" onclick="Road31.step('+i+','+n+')">'+((n===3?a.pass:a.read.includes(n))?'✓ ':'')+safe(s)+'</button>').join('')+'</div>';
  if(j===3)return code(i,line);
  const q=PTR_GUIDE31[i][j];
  show(line,'<div class="roadBox"><small>예제 '+(j+1)+' / 3</small><h2>'+safe(q.title)+'</h2><p>'+safe(q.body)+'</p><pre>'+safe(q.code)+'</pre>'+(i===6?btn('주소와 값 한 줄씩 따라가기','Trace3.open(true,'+j+')','outline'):'')+'<h3>'+safe(q.question)+'</h3><div class="stack">'+q.choices.map((x,n)=>btn(safe(x),'Road31.pick('+[i,j,n]+',this)','outline')).join('')+'</div><div id="why31" aria-live="polite"></div></div>'+btn('연결된 유닛 보기','Road31.jump('+i+')','outline'))
 }
 function jump(i){P().track='basic';goUnit(Path3.prev.cpp[0]+ids[i])}
 function pick(i,j,n,b){
  const a=store(i),q=PTR_GUIDE31[i][j],ok=n===q.answer;
  b.disabled=true;
  if(ok){if(!a.read.includes(j)){a.read.push(j);save()}b.parentElement.querySelectorAll('button').forEach(x=>x.disabled=true)}
  $('#why31').innerHTML='<p><b>'+(ok?'정확해요.':'다시 생각해 보세요.')+'</b> '+safe(q.why)+'</p>'+(ok?btn(j===2?'직접 코딩하기':'다음 예제','Road31.step('+i+','+(j+1)+')'):'');
  $('#why31').scrollIntoView({block:'nearest'})
 }
 function code(i,line){
  const a=store(i),t=POINTER16[i],ex=t.tests[0];
  show(line,'<div class="roadPair"><section class="roadBox"><h2>'+safe(t.title)+'</h2><p>'+safe(t.description)+'</p><b>입력</b><p>'+safe(t.input)+'</p><b>출력</b><p>'+safe(t.output)+'</p><pre>입력　'+safe(ex.input)+'\n출력　'+safe(ex.output)+'</pre><details><summary>힌트</summary><p>'+safe(t.hint)+'</p></details>'+(t.starter?'<details><summary>채점용 선언과 호출 코드</summary><pre>'+safe(t.prefix)+'\n// 여기에 내 코드\n'+safe(t.suffix)+'</pre></details>':'')+'</section><section class="roadBox"><b>C++　·　'+(t.starter?'함수 구현':'전체 프로그램 작성')+'</b><textarea class="source" aria-label="포인터 실습 코드" maxlength="64000" spellcheck="false"></textarea><div class="kit-tabs">'+btn('예제 실행','Road31.check('+i+',false)','outline')+btn('전체 채점','Road31.check('+i+',true)')+'</div><pre id="rout31" aria-live="polite">'+(a.pass?'통과한 기록이 있어요.':'전체 '+t.tests.length+'개 입출력 테스트 · 첫 통과 +30 XP')+'</pre><div id="rnext31">'+proceed(i)+'</div></section></div>');
  bind($('.source'),a,'code',t.starter||'');Skills32.watch('ptr'+i)
 }
 function proceed(i){return !store(i).pass?'':!done(i)?btn('남은 예제 풀기','Road31.step('+i+')'):i===15?btn('평가 기록 보기','Road31.hub()'):btn('다음 단계','Road31.step('+(i+1)+')')}
 function bind(el,obj,key,initial=''){
  el.value=obj[key]??initial;el.oninput=()=>{obj[key]=el.value;save()};
  if(el.classList.contains('source'))el.onkeydown=e=>{if(e.key==='Tab'&&!e.shiftKey){e.preventDefault();el.setRangeText('    ',el.selectionStart,el.selectionEnd,'end');el.oninput()}}
 }
 async function grade(src,tests,out,strict=false){
  if(running||!src.trim()){out.textContent='실행할 코드를 입력하세요.';return false}
  const controls=[...document.querySelectorAll('.road31 button,.road31 textarea')].filter(x=>!x.disabled);
  running=true;controls.forEach(x=>x.disabled=true);out.textContent='실행 중…';
  try{
   out.dataset.skip='no';const rows=await runNative(tests.map(t=>t.input+'\n'),src);
   if(rows.some(x=>['missing','cancelled','busy'].includes(x.status)))out.dataset.skip='yes';
   const norm=x=>strict?String(x).replace(/\r\n/g,'\n').trimEnd():String(x).trim().replace(/\s+/g,' ');
   const results=tests.map((t,i)=>{
    const r=rows[i];if(!r||r.status!=='ok')return r?.output||'실행 결과가 없어요.';
    return norm(r.output)===norm(t.output)?'':'테스트 '+(i+1)+' · 결과가 달라요\n입력\n'+t.input+'\n예상\n'+t.output+'\n실제\n'+(r.output||'(출력 없음)')
   });
   const n=results.filter(x=>!x).length;
   out.textContent=n+' / '+tests.length+' 통과\n'+(results.find(Boolean)||'모든 결과가 일치해요.');
   if(n<tests.length&&rows.every(r=>r.status==='ok'))out.textContent+='\n\n'+(n?'통과한 입력과 실패한 입력을 비교해 보세요. 분기 조건과 반복의 첫 값, 마지막 값을 확인하세요.':'작은 입력 하나를 골라 한 줄씩 따라가고, 출력 형식과 계산 순서를 확인하세요.');
   return n===tests.length
  }catch(e){out.textContent=e.message;return false}finally{running=false;controls.forEach(x=>x.disabled=false);out.scrollIntoView({block:'nearest'})}
 }
 async function check(i,all){
  const a=store(i),t=POINTER16[i],s=$('.source').value,out=$('#rout31');
  if(!s.trim()){out.textContent='먼저 코드를 작성하세요.';return}
  const ok=await grade(t.starter?t.prefix+'\n'+s+'\n'+t.suffix:s,all?t.tests:t.tests.slice(0,1),out);
  if(all&&out.dataset.skip!=='yes')Skills32.challenge('ptr'+i,ok,Path3.prev.cpp[0]+ids[i],P());
  if(ok&&all){if(!a.pass){a.pass=true;earn(30,true);out.textContent+='　+30 XP'}$('#rnext31').innerHTML=proceed(i)}
 }
 const terminal=()=>['github','piOS'].includes(lang());
 const box=(id,name,ph,cls='')=>'<label>'+name+'<textarea class="'+cls+'" id="'+id+'" maxlength="'+(cls?64000:2400)+'" spellcheck="false" placeholder="'+ph+'"></textarea></label>';
 const writing=k=>k==='start'?START31.map((v,index)=>({...v,index})):(CORE_WRITE31[k]||WEB_WRITE31[k]||BOARD_WRITE31[k]||[]);
 const rowIndex=()=>C().unit-Path3.prev[lang()][+advanced()]+(advanced()?Path3.cuts[lang()]:0);
 const match=()=>C().unit<Path3.prev[lang()][+advanced()]?null:writing(lang()).find(t=>t.index===rowIndex());
 function list(){
  const k=lang(),cut=Path3.cuts[k],tasks=writing(k);
  const body=tasks.map(t=>{
   const adv=t.index>=cut,u=Path3.prev[k][+adv]+t.index-(adv?cut:0);
   const title=adv?ADVANCED[k].units[u]:units[k].split('|')[u];
   const s=(adv?P().advanced:P())?.trial31?.[u];
   return '<button class="roadTile '+(s?.solved?'ok':'')+'" onclick="Road31.visit('+t.index+')"><small>'+(adv?'심화':'기본')+'　·　'+(s?.solved?'통과 ✓':adv&&!unlocked()?'잠김':s?.source?'이어서':'직접 작성')+'</small><strong>'+safe(title)+'</strong></button>'
  }).join('');
  show(back(),'<div class="roadTitle"><small>'+label()+' / '+tasks.length+'개 과제</small><h1>처음부터 코딩하기</h1><p>빈 편집기에서 프로그램 전체를 작성하세요. 예시를 먼저 확인하고 경계값도 직접 만들어 시험해 보세요.</p></div><div class="roadGrid">'+body+'</div>')
 }
 function visit(index){
  const k=lang(),cut=Path3.cuts[k],adv=index>=cut;
  if(adv&&!unlocked())return lockedInfo();
  P().track=adv?'advanced':'basic';
  const target=Path3.prev[k][+adv]+index-(adv?cut:0);if(Check32.guard(target))return;
  C().unit=target;save();lab(true)
 }
 function challenge(t,s){
  const ex=t.tests[0];
  return '<pre>예제 입력\n'+safe(ex.input||'(입력 없음)')+'\n예제 출력\n'+safe(ex.output)+'</pre><div class="kit-tabs">'+btn('자동 채점 · '+t.tests.length+'개 테스트','Road31.submit()')+btn('과제 목록','Road31.list()','outline')+'</div><small id="credit31">'+(s.solved?'통과한 기록이 있어요.':'처음 통과하면 30 XP를 받아요.')+'</small><pre id="graded31" aria-live="polite" hidden></pre>'
 }
 async function submit(){
  const s=C().trial31[C().unit],t=match(),out=$('#graded31');out.hidden=false;
  const ok=await grade(s.source||'',t.tests,out,true);
  if(s.source?.trim()&&out.dataset.skip!=='yes')Skills32.challenge('write'+Number(advanced())+'-'+C().unit,ok,C().unit);
  if(ok&&!s.solved){s.solved=true;earn(30,true);$('#credit31').textContent='첫 통과　+30 XP'}
 }
 function lab(force=false){
  if(stage()>=0&&!force)return step(stage());
  const k=lang(),u=C().unit,mem=(C().trial31??={})[u]??={cases:[{}, {}, {}]};
  const t=match(),[brief,tip]=t?[t.description,t.hint]:(advanced()?ADV_BRIEFS:BASIC_BRIEFS)[k][u];
  const mode=k==='java'?'Java 17 · Main.java':k==='ts'?'TypeScript · 타입 표기 제거 후 실행':terminal()?'명령과 예상 결과':['arduino','piCpp'].includes(k)?'C++ · 센서 입력을 숫자로 모의 실행':['piServer','pi','start'].includes(k)?'Python 3':label();
  const cases=['기본 예시','경계값','조건을 바꾼 예시'];
  show(back(),'<h1>'+safe(unit())+' · 직접 실습</h1><div class="roadPair"><section class="roadBox"><small>01　/　문제 나누기</small><p>'+safe(brief)+'</p>'+box('plan31','무엇이 달라질까요?','입력, 처리 순서, 예상 결과를 먼저 적으세요.')+(t?challenge(t,mem):'')+'<details><summary>'+(t?'힌트 보기':'검증 기준 확인')+'</summary><p>'+safe(tip)+'</p></details><h3>03　/　검증 기록</h3>'+box('notes31','원인과 수정 결과','어느 줄에서 예상과 달라졌나요? 고친 뒤 새 입력으로 확인하세요.')+'<div class="kit-tabs">'+btn('오류 수정 훈련','Road31.fix()','outline')+(terminal()?btn('가상 터미널',"nav(\'osLab\')"):(k==='arduino'||['pi','piCpp'].includes(k))?btn('보드에서 실습',k==='arduino'?"nav('sim')":"nav('piSim')"):'')+'</div></section><section class="roadBox"><small>02　/　'+mode+'</small>'+box('solution31',terminal()?'작업 순서':'직접 작성','예제를 보지 않고 처음부터 써 보세요.','source')+(terminal()?'<p>이 노트의 명령은 실행되지 않아요. 가상 터미널의 관련 미션에서 연습해 보세요.</p>':'<p>표준 입력과 출력을 사용하는 전체 프로그램을 작성하세요. 내 예상과 실행 결과를 비교합니다. 출력만 쓰면 입력 없이 실행해요.</p>'+cases.map((s,i)=>'<div class="testpair">'+box('tin'+i,s+' · 입력','선택')+box('tout'+i,'예상 출력','대조할 값')+'</div>').join('')+'<div class="kit-tabs">'+btn('예상과 비교','Road31.compare()')+(['cpp','js','ts','py','start','java'].includes(k)?btn('내 코드 추적','Road31.trace()','outline'):'')+'</div><pre id="rout31" aria-live="polite">내 예상값으로 확인하는 자율 실습이에요.</pre>')+'</section></div><div class="spread"><small>작성 내용은 유닛마다 자동 저장돼요.</small>'+btn('다음 학습으로','Road31.next()','outline')+'</div>');
  if(t)Skills32.watch('write'+Number(advanced())+'-'+u);bind($('#plan31'),mem,'plan');bind($('#notes31'),mem,'notes');bind($('#solution31'),mem,'source');
  if(!terminal())mem.cases.forEach((x,i)=>{bind($('#tin'+i),x,'input');bind($('#tout'+i),x,'output')})
 }
 function next(){const u=nextUnit(C().unit);if(!C().labs.includes(C().unit)||u===undefined)return nav('learn');goUnit(u)}
 function trace(){
  const s=C().trial31[C().unit];if(!s.source?.trim())return toast('먼저 코드를 작성하세요.');
  Studio31.fromLab(s.source,s.cases[0].input??match()?.tests[0].input??'')
 }
 async function compare(){
  const s=C().trial31[C().unit],tests=s.cases.filter(x=>x.output?.trim()).map(x=>({input:x.input||'',output:x.output})),out=$('#rout31');
  if(!tests.length){out.textContent='비교할 예상 출력을 하나 이상 적으세요.';return}
  await grade(s.source||'',tests,out)
 }
 function design(j){
  const rows=DESIGN31[lang()],log=P().design31??=[];
  if(j===undefined)j=Math.max(0,rows.findIndex((_,i)=>!log[i]?.done));
  const a=log[j]??={},[title,task,sample,change]=rows[j];
  show(back(),'<div class="roadTitle"><small>'+label()+'　/　프로젝트 설계</small><h1>'+safe(BRIEFS[lang()][0])+'</h1><p>'+safe(BRIEFS[lang()][1])+'</p>'+bar(log.filter(x=>x?.done).length,5)+'</div><div class="kit-tabs">'+rows.map((r,i)=>'<button aria-pressed="'+(i===j)+'" onclick="Road31.design('+i+')">'+(log[i]?.done?'✓ ':i+1+'. ')+safe(r[0])+'</button>').join('')+'</div><section class="roadBox"><h2>'+safe(title)+'</h2><p>'+safe(task)+'</p>'+box('idea31','내 설계와 선택 이유','역할과 제약 조건을 적어 보세요.')+'<details><summary>예시 설계와 비교하기</summary><p>'+safe(sample)+'</p></details><h3>요구 사항이 달라진다면?</h3><p>'+safe(change)+'</p>'+box('proof31','검증 방법과 결과','어떤 조건으로 시험했고 무엇을 바꾸었나요?')+'<div class="kit-tabs">'+btn('프로젝트 파일 열기','Studio31.kit()','outline')+btn(j===4?'자기 평가 저장':'자기 평가 저장 후 다음 단계','Road31.record('+j+')')+'</div><small>작성한 설계는 PC에 자동 저장됩니다. 완료 여부는 직접 평가해요.</small></section>');
  bind($('#idea31'),a,'idea');bind($('#proof31'),a,'proof')
 }
 function record(j){
  const a=P().design31[j];if(!a.idea?.trim()||!a.proof?.trim())return toast('설계와 검증 기록을 모두 적어 주세요.');
  a.done=true;save();design(Math.min(j+1,4));if(j===4)toast('설계 기록을 저장했어요.')
 }
 function fix(j=0){
  const tasks=(terminal()?REPAIR31:FIX31)[lang()],t=tasks[j],a=(P().debug31??={})[j]??={};
  show(back(),'<h1>'+label()+' · 오류 수정 훈련</h1><div class="kit-tabs">'+tasks.map((r,i)=>'<button aria-pressed="'+(i===j)+'" onclick="Road31.fix('+i+')">'+(P().debug31[i]?.done?'✓ ':'')+safe(r.title)+'</button>').join('')+'</div><div class="roadPair"><section class="roadBox"><h2>'+safe(t.title)+'</h2><p>'+safe(t.description)+'</p>'+(terminal()?'<p>가상 명령 연습입니다. 실제 시스템에는 적용되지 않아요.</p>':'<pre>예제 입력\n'+safe(t.tests[0].input)+'\n기대 출력\n'+safe(t.tests[0].output)+'</pre>')+box('cause31','원인 추측','문제가 발생하는 조건을 적어 보세요.')+'<details><summary>힌트 보기</summary><p>'+safe(t.hint)+'</p></details><details><summary>처음 코드 확인</summary><pre>'+safe(t.broken)+'</pre></details></section><section class="roadBox">'+box('fix31','직접 고쳐 보세요','','source')+btn('수정 결과 확인','Road31.verify('+j+')')+'<pre id="rout31" aria-live="polite">'+(a.done?'이미 해결한 문제입니다.':'첫 해결 +20 XP')+'</pre><div id="rnext31"></div></section></div>');
  Skills32.watch('fix'+j);bind($('#cause31'),a,'cause');bind($('#fix31'),a,'source',t.broken)
 }
 async function verify(j){
  const tasks=(terminal()?REPAIR31:FIX31)[lang()],a=P().debug31[j],t=tasks[j],src=$('#fix31').value,out=$('#rout31');
  let ok=false;
  if(terminal()){ok=t.answers.some(s=>s.trim()===src.trim());out.textContent=ok?t.why:'예시 명령과 달라요. 힌트에서 인자와 순서를 확인하세요.'}
  else ok=await grade(src,t.tests,out);
  if(src.trim()&&out.dataset.skip!=='yes')Skills32.challenge('fix'+j,ok);
  if(ok){if(!a.done){a.done=true;earn(20,true);out.textContent+='　+20 XP'}$('#rnext31').innerHTML=j+1<tasks.length?btn('다음 문제','Road31.fix('+(j+1)+')'):btn('유닛에 적용하기','Road31.lab(true)')}
 }
 return {grade,list,visit,submit,card,hub,step,pick,check,jump,lab,design,record,fix,verify,compare,trace,next,stage}
})();
