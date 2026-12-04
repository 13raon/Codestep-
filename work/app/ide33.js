// Replay the recorded execution, so moving backward never runs the program twice.
const IDE33=(()=>{
 const model=()=>C().studio33??={};
 const slot=()=>model()[C().unit]??={files:[],current:-1};
 const draft=()=>slot().current<0?(C().pads??={})[C().unit]??={code:'',input:''}:slot().files[slot().current];
 function tabs(){
  const t=slot();
  return '<div class="idebar33"><div class="kit-tabs">'+['기본 코드',...t.files.map(x=>x.name)].map((x,n)=>'<button aria-pressed="'+(n-1===t.current)+'" onclick="IDE33.select('+(n-1)+')">'+safe(x)+'</button>').join('')+'<button onclick="IDE33.create()">＋ 새 파일</button></div><button class="link" onclick="IDE33.copy()">사본 만들기</button></div>'
 }
 function create(copy=false){
  const t=slot();if(t.files.length>=10)return toast('유닛당 추가 파일은 최대 10개예요.');
  popup(copy?'현재 코드의 사본 만들기':'새 코드 파일','<p>각 파일은 독립된 프로그램으로 실행됩니다. 파일 이름은 앱 안에서만 쓰여요.</p><input class="catalog-query" id="file33" maxlength="36" aria-label="파일 이름" value="연습 '+(t.files.length+1)+'">'+btn('만들기','IDE33.add('+copy+')','full'));
  $('#file33').select();$('#file33').onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing)add(copy)}
 }
 function add(copy){
  const t=slot(),name=$('#file33').value.trim();if(!name||name==='기본 코드'||t.files.some(f=>f.name===name))return toast('다른 파일 이름을 입력하세요.');
  const old=draft();t.files.push({name,code:copy?old.code:'',input:copy?old.input:''});modal.close();select(t.files.length-1)
 }
 function select(i){slot().current=i;save();Path3.pad()}
 function mount(){
  const area=$('.pad3 .source');if(!area)return;
  const before=area.oninput,key=area.onkeydown;
  area.insertAdjacentHTML('beforebegin','<div class="edit33"><div id="gutter33" aria-hidden="true"></div></div>');
  $('.edit33').appendChild(area);area.wrap='off';
  const refresh=()=>{const n=area.value.split('\n').length;$('#gutter33').textContent=Array.from({length:n},(_,i)=>i+1).join('\n');$('#gutter33').scrollTop=area.scrollTop};
  area.oninput=()=>{before();refresh()};area.onscroll=()=>{$('#gutter33').scrollTop=area.scrollTop};refresh();
  area.onkeydown=e=>{
   if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='s'){e.preventDefault();area.oninput();toast('저장했어요.');return}
   if((e.ctrlKey||e.metaKey)&&e.key==='Enter'){e.preventDefault();Path3.run();return}
   if(e.key==='Enter'&&!e.isComposing&&!e.shiftKey){
    const line=area.value.slice(0,area.selectionStart).split('\n').pop(),indent=line.match(/^\s*/)[0]+(/[:{]\s*$/.test(line)?'    ':'');
    e.preventDefault();area.setRangeText('\n'+indent,area.selectionStart,area.selectionEnd,'end');area.oninput();return
   }
   key(e)
  };
  $('.idebar33 [aria-pressed=true]')?.scrollIntoView({block:'nearest',inline:'nearest'});
  $('#pad-result').insertAdjacentHTML('afterend','<div class="spread"><small>Ctrl + Enter 실행 · Ctrl + S 저장</small><button class="link" onclick="IDE33.inspect()">코드 검사</button></div><div id="checks33"></div>');
  Review36.attach(area,$('#checks33'),lang());
  if(lang()==='java')$('.edit33').insertAdjacentHTML('beforebegin','<p class="jhint33">Java 17　·　Main.java　·　패키지 선언 없이 Main 클래스에 main 메서드를 작성하세요.</p>')
 }
 let job;
 const prior=window.feedbackReply;
 window.feedbackReply=payload=>{
  if(payload[0]!==-33)return prior(payload);
  const prev=job;job=null;if(!prev||!prev.area.isConnected)return;
  const box=$('#checks33'),data=payload[1];
  if(prev.text!==prev.area.value){box.textContent='코드가 바뀌었어요. 다시 검사하세요.';return}
  box.innerHTML=data.error?safe(data.error):(data.rows||[]).map(r=>'<button class="find33" onclick="IDE33.jump('+Number(r.line)+')"><b>'+Number(r.line)+'줄 · '+safe(r.title)+'</b><br>'+safe(r.tip)+(r.raw?'<pre>'+safe(r.raw)+'</pre>':'')+'</button>').join('')||'검사 범위에서 발견된 문제가 없어요.';
  Review36.refresh()
 };
 function inspect(){
  if(!native)return toast('설치한 앱에서 검사할 수 있어요.');
  const area=$('.pad3 .source');if(job||!area.value.trim())return toast(job?'코드를 검사 중이에요.':'먼저 코드를 입력하세요.');
  job={area,text:area.value};$('#checks33').textContent='코드 검사 중…';sendNative('feedback',{id:-33,lang:lang()==='start'?'py':lang(),source:area.value})
 }
 function jump(n){
  const el=$('.pad3 .source'),lines=el.value.split('\n'),j=Math.max(0,Math.min(n-1,lines.length-1)),a=lines.slice(0,j).join('\n').length+(j?1:0);
  el.focus();el.setSelectionRange(a,a+lines[j].length);el.scrollTop=Math.max(0,(j-2)*23)
 }
 let frames=[],cursor=0,mem,timer,token;
 function attach(values,inLab,raw){
  stop();frames=values;cursor=0;
  const store=inLab?C().trial31[C().unit]:draft();
  mem=store.debug??={marks:[],watch:[]};
  mem.marks=mem.marks.filter(n=>n<=raw.split('\n').length);
  const rows=document.querySelectorAll('.lines31 div');
  rows.forEach((row,i)=>{
   const num=row.querySelector('small');num.outerHTML='<button class="bp33" aria-label="'+(i+1)+'줄 중단점" aria-pressed="'+mem.marks.includes(i+1)+'">'+(i+1)+'</button>';
   row.querySelector('button').onclick=e=>{e.stopPropagation();toggle(i+1,e.currentTarget)}
  });
  $('.lines31').insertAdjacentHTML('beforebegin','<div class="kit-tabs db33"><button id="play33" onclick="IDE33.play()">▶ 재생</button><button onclick="IDE33.resume()">다음 중단점</button><button onclick="IDE33.clear()">중단점 지우기</button></div><small id="marks33"></small>');
  $('#vars31').insertAdjacentHTML('beforebegin','<p id="scope33"></p><form id="watch33"><select aria-label="관찰할 변수">'+[...new Set(values.flatMap(f=>Object.keys(f.vars||{})))].sort().map(k=>'<option>'+safe(k)+'</option>').join('')+'</select><button>변수 고정</button></form><div id="pins33"></div>');
  $('#watch33').onsubmit=e=>{e.preventDefault();const k=$('#watch33 select').value;if(k&&!mem.watch.includes(k)){mem.watch.push(k);save();sync(cursor)}};
  $('#time31').oninput=e=>{stop();Studio31.seek(+e.target.value)};
  $('#next31').onclick=()=>{stop();Studio31.seek(cursor+1)};$('#prev31').onclick=()=>{stop();Studio31.seek(cursor-1)};
  token=$('#play33');marks()
 }
 function marks(){$('#marks33').textContent=mem.marks.length?'중단점　'+[...mem.marks].sort((a,b)=>a-b).join(', ')+'줄':'줄 번호를 누르면 중단점이 생겨요. 코드를 누르면 해당 실행 기록으로 이동해요.'}
 function toggle(n,b){if(mem.marks.includes(n))mem.marks=mem.marks.filter(x=>x!==n);else{if(!frames.some(f=>f.line===n))return toast('이 줄에는 실행 기록이 없어요.');mem.marks.push(n)}b.setAttribute('aria-pressed',mem.marks.includes(n));save();marks()}
 function clear(){mem.marks=[];document.querySelectorAll('.bp33').forEach(b=>b.setAttribute('aria-pressed','false'));save();marks()}
 function stop(){clearInterval(timer);timer=null;if(token)token.textContent='▶ 재생'}
 function resume(){stop();const j=frames.findIndex((f,n)=>n>cursor&&mem.marks.includes(f.line));if(j<0)return toast('이후 기록에 중단점이 없어요.');Studio31.seek(j)}
 function play(){
  if(timer)return stop();if(cursor===frames.length-1)Studio31.seek(0);
  const marker=token;token.textContent='Ⅱ 일시 정지';timer=setInterval(()=>{
   if(!marker?.isConnected||cursor>=frames.length-1)return stop();
   Studio31.seek(cursor+1);if(mem.marks.includes(frames[cursor].line)||cursor===frames.length-1)stop()
  },550)
 }
 function sync(i){
  cursor=i;const f=frames[i];if(!f||!$('#scope33'))return;
  $('#scope33').textContent='실행 위치　'+(f.func||'메인')+'　·　'+f.line+'줄';
  $('#pins33').innerHTML=mem.watch.map((k,j)=>'<button title="고정 해제" onclick="IDE33.unpin('+j+')">'+safe(k)+' = '+safe(Object.hasOwn(f.vars||{},k)?f.vars[k]:'범위 밖')+'　×</button>').join('')
 }
 function unpin(i){mem.watch.splice(i,1);save();sync(cursor)}
 return {tabs,select,create,copy:()=>create(true),add,draft,mount,inspect,jump,attach,sync,play,stop,clear,resume,unpin}
})();
