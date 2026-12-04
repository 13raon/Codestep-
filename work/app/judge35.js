const Judge35=(()=>{
 const grades=['입문','기본','응용','심화'];
 const extra=k=>BOARD35[k]||(['cpp','js','ts','py','java'].includes(k)?BANK35:[]);
 const total=k=>taskCount(k)+extra(k).length;
 const solved=k=>(S.courses[k]?.solved?.length||0)+Object.values(S.courses[k]?.judge35||{}).filter(m=>m.extra&&m.passed).length;
 const isExtra=i=>i>=taskCount(lang());
 const get=i=>isExtra(i)?extra(lang())[i-taskCount(lang())]:tasks()[i];
 const idx=i=>isExtra(i)?'x'+(i-taskCount(lang())):String(i);
 const info=i=>(P().judge35??={})[idx(i)]??={extra:isExtra(i),tries:0};
 const done=i=>isExtra(i)?!!info(i).passed:P().solved.includes(i);
 const level=(p,i)=>isExtra(i)?p.level:Math.min(3,Math.floor(i*4/taskCount(lang())));
 const subtitle=(p,i)=>isExtra(i)?p.topic:lang()==='cpp'&&i>=16&&i<19?'포인터':p.level||(['py','js','cpp','ts'].includes(lang())&&i<16?levels[Math.floor(i/2)]:'직접 구현');
 const filters={};
 const filter=()=>filters[lang()]??={q:'',diff:'',status:'',kind:''};
 const engine=()=>({start:'Python 3',py:'Python 3',pi:'Python 3',piServer:'Python 3',cpp:'C++20',piCpp:'C++20',arduino:'C++20',js:'JavaScript · Node.js',ts:'TypeScript · Node.js',java:'Java 17 · Main.java'})[lang()];
 const select=(id,name,values)=>'<select aria-label="'+name+'" onchange="Judge35.change(\''+id+'\',this.value)">'+values.map(([x,label])=>'<option value="'+x+'" '+(filter()[id]===x?'selected':'')+'>'+label+'</option>').join('')+'</select>';
 function rows(){
  const f=filter(),all=[...tasks(),...extra(lang())],parts=[];
  let n=0;
  for(const fresh of [true,false]){
   const lines=[];
   for(let i=0;i<all.length;i++){
    if(fresh!==isExtra(i))continue;
    const p=all[i],d=level(p,i),tag=subtitle(p,i),m=P().judge35?.[idx(i)],ok=fresh?m?.passed:P().solved.includes(i);
    const tried=m?.tries&&!m.lastOK,draft=!!P().drafts[idx(i)];
    if(f.kind&&f.kind!==(fresh?'new':'base')||f.diff&&String(d)!==f.diff||f.status==='retry'&&!tried||f.status==='solved'&&!ok||f.status==='open'&&ok||f.status==='draft'&&!draft)continue;
    if(![p.title,tag,p.description].join(' ').toLowerCase().includes(f.q.trim().toLowerCase()))continue;
    n++;lines.push(`<button class="listbtn pick35" onclick="editProblem(${i})"><span class="level35 l${d}">${grades[d]}</span><div><small>${safe(tag)} · ${p.tests.length}개 테스트</small>${safe(p.title)}</div><small>${tried?'다시 도전':ok?'완료 ✓':draft?'이어서 풀기':'시작'}　›</small></button>`)
   }
   if(lines.length)parts.push('<h2>'+(fresh?'추가 실습 · 빈 편집기':'필수 실습')+'　<small>'+lines.length+'문제</small></h2>'+lines.join(''))
  }
  return '<div class="spread"><small>검색 결과 '+n+'문제</small><button class="link" onclick="Judge35.clear()">필터 초기화</button></div>'+(parts.join('')||'<div class="card">조건에 맞는 문제가 없어요. 필터를 바꿔 보세요.</div>')
 }
 function list(){
  const k=lang(),n=taskCount(k),s=solved(k),c=P(),f=filter();
  return `<div class="stack practice-tasks list35">
  <button class="link practice-return" onclick="backToPractice()">‹　언어 선택</button>
  <div class="spread"><h1 class="row">${icon(k,38)}${label()} 실습</h1><b class="tag">${s} / ${total(k)} 완료</b></div>
  <div class="summary35"><div><small>필수 실습</small><b>${c.solved.length} / ${n}</b>${bar(c.solved.length,n)}</div><div><small>추가 실습</small><b>${s-c.solved.length} / ${extra(k).length}</b>${bar(s-c.solved.length,extra(k).length)}</div></div>
  ${Training43.link()}
  ${Road31.card()}
  ${k==='piServer'?btn('서버 학습으로 돌아가기',"nav('learn')",'outline'):isPi(k)?btn('라즈베리파이 시뮬레이터 열기',"nav('piSim')",'outline'):k==='arduino'?btn('아두이노 시뮬레이터 열기',"nav('sim')",'outline'):''}
  <p class="desc35">각 문제를 처음 통과하면 30 XP를 받아요. 추가 실습은 선택 사항이며 기존 마스터 조건은 유지돼요.${['pi','piCpp','arduino'].includes(k)?' 추가 실습은 센서 기록을 표준 입력으로 받아 계산해요.':''}</p>
  <div class="filters35"><input type="search" aria-label="문제 검색" placeholder="제목, 유형, 내용 검색" value="${safe(f.q)}" oninput="Judge35.change('q',this.value)">
  ${select('diff','난이도',[['','전체 난이도'],...grades.map((v,i)=>[String(i),v])])}
  ${select('kind','과제 구분',[['','전체 실습'],['base','필수 실습'],['new','추가 실습']])}
  ${select('status','진행 상태',[['','전체 상태'],['open','미완료'],['retry','다시 도전'],['draft','작성 중'],['solved','완료']])}</div>
  <div id="rows35">${rows()}</div></div>`
 }
 function change(k,v){filter()[k]=v;$('#rows35').innerHTML=rows()}
 function clear(){delete filters[lang()];nav('tasks')}
 function open(i){
  editor=i;const p=get(i),s=p.tests[0],d=idx(i),k=lang();
  root.innerHTML=`<div class="workbench bench35"><div class="spread"><button class="link" id="back" onclick="nav('tasks')">‹　실습 목록</button><b>${safe(label())}　/　${engine()}</b></div>
   <div class="bench"><section><div class="row"><span class="level35 l${p.level}">${grades[p.level]}</span><small>${safe(p.topic)} · 추가 실습 ${i-taskCount(k)+1}</small></div><h1>${safe(p.title)}</h1>
   <p>${safe(p.description)}</p><h3>입력</h3><p>${safe(p.input)}</p><h3>출력</h3><p>${safe(p.output)}</p>
   <div class="pair35"><div><h3>예제 입력</h3><pre>${safe(s.input)||'(입력 없음)'}</pre></div><div><h3>예제 출력</h3><pre>${safe(s.output)||'(출력 없음)'}</pre></div></div>
   <details id="hint35"><summary>풀이 힌트</summary><p>${safe(p.hint)}</p></details></section>
   <section><div class="spread"><h2>직접 작성</h2><small id="saved">자동 저장</small></div>
   <p class="desc35">표준 입력을 읽고 정답만 출력하는 전체 프로그램을 작성하세요. ${k==='java'?'패키지 선언 없이 Main 클래스 안에 main 메서드를 작성하세요.':k==='ts'?'실행 시 타입 표기를 제거하며 타입 검사는 별도로 진행해요.':['arduino','piCpp'].includes(k)?'main 함수에서 센서 입력을 처리하는 C++ 콘솔 문제예요.':''}</p>
   <textarea class="source" spellcheck="false" autocomplete="off" aria-label="코드 편집기" maxlength="64000" placeholder="이곳에 처음부터 코드를 작성하세요."></textarea>
   <div class="spread controls"><button class="link" onclick="resetDraft()">비우기</button><div class="row">${btn('예제 실행','runTests(false)','outline')}${btn('제출하고 채점','runTests(true)')}</div></div>
   <div id="result" class="sideNote" aria-live="polite">테스트당 5초 · 이 컴퓨터에서 신뢰하는 코드만 실행하세요.</div></section></div></div>`;
  const a=$('.source');a.value=P().drafts[d]??'';a.oninput=()=>{P().drafts[d]=a.value;save();$('#saved').textContent='저장됨 ✓'};
  $('#hint35').ontoggle=e=>{if(e.target.open)Skills32.support('task35'+d)};
  mount(i);scrollTo(0,0)
 }
 function mount(i){
  const p=get(i),m=info(i),el=$('.source'),key=idx(i);
  el.maxLength=64000;
  el.onkeydown=e=>{
   if(e.isComposing)return;
   if(e.key==='Tab'&&!e.shiftKey){e.preventDefault();el.setRangeText('    ',el.selectionStart,el.selectionEnd,'end');el.oninput()}
   if((e.ctrlKey||e.metaKey)&&e.key==='Enter'){e.preventDefault();run(false)}
  };
  $('#result').insertAdjacentHTML('beforebegin',`<div class="meta35"><b>공개 예제 1개 · 숨은 테스트 ${p.tests.length-1}개</b><small>Ctrl + Enter 예제 실행</small></div>
   <details class="private35"><summary>내 입력으로 실행하기</summary><textarea id="testin35" maxlength="12000" spellcheck="false" aria-label="직접 입력할 데이터" placeholder="표준 입력을 적어 보세요."></textarea><button class="link" onclick="Judge35.run(false,true)">내 입력 실행</button></details>`);
  $('#testin35').value=m.input??p.tests[0].input;$('#testin35').oninput=e=>{m.input=e.target.value;save()};
  $('#result').insertAdjacentHTML('afterend','<div id="stat35"></div>');
  stats(m)
  Review36.attach(el,$('#stat35'),lang(),i)
 }
 function stats(m){
  $('#stat35').innerHTML=m.tries?'<div class="meta35"><small>제출 '+m.tries+'회　·　최고 '+(m.best||0)+'개 통과</small><b>'+(m.lastOK?'최근 제출 통과':safe(m.lastFail||'다시 도전'))+'</b></div>':''
 }
 const norm=v=>String(v).trim().replace(/\s+/g,' ');
 const fmtMs=n=>Number(n.toFixed(1))+' ms';
 function perf(rows){
  const times=rows.map(r=>r.ms).filter(Number.isFinite),mem=rows.map(r=>r.peakKiB).filter(v=>v>0);
  if(!times.length)return '';
  return '<p class="perf35">가장 긴 실행 '+fmtMs(Math.max(...times))+(mem.length?'　·　최대 메모리 '+(Math.max(...mem)/1024).toFixed(1)+' MiB':'')+'</p><small>프로세스 시작 및 런타임 포함 · 컴파일 제외</small>'
 }
 const errors={missing:'실행 도구 확인',timeout:'시간 초과',cancelled:'실행 취소',busy:'실행 중',error:'컴파일 또는 실행 오류'};
 function suggest(t,r){
  const a=norm(t.output),b=norm(r.output);
  if(!b&&a)return '출력이 비어 있어요. 모든 분기에서 결과를 출력하는지 확인하세요.';
  if(a.toLowerCase()===b.toLowerCase())return '영문 대소문자를 확인하세요.';
  if(a.split(' ').length!==b.split(' ').length)return '출력 항목의 개수가 달라요. 안내 문구를 빼고 반복 횟수를 확인하세요.';
  if(Number.isFinite(+a)&&Number.isFinite(+b)&&Math.abs(+a-Number(b))===1)return '결과가 1만큼 달라요. 시작 번호와 경계값을 포함하는지 확인하세요.';
  return '입력 조건을 나누고 중간값을 직접 기록해 계산 순서를 확인해 보세요.'
 }
 async function run(all,custom=false){
  if(running)return;
  const i=editor,p=get(i),m=info(i),out=$('#result'),area=$('.source'),src=area.value;
  if(!src.trim()){out.textContent='먼저 코드를 작성해 주세요.';return}
  const cases=custom?[{input:$('#testin35').value}]:all?p.tests:[p.tests[0]];
  const buttons=[...document.querySelectorAll('.workbench button:not(:disabled)')];
  running=true;buttons.forEach(b=>b.disabled=true);area.readOnly=true;$('#testin35').readOnly=true;
  try{
   out.textContent='실행 중…　'+cases.length+'개 테스트';
   const code=p.starter?p.prefix+'\n'+src+'\n'+p.suffix:src;
   const results=await runNative(cases.map(t=>t.input.replace(/\n?$/,'\n')),code);
   if(!out.isConnected)return;
   if(!results.length){out.textContent='실행 결과를 받지 못했어요.';return}
   if(['busy','missing','cancelled'].includes(results[0].status)){out.textContent=errors[results[0].status]+' · '+results[0].output;return}
   if(lang()==='arduino'&&!isExtra(i)&&results[0].status==='ok')showBoard(p,results[0].output);
   if(custom){out.innerHTML='<h3>'+(results[0].status==='ok'?'내 입력 실행 결과':errors[results[0].status])+'</h3><pre>'+safe(results[0].output||'(출력 없음)')+'</pre>'+perf(results);return}
   let count=0,first=-1;
   const list=cases.map((t,n)=>{
    const r=results[n],ok=r?.status==='ok'&&norm(t.output)===norm(r.output);
    if(ok)count++;else if(first<0)first=n;
    const state=!r?'미실행':ok?'통과':r.status==='ok'?'오답':errors[r.status]||'오류';
    return '<li class="'+(ok?'success35':r?'failed35':'')+'"><span>'+(n?'숨은 테스트 '+n:'공개 예제')+'</span><small>'+(Number.isFinite(r?.ms)?fmtMs(r.ms):'')+'</small><b>'+state+'</b></li>'
   }).join('');
   const ok=count===cases.length;
   let bonus=0,message='',tag='';
   if(!ok){
    const t=cases[first],r=results[first];tag=r?.status==='ok'?(t.tag&&first?t.tag:'출력 확인'):errors[r?.status]||'실행 확인';
    const why=r?.status==='ok'?suggest(t,r):first?'같은 유형의 입력을 만들어 범위와 종료 조건을 확인하세요.':r?.output;
    message='<h3>'+safe(tag)+'</h3><p>'+safe(why)+'</p>';
    if(!first&&r?.status==='ok')message+='<pre>기대 출력\n'+safe(t.output)+'\n\n내 출력\n'+safe(r.output||'(출력 없음)')+'</pre>';
    if(first)message+='<small>숨은 입력과 정답은 표시하지 않아요. 내 입력으로 경계값을 확인해 보세요.</small>'
   }else if(!all)message='<pre>'+safe(results[0].output)+'</pre>제출하면 나머지 테스트도 채점해요.';
   if(all){
    const marks=cases.map((t,n)=>results[n]?.status==='ok'&&norm(t.output)===norm(results[n].output));
    Rank43.record(lang(),p,cases,results,marks);
    const paid=done(i);m.tries++;m.lastOK=ok;m.lastFail=tag;m.best=Math.max(m.best||0,count);
    if(ok){Week46.credit('practice',p.title);m.passed=true;if(!paid){if(!isExtra(i))P().solved.push(i);bonus=30}}
    Skills32.challenge(isExtra(i)?'task35'+idx(i):'task'+i,ok);
    if(bonus)earn(bonus,true);stats(m);save();tone(ok)
   }
   out.innerHTML='<h3>'+(all?'테스트 '+count+' / '+cases.length+(ok?' 통과':' 통과 · 다시 도전'):ok?'예제 통과!':'예제를 확인해 보세요.')+(bonus?'　+30 XP':'')+'</h3>'+message+'<ul class="cases35">'+list+'</ul>'+perf(results);
   if(all){Review36.record(i,src,results,count,cases.length,cases);Review36.refresh();
    if(!ok&&results.some(r=>r.status==='ok'))out.insertAdjacentHTML('beforeend',Training43.link())}
  }catch(e){out.textContent='실행을 마치지 못했어요. '+e.message}
  finally{running=false;buttons.forEach(b=>b.disabled=false);area.readOnly=false;if(out.isConnected){$('#testin35').readOnly=false;out.scrollIntoView({block:'nearest'});if(all&&$('.review36 .r36')&&out.offsetHeight+$('.review36').offsetHeight+120<innerHeight)$('.review36').scrollIntoView({block:'nearest'})}}
 }
 return {list,open,mount,isExtra,get,total,solved,idx,change,clear,run}
})();
