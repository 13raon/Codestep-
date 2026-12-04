// Local exercises never use the GitHub bridge. Only quiz and review decisions
// are graded. Learners compare their own writing with the worked examples.
const Review47=(()=>{
 const titles=['브랜치 비교','PR 작성','코드 리뷰','결과 확인'];
 const decisions={comment:'의견 남기기',approve:'승인',changes:'변경 요청'};
 const limits={title:100,why:1200,how:1200,test:1200,comment:1200,note:1200};
 const all=()=>Scenarios47,record=s=>S.review47?.[s.id],done=()=>all().filter(s=>record(s)?.paid).length;
 const button=(label,call,primary=false)=>'<button type="button" class="prBtn47 '+(primary?'primary47':'')+'" onclick="Review47.'+call+'">'+label+'</button>';
 const files=s=>[...new Set([...Object.keys(s.base),...Object.keys(s.head)])].filter(n=>s.base[n]!==s.head[n]);
 const lines=(s,n)=>(s.head[n]||'').split('\n');
 const fresh=()=>({stage:0,paid:false,reverse:false,answer:-1,at:0,file:'',line:0,decision:'',mistakes:0,title:'',why:'',how:'',test:'',comment:'',note:''});
 let s,r;
 function recommend(){
  const started=all().findIndex(x=>record(x)&&record(x).stage<3);
  const index=started>=0?started:all().findIndex(x=>!record(x)?.paid);
  return index<0?null:{index,started:started>=0,title:'PR 실습 · '+all()[index].title}
 }
 function link(){return '<button class="jump43" onclick="nav(\'pullLab\')"><span><small>GitHub · 오프라인 실습</small><b>브랜치 비교부터 코드 리뷰까지</b></span><span>'+done()+' / '+all().length+'　›</span></button>'}
 function view(){
  const n=done(),total=all().length;
  return `<div id="pr47"><div class="prRow47"><div><h1>풀 리퀘스트 실습</h1><p>코드의 차이를 읽고, 변경을 제안하고, 동료의 입장에서 리뷰하세요.</p></div><b class="prProgress47">${n} / ${total} 완료${bar(n,total,'var(--pine)')}</b></div>
   <div class="prGuide47"><b>연습용 저장소</b>　GitHub 로그인 없이 진행할 수 있어요. 작성한 내용은 이 기기에 저장되며 실제로 게시되지 않아요. 첫 완료 시 미션당 30 XP를 받아요.</div>
   <div id="prCards47">${all().map((v,i)=>{
    const q=record(v);
    return `<button onclick="Review47.open(${i})"><div class="prRow47"><small>0${i+1}　·　${safe(v.level)}</small><code>${safe(v.branch)}</code></div><strong>${safe(v.title)}</strong><p>${safe(v.brief)}</p><div class="prRow47"><small>변경 파일 ${files(v).length}개</small><b>${!q?'시작하기':q.stage===3?'✓ 결과 보기':titles[q.stage]+' 이어하기'}　›</b></div></button>`
   }).join('')}</div></div>`
 }
 function open(i){
  if(!all()[i]||page!=='pullLab')return;
  s=all()[i];r=(S.review47??={})[s.id]??=fresh();save();draw()
 }
 function draw(){
  $('#pr47').innerHTML=`<div class="prRow47">${button('‹　미션 목록','home()')}<span class="local47">오프라인 실습 · 자동 저장</span></div>
   <h1>${safe(s.title)}</h1><p>${safe(s.brief)}</p>
   <div class="prStages47">${titles.map((t,i)=>'<span class="'+(r.stage===i?'now47':r.stage>i?'past47':'')+'">'+(i<r.stage?'✓':i+1)+'　'+t+'</span>').join('')}</div>
   <div id="scene47">${[compare,draft,review,report][r.stage]()}</div>`;
  if(r.stage===0||r.stage===2)paint();
  $('#pr47').querySelectorAll('[data-prop]').forEach(el=>{
   const k=el.dataset.prop;el.value=r[k];
   el.oninput=()=>{r[k]=el.value.slice(0,limits[k]);save();if(r.stage===1)preview()}
  });
  if(r.stage===1)preview();
  scrollTo(0,0)
 }
 function panel(){
  return '<div class="prFiles47">'+files(s).map((f,i)=>'<button aria-pressed="'+(r.at===i)+'" onclick="Review47.file('+i+')">'+safe(f)+'</button>').join('')+'</div><div id="patch47"></div>'
 }
 function file(i){r.at=i;save();paint()}
 function paint(){
  const f=files(s)[r.at],a=r.reverse?s.head:s.base,b=r.reverse?s.base:s.head;
  document.querySelectorAll('.prFiles47 button').forEach((el,i)=>el.setAttribute('aria-pressed',String(i===r.at)));
  $('#patch47').innerHTML=Diff43.html({src:a[f]||''},{src:b[f]||''});
  const heads=$('#patch47').querySelectorAll('.d43head div');
  if(heads.length){heads[0].textContent='− '+(r.reverse?s.branch:'main');heads[1].textContent='＋ '+(r.reverse?'main':s.branch)}
  if(r.stage!==2)return;
  const cells=$('#patch47').querySelectorAll('.d43cell.d43plus');
  if(!cells.length)$('#patch47').insertAdjacentHTML('beforeend','<p>이 파일에는 추가된 줄이 없어요. 다른 파일을 확인하세요.</p>');
  cells.forEach(el=>{
   const line=Number(el.firstElementChild.textContent);
   el.setAttribute('role','button');el.tabIndex=0;
   el.setAttribute('aria-pressed',String(r.file===f&&r.line===line));
   el.setAttribute('aria-label',line+'행 선택 · '+el.querySelector('code').textContent);
   el.onclick=()=>{
    r.file=f;r.line=line;save();cells.forEach(c=>c.setAttribute('aria-pressed',String(c===el)));
    $('#line47').textContent=f+' · '+line+'행　'+lines(s,f)[line-1];$('#msg47').textContent=''
   };
   el.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();el.click()}}
  })
 }
 function compare(){
  return `<div class="prGuide47"><b>기준 브랜치(base)</b>는 변경을 받을 곳이고 <b>비교 브랜치(compare)</b>는 수정한 코드가 있는 곳이에요. 이번에는 main에 변경을 제안하세요.</div>
  <div class="prRow47"><label>병합 방향<select id="direction47" onchange="Review47.direction(this.selectedIndex)"><option>main ← ${safe(s.branch)}</option><option ${r.reverse?'selected':''}>${safe(s.branch)} ← main</option></select></label><span>− 삭제　＋ 추가</span></div>
  <p>${safe(s.focus)}</p>${panel()}<section class="box47"><h2>${safe(s.question)}</h2>
  ${s.choices.map((c,i)=>'<label class="option47"><input type="radio" name="choice47" '+(r.answer===i?'checked':'')+' onchange="Review47.answer('+i+')">'+safe(c)+'</label>').join('')}
  ${footer('비교 결과 확인','check()')}</section>`
 }
 function direction(i){r.reverse=!!i;r.answer=-1;save();draw()}
 function answer(i){r.answer=i;save();$('#msg47').textContent=''}
 function message(text,bad=false){
  if(bad){r.mistakes++;save()}
  $('#msg47').textContent=text;$('#msg47').scrollIntoView({block:'nearest'})
 }
 function stage(n){r.stage=n;save();draw()}
 function check(){
  if(r.reverse)return message('화살표 왼쪽이 변경을 받을 곳이에요. main을 기준 브랜치로 선택하세요.',true);
  if(r.answer<0)return message('변경 내용을 설명하는 답을 하나 고르세요.');
  if(r.answer!==s.answer)return message('아직 맞지 않아요. '+s.focus,true);
  stage(1)
 }
 const footer=(label,call)=>'<div id="msg47" role="status"></div><div class="prRow47">'+(r.stage?button('‹　이전 단계','back()'):'<span></span>')+button(label,call,true)+'</div>';
 const field=(k,label,placeholder)=>'<label class="field47">'+label+(k==='title'?'<input':'<textarea rows="3"')+' data-prop="'+k+'" id="'+k+'47" maxlength="'+limits[k]+'" placeholder="'+safe(placeholder)+'">'+(k==='title'?'':'</textarea>')+'</label>';
 function draft(){
  return `<div class="prGuide47">✓ ${safe(s.why)}</div>
  <p>풀 리퀘스트(PR)는 변경 사항을 검토하고 합쳐 달라는 요청이에요. 아래 내용을 동료가 읽는다고 생각하고 작성하세요.</p>
  <div class="compose47"><section class="box47"><h2>PR 작성</h2>
   ${field('title','제목','어떤 동작을 바꾸나요?')}${field('why','변경 이유','기존 동작이 사용자에게 미치는 영향')}${field('how','수정 내용','바꾼 파일과 핵심 로직')}${field('test','확인 방법','어떤 입력에서 어떤 결과를 기대하나요?')}
  </section><section class="box47"><h2>미리보기</h2><code>main ← ${safe(s.branch)}</code><div id="preview47"></div>
  <details><summary>작성 예시 보기</summary>${example()}</details><p>항목 작성 여부와 분량을 확인해요. 글의 정확성은 예시와 비교해 직접 점검하세요.</p></section></div>
  ${footer('리뷰 단계로','submit()')}`
 }
 function article(v){
  return '<h3>'+safe(v.title||'제목을 입력하세요')+'</h3>'+[['why','변경 이유'],['how','수정 내용'],['test','확인 방법']].map(([k,label])=>'<b>'+label+'</b><p>'+safe(v[k]||'—')+'</p>').join('')
 }
 function example(){return article({title:s.prTitle,why:s.prWhy,how:s.prHow,test:s.prTest})}
 function preview(){$('#preview47').innerHTML=article(r)}
 function submit(){
  for(const [k,label,n] of [['title','제목',4],['why','변경 이유',8],['how','수정 내용',8],['test','확인 방법',8]]){
   if(r[k].trim().length<n){$('#'+k+'47').focus();return message(label+' 항목에 '+n+'자 이상 작성하세요.')}
  }
  if(new Set([r.why.trim(),r.how.trim(),r.test.trim()]).size<3)return message('변경 이유와 수정 내용, 확인 방법을 각각 구분해 적어 보세요.');
  stage(2)
 }
 function review(){
  return `<div class="prGuide47">이번에는 동료가 올린 변경이라고 생각해 보세요. <b>초록색으로 표시된 추가 줄(＋)</b>에서 핵심 한 줄을 선택하고, 근거와 제안을 남기세요.</div>
   <details class="box47"><summary>작성한 PR · ${safe(r.title)}</summary>${article(r)}</details>
   ${panel()}<section class="box47"><div class="prRow47"><h2>줄 단위 리뷰</h2>${button('힌트','hint()')}</div>
   <code id="line47">${r.file?safe(r.file+' · '+r.line+'행　'+lines(s,r.file)[r.line-1]):'위에서 검토할 줄을 선택하세요.'}</code>
   ${field('comment','리뷰 의견','관찰한 동작과 그 영향, 확인할 예시나 개선 제안을 적어 보세요.')}
   <div class="votes47">${Object.entries(decisions).map(([k,label],i)=>`<label class="option47"><input type="radio" name="vote47" value="${k}" ${r.decision===k?'checked':''} onchange="Review47.vote('${k}')"><span><b>${label}</b><small>${['선택적인 제안이나 질문','이대로 반영해도 좋음','반영 전 수정이 필요함'][i]}</small></span></label>`).join('')}</div>
   ${footer('리뷰 결과 확인','finish()')}</section>`
 }
 function vote(k){r.decision=k;save();$('#msg47').textContent=''}
 function finish(){
  if(!r.file)return message('먼저 변경된 줄을 선택하세요.');
  if(r.file!==s.file||r.line!==s.line)return message('다른 줄을 확인해 보세요. '+s.hint,true);
  if(r.comment.trim().length<12)return message('선택한 줄의 동작과 근거를 담아 12자 이상 작성하세요.');
  if(!r.decision)return message('리뷰 결론을 하나 선택하세요.');
  if(r.decision!==s.verdict)return message(s.issue+' 이 동작이 반영을 막아야 할 문제인지 다시 판단해 보세요.',true);
  const first=!r.paid;r.stage=3;r.paid=true;
  if(first){Week46.credit('practice',s.title);earn(30,r.mistakes===0);tone(true)}else save();
  draw();if(first)toast('PR 실습 완료 · +30 XP')
 }
 function report(){
  const next=all().findIndex(x=>!record(x)?.paid);
  return `<div class="prGuide47"><b>✓ 실습 완료 · ${decisions[s.verdict]}</b>　${safe(s.verdictWhy)}</div>
   <section class="box47"><h2>${safe(s.file)} · ${s.line}행</h2><p>${safe(s.issue)}</p>
   <div class="compose47"><div><h3>내 리뷰 의견</h3><p>${safe(r.comment)}</p></div><div><h3>리뷰 예시</h3><p>${safe(s.feedback)}</p></div></div>
   ${s.solution!==s.head[s.file]?'<h3>개선 예시와 비교</h3>'+Diff43.html({src:s.head[s.file]},{src:s.solution}):''}
   <details><summary>내 PR과 작성 예시 비교</summary><div class="compose47"><div>${article(r)}</div><div>${example()}</div></div></details>
   ${field('note','회고 · 자동 저장','다음 리뷰에서 어떤 조건을 먼저 확인할까요?')}</section>
   <div class="prRow47">${button('다시 검토하기','back()')}${next>=0?button('다음 미션　›','open('+next+')',true):button('목록 보기','home()',true)}</div>${Week46.back()}`
 }
 function valid(data){
  if(!data||typeof data!=='object'||Array.isArray(data))return false;
  const index=(x,n)=>Number.isInteger(x)&&x>=0&&x<n;
  return Object.entries(data).every(([id,v])=>{
   const t=all().find(x=>x.id===id);
   if(!t||!v||typeof v!=='object'||Array.isArray(v)||!index(v.stage,4)||!index(v.at,files(t).length)||!index(v.answer+1,4)||typeof v.answer!=='number'||typeof v.reverse!=='boolean'||typeof v.paid!=='boolean'||!Number.isSafeInteger(v.mistakes)||v.mistakes<0)return false;
   if(!Object.entries(limits).every(([k,n])=>typeof v[k]==='string'&&v[k].length<=n))return false;
   if(!(v.decision===''||Object.hasOwn(decisions,v.decision))||typeof v.decision!=='string')return false;
   if(!(v.file===''&&v.line===0||typeof v.file==='string'&&files(t).includes(v.file)&&index(v.line-1,lines(t,v.file).length)&&Number.isInteger(v.line)))return false;
   if(v.stage>0&&(v.reverse||v.answer!==t.answer))return false;
   if(v.stage>=2&&(v.title.trim().length<4||[v.why,v.how,v.test].some(x=>x.trim().length<8)))return false;
   return v.stage!==3||v.comment.trim().length>=12&&v.paid&&v.file===t.file&&v.line===t.line&&v.decision===t.verdict
  })
 }
 return {view,link,recommend,open,valid,answer,check,submit,file,direction,vote,finish,home:()=>nav('pullLab'),back:()=>stage(r.stage-1),hint:()=>popup('리뷰 힌트','<p>'+safe(s.hint)+'</p>')}
})();
