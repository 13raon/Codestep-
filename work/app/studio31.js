const Studio31=(()=>{
 const days=[1,3,7,14,30,60];
 const ids=()=>C().done.filter(i=>lessons()[i]&&(C().recall?.[i]?.due||'')<=date()).sort((a,b)=>(C().recall?.[a]?.due||'').localeCompare(C().recall?.[b]?.due||'')||a-b);
 function schedule(c,i,ok){
  const tab=c.recall??={},old=tab[i],level=ok?Math.min(days.length-1,(old?.level??-1)+(old?.last===date()?0:1)):0;
  tab[i]={level,due:date(days[level]),last:date(),turn:(old?.turn||0)+1}
 }
 function tools(){
  const a=['java','start','py','cpp','js','ts'].includes(lang()),n=ids().length;
  return `<div class="tools31">${a?'<button onclick="Algo31.open()">자료구조 · 알고리즘</button>':''}<button onclick="Studio31.queue()">간격 복습 <b>${n}</b></button><button onclick="Studio31.kit()">프로젝트 파일</button></div>`
 }
 function reviewCard(){
  const n=ids().length;
  return `<div class="card review31"><h3>간격 복습 · 오늘 ${n}개</h3><p>맞힌 문제는 1일, 3일, 7일, 14일, 30일, 60일 간격으로 다시 만나고, 틀린 문제는 내일 또 연습해요.</p>${btn(C().deck31?'이어서 풀기':n?'오늘의 복습':'다음 일정 확인','Studio31.queue()','outline full')}</div>`
 }
 function queue(){
  const c=C(),due=ids(),ret=page==='review'?'review':'learn';
  if(!c.deck31&&!due.length){
   const next=Object.values(c.recall||{}).map(x=>x.due).sort()[0];popup('간격 복습', '<p>'+(next?'다음 복습일은 '+safe(next)+'이에요.':'레슨을 하나 완료하면 복습 일정이 생겨요.')+'</p>'+btn('확인','modal.close()','full')+Week46.back());return
  }
  if(!c.deck31){
   const keys=due.slice(0,10).map(i=>{const l=lessons()[i],j=(c.recall?.[i]?.turn||0)%l.questions.length,order=l.questions[j].choices.map((_,n)=>n);for(let k=order.length-1;k>0;k--){let h=Math.floor(Math.random()*(k+1));[order[k],order[h]]=[order[h],order[k]]}return [i,j,order]});
   c.deck31={keys,at:0,score:0,ret};save()
  }
  const deck=c.deck31,[i,j,order]=deck.keys[deck.at],l=lessons()[i],q=l.questions[j];
  const checked=deck.pick!==undefined,ok=deck.pick===q.answer;
  root.innerHTML=`<div class="play"><div class="row"><button class="link" onclick="nav('${deck.ret}')">‹　저장하고 나가기</button>${bar(deck.at+Number(checked),deck.keys.length)}<b>${deck.at+1} / ${deck.keys.length}</b></div>
  <section class="quiz"><small>${label()} · 간격 복습</small> <button class="link" onclick="Lesson33.reference(${i})">개념 다시 보기</button><h1>${safe(q.prompt)}</h1>${q.code?'<pre>'+safe(q.code)+'</pre>':''}<div class="answers">${order.map((v,k)=>`<button ${checked?'disabled':''} class="choice ${checked?v===q.answer?'good':v===deck.pick?'bad':'':''}" onclick="Studio31.mark(${v})"><span>${k+1}</span>${safe(q.choices[v])}</button>`).join('')}</div>
  ${checked?`<div class="sideNote"><b>${ok?'맞았어요!':'다시 확인해 보세요.'}</b><p>${safe(q.why)}</p><small>다음 복습 · ${safe(c.recall[i].due)}</small></div>${btn(deck.at+1===deck.keys.length?'결과 보기':'다음 문제','Studio31.next()','full')}`:''}</section></div>`;scrollTo(0,0)
 }
 function mark(v){
  const c=C(),d=c.deck31;if(!d||d.pick!==undefined)return;
  const [i,j]=d.keys[d.at],ok=lessons()[i].questions[j].answer===v;
  Skills32.record(c,Math.floor(i/5),ok,false,[i,j],'간격 복습');d.pick=v;d.score+=Number(ok);schedule(c,i,ok);
  c.errors=c.errors.filter(([a,b])=>a!==i||b!==j);if(!ok)c.errors.push([i,j]);
  save();queue()
 }
 function next(){
  const c=C(),d=c.deck31;if(!d||d.pick===undefined)return;
  delete d.pick;if(++d.at<d.keys.length){save();return queue()}
  delete c.deck31;if(d.score>0)Week46.credit('review','간격 복습');const xp=2*d.score;if(xp)earn(xp,d.score===d.keys.length);else save();nav(d.ret);
  popup('간격 복습 완료',`<p>${d.keys.length}문제 중 ${d.score}개 정답 · +${xp} XP</p><p>틀린 문제는 오답 노트에서도 다시 풀 수 있어요.</p>`+btn('확인','modal.close()','full')+Week46.back())
 }
 const opts=[['전체 미션',1,gitMissions.length],['첫 프로젝트',1,6]];
 gitMissions.slice(6).forEach((m,i)=>{if(opts.at(-1)[0]===m.group)opts.at(-1)[2]=i+7;else opts.push([m.group,i+7,i+7])});
 let filter='',group=0,remaining=false;
 function gitTools(){
  const i=(P().mission??0)+1;
  return `<div class="git31"><select id="g31-group" aria-label="미션 분야">${opts.map(([title],j)=>'<option value="'+j+'" '+(group===j?'selected':'')+'>'+title+'</option>').join('')}</select><input type="search" id="g31-search" aria-label="미션 검색" placeholder="미션 번호, 이름, 명령어 검색" value="${safe(filter)}"><label><input type="checkbox" id="g31-left" ${remaining?'checked':''}> 미완료만</label><small id="g31-count"></small></div>`
 }
 function gitMount(){
  const buttons=[...document.querySelectorAll('.os-menu button')],s=$('#g31-search'),g=$('#g31-group'),r=$('#g31-left');
  function update(){
   filter=s.value;group=Number(g.value);remaining=r.checked;const [,lo,hi]=opts[group];let n=0;
   buttons.forEach((b,i)=>{
    const show=i+1>=lo&&i+1<=hi&&(!remaining||!P().solved.includes(i))&&[i+1,...gitMissions[i].flat()].join(' ').toLowerCase().includes(filter.trim().toLowerCase());
    b.style.display=show?'':'none';n+=Number(show)
   });$('#g31-count').textContent=n+'개 표시'
  }
  s.oninput=g.onchange=r.onchange=update;update();
  const item=$('.os-menu .active'),menu=$('.os-menu');if(item){menu.scrollTop=item.offsetTop-menu.offsetTop-50;menu.scrollLeft=item.offsetLeft-menu.offsetLeft-10}
 }
 const data=()=>FIELDKITS[lang()];
 function kitCard(short=false){
  const count=Object.keys(data().files).length;
  return `<div class="card kit31"><h3>내 PC에서 프로젝트 만들기</h3><p>${safe(BRIEFS[lang()][0])} · 파일 ${count}개</p>${btn('예제 파일과 실행 방법','Studio31.kit('+short+')','outline full')}</div>`
 }
 function kit(portfolio=false){
  const k=data(),items=Object.keys(k.files),m=P().kitSteps??={};
  const back=portfolio?'Master.portfolio()':page==='master'?"nav('master')":"nav('learn')";
  root.innerHTML=`<div class="workbench field31"><div class="spread"><button class="link" onclick="${back}">‹　돌아가기</button><b>${label()} · 실전 프로젝트</b></div><div class="bench"><section><div class="tag">로컬 개발 실습</div><h1>${safe(BRIEFS[lang()][0])}</h1><p>${safe(BRIEFS[lang()][1])}</p><h3>직접 확인할 항목</h3>${k.steps.map((step,i)=>`<label><input type="checkbox" data-kit="${i}" ${m[i]?'checked':''}><span>${safe(step)}</span></label>`).join('')}${btn('프로젝트 폴더 만들기','Studio31.exportKit()','full')}<p class="soft">선택한 위치에 새 폴더를 만들어요. README.md에서 필요한 도구와 실행 순서를 확인하세요. 웹에 업로드하거나 자동 실행하지 않아요.</p><p id="kit-status" role="status"></p></section><section><div class="spread"><h2>파일 미리보기</h2><small>${items.length}개 파일</small></div><div class="kit-tabs">${items.map((f,i)=>'<button data-file="'+i+'">'+safe(f)+'</button>').join('')}</div><pre id="kit-preview"></pre></section></div></div>`;
  root.querySelectorAll('[data-kit]').forEach(x=>x.onchange=()=>{m[x.dataset.kit]=x.checked;save()});
  root.querySelectorAll('[data-file]').forEach(x=>x.onclick=()=>{root.querySelectorAll('[data-file]').forEach(b=>b.setAttribute('aria-pressed',b===x));const el=$('#kit-preview');el.textContent=k.files[items[+x.dataset.file]];el.scrollTop=0});
  $('[data-file]').click();scrollTo(0,0)
 }
 function exportKit(){if(!native)return toast('리눅스용 앱에서 폴더를 만들 수 있어요.');sendNative('kit31',{key:lang()})}
 window.kitSaved31=dest=>{if($('#kit-status'))$('#kit-status').textContent='저장한 위치　'+dest;toast('프로젝트 폴더를 만들었어요.')}
 let raw='',frames=[],cursor=0,result=null;
 let inLab=false;
 function fromLab(source,input){trace(source,input)}
 function trace(source,input){
  if(running)return;inLab=typeof source==='string';raw=inLab?source:$('.source').value;
  if(!raw.trim())return toast('기록할 코드를 먼저 작성하세요.');
  if(!native)return toast('리눅스용 앱에서 실행하세요.');
  running=true;document.querySelectorAll('.pad3 button,.pad3 textarea,.road31 button,.road31 textarea').forEach(x=>x.disabled=true);
  $(inLab?'#rout31':'#pad-result').textContent='실행 중 변수와 줄 번호를 기록하고 있어요…';
  sendNative('trace31',{lang:lang()==='start'?'py':lang(),source:raw,input:(inLab?input:$('#pad-in').value).replace(/\n?$/,'\n')})
 }
 window.gotTrace31=data=>{
  running=false;document.querySelectorAll('.pad3 button,.pad3 textarea,.road31 button,.road31 textarea').forEach(x=>x.disabled=false);
  if(!$(inLab?'#rout31':'#pad-result'))return;
  if(!data.frames?.length){$(inLab?'#rout31':'#pad-result').textContent=data.error||data.output||'기록할 수 있는 줄이 없어요. 입력과 코드를 확인해 주세요.';return}
  result=data;frames=data.frames;cursor=0;
  root.innerHTML=`<div class="workbench history31"><div class="spread"><button class="link" onclick="${inLab?'Road31.lab(true)':'Path3.pad()'}">‹　코드 수정</button><b>${label()} · 내 코드 실행 기록</b></div><div class="bench"><section><h2>실행 위치</h2><div class="lines31">${raw.split('\n').map((line,i)=>'<div><small>'+(i+1)+'</small><code>'+safe(line||' ')+'</code></div>').join('')}</div><p>한 번 실행한 기록을 앞뒤로 이동해요. 줄 번호로 중단점을 설정하고, 코드를 눌러 그 줄의 다음 기록으로 이동할 수 있어요.</p></section>
  <section><div class="spread"><h2>변수 변화</h2><small id="pos31"></small></div><div id="vars31"></div><input type="range" min="0" max="${frames.length-1}" id="time31" value="0" aria-label="실행 단계"><div class="spread"><button class="link" onclick="Studio31.seek(0)">처음으로</button><div class="row"><button class="btn outline" id="prev31">이전</button><button class="btn" id="next31">다음 단계</button></div></div><h3>전체 실행 결과</h3><pre>${safe(data.output||'(출력 없음)')}</pre><p>${safe(data.error||'')}${data.truncated?' 기록 한도에 도달해 일부 단계만 표시해요.':''}</p><p class="soft">최대 140단계를 기록해요. C++은 컴파일러가 구분한 줄, JS·TS는 주요 문장을 표시해요. 라이브러리 내부와 복잡한 값은 생략될 수 있어요.</p></section></div></div>`;
  $('#prev31').onclick=()=>seek(cursor-1);$('#next31').onclick=()=>seek(cursor+1);$('#time31').oninput=e=>seek(+e.target.value);
  root.querySelectorAll('.lines31 div').forEach((row,i)=>row.onclick=()=>{for(let j=1;j<=frames.length;j++){const n=(cursor+j)%frames.length;if(frames[n].line===i+1)return seek(n)}toast('이 줄에는 실행 기록이 없어요.')});IDE33.attach(frames,inLab,raw);seek(0);scrollTo(0,0)
 };
 function seek(i){
  cursor=Math.min(Math.max(0,i),frames.length-1);const frame=frames[cursor],old=frames[cursor-1]?.vars||{},current=frame.vars||{},keys=Object.keys(current);
  const rootList=$('.lines31'),last=$('.lines31 .at');last?.classList.remove('at');const row=rootList.children[frame.line-1];if(row){row.classList.add('at');rootList.scrollTop=row.offsetTop-rootList.clientHeight/3}
  $('#pos31').textContent=(cursor+1)+' / '+frames.length+' · '+frame.line+'줄 '+(frame.end?'종료 시점':'실행 전');
  $('#vars31').innerHTML=keys.length?'<table><thead><tr><th>변수</th><th>이전</th><th>현재</th></tr></thead><tbody>'+keys.map(k=>'<tr><td>'+safe(k)+'</td><td>'+safe(Object.hasOwn(old,k)?old[k]:'—')+'</td><td class="'+(old[k]!==current[k]?'changed':'')+'">'+safe(current[k])+'</td></tr>').join('')+'</tbody></table>':'<p>표시할 지역 변수가 없어요.</p>';
  $('#time31').value=cursor;$('#prev31').disabled=!cursor;$('#next31').disabled=cursor===frames.length-1;IDE33.sync(cursor)
 }
 return {fromLab,tools,reviewCard,queue,mark,next,schedule,gitTools,gitMount,kitCard,kit,exportKit,trace,seek}
})();
