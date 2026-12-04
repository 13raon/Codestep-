// Review records never modify the original submission or unlock a regular lesson.
const Clinic493=(()=>{
 const packs={iot:IotCases51.reviews,robot:RobotCases50.reviews,...ReviewCore493,...ReviewWeb493,...ReviewBoard493};
 const norm=v=>String(v??'').trim().replace(/\s+/g,' ');
 const labels=['출력 예측','공개 예제','오류 수정','비공개 입력','직접 만든 테스트'];
 const cues=['입력을 중간값으로 나누고 계산 순서를 종이에 적어 보세요.','예제와 같은 순서로 값을 읽고, 단위와 출력 형식을 비교해 보세요.','오류가 생긴 조건을 먼저 재현하고 수정 전후에 달라지는 값을 확인하세요.','예제에 없는 조건에서 분기가 달라지는 지점을 다시 점검하세요.','예상값부터 다시 손으로 계산하세요. 코드와 예상값 중 어느 쪽이 다른지 확인해 보세요.'];
 let key='start',index=0,busy=false,filter='',mode='pending';
 const all=Object.entries(packs).flatMap(([k,pack])=>pack.map((_,i)=>[k,i]));
 const id=(k,i)=>k+'-'+i;
 const read=(k=key,i=index)=>S.clinic493?.[id(k,i)];
 const ensure=(k=key,i=index)=>(S.clinic493??={})[id(k,i)]??={errors:[0,0,0,0,0],last:0,stamp:0,solved:false,reward:false,ready:false,attempts:0};
 const count=d=>d?.errors.reduce((a,b)=>a+b,0)||0;
 const pending=d=>!!d&&!d.solved;
 const pendingCount=()=>all.filter(([k,i])=>pending(read(k,i))).length;
 function record(k,i,kind){
  const d=ensure(k,i);
  d.errors[kind]++;d.last=kind;d.stamp=Date.now();
  if(d.solved){d.ready=false;d.answer=''}
  d.solved=false;save()
 }
 function hint(k,i,kind){
  const r=packs[k][i],t=Build492.packs[k][i];
  return [r[3],t[3],t[7],r[4],r[4]][kind]
 }
 function offer(k,i){
  return `<button class="offer493" onclick="Clinic493.open('${k}',${i})">보충 레슨 · ${safe(packs[k][i][0])}　→</button>`
 }
 function summary(k){
  const pairs=k?all.filter(([a])=>a===k):all;
  const n=pairs.filter(([a,i])=>pending(read(a,i))).length;
  if(!n&&!k)return '';
  return `<button class="entry492 clinicLink493" onclick="Clinic493.list('${k||''}')"><span>보충 학습과 재평가<small>${n?n+'개 복습 추천':'과제별 핵심 개념 다시 보기'}</small></span><b>›</b></button>`
 }
 function list(k=''){
  if(busy)return;
  filter=k;mode=all.some(([a,i])=>(!k||k===a)&&pending(read(a,i)))?'pending':'all';nav('clinic493')
 }
 function change(value,course=false){
  if(course)filter=value;else mode=value;
  render()
 }
 function hub(){
  const selected=all.filter(([a])=>!filter||filter===a);
  const n=selected.filter(([a,i])=>pending(read(a,i))).length;
  const passed=selected.filter(([a,i])=>read(a,i)?.solved).length;
  const shown=selected.filter(([a,i])=>mode==='all'||(mode==='passed'?read(a,i)?.solved:pending(read(a,i))));
  shown.sort(([a,i],[b,j])=>{
   const x=read(a,i),y=read(b,j);
   return Number(pending(y))-Number(pending(x))||count(y)-count(x)||(y?.stamp||0)-(x?.stamp||0)
  });
  return `<div class="hub491 independent492 clinic493"><h1>보충 학습과 재평가</h1>
   <p>독립 개발 실전에서 틀린 과제를 모았어요. 같은 개념을 다른 입력으로 확인해 보세요.</p>
   <div class="line492"><select aria-label="보충 과목" onchange="Clinic493.change(this.value,true)"><option value="">전체 과목</option>${Object.keys(packs).map(k=>`<option value="${k}" ${filter===k?'selected':''}>${safe(Build492.title(k))}</option>`).join('')}</select>
   <div class="filters493">${[['pending','복습 추천',n],['passed','재평가 통과',passed],['all','전체',selected.length]].map(([v,t,num])=>`<button onclick="Clinic493.change('${v}')" aria-pressed="${mode===v}">${t} ${num}</button>`).join('')}</div></div>
   <details><summary>추천 기준</summary><p>4.9.3부터 출력 예측, 실행 결과 불일치, 수정안 선택을 기록해요. 오답이 많은 과제를 먼저 보여 주고 횟수가 같으면 최근 기록을 우선해요. 실행 환경 문제와 취소는 제외해요. 따로 재평가를 통과하면 추천에서 빠지고 다시 틀리면 돌아옵니다.</p></details>
   <div class="routes491">${shown.map(([a,i])=>{
    const d=read(a,i);
    return `<button class="route491" data-review="${a}-${i}" onclick="Clinic493.open('${a}',${i})"><span><small>${safe(Build492.title(a))} · ${safe(Build492.packs[a][i][0])}</small><strong>${safe(packs[a][i][0])}</strong><small>${d?.solved?'재평가 통과 ✓':d?.ready?'코드 재평가 이어하기':count(d)?labels[d.last]+' · 누적 오답 '+count(d)+'회':d?'이어서 학습':'보충 레슨 보기'}</small></span><span>›</span></button>`
   }).join('')}</div>
   ${shown.length?'':'<button class="empty492" onclick="Clinic493.change(\'all\')">해당 기록이 없어요. 전체 보충 레슨 보기　›</button>'}</div>`
 }
 function open(k,i){
  if(busy||!Object.hasOwn(packs,k)||!Number.isInteger(i)||!packs[k][i])return;
  key=k;index=i;nav('recheck493')
 }
 const turn=d=>(d?.attempts||0)%2;
 function view(){
  const d=read(),[topic,,lesson,design,edge,tests]=packs[key][index];
  const [name,brief,input,output]=Build492.packs[key][index],t=turn(d);
  const source=d?.source??S.build492?.[id(key,index)]?.source??'';
  const goBack=`<button class="link" onclick="Build492.open('${key}',${index})">원래 과제로　›</button>`;
  const totals=d?.errors.map((v,i)=>v?labels[i]+' '+v+'회':'').filter(Boolean).join('　·　');
  return `<div class="hub491 independent492 clinic493"><div class="line492"><button class="link" onclick="nav('clinic493')">‹　보충 학습 목록</button>${goBack}</div>
   <small>${safe(Build492.title(key))}　·　${safe(name)}</small><h1>${safe(topic)}</h1>
   ${totals?`<div class="focus493"><strong>최근 확인할 부분 · ${labels[d.last]}</strong><p>${safe(cues[d.last])} ${safe(hint(key,index,d.last))}</p><small>누적 오답　${totals}</small></div>`:''}
   <div class="spec492"><strong>핵심 개념</strong><p>${safe(lesson)}</p><strong>설계 방법</strong><p>${safe(design)}</p><strong>경계 조건</strong><p>${safe(edge)}</p></div>
   <h2>새 입력으로 재평가</h2><p>${safe(brief)}</p><p>입력　${safe(input)}<br>출력　${safe(output)}</p>
   ${d?.solved?`<div class="notice492 ok492"><strong>재평가 통과 · 7 / 7</strong><br>출력을 예측하고 기존 입력 4개와 새로운 입력 3개를 통과했어요. 원래 과제의 진도는 별도로 유지돼요.</div><button class="btn" onclick="Clinic493.retry()">다른 입력으로 다시 연습</button>`:
    !d?.ready?`<h3>1. 실행하기 전에 결과를 예측하세요.</h3><pre>${safe(tests[t][0])}</pre><label>예상 출력<textarea id="answer493" rows="2" maxlength="3000" oninput="Clinic493.edit('answer',this.value)">${safe(d?.answer)}</textarea></label><button class="btn" id="predict493" onclick="Clinic493.predict()">예측 확인</button>`:
    `<div class="notice492 ok492">출력 예측 통과　✓</div><h3>2. 프로그램을 검증하세요.</h3><p>재평가 초안이 없으면 기존 과제의 코드를 불러와요. 여기서 수정한 코드는 재평가용으로 따로 저장해요. 기존 4개와 새 입력 3개를 모두 통과하면 처음 한 번 10 XP를 받아요.</p>
    <label>${Build492.language(key)} · 표준 입출력<textarea id="source493" spellcheck="false" maxlength="40000" rows="12" oninput="Clinic493.edit('source',this.value)">${safe(source)}</textarea></label>
    <button class="btn" id="run493" onclick="Clinic493.run()">7개 테스트 실행</button>`}
   <div id="msg493" role="status"></div></div>`
 }
 function edit(field,value){
  if(busy||!['answer','source'].includes(field))return;
  const d=ensure();d[field]=value.slice(0,field==='answer'?3000:40000);d.stamp=Date.now();save();$('#msg493').textContent=''
 }
 function message(text,ok=false){
  const m=$('#msg493');m.className='notice492'+(ok?' ok492':'');m.textContent=text;m.scrollIntoView({block:'nearest'})
 }
 function predict(){
  const d=ensure(),tests=packs[key][index][5];
  if(d.ready||busy)return;
  if(!norm(d.answer))return message('예상 출력을 적어 주세요.');
  if(norm(d.answer)!==norm(tests[turn(d)][1])){
   record(key,index,0);
   return message('예측이 달라요. '+packs[key][index][3]+' 중간값을 하나씩 적고 출력 순서를 확인하세요.')
  }
  d.ready=true;d.stamp=Date.now();save();render();$('#source493').scrollIntoView({block:'center'})
 }
 function retry(){
  const d=read();if(!d?.solved||busy)return;
  d.ready=d.solved=false;d.answer='';save();render()
 }
 async function run(){
  const d=read();
  if(busy||!d?.ready||d.solved)return;
  const source=$('#source493').value;
  if(!norm(source))return message('실행할 코드를 입력하세요.');
  edit('source',source);
  const tests=[...Build492.packs[key][index][8],...packs[key][index][5]];
  busy=true;$('#source493').readOnly=true;$('#run493').disabled=true;message('테스트 실행 중…');
  try{
   const results=await runNative(tests.map(t=>t[0]),source,Build492.engine(key));
   const failed=tests.findIndex((t,i)=>results[i]?.status!=='ok'||norm(results[i].output)!==norm(t[1]));
   if(failed>=0){
    const row=results[failed];
    if(row?.status!=='ok')return message(row?.output||'실행 상태를 확인하세요.');
    const visible=failed<2||failed===4+turn(d);
    record(key,index,failed<2?1:3);
    const n=tests.filter((t,i)=>results[i]?.status==='ok'&&norm(results[i].output)===norm(t[1])).length;
    return message(n+' / 7 통과 · '+(failed<4?'기존':'새')+' 입력에서 결과가 달라요.\n'+(visible?'입력　'+tests[failed][0]+'\n기대 출력　'+tests[failed][1]+'\n내 출력　'+row.output:packs[key][index][4]))
   }
   const award=!d.reward;d.solved=d.reward=true;d.attempts++;d.stamp=Date.now();
   if(award)earn(10);else save();
   render();message(award?'첫 재평가 통과　+10 XP':'복습을 마쳤어요.',true)
  }catch{message('실행 환경을 확인하고 다시 시도하세요.')}
  finally{busy=false;if($('#source493'))$('#source493').readOnly=false;if($('#run493'))$('#run493').disabled=false}
 }
 return {packs,record,offer,summary,list,change,open,hub,view,predict,edit,run,retry,pendingCount,busy:()=>busy}
})();
