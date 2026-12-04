const starters={
 java:'import java.util.*;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        \n    }\n}\n',
 start:'# 아래 두 줄은 입력을 읽는 준비 코드예요. 맨 아래에 내 코드를 적어요.\n# 입력은 순서대로 data[0], data[1]에 들어와요.\n# 입력이 없으면 바로 print로 출력하세요.\nimport sys\ndata = sys.stdin.read().split()\n\n',
 pi:'# Python 3 · 입력을 읽어 결과를 출력하세요.\ndata = input().split()\n\n',
 py:'# 표준 입력을 읽고 정답을 출력하세요.\nimport sys\ndata = sys.stdin.read().split()\n\n',
 cpp:'#include <iostream>\n#include <vector>\n#include <string>\n#include <algorithm>\nusing namespace std;\n\nint main() {\n    // cin으로 입력받고 cout으로 출력하세요.\n    \n    return 0;\n}\n',
 js:"const fs = require('node:fs');\nconst data = fs.readFileSync(0, 'utf8').trim().split(/\\s+/);\n\n// console.log로 결과를 출력하세요.\n",
 ts:"const fs = require('node:fs');\nconst data: string[] = fs.readFileSync(0, 'utf8').trim().split(/\\s+/);\n\n// console.log로 결과를 출력하세요.\n"
};
function pickPractice(k){
 if(k==='pi')return openPi('tasks');
 S.lang=k;
 save();
 nav('tasks');
}
function practicePage(){
 const cards=Object.entries(names).filter(([k])=>k!=='github'&&k!=='piCpp'&&k!=='piOS'&&k!=='piServer').map(([k,name])=>{
  const keys=k==='pi'?['pi','piCpp','piOS','piServer']:[k];
  const solved=keys.reduce((n,id)=>n+Judge35.solved(id),0),total=keys.reduce((n,id)=>n+Judge35.total(id),0);
  return `<button class="practice-choice" data-lang="${k}" onclick="pickPractice('${k}')">
   ${icon(k,88)}
   <strong>${k==='pi'?'라즈베리파이':name}</strong>
   <span class="practice-count">${solved} / ${total}문제 완료</span>
   ${bar(solved,total)}
  </button>`;
 }).join('');
 return `<div class="practice-picker"><h1>코딩 실습</h1><p>어떤 언어로 실습할까요?</p>
   ${Navigation491.debug()}
   <div class="practice-grid">${cards}</div></div>`;
}
function taskListPage(){return Judge35.list()}
let running=false;
function editProblem(i){
 if(Judge35.isExtra(i))return Judge35.open(i);
 editor=i;const p=tasks()[i],t=p.tests[0];
 root.innerHTML='<div class="workbench"><div class="spread"><button class="link" id="back" onclick="nav(\'tasks\')">‹　실습 목록</button><div class="row">'+icon(lang(),30)+'<b>'+({java:'Java 17 · Main.java',start:'컴퓨터·코딩 기초 · Python 3',piServer:'서버 실습 · Python 3',piCpp:'라즈베리파이 · C++20',pi:'라즈베리파이 · Python 3',arduino:'아두이노 · UNO R3 모의 실습',cpp:'C++20',py:'Python 3',js:'JavaScript · Node.js 22',ts:'TypeScript · Node.js 22'}[lang()])+'</b></div></div><div class="bench"><section><div class="tag">'+(p.level|| (i>=(lang()==='cpp'?19:16)?'직접 작성':i>=16?'포인터':levels[Math.floor(i/2)]))+' · 문제 '+(i>=(lang()==='cpp'?19:16)?i-(lang()==='cpp'?18:15):i>=16?i-15:i+1)+'</div><h1>'+safe(p.title)+'</h1><p>'+safe(p.description)+'</p>'+ (lang()==='piServer'?serverTaskNote(p):isPi(lang())?piHelp(p):lang()==='java'?'<p class="sideNote">Main 클래스의 main 메서드에서 표준 입력을 읽고 정답만 출력하세요.</p>':p.level?boardHelp(p):p.starter?'<p class="sideNote">함수만 완성하세요. 입력과 출력은 아래 코드가 처리해요.</p><details class="harness"><summary>자동으로 붙는 코드 보기</summary><pre>'+safe(p.prefix+'\n// 여기에 작성한 함수가 들어갑니다.\n'+p.suffix)+'</pre></details>':'')+'<h3>입력</h3><p>'+safe(p.input)+'</p><h3>출력</h3><p>'+safe(p.output)+'</p><h3>예제 입력</h3><pre>'+safe(t.input)+'</pre><h3>예제 출력</h3><pre>'+safe(t.output)+'</pre></section><section><div class="spread"><h2>코드 작성</h2><small id="saved">자동 저장</small></div><textarea class="source" spellcheck="false" autocomplete="off" aria-label="코드 편집기"></textarea><div class="spread controls"><button class="link" onclick="resetDraft()">초기 코드</button><div class="row">'+btn('예제 실행','runTests(false)','outline')+btn('제출하고 채점','runTests(true)')+'</div></div><div id="result" aria-live="polite" class="sideNote">실행 시간은 테스트당 5초예요. 직접 작성하거나 신뢰하는 코드만 실행하세요.'+(lang()==='ts'?' 타입 표기를 제거한 뒤 실행하며 타입 검사는 하지 않아요.':'')+'</div></section></div></div>';
 const area=$('.source');area.value=P().drafts[i]??p.starter??(lang()==='start'&&i===0?'# 아래 줄에 print를 써 보세요.\n':starters[lang()]);area.oninput=()=>{P().drafts[i]=area.value;save();$('#saved').textContent='저장됨 ✓'};area.onkeydown=e=>{if(e.key==='Tab'){e.preventDefault();area.setRangeText('    ',area.selectionStart,area.selectionEnd,'end');area.oninput()}};Judge35.mount(i);scrollTo(0,0)
}
function resetDraft(){popup('초기 코드로 되돌릴까요?','<p>이 문제에 작성한 코드가 초기 코드로 바뀌어요.</p>'+btn('되돌리기','delete P().drafts[Judge35.idx(editor)];save();modal.close();editProblem(editor)','full')+btn('취소','modal.close()','outline full'))}
let resolveRun;
window.acceptRun=rows=>{if(resolveRun){resolveRun(rows);resolveRun=null}};
function runNative(inputs,source,engine){
 if(!native)return Promise.resolve([{status:'missing',output:'리눅스용 CodeStep 앱에서 코드를 실행해 주세요.'}]);
 return new Promise(resolve=>{resolveRun=resolve;sendNative('run',{lang:engine||(lang()==='arduino'||lang()==='piCpp'?'cpp':['pi','piServer','start'].includes(lang())?'py':lang()),inputs,source})})
}
function runTests(all){return Judge35.run(all)}
window.restoreProgress=(state,dest)=>{
 if(state)S=state;
 upgradeEsp51(S);
 for(const k of Object.keys(S.courses))if(names[k])Path3.progress(k);
 if(typeof dest==='string'&&dest.startsWith('lesson492:'))return enterSearchWindow492(dest);
 if(dest){piWindow=true;if(dest==='github'){piKey='github';page='learn'}else{piDest=dest;page='piPicker'}}
 render()
};
upgradeEsp51(S);
if(native){sendNative('load')}else render();
