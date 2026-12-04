// Append-only: the same lesson must get the same choices after a restart.
// The snippets are teaching examples, not untrusted expressions to evaluate.
const Variants35=(k,advanced,unitTitle,lessonTitle,lessonIndex)=>{
 const t=lessonTitle.split(' · ')[0]===unitTitle?unitTitle:lessonTitle.replace(/ · (원리 이해|결과 예측|오류 찾기|직접 완성|누적 확인)$/,'');
 const out=[],is=r=>r.test(t),j=lessonIndex%5;
 let seed=advanced?271:113;
 for(const c of k+unitTitle)seed=(seed*31+c.charCodeAt(0))>>>0;
 seed+=lessonIndex*7;
 const a=5+seed%11,b=2+seed%3,c=a+b,n=3+seed%5,word=['봄','달','산','별','해','빛','꽃','꿈','강','숲','눈'][seed%11],name=['meter','day','note','map','page'][seed%5];
 const ask=(prompt,code,values,why,typed=false)=>{
  const choices=values.map(String);if(choices.length!==4||new Set(choices).size!==4)throw Error('보기 중복 '+t+': '+choices);
  const key=choices[0];let h=(seed+31*out.length)>>>0;
  for(let r=3;r>0;r--){h=(Math.imul(h,1664525)+1013904223)>>>0;const z=(h>>>10)%(r+1);[choices[z],choices[r]]=[choices[r],choices[z]]}
  out.push({prompt,code,choices,why,answer:choices.indexOf(key),typed})
 };
 const num=(prompt,code,value,why,alts=[])=>{
  const choices=[...new Set([value,...alts,value+1,value-1,value+2,value+3,0].filter(x=>x>=0).map(String))].slice(0,4);
  ask(prompt,code,choices,why,j===3||j===4)
 };
 const py=['start','py','pi'].includes(k),web=['js','ts'].includes(k),java=k==='java',cpp=['cpp','piCpp','arduino'].includes(k);
 const end=py?'':';',decl=py?'':web?'let ':'int ',print=x=>py?'print('+x+')':web?'console.log('+x+');':java?'System.out.println('+x+');':k==='arduino'?'Serial.println('+x+');':'std::cout << '+x+';';
 const put=(key,val)=>decl+key+' = '+val+end;
 const echo=(text)=>print('"'+text+'"');
 const list=[a,c,b,n],arr=py?'v = ['+list.join(', ')+']':web?'const v = ['+list.join(', ')+'];':java?'int[] v = {'+list.join(', ')+'};':'int v[] = {'+list.join(', ')+'};';
 const routine=(key,source,ans,why)=>num(key+'의 최종 값은 얼마인가요?',source,ans,why);
 const script=py||cpp||web||java;
 if(script&&is(/첫 화면에 글자|콘솔에 첫|첫 파이썬 문장|사람의 지시|처음 실행하는 Main|첫 출력|첫 print|스트림으로 값|문장 순서와 출력|문장 경계와 실행 순서|명령과 주석|코드와 설명 나누기|출력 사이의 구분자|입력과 출력|첫 프로그램 실행/)){
  const code=echo(word+' '+a),comment=py?'# ':'// ';
  ask('따옴표 안의 값이 화면에는 어떻게 나타날까요?',code,[word+' '+a,'"'+word+' '+a+'"',word+a,a+' '+word],'따옴표 자체는 출력되지 않고 안에 있는 공백 한 칸은 그대로 남아요.',j===3);
  ask('주석으로 표시한 문장을 빼면 무엇이 출력될까요?',(j%2?comment+echo('끝')+'\n':'')+echo(word)+(j%2?'':'\n'+comment+echo('끝')),[word,'끝',word+'끝','출력 없음'],comment.trim()+' 뒤의 그 줄 내용은 실행하지 않아요. 출력 명령은 한 번만 실행돼요.');
  const s='0'+a;
  ask('앞자리 0이 있는 표를 인쇄하려면 어떤 문장을 쓸까요?',s,[echo(s),echo(a),echo(a+'0'),echo('0 '+a)],'앞자리 0까지 글자로 적으면 숫자로 변환하지 않고 출력할 수 있어요.');
 }else if(k==='cpp'&&is(/두 포인터로/)){
  const data=[b,a,c,c+n];
  num('양 끝의 합이 목표보다 커요. 오른쪽 포인터를 한 칸 왼쪽으로 옮기면 합은요?',`오름차순 [${data.join(', ')}] · 목표 ${b+c}`,b+c,'왼쪽 끝은 '+b+'이고 새 오른쪽 값은 '+c+'예요.',[b+c+n,a+c+n,a+c]);
  ask('현재 합이 목표보다 작을 때 합을 키우려면 어떻게 할까요?',`오름차순 [${data.join(', ')}] · 목표 ${a+c+n}
현재 위치는 양 끝`,['왼쪽을 오른쪽으로 한 칸','오른쪽을 왼쪽으로 한 칸','두 위치 모두 그대로','현재 합을 정답으로 인정'],'왼쪽을 이동하면 더 큰 수를 더해요. 오른쪽을 줄이면 합이 오히려 작아져요.');
 }else if(k==='arduino'&&is(/OLED|LCD/)){
  const oled=is(/OLED/),w=oled?128:16,h=oled?64:2;
  num('왼쪽 위를 (0, 0)으로 셀 때 오른쪽 끝의 가로 좌표는요?',`가로 ${w}칸, 세로 ${h}칸 · 현재 가로 위치 ${a-1}`,w-1,'첫 열을 0으로 세므로 마지막 열은 너비보다 하나 작아요.',[w,w+1,h]);
  num('현재 열에서 오른쪽 끝까지 현재 칸을 포함해 몇 칸 남았나요?',`가로 ${w}칸 · 0부터 세어 현재 ${a}번 열`,w-a,'전체 폭에서 이미 지나온 '+a+'칸을 빼면 돼요.');
 }else if(k==='start'&&is(/파일과 폴더|메모리와 저장/)){
  if(is(/파일과 폴더/))ask('어느 항목이 파이썬 소스 파일인가요?',name+' 폴더에 같은 이름의 문서, 사진, 코드, 소리가 있어요.',[name+'.py',name+'.txt',name+'.png',name+'.wav'],'일반적으로 파이썬 소스에 .py 확장자를 사용해요.');
  else num('마지막으로 저장한 파일을 다시 열면 어떤 숫자가 보일까요?',`파일에 ${a} 저장 → 메모리에서 ${b} 더함 → 저장하지 않고 종료
자동 저장은 꺼져 있어요.`,a,'메모리에서만 바꾼 값은 파일에 반영되지 않았어요.',[b,c,0]);
 }else if(is(/문자열 일부|문자의 위치|문자의 구간|글자의 위치|문자 한 칸과 문자열/)&&['java','js','py'].includes(k)){
  const w='ABCDEFGH',at=n-2,expr=java?'"'+w+'".substring('+at+', '+n+')':py?'"'+w+'"['+at+':'+n+']':'"'+w+'".slice('+at+', '+n+')';
  ask('시작 위치는 포함하고 끝 위치를 제외한 결과는요?',print(expr),[w.slice(at,n),w.slice(at,n+1),w.slice(at+1,n),w.slice(at-1,n-1)],'위치 '+at+'과 '+(n-1)+'만 포함해요. 첫 글자의 위치는 0이에요.',j===3);
  num('같은 문자열에서 '+w[n]+'의 위치 번호는 얼마인가요?',w,n,'왼쪽부터 0으로 시작해요. '+w[n]+'는 '+(n+1)+'번째 글자예요.');
 }else if(is(/구조체로 관련|센서 레코드|객체의 속성 읽기|객체 형태 선언|record로 값 묶기|레코드의 생성/)){
  const code=java?`record Pair(int x, int y) {}\nPair p = new Pair(${a}, ${b});`:cpp?`struct Pair { int x; int y; };\nPair p{${a}, ${b}};`:`const p = { x: ${a}, y: ${b} };`;
  num('두 번째 값만 읽으면 얼마인가요?',code+'\n'+print(java?'p.y()':'p.y'),b,'두 번째 필드 y에는 '+b+'가 들어 있어요.',[a,c,0]);
  num('두 값을 더한 결과는요?',code+'\n'+print(java?'p.x() + p.y()':'p.x + p.y'),c,'x에 저장한 '+a+'과 y에 저장한 '+b+'를 더해요.',[a,b,a-b]);
 }else if(k==='cpp'&&is(/포인터|주소 연산|주소를|별표로 값|참조 화살표|참조 경로|함수에서 원본|소유권|소유를 타입|동적 객체|수명과 누수/)){
  if(is(/수명|소유|동적 객체|참조 경로/)){
   ask('이 선언 뒤에 p가 가리키는 객체는 몇 개일까요?','int* p = nullptr;',[0,1,2,a],'nullptr는 어떤 객체도 가리키지 않는 널 포인터 값이에요.');
   ask('이 블록을 벗어나면 지역 스마트 포인터가 단독으로 소유하던 정수는 어떻게 되나요?',`{ auto p = std::make_unique<int>(${a}); }`,['정수의 수명이 끝나고 저장 공간이 반환돼요.','정수 값만 0이 돼요.','포인터 이름만 사라지고 정수는 영구히 남아요.','소유권이 자동으로 호출자에게 넘어가요.'],'unique_ptr가 소멸하면서 소유하던 객체를 정리해요. 이 코드에는 소유권 이전이 없어요.');
  }else if(is(/배열|끝을 나타내는|구간 합/)){
   const i=1+seed%3;
   num('다음 식이 읽는 원소 값은 얼마인가요?',arr+'\nint* p = v;\n'+print('*(p + '+i+')'),list[i],'포인터에 '+i+'을 더하면 원소 '+i+'칸을 이동해요. v['+i+']를 읽는 것과 같아요.',list);
   num('마지막 원소 바로 다음 위치까지 몇 칸인가요?',arr+'\n'+print('(v + 4) - v'),4,'같은 배열 범위에서 포인터의 차이는 원소 개수로 계산해요. 끝 다음 위치의 값을 읽지는 않아요.');
  }else{
   const p=put('x',a)+'\nint* p = &x;',double=is(/가리키는 포인터/),target=double?'**q':'*p';
   routine('x',p+(double?'\nint** q = &p;':'')+'\n'+target+' += '+b+';',c,target+'는 원본 x를 가리켜요. '+a+'에 '+b+'를 더해요.');
   ask('포인터 p에 저장된 값 자체를 표현한 것은 무엇인가요?',p,['&x','*p','&p','nullptr'],'p에는 x의 주소를 저장했어요. *p는 그 주소를 따라가서 읽은 정수예요.');
   const code=p+'\n'+put('y',c)+'\np = &y;\n*p = '+n+';';
   num('가리키는 곳을 옮긴 뒤 x에는 얼마가 남을까요?',code,a,'마지막 대입은 y에만 적용돼요. 처음 x에 넣은 '+a+'은 그대로예요.',[n,c,0]);
  }
 }else if(k==='ts'&&is(/타입이 알려|타입 기초|초기값으로 추론|타입 변환과 추론|숫자 타입|불리언|글자 값과 따옴표|타입에 별명|매개변수 타입|리터럴로 선택지|함수가 돌려줄/)){
  const i=seed%3,types=['string','number','boolean'],literals=['"'+word+'"',String(a),j%2?'true':'false'],typ=types[i];
  ask('초깃값만 보고 추론한 data의 타입은 무엇인가요?','let data = '+literals[i]+';',[typ,...types.filter(x=>x!==typ),'undefined'],'let으로 선언한 이 값은 '+typ+' 타입으로 추론돼요. 따옴표가 있는지 먼저 확인해요.');
  ask('아래 선언에서 빈칸에 넣어도 타입 오류가 없는 값은 무엇인가요?','let data: '+typ+' = ___;',[literals[i],...literals.filter((_,q)=>q!==i),'[]'],'명시한 타입은 '+typ+'이므로 '+literals[i]+'을 넣으면 맞아요.');
 }else if(k==='ts'&&is(/제네릭|교차 타입|객체 키의 합집합|인덱스로 값의 타입|조건부 타입|infer로|리터럴 추론|키와 타입/)){
  if(is(/교차/))ask('겹치는 속성의 타입은 무엇인가요?',`type A = { ${name}: string };\ntype B = { ${name}: number };\ntype V = (A & B)["${name}"];`,['never','number','string','string | number'],'하나의 값이 string과 number를 동시에 만족할 수 없어서 never가 돼요.');
  else if(is(/제네릭|infer/))ask('제네릭 매개변수에 직접 지정한 반환 타입은요?',`function keep<T>(v: T): T { return v; }\nlet data = keep<number>(${a});`,['number','string','boolean','void'],'T를 number로 지정했으므로 반환 타입도 number예요.');
  else ask('K가 허용하는 키는 무엇인가요?',`type R = { ${name}: number; id: string };\ntype K = keyof R;`,['"'+name+'" | "id"','number | string','"'+name+'"','number'],'keyof는 속성의 값이 아니라 속성 이름을 모아요.');
 }else if(script&&is(/몫과|정수 나눗셈|묶음과 나머지|나머지 연산|정수와 소수의 나눗셈/)){
  const x=b*n+1;
  num('묶고 남은 개수는 얼마일까요?',print(x+' % '+b),1,x+' = '+b+' × '+n+' + 1이므로 나머지는 1이에요.',[n,b,x]);
  num('완전한 묶음을 몇 개 만들 수 있을까요?',print(web?'Math.floor('+x+' / '+b+')':x+(py?' // ':' / ')+b),n,'양수의 몫에서 소수 부분을 버려요. '+b+'개씩 '+n+'묶음을 만들어요.',[x,b,n+1]);
  num('정확히 나누어떨어지게 하려면 최소 몇 개를 더 넣어야 하나요?',x+'개를 '+b+'개씩 포장',b-1,'마지막 묶음에 이미 한 개가 있으므로 '+b+'에서 1을 빼요.');
 }else if(script&&is(/계산 순서|계산을 맡기|계산과 처리|정수 계산|숫자 계산|실수와 형|산술 연산|연산자 우선/)){
  num('곱셈을 먼저 하면 얼마일까요?',print(a+' + '+b+' * '+n),a+b*n,b+' × '+n+'을 먼저 계산한 다음 '+a+'을 더해요.',[c*n,c,n]);
  num('괄호를 추가한 결과를 구하세요.',print('('+a+' + '+b+') * '+n),c*n,'괄호 안의 '+c+'에 '+n+'을 곱해요.',[a+b*n,c,n]);
  num('오른쪽과 같아지려면 어떤 정수를 넣어야 하나요?',a+' * ___ + '+b+' = '+(a*n+b),n,'양쪽에서 '+b+'를 빼고 '+a+'로 나눠요.');
 }else if(script&&is(/변수와 대입|변수에 새|변수에는|변수와 저장|초기값과 중괄호|값에 이름 붙|값을 바꾸는 순서|같은 이름에 새 값|첫 코드와 변수|보드가 명령|변수 선언|대입 연산|변숫값|변수 만들기|초깃값/)){
  const base=put('x',a)+'\n'+put('y','x')+'\nx = x + '+b+end;
  routine('y',base,a,'y에 처음 넣은 값은 '+a+'예요. 이후 x에 다른 수를 넣어도 y는 그대로예요.');
  routine('x',put('x',c)+'\nx = x - '+n+end+'\nx = x + 1'+end,c-n+1,'먼저 '+c+'에서 '+n+'을 뺀 '+(c-n)+'을 넣고 1을 더해요.');
  num('원하는 최종 값이 되도록 처음 넣을 정수를 구하세요.',put('x','___')+'\nx = x + '+b+end+'\n목표 값 '+c,a,'최종 값에서 더한 수를 빼면 처음 값이 나와요.');
 }else if(script&&is(/숫자와 문자열|문자와 숫자|글자와 숫자|덧셈과 문자열|문자열을 정수로|입력받은 숫자|문자열 연결|키보드로 받은 한 줄|Scanner로 한 줄|콘솔로 장치 입력|키보드에서 한 값/)){
  if(cpp){
   const code='int value;\nstd::cin >> value;\n'+print('value + 1');
   num('숫자를 읽고 1을 더한 값은요?',code+'\n입력　'+a,a+1,'입력을 정수로 받아 1을 더해요.',[a,String(a)+'1',1]);
  }else{
   const join='"'+a+'" + "'+b+'"',add=py?'int("'+a+'") + '+b:java?'Integer.parseInt("'+a+'") + '+b:'Number("'+a+'") + '+b;
   ask('두 문자열을 더한 결과는 무엇인가요?',print(join),[String(a)+b,c,a*b,b+' '+a],'두 값이 모두 글자이므로 순서대로 붙어요.',j===3);
   num('변환 후 출력되는 숫자를 구하세요.',print(add),c,'글자 '+a+'을 정수로 변환한 다음 '+b+'를 더해요.',[String(a)+b,a,b]);
  }
 }else if(script&&is(/비교식|경계가 포함|조건과 들여쓰기|조건에 따라|조건부|둘 중 하나|if와|등급을|비교 결과|참과 거짓|참거짓|구간에 포함|여러 조건|두 조건|입력값에 따라|같은 표본으로 분기|검증과 경계|조건을 바꾸는 실험|들여쓰기로 동작|조건문|조건 분기|범위 검사|조건 평가/)){
  const x=j%2?a:a+1,cond='x '+(j%2?'>':'>=')+' '+a;
  const code=put('x',x)+'\n'+put('y',b)+'\n'+(py?'if '+cond+':\n    y = '+c:'if ('+cond+') { y = '+c+'; }');
  num('조건을 검사한 뒤 y는 얼마인가요?',code,j%2?b:c,j%2?'같은 값이면 >는 거짓이에요. 처음 값을 유지해요.':'경계를 넘었으므로 블록에 들어가 y를 바꿔요.',[b,c,a,0]);
  num('두 조건을 모두 만족하는 가장 큰 정수 x는요?',py?a+' <= x < '+c:'x >= '+a+' && x < '+c,c-1,'위쪽 경계 '+c+' 자체는 포함하지 않아요.',[c,a,c+1]);
  ask('기준값과 같을 때도 통과하려면 어떤 비교를 써야 하나요?',a+' 이상이면 통과',['x >= '+a,'x > '+a,'x < '+a,'x != '+a],'이상은 같은 경우와 큰 경우를 모두 포함해요.');
 }else if(script&&is(/정한 반복|정해진 횟수|조건 반복|반복과 범위|반복 순서|조건과 반복|반복문|조건이 유지되는|반복 횟수|반복이 끝나는|반복 종료|반복 중|건너뛰기|세는 range|while과|만족할 동안|정해진 만큼 표본|목록의 값 순회|반복과 종료/)){
  const loop=py?'for i in range('+n+'):':'for ('+decl+'i = 0; i < '+n+'; i++) {',stop=py?'':'\n}';
  const code=put('s',0)+'\n'+loop+'\n    s += '+b+end+stop;
  num('반복이 모두 끝나면 s에는 얼마가 들어 있나요?',code,b*n,'0부터 '+(n-1)+'까지 총 '+n+'번, 한 번에 '+b+'씩 더해요.',[n,b*(n+1),b*(n-1)]);
  const wh=put('x',a)+'\n'+(py?'while x < '+c+':':'while (x < '+c+') {')+'\n    x += 1'+end+stop;
  num('본문을 몇 번 실행하면 멈출까요?',wh,b,'x가 '+c+'에 도달한 순간 검사가 거짓이 돼요.',[a,c,b+1]);
  num('마지막으로 본문에 들어갈 때 i의 값은요?',code,n-1,'조건에서 끝값 '+n+'은 포함하지 않아요.',[n,n+1,0]);
 }else if(script&&is(/배열|목록과 위치|목록의 끝|고정 크기 샘플|관측값 목록|목록 끝에|향상된 for|목록 공유|벡터|ArrayList|길이가 달라지는 기록/)){
  const idx=seed%4;
  num('해당 위치에 저장된 값을 적으세요.',arr+'\n'+print('v['+idx+']'),list[idx],'처음이 0번이므로 '+(idx+1)+'번째 값이에요.',list);
  const len=py?'len(v)':cpp?'sizeof(v) / sizeof(v[0])':'v.length';
  num('마지막 원소의 위치 번호는요?',arr+'\n'+print(len+' - 1'),3,'원소가 네 개이면 위치 번호는 0, 1, 2, 3이에요.');
  num('원소를 바꾼 뒤 첫 두 칸의 합은요?',arr+'\nv[0] = '+b+end+'\n'+print('v[0] + v[1]'),b+c,'첫 칸만 '+b+'로 바꾸고 두 번째 칸은 그대로 둬요.',[a+c,b+c+1,b]);
 }else if(script&&is(/함수의 입력|함수와 반환|입력을 받고 결과|단위를 바꾸는 함수|작은 판단 함수|함수로 묶기|return으로|함수와 활용|함수가 돌려|메서드에 동작|매개변수와 이름|함수 안과 밖|함수 작성|화살표 함수/)){
  const f=py?'def cost(x):\n    return x * '+b:web?'function cost(x'+(k==='ts'?': number':'')+') { return x * '+b+'; }':(java?'static ':'')+'int cost(int x) { return x * '+b+'; }';
  num('이 함수가 반환하는 값은요?',f+'\n호출　cost('+a+')',a*b,'매개변수 x에 '+a+'을 넣고 '+b+'를 곱해요.',[a,b,c]);
  num('호출 결과가 '+(b*n)+'이 되려면 어떤 정수를 넘겨야 할까요?',f+'\n호출　cost(___)',n,'결과를 배수 '+b+'로 나누면 인수를 구할 수 있어요.');
 }else if(is(/중복 없는 집합|집합으로 중복|Set으로 중복|HashSet|정렬 집합|집합 연산/)){
  num('중복을 제거하고 서로 다른 값만 남기면 몇 개인가요?',`[${a}, ${c}, ${a}, ${b}, ${c}]`,3,'같은 수를 몇 번 넣어도 하나의 원소예요. '+[a,c,b].join(', ')+'만 남아요.',[5,2,4]);
  num('두 집합에 모두 들어 있는 원소는요?',`A = {${a}, ${c}}\nB = {${b}, ${c}}`,c,'교집합에는 양쪽에서 모두 찾을 수 있는 '+c+'만 있어요.',[a,b,0]);
 }else if(is(/스택|대기열|우선순위 큐|최소 힙|최우선 항목|유한 큐/)){
  const stack=is(/스택/),heap=is(/힙|우선순위 큐|최우선 항목/);
  const rule=stack?'가장 최근에 넣은 값부터 꺼내요.':heap?'가장 작은 값부터 꺼내요.':'먼저 넣은 값부터 꺼내요.';
  num('한 번 꺼내면 무엇이 나올까요?',rule+'\n입력 순서　'+[a,b,c].join(' → '),stack?c:heap?b:a,rule+' 현재 세 수는 '+[a,b,c].join(', ')+'예요.',[a,b,c,0]);
  num('이어서 한 번 더 꺼내면 어떤 값일까요?',rule+'\n입력 순서　'+[a,b,c].join(' → ')+'\n두 번째로 나오는 값',heap?a:b,rule+' 첫 번째로 꺼낸 값은 남아 있지 않아요.',[a,b,c,0]);
 }else if(is(/이진 탐색|삽입 위치|정렬 기준|정렬 비교식|동점 순서|정렬 동률|중앙값/)){
  num('오름차순 정렬 후 한가운데에 있는 값은요?',`[${c}, ${b}, ${a}]`,a,'작은 수부터 '+[b,a,c].join(', ')+' 순서로 정렬돼요.',[b,c,0]);
  num('같은 순서를 유지하며 새 값을 넣을 위치 번호는요?',`목록 [${b}, ${a}, ${c}]\n새 값 ${a+1} · 맨 앞 번호 0`,2,'새 값은 '+a+'보다 크고 '+c+'보다 작으므로 원래 2번 위치 앞에 넣어요.');
 }else if(is(/누적합|누적 합|누적값|구간 질의|누적 계산/)){
  num('구간의 합은 얼마일까요?',`앞 2개 합 ${a}\n앞 5개 합 ${a+b*n}\n세 번째부터 다섯 번째까지의 합`,b*n,'다섯 개의 합에서 앞 두 개의 합을 빼면 필요한 세 개만 남아요.',[a,a+b*n,n]);
 }else if(is(/이동 평균|평균 계산|평균 소비|센서 측정과 보정|센서 표본|표본의 변화율|파이썬으로 센서|이동 구간/)){
  num('최근 세 값만 보관할 때 현재 평균은 얼마인가요?',`측정 순서　${b} → ${a} → ${c} → ${c+b}`,c,'가장 오래된 '+b+'를 빼고 '+[a,c,c+b].join(', ')+'의 합을 3으로 나눠요.',[a,b,c+b]);
  num('세 표본의 합을 매번 다시 더하지 않고 갱신하세요. 새 합은요?',`현재 합 ${3*c}, 빠지는 값 ${a}, 새 값 ${c}`,3*c+b,'기존 합에서 빠진 값을 빼고 새 값을 더해요.',[3*c,4*c,3*c-b]);
 }else if(is(/인코딩|바이트 길이|오디오 데이터 크기|카메라 저장 예산|용량 단위|버퍼 예산|파일 크기|카메라 행 간격|카메라 프레임/)){
  if(is(/인코딩|바이트 길이/)){
   num('UTF-8로 저장한 본문은 몇 바이트인가요?',word+'A'.repeat(n)+'\n줄바꿈과 BOM은 제외해요.',n+3,'완성된 한글 음절 하나는 3바이트, 영문 A는 각 1바이트예요.',[n+1,n,3*(n+1)]);
  }else num('한 단위당 크기가 일정할 때 총 몇 바이트인가요?',`한 묶음 ${a}바이트 × ${n}묶음, 여백 없음`,a*n,'각 묶음의 바이트 수에 묶음 개수를 곱해요.',[a+n,a,n]);
 }else if(k==='github'){
  const path=name+'.txt';
  if(is(/저장소 경계|작업 장소|내려받기|복제|가입부터|README/)){
   ask('웹에서 저장소를 처음 보는 사람에게 사용법을 보여 줄 대표 파일은요?',name+' 프로젝트의 소개와 실행 방법을 적으려고 해요.',['README.md','logo.png','data.csv','sample.wav'],'저장소의 README는 프로젝트 소개와 사용 방법을 적어 두는 대표적인 문서예요.');
   ask('프로젝트 이력까지 함께 내 컴퓨터에 처음 내려받는 명령은요?',name+' 저장소의 주소를 알고 있어요.',['git clone','git add','git commit','git status'],'clone은 원격 저장소에서 로컬 저장소와 작업 복사본을 만들어요.');
  }else if(is(/원격|푸시|동기화|GitHub의|GitHub 시작/)){
   ask('팀원이 원격에 올린 새 커밋만 받아서 비교부터 하려면요?',`원격 origin · 현재 브랜치 ${name}\n작업 파일은 유지`,['git fetch origin','git push origin '+name,'git add .','git status'],'fetch는 원격의 커밋과 추적 정보를 갱신하고 현재 브랜치에 자동으로 합치지 않아요.');
   ask('내 컴퓨터에서만 만든 새 커밋을 팀 저장소에 올리는 작업은 무엇인가요?',name+' 브랜치가 원격의 같은 이름을 추적하고 있어요.',['git push','git fetch','git diff','git log'],'push는 로컬 커밋을 원격에 전송해요. 기록을 만들기만 해서는 원격에 자동으로 공유되지 않아요.');
  }else if(is(/커밋|스테이징|두 차이|파일 편집|작은 기록|로컬|작업하기|인덱스와|Git으로 작업|부분 커밋/)){
   const code=`${path}에 ${a} 저장 → git add ${path}\n같은 파일에 ${c} 저장 → git commit -m "기록"`;
   num('완료한 커밋에는 어떤 값이 기록되나요?',code,a,'마지막으로 add한 시점의 내용이 커밋돼요. 그 뒤의 수정은 작업 폴더에만 남아요.',[c,b,0]);
   ask('아직 스테이징하지 않은 수정만 확인하려면요?',code,['git diff','git diff --staged','git log','git branch'],'git diff는 기본적으로 작업 폴더와 스테이징 영역의 차이를 보여 줘요.');
  }else if(is(/브랜치|PR 비교|Pull Request|병합|리뷰|충돌/)){
   ask('변경을 받아들일 대상 브랜치인 base는 무엇인가요?',`${name}에서 작업한 내용을 main에 반영하려고 해요.`,['main',name,'HEAD~1','origin'],'변경을 받는 쪽이 base이고 작업을 제공하는 브랜치가 head예요.');
   ask('리뷰 전에 현재 체크아웃한 브랜치 이름을 출력하려면요?',name+' 브랜치로 이동한 상태인지 확인해요.',['git branch --show-current','git tag','git remote -v','git diff --stat'],'--show-current는 현재 브랜치의 이름을 보여 줘요.');
  }else if(is(/자동 검사|Actions|작업의 의존성|워크플로|배포 자동화/)){
   num('두 작업이 순서대로 끝나는 데 필요한 최소 시간은 몇 분인가요?',`검사 ${a}분 → 성공 후 빌드 ${b}분\n대기 시간 없음`,c,'선행 작업이 끝나야 다음 작업을 시작하므로 두 시간을 더해요.',[a,b,a*b]);
  }
 }else if(k==='piServer'||k==='piOS'){
  if(k==='piOS'&&is(/보드와 운영체제|운영체제란/)){
   ask('실행 중인 프로그램에 메모리와 CPU 시간을 나눠 주는 것은 무엇일까요?',name+' 앱과 음악 재생기가 동시에 실행돼요.',['운영체제','HDMI 케이블','키보드','화면 밝기'],'운영체제가 여러 작업에 필요한 하드웨어 자원을 관리해요.');
  }else if(is(/서버의 역할|URL의 경로|경로 매칭|URL|호스트 이름|DNS|포트 번호|요청 한 줄|쿼리 매개|프록시|웹 서버와 HTTP|원격 컴퓨터|브라우저에서 파이|주소와 포트|요청 헤더|정적 파일|서버 시작|HTTP로 관측|첫 온실 서버/)&&!is(/절대 경로|셸의 경로/)){
   const url=`http://garden.example:${8000+a}/${name}?day=${b}`;
   ask('이 URL에서 경로 부분만 고르세요.',url,['/'+name,'garden.example',String(8000+a),'day='+b],'호스트와 포트 다음에 슬래시로 시작하며 물음표 앞에서 끝나는 부분이 이 경로예요.');
   num('이 요청의 목적지 포트는 몇 번인가요?',url,8000+a,'호스트 이름 뒤의 콜론 다음에 명시된 숫자가 포트예요.',[b,80,443]);
   ask('응답을 요청하는 클라이언트는 누구인가요?',`브라우저가 ${url} 주소의 자료를 Pi 웹 서버에 요청했어요.`,['브라우저','Pi의 웹 서버','자료가 든 파일','응답 본문'],'먼저 요청을 보내는 쪽이 클라이언트예요.');
  }else if(is(/응답 상태|없는 페이지|문서 생성|응답 본문|상태 충돌|백그라운드 작업|오류 응답|HTTP 상태/)){
   const paths=['요청한 공개 문서를 찾지 못했어요.','새 문서를 만들었고 생성이 완료됐어요.','처리는 성공했고 응답 본문을 보내지 않아요.','요청을 접수했지만 처리가 아직 끝나지 않았어요.'],codes=['404','201','204','202'];
   for(const h of [seed%4,(seed+1)%4])ask('HTTP 상태 코드 중 상황에 가장 알맞은 것은요?',name+' 문서 · '+paths[h],[codes[h],...codes.filter(x=>x!==codes[h])],['404는 대상 자원을 찾지 못했다는 의미예요.','201 Created는 자원이 새로 만들어졌음을 알려요.','204 No Content는 성공과 본문 없음을 함께 나타내요.','202 Accepted는 접수를 뜻하며 완료를 보장하지 않아요.'][h]);
  }else if(is(/페이지 단위|페이지 이동|일괄 처리|한 묶음|데이터 분할/)){
   num('전체 자료를 읽으려면 몇 묶음이 필요한가요?',`한 번에 ${a}건 · 전체 ${a*b+1}건`,b+1,'가득 찬 '+b+'묶음 외에 남은 한 건에도 별도 묶음이 필요해요.');
  }else if(is(/처리량|동시성|연결 풀|제한 시간|가용 시간|작업 예약|시간과 기간|재시도 간격|캐시 만료/)){
   num('첫 실행 뒤 '+b+'번째 재시도는 시작 후 몇 초인가요?',`0초에 최초 실행, 매번 ${a}초 간격으로 재시도\n실행 시간 무시`,a*b,'0초의 최초 실행을 제외하고 간격을 '+b+'번 더해요.',[c,a*(b+1),a]);
  }else if(k==='piOS'&&is(/폴더|절대 경로|작업 위치|실행 위치|셸|프롬프트|숨은 설정|대소문자 구분|공백이 든|파일 관리|OS 첫걸음|복사본/)){
   ask('현재 위치에서 한 단계 위로 이동하면 어디인가요?','현재 /home/pi/'+name+'\ncd ..',['/home/pi','/home','/home/pi/'+name,'/'],'..는 현재 폴더의 바로 위 폴더예요.');
   ask('현재 폴더 안의 파일을 절대 경로로 표현한 것은요?','현재 /home/pi\n파일 '+name+'.txt',['/home/pi/'+name+'.txt','./'+name+'.txt',name+'.txt','../'+name+'.txt'],'절대 경로는 루트인 /부터 파일까지 적어요.');
  }else if(is(/SQLite|집계 함수|그룹별 조건|테이블|무결성|SQL 집계/)){
   const code=`한 열 temp의 값　${a}, NULL, ${b}, NULL\n테이블명 data`;
   num('SELECT COUNT(temp) FROM data 의 결과는요?',code,2,'열 이름을 지정한 COUNT는 NULL을 제외하고 세어요.',[4,0,3]);
   num('SELECT SUM(temp) FROM data 의 결과는요?',code,c,'NULL을 제외한 두 값을 더해요.',[a,b,0]);
  }
 }else if(['arduino','pi','piCpp'].includes(k)){
  if(is(/버튼|눌림|디지털 입력|이벤트에 함수|입력 확인|NFC/)){
   const old=j%2?0:1,signal=[old,1,1,...Array(j).fill(1),0,1,0,1],events=3-old;
   num('미입력에서 입력으로 바뀐 횟수만 세면 몇 번인가요?',`0은 미입력, 1은 입력, 첫 값은 기준 상태\n${signal.join(' → ')}`,events,'바로 앞이 0이고 현재가 1인 쌍만 세어요. 연속한 1은 하나로 취급해요.',[1,4,5]);
   num('같은 기록에서 입력 상태였던 표본은 모두 몇 개인가요?',signal.join(' · ')+'\n1인 표본은 전부 세어요.',4+old+j,'이번에는 상태가 연달아 나타나도 각각 세어요.');
  }else if(is(/PWM|밝기|센서 범위|정규화|가변저항/)){
   const v=[10,20,25,50,75][seed%5];
   num('한 주기 중 HIGH 구간의 비율은 몇 퍼센트인가요?',`주기 20ms · HIGH ${v/5}ms`,v,'HIGH 시간 ÷ 한 주기의 시간 × 100으로 계산해요.',[100-v,v/5,100]);
   num('0부터 100까지의 입력을 0부터 200까지 선형 변환한 값은요?',`입력 ${v}`,2*v,'출력 범위의 폭이 입력 범위의 두 배이므로 2를 곱해요.',[v,0,100]);
  }else if(is(/LED|시작할 때|시간 단위|한 주기|시간과 상태|시간과 신호|타이머|경과 시간|표본 수집|주기|시각을 누적/)){
   num('켜기와 끄기 한 주기를 '+n+'번 마치면 몇 ms가 걸리나요?',`켜짐 ${a*10}ms → 꺼짐 ${b*10}ms\n다른 동작 시간은 제외`,c*10*n,'한 주기는 '+c*10+'ms예요. 여기에 반복 횟수를 곱해요.',[a*10*n,b*10*n,c*10]);
   num('첫 표본을 0초에 읽었어요. '+n+'번째 표본의 시각은 몇 초인가요?',`측정 간격 ${b}초`,(n-1)*b,'첫 번째 표본 전에는 기다리지 않으므로 간격은 표본 수보다 하나 적어요.',[n*b,b,n]);
  }else if(is(/바이트 순서|다중 바이트|온도 데이터|부호 있는 센서|비트에서/)){
   num('두 바이트로 표현한 부호 없는 수는 얼마인가요?',`상위 바이트 ${b}, 하위 바이트 ${a} · 십진수`,b*256+a,'상위 바이트를 8비트 왼쪽으로 옮기는 것은 256을 곱하는 것과 같아요.',[a*256+b,c,b*16+a]);
  }else if(k==='piCpp'&&is(/실행 파일|파이에서 C\+\+|메인 함수/)){
   ask('컴파일이 성공했을 때 현재 폴더에서 실행할 명령은요?',`g++ ${name}.cpp -o app`,['./app','./'+name+'.cpp','./'+name,'./app.cpp'],'-o 뒤의 app이 결과 파일 이름이에요. ./는 현재 폴더예요.');
  }else if(k==='pi'&&is(/스크립트 실행|라즈베리파이 시작|가상 환경/)){
   ask('현재 폴더의 파이썬 파일을 실행할 명령은요?',name+'.py',['python3 '+name+'.py','python3 '+name+'.cpp','cd '+name+'.py','pwd '+name+'.py'],'파이썬 인터프리터에 실제 파일명을 전달해요.');
  }
 }
 return out
};
