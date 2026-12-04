// This window holds search state separately from progress and account operations.
const Search471=(()=>{
 const topics=['아두이노 네오픽셀','파이썬 게임','아두이노 서보 모터','라즈베리파이 카메라','디스코드 음악 봇','자바 알고리즘'];
 const languages=['Python','JavaScript','TypeScript','C++','Java','C','C#','Go','Rust','Kotlin','Swift','HTML','Shell','Jupyter Notebook'];
 const valid=name=>/^[A-Za-z0-9-]{1,39}\/(?!\.{1,2}$)[A-Za-z0-9_.-]{1,100}$/.test(name);
 const byName=new Map(Catalog471.map(x=>[x.name.toLowerCase(),x]));
 const featured=['TheAlgorithms/Python','gabrielecirulli/2048','arduino/arduino-examples','raspberrypi/picamera2','socketio/chat-example','spring-projects/spring-petclinic','OneLoneCoder/olcPixelGameEngine','pytorch/examples'].map(n=>byName.get(n.toLowerCase()));
 const catalog=[...featured,...Catalog471.filter(x=>!featured.includes(x))];
 let retryPage=1,serial=0,pending=null,query=null,items=[],notice='',more=false,local=true,limit=8;
 let draft='',filter='auto',order='best';
 const links=new Map(),cache=new Map();
 let nextTerms=[],related=[],cached=false;
 // Match component names independently of platform and generic request words.
 const tokenize=s=>s.normalize('NFKC').toLowerCase().match(/[a-z0-9+#]+|[가-힣]+/g)||[];
 const index=catalog.map(x=>{
  const name=tokenize(x.name);
  const words=tokenize([x.tags,x.description,x.language,Ko471.parse(x.tags).english].join(' '));
  return {x,name,words:new Set([...name,...words])}
 });
 const optional=new Set('app example examples tutorial code project library module control sensor driver sample demo'.split(' '));
 function core(text){
  const parts=text.split(/\s+/),short=parts.filter(w=>!optional.has(w.toLowerCase()));
  return short.length?short.join(' '):text
 }
 function view(){
  return `<div id="search471">
   <div class="heading472"><h1>GitHub 검색</h1><button id="guideLink472">오픈소스 가이드 →</button></div><p>만들고 싶은 걸 한글로 검색해 보세요. 카드를 누르면 브라우저에서 저장소가 열려요.</p>
   <form id="form471">
    <div class="bar471"><input id="query471" type="search" maxlength="120" placeholder="예를 들어, 파이썬으로 만든 날씨 앱" aria-label="저장소 검색어" autocomplete="off" required>
    <button type="submit">검색</button></div>
    <div class="options471"><label>언어 <select id="lang471"><option value="auto">검색어에서 감지</option><option value="">모든 언어</option>${languages.map(l=>'<option>'+l+'</option>').join('')}</select></label>
    <label>정렬 <select id="order471"><option value="best">관련도순</option><option value="stars">별 많은 순</option><option value="updated">최근 업데이트순</option></select></label>
    <button type="reset">초기화</button></div>
   </form>
   <div class="topics471">${topics.map(t=>'<button>'+t+'</button>').join('')}</div>
   <small>로그인 없이 검색할 수 있어요. 검색하면 원문과 변환한 키워드가 GitHub에 전송돼요.</small>
   <div id="results471"></div></div>`
 }
 function mount(){
  const form=$('#form471'),input=$('#query471'),lang=$('#lang471'),sort=$('#order471');
  $('#guideLink472').onclick=()=>menuNav('gitGuide');
  input.value=draft;lang.value=filter;sort.value=order;
  input.oninput=()=>{draft=input.value;input.setCustomValidity('')};
  form.onsubmit=e=>{e.preventDefault();draft=input.value;start()};
  lang.onchange=sort.onchange=()=>{filter=lang.value;order=sort.value;if(draft.trim())start(!!query?.readme)};
  form.onreset=e=>{
   e.preventDefault();if(pending)return;
   input.setCustomValidity('');input.value=draft='';lang.value=filter='auto';sort.value=order='best';
   query=null;items=[];related=[];cached=false;notice='';local=true;limit=8;more=false;paint();input.focus()
  };
  for(const b of document.querySelectorAll('.topics471 button'))b.onclick=()=>{
   input.setCustomValidity('');input.value=draft=b.textContent;lang.value=filter='auto';start()
  };
  paint();input.focus()
 }
 function start(readme=false){
  if(pending)return;
  const raw=draft.trim().replace(/\s+/g,' ');
  if(!/[\p{L}\p{N}]/u.test(raw)){
   const input=$('#query471');input.setCustomValidity('찾을 주제나 부품 이름을 입력하세요.');input.reportValidity();return
  }
  const {english,language}=Ko471.parse(raw);
  const expanded=readme?core(english):english;
  const terms=[...new Set([expanded,raw].filter(s=>s&&s.length<=180))];
  if(terms.length===2&&terms[0].toLowerCase()===terms[1].toLowerCase())terms.pop();
  query={terms,language:filter==='auto'?language:filter,sort:order,readme,page:1};
  nextTerms=terms;items=[];more=false;local=false;limit=8;related=fallback();request(1)
 }
 function request(page,refresh=false){
  if(pending)return;
  const params={...query,page,terms:page===1?query.terms:nextTerms};
  const key=JSON.stringify(params),previous=cache.get(key);
  const id=--serial;pending={id,page,key};notice='';cached=false;
  if(!refresh&&previous&&Date.now()-previous.time<120000){
   cached=true;return reply(id,previous.result)
  }
  paint();
  if(!native)return reply(id,{status:'error',message:'앱에서 실시간 검색을 이용할 수 있어요.'});
  try{sendNative('github44',{...params,id,op:'search'})}
  catch{reply(id,{status:'error',message:'검색을 시작할 수 없어요.'})}
 }
 function fallback(){
  const words=tokenize(core(query.terms[0]));
  const specific=words.filter(w=>!['arduino','raspberry','pi','esp32'].includes(w));
  const keys=specific.length?specific:words;
  if(!keys.length)return [];
  const matches=[];
  for(const row of index){
   const {x,name,words:tokens}=row;
   if(query.language&&x.language!==query.language)continue;
   const hit=w=>tokens.has(w)||(w.length>=4&&name.some(n=>n.includes(w)));
   // Keep a precise device match even if descriptive words aren't in the local tags.
   const model=keys.find(w=>/^(?:neopixel|fastled|[a-z]{2,}\d{2,}[a-z0-9]*)$/.test(w));
   if(!keys.every(hit)&&!(model&&hit(model)))continue;
   const score=words.filter(hit).length*3+keys.filter(w=>name.includes(w)).length*2;
   matches.push({x,score})
  }
  return matches.sort((a,b)=>b.score-a.score).map(r=>r.x)
 }
 function reply(id,r){
  if(links.has(id)){
   const url=links.get(id);links.delete(id);
   if(r.status!=='ok')toast((r.message||'브라우저를 열 수 없어요.')+' '+url);
   return
  }
  if(id!==pending?.id)return;
  const {page,key}=pending;pending=null;retryPage=r.status==='ok'?1:page;
  if(!cached&&r.status==='ok'&&!r.partial&&r.items.length){
   if(cache.size>=24)cache.delete(cache.keys().next().value);
   cache.set(key,{time:Date.now(),result:r})
  }
  if(r.status==='ok'){
   query.page=page;more=!!r.more&&page<10;nextTerms=r.nextTerms||query.terms;
   const seen=new Set(items.map(x=>x.name.toLowerCase()));
   for(const x of r.items)if(valid(x.name)&&!seen.has(x.name.toLowerCase())){
    items.push(x);seen.add(x.name.toLowerCase())
   }
   if(query.sort==='stars')items.sort((a,b)=>b.stars-a.stars);
   if(query.sort==='updated')items.sort((a,b)=>b.updated.localeCompare(a.updated));
   if(r.partial)notice='GitHub에서 결과 일부만 받았어요.'
  }else notice=r.message||'GitHub 검색을 완료하지 못했어요.';
  if(!items.length&&!more){
   local=true;items=related;
   if(!notice)notice='GitHub에서 일치하는 저장소를 찾지 못했어요.'
  }
  paint()
 }
 function card(x){
  const known=byName.get(x.name.toLowerCase());
  const meta=[x.language,Number.isFinite(x.stars)?'★ '+x.stars.toLocaleString('ko-KR'):'',x.license,x.updated].filter(Boolean);
  const [owner,repo]=x.name.split('/');
  return `<a href="https://github.com/${x.name}" target="_blank" rel="noopener noreferrer">
    <div><span>${owner} / </span><strong>${repo}</strong><b aria-hidden="true">↗</b></div>
    <p>${safe(known?.description||x.description||'GitHub에서 README와 예제 코드를 확인해 보세요.')}</p>
    <small>${meta.map(safe).join('　·　')}</small></a>`
 }
 function paint(){
  const root=$('#results471');if(!root)return;
  for(const el of document.querySelectorAll('#form471 button,#form471 select,.topics471 button'))el.disabled=!!pending;
  $('#query471').readOnly=!!pending;
  const list=query?items:catalog,shown=local?list.slice(0,limit):list;
  const seen=new Set(list.map(x=>x.name.toLowerCase()));
  const extra=!local&&query&&!pending?related.filter(x=>!seen.has(x.name.toLowerCase())).slice(0,12):[];
  const title=!query?'추천 저장소':local?'앱에 담긴 관련 저장소':'GitHub 검색 결과';
  const detail=query?[...query.terms,query.language].filter(Boolean).map(safe).join(' · '):'';
  root.innerHTML=`<div role="status"><h2>${title} <span>${list.length}개</span></h2>
   ${detail?'<small>'+detail+'</small>':''}
   ${query&&!pending?`<div class="expand475">
    <button id="wide475">${query.readme?'기본 검색으로 돌아가기':'README까지 넓게 검색'}</button>
    ${cached?'<button id="refresh475">최근 결과 · 새로고침</button>':''}
    ${extra.length?'<button id="jump475">앱 추천 '+extra.length+'개 보기 ↓</button>':''}
   </div>`:''}
   ${query?.readme?'<small>저장소 이름과 설명, 주제 태그, README에서 핵심 키워드를 찾습니다.</small>':''}
   ${pending?'<p>GitHub에서 저장소를 찾고 있어요…</p>':''}
   ${notice?'<p class="notice471">'+safe(notice)+' <button id="retry471">다시 검색</button></p>':''}
   ${!pending&&!list.length?'<p>주제를 짧게 입력하거나 언어를 ‘모든 언어’로 바꿔 보세요.</p>':''}</div>
   <div class="cards471">${shown.map(card).join('')}</div>
   ${!pending&&(local?limit<list.length:more)?'<button id="more471">결과 더 보기</button>':''}
   ${extra.length?`<section id="extra475" tabindex="-1"><h2>앱에 담긴 관련 저장소 <span>${extra.length}개</span></h2><small>현재 GitHub 결과와 겹치지 않는 추천 예제예요.</small><div class="cards471">${extra.map(card).join('')}</div></section>`:''}`;
  if($('#jump475'))$('#jump475').onclick=()=>{$('#extra475').focus();$('#extra475').scrollIntoView({block:'start'})};
  if($('#wide475'))$('#wide475').onclick=()=>start(!query.readme);
  if($('#refresh475'))$('#refresh475').onclick=()=>{items=[];more=false;local=false;request(1,true)};
  if($('#more471'))$('#more471').onclick=()=>{if(local){limit+=8;paint()}else request(query.page+1)};
  if($('#retry471'))$('#retry471').onclick=()=>{if(retryPage===1){items=[];more=false;local=false}request(retryPage,true)};
  root.onclick=e=>{
   const a=e.target.closest('a');if(!a||!native)return;
   e.preventDefault();
   const id=--serial;links.set(id,a.href);
   try{sendNative('github44',{id,op:'open',url:a.href})}
   catch{reply(id,{status:'error'})}
  }
 }
 function example(){
  if(pending)return toast('검색이 끝나면 예제를 열 수 있어요.');
  menuNav('gitSearch');
  $('#form471').reset();
  $('#query471').value=draft='2048';
  $('#lang471').value=filter='JavaScript'
 }
 return {view,mount,reply,example}
})();
