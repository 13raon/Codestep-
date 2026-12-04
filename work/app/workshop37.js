const Workshop37=(()=>{
 const types={py:['Python','py'],cpp:['C++','cpp','hpp','h'],js:['JavaScript','js','mjs','cjs'],ts:['TypeScript','ts'],java:['Java','java']};
 const examples={
  py:{'main.py':'from prices import total_price\n\nprice, count = map(int, input().split())\namount = total_price(price, count)\nprint(amount)\n',
   'prices.py':'def total_price(price, count):\n    subtotal = price * count\n    discount = subtotal // 10 if count >= 3 else 0\n    return subtotal - discount\n'},
  cpp:{'main.cpp':'#include <iostream>\n#include "prices.hpp"\n\nint main() {\n    int price, count;\n    std::cin >> price >> count;\n    std::cout << total_price(price, count) << std::endl;\n}\n',
   'prices.hpp':'#pragma once\nint total_price(int price, int count);\n','prices.cpp':'#include "prices.hpp"\n\nint total_price(int price, int count) {\n    int subtotal = price * count;\n    int discount = count >= 3 ? subtotal / 10 : 0;\n    return subtotal - discount;\n}\n'},
  js:{'main.js':"const { totalPrice } = require('./prices');\nconst text = require('fs').readFileSync(0, 'utf8');\nconst [price, count] = text.trim().split(/\\s+/).map(Number);\nconsole.log(totalPrice(price, count));\n",
   'prices.js':'function totalPrice(price, count) {\n    const subtotal = price * count;\n    const discount = count >= 3 ? Math.floor(subtotal / 10) : 0;\n    return subtotal - discount;\n}\n\nmodule.exports = { totalPrice };\n'},
  ts:{'main.ts':"import { totalPrice } from './prices';\nimport { readFileSync } from 'fs';\n\nconst text = readFileSync(0, 'utf8');\nconst [price, count] = text.trim().split(/\\s+/).map(Number);\nconsole.log(totalPrice(price, count));\n",
   'prices.ts':'export function totalPrice(price: number, count: number): number {\n    const subtotal = price * count;\n    const discount = count >= 3 ? Math.floor(subtotal / 10) : 0;\n    return subtotal - discount;\n}\n'},
  java:{'Main.java':'import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner in = new Scanner(System.in);\n        int price = in.nextInt();\n        int count = in.nextInt();\n        System.out.println(Prices.total(price, count));\n    }\n}\n',
   'Prices.java':'public class Prices {\n    static int total(int price, int count) {\n        int subtotal = price * count;\n        int discount = count >= 3 ? subtotal / 10 : 0;\n        return subtotal - discount;\n    }\n}\n'}
 };
 let model,p,term,area,id=0,mode='',paused=null,previous=null,output='',positions={};
 const files=()=>Object.keys(p.files), locked=()=>!!mode;
 const demoPoints={py:['prices.py',3],cpp:['prices.cpp',5],js:['prices.js',3],ts:['prices.ts',3],java:['Prices.java',4]};
 const supported=k=>Object.hasOwn(types,k)?k:'py';
 function make(k,name,empty=false){
  const entry=Object.keys(examples[k])[0];
  return {name,lang:k,entry,current:entry,files:empty?{[entry]:''}:{...examples[k]},input:empty?'':'1200 3',breakpoints:empty?{}:{[demoPoints[k][0]]:[demoPoints[k][1]]}}
 }
 const b=(label,action,cl='')=>'<button class="wbtn37 '+cl+'" onclick="Workshop37.'+action+'">'+label+'</button>';
 const chooseK=k=>Object.keys(types).map(n=>'<option value="'+n+'" '+(k===n?'selected':'')+'>'+types[n][0]+'</option>').join('');
 function view(){return '<div id="work37"></div>'}
 let onChange=null,lastCommand='';
 function mount(bound=null,changed=null){
  onChange=changed;
  if(!bound&&!S.workshop37){S.workshop37={index:0,projects:[make('py','할인 계산기')]};save()}
  model=bound?{projects:[bound],index:0}:S.workshop37;p=model.projects[model.index];mode='';paused=null;positions={};
  $('#work37').innerHTML=`<div class="wtop37"><div><h1>프로젝트 작업실</h1><span>테스트로 코드를 확인하고 버전별로 변경 내용을 비교하세요.</span></div><div class="wrow37"><button class="wbtn37 edit37" onclick="Portfolio42.addWorkshop()">포트폴리오에 담기</button>${b('사용법','help()')}${b('＋ 새 프로젝트',"dialog('new')",'solid37')}</div></div>
  <div class="wbar37"><div class="wrow37"><select id="projects37" aria-label="프로젝트 선택">${model.projects.map((item,i)=>'<option value="'+i+'" '+(model.index===i?'selected':'')+'>'+types[item.lang][0]+'　/　'+safe(item.name)+'</option>').join('')}</select>${b('관리',"dialog('manage')",'edit37')}</div><div class="wrow37 actions37">${b('빌드',"action('build')",'edit37')}${b('▶ 실행',"action('run')",'solid37 edit37')}${b('디버깅',"action('debug')",'debug37 edit37')}</div></div>
  <div class="wgrid37"><div class="wside37">
   <div class="wpanel37"><div class="wlabel37">파일 <button aria-label="파일 추가" title="파일 추가" class="edit37" onclick="Workshop37.dialog('add')">＋</button></div><div id="files37"></div>
   <div class="wfileopts37">${b('이름 변경',"dialog('rename')",'edit37')}${b('삭제',"dialog('delete')",'edit37')}</div></div>
   <div class="wpanel37 winput37"><label for="stdin37">표준 입력</label><textarea id="stdin37" maxlength="64000" spellcheck="false" placeholder="실행할 때 읽을 값"></textarea></div>
   <div class="wpanel37" id="inspect37"></div>
  </div>
  <div class="wmain37"><div class="wpanel37 wcode37"><div class="wlabel37"><strong id="filename37"></strong><button class="edit37" id="entry37" onclick="Workshop37.entry()">시작 파일로 지정</button></div>
  <div class="weditor37"><div id="gutter37" aria-label="줄 번호"></div><textarea aria-label="프로젝트 코드" id="source37" wrap="off" autocorrect="off" autocapitalize="off" spellcheck="false" maxlength="64000" placeholder="여기에 코드를 작성하세요."></textarea></div>
  <div class="wfoot37"><span id="where37"></span><span id="status37"></span></div></div>
  <div id="debugbar37"></div><div id="console37"></div></div></div>`;
  if(!bound){
   $('#work37 .actions37').insertAdjacentHTML('afterbegin','<button class="wbtn37 edit37" id="history45">버전 기록</button><button class="wbtn37 edit37" id="testLink45">내 테스트</button>');
   $('#history45').onclick=()=>History45.workshop(p);
   $('#testLink45').onclick=()=>Checks45.open();
   $('#work37').insertAdjacentHTML('beforeend','<div id="checks45"></div>');
   Checks45.mount(p);onChange=()=>Checks45.invalidate()
  }
  if(bound){$('#work37 .wtop37').remove();$('#projects37').parentElement.hidden=true;$('#work37 .wbar37').insertAdjacentHTML('afterbegin','<strong>'+safe(types[p.lang][0])+'　·　'+safe(p.name)+'</strong>')}
  area=$('#source37');$('#projects37').onchange=e=>select(+e.target.value);
  $('#stdin37').value=p.input;$('#stdin37').oninput=e=>{p.input=e.target.value;save()};
  area.oninput=edit;area.onscroll=gutter;area.onclick=where;area.onkeyup=where;area.onselect=where;
  area.onkeydown=e=>{
   if(e.isComposing)return;
   if((e.ctrlKey||e.metaKey)&&e.key==='Enter'){e.preventDefault();action('run');return}
   if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='s'){e.preventDefault();save();toast('프로젝트를 저장했어요.');return}
   if(locked())return;
   if(e.key==='Tab'&&!e.shiftKey){e.preventDefault();area.setRangeText('    ',area.selectionStart,area.selectionEnd,'end');edit()}
  };
  term=Terminal37.mount($('#console37'),{files,read:n=>p.files[n],current:()=>p.current,input:()=>p.input,setInput:v=>{if(locked())throw Error('실행 중에는 입력을 바꿀 수 없어요.');if(v.length>64000)throw Error('입력은 64,000자 이내로 지정해 주세요.');$('#stdin37').value=p.input=v;save()},open,create,action,toggle,vars:()=>paused?.locals||{}});
  open(p.current);controls()
 }
 function select(i){if(locked()||Checks45.busy())return;model.index=i;save();mount()}
 function where(){if(!area?.isConnected)return;const left=area.value.slice(0,area.selectionStart);$('#where37').textContent=types[p.lang][0]+'　·　'+left.split('\n').length+'행 '+(left.length-left.lastIndexOf('\n'))+'열'}
 function edit(){
  if(area.value.length>64000)area.value=area.value.slice(0,64000);
  p.files[p.current]=area.value;onChange?.();
  const n=area.value.split('\n').length;
  if(p.breakpoints[p.current])p.breakpoints[p.current]=p.breakpoints[p.current].filter(i=>i<=n);
  save();where();gutter();inspect()
 }
 function open(name,line){
  if(!files().includes(name))return;
  if(area.dataset.file)positions[area.dataset.file]=[area.selectionStart,area.scrollTop,area.scrollLeft];
  p.current=name;area.dataset.file=name;area.value=p.files[name];save();
  const [pos,y,x]=positions[name]||[0,0,0];area.setSelectionRange(pos,pos);area.scrollTop=y;area.scrollLeft=x;
  if(line){const i=area.value.split('\n').slice(0,line-1).reduce((a,t)=>a+t.length+1,0);area.setSelectionRange(i,i);area.scrollTop=Math.max(0,(line-4)*24);area.scrollLeft=0}
  $('#filename37').textContent=name;$('#entry37').hidden=p.entry===name||/\.h(pp)?$/.test(name);
  $('#files37').innerHTML=files().map((n,i)=>'<button class="'+(n===name?'selected37':'')+'" onclick="Workshop37.openAt('+i+')"><span>'+safe(n)+'</span>'+(p.entry===n?'<small>시작</small>':'')+'</button>').join('');
  gutter();where()
 }
 function gutter(){
  if(!area?.isConnected)return;
  const first=Math.floor(area.scrollTop/24),n=area.value.split('\n').length,points=p.breakpoints[p.current]||[];
  let s='';const current=paused?.file===p.current?paused.line:0;
  for(let i=first+1;i<=Math.min(n,first+Math.ceil(area.clientHeight/24)+2);i++){
   s+='<button tabindex="-1" style="top:'+((i-1)*24+12-area.scrollTop)+'px" aria-label="'+i+'행 중단점" aria-pressed="'+points.includes(i)+'" onclick="Workshop37.point('+i+')" class="'+(current===i?'here37':'')+'">'+i+'</button>'
  }
  $('#gutter37').innerHTML=s;area.style.backgroundPosition='0 '+(current?(current-1)*24+12-area.scrollTop:-28)+'px'
 }
 function toggle(n,line){
  const points=p.breakpoints[n]??=[],on=!points.includes(line);
  if(on)points.push(line);else points.splice(points.indexOf(line),1);
  save();gutter();inspect();return on
 }
 function inspect(){
  const host=$('#inspect37');
  const points=files().flatMap((n,i)=>(p.breakpoints[n]||[]).map(l=>b(safe(n)+' · '+l+'행','openAt('+i+','+l+')')));
  const tips={cpp:'모든 .cpp 파일을 함께 컴파일합니다. main 함수는 한 곳에만 두세요.',java:'패키지 선언 없이 작성하고 시작 파일의 클래스에 main 메서드를 두세요.',js:'Node.js로 실행합니다. 로컬 모듈은 ./로 불러오세요.',ts:'타입 검사 후 JavaScript로 변환하며 중단점은 원래 TypeScript 줄에 표시합니다.'};
  let info='';
  if(paused){
   const comparable=previous&&previous.file===paused.file&&previous.stack?.length===paused.stack?.length;
   const vars=Object.entries(paused.locals||{}).map(([name,value])=>{
    const changed=comparable&&Object.hasOwn(previous.locals||{},name)&&previous.locals[name]!==value;
    return '<dt>'+safe(name)+(changed?' <span class="diff41">변경</span>':'')+'</dt><dd>'+
     (changed?'<del>'+safe(previous.locals[name])+'</del> → ':'')+safe(value)+'</dd>'
   }).join('');
   info='<strong>지역 변수</strong>'+(p.lang==='cpp'?'<p>대입 전 변수에는 임의의 값이 보일 수 있어요.</p>':'')+(vars?'<dl>'+vars+'</dl>':'<p>이 위치에 표시할 변수가 없어요.</p>')+
    ((paused.stack||[]).length?'<details><summary>호출 스택</summary>'+paused.stack.map(s=>'<p>'+safe(s)+'</p>').join('')+'</details>':'')
  }
  host.innerHTML=info+'<strong>중단점</strong><div class="wpoints37">'+points.join('')+'</div>'+
   (!paused?'<p>실행할 줄의 번호를 눌러 중단점을 켜거나 끄세요. '+(points.length?'':'중단점이 없으면 첫 실행 위치에서 멈춰요.')+'</p>'+(tips[p.lang]?'<p>'+tips[p.lang]+'</p>':''):'')
 }
 function controls(){
  area.readOnly=$('#stdin37').readOnly=$('#projects37').disabled=locked();
  document.querySelectorAll('#work37 .edit37').forEach(x=>x.disabled=locked());
  $('#status37').textContent=mode==='paused'?'일시 정지':mode?'실행 중…':'자동 저장';
  $('#debugbar37').innerHTML=['debug','paused'].includes(mode)?'<div class="wrow37">'+(paused?'<b>'+safe(paused.file)+' · '+paused.line+'행</b>'+b('한 단계',"action(\'step\')")+b('계속',"action(\'continue\')",'solid37'):'<b>디버깅 중…</b>')+b('종료',"action(\'stop\')")+'</div>':'';
  inspect();gutter()
 }
 function leave(){
  if(mode==='paused'||mode==='debug')sendNative('debug37',{id,cmd:'stop'});
  id++;mode='';paused=null;if(area?.isConnected)controls()
 }
 function action(cmd){
  const debug=['debug','continue','step','stop'].includes(cmd);
  if(cmd==='stop'){
   if(!['debug','paused'].includes(mode))return term.write('실행 중인 디버거가 없어요.');
   leave();controls();return term.write('디버깅을 종료했어요.')
  }
  const resume=cmd==='step'||cmd==='continue';
  if(resume?mode!=='paused':locked())return term.write(resume?'일시 정지 상태에서 사용할 수 있어요.':'진행 중인 작업을 먼저 마쳐 주세요.');
  if(!native)return term.write('빌드와 실행은 설치된 CodeStep에서 사용할 수 있어요.');
  if(!resume){previous=null;id++;output='';term.write('› '+({debug:'디버깅',run:'실행',build:'빌드'})[cmd]+'　'+p.entry+'　·　파일 '+files().length+'개')}
  lastCommand=cmd;if(resume)previous=paused;
  mode=debug?'debug':cmd;paused=null;controls();
  const data={id,cmd:cmd==='debug'?'start':cmd,breakpoints:p.breakpoints};
  if(!resume)Object.assign(data,{entry:p.entry,input:p.input,files:p.files,lang:p.lang,build:cmd==='build'});
  sendNative(debug?'debug37':'project37',data)
 }
 window.projectReply37=([uid,r])=>{
  if(uid<=-2000000)return Checks45.reply(uid,r);
  if(uid<=-1000000)return Missions44.reply(uid,r);
  if(uid<0)return Cap40.reply(uid,r);
  if(!['workshop','capstone','debugMissions'].includes(page)||uid!==id||!mode)return;
  const text=String(r.output||r.error||''),chunk=text.startsWith(output)?text.slice(output.length):text;
  if(chunk)term.write(chunk);output=text;
  if(r.status==='paused'){
   paused=r;mode='paused';open(r.file,r.line);if(page==='debugMissions')Missions44.observe(lastCommand,r);term.write('멈춤　'+r.file+' · '+r.line+'행')
  }else{
   const ok=['ok','done'].includes(r.status);
   term.write((ok?(mode==='build'?'빌드 성공':'실행 완료'):r.status==='cancelled'?'취소됨':'실행 중단')+(Number.isFinite(r.ms)?'　·　'+r.ms.toFixed(1)+' ms':''));
   mode='';paused=null
  }
  controls();
  const focus=paused?$('#debugbar37'):$('#console37');
  if(focus.getBoundingClientRect().bottom>innerHeight)focus.scrollIntoView({block:'nearest'})
 };
 function validate(name,old){
  if(!/^[a-zA-Z_][a-zA-Z0-9_-]{0,47}\.[a-z]+$/.test(name)||/^(con|prn|aux|nul|com[1-9]|lpt[1-9])\./i.test(name)||!types[p.lang].slice(1).includes(name.split('.')[1]))return '영문자나 밑줄로 시작하는 파일 이름과 확장자를 확인하세요.';
  if(files().some(n=>n!==old&&n.toLowerCase()===name.toLowerCase()))return '이미 같은 이름의 파일이 있어요.';
  if(!old&&files().length>=20)return '프로젝트마다 파일은 20개까지 만들 수 있어요.';
  if(old===p.entry&&/\.h(pp)?$/.test(name))return '시작 파일에는 .cpp를 사용하세요.'
 }
 function create(name){
  const err=locked()?'실행을 마친 뒤 파일을 추가하세요.':validate(name);
  if(err)return term.write(err);
  p.files[name]='';onChange?.();open(name);area.focus()
 }
 function entry(){if(locked())return;p.entry=p.current;onChange?.();open(p.entry)}
 function dialog(kind){
  if(locked()||Checks45.busy())return toast('진행 중인 작업을 먼저 마쳐 주세요.');
  const project=['new','manage','remove'].includes(kind),remove=['delete','remove'].includes(kind);
  if(kind==='delete'&&p.entry===p.current)return toast('먼저 다른 파일을 시작 파일로 지정하세요.');
  if(kind==='remove'&&model.projects.length===1)return toast('새 프로젝트를 만든 뒤 마지막 프로젝트를 삭제할 수 있어요.');
  const title={new:'새 프로젝트',manage:'프로젝트 관리',add:'파일 추가',rename:'파일 이름 변경',delete:'파일 삭제',remove:'프로젝트 삭제'}[kind];
  const initial={new:'',manage:p.name,rename:p.current,add:''}[kind];
  const input=remove?'<p><b>'+safe(project?p.name:p.current)+'</b> 항목을 삭제할까요? 삭제한 내용은 복구할 수 없어요.</p>':
   '<label>'+(project?'프로젝트 이름':'파일 이름')+'<input id="wname37" maxlength="'+(project?34:54)+'" value="'+safe(initial)+'" placeholder="'+(project?'예시 · 성적 계산기':'utils.'+types[p.lang][1])+'" required></label>'+
   (kind==='new'?'<label>언어<select id="wlang37">'+chooseK(supported(lang()))+'</select></label><label>시작 코드<select id="wtemplate37"><option value="demo">할인 계산기 예제</option><option value="empty">빈 파일</option></select></label>':'')+
   (project?'':'<p>영문자 또는 밑줄로 시작하고 숫자와 붙임표도 사용할 수 있어요. 확장자는 '+types[p.lang].slice(1).map(x=>'.'+x).join(', ')+' 중에서 고르세요.'+(kind==='rename'?' 다른 파일의 참조는 직접 수정해 주세요.':'')+'</p>');
  popup(title,'<form id="form37">'+input+'<div role="alert" id="err37"></div><div class="wrow37">'+(kind==='manage'?'<button class="wbtn37" type="button" onclick="Workshop37.dialog(\'remove\')">프로젝트 삭제</button>':'')+'<button type="button" class="wbtn37" onclick="modal.close()">취소</button><button class="wbtn37 '+(remove?'delete37':'solid37')+'">'+(remove?'삭제':kind==='new'?'만들기':'저장')+'</button></div></form>');
  $('#wname37')?.focus();
  $('#form37').onsubmit=e=>{
   e.preventDefault();if(locked())return;
   const name=$('#wname37')?.value.trim(),old=p.current;
   const error=remove?'':!name?'이름을 입력하세요.':project?(model.projects.some(q=>q.name===name&&(kind==='new'||p!==q))?'같은 이름의 프로젝트가 있어요.':''):validate(name,kind==='rename'?old:null);
   if(error){$('#err37').textContent=error;return}
   modal.close();
   if(kind==='new'){model.projects.push(make($('#wlang37').value,name,$('#wtemplate37').value==='empty'));return select(model.projects.length-1)}
   if(kind==='manage'){p.name=name;return select(model.index)}
   if(kind==='remove'){Portfolio42.forget(p);model.projects.splice(model.index,1);return select(0)}
   if(kind==='add')return create(name);
   if(kind==='rename'){
    if(name===old)return;
    p.files[name]=p.files[old];if(p.breakpoints[old])p.breakpoints[name]=p.breakpoints[old];
    if(p.entry===old)p.entry=name
   }
   delete p.files[old];delete p.breakpoints[old];onChange?.();open(name||p.entry);inspect()
  }
 }
 function help(){
  popup('작업실 사용법','<div id="guide37"><h3>1. 파일을 나눠서 작성하기</h3><p>파일 옆의 ＋로 파일을 추가하세요. 시작 파일을 선택한 뒤 실행하면 다른 파일의 함수도 불러올 수 있어요. 한 폴더 안에서 최대 20개 파일, 파일당 64,000자, 총 256,000자까지 지원합니다.</p><h3>2. 빌드와 실행</h3><p>Python과 JavaScript의 빌드는 문법을 검사합니다. C++, Java, TypeScript는 컴파일합니다. 표준 입력을 미리 적고 Ctrl + Enter로 실행하세요. 할인 계산기에서 1200 3을 넣으면 10% 할인된 3240이 출력됩니다.</p><h3>3. 다섯 언어 디버깅</h3><p>Python, C++, JavaScript, TypeScript, Java에서 줄 번호를 누른 뒤 디버깅을 시작하세요. 빈 줄, 주석, 타입 선언처럼 실행되지 않는 줄은 건너뛰거나 가까운 실행 위치에 멈출 수 있어요.</p><p>할인 계산기 예제에서 지역 변수 subtotal이 3600인지 확인하고 한 단계를 눌러 discount가 360이 되는지 살펴보세요. 계속은 다음 중단점까지 실행하고 종료는 디버깅을 끝냅니다. 중단점은 프로젝트에 저장됩니다.</p><h3>4. 테스트와 버전 기록</h3><p>내 테스트에서 입력과 기대 출력을 등록하고 채점하세요. 버전 기록에서 변경 이유와 회고를 남기고 두 버전의 코드와 통과 여부를 비교할 수 있어요. 예전 버전을 새 프로젝트로 복원해도 현재 작업은 유지됩니다.</p><h3>5. 프로젝트 터미널</h3><p>help로 명령어를 확인하세요. 프로젝트 안의 파일과 실행 도구를 다룹니다. 운영체제 명령은 지원하지 않습니다.</p><p>프로젝트는 이 PC의 학습 기록에 자동 저장됩니다. 실행할 때마다 임시 폴더를 새로 만들며, 실행 중 생성한 파일은 남지 않습니다. 신뢰하는 코드만 실행하세요.</p></div>')
 }
 window.addEventListener('resize',()=>{if(['workshop','capstone','debugMissions'].includes(page)&&area?.isConnected)gutter()});
 return {view,mount,leave,locked,make,dialog,help,action,entry,openAt:(i,l)=>open(files()[i],l),point:l=>toggle(p.current,l)}
})();
