// Editor drafts deliberately live only in this WebView, separate from saved progress.
const Coach=(()=>{
 const langs={
  java:['Java','Main.java','Java 17 · javac','public class Main {\n    public static void main(String[] args) {\n        String name = new String("Java");\n        System.out.println(name == "Java");\n    }\n}\n'],
  cpp:['C++','main.cpp','C++20 · GCC','#include <iostream>\nint main() {\n    int total = 10;\n    std::cout << totla << std::endl;\n}\n'],
  js:['JavaScript','main.js','JS · 타입 추론','var count = 3;\nif (count == "3") {\n    console.log(cout);\n}\n'],
  py:['Python','main.py','Python 3 · Pyflakes','import math\n\ndef average(values=[]):\n    total = 0\n    for value in values:\n        total += value\n    return total / len(valuse)\n'],
  ts:['TypeScript','main.ts','TS · 엄격한 타입 검사','function welcome(name: string) {\n    return "Hello " + name;\n}\nlet user: string = 42;\nconsole.log(welcome(user));\n'],
  arduino:['아두이노','sketch.ino','C++ · 기본 보드 선언','void setup() {\n    pinMode(13, OUTPUT);\n}\n\nvoid loop() {\n    digitalWrite(13, HGIH);\n    delay(1000);\n}\n'],
  piCpp:['라즈베리파이 C++','main.cpp','C++ · CodeStep GPIO','#include "codestep.h"\n\nint main() {\n    pinMode(17, OUTPUT);\n    digitalWrite(17);\n}\n'],
  pi:['라즈베리파이 Python','main.py','Python 3 · GPIO 코드','from gpiozero import LED\n\nlamp = LED(17)\nwhile True:\n    led.toggle()\n']
 };
 let mode=null,serial=0,waiting=null;
 const memory={};
 const draft=()=>memory[mode]??={text:'',result:null};
 function picker(){
  return '<div class="coach-pick"><h1>코드 피드백</h1><p>어떤 언어의 코드를 검토할까요?</p><div class="coach-grid">'+Object.entries(langs).map(([k,[name,,detail]])=>`<button data-review="${k}" onclick="Coach.pick('${k}')">${icon(k,44)}<strong>${name}</strong><small>${detail}</small></button>`).join('')+'</div><div class="coach-privacy">내 PC에서만 정적 분석해요. 붙여 넣은 코드는 실행하거나 외부로 보내지 않아요.</div></div>'
 }
 function view(){
  if(!mode)return picker();
  const [name,file,engine]=langs[mode],d=draft();
  return `<div class="coach"><button class="link" onclick="Coach.pick(null)">‹　언어 선택</button><div class="spread coach-title"><h1 class="row">${icon(mode,35)}${name} 코드 피드백</h1><small>${engine}</small></div>
  <div class="coach-cols"><section><div class="spread"><b>${file}</b><div class="row"><button class="link" onclick="Coach.example()">예제 보기</button><button class="link" onclick="Coach.perf()">효율 예제</button><button class="link" onclick="Coach.clear()">비우기</button></div></div>
  <div class="coach-editor"><pre aria-hidden="true" id="coach-numbers"></pre><textarea id="coach-source" aria-label="피드백 받을 코드" placeholder="여기에 코드를 붙여 넣으세요." spellcheck="false" autocorrect="off" autocomplete="off" wrap="off" maxlength="64000" oninput="Coach.changed()" onscroll="Coach.scroll()" onkeydown="Coach.key(event)">${safe(d.text)}</textarea></div>
  <div class="spread"><small id="coach-count"></small><button id="coach-check" class="btn" onclick="Coach.check()">피드백 받기</button></div></section>
  <section class="coach-results"><div class="spread"><h2>검토 결과</h2><span class="tag" id="coach-summary"></span></div><div id="coach-output" aria-live="polite"></div></section></div>
  <p class="coach-privacy">입력한 코드는 창을 닫으면 사라져요. 한 파일의 문법과 코드 패턴을 검사하며 실행 결과와 전체 프로젝트의 동작은 판단하지 않아요. ${mode==='arduino'?'Arduino 기본 함수와 Servo, DHT 일부만 지원해요. 자동 함수 원형 생성과 보드별 빌드는 지원하지 않아요.':mode==='piCpp'?'CodeStep 가상 GPIO 헤더를 지원해요.':mode==='pi'?'장치 연결과 GPIO 배선은 검사하지 않아요.':mode==='ts'||mode==='js'?'외부 패키지와 다른 파일의 타입은 제공되지 않아요.':''}</p></div>`
 }
 function pick(k){mode=k;nav('feedback')}
 function mount(){
  if(!mode||page!=='feedback')return;
  const el=$('#coach-source');if(!el)return;
  el.value=draft().text;
  paint();el.focus({preventScroll:true})
 }
 function changeTo(v){
  const el=$('#coach-source');el.value=v;changed();el.focus()
 }
 function example(){
  if(draft().text.trim())popup('현재 코드를 예제로 바꿀까요?','<p>작성한 코드를 지우고 검사해 볼 예제를 불러와요.</p>'+btn('예제 불러오기','modal.close();Coach.loadExample()','full')+btn('취소','modal.close()','outline full'));
  else loadExample()
 }
 function loadExample(){changeTo(langs[mode][3])}
 function clear(){if(!draft().text)return;popup('입력한 코드를 지울까요?','<p>선택한 언어의 코드와 분석 결과를 비워요.</p>'+btn('비우기','modal.close();Coach.erase()','full')+btn('취소','modal.close()','outline full'))}
 function erase(){Review36.forget(mode);changeTo('')}
 function perf(){
  if(!draft().text)return loadPerf();
  popup('효율 예제를 불러올까요?','<p>현재 입력을 예제 코드로 교체하고 검사합니다.</p>'+btn('불러오기','modal.close();Coach.loadPerf()','full')+btn('취소','modal.close()','outline full'))
 }
 function loadPerf(){
  const samples={
   py:'values = range(1000)\nprint(sum([x*x for x in values]))',
   cpp:'#include <iostream>\nint main() {\n    for (int x = 0; x < 100; ++x) {\n        std::cout << x << std::endl;\n    }\n}',
   java:'public class Main {\n    public static void main(String[] args) {\n        String msg = "";\n        for (int i = 0; i < 100; i++) {\n            msg += "a";\n        }\n        System.out.println(msg);\n    }\n}',
   js:'const allowed = [1, 3, 5];\nconst ids = [1, 2, 3, 4];\nlet hits = 0;\nfor (const id of ids) {\n    if (allowed.includes(id)) hits++;\n}\nconsole.log(hits);',
   arduino:'void setup() { pinMode(13, OUTPUT); }\nvoid loop() {\n    digitalWrite(13, HIGH);\n    delay(1000);\n    digitalWrite(13, LOW);\n    delay(1000);\n}',
   pi:'from gpiozero import LED\nlamp = LED(17)\nwhile True:\n    lamp.toggle()',
   piCpp:'#include "codestep.h"\nint main() {\n    pinMode(17, OUTPUT);\n    digitalWrite(17, 1);\n}'
  };
  changeTo(samples[mode]||samples.js);check()
 }
 function scroll(){const el=$('#coach-source');$('#coach-numbers').scrollTop=el.scrollTop}
 function changed(){const d=draft();d.text=$('#coach-source').value;d.result=null;paint()}
 function key(e){
  if(e.key==='Tab'&&!e.shiftKey){e.preventDefault();const el=e.target;el.setRangeText('    ',el.selectionStart,el.selectionEnd,'end');changed()}
  if(e.key==='Enter'&&(e.ctrlKey||e.metaKey)){e.preventDefault();check()}
 }
 function jump(line){
  const el=$('#coach-source'),lines=el.value.split('\n'),n=Math.max(0,Math.min(lines.length-1,line-1));
  const start=lines.slice(0,n).reduce((s,l)=>s+l.length+1,0);el.focus();el.setSelectionRange(start,start+lines[n].length);el.scrollTop=Math.max(0,n*24-el.clientHeight/3);scroll()
 }
 function paint(){
  const d=draft(),out=$('#coach-output'),n=d.text.split('\n').length,run=$('#coach-check');
  if(!out)return;
  $('#coach-count').textContent=n+'줄 · '+d.text.length.toLocaleString()+'자';
  const gutter=$('#coach-numbers');if(+gutter.dataset.lines!==n){gutter.dataset.lines=n;gutter.textContent=Array.from({length:n},(_,i)=>i+1).join('\n')}
  scroll();run.disabled=!!waiting||!d.text.trim();run.textContent=waiting?'검토 중…':'피드백 받기';
  $('#coach-summary').textContent='';
  if(waiting?.mode===mode){out.innerHTML='<p>이 PC에서 코드 구조를 확인하고 있어요.</p>';return}
  if(!d.result){out.innerHTML='<div class="coach-empty">'+icon('code',44)+'<h3>코드를 입력하고 검사해 보세요.</h3><p>오류가 없어도 개선할 부분을 찾으면 이유와 코드 예시를 보여드려요. 항목을 클릭하면 해당 줄로 이동해요.</p><small>Ctrl + Enter로 검사</small></div>';return}
  if(d.result.error){out.textContent=d.result.error;Review36.coach(mode,$('#coach-source'),d.text,d.result);return}
  const rows=d.result.rows,types={error:'오류',warn:'주의',tip:'개선 제안'},rank={error:0,warn:1,tip:2};
  $('#coach-summary').textContent=rows.length>=25?'최대 25건 표시':rows.length+'건';
  out.innerHTML=rows.length?rows.slice().sort((a,b)=>rank[a.level]-rank[b.level]||a.line-b.line).map(r=>`<button class="coach-finding ${r.level}" onclick="Coach.jump(${Number(r.line)})"><small>${types[r.level]}　·　${Number(r.line)}줄 ↗</small><strong>${safe(r.title)}</strong><span>${safe(r.tip)}</span>${r.example?'<span class="coach-label">개선 예시</span><code class="coach-example">'+safe(r.example)+'</code>':''}${r.raw?'<code>'+safe(r.raw)+'</code>':''}</button>`).join(''):'<div class="coach-empty"><h3>검사 범위에서 발견된 문제가 없어요.</h3><p>빈 입력과 경계값을 넣어 의도한 결과가 나오는지도 확인해 보세요.</p></div>';
  Review36.coach(mode,$('#coach-source'),d.text,d.result);
  out.scrollTop=0
 }
 function check(){
  if(waiting||!mode||!draft().text.trim())return;
  if(!native){draft().result={error:'문법 진단은 설치된 CodeStep에서 이용할 수 있어요.'};paint();return}
  const d=draft();waiting={mode,id:++serial,text:d.text};paint();
  sendNative('feedback',{lang:mode,id:serial,source:d.text})
 }
 window.feedbackReply=([id,data])=>{
  if(!waiting||waiting.id!==id)return;
  const job=waiting;waiting=null;
  if(memory[job.mode].text===job.text)memory[job.mode].result=data;
  if(page==='feedback'&&mode)paint()
 };
 return {pick,view,mount,changed,check,jump,key,scroll,example,loadExample,perf,loadPerf,clear,erase}
})();
