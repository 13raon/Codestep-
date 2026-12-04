// Stable Korean headwords double as saved bookmark keys. Each row contains
// a headword, alternative spellings, a definition and a concrete example.
const Glossary34=(()=>{
 const items=[],groups=[];
 function group(name,raw){
  groups.push(name);
  for(const row of raw.trim().split('\n')){
   const [word,aliases,definition,example]=row.split('§');
   items.push({word,names:[word,...aliases.split('|')],definition,example,group:name})
  }
 }
 group('첫걸음',`
프로그램§program§컴퓨터가 어떤 일을 수행하도록 정해 놓은 명령의 묶음이에요.§값 두 개를 입력받아 합을 출력하는 계산기도 프로그램이에요.
코드§소스 코드|source code§컴퓨터가 수행할 일을 프로그래밍 언어의 규칙에 맞게 적은 글이에요.§Python에서 print(7)은 숫자 7을 표시하라는 코드예요.
CPU§중앙 처리 장치|processor§명령을 읽고 계산하거나 흐름을 바꾸는 부품이에요.§두 수를 더하는 프로그램을 실행할 때 CPU가 덧셈을 처리해요.
메모리§memory|RAM§실행 중인 프로그램이 현재 필요한 값과 명령을 두는 공간이에요.§작성 중인 글을 파일로 저장하지 않고 전원을 끄면 RAM에만 있던 내용은 사라져요.
비트§bit§0 또는 1 중 하나를 담는 정보의 단위예요.§비트 두 개로 00, 01, 10, 11을 구별해요.
바이트§byte§일반적으로 비트 여덟 개를 묶은 크기예요.§UTF-8에서 A는 1바이트, 한은 3바이트예요.
인코딩§encoding|UTF-8§문자 등의 정보를 일정한 규칙에 따라 다른 표현으로 바꾸는 일이에요.§UTF-8은 글자를 파일에 저장할 바이트로 바꾸는 규칙이에요.
컴파일러§compiler|컴파일|compile§소스 코드를 검사하고 기계어나 다른 형식의 코드로 바꾸는 도구예요.§javac는 Main.java를 읽고 JVM이 실행할 Main.class를 만들어요.
인터프리터§interpreter§코드나 중간 명령을 읽어 실행하는 프로그램이에요.§일반적인 Python 실행 환경은 소스 코드를 바이트코드로 바꾸고 이를 해석해요.
콘솔§console§프로그램이 메시지를 보여 주거나 사용자가 글자로 입력할 수 있는 공간이에요.§JavaScript의 console.log(3 + 2)는 콘솔에 5를 남겨요.
표준 입력§stdin|standard input§프로그램이 기본으로 입력을 받는 통로예요.§Python의 input()은 표준 입력에서 한 줄을 읽어요.
표준 출력§stdout|standard output§프로그램이 기본으로 결과를 보내는 통로예요.§채점기에 12만 보내야 한다면 Python에서 print(12)를 써요.
주석§comment§사람이 읽도록 남기는 메모예요. 일반적인 주석은 실행할 명령에서 제외돼요.§Python에서 # 다음에 계산 이유를 적을 수 있어요.
문법§syntax§언어마다 정해 놓은 코드 작성 규칙이에요.§Python에서 if 조건 다음에 콜론을 빠뜨리면 문법 오류가 나요.
디버깅§debugging|디버거|debugger§예상과 실제 동작이 달라지는 지점을 찾아 원인을 고치는 과정이에요.§가격 계산이 틀리면 입력과 할인 직후의 값을 차례로 살펴봐요.
중단점§breakpoint§실행이나 기록 재생을 멈추고 상태를 살펴볼 위치예요.§반복문 안에 중단점을 두고 매번 합계가 얼마나 바뀌는지 확인해요.
테스트 케이스§test case|테스트케이스§특정 조건에서 동작을 확인하기 위한 입력과 기대 결과의 묶음이에요.§절댓값 함수에 -4를 넣었을 때 4가 나오는지 확인해요.
경계값§boundary value§결과가 달라지는 기준이나 그 바로 근처의 값이에요.§10세부터 입장할 때 9세, 10세, 11세를 각각 시험해요.
`);
 group('기본 문법',`
변수§variable§값을 나중에 다시 사용하도록 붙인 이름이에요. 새 값을 대입하면 그 이름으로 읽는 값이 바뀌어요.§score = 3 다음에 score = score + 2를 실행하면 score는 5예요.
상수§constant|const§한번 정한 값을 다시 대입할 수 없게 정한 이름이나 변하지 않는 값이에요.§JavaScript의 const tax = 0.1은 tax에 다른 값을 다시 대입할 수 없어요.
초기화§initialization|초깃값|초기값§변수나 객체를 처음 사용할 수 있는 상태로 만드는 과정이에요.§합계를 계산하기 전에 int sum = 0으로 시작해요.
대입§assignment|할당문§오른쪽 식의 결과를 왼쪽 대상에 저장하거나 연결하는 동작이에요.§x가 4일 때 x = x + 1을 실행하면 x는 5가 돼요.
자료형§타입|data type|type§값의 종류와 그 값에 적용할 수 있는 연산을 정하는 분류예요.§Python에서 숫자 3 + 2는 5이고 문자열 "3" + "2"는 "32"예요.
정수§integer|int§소수 부분이 없는 수예요. 표현할 수 있는 범위는 언어와 자료형에 따라 달라요.§-3, 0, 25는 모두 정수예요.
부동소수점§실수형|floating point|float|double§유효 숫자와 지수로 수를 표현해요. 일부 소수는 근삿값으로 저장돼요.§Python에서 0.1 + 0.2는 정확히 0.3과 같지 않아요.
문자열§string|str§문자를 순서대로 묶은 값이에요. 숫자로만 보여도 따옴표 안에서는 글자로 다룰 수 있어요.§Python에서 "12" + "3"은 "123"이에요.
불리언§불린|논리값|논리형|boolean|bool§참과 거짓 두 값 중 하나를 나타내는 자료형이에요.§Python에서 7 > 2를 계산하면 True가 돼요.
형 변환§타입 변환|형변환|casting|type conversion§값을 다른 자료형으로 바꾸는 일이에요. 변환할 때 일부 정보가 사라질 수 있어요.§Python에서 int("007")은 정수 7이 돼요.
연산자§operator§하나 이상의 값에 어떤 계산을 할지 나타내는 기호나 단어예요.§7 % 3에서 %는 나머지를 구해 1을 돌려줘요.
표현식§expression§계산하면 하나의 값이 되는 코드 조각이에요.§price가 5라면 price * 3이라는 표현식의 값은 15예요.
조건문§조건 분기|if|else§조건이 참인지 거짓인지에 따라 실행할 코드를 고르는 문장이에요.§잔액이 가격 이상이면 결제하고 그 외에는 부족하다고 알려요.
반복문§loop|while|for§조건이 유지되거나 처리할 값이 남아 있는 동안 코드를 되풀이해요.§Python의 for i in range(3)은 i가 0, 1, 2일 때 한 번씩 실행돼요.
배열§array§여러 원소를 순서대로 모아 위치 번호로 읽거나 바꿀 수 있는 자료구조예요.§Java에서 int[] a = {4, 7}이면 a[1]은 7이에요.
인덱스§index|첨자§순서가 있는 데이터에서 원소의 위치를 지정하는 번호예요. 데이터베이스에서는 빠른 조회를 돕는 별도 구조를 뜻해요.§[8, 3, 5]에서 인덱스 0의 값은 8이에요.
함수§function|def§반복해서 사용할 작업에 이름을 붙이거나 하나의 값처럼 묶은 코드예요.§두 배를 구하는 twice 함수를 만들면 twice(4)로 8을 얻을 수 있어요.
매개변수§parameter|매개 변수§함수를 정의할 때 전달받을 값을 가리키는 이름이에요.§Python에서 def twice(x)로 정의하면 x가 매개변수예요.
인수§argument|인자§함수나 명령을 호출할 때 실제로 전달하는 값이에요.§twice(4)를 호출하면 4가 인수예요.
반환값§반환 값|return value|return§함수가 작업을 끝내고 호출한 곳에 돌려주는 값이에요.§함수가 return 7을 실행하면 호출한 곳에서 결과인 7을 사용할 수 있어요.
스코프§유효 범위|scope§변수 등의 이름을 사용할 수 있는 코드의 범위예요.§함수 안의 지역 변수는 일반적으로 그 함수 바깥에서 바로 읽을 수 없어요.
재귀§recursion|재귀 호출§함수가 더 작은 문제를 풀기 위해 자신을 다시 호출하는 방식이에요. 멈출 조건이 필요해요.§양의 정수의 합을 구할 때 sum(3)을 3 + sum(2)로 나누고 sum(0)에서 0을 돌려줘요.
예외§exception|throw|try|catch§실행 중 정상 흐름을 계속하기 어려운 상황을 호출한 쪽에 전달하는 방식이에요.§Python에서 int("봄")은 정수로 바꿀 수 없어 ValueError를 발생시켜요.
`);
 group('객체와 메모리',`
클래스§class§어떤 데이터를 담고 어떤 동작을 할지 정의하는 틀이에요.§통장 클래스에는 잔액을 나타내는 필드와 입금 메서드를 둘 수 있어요.
객체§object|인스턴스|instance§프로그램에서 하나의 대상으로 다루는 값이에요. 클래스에서 만든 개별 객체를 인스턴스라고 불러요.§통장 클래스에서 만든 두 통장은 서로 다른 잔액을 가질 수 있어요.
메서드§method|메소드§클래스나 객체에 속하는 함수예요.§Java에서 "abc".length()를 호출하면 글자의 UTF-16 코드 단위 수인 3을 얻어요.
생성자§constructor§객체를 만들 때 초기 상태를 설정하는 특별한 코드예요.§새 통장을 만들면서 생성자에서 잔액을 0으로 정할 수 있어요.
상속§inheritance|extends§기존 클래스의 성질이나 동작을 새 클래스에서 이어받는 방법이에요.§동물 클래스를 상속한 강아지 클래스가 소리 내기 동작을 새로 정의할 수 있어요.
인터페이스§interface§사용하는 쪽에서 어떤 기능을 기대할 수 있는지 정한 약속이에요.§여러 결제 수단이 같은 pay 메서드를 제공하면 주문 코드는 같은 방식으로 결제를 요청할 수 있어요.
다형성§polymorphism§같은 호출이라도 실제 대상에 따라 다른 동작을 하게 하는 성질이에요.§여러 도형에 area()를 호출하면 원과 사각형이 각각 다른 공식으로 넓이를 구해요.
캡슐화§encapsulation§데이터와 이를 다루는 동작을 묶고 내부 상태를 변경하는 경로를 제한해요.§잔액을 직접 고치지 못하게 하고 출금 메서드에서 금액을 검사해요.
제네릭§제네릭스|generics|generic§여러 자료형을 다룰 코드를 한 번 정의하고 사용할 때 타입을 지정하거나 추론해요.§Java의 List<String>에는 문자열을 원소로 넣어요.
자바 가상 머신§JVM|Java Virtual Machine§컴파일된 Java 바이트코드를 읽고 실행하는 환경이에요.§java Main 명령으로 JVM이 Main 클래스의 main 메서드를 실행해요.
가비지 컬렉션§GC|garbage collection§더 이상 사용 가능한 참조로 도달할 수 없는 객체의 메모리를 실행 환경이 회수하는 일이에요.§Java에서 임시 목록을 가리키는 참조가 모두 사라지면 회수 대상이 될 수 있어요.
메모리 주소§memory address|주소값§메모리에서 특정 위치를 가리키는 값이에요.§C++에서 일반적인 int 변수 x에 &x를 쓰면 x가 있는 주소를 얻어요.
포인터§pointer§C++에서 객체나 함수의 위치를 가리키거나 아무것도 가리키지 않는 값을 담을 수 있는 타입이에요.§int x = 7; int* p = &x; 다음에 p는 x를 가리켜요.
역참조§dereference§포인터가 가리키는 실제 대상에 접근하는 연산이에요. 대상이 유효한지 먼저 확인해요.§C++에서 p가 x를 가리킬 때 *p = 9를 실행하면 x도 9가 돼요.
널 포인터§nullptr|null pointer§유효한 객체나 함수를 가리키지 않는 포인터예요. 역참조하면 안 돼요.§C++에서 int* p = nullptr로 아직 대상이 없다고 표시할 수 있어요.
참조자§참조형 변수|reference§C++에서 기존 객체 등에 다른 이름을 연결하는 방식이에요.§int x = 2; int& r = x; 다음에 r = 5를 실행하면 x가 5가 돼요.
동적 할당§동적 메모리 할당|dynamic allocation§프로그램 실행 중 필요한 만큼 메모리를 확보하는 일이에요.§C++에서 입력받은 개수 n으로 std::vector<int> a(n)을 만들 수 있어요.
메모리 누수§memory leak§필요 없어진 메모리를 돌려주지 못하고 계속 차지하는 문제예요.§할당한 공간의 유일한 주소를 해제하지 않고 잃어버리면 누수가 생길 수 있어요.
스마트 포인터§smart pointer|unique_ptr|shared_ptr§가리키는 대상의 소유권과 정리를 관리하는 C++ 객체예요.§std::unique_ptr은 한 번에 한 소유자가 대상을 관리하도록 해요.
RAII§자원 획득은 초기화|Resource Acquisition Is Initialization§자원 사용 기간을 객체 수명에 묶어 소멸할 때 자동으로 정리하는 C++ 방식이에요.§지역 파일 스트림 객체는 범위를 벗어나 소멸할 때 파일을 닫아요.
템플릿§template§타입이나 상수 등을 매개변수로 받아 구체적인 코드를 만드는 C++ 문법이에요.§std::vector<int>와 std::vector<double>은 같은 클래스 템플릿을 사용해요.
`);
 group('자료구조와 알고리즘',`
알고리즘§algorithm§문제를 해결하기 위한 명확한 처리 순서예요.§가장 큰 값을 찾으려면 현재 최댓값과 다음 원소를 차례로 비교해요.
시간 복잡도§시간복잡도|time complexity|빅오§입력 크기에 따라 필요한 연산 횟수가 어떻게 늘어나는지 나타내요.§원소 n개를 한 번씩 검사하면 검사 횟수는 n에 비례해 O(n)이에요.
자료구조§자료 구조|data structure§원하는 작업을 효율적으로 처리하도록 값을 조직하는 방법이에요.§먼저 온 손님부터 처리하려면 큐를 사용할 수 있어요.
리스트§list§원소의 순서를 유지하는 자료구조예요. Python의 리스트는 크기를 바꿀 수 있어요.§Python에서 a = [3] 다음에 a.append(5)를 실행하면 [3, 5]가 돼요.
튜플§tuple§Python에서 원소를 교체하거나 추가할 수 없는 순서 있는 묶음이에요.§좌표를 (3, 5)로 묶으면 두 숫자를 함께 전달할 수 있어요.
딕셔너리§dictionary|dict§Python에서 키로 값을 찾아 쓰는 자료구조예요.§scores = {"민": 90}일 때 scores["민"]은 90이에요.
집합§set§중복되는 원소를 한 번만 저장하는 자료구조예요.§Python에서 set([2, 2, 3])의 원소 수는 2예요.
스택§stack|LIFO§마지막에 넣은 값을 가장 먼저 꺼내는 구조예요.§실행 취소를 한 번 누르면 가장 최근 작업부터 되돌려요.
큐§queue|FIFO§먼저 넣은 값을 먼저 꺼내는 구조예요.§A, B 순서로 대기열에 넣으면 A가 먼저 나와요.
연결 리스트§linked list|연결리스트§각 노드가 값과 다음 노드로 가는 연결을 담는 자료구조예요.§A 다음에 B가 있을 때 A와 B 사이에 새 노드 C를 연결할 수 있어요.
해시 테이블§hash table|해시맵|HashMap§키에서 계산한 해시값으로 저장 위치의 후보를 정하고 실제 키를 비교해요.§이름을 키로 삼아 주소록에서 전화번호를 찾아요.
이진 탐색§binary search|이분 탐색§정렬된 값의 중앙을 확인하고 후보 범위를 절반씩 줄여요.§[1, 4, 7]에서 7을 찾을 때 4보다 작은 쪽을 제외해요.
정렬§sorting|sort§기준에 따라 값의 순서를 재배치하는 일이에요.§[5, 2, 4]를 오름차순으로 정렬하면 [2, 4, 5]예요.
동적 계획법§dynamic programming|DP§반복되는 작은 문제의 답을 저장해 더 큰 문제를 해결하는 방법이에요.§계단을 한 칸 또는 두 칸씩 오를 때 앞 두 칸의 경우의 수를 더해 다음 값을 구해요.
`);
 group('Python과 웹 언어',`
들여쓰기§indentation|indent§줄 앞에 공백을 넣어 코드의 포함 관계를 표시해요. Python에서는 문법의 일부예요.§Python에서 조건이 참일 때만 실행할 줄은 if 아래에서 한 단계 들여써요.
슬라이싱§slicing|슬라이스§연속된 값에서 시작과 끝 위치 등을 정해 일부를 가져와요.§Python에서 "code"[1:3]은 인덱스 1과 2의 글자인 "od"예요.
이터레이터§iterator|반복자§다음 값을 하나씩 꺼낼 수 있고 끝에 도달했는지 알려 주는 객체예요.§Python에서 it = iter([3, 7]) 다음에 next(it)를 호출하면 3이 나와요.
제너레이터§generator|yield§값을 하나 내보낸 뒤 실행을 멈췄다가 다음 요청에 이어서 실행할 수 있어요.§Python 함수가 yield 3 다음에 yield 7을 수행하면 두 값을 차례로 받아요.
모듈§module|import§소프트웨어에서는 다시 사용할 코드를 모아 놓은 단위예요. 전자회로에서는 특정 기능을 묶은 부품을 가리키기도 해요.§Python에서 import math를 실행하면 math.sqrt(9)로 제곱근을 구할 수 있어요.
가상 환경§virtual environment|venv|가상환경§프로젝트마다 사용할 Python 패키지와 버전을 분리하는 환경이에요.§두 프로젝트가 서로 다른 버전의 같은 패키지를 쓸 수 있어요.
콜백§callback|콜백 함수§다른 코드에 전달해 특정 시점에 호출하게 하는 함수예요.§버튼을 누를 때 색을 바꾸는 함수를 클릭 이벤트에 등록해요.
클로저§closure§함수와 그 함수가 정의된 곳의 변수에 접근할 수 있는 환경을 함께 가리켜요.§호출 횟수를 세는 내부 함수는 바깥 함수가 끝나도 횟수 변수를 기억할 수 있어요.
비동기§asynchronous|async|await§작업 완료를 기다리는 동안 다른 일을 진행할 수 있게 처리하는 방식이에요.§웹 페이지가 데이터를 불러오는 동안에도 버튼을 누를 수 있어요.
프로미스§Promise§JavaScript에서 나중에 성공하거나 실패할 작업의 결과를 나타내는 객체예요.§fetch가 돌려준 Promise를 await로 기다려 응답을 받아요.
이벤트 루프§event loop§실행할 준비가 된 작업을 순서에 맞게 처리하도록 조율해요.§JavaScript에서 타이머 시간이 지나도 현재 실행 중인 코드가 끝나야 콜백이 실행돼요.
DOM§문서 객체 모델|Document Object Model§브라우저가 문서의 요소와 글자를 트리 형태의 객체로 표현한 구조예요.§document.querySelector("h1")으로 첫 제목 요소를 찾아요.
이벤트§event|이벤트 리스너§클릭이나 입력처럼 프로그램이 반응할 수 있는 일이 발생했다는 신호예요.§버튼에 click 리스너를 등록해 누를 때마다 횟수를 올려요.
JSON§JavaScript Object Notation§객체, 배열, 문자열, 수 등을 텍스트로 주고받기 위한 형식이에요.§{"count":3}은 count라는 이름에 숫자 3을 연결한 JSON 객체예요.
타입 추론§type inference§명시하지 않은 자료형을 코드의 값과 사용 문맥을 바탕으로 알아내요.§TypeScript에서 let n = 3으로 선언하면 n의 타입은 number로 추론돼요.
유니언 타입§union type|유니온 타입|유니언§가능한 여러 타입 중 하나에 해당하는 값을 허용해요.§TypeScript의 string | number에는 "7"과 7을 모두 넣을 수 있어요.
타입 좁히기§narrowing|타입 가드§조건을 확인해 현재 코드에서 가능한 타입의 범위를 줄이는 과정이에요.§TypeScript에서 typeof x === "string"인 분기에서는 x.toUpperCase()를 쓸 수 있어요.
undefined§미정의 값§JavaScript에서 값이 아직 할당되지 않았거나 해당 속성이 없을 때 볼 수 있는 값이에요.§let name; 바로 다음에 name을 읽으면 undefined예요.
null§널 값§값이 없다는 뜻으로 명시적으로 사용하는 값이에요. 의미와 허용 범위는 언어마다 달라요.§JavaScript에서 document.querySelector가 일치하는 요소를 찾지 못하면 null을 돌려줘요.
`);
 group('보드와 회로',`
마이크로컨트롤러§MCU|microcontroller§프로세서, 메모리, 입출력 기능을 하나의 칩에 모아 장치를 제어해요.§Arduino Uno R3의 주 제어 칩은 ATmega328P예요.
스케치§sketch§아두이노 보드에서 실행하도록 작성하는 프로그램이에요.§일반적인 스케치는 setup()으로 초기화하고 loop()로 작업을 반복해요.
GPIO§범용 입출력|General Purpose Input Output§설정에 따라 외부에서 논리 신호를 읽거나 내보내는 핀이에요.§라즈베리파이에서 버튼은 입력으로, LED 제어는 출력으로 설정할 수 있어요.
브레드보드§breadboard§구멍 안쪽의 금속 접점을 이용해 납땜 없이 부품을 연결하는 판이에요.§같은 접점에 꽂은 두 점퍼선은 전기적으로 이어져요.
점퍼선§점퍼 와이어|jumper wire§보드, 부품, 브레드보드 사이를 직접 연결하는 전선이에요.§시뮬레이터에서 보드의 GND를 브레드보드 접지 줄과 이어 봐요.
접지§GND|ground§회로에서 전압을 비교하는 기준점이에요. 보통 0V로 정해요.§센서와 보드가 같은 기준으로 신호를 읽도록 GND를 공유해요.
전압§voltage|전위차§두 지점 사이의 전기적 위치 에너지 차이를 전하량으로 나눈 값이에요. 단위는 V예요.§GND를 기준으로 3.3V인 신호는 두 지점의 전위 차가 3.3V예요.
전류§current|electric current§일정한 시간 동안 흐르는 전하의 양이에요. 단위는 A예요.§0.01A는 10mA와 같아요.
저항§저항기|resistor|resistance§전류의 흐름을 제한하는 성질 또는 그 성질을 이용한 부품이에요.§LED에 직렬 저항을 연결해 지나치게 큰 전류가 흐르지 않도록 해요.
LED§발광 다이오드|light emitting diode§전류가 올바른 방향으로 흐를 때 빛을 내는 부품이에요.§시뮬레이터에서 LED의 방향을 바꾸고 켜지는지 관찰해요.
풀업§풀업 저항|pull-up|INPUT_PULLUP§신호가 연결되지 않았을 때 입력이 높은 전압 쪽으로 유지되도록 하는 방식이에요.§풀업 입력과 GND 사이 버튼을 누르면 LOW로 읽을 수 있어요.
디지털 신호§digital signal|HIGH|LOW§정해진 구간을 서로 다른 상태로 구분하는 신호예요.§보드에서 HIGH와 LOW를 읽어 버튼의 두 상태를 구별해요.
아날로그 신호§analog signal|아날로그 입력§일정 범위에서 연속적으로 바뀔 수 있는 신호예요.§가변 저항의 손잡이를 돌리면 가운데 단자의 전압이 변해요.
ADC§아날로그 디지털 변환기|analogRead§연속적인 전압 등을 정해진 범위의 숫자로 변환하는 장치예요.§Uno R3의 10비트 ADC는 입력을 0부터 1023 사이의 값으로 읽어요.
PWM§펄스 폭 변조|pulse width modulation§일정한 주기 중 신호가 켜져 있는 시간의 비율을 조절해요.§같은 LED에서 켜진 시간 비율을 25%에서 75%로 올리면 보통 더 밝게 보여요.
서보 모터§서보모터|servo motor|servo§목표와 실제 상태의 차이를 이용해 위치나 속도를 제어하는 모터 장치예요.§위치 제어용 서보에 90도 목표를 주면 해당 각도로 축을 움직여요.
센서§sensor§온도나 빛처럼 주변의 물리량을 측정해 신호로 바꾸는 장치예요.§조도 센서 값을 읽어 어두워질 때만 조명을 켤 수 있어요.
시리얼 통신§직렬 통신|serial communication|시리얼 모니터§데이터의 비트를 순서대로 보내고 받는 통신 방식이에요.§Arduino의 Serial.println으로 측정 결과를 시리얼 모니터에 표시해요.
I2C§I²C|SDA|SCL§데이터와 클록 선을 공유하고 주소로 통신할 장치를 고르는 방식이에요.§서로 주소가 다른 화면과 온도 센서를 한 버스에서 사용할 수 있어요.
SPI§Serial Peripheral Interface§클록에 맞춰 데이터를 전송하고 보통 선택 신호로 장치를 구별하는 통신 방식이에요.§제어 보드가 화면 모듈을 선택한 뒤 화면에 표시할 색 정보를 보내요.
NFC§근거리 무선 통신|Near Field Communication§가까운 거리에서 태그나 기기와 정보를 교환하는 무선 기술이에요.§전시물에 붙은 NFC 태그에서 안내 문구를 읽을 수 있어요.
와이파이§Wi-Fi|WiFi§기기를 무선으로 로컬 네트워크에 연결하는 기술이에요.§인터넷 연결 없이도 같은 무선망에서 센서 측정값을 주고받을 수 있어요.
`);
 group('운영체제와 서버',`
운영체제§운영 체제|OS|operating system§프로그램이 CPU, 메모리, 파일과 장치를 사용할 수 있게 관리하는 소프트웨어예요.§Raspberry Pi OS는 라즈베리파이에서 실행할 수 있는 운영체제예요.
터미널§terminal|명령줄§명령을 입력하고 결과를 글자로 확인하는 환경이에요.§터미널에서 pwd 명령을 실행하면 현재 디렉터리의 경로가 표시돼요.
셸§shell|쉘|bash§입력한 명령을 해석해 필요한 프로그램을 실행하는 도구예요.§Bash에서 echo hello를 입력하면 hello가 출력돼요.
디렉터리§폴더|directory|folder§파일과 다른 디렉터리를 정리하는 공간이에요.§프로젝트 안의 src 폴더에 소스 파일을 모아 둬요.
경로§파일 경로|path§파일이나 디렉터리가 어디에 있는지 나타내는 표시예요.§현재 디렉터리가 /home/pi라면 notes/a.txt는 /home/pi/notes/a.txt를 가리켜요.
권한§접근 권한|permission§누가 어떤 작업을 할 수 있는지 정한 규칙이에요.§파일을 읽을 수 있어도 쓰기 권한이 없으면 내용을 바꿀 수 없어요.
프로세스§process|PID§운영체제가 실행 중인 프로그램과 그 자원을 관리하는 단위예요.§같은 프로그램을 두 번 실행하면 별도의 프로세스 두 개가 생길 수 있어요.
스레드§쓰레드|thread§한 프로세스 안에서 명령을 순서대로 실행하는 흐름이에요.§화면을 그리는 스레드와 계산을 하는 스레드가 같은 데이터를 공유할 수 있어요.
경쟁 상태§race condition|경쟁 조건§여러 작업이 접근하는 순서에 따라 결과가 달라지는 문제예요.§두 스레드가 동시에 0을 읽어 각각 1을 저장하면 증가 한 번이 사라져요.
로그§log|logging§프로그램에서 일어난 사건을 시간이나 상태와 함께 남긴 기록이에요.§요청 시간과 응답 상태를 기록하면 언제 오류가 시작됐는지 살펴볼 수 있어요.
서버§server§다른 프로그램이 요청한 데이터나 기능을 제공하는 프로그램 또는 컴퓨터예요.§라즈베리파이가 온도 기록을 웹 페이지로 보내면 웹 서버 역할을 해요.
클라이언트§client§서버에 요청을 보내고 응답을 사용하는 쪽이에요.§웹 브라우저가 서버에 오늘의 일정을 요청해 화면에 표시해요.
호스팅§hosting§웹사이트나 서비스를 실행할 환경을 마련해 다른 사람이 이용할 수 있도록 운영하는 일이에요.§자신의 컴퓨터에서 가족이 볼 일정 페이지를 운영할 수 있어요.
IP 주소§IP주소|IP address§네트워크에서 데이터를 보내거나 받을 위치를 나타내는 주소예요.§127.0.0.1은 현재 기기 자신을 가리키는 IPv4 주소예요.
포트§포트 번호|port§한 기기에서 통신을 받을 서비스를 구별하는 번호예요. 하드웨어에서는 연결 단자를 뜻하기도 해요.§localhost:8080에서 8080은 포트 번호예요.
DNS§도메인 이름 시스템|Domain Name System§도메인 이름에 해당하는 주소 등의 정보를 찾아주는 시스템이에요.§브라우저는 사이트 이름을 이용해 연결할 서버의 IP 주소를 확인할 수 있어요.
HTTP§Hypertext Transfer Protocol§클라이언트와 서버가 요청과 응답을 주고받는 규칙이에요.§GET /menu는 메뉴 경로의 데이터를 요청해요.
HTTPS§HTTP over TLS§TLS를 통해 연결을 보호하며 HTTP 메시지를 주고받는 방식이에요.§브라우저가 서버 인증서를 확인하고 암호화된 연결로 페이지를 받아요.
API§응용 프로그램 인터페이스|Application Programming Interface§프로그램끼리 기능을 요청하거나 데이터를 교환하기 위해 정한 약속이에요.§날씨 API에 도시 이름을 보내면 기온을 받아올 수 있어요.
데이터베이스§DB|database§정보를 규칙에 맞게 저장하고 조회하거나 수정할 수 있게 모아 둔 곳이에요.§온도 기록을 날짜별로 저장하면 특정 일자의 평균을 계산할 수 있어요.
SQL§Structured Query Language§관계형 데이터베이스에 원하는 작업을 표현하는 언어예요.§SELECT name FROM books 쿼리는 books 표의 name 열을 가져와요.
트랜잭션§transaction§여러 작업을 하나로 묶어 모두 반영하거나 취소할 수 있게 하는 단위예요.§예약 등록과 남은 자리 수 변경이 함께 완료돼야 데이터를 일치시킬 수 있어요.
`);
 group('Git과 GitHub',`
Git§깃|버전 관리§파일이 어떻게 바뀌었는지 기록하고 여러 작업 흐름을 합칠 수 있는 버전 관리 도구예요.§작업한 코드를 커밋으로 남겨 놓으면 나중에 이전 상태와 비교할 수 있어요.
GitHub§깃허브§Git 저장소를 보관하고 코드 검토와 이슈 관리 등을 함께 할 수 있는 서비스예요.§수정한 코드를 풀 리퀘스트로 올려 팀원에게 검토를 요청해요.
저장소§repository|repo|리포지토리§프로젝트 파일의 변경 이력과 브랜치 등을 관리하는 곳이에요.§학습 프로젝트마다 별도의 Git 저장소를 만들 수 있어요.
스테이징§스테이지|staging area|git add§다음 커밋에 넣을 변경 내용을 선택해 준비하는 과정이에요.§두 파일을 수정하고 하나만 스테이징해 그 파일의 변경만 커밋할 수 있어요.
커밋§commit|git commit§특정 시점의 프로젝트 상태를 설명과 함께 기록하는 단위예요.§가격 계산 오류를 고치고 변경 이유를 커밋 메시지로 남겨요.
브랜치§branch|분기 브랜치§특정 커밋을 가리키고 새 커밋에 따라 이동하는 이름이에요.§새 기능을 별도 브랜치에서 개발하면 기존 작업 흐름을 유지할 수 있어요.
병합§merge|머지§서로 다른 작업 흐름의 변경 내용을 한 흐름으로 합치는 일이에요.§검토를 마친 기능 브랜치를 기본 브랜치에 병합해요.
충돌§conflict|병합 충돌§Git이 두 변경을 자동으로 합칠 방법을 결정하지 못한 상태예요.§두 사람이 같은 줄을 다르게 수정했다면 두 의도를 살펴 최종 문장을 정해요.
풀 리퀘스트§PR|pull request|풀 요청|풀리퀘스트§변경 사항을 검토한 뒤 다른 브랜치에 합쳐 달라는 제안이에요.§수정한 이유와 테스트 결과를 함께 적으면 검토자가 읽기 쉬워요.
푸시§push|git push§로컬의 커밋 등을 원격 저장소로 보내 그쪽 브랜치를 갱신하는 작업이에요.§내 브랜치의 최신 커밋을 원격에 올리면 동료가 확인할 수 있어요.
복제§git clone|클론§기존 저장소를 바탕으로 내 컴퓨터에 새 로컬 저장소를 만드는 작업이에요.§공개된 예제 저장소를 복제해 로컬에서 연습해요.
이슈§issue|GitHub Issues§해결해야 할 문제나 개선 제안을 토론하고 추적하는 기록이에요.§오류를 다시 만드는 순서와 기대 결과를 이슈에 적어요.
지속적 통합§CI|continuous integration§코드 변경을 자주 통합하고 빌드와 테스트를 자동으로 확인하는 방식이에요.§풀 리퀘스트가 올라올 때마다 단위 테스트를 실행해요.
`);
 const fold=s=>s.toLowerCase().replace(/\s+/g,'');
 const escape=s=>s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
 const terms=new Map();
 items.forEach((entry,i)=>{
  entry.search=fold(entry.names.join(' ')+' '+entry.definition+' '+entry.example);
  for(const term of entry.names)if(!terms.has(term.toLowerCase()))terms.set(term.toLowerCase(),i);
 });
 const match=new RegExp([...terms.keys()].sort((a,b)=>b.length-a.length).map(escape).join('|'),'gi');
 function decorate(wrap){
  if(!wrap)return 0;
  const seen=new Set([...wrap.querySelectorAll('.term34')].map(b=>+b.dataset.word));
  let n=0;
  for(const el of wrap.querySelectorAll('.concept33 p,.concept33 h2,.example33 p,.explain34 p')){
   const walker=document.createTreeWalker(el,NodeFilter.SHOW_TEXT),nodes=[];
   while(walker.nextNode())if(!walker.currentNode.parentElement.closest('button,a,textarea,pre,code,label,select'))nodes.push(walker.currentNode);
   for(const node of nodes){
    const s=node.nodeValue,frag=document.createDocumentFragment();let last=0;
    for(const m of s.matchAll(match)){
     const word=m[0],a=m.index,b=a+word.length,i=terms.get(word.toLowerCase());
     if(seen.has(i)||s[a-1]==='.'||/[a-z0-9_가-힣]/i.test(s[a-1]||'')||/[a-z0-9_]/i.test(s[b]||''))continue;
     if(/[가-힣]/.test(s[b]||'')&&!/^(은|는|이|가|을|를|의|에|으로|로|에서|에게|부터|까지|와|과|만|처럼|보다|마다|도|라|란|라고|든|인데|인지|인|일|임|들|해|하|적|화|값|형|끼리|입|예|죠|용|한|할|했|된|되|별)/.test(s.slice(b)))continue;
     const link=document.createElement('button');link.type='button';link.className='term34';link.textContent=word;link.dataset.word=i;link.setAttribute('aria-haspopup','dialog');link.setAttribute('aria-label',word+' 뜻 보기');link.onclick=()=>open(i);
     frag.append(s.slice(last,a),link);last=b;seen.add(i);n++;
    }
    if(last){frag.append(s.slice(last));node.replaceWith(frag)}
   }
  }
  return n
 }
 const marked=word=>Array.isArray(S.glossary34)&&S.glossary34.includes(word);
 function open(index){
  const existing=document.querySelector('#dictionary34');if(existing?.open)return;existing?.remove();
  const d=document.createElement('dialog');d.id='dictionary34';d.setAttribute('aria-labelledby','dict-title34');
  d.innerHTML='<div class="spread"><h2 id="dict-title34">용어 사전</h2><button class="x" type="button" aria-label="용어 사전 닫기">×</button></div><div class="dict-body34"></div>';
  const body=d.lastElementChild;
  d.querySelector('.x').onclick=()=>d.close();d.onclose=()=>d.remove();d.onkeydown=e=>e.stopPropagation();
  document.body.append(d);
  let query='',category='',savedOnly=false,scroll=0;
  function detail(i,fromList){
   const item=items[i],word=item.word;
   body.innerHTML='<div class="dict-detail34"><div class="spread"><small>'+safe(item.group)+'</small><button class="fav34"></button></div><h3 tabindex="-1">'+safe(word)+'</h3><small>'+item.names.slice(1).map(safe).join(' · ')+'</small><p>'+safe(item.definition)+'</p><div class="case34"><b>예를 들어</b><p>'+safe(item.example)+'</p></div><button class="link">‹　'+(fromList?'검색 결과로':'전체 용어 보기')+'</button></div>';
   const fav=body.querySelector('.fav34');
   function refresh(){const on=marked(word);fav.setAttribute('aria-pressed',on);fav.textContent=on?'★ 저장됨':'☆ 저장'}
   fav.onclick=()=>{S.glossary34=marked(word)?S.glossary34.filter(x=>x!==word):[...(Array.isArray(S.glossary34)?S.glossary34:[]),word];save();refresh()};
   body.querySelector('.link').onclick=()=>list(fromList?i:null);
   refresh();d.scrollTop=0;body.querySelector('h3').focus({preventScroll:true})
  }
  function list(previous){
   body.innerHTML='<input type="search" aria-label="용어 검색" placeholder="한글 또는 영어로 검색" autocomplete="off"><div class="dict-filters34"><select aria-label="분야 선택"><option value="">모든 분야</option>'+groups.map(x=>'<option>'+safe(x)+'</option>').join('')+'</select><button class="fav34" aria-pressed="'+savedOnly+'">'+(savedOnly?'★':'☆')+' 저장한 용어</button></div><small role="status"></small><div class="dict-results34"></div>';
   const input=body.querySelector('input'),select=body.querySelector('select'),fav=body.querySelector('button'),box=body.lastElementChild;
   input.value=query;select.value=category;
   function update(){
    const q=fold(query);
    const results=items.map((item,i)=>({item,i,rank:item.names.some(x=>fold(x)===q)?0:item.names.some(x=>fold(x).startsWith(q))?1:2})).filter(({item:t})=>(!category||t.group===category)&&(!savedOnly||marked(t.word))&&t.search.includes(q));
    results.sort((a,b)=>a.rank-b.rank||a.item.word.localeCompare(b.item.word,'ko'));
    body.querySelector('small').textContent=results.length+'개 용어';
    box.innerHTML=results.map(({item:t,i})=>'<button data-entry="'+i+'"><span><b>'+(marked(t.word)?'★ ':'')+safe(t.word)+'</b><small>'+safe(t.names[1])+'</small></span><span aria-hidden="true">›</span></button>').join('')||'<p>'+(savedOnly?'일치하는 저장 용어가 없어요. 용어 설명에서 ☆ 저장을 눌러 보세요.':'다른 검색어나 분야로 찾아보세요.')+'</p>';
    box.scrollTop=0
   }
   input.oninput=()=>{query=input.value;update()};select.onchange=()=>{category=select.value;update()};
   fav.onclick=()=>{savedOnly=!savedOnly;fav.setAttribute('aria-pressed',savedOnly);fav.textContent=(savedOnly?'★':'☆')+' 저장한 용어';update()};
   box.onclick=e=>{const b=e.target.closest('[data-entry]');if(b){scroll=box.scrollTop;detail(+b.dataset.entry,true)}};
   input.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing){e.preventDefault();box.querySelector('button')?.click()}};
   update();d.scrollTop=0;box.scrollTop=scroll;(box.querySelector('[data-entry="'+previous+'"]')||input).focus({preventScroll:true})
  }
  d.showModal();if(Number.isInteger(index)&&items[index])detail(index,false);else list(null)
 }
 return {open,decorate,count:items.length}
})();
