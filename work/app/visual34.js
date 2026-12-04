// Independent, deterministic teaching models. No learner code or host commands are run.
const Visual34=(()=>{
 const topic=(i)=>{
  const k=lang(),l=lessons()[i],title=l.topic||unit(Math.floor(i/5)),name=l.step3==null?l.title:title;
  const text=name+' '+title;
  const match=(pattern)=>pattern.test(text);
  if(k==='github'){
   if(match(/Actions|자동 검사|워크플로|테스트 행렬|작업의 의존/))return 'actions';
   if(match(/브랜치|리뷰|Pull Request|PR 비교|병합|공통 조상|충돌|리베이스/))return 'branchgit';
   if(match(/원격|푸시|내려받기|동기화/))return 'remote';
   if(match(/Git과 GitHub|저장소|커밋|스테이징|두 차이|Git으로 작업|작은 기록|인덱스|README|파일 편집/))return 'git';
   return '';
  }
  if(k==='piOS'){
   if(match(/파이프|출력과 덧붙이기|정렬과 중복|텍스트의 처음|로그 범위/))return 'pipe';
   if(match(/그래픽 화면|셸의 파일|프롬프트|폴더|절대 경로|공백이 든|디렉터리|편집과 실행|터미널과|OS 첫걸음|보드와 운영체제/))return 'shell';
   if(match(/Git으로/))return 'git';
  }
  if(match(/트랜잭션|한 단위로 처리|한 묶음으로 저장|SQLite 기록의 단위/))return 'transaction';
  if(match(/SQL 집계|집계 함수와|관계형 자료 집계|그룹별 조건|관측 일지|SQLite로 측정/))return 'sql';
  if(match(/캐시|Redis/) && k!=='github')return 'cache';
  if(match(/MQTT/))return 'mqtt';
  if(match(/HTTP|웹 서버|웹 앱 호스팅|리버스 프록시|정적 사이트|서버의 역할|응답 상태|없는 페이지|URL의 경로|요청 한 줄|브라우저에서 파이|정적 파일|개발 서버 시작|경로 매칭|API의 상태|Flask|프록시에서|요청 흐름 연결|쿼리 매개변수|요청 헤더|라우팅과 응답/))return 'http';
  if(k==='piServer'){
   if(match(/이름과 DNS|주소와 포트|내 컴퓨터와 원격|포트 충돌|여러 사이트/))return 'dns';
   if(match(/부하 시험|처리량|동시성|작업 접수|메시지 큐|백그라운드 작업|연결 풀/))return 'queue';
   return '';
  }
  if(match(/대기열|제한된 큐|유한 큐|생산자와 저장/))return 'queue';
  if(match(/스택으로|괄호 짝|괄호 검사/))return 'stack';
  if(match(/이진 탐색|정렬된 목록의 삽입/))return 'binary';
  if(match(/누적합|누적 합|구간 합|누적값과/))return 'prefix';
  if(match(/공유 상태|공유 카운터|잠금으로|원자 카운터|원자 연산|잠금 범위/))return 'counter';
  if(match(/경계값|검증과 경계|회귀 테스트|테스트의 범위|기대값과 실제값/))return 'test';
  if(k==='piOS')return '';
  if(['pi','piCpp','arduino'].includes(k)){
   if(match(/버튼|눌림/))return 'button';
   if(match(/PWM|자동 조명|조도에 따른/))return 'pwm';
   if(match(/서보|모터와 출력|모터와 소리/))return 'servo';
   if(match(/OLED/))return 'oled';
   if(match(/LCD|디스플레이/))return 'screen';
   if(match(/LED|보드가 명령|시작할 때와|핀과 전압|핀 이름|GPIO 번호|디지털 출력|가상 출력|첫 스케치/))return 'led';
   if(match(/표본 수집|표본 합산|표본 품질|평균|파이썬으로 센서 값 다루기|센서와 측정값/))return 'sensor';
   if(match(/NFC/))return 'nfc';
  }
  if(k==='cpp'&&match(/포인터를 가리키는/))return 'double';
  if(k==='cpp'&&match(/포인터|메모리의 방|주소를|주소 연산|별표로|참조 화살표|주소 안정성|끝을 나타내는 주소|비어 있는 참조|원본 빌리기/)&&!match(/두 포인터로/))return 'pointer';
  if(k==='cpp'&&match(/소유|소멸|객체 수명|동적 객체|수명과 누수|이동 후 객체/))return 'lifetime';
  if(k==='ts'&&match(/타입이 알려|불리언|초기값으로|타입 기초|여러 타입|typeof|타입 좁히기|타입 변환|JSON을 좁히기|타입 가드|데이터 검증|타입 추론/))return 'narrow';
  if(['js','ts'].includes(k)&&match(/Promise|이벤트 루프|비동기/))return 'async';
  if(k==='java'&&match(/HashSet/))return 'set';
  if(k==='java'&&match(/HashMap|해시 키/))return 'map';
  if(k==='java'&&match(/스트림의 지연|함수 합성|그룹별 집계/))return 'stream';
  if(k==='java'&&match(/클래스와|생성자|접근을 제한|객체 공유|정적 상태|재고 경계/))return 'object';
  if(match(/바이트와 문자|문자 인코딩|유니코드 문자/))return 'utf';
  if(match(/첫 화면|첫 문장|첫 파이썬|처음 실행|출력 줄|문장 경계|입력과 출력|사람의 지시|첫 스크립트|스트림으로 값|메인 함수에서|출력 사이/))return 'print';
  if(match(/나눗셈|나머지|몫과 남은/))return 'divide';
  if(match(/계산 순서|정수 계산|계산과 처리|계산을 맡기|계산 우선순위/))return 'math';
  if(match(/반복|횟수를 세는|순회하기|목록의 값 순회|동안$|for로|while과|range/) && !match(/반복자|반복 실행|반복 측정|반복 작업|반복 조회/))return 'loop';
  if(match(/배열|목록의 끝|목록 끝|목록과 위치|ArrayList|관측값 목록|커지는 벡터|데이터 모음/))return 'array';
  if(!match(/패턴 변수|조건 변수|동시 작업과 종료/) && match(/변수에|값에 이름|첫 코드와 변수|이름에 새 값|변수와|변수에는|값을 바꾸는|변수와 대입|초기값과 중괄호/))return 'value';
  if(match(/조건|참과 거짓|참거짓|비교 결과|if와|입력값에 따라|경계가 포함|여러 등급|들여쓰기로|둘 중 하나/) && !match(/조건부|불변 조건|조건 변수|타입 연산|제네릭|바닥 조건|코루틴|동적 계획법|실패 복구|배터리 관측|SPI와 UART/))return 'branch';
  if(match(/함수의 입력|함수와 반환|반환값|함수와 활용|단위를 바꾸는|결과를 주는 함수|메서드에 동작|return으로|함수가 돌려줄|함수의 매개변수/))return 'call';
  return '';
 };
 function scene(id,alt){
  const k=lang(),py=['start','py','pi'].includes(k),cpp=['cpp','piCpp','arduino'].includes(k),java=k==='java',ts=k==='ts',web=k==='js'||ts;
  const n=alt?4:2;
  const end=py?'':';',decl=(key,val)=>py?key+' = '+val:(cpp||java?'int ':'let ')+key+(ts?': number':'')+' = '+val+';';
  const print=x=>(py?'print('+x+')':java?'System.out.println('+x+')':web?'console.log('+x+')':k==='arduino'?'Serial.println('+x+')':'std::cout << '+x)+end;
  const model=(title,labels,rows,choices=null,code=null)=>({title,labels,rows,choices,code});
  const script=(title,labels,code,frames,choices)=>model(title,labels,frames,choices,code);
  const choose=['값 2','값 4'];
  switch(id){
   case 'print':{
    const a=alt?'둘':'하나',b=alt?'하나':'둘',sep=cpp&&k!=='arduino'?'':' ↵ ';
    return script('두 문장은 어떤 순서로 보일까요?',['다음 문장','지금까지의 출력'],[print('"'+a+'"'),print('"'+b+'"')],[
     [-1,['1행','비어 있음'],'두 문장을 위에서 아래로 실행해요. 따옴표 안의 글자가 출력 대상이에요.'],
     [0,['2행',a],'첫 번째 출력은 “'+a+'”예요. '+(sep?'출력 위치가 다음 줄로 이동해요.':'줄바꿈을 쓰지 않았으므로 같은 줄에 이어 써요.')],
     [1,['끝',a+sep+b],'이어 두 번째 문장을 실행해요. '+(sep?'↵ 기호는 줄이 바뀐 자리예요.':'두 단어 사이에 공백도 자동으로 생기지 않아요.')]
    ],['하나부터','둘부터']);
   }
   case 'value':return script('원래 값을 복사한 뒤 바꾸면',['a','b','출력'],[decl('a',n),decl('b','a'),'a = a + 3'+end,print('b')],[
    [0,[n,'—','—'],'a에 처음 값으로 '+n+'를 저장해요.'],[1,[n,n,'—'],'b도 지금 a가 가진 정숫값을 받아요.'],[2,[n+3,n,'—'],'오른쪽 식을 먼저 계산한 뒤 a에만 새 정수를 대입해요.'],[3,[n+3,n,n],'b를 출력하므로 a를 바꾸기 전의 값이 보여요.']
   ],choose);
   case 'math':return model('같은 숫자, 다른 계산 순서',['식','중간값','결과'],[
    [0,[alt?'(2 + 3) × 4':'2 + 3 × 4','—','—'],'어떤 부분부터 계산할지 찾아보세요.'],
    [1,[alt?'5 × 4':'2 + 12',alt?5:12,'—'],alt?'괄호 안의 덧셈을 먼저 계산해요.':'곱셈을 덧셈보다 먼저 계산해요.'],
    [2,[alt?'5 × 4':'2 + 12',alt?5:12,alt?20:14],'숫자의 순서가 같아도 괄호가 계산 순서를 바꿔요.']
   ],['괄호 없이','괄호 사용']);
   case 'divide':{
    const a=alt?10:8,v=Math.floor(a/3);
    return model('세 개씩 포장하면 몇 개가 남을까요?',['전체','묶음 수','남는 수'],[
     [0,[a,0,a],'사탕 '+a+'개를 세 개씩 묶어 볼게요.'],
     ...Array.from({length:v},(_,j)=>[1,[a,j+1,a-3*(j+1)],'한 묶음을 만들 때마다 포장하지 않은 사탕이 세 개씩 줄어요.']),
     [2,[a,v,a%3],a+' = 3 × '+v+' + '+a%3+'이에요. '+a+' % 3의 결과는 '+a%3+'이에요.']
    ],['8개','10개']);
   }
   case 'branch':{
    const a=alt?9:10,x=alt?0:1;
    return script('경계에서 달라지는 선택',['score','조건',py?'passed':'pass'],[decl('score',a),decl('pass',0),py?'if score >= 10:':'if (score >= 10) {','    pass'+(py?'ed':'')+' = 1'+end,...(py?[]:['}']),print(py?'passed':'pass')].map(t=>py?t.replace(/^pass /,'passed '):t),[
     [0,[a,'—','—'],'입력값을 기준인 10과 비교할 거예요.'],[1,[a,'—',0],'처음에는 통과 여부를 0으로 표시해요.'],[2,[a,alt?'거짓':'참',0],alt?'9는 10보다 작으므로 블록을 건너뛰어요.':'같은 값도 ≥에 포함되므로 블록 안으로 들어가요.'],
     ...(alt?[]:[[3,[a,'참',1],'통과 표시를 1로 바꿔요.']]),[py?4:5,[a,alt?'거짓':'참',x],'조건문을 지나면 출력값은 '+x+'이에요.']
    ],['점수 10','점수 9']);
   }
   case 'loop':{
    let s=0;
    const rows=[[0,[0,'—','—'],'합계를 0으로 시작해요.'],[1,[0,1,'—'],'1부터 '+n+'까지 차례로 더할 거예요.']];
    for(let j=1;j<=n;j++){rows.push([2,[s,j,'참'],j+'가 '+n+' 이하이므로 반복해요.'],[3,[s+j,j,'참'],s+' + '+j+'의 결과를 합계에 다시 저장해요.'],[4,[s+=j,j+1,'—'],'다음 수로 이동해 멈출 조건을 다시 확인해요.'])}
    rows.push([2,[s,n+1,'거짓'],'범위를 벗어나 반복을 끝내요.'],[py?5:6,[s,n+1,'거짓'],'반복이 끝난 뒤 한 번 출력한 합계는 '+s+'이에요.']);
    return script('한 번 돌 때마다 달라지는 합계',['total','i','조건'],[decl('total',0),decl('i',1),py?'while i <= '+n+':':'while (i <= '+n+') {','    total += i'+end,'    i += 1'+end,...(py?[]:['}']),print('total')],rows,['1부터 2','1부터 4']);
   }
   case 'array':{
    const j=alt?2:0,s=[3,6,9],after=s.slice();after[j]+=2;
    return script('번호로 한 칸만 고치기',['a[0]','a[1]','a[2]'],[py?'a = [3, 6, 9]':cpp?'int a[] = {3, 6, 9};':java?'int[] a = {3, 6, 9};':'const a = [3, 6, 9];','a['+j+'] += 2'+end,print('a['+j+']')],[[0,s,'첫 칸의 번호는 0이에요. 세 칸의 번호는 0, 1, 2예요.'],[1,after,'번호 '+j+'인 칸에만 2를 더하고 나머지는 그대로 둬요.'],[2,after,'같은 번호로 다시 읽으면 '+after[j]+'가 나와요.']],['첫 번째 칸','세 번째 칸']);
   }
   case 'call':return script('호출한 곳으로 결과가 돌아오기',['전달값','지역 변수 x','받은 값'],[py?'def twice(x):':web?'function twice(x'+(ts?': number':'')+') {':(java?'static ':'')+'int twice(int x) {','    return x * 2'+end,...(py?[]:['}']),decl('result','twice('+n+')'),print('result')],[[py?2:3,[n,'—','—'],'함수에 전달할 값은 '+n+'예요.'],[0,[n,n,'—'],'함수 안에서만 사용하는 이름 x가 이 값을 받아요.'],[1,[n,n,2*n],'두 배를 계산한 뒤 결과를 호출한 곳으로 돌려줘요.'],[py?3:4,[n,'—',2*n],'호출이 끝나면 지역 변수의 역할도 끝나요. result에 받은 값은 남아요.']],choose);

   case 'pointer':return script('주소는 그대로, 원본 값만 변경',['x · 가상 주소 100','p가 담은 주소','*p로 읽은 값'],[decl('x',n),'int* p = &x;','*p += 1;',print('x')],[
    [0,[n,'—','—'],'x의 주소를 설명을 위해 100으로 가정해요. 실제 주소는 실행 환경에 따라 달라요.'],[1,[n,'100 → x',n],'&x는 값이 저장된 위치예요. p에는 그 주소를 넣어요.'],[2,[n+1,'100 → x',n+1],'*p는 p가 가리키는 원본 x예요. 그 자리에 1을 더해요.'],[3,[n+1,'100 → x',n+1],'x와 *p가 나타내는 값은 모두 '+(n+1)+'입니다.']],choose);
   case 'double':return script('주소를 두 번 따라가기',['x','p','q'],['int x = 3;','int* p = &x;','int** q = &p;','**q = 9;'],[[0,[3,'—','—'],'먼저 숫자를 보관할 변수를 만들어요.'],[1,[3,'→ x','—'],'p가 x를 가리켜요.'],[2,[3,'→ x','→ p'],'q에서 한 번 따라간 *q는 p예요.'],[3,[9,'→ x','→ p'],'한 번 더 따라간 **q는 x라서 x의 값만 바뀌어요.']]);
   case 'narrow':return script('조건으로 가능한 타입 줄이기',['받은 값','현재 타입','출력'],['function show(x: string | number) {','  if (typeof x === "string") {','    console.log(x.length);','  } else {','    console.log(x + 1);','  }','}',alt?'show(10);':'show("10");'],[[7,[alt?'10':'"10"','—','—'],'따옴표를 붙이면 숫자 모양의 글자가 돼요.'],[0,[alt?'10':'"10"','string | number','—'],'함수 입구에서 두 타입 모두 허용해요.'],[1,[alt?'10':'"10"',alt?'number':'string','—'],'typeof 검사로 각 경로에서 가능한 타입을 좁혀요.'],[alt?4:2,[alt?'10':'"10"',alt?'number':'string',alt?11:2],alt?'숫자 10에 1을 더해요.':'문자열 "10"의 길이는 2예요.']],['문자열','숫자']);
   case 'async':return script('예약한 처리는 언제 실행될까요?',['현재 작업','대기 중','콘솔'],['console.log("A");','Promise.resolve().then(() => {','  console.log("B");','});','console.log("C");'],[[0,['첫 출력','—','A'],'먼저 A를 출력해요.'],[1,['예약','B','A'],'이미 완료된 Promise라도 then의 함수는 마이크로태스크로 예약해요.'],[4,['다음 출력','B','A C'],'현재 실행 중인 코드가 계속되어 C가 먼저 나와요.'],[2,['예약 처리','—','A C B'],'현재 작업의 호출 스택이 비면 예약한 함수가 B를 출력해요.']]);
   case 'map':return script('같은 키에 다시 기록하면',['red','blue','키 개수'],['var m = new java.util.HashMap<String,Integer>();','m.put("red", 1);','m.put("blue", 1);','m.put("red", 2);'],[[0,['—','—',0],'빈 맵부터 시작해요.'],[1,[1,'—',1],'첫 키와 값을 추가해요.'],[2,[1,1,2],'같은 값이어도 키가 다르면 따로 보관해요.'],[3,[2,1,2],'이미 있는 키라서 값만 바뀌고 키 수는 그대로예요.']]);
   case 'stream':return script('필요한 값이 생길 때까지',['처리 중','조건 통과','첫 결과'],['var s = java.util.stream.Stream.of(1, 2, 4)','    .filter(x -> x % 2 == 0);','var a = s.findFirst();'],[[0,['준비','—','—'],'세 숫자를 차례로 제공할 스트림을 만들어요.'],[1,['대기','—','—'],'중간 연산은 필터 규칙을 연결해요. 아직 각 숫자를 검사하지 않아요.'],[2,[1,'아니요','—'],'findFirst가 값을 요청해요. 첫 수 1은 홀수예요.'],[2,[2,'예',2],'순차 스트림에서 첫 짝수 2를 찾았으니 4를 확인할 필요가 없어요.']]);
   case 'binary':return model('정렬된 2, 5, 8, 9에서 찾기',['후보 구간','가운데 값','목표'],[[0,['[0, 4)',8,alt?7:5],'0부터 3번까지 네 칸이에요. 오른쪽 끝 번호 4는 제외해요.'],[1,['[0, 2)',5,alt?7:5],'목표가 8보다 작으므로 가운데와 그 오른쪽을 버려요.'],[2,[alt?'[2, 2)':'1번 칸',alt?'—':5,alt?7:5],alt?'7이 5보다 크므로 왼쪽을 버려요. 구간이 비어서 찾지 못했어요.':'현재 가운데인 1번 칸에서 5를 찾았어요.']],['5 찾기','7 찾기']);
   case 'test':return model('10 이상이면 통과하는 규칙',['입력','기대값','비교 결과'],[9,10,11].map(a=>[2,[a,a>=10?'통과':'미통과',alt&&a===10?'불일치':'일치'],a===10?(alt?'10 > 10은 거짓이에요. 경계에 딱 맞는 입력에서 실수가 드러나요.':'10 >= 10도 참이므로 경계를 포함해요.'):'경계의 '+(a<10?'바로 아래':'바로 위')+'에서 두 비교식은 같은 답을 내요.']),['올바른 식 ≥','잘못된 식 >']);
   case 'pwm':{
    const d=alt?3:1;
    return model('한 주기를 네 칸으로 나눠 보면',['시간 구간','핀 상태','한 주기 중 켜짐'],Array.from({length:4},(_,i)=>[1,[(i+1)+' / 4',i<d?'● HIGH':'○ LOW','▰'.repeat(d)+'▱'.repeat(4-d)],(i<d?'켜지는':'꺼지는')+' 구간이에요. 한 주기 중 '+d+'칸에서 신호가 높아서 듀티비는 '+d*25+'%예요. 밝기 체감은 비례하지 않을 수 있어요.']),['25%','75%']);
   }
   case 'http':return model('브라우저에서 서버로, 다시 화면으로',['브라우저','웹 서버','응답'],[
    [0,[alt?'/missing':'/garden','대기','—'],'주소에서 보고 싶은 페이지의 경로를 골라요.'],
    [1,['요청 중',alt?'GET /missing':'GET /garden','—'],'서버는 요청의 메서드와 경로를 보고 처리할 대상을 찾아요.'],
    [2,['대기 중',alt?'경로 없음':'페이지 있음',alt?'404':'200'],alt?'이 예제 서버에는 해당 페이지가 없어 404를 보내요.':'정상적으로 문서를 찾으면 200과 함께 본문을 보내요.'],
    [0,[alt?'없음 안내':'정원 화면','처리 완료',alt?'404':'200'],'브라우저는 받은 상태와 본문에 따라 화면을 보여 줘요.']
   ],['등록된 경로','없는 경로']);
   case 'button':return model('내부 풀업을 사용한 버튼',['버튼','입력 핀','눌림 판정'],[[0,['놓음','HIGH','아니요'],'버튼을 누르면 입력 핀과 GND가 이어지는 회로예요. 평소에는 풀업이 핀을 HIGH로 유지해요.'],[1,['누름','LOW','예'],'누르면 GND로 이어져 LOW가 돼요. 이 회로에서는 낮은 신호가 눌림이에요.'],[2,['놓음','HIGH','아니요'],'버튼에서 손을 떼면 HIGH로 돌아와요.']]);
  }
  const [title,labels,...rows]=flows[id];
  return model(title,labels.split('|'),rows.map(([at,states,why])=>[at,states.split('|'),why]));
 }
 // Illustrative flows use explicit state snapshots, not a simulated shell or live board.
 const flows={
 oled:['작은 화면에서 버퍼를 거쳐 그리기','변경한 점|화면 버퍼|OLED 표시',[0,'없음|○ ○ ○|○ ○ ○','세 점만 확대해 볼게요. 화면용 메모리에 그린 뒤 전송하는 방식을 가정해요.'],[1,'가운데|○ ● ○|○ ○ ○','가운데 점을 버퍼에 표시해요. 아직 기기로 보내지 않았어요.'],[2,'전송|○ ● ○|○ ● ○','버퍼를 화면에 보내면 실제 표시가 바뀌어요.']],
 set:['같은 값을 집합에 한 번 더 넣기','추가 요청|add 반환값|원소 개수',[0,'red|true|1','아직 없는 값을 넣어 원소가 하나 늘었어요.'],[1,'blue|true|2','다른 색을 추가했으니 개수가 늘어요.'],[2,'red|false|2','이미 있는 값을 다시 넣으면 집합은 바뀌지 않아요.']],
 git:['저장과 커밋 사이의 세 공간','작업 폴더|스테이징|최근 커밋',[0,'버전 2|버전 1|버전 1','파일을 고쳐 저장해도 아직 커밋할 내용은 그대로예요.'],[1,'버전 2|버전 2|버전 1','git add로 지금 내용을 커밋 후보에 넣어요.'],[0,'버전 3|버전 2|버전 1','같은 파일을 한 번 더 수정해도 후보가 저절로 바뀌지 않아요.'],[2,'버전 3|버전 2|버전 2','추가 지정 없이 git commit을 하면 후보에 담긴 버전 2가 기록돼요.']],
 branchgit:['두 갈래에서 한 이력으로','main|작업 브랜치|검토',[0,'A|—|—','처음에는 main이 커밋 A를 가리켜요.'],[1,'A|A|—','같은 커밋에서 새 브랜치를 만들어요.'],[1,'A|A → B|변경 제안','작업 브랜치에 B를 커밋하고 main으로 합치는 PR을 열어요.'],[2,'A → M|A → B|병합 완료','병합 커밋 방식에서는 A와 B를 부모로 둔 M이 main의 새 끝이 돼요.']],
 actions:['먼저 테스트, 성공한 뒤 빌드','이벤트|테스트|빌드',[0,'push|대기|대기','push가 동작 조건인 워크플로를 가정해요.'],[1,'접수|실행 중|대기','빌드 작업은 needs로 테스트 작업에 의존해요.'],[2,'접수|성공|실행 중','테스트가 성공했으므로 빌드가 시작돼요. 기본 조건에서 테스트가 실패하면 빌드는 건너뛰어요.']],
 remote:['가져오기와 합치기 구별','원격 main|origin/main|내 main',[0,'A → B|A|A','원격 저장소에 새 커밋 B가 생겼어요.'],[1,'A → B|A → B|A','git fetch로 원격 추적 브랜치를 갱신해도 내 main은 그대로예요.'],[2,'A → B|A → B|A → B','내 main에 다른 커밋이 없는 이 예에서는 빨리 감기 병합으로 B까지 이동해요.']],
 shell:['현재 위치를 바꾸는 cd','명령|현재 위치|끝 폴더',[1,'pwd|/home/demo|demo','pwd로 현재 경로를 확인해요. 이미 lab 폴더가 있다고 가정해요.'],[1,'cd lab|/home/demo/lab|lab','현재 폴더 아래에서 lab을 찾아 이동해요.'],[1,'cd ..|/home/demo|demo','두 점은 한 단계 위의 폴더를 뜻해요.']],
 pipe:['한 명령의 출력을 다음 입력으로','입력 행|sort|uniq -c',[0,'B, A, B|—|—','세 줄이 순서대로 들어와요.'],[1,'B, A, B|A, B, B|—','sort가 같은 값을 이웃하게 만들어요. 파이프 기호 | 로 다음 명령에 보내요.'],[2,'B, A, B|A, B, B|1 A, 2 B','uniq -c가 연달아 나온 같은 줄을 묶어 개수를 세요.']],
 dns:['호스트 이름과 포트의 역할','이름|DNS 결과|대상 포트',[0,'lab.example|—|—','로컬 실습용 이름이 설정된 예시예요.'],[1,'lab.example|192.0.2.8|—','DNS로 이름에 해당하는 IP 주소를 찾아요. 이 주소는 설명용이에요.'],[2,'lab.example|192.0.2.8|8080','주소창에 적은 :8080은 같은 컴퓨터 안에서 접속할 서비스의 포트예요.']],
 queue:['먼저 도착한 항목부터 처리','도착|대기열 앞 → 뒤|처리 중',[0,'A|A|—','처리할 항목 A를 줄 맨 뒤에 넣어요.'],[1,'B|A → B|—','나중에 도착한 B가 A 뒤에 서요.'],[2,'—|B|A','처리기가 맨 앞의 A를 가져가요.'],[2,'—|비어 있음|B','A를 마치면 다음 차례인 B를 가져가요.']],
 stack:['괄호가 닫히는 순서','읽은 기호|스택 아래 → 위|판정',[0,'(|(|보관','여는 괄호를 맨 위에 쌓아요.'],[1,'[|( [|보관','새 여는 괄호를 그 위에 쌓아요.'],[1,']|(|한 쌍 완성','맨 위의 대괄호를 먼저 꺼내요.'],[2,')|비어 있음|짝이 맞음','마지막 소괄호를 꺼내면 남은 괄호가 없어요.']],
 prefix:['중간 구간만 남기는 뺄셈','입력|누적 합|결과',[0,'3, 2, 5|0|—','앞에서 0개의 합은 0이에요.'],[1,'3, 2, 5|0, 3, 5, 10|—','왼쪽부터 다음 수를 하나씩 더해 기록해요.'],[2,'3, 2, 5|10 − 3|7','세 개의 합에서 첫 수의 합을 빼면 마지막 두 수만 남아요.']],
 counter:['두 작업이 카운터를 함께 쓸 때','작업 A|작업 B|공유 값',[0,'잠금 획득|대기|0','두 작업이 같은 잠금을 사용한다고 가정해요.'],[2,'1 저장 후 해제|대기|1','A가 값을 읽고 더해 저장할 때까지 B는 기다려요.'],[1,'완료|잠금 획득|1','B가 A의 새 값을 읽어요.'],[2,'완료|2 저장 후 해제|2','두 증가가 모두 반영돼요. 이 예에서는 읽기와 쓰기 전체를 잠가요.']],
 lifetime:['한 자원의 소유권 넘기기','소유자 a|소유자 b|객체',[0,'소유|비어 있음|생성','unique_ptr인 a가 객체 하나를 관리해요.'],[1,'비어 있음|소유|유지','b = std::move(a)로 소유권을 넘겨요. 객체 자체는 그대로예요.'],[2,'비어 있음|비어 있음|소멸','b.reset()으로 소유하던 객체를 정리해요.']],
 object:['같은 클래스에서 만든 두 객체','작업|장바구니 A|장바구니 B',[0,'생성|0개|0개','각 장바구니에는 별개의 인스턴스 필드가 있어요.'],[1,'A에 추가|1개|0개','A의 개수만 증가해요.'],[2,'B에 두 개 추가|1개|2개','같은 클래스로 만들었어도 두 객체의 상태는 독립적이에요.']],
 utf:['글자와 UTF-8 저장 크기','읽은 글자|바이트 수|누적 크기',[0,'A|1|1','영문 A는 UTF-8에서 한 바이트예요.'],[1,'한|3|4','한글 한 음절 “한”은 세 바이트를 써요.'],[2,'!|1|5','A한!은 세 글자지만 UTF-8로 저장하면 다섯 바이트예요.']],
 transaction:['두 변경을 한 묶음으로 저장','장부 A|장부 B|상태',[2,'5|3|시작','A에서 B로 2를 옮길 거예요.'],[0,'3|3|변경 중','먼저 A에서 2를 빼요. 아직 확정하지 않았어요.'],[1,'3|5|변경 중','B에 2를 더해요. 이때까지 취소하면 처음 상태로 되돌릴 수 있어요.'],[2,'3|5|커밋','두 변경을 함께 확정해요.']],
 sql:['누락된 측정값이 있을 때의 평균','읽은 값|합계|유효 개수',[0,'10|10|1','숫자 10을 반영해요.'],[1,'NULL|10|1','AVG는 NULL을 합계와 개수 모두에서 빼요.'],[2,'20|30|2','평균은 30을 유효한 두 값의 개수로 나눈 15예요.']],
 cache:['같은 값을 두 번 요청하면','요청|캐시|원본 조회 횟수',[0,'첫 요청|비어 있음|0','아직 저장된 데이터가 없어요.'],[2,'조회|값 21 저장|1','원본에서 읽은 값을 잠시 보관해요.'],[1,'두 번째|값 21 반환|1','유효 시간 안에 같은 키로 요청하면 다시 조회할 필요가 없어요.']],
 mqtt:['온도를 구독 화면까지 보내기','온도계|브로커|대시보드',[2,'대기|구독 등록|room/temp','먼저 화면이 온도 주제를 구독해요.'],[0,'22 °C|수신|대기','온도계가 같은 주제에 값을 발행해요.'],[1,'22 °C|전달|22 °C','브로커가 주제가 맞는 구독자에게 값을 보내요.']],
 led:['출력 한 번으로 불빛 바꾸기','프로그램|출력 신호|LED',[0,'출력 준비|LOW|○ 꺼짐','신호가 높을 때 켜지는 가상 LED를 사용해요.'],[1,'켜기|HIGH|● 켜짐','출력을 높이면 LED가 켜져요.'],[2,'대기|HIGH|● 켜짐','다음 명령까지 출력 상태가 유지돼요.'],[1,'끄기|LOW|○ 꺼짐','출력을 낮추면 불빛이 꺼져요.']],
 servo:['서보의 목표각을 범위 안으로','요청|제한한 값|목표각',[0,'−10°|0°|0°','이 가상 서보의 허용 범위는 0도부터 180도예요.'],[1,'90°|90°|90°','범위 안의 값은 그대로 전달해요.'],[2,'210°|180°|180°','최댓값을 넘는 요청은 180도로 제한해요. 실제 도달 각도는 장치에 따라 달라요.']],
 screen:['짧은 글자로 바꿀 때 남는 칸','표시 명령|문자 칸|화면',[0,'123|1 2 3|123','문자 LCD의 첫 칸부터 세 자리를 썼어요.'],[1,'9|9 2 3|923','처음 한 칸만 덮으면 이전 두 자리가 남아요.'],[2,'9와 공백 두 칸|9 _ _|9','남는 칸에 공백까지 써서 지워요.']],
 sensor:['최근 세 표본만 평균 내기','새 표본|최근 세 값|평균',[0,'6|6|6','지금까지 모인 값으로 시작해요.'],[1,'8|6, 8|7','둘을 더한 뒤 2로 나눠요.'],[2,'10|6, 8, 10|8','세 값의 평균을 구해요.'],[1,'12|8, 10, 12|10','가장 오래된 6은 빼고 새 표본 12를 넣어요.']],
 nfc:['태그 한 번을 한 건으로 세기','읽은 태그|직전 상태|누적 횟수',[0,'A|없음|1','새 태그를 처음 발견했어요.'],[1,'A|A|1','같은 태그가 계속 보이면 한 건으로 유지해요.'],[2,'없음|A|1','태그가 떨어졌다는 상태를 기록해요.'],[0,'A|없음|2','다시 나타나면 새로운 한 건으로 세요.']]
 };

 function html(i){
  const id=topic(i);if(!id)return '';
  const m=scene(id,false);
  return `<article class="vis34" data-scene="${id}" aria-label="관련 예제 단계별 시각화"><div class="vtop34"><small>관련 예제 · 단계별 시각화</small><span class="vcount34"></span></div><h2>${safe(m.title)}</h2>
  ${m.choices?'<div class="vchoice34">'+m.choices.map((name,n)=>'<button type="button" aria-pressed="'+(!n)+'">'+safe(name)+'</button>').join('')+'</div>':''}
  <div class="vcode34"></div><div class="vcells34"></div><p class="vwhy34" aria-live="polite"></p>
  <input type="range" aria-label="예제 진행 단계" min="0" value="0" step="1">
  <div class="vbtn34"><button type="button" class="vplay34">▶ 재생</button><button type="button" class="vprev34">이전</button><button type="button" class="vnext34">다음</button></div></article>`;
 }
 let cancel=()=>{};
 function mount(){
  cancel();
  const box=document.querySelector('.read33 .vis34');if(!box)return;
  const get=q=>box.querySelector(q),list=q=>[...box.querySelectorAll(q)];
  const input=get('input'),prev=get('.vprev34'),next=get('.vnext34'),play=get('.vplay34'),tabs=list('.vchoice34 button');
  let m,i=0,timer=0;
  const stop=()=>{clearInterval(timer);timer=0;play.textContent=i===m.rows.length-1?'↻ 다시 재생':'▶ 재생'};
  cancel=stop;
  function show(v){
   if(!box.isConnected){stop();return}
   const before=m.rows[i]?.[1];i=Math.max(0,Math.min(m.rows.length-1,v));const [index,values,why]=m.rows[i];
   list('.vcode34 div').forEach((el,j)=>el.classList.toggle('current',j===index));
   list('.vcells34>div').forEach((el,j)=>{
    const diff=before?.[j]!==values[j],hot=m.code?diff||i===0:j===index;
    el.classList.toggle('hot',hot);
    const out=el.querySelector('b');
    if(out.textContent!==String(values[j])){out.textContent=values[j];if(diff&&!matchMedia('(prefers-reduced-motion: reduce)').matches)out.animate?.([{opacity:.2,transform:'translateY(-4px)'},{opacity:1,transform:'translateY(0)'}],{duration:250})}
   });
   get('.vwhy34').textContent=why;get('.vcount34').textContent=(i+1)+' / '+m.rows.length+' 단계';
   input.value=i;input.setAttribute('aria-valuetext',get('.vcount34').textContent);
   prev.disabled=i===0;next.disabled=i===m.rows.length-1;
   if(next.disabled||!timer)stop()
  }
  function reset(alt=false){
   m=scene(box.dataset.scene,alt);stop();i=0;
   tabs.forEach((b,j)=>b.setAttribute('aria-pressed',String(j===Number(alt))));
   get('.vcode34').innerHTML=(m.code||[]).map((t,j)=>'<div><span>'+(j+1)+'</span><code>'+safe(t)+'</code></div>').join('');
   get('.vcells34').innerHTML=m.labels.map(t=>'<div><span>'+safe(t)+'</span><b></b></div>').join('');
   input.max=m.rows.length-1;show(0)
  }
  tabs.forEach((b,j)=>b.onclick=()=>reset(!!j));
  input.oninput=()=>{stop();show(+input.value)};
  prev.onclick=()=>{stop();show(i-1)};next.onclick=()=>{stop();show(i+1)};
  play.onclick=()=>{
   if(timer)return stop();
   if(next.disabled)show(0);
   play.textContent='Ⅱ 일시 정지';
   timer=setInterval(()=>show(i+1),2400)
  };
  reset()
 }
 return {html,mount}
})();

