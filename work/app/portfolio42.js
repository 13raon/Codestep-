// The portfolio stores references and editorial notes, never copies of learner files.
const Portfolio42=(()=>{
 const defaults=()=>({title:'나의 개발 포트폴리오',author:'',intro:'',history:false,ids:[],notes:{}});
 const state=()=>S.portfolio42??=defaults();
 let items=[],selected=[],query='',kind='',pending=null,serial=0;
 const root42=()=>$('#folio42');
 const renderText=(id,msg)=>{const node=$('#'+id);if(node)node.textContent=msg};
 function identify(){
  const seen=new Set();
  for(const p of S.workshop37?.projects||[]){
   while(!p.folioId||seen.has(p.folioId)){
    p.folioId=Array.from(crypto.getRandomValues(new Uint8Array(12)),n=>n.toString(16).padStart(2,'0')).join('')
   }
   seen.add(p.folioId)
  }
 }
 function forget(p){
  if(!S.portfolio42||!p.folioId)return;
  const f=state(),id='work-'+p.folioId;
  f.ids=f.ids.filter(k=>k!==id);delete f.notes[id]
 }
 function addWorkshop(){
  if(Workshop37.locked())return;
  const w=S.workshop37,p=w.projects[w.index];
  if(!Object.values(p.files).some(v=>v.trim()))return toast('먼저 프로젝트에 코드를 작성해 주세요.');
  identify();add('work-'+p.folioId)
 }
 function add(id){
  const f=state();if(!f.ids.includes(id))f.ids.push(id);
  save();nav('portfolio')
 }
 function view(){return '<div id="folio42"></div>'}
 const emptyGraphic='<svg viewBox="0 0 174 118" width="150" aria-hidden="true" fill="none" stroke="#254738" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"><ellipse fill="#e7e3d5" stroke="none" cx="86" cy="106" rx="72" ry="6"/><path fill="#e7a94e" d="M24 96V35q0-7 7-7h30l12 10h64q8 0 8 8v47q0 9-10 9H33q-9 0-9-6Z"/><g transform="rotate(-10 80 54)"><rect fill="#bdd8bd" x="41" y="18" width="69" height="65" rx="4"/></g><g transform="rotate(8 99 53)"><rect fill="#fffdf3" x="65" y="10" width="62" height="76" rx="4"/><path d="m84 25-7 6 7 6m19-12 7 6-7 6m-7-15-6 18m-11 7h33"/></g><path fill="#ffda82" d="M24 97 15 58q-1-6 6-6h45l9 7h74q6 0 5 6l-9 32q-1 6-9 6H33q-8 0-9-6Z"/><path d="M73 76h23v9H73z" fill="#fff9e8"/><path d="M145 10v14m-7-7h14M17 16v8m-4-4h8m133 81h9"/></svg>';
 function mount(){
  identify();items=FolioFiles42.list();const f=state();
  query='';kind='';save();
  root42().innerHTML=`<header class="head42"><div><h1>포트폴리오</h1><p>프로젝트를 골라 소개와 소스 코드를 한 폴더에 정리하세요.</p></div>
   <div class="actions42"><button id="preview42">파일 미리보기</button><button id="export42" class="solid42"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4"/></svg>폴더로 내보내기</button><button id="github44"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="6" cy="5" r="3"/><circle cx="6" cy="19" r="3"/><circle cx="18" cy="5" r="3"/><path d="M6 8v8m12-8c0 7-12 3-12 8"/></svg>GitHub 연동</button></div></header>
   <div id="notice42" role="status"></div>
   <div class="layout42"><div class="library42"><div class="cap42"><h2>내 프로젝트</h2><span>${items.length}개</span></div>
    <div class="controls42"><input type="search" id="search42" placeholder="이름 또는 언어 검색" aria-label="프로젝트 검색"><select id="type42" aria-label="프로젝트 종류"><option value="">전체</option><option value="capstone">종합 프로젝트</option><option value="workshop">작업실</option></select></div>
    <div id="libraryList42"></div>
    <p class="hint42">작업실은 현재 작성한 코드, 종합 프로젝트는 마지막으로 배포한 버전을 사용해요. 빈 프로젝트는 목록에서 제외됩니다.</p>
    <div class="links42">${piWindow?'':'<button onclick="nav(\'workshop\')">프로젝트 작업실　›</button>'}<button onclick="nav('capstone')">종합 프로젝트　›</button></div></div>
    <div class="sheet42"><div class="cap42"><h2>소개 작성</h2><small>자동 저장</small></div>
    <div class="pair42"><label>제목<input id="title42" maxlength="80" placeholder="포트폴리오 제목"></label><label>작성자 <small>선택</small><input id="author42" maxlength="60" placeholder="이름 또는 닉네임"></label></div>
    <label>소개 <small>선택</small><textarea id="intro42" maxlength="1800" rows="3" placeholder="어떤 문제를 해결했고, 어떤 기술을 배웠나요?"></textarea></label>
    <div class="cap42 picksHead42"><h2>담은 프로젝트 <span id="count42"></span></h2><small>표시 순서대로 저장</small></div>
    <div id="selected42"></div>
    <label class="history42"><input type="checkbox" id="history42">완료한 종합 프로젝트의 첫 배포본도 포함</label>
    <div class="fine42"><b>GitHub에 올리기 전</b><p>소개와 소스, 설계 문서에 공개하면 안 되는 정보가 없는지 확인하세요. GitHub에 올릴 때는 저장소의 공개 범위도 확인하세요.</p><button id="help42">폴더를 직접 올리는 방법　›</button></div></div></div>`;
  for(const name of ['title','author','intro','history']){
   const el=$('#'+name+'42'),prop=name==='history'?'checked':'value';el[prop]=f[name];
   el.oninput=()=>{f[name]=el[prop];save();status('')}
  }
  $('#search42').oninput=e=>{query=e.target.value.trim().toLowerCase();library()};
  $('#type42').onchange=e=>{kind=e.target.value;library()};
  $('#preview42').onclick=preview;$('#export42').onclick=exportFolder;$('#help42').onclick=help;$('#github44').onclick=Github44.open;
  refresh()
 }
 function status(message,error=false){
  if(!root42())return;
  renderText('notice42',message);$('#notice42').className=error?'err42':''
 }
 function refresh(){
  const f=state(),pool=new Map(items.map(t=>[t.id,t]));
  selected=f.ids.map(id=>pool.get(id)).filter(Boolean);
  library();compose();disable()
 }
 function disable(){
  if(!root42())return;
  $('#preview42').disabled=!selected.length||!!pending;
  $('#export42').disabled=!selected.length||!!pending
 }
 function library(){
  const f=state(),el=$('#libraryList42');
  const match=items.filter(t=>(!kind||kind===t.kind)&&[t.title,t.track,t.lang].join(' ').toLowerCase().includes(query));
  el.innerHTML=match.map(t=>`<label class="pick42"><input type="checkbox" data-key="${safe(t.id)}" ${f.ids.includes(t.id)?'checked':''}><span><small>${t.kind==='workshop'?'작업실':'종합 프로젝트'}　·　${safe(t.kind==='workshop'?t.lang:t.track)}</small><strong>${safe(t.title)}</strong><small>${safe([t.stats,t.date].filter(Boolean).join(' · '))}</small></span></label>`).join('')||
   (items.length?'<p class="hint42">조건에 맞는 프로젝트가 없어요.</p>':'<div class="empty42">'+emptyGraphic+'<h3>첫 프로젝트를 준비해 볼까요?</h3><p>작업실에서 코드를 작성하거나 종합 프로젝트의 첫 배포를 마치면 여기에 표시돼요.</p></div>');
  el.onchange=e=>{const {checked,dataset}=e.target,id=dataset.key;
   if(checked&&!f.ids.includes(id))f.ids.push(id);else if(!checked)f.ids=f.ids.filter(k=>k!==id);
   save();status('');refresh();[...el.querySelectorAll('input')].find(n=>n.dataset.key===id)?.focus({preventScroll:true})
  }
 }
 function compose(){
  const f=state();renderText('count42',selected.length);
  $('#selected42').innerHTML=selected.map((t,i)=>`<section class="item42">
    <div class="cap42"><strong><span>${String(i+1).padStart(2,'0')}</span> ${safe(t.title)}</strong><div class="move42">
     <button aria-label="위로 이동" data-move="-1" ${i===0?'disabled':''}>↑</button><button aria-label="아래로 이동" data-move="1" ${i+1===selected.length?'disabled':''}>↓</button><button aria-label="목록에서 빼기" data-move="0">×</button></div></div>
    <small>${safe(t.lang)} · ${safe(t.summary)}</small>
    <textarea rows="2" maxlength="2000" aria-label="${safe(t.title)} 설명" placeholder="내 역할과 구현하면서 배운 점을 적어 보세요 (선택)"></textarea></section>`).join('')||
   '<p class="blank42">내 프로젝트에서 담을 항목을 선택하세요.</p>';
  document.querySelectorAll('.item42').forEach((row,i)=>{
   const t=selected[i],box=row.querySelector('textarea');box.value=f.notes[t.id]||'';
   box.oninput=()=>{if(box.value)f.notes[t.id]=box.value;else delete f.notes[t.id];save();status('')};
   row.querySelectorAll('[data-move]').forEach(button=>button.onclick=()=>{
    const n=Number(button.dataset.move),a=f.ids.indexOf(t.id);
    if(!n)f.ids.splice(a,1);
    else{const b=f.ids.indexOf(selected[i+n].id);[f.ids[a],f.ids[b]]=[f.ids[b],f.ids[a]]}
    save();status('');refresh()
   })
  })
 }
 function build(){
  const f=state();
  if(!selected.length)return;
  if(!f.title.trim()){$('#title42').focus();status('포트폴리오 제목을 입력하세요.',true);return}
  try{
   const out=FolioFiles42.build(selected.map(t=>t.id),f),keys=Object.keys(out);
   if(!keys.length||!Object.hasOwn(out,'README.md'))throw Error('내보낼 프로젝트를 다시 선택해 주세요.');
   const encoder=new TextEncoder(),bytes=keys.reduce((n,k)=>n+encoder.encode(out[k]).length,0);
   if(keys.length>1000||bytes>24*1024*1024)throw Error('파일 1,000개 또는 전체 24 MiB를 넘었어요. 프로젝트 수를 줄여 주세요.');
   return {out,keys,bytes}
  }catch(e){status(e.message,true)}
 }
 function preview(){
  const bundle=build();if(!bundle)return;
  const {out,keys,bytes}=bundle;
  popup('파일 미리보기',`<div id="browse42"><p>${keys.length}개 파일 · ${(bytes/1024).toFixed(1)} KiB　/　저장될 파일의 원문입니다.</p>
   <select aria-label="미리 볼 파일" id="path42">${keys.map(k=>'<option>'+safe(k)+'</option>').join('')}</select>
   <pre id="raw42" tabindex="0"></pre></div>`);
  const path=$('#path42');path.value='README.md';path.onchange=()=>{renderText('raw42',out[path.value]);$('#raw42').scrollTop=0};path.onchange()
 }
 function exportFolder(){
  if(pending)return;
  const bundle=build();if(!bundle)return;
  if(!native)return status('설치된 CodeStep 앱에서 폴더로 저장할 수 있어요.',true);
  const id=++serial;pending={id,total:bundle.keys.length};disable();status('저장할 상위 폴더를 선택하세요.');
  try{sendNative('portfolio42',{id,tag:'codestep-portfolio',files:bundle.out})}
  catch{pending=null;disable();status('저장 요청을 보내지 못했어요. 다시 시도하세요.',true)}
 }
 window.portfolioReply42=([id,result])=>{
  if(!pending||id!==pending.id)return;
  const total=pending.total;pending=null;disable();
  const msg=result.status==='ok'?total+'개 파일 저장 완료　'+result.path:result.status==='cancelled'?'저장을 취소했어요. 작성한 내용은 그대로 남아 있어요.':result.error||'저장할 수 없어요. 다른 폴더를 선택해 주세요.';
  if(root42())status(msg,result.status==='error');else toast(msg)
 };
 function help(){
  popup('GitHub에 올리는 방법','<div class="steps42"><p>1. 파일 미리보기에서 README.md와 소스, 설계 문서에 개인 정보가 없는지 확인하세요.</p><p>2. 폴더로 내보내기를 누르고 저장할 위치를 고르세요. 새로 만든 codestep-portfolio 폴더를 엽니다.</p><p>3. GitHub에서 빈 저장소를 만들고 파일 업로드를 선택하세요. README.md가 맨 위에 오도록 내보낸 폴더 안의 파일과 하위 폴더를 함께 올리세요. 숨김 파일 .gitignore도 확인하세요.</p><p>4. 올릴 파일과 저장소의 공개 범위를 확인한 뒤 커밋하세요. 다음에 코드를 수정하면 앱에서 다시 내보내야 합니다.</p></div>')
 }
 return {view,mount,addWorkshop,add,forget,build}
})();
