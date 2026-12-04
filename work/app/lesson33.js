// A lesson is a reading screen first. The separate quiz starts on an explicit action.
const Lesson33=(()=>{
 const headings=['어떤 원리일까요?','결과를 예측하는 법','흔히 하는 실수','직접 써 보기','다른 상황에도 적용해 보기'];
 const starts={
 start:['명령은 어떻게 실행될까요?','사람은 “인사해 줘”라는 말만 듣고도 할 일을 알아차려요. 컴퓨터에는 어떤 글자를 어디에 보여 줄지 정확하게 적어 줘야 해요. Python은 print라는 명령으로 괄호 안의 값을 화면에 보여 줍니다.','print("첫째 줄")\nprint("둘째 줄")','위에서 아래로 한 줄씩 실행해요. 따옴표는 글자의 시작과 끝을 알려 주고, 화면에는 그 안의 글자만 나타나요.'],
 cpp:['프로그램이 시작하는 곳','C++ 코드는 먼저 컴파일러가 실행 가능한 형태로 바꿔요. 실행하면 main 함수에서 시작합니다. 중괄호 안에는 실행할 문장을 쓰고 각 문장의 끝은 세미콜론으로 표시해요.','#include <iostream>\nint main() {\n    std::cout << "첫 걸음";\n    return 0;\n}','iostream은 입출력 도구를 준비해요. << 왼쪽의 std::cout은 출력할 곳이고 오른쪽은 보낼 값이에요. return 0은 정상 종료를 알려 줘요.'],
 java:['코드를 쓰고 실행하기까지','컴파일러 javac가 Main.java를 읽어 Main.class를 만듭니다. 이 파일을 실행하는 프로그램이 자바 가상 머신(JVM)이에요. 앱이 두 단계를 대신 처리하니 처음에는 main 중괄호 안에 쓴 문장에 집중해 보세요.','public class Main {\n    public static void main(String[] args) {\n        System.out.println("하나");\n        System.out.println("둘");\n    }\n}','바깥 중괄호는 클래스, 안쪽 중괄호는 main의 범위예요. JVM은 main의 첫 문장부터 실행해요. println은 출력 후 줄을 바꾸므로 하나와 둘이 서로 다른 줄에 나타나요.'],
 py:['한 줄씩 실행하기','파이썬 인터프리터가 작성한 코드를 읽고 실행해요. print는 값을 화면에 보여 주는 함수예요. 괄호에는 함수에 전달할 값을 넣습니다.','print("2 + 3")\nprint(2 + 3)','첫 줄은 따옴표 안의 글자를 그대로 보여 줘요. 둘째 줄에서는 덧셈을 먼저 계산해 5를 출력해요.'],
 js:['값을 콘솔에서 관찰하기','JavaScript 실행 환경은 식을 계산해 값을 만들어요. 계산한 값을 보려면 console.log에 전달합니다. 콘솔은 프로그램이 보낸 메시지를 모아서 보여 주는 창이에요.','console.log("3 + 4");\nconsole.log(3 + 4);','첫 줄은 글자 3 + 4를 표시해요. 둘째 줄에서는 숫자를 더한 뒤 결과 7을 표시합니다.'],
 ts:['타입과 실행 결과 구분하기','타입은 어떤 값을 받아야 하는지 코드에 표시하는 약속이에요. TypeScript 검사기는 실행 전에 약속과 맞지 않는 연산을 찾아요. 실제로 실행할 때는 타입 표기가 사라져요.','let count: number = 3;\nconsole.log(count + 1);','number는 숫자라는 약속이고 실제로 저장한 값은 3이에요. 1을 더해 숫자 4를 출력합니다. 코드 피드백에서 타입 오류도 확인할 수 있어요.']
 };
 function content(i,writing=false){
  const l=lessons()[i],u=Math.floor(i/5),first=lessons()[u*5],q=l.questions[0],j=l.step3;
  const rd=j===undefined?l.reading:first.reading;
  const e=rd?.examples?.[0],rule=j===undefined?l.tip:first.tip;
  const worked=rd?.ctx||q.code||q.prompt;
  const outcome=e?.[1]??q.choices[q.answer],why=e?.[2]||q.why;
  const lead=!advanced()&&u===unitOrder()[0]&&i%5===0?starts[lang()]:null;
  const tip=lead?.[1]||rule,heading=lead?.[0]||headings[j]||'핵심 개념';
  const mistake=j!==undefined&&rd.examples[1];
  let example=lead?.[2]||worked;
  let html='<article class="concept33"><small>01　 개념 설명</small><h2>'+safe(heading)+'</h2><p>'+safe(tip)+'</p>';
  if(lead&&rule!==tip&&lang()!=='java')html+='<p>'+safe(rule)+'</p>';
  if(j===2&&mistake)html+='<div class="warn33"><b>이렇게 생각하기 쉬워요</b><p>'+safe(mistake[1])+'</p></div>';
  html+='</article><article class="example33"><small>02　 예제로 이해하기</small><pre>'+safe(example)+'</pre>';
  if(writing&&(j===1||j===2))html+=Path3.think(i)+'<details><summary>예상과 실제 결과 비교하기</summary>';
  if(!lead)html+='<div class="result33"><b>'+safe(e?.[0]||'예제 풀이')+'</b><span>'+safe(outcome)+'</span></div>';
  html+='<p>'+safe(lead?.[3]||why)+'</p>';
  if(!lead&&why===tip&&l.questions[1]?.why&&l.questions[1].why!==tip)html+='<p>'+safe(l.questions[1].why)+'</p>';
  if(writing&&(j===1||j===2))html+='</details>';
  if(j===3)html+='<h3>직접 완성할 부분</h3><pre>'+safe(l.reading.ctx)+'</pre>';
  if(j===4&&unitNumber(u)>1){const prev=unitOrder()[unitNumber(u)-2],a=lessons()[prev*5];html+='<div class="connect33"><b>이전 유닛과 연결하기 · '+safe(unit(prev))+'</b><p>'+safe(a.tip)+'</p></div>'}
  if(j===undefined&&rd?.examples?.length>1)html+='<details><summary>다른 사례와 비교하기</summary>'+rd.examples.slice(1).map(([a,b,c])=>'<h3>'+safe(a)+'</h3><pre>'+safe(b)+'</pre><p>'+safe(c)+'</p>').join('')+'</details>';
  return html+'</article>'
 }
 function open(i,review=false){
  const c=C(),l=lessons()[i],u=Math.floor(i/5);
  if(!l||Check32.guard(u))return;
  modal.close();session=null;editor=null;c.asked=true;if(!review)c.unit=u;save();
  const inProgress=c.pending?.type==='lesson'&&c.pending.id===i;
  root.innerHTML='<div class="read33"><div class="spread"><button class="link" onclick="nav(\''+(review?'review':'learn')+'\')">‹　'+(review?'복습 목록':'학습으로')+'</button><small>'+label()+'　/　'+(advanced()?'심화':'기본')+'　·　유닛 '+unitNumber(u)+'</small></div><div class="title33"><small>레슨 '+(i%5+1)+' / 5</small><h1>'+safe(l.title)+'</h1></div>'+content(i,true)+demoBtn(i)+'<div class="ready33"><small>설명을 다 읽었다면 문제를 풀어 보세요.</small>'+btn(inProgress?'퀴즈 이어하기':c.done.includes(i)?'퀴즈 다시 풀기　+5 XP':'퀴즈 시작하기　+15 XP',"begin('lesson',"+i+")")+'</div></div>';
  scrollTo(0,0)
 }
 function peek(){
  if(!session||session.type==='test')return;
  const id=session.type==='lab'?session.id*5:session.keys[session.at][0];
  Skills32.hint();reference(id)
 }
 function reference(id){
  popup('개념 다시 보기',content(id)+btn('문제로 돌아가기','modal.close()','full'))
 }
 return {open,peek,content,reference}
})();
