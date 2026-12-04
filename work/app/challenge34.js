// Supplemental checks never alter required lesson IDs, gates or XP.
const Challenge34=(()=>{
 const bank=()=>TRANSFER34[lang()][+advanced()];
 const marks=()=>C().transfer34??={};
 const stat=()=>bank().map((_,j)=>marks()[j]?.solo?2:marks()[j]?.passed?1:0);
 const progress=()=>stat().filter(x=>x===2).length+' / '+bank().length;
 let origin=null,active=0;
 function open(i=null,review=false){
  origin=Number.isInteger(i)?{i,review}:null;
  const next=stat().indexOf(0),again=stat().indexOf(1);
  select(next>=0?next:again>=0?again:0)
 }
 function back(){if(origin)Lesson33.open(origin.i,origin.review);else nav('learn')}
 function select(n){
  active=n;const items=bank(),t=items[n],m=marks()[n]??={tries:0},s=stat();
  root.innerHTML=`<div class="read33 trial34">
   <div class="spread"><button class="link" onclick="Challenge34.back()">‹　${origin?'레슨으로':'학습으로'}</button><small>${safe(label())}　/　${advanced()?'심화':'기본'}</small></div>
   <div class="title33"><small>응용 도전　·　첫 시도에 혼자 해결 ${progress()}</small><h1>새로운 상황에 적용하기</h1>
   <p>보기 없이 먼저 답을 적어 보세요. 첫 시도와 연습 후 성공을 따로 기록해요. 진도와 XP에는 영향을 주지 않아요.</p></div>
   <nav aria-label="응용 도전 문제" class="steps34">${items.map((v,j)=>`<button aria-current="${j===n?'step':'false'}" title="${safe(v.title)}" onclick="Challenge34.select(${j})"><b>${j+1}</b> ${s[j]===2?'혼자 해결':s[j]===1?'연습 완료':marks()[j]?.tries?'다시 도전':'미도전'}</button>`).join('')}</nav>
   <article class="example33"><small>문제 ${n+1} / ${items.length}</small><h2>${safe(t.title)}</h2><p>${safe(t.prompt)}</p>
   ${t.code?'<pre>'+safe(t.code)+'</pre>':''}
   <form id="try34" class="answer34"><input autocomplete="off" spellcheck="false" maxlength="500" aria-label="응용 문제 답" placeholder="짧은 답 입력 · 대소문자 구분"><button class="btn">채점하기</button></form>
   <div id="reply34" role="status"></div>
   <div class="assist34"><button class="link" id="help34">힌트 보기</button><button class="link" id="show34">풀이 보기</button></div>
   <div id="clue34"></div></article>
   <div class="ready33"><small>답안은 이 기기에 자동 저장돼요.</small>${n+1<items.length?btn('다음 문제　›','Challenge34.select('+(n+1)+')','outline'):btn(origin?'레슨으로 돌아가기':'학습으로 돌아가기','Challenge34.back()','outline')}</div></div>`;
  const input=$('#try34 input'),reply=$('#reply34'),hint=$('#help34'),show=$('#show34');
  input.value=m.draft||'';
  input.oninput=()=>{m.draft=input.value;delete m.last;save();reply.textContent=''};
  function render(){
   const done=m.last===true;
   reply.innerHTML=done?'<div class="result33"><b>'+(m.solo?'첫 시도 성공':'정답이에요')+'</b>'+safe(t.why)+'</div>':m.last===false?'<div class="warn33"><b>한 번 더 생각해 보세요.</b><p>입력 조건과 답의 형식을 확인하세요. 필요하면 힌트를 열 수 있어요.</p></div>':'';
   hint.hidden=done||!!m.assisted;show.hidden=done||!(m.tries>=2)||!!m.revealed;
   $('#clue34').innerHTML=done?'':m.revealed?'<div class="connect33"><b>예시 답　'+safe(t.answers[0])+'</b><p>'+safe(t.why)+'</p></div>':m.assisted?'<div class="connect33"><b>힌트</b><p>'+safe(t.hint)+'</p></div>':'';
  }
  hint.onclick=()=>{m.assisted=true;save();render()};
  show.onclick=()=>{m.assisted=true;m.revealed=true;save();render()};
  $('#try34').onsubmit=e=>{
   e.preventDefault();const v=input.value.trim().normalize('NFC');
   if(!v){reply.textContent='답을 입력해 주세요.';input.focus();return}
   if(m.last!==undefined&&m.draft===input.value)return;
   m.draft=input.value;m.last=t.answers.some(a=>a.trim().normalize('NFC')===v);
   if(m.last){if(!m.tries&&!m.assisted)m.solo=true;m.passed=true}
   m.tries++;save();render();
   $('.trial34 .title33 small').textContent='응용 도전　·　첫 시도에 혼자 해결 '+progress();
   $('.steps34 [aria-current="step"]').lastChild.textContent=' '+(m.solo?'혼자 해결':m.passed?'연습 완료':'다시 도전');
   if(!m.last)input.select();
  };
  render();scrollTo(0,0)
 }
 return {open,back,select,progress}
})();
