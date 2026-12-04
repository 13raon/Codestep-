const Dashboard492=(()=>{
 let hits=[],limit=0;
 const favorites=()=>S.favorites492||[];
 function star(k,name){
  const on=favorites().includes(k);
  return `<button class="star492" aria-label="${safe(name)} 즐겨찾기" title="즐겨찾기 ${on?'해제':'추가'}" aria-pressed="${on}" data-star="${k}" onclick="Dashboard492.toggle('${k}')">${on?'★':'☆'}</button>`
 }
 function toggle(k){
  const on=favorites().includes(k);
  S.favorites492=on?favorites().filter(x=>x!==k):[...favorites(),k];
  save();
  if(page==='home')$('#favorites492').innerHTML=favoriteCards();
  else{
   const b=$('[data-star="'+k+'"]');
   b.setAttribute('aria-pressed',String(!on));b.title='즐겨찾기 '+(on?'추가':'해제');b.textContent=on?'☆':'★'
  }
  toast(on?'즐겨찾기에서 뺐어요.':'홈 즐겨찾기에 추가했어요.')
 }
 function favoriteCards(){
  return favorites().length?'<div class="courses491">'+favorites().map(Navigation491.course).join('')+'</div>':'<button class="empty492" onclick="nav(\'catalog\')">☆　학습에서 과목 옆 별을 누르면 여기에 모아 볼 수 있어요.　›</button>'
 }
 function search(){
  return `<div class="find492"><input type="search" id="query492" autocomplete="off" aria-label="통합 검색" placeholder="과목, 레슨, 실전 과제, 메뉴 검색" oninput="Dashboard492.find(this.value)" onkeydown="Dashboard492.key(event)"><div id="hits492"></div></div>`
 }
 function find(q){
  q=q.trim().slice(0,100);
  if(!q){hits=[];$('#hits492').innerHTML='';return}
  hits=Search492.find(q);
  limit=0;more()
 }
 function more(){
  const out=$('#hits492');
  if(!limit)out.innerHTML='<div class="count492" role="status">'+(hits.length?'검색 결과 '+hits.length+'개':'일치하는 결과가 없어요. 짧은 키워드로 검색해 보세요.')+'</div>';
  $('#more492')?.remove();
  const start=limit;limit=Math.min(hits.length,start+12);
  out.insertAdjacentHTML('beforeend',hits.slice(start,limit).map((r,i)=>`<button class="hit492" onclick="Dashboard492.pick(${start+i})"><span><strong>${safe(r.title)}</strong><small>${safe(r.sub)}</small></span>›</button>`).join('')+(limit<hits.length?'<button id="more492" class="link" onclick="Dashboard492.more()">더 보기　↓</button>':''))
 }
 function key(e){
  if(e.isComposing)return;
  if(e.key==='Escape'){e.target.value='';find('')}
  if(e.key==='Enter'&&hits.length){e.preventDefault();pick(0)}
 }
 function pick(i){
  const r=hits[i];if(!r)return;
  if(r.kind==='course')return Navigation491.open(r.id);
  if(r.kind==='final')return Final492.open(r.id);
  if(r.kind==='clinic')return Clinic493.open(r.id,r.index);
  if(r.kind==='mission')return Build492.open(r.id,r.index);
  if(r.id==='iotLab')return Iot51.openLab();
  if(r.id==='robotLab')return Robot50.openLab();
  if(r.kind==='menu')return r.id==='settings'?settings():menuNav(r.id);
  openLesson(r.id,r.advanced,r.index)
 }
 function openLesson(k,adv,index){
  if(k==='iot'||k==='robot'||k==='esp'||k==='electronics'){
   nav(k);return (k==='iot'?Iot51:k==='robot'?Robot50:k==='esp'?Esp49:Electronics48).read(index)
  }
  if((isPi(k)||k==='github')&&!(piWindow&&piKey===k))return openSearchWindow492(k,adv,index);
  if(!piWindow)S.lang=k;
  if(adv&&!unlocked()){save();nav('learn');return lockedInfo()}
  P().track=adv?'advanced':'basic';
  const u=Math.floor(index/5);
  C();save();nav('learn');
  if(Check32.guard(u))return;
  C().unit=u;save();render();openStep(index%5)
 }
 function view(){
  const today=S.days[date()]?.xp||0,c=C(),n=current(),u=c.unit;
  const task=c.pending?'진행 중인 학습':n%5===0&&n>u*5?'유닛 코딩 과제':lessons()[n]?.title||unit();
  const history=Array.from({length:7},(_,i)=>{const d=date(i-6),xp=S.days[d]?.xp||0;return `<span title="${d} · ${xp} XP"><b class="${xp?'filled492':''}">${xp?'✓':'·'}</b>${['일','월','화','수','목','금','토'][(new Date().getDay()+i+1)%7]}</span>`}).join('');
  return `<div class="hub491 dashboard492"><div class="line492"><h1>홈</h1><strong>${S.xp} XP　·　${streak()}일 연속</strong></div>
  ${search()}
  <div class="dashgrid492"><section class="lead492"><small>${safe(label())}　·　${advanced()?'심화':'기본'} 유닛 ${unitNumber(u)}</small><h2>${safe(task)}</h2><div><button onclick="${c.pending?'resume()':"nav('learn')"}">이어서 학습하기　→</button><button onclick="nav('catalog')">과목 선택</button></div></section>
  <section class="goal492"><div class="line492"><strong>오늘의 목표</strong><span>${today} / ${S.goal} XP</span></div>${bar(today,S.goal,'var(--pine)')}<div class="days492">${history}</div></section></div>
  ${Build492.summary()}${Clinic493.summary()}
  <div class="line492"><h2>즐겨찾기</h2><button class="link" onclick="nav('catalog')">전체 과목　›</button></div><div id="favorites492">${favoriteCards()}</div>
  <div class="quick492"><button onclick="nav('week')">주간 계획　›</button><button onclick="nav('review')">오답 복습　›</button><button onclick="nav('training')">맞춤 추천　›</button></div></div>`
 }
 return {view,star,toggle,search,find,more,pick,key,openLesson}
})();
