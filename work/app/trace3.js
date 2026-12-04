// Teaching traces are snapshots of the examples below. No submitted source is evaluated.
window.Trace3=(()=>{
 const labels={java:'Java',py:'Python',cpp:'C++',js:'JavaScript',ts:'TypeScript'};
 const titles={assign:'변수와 대입',branch:'조건과 분기',loop:'반복과 합계',pointer:'포인터와 메모리'};
 let language,mode,n,step,code,frames;
 function make(){
  const py=language==='py',cpp=language==='cpp',java=language==='java',ts=language==='ts';
  const decl=(x,value)=>py?x+' = '+value:(cpp||java?'int ':'let ')+x+(ts?': number':'')+' = '+value+';';
  const print=x=>py?'print('+x+')':java?'System.out.println('+x+');':cpp?'std::cout << '+x+';':'console.log('+x+');';
  let vars={};frames=[];
  const add=(line,msg,change={},out=null)=>{
   vars={...vars,...change};frames.push({line,msg,vars,out,keys:Object.keys(change)});
  };
  add(0,'아직 실행 전이에요. 첫 줄에서 어떤 값이 생길지 예상한 뒤 다음 단계를 눌러 보세요.');
  if(mode==='pointer'){
   code=[decl('a',n),decl('b',n+10),'int* p = &a;','*p += 2;','p = &b;','*p = a * 2;',print('b')];
   add(1,'정수 a에 '+n+'을 넣어요. 주소는 이해를 돕기 위해 붙인 가상 번호예요.',{a:n});
   add(2,'b는 a와 별개인 정수예요. 두 값은 서로 다른 칸에 있어요.',{b:n+10});
   add(3,'&a는 a가 있는 주소예요. p에 주소를 넣어도 a의 숫자는 바뀌지 않아요.',{p:'0x1000'});
   add(4,'*p는 p가 가리키는 칸이에요. a에 2를 더하면 '+(n+2)+'가 돼요. p에는 같은 주소가 남아요.',{a:n+2});
   add(5,'이번에는 p 자체에 b의 주소를 넣어요. 가리키는 곳만 옮겼고 두 정수는 그대로예요.',{p:'0x1004'});
   add(6,'오른쪽의 a × 2는 '+(2*(n+2))+'예요. 지금 *p가 뜻하는 b에 이 값을 적어요.',{b:2*(n+2)});
   add(7,'b를 출력해요. p의 주소값과 그 주소에서 읽은 정숫값을 비교해 보세요.',{},vars.b);
  }else if(mode==='assign'){
   code=[decl('a',n),decl('b','a'),'a = a + 1'+(py?'':';'),print('b')];
   add(1,'a라는 이름에 처음 값 '+n+'을 저장해요.',{a:n});
   add(2,'오른쪽 a의 현재 숫자를 읽고 b에 저장해요. 두 이름이 앞으로 같은 값으로 유지된다는 뜻은 아니에요.',{b:n});
   add(3,'먼저 오른쪽에서 '+n+' + 1을 계산해요. 그 결과를 a에 다시 넣어도 b는 '+n+'이에요.',{a:n+1});
   add(4,'출력하는 이름은 b예요. a를 바꾸기 전에 저장한 숫자가 나와요.',{},n);
  }else if(mode==='branch'){
   code=[decl('age',n),decl('fee',0),py?'if age >= 5:':'if (age >= 5) {','    fee = 1000'+(py?'':';'),py?'else:':'} else {','    fee = 500'+(py?'':';'),...(py?[]:['}']),print('fee')];
   add(1,'손님의 나이를 age에 저장해요.',{age:n});
   add(2,'입장료를 저장할 변수 fee를 0으로 준비해요.',{fee:0});
   add(3,n+'이 5보다 크거나 같은지 확인해요. 결과가 '+(n>=5?'참이므로 바로 아래 줄을 실행해요.':'거짓이므로 첫 블록을 건너뛰고 else 쪽으로 가요.'));
   add(n>=5?4:6,n>=5?'5세부터는 입장료가 1000원이에요. 반대쪽 블록은 실행하지 않아요.':'5세 미만이라서 입장료가 500원이에요.',{fee:n>=5?1000:500});
   add(code.length,'조건문 밖에서 정한 값을 출력해요. 나이를 4와 5로 바꿔 두 경로를 비교해 보세요.',{},vars.fee);
  }else{
   code=[decl('limit',n),decl('total',0),decl('i',1),py?'while i <= limit:':'while (i <= limit) {','    total += i'+(py?'':';'),'    i += 1'+(py?'':';'),...(py?[]:['}']),print('total')];
   add(1,'몇까지 더할지 limit에 넣어요. 0이면 한 번도 더하지 않아요.',{limit:n});
   add(2,'지금까지 더한 수가 없어서 total은 0에서 시작해요.',{total:0});
   add(3,'첫 번째로 더할 수는 1이에요. i는 이번에 더할 숫자를 나타내요.',{i:1});
   for(let i=1;i<=n;i++){
    add(4,i+' ≤ '+n+'은 참이에요. 반복문 안으로 들어가요.');
    add(5,'이전 합계 '+vars.total+'에 '+i+'을 더해 total에 저장해요.',{total:vars.total+i});
    add(6,'다음 수 '+(i+1)+'을 준비해요. 이제 위의 조건으로 되돌아가요.',{i:i+1});
   }
   add(4,(n+1)+' ≤ '+n+'은 거짓이에요. 이번에는 반복문 밖으로 나가요.');
   add(code.length,'합계를 출력해요. 출력문이 반복문 밖에 있어서 결과는 한 번만 나와요.',{},vars.total);
  }
 }
 let fromPointer=false,returnStep=0;
 function open(pointer=false,j=0){fromPointer=pointer===true;returnStep=j;
  modal.close();
  const k=lang();
  language=Object.hasOwn(labels,k)?k:['piCpp','arduino'].includes(k)?'cpp':'py';
  n=3;mode=language==='cpp'?'pointer':'assign';mount();scrollTo(0,0);
 }
 function mount(){
  step=0;make();
  root.innerHTML=`<div class="tr3">
   <div class="spread"><button class="link" onclick="${fromPointer?'Road31.step(6,'+returnStep+')':"nav('learn')"}">‹　${fromPointer?'포인터 실습으로':'학습으로'}</button><small>준비된 예제 · 단계별 모의 실행</small></div>
   <div class="tr3-header"><h1>한 줄씩 따라가기</h1><select aria-label="예제 언어" id="tr3-lang">${Object.keys(labels).map(k=>'<option value="'+k+'" '+(k===language?'selected':'')+'>'+labels[k]+'</option>').join('')}</select></div>
   <div class="tr3-tabs">${Object.keys(titles).filter(x=>language==='cpp'||x!=='pointer').map(x=>'<button data-trace="'+x+'" aria-pressed="'+(x===mode)+'">'+titles[x]+'</button>').join('')}</div>
   <div class="tr3-grid"><section class="tr3-card">
    <div class="spread"><h2>${titles[mode]}</h2><small>${language==='java'?'Java · main 메서드 내부':language==='cpp'?'main 함수 내부 예제':labels[language]}</small></div>
    <div class="tr3-input"><label for="tr3-num">${mode==='branch'?'나이':mode==='loop'?'마지막 수':'처음 값'}</label><input type="range" min="0" max="9" step="1" id="tr3-num" value="${n}"><output for="tr3-num" id="tr3-value">${n}</output></div>
    <div id="tr3-code"></div>
   </section><section class="tr3-card"><div class="spread"><h2>변수 상태</h2><small>강조된 칸은 방금 저장한 값이에요.</small></div>
    <div id="tr3-values"></div><div id="tr3-map"></div><h3>출력</h3><div id="tr3-result"></div>
   </section></div>
   <section class="tr3-note" aria-live="polite"><strong id="tr3-position"></strong><p id="tr3-msg"></p></section>
   <div class="spread tr3-controls"><button class="link" id="tr3-reset">처음으로</button><div class="row"><button class="btn outline" id="tr3-prev">이전</button><button class="btn" id="tr3-next">다음 단계　›</button></div></div>
  </div>`;
  $('#tr3-lang').onchange=e=>{language=e.target.value;if(mode==='pointer'&&language!=='cpp')mode='loop';mount()};
  root.querySelectorAll('[data-trace]').forEach(el=>el.onclick=()=>{mode=el.dataset.trace;mount()});
  $('#tr3-num').oninput=e=>{n=Number(e.target.value);$('#tr3-value').textContent=n;step=0;make();paint()};
  $('#tr3-prev').onclick=()=>{step=Math.max(0,step-1);paint()};
  $('#tr3-next').onclick=()=>{step=Math.min(frames.length-1,step+1);paint()};
  $('#tr3-reset').onclick=()=>{step=0;paint()};paint()
 }
 function paint(){
  const {line,msg,vars,out,keys}=frames[step],names=Object.keys(frames.at(-1).vars),ptr=mode==='pointer';
  $('#tr3-code').innerHTML=code.map((c,i)=>'<div '+(line===i+1?'aria-current="step"':'')+'><span>'+(i+1)+'</span><code>'+safe(c)+'</code></div>').join('');
  $('#tr3-values').innerHTML='<table aria-label="현재 변수 값"><thead><tr><th>이름</th><th>이전</th><th>현재</th></tr></thead><tbody>'+names.map(x=>'<tr><th>'+x+'</th><td>'+safe(frames[step-1]?.vars[x]??'—')+'</td><td class="'+(keys.includes(x)?'tr3-new':'')+'">'+safe(vars[x]??'—')+'</td></tr>').join('')+'</tbody></table>';
  $('#tr3-map').innerHTML=ptr?'<div class="tr3-cells">'+['a','b'].map((x,i)=>{const addr=i?'0x1004':'0x1000',on=addr===vars.p;return '<div class="'+(on?'tr3-on':'')+'"><small>'+addr+'</small><b>'+x+' = '+(vars[x]??'—')+'</b><span>'+(on?'↑ p가 가리킴':'')+'</span></div>'}).join('')+'</div><small>가상 주소 · int가 4바이트인 예시</small>':'';
  $('#tr3-position').textContent=step+' / '+(frames.length-1)+'단계　·　'+(line?line+'줄 실행 후':'준비');
  $('#tr3-msg').textContent=msg;
  $('#tr3-result').textContent=out===null?'아직 출력이 없어요.':String(out);
  $('#tr3-prev').disabled=step===0;
  $('#tr3-next').disabled=step===frames.length-1;
  $('#tr3-next').textContent=step===frames.length-1?'실행 완료':'다음 단계　›'
 }
 return {open};
})();
