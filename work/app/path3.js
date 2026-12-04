// Lesson ids are append-only. Teaching order is independent of the saved index.
const Path3=(()=>{
 const input={...START3,...CORE3,...WEB3,...BOARD3};
 const cuts={java:45,start:12,cpp:40,py:32,js:27,ts:19,arduino:19,pi:17,piCpp:17,piOS:20,piServer:26,github:8};
 const prev={},orders={};
 names.start='컴퓨터·코딩 기초';art.start=art.guide;
 COURSES.start=[];LABS.start=[];units.start='';ADVANCED.start={units:[],lessons:[],labs:[]};
 BASIC_BRIEFS.start=[];ADV_BRIEFS.start=[];PROJECTS.start=FIRST_PROJECTS;BRIEFS.start=FIRST_BRIEF;
 const seq=n=>Array.from({length:n},(_,i)=>i);
 const phases=['원리 이해','결과 예측','오류 찾기','직접 완성','누적 확인'];
 function mix(seed,a){
  const list=a.slice();let h=31;
  for(let c of seed)h=(Math.imul(h,16777619)^c.charCodeAt(0))>>>0;
  for(let i=list.length-1;i>0;i--){h=(Math.imul(1664525,h)+1013904223)>>>0;let j=(h>>>8)%(i+1);[list[i],list[j]]=[list[j],list[i]]}return list
 }
 function build(k,rs,i){
  const [title,rule,ctx,ok,no,why,fill,ans]=rs[i],seed=k+':'+i;
  const other=Array.from({length:Math.min(12,rs.length-1)},(_,j)=>rs[(i+j+1)%rs.length]);
  function q(prompt,code,key,distractors,explain,typed=false){
   const alternatives=[...new Set(distractors)].filter(x=>x&&x!==key);
   const choices=mix(seed+prompt,[key,...alternatives.slice(0,3)]);
   return {prompt,code,choices,answer:choices.indexOf(key),why:explain,typed}
  }
  const col=d=>other.map(r=>r[d]);
  const compare=(r,tag)=>q(tag,r[2],r[3],[r[4],...rs.filter(x=>x!==r).slice(Math.max(0,i-5),i+6).map(x=>x[3]),...col(3)],r[5]);
  const past=i>0?rs[i-1]:null,older=i>1?rs[Math.floor((i-2)/2)]:null;
  const recap=[q('어떤 상황에 이 원리를 적용할 수 있을까요?',rule,ctx,col(2),why)];
  if(past)recap.push(compare(past,'앞에서 배운 내용도 확인하세요.'));
  if(older)recap.push(compare(older,'다시 풀어 보기 · 알맞은 결과를 고르세요.'));
  if(!past)recap.push(q('빈칸에 맞는 표현은 무엇인가요?',fill,ans,col(7),rule));
  const rows=[
   [q('설명에 맞는 개념을 찾으세요.',rule,title,col(0),rule),q('예제에 해당하는 원리를 고르세요.',ctx,rule,col(1),why)],
   [compare(rs[i],'이 예제에 맞는 결과나 판단을 고르세요.'),q('결과를 설명하는 이유를 찾으세요.',ctx+'\n→ '+ok,why,col(5),rule)],
   [q('이 판단에서 무엇을 놓쳤나요?',ctx+'\n\n다른 학습자의 답　'+no,why,col(5),ok+' · '+why),q('잘못된 답을 어떻게 고치면 될까요?',ctx+'\n\n수정 전　'+no,ok,[no,...col(3)],why,ok.length<=16&&!/[\n]/.test(ok)&&/^(?:-?\d+(?:\.\d+)?|True|False|true|false)$/.test(ok))],
   [q('새 예제의 빈칸을 직접 완성하세요.',fill,ans,col(7),fill.replace('___',()=>ans),true)],
   recap
  ];
  const notes=[rule,'아직 실행하지 말고 결과를 먼저 떠올려 보세요. 어떤 값이나 조건이 결정적이었나요?','아래 답은 틀렸어요. 처음으로 잘못 판단한 부분을 찾아보세요.','기억나는 대로 먼저 입력하세요. 막히면 힌트에서 예시 답을 볼 수 있어요.','보기의 위치가 달라져요. 현재 주제와 앞서 연습한 내용을 연결하세요.'];
  const lessons=rows.map((questions,j)=>({title:title+' · '+phases[j],tip:notes[j],questions,step3:j,topic:title,clue:j===3?fill.replace('___',()=>ans):rule+' '+why,
    reading:{ctx:j===3?fill:ctx,examples:j===3?[['참고할 원리',rule,why]]:[['예상 결과',ok,why],['흔한 오해',no,rule]]}}));
  return {lessons,lab:['힌트 없이 다시 써 보세요. 어떤 역할을 하는 표현인가요?',fill,ans,fill.replace('___',()=>ans)+'\n'+rule],
    brief:[ctx+'\n조건 한 가지를 바꾸고, 바뀌기 전과 후의 결과를 각각 예측해 보세요.',ok+' · '+why+'\n새 조건에서도 이 원리가 유지되는지 설명해 보세요.']}
 }
 for(const [k,rs] of Object.entries(input)){
  const base=units[k]?units[k].split('|'):[],adv=ADVANCED[k],b=base.length,a=adv.units.length;
  prev[k]=[b,a];const n=cuts[k];
  let old=k==='cpp'?[0,1,2,3,8,4,5,6,7]:k==='arduino'?arduinoOrder:seq(b);
  const front=seq(n).map(i=>b+i),later=seq(rs.length-n).map(i=>a+i);
  // Lead with small steps, revisiting the original topic blocks as deeper practice.
  const milestones={cpp:[9,16,20,21,38,40,40,40,40],py:[6,11,18,23,27,30,32,32],js:[7,12,18,23,27,27,27,27],ts:[5,9,13,15,19,19,19,19],arduino:[5,6,9,10,14,17],github:[2,3,5,7,8,8],piOS:[6,12,19],piServer:[3,6,8,12]}[k]||[];
  const path=[];
  for(let pos=1;pos<=n;pos++){path.push(front[pos-1]);old.forEach((id,j)=>{if((milestones[j]??n)===pos)path.push(id)})}
  orders[k]=[path,[...later,...seq(a)]];
  rs.forEach((r,i)=>{
   const extra=i>=n,part=build(k,rs,i);
   (extra?adv.units:base).push(r[0]);
   (extra?adv.lessons:COURSES[k]).push(...part.lessons);
   (extra?adv.labs:LABS[k]).push(part.lab);
   (extra?ADV_BRIEFS:BASIC_BRIEFS)[k].push(part.brief);
  });
  units[k]=base.join('|')
 }
 function fresh(k){
  const c=blankCourse();c.unit=orders[k][0][0];c.v3=true;return c
 }
 function progress(k){
  const c=S.courses[k]??=fresh(k);
  if(k==='github'&&!c.version31){
   if(c.v3&&(c.master?.exam||c.master?.best>=90)&&c.solved.length>=6)c.legacyGit31=true;
   c.version31=true
  }
  if(!c.v3){
   const [b]=prev[k];
   if(c.advanced||c.track==='advanced'||(b>0&&c.done.length>=b*5&&c.labs.length>=b))c.priorAccess=true;
   if(!c.done.length&&!c.pending&&!c.asked&&!c.unit&&!c.report)c.unit=orders[k][0][0];
   if(c.master){
    c.previousMaster={best:c.master.best,last:c.master.last,signed:c.master.signed};
    c.master.best=0;delete c.master.last;delete c.master.signed;
    const e=c.master.exam;
    if(e)for(const a of [false,true])for(let j=prev[k][+a];j<orders[k][+a].length;j++)e.keys.push([a,j*5+1,0,mix(k+j,[0,1,2,3])]);
   }
   c.v3=true
  }
  Check32.migrate(k,c);return c
 }
 const complete=k=>{let c=S.courses[k];return !!c&&c.done.length>=COURSES[k].length&&c.labs.length>=LABS[k].length&&COURSES[k].every((_,i)=>c.done.includes(i))&&LABS[k].every((_,i)=>c.labs.includes(i))};
 const order=(k,adv)=>orders[k][+adv];
 const first=(k,adv)=>order(k,adv)[0];
 function stage(u){
  const a=advanced(),k=lang(),j=unitNumber(u);
  if(k==='start')return a?'첫 프로젝트':'첫걸음';
  if(u>=prev[k][+a])return a?'심화 적용':j<=5?'첫걸음':'기초 연습';
  return a?'심화 '+j+'단계':'기본 응용'
 }
 function toolbar(){
  const k=lang(),has=['java','start','cpp','py','js','ts'].includes(k);
  return '<div class="path-tools">'+btn(k==='github'?'GitHub 학습 목차':k==='piOS'?'프로젝트 고르기':'목차 · 검색','curriculum()','outline')+(has?btn('한 줄씩 실행','Trace3.open()','outline')+btn('코드 연습장','Path3.pad()','outline'):btn(['piOS','github'].includes(k)?'가상 터미널':'직접 코딩',"nav('"+(['piOS','github'].includes(k)?'osLab':'tasks')+"')",'outline'))+btn('용어 사전','Glossary34.open()','outline')+btn('응용 도전','Challenge34.open()','outline')+'</div>'
 }
 function index(){
  popup(label()+' 학습 목차','<input type="search" aria-label="전체 유닛 검색" class="catalog-query" placeholder="개념, 코드, 레슨 검색" oninput="Path3.find(this.value)"><div id="path-results" class="stack"></div>');find('');const here=$('#path-results .here');if(here)here.scrollIntoView({block:'nearest'})
 }
 function find(text){
  const k=lang(),term=text.toLowerCase().trim(),all=[];
  for(const a of [false,true]){
   const titles=a?ADVANCED[k].units:units[k].split('|'),ls=a?ADVANCED[k].lessons:COURSES[k],c=a?P().advanced:P(),locked=a&&!unlocked();
   let group=[];
   order(k,a).forEach((u,i)=>{
    const rows=ls.slice(u*5,u*5+5);
    if(term&&![titles[u],...rows.flatMap(l=>[l.title,l.tip,l.reading?.ctx,...l.questions.map(q=>q.code)])].join(' ').toLowerCase().includes(term))return;
    const solved=rows.filter((_,j)=>c?.done.includes(5*u+j)).length;
    group.push(`<button class="listbtn ${a===advanced()&&u===C().unit?'here':''}" onclick="${locked?'lockedInfo()':'serverVisit('+a+','+u+')'}"><span class="chip gray">${i+1}</span><div>${safe(titles[u])}<small>${rows[0].topic?'원리 · 예측 · 오류 · 완성 · 누적 확인':safe(rows.map(l=>l.title).join(' · '))}</small></div><small>${locked?'잠김':solved+' / 5'+(c?.labs.includes(u)?' ✓':'')}</small></button>`)
   });
   if(group.length)all.push('<h3>'+(a?'심화':'기본')+' 학습 · '+group.length+'개 유닛</h3>'+group.join(''))
  }
  $('#path-results').innerHTML=all.join('')||'<p>검색 결과가 없어요.</p>'
 }
 const examples={java:[javaExample33,''],py:['name = input()\nprint("안녕", name)','하늘'],cpp:['#include <iostream>\nint main() {\n    int points = 3;\n    int* p = &points;\n    *p += 2;\n    std::cout << points;\n}',''],js:['const a = [2, 4, 6];\nconsole.log(a.map(x => x + 1));',''],ts:['const a: number[] = [2, 4, 6];\nconsole.log(a.map(x => x + 1));','']};
 const introductory=[
 ['print("안녕")',''],['folder = "공부"\nfile = "hello.py"\nprint(folder + "/" + file)',''],['name = input()\nprint(name)','하늘'],['print(2 + 3 * 4)\nprint((2 + 3) * 4)',''],['value = 9\nprint(value)  # 출력한 뒤 이 프로그램을 다시 실행해 보세요.',''],['score = 4\nscore = score + 3\nprint(score)',''],['print("2" + "3")\nprint(2 + 3)',''],['x = 3\nprint(x == 4)',''],['n = int(input())\nif n > 0:\n    print("양수")\nelse:\n    print("그 외")','0'],['for i in range(3):\n    print(i)',''],['fruit = ["배", "귤", "감"]\nprint(fruit[1])',''],['def twice(x):\n    return x * 2\nprint(twice(4))',''],
 ['total = 4\nprint(total)  # 철자를 totel로 바꿔 오류 위치를 비교하세요.',''],['score = int(input())\nprint(score >= 10)','10'],['def add(a, b):\n    return a + b\nprint(add(4, 5))',''],['s = 0\nfor x in [2, 1, 4]:\n    s += x\n    print(s)',''],['n = 3\nwhile n > 0:\n    n -= 1\n    print(n)',''],['assert len([]) == 0\nprint("통과")',''],['import sys\nprint(sys.version_info.major)',''],['price, count, fee = map(int, input().split())\nprint(price * count + fee)','300 2 100']];
 function sampleCode(){
  const k=lang();if(k==='java'&&!advanced())return javaProgram33(C().unit);if(k==='start')return introductory[(advanced()?12:0)+C().unit];
  const l=lessons()[C().unit*5],code=l?.reading?.ctx||'';
  if(k==='cpp'&&code.startsWith('#include')&&code.includes('main(')&&!code.includes('___'))return [code,''];
  if((k==='py'||k==='js'||k==='ts')&&l.step3===0&&/^(print\(|console\.log\()/.test(code)&&!code.includes('___'))return [code,''];
  return examples[k]
 }
 function practiceLink(){
  if(lang()!=='start')return '';
  const no=advanced()?11:[0,0,1,5,1,4,4,7,7,9,10,11][C().unit];
  return btn('직접 코딩 · '+safe(FIRST_TASKS[no].title),'Path3.exercise('+no+')','outline full')
 }
 function exercise(i){modal.close();session=null;editProblem(i)}
 function pad(){
  const mode=lang()==='start'?'py':lang(),c=C(),u=c.unit,s=IDE33.draft();
  const example=sampleCode(),topic=lessons()[u*5];
  root.innerHTML=`<div class="workbench pad3"><div class="spread"><button class="link" onclick="nav('learn')">‹　학습으로</button><b>${label()} · 코드 연습장</b></div>${IDE33.tabs()}<div class="bench"><section><small>유닛 ${unitNumber(u)}</small><h1>${safe(unit())}</h1><p>${safe(topic.tip)}</p><pre>${safe(topic.reading?.ctx||topic.questions[0].code||topic.questions[0].prompt)}</pre><p>위 예시는 코드 일부이거나 설명일 수 있어요. 오른쪽에 실행 가능한 프로그램 전체를 작성하세요.</p><details><summary>바로 실행할 수 있는 시작 예제</summary><pre>${safe(example[0])}</pre></details><h3>입력 데이터</h3><textarea aria-label="표준 입력" id="pad-in" maxlength="10000" placeholder="입력이 필요하면 여기에 적으세요.">${safe(s.input)}</textarea></section>
  <section><div class="spread"><b>${mode==='py'?'Python 3':label()}</b><button class="link" id="pad-example">시작 예제 불러오기</button></div><textarea class="source" aria-label="연습 코드" spellcheck="false" maxlength="64000" placeholder="직접 코드를 작성해 보세요."></textarea><div class="spread"><small>유닛마다 자동 저장</small><div class="row">${btn('내 코드 추적','Studio31.trace()','outline')}${btn('실행하기','Path3.run()')}</div></div><pre id="pad-result" aria-live="polite">직접 썼거나 신뢰하는 코드만 실행하세요.${mode==='ts'?' 타입 표기를 제거해 실행합니다.':''}</pre></section></div></div>`;
  const area=$('.source'),data=$('#pad-in');area.value=s.code;data.value=s.input;
  area.oninput=data.oninput=()=>{s.code=area.value;s.input=data.value;save()};
  area.onkeydown=e=>{if(e.key==='Tab'&&!e.shiftKey){e.preventDefault();area.setRangeText('    ',area.selectionStart,area.selectionEnd,'end');area.oninput()}};
  IDE33.mount();$('#pad-example').onclick=()=>{if(area.value.trim())popup('시작 예제를 불러올까요?','<p>현재 유닛의 코드와 입력이 바뀌어요.</p>'+btn('불러오기','modal.close();Path3.load()','full'));else load()};scrollTo(0,0)
 }
 function load(){const ex=sampleCode();$('.source').value=ex[0];$('#pad-in').value=ex[1];$('.source').oninput()}
 async function run(){
  const out=$('#pad-result'),src=$('.source').value;
  if(running||!src.trim()){out.textContent='코드를 입력하세요.';return}
  const lock=b=>{running=b;document.querySelectorAll('.pad3 button,.pad3 textarea').forEach(x=>x.disabled=b)};
  lock(true);out.textContent='실행 중…';
  try{const [r]=await runNative([$('#pad-in').value+'\n'],src);out.textContent=(r.status==='ok'?'실행 결과':'실행 확인')+'\n'+(r.output||'(출력 없음)')}finally{lock(false);out.scrollIntoView({block:'nearest'})}
 }
 function sample(){
  const all=unitOrder();return all.length<=12?all:seq(12).map(i=>all[Math.round(i*(all.length-1)/11)])
 }
 function think(i){
  const value=C().forecast31?.[i]||'',q=lessons()[i];
  if(q.step3!==1&&q.step3!==2)return '';
  return '<label class="think31">'+(q.step3===1?'내 예상과 근거':'내가 찾은 원인과 수정 방법')+'<textarea maxlength="700" placeholder="보기 전에 한 문장으로 적어 보세요. 선택 사항이에요." oninput="Path3.note('+i+',this.value)">'+safe(value)+'</textarea></label>'
 }
 function note(i,v){(C().forecast31??={})[i]=v;save()}
 function recall(i){
  const v=C().forecast31?.[i],l=lessons()[i];
  return v?.trim()&&l.reading?'<div class="path-study"><b>내가 적은 생각</b><p>'+safe(v)+'</p><b>설명과 비교해 보세요</b><p>'+safe(l.reading.examples[0][1])+' · '+safe(l.reading.examples[0][2])+'</p></div>':''
 }
 function read(l){
  const j=l.step3,[a,b]=l.reading.examples;
  return '<div class="path-study"><b>'+phases[j]+'</b><pre>'+safe(l.reading.ctx)+'</pre>'+(j===0?'<strong>'+safe(a[1])+'</strong><p>'+safe(a[2])+'</p>':j===2?'<p>다른 학습자의 답　'+safe(b[1])+'</p>':j===3?'<small>빈칸에 들어갈 부분만 입력해요. 띄어쓰기와 대소문자도 확인하세요.</small>':j===4?'<small>이전 주제도 함께 복습해요.</small>':'<small>문제를 푼 뒤 내 예상과 해설을 비교할 수 있어요.</small>')+'</div>'
 }
 return {think,note,recall,cuts,sampleCode,exercise,practiceLink,sample,read,progress,order,first,stage,complete,toolbar,index,find,pad,run,load,prev}
})();
