const LABS={
py:[
['문자열을 출력하는 내장 함수를 입력하세요.','___("Hello")','print','print는 값을 화면에 출력해요.'],
['0부터 4까지 반복하도록 내장 함수 이름을 채우세요.','for n in ___(5):\n    print(n)','range','range(5)는 5를 포함하지 않아요.'],
['리스트 끝에 3을 추가하는 메서드를 채우세요.','a = [1, 2]\na.___(3)','append','append는 원래 리스트에 항목 하나를 추가해요.'],
['두 수의 합을 돌려주는 키워드를 채우세요.','def add(a, b):\n    ___ a + b','return','return은 함수의 결과를 호출한 곳으로 돌려줘요.'],
['관례에 맞게 인스턴스 자신을 가리키는 매개변수를 채우세요.','class Box:\n    def size(___):\n        return len(self.items)','self','인스턴스 메서드의 첫 번째 인자로 객체가 전달돼요.'],
['정수 변환이 실패할 때 발생하는 구체적인 내장 예외를 채우세요.','try:\n    int("x")\nexcept ___:\n    print("숫자가 아니에요")','ValueError','올바른 형식의 정수 문자열이 아니면 ValueError가 발생해요.'],
['코루틴이 끝날 때까지 현재 태스크를 일시 정지하는 키워드는 무엇일까요?','async def load():\n    data = ___ fetch()\n    return data','await','await는 대기 중에 다른 태스크가 실행될 기회를 줘요.'],
['블록 종료 시 예외 여부와 관계없이 호출되는 특수 메서드를 채우세요.','class Session:\n    def __enter__(self): return self\n    def ___(self, exc_type, exc, tb):\n        self.close()','__exit__','with는 진입에 성공한 뒤 블록을 나갈 때 __exit__을 호출해요.']],
js:[
['콘솔에 문자열을 출력할 메서드를 채우세요.','console.___("Hello");','log','console.log는 콘솔에 값을 출력해요.'],
['두 값의 타입과 값이 모두 같은지 검사할 연산자를 쓰세요.','if (score ___ 10) win();','===','엄격한 동등 연산자는 타입을 변환하지 않아요.'],
['배열 끝에 요소를 추가하는 메서드를 채우세요.','const a = [1, 2];\na.___(3);','push','push는 배열 끝에 항목을 넣고 새 길이를 반환해요.'],
['모든 원소를 두 배로 바꾼 새 배열을 만드는 메서드를 채우세요.','const doubled = xs.___(x => x * 2);','map','map은 각 원소의 변환 결과를 모아요.'],
['렉시컬 this를 유지하도록 화살표 함수의 기호를 채우세요.','class Timer {\n  run() { setTimeout(() ___ this.tick(), 10); }\n}','=>','화살표 함수는 바깥 스코프의 this를 사용해요.'],
['성공 또는 실패와 관계없이 정리하는 Promise 메서드를 채우세요.','task().___(() => release());','finally','finally는 정상 완료와 거부 모두에서 정리 작업을 실행해요.'],
['하나라도 거부되면 즉시 거부되고 모두 성공하면 결과 배열을 주는 메서드는 무엇일까요?','const data = await Promise.___([a(), b()]);','all','Promise.all은 입력 순서대로 이행 값을 모아요.'],
['키로 쓴 객체의 가비지 컬렉션을 막지 않는 자료구조를 입력하세요.','const cache = new ___();\ncache.set(element, metadata);','WeakMap','WeakMap의 키는 약하게 참조돼요.']],
cpp:[
['표준 출력 스트림 뒤에 올 삽입 연산자를 쓰세요.','std::cout ___ "Hello";','<<','스트림 삽입 연산자는 값을 출력 스트림으로 보내요.'],
['반복문을 즉시 탈출하는 키워드를 쓰세요.','for (int x : xs) {\n  if (x < 0) ___;\n}','break','break는 가장 가까운 반복문을 종료해요.'],
['벡터의 끝에 기존 값 x의 복사본을 추가하는 push 계열 메서드를 채우세요.','std::vector<int> v;\nv.___(x);','push_back','push_back은 벡터 끝에 요소를 추가해요.'],
['호출자의 변수를 바꾸도록 lvalue 참조 기호를 쓰세요.','void inc(int___ x) { ++x; }','&','int&는 원래 변수의 별칭으로 동작해요.'],
['단독 소유 스마트 포인터를 생성하는 C++14 함수를 채우세요.','auto p = std::___<int>(7);','make_unique','make_unique는 객체를 생성해 unique_ptr로 반환해요.'],
['템플릿 타입 매개변수를 선언할 키워드를 쓰세요.','template <___ T>\nT twice(T x) { return x + x; }','typename|class','여기서는 typename과 class 모두 타입 매개변수를 선언해요.'],
['범위를 벗어나면 자동으로 잠금을 해제하는 guard 계열 클래스를 채우세요.','std::mutex m;\n{ std::___<std::mutex> guard(m); }','lock_guard','lock_guard는 소멸할 때 뮤텍스를 해제해요.'],
['C++20에서 제약 조건에 이름을 붙이는 키워드를 쓰세요.','template<class T>\n___ Addable = requires(T x) { x + x; };','concept','concept로 재사용할 수 있는 제약 조건을 정의해요.'],
['p가 가리키는 원본 정수에 1을 더하도록 역참조 연산자 한 글자를 쓰세요.','int score = 7;\nint* p = &score;\n___p += 1;\nstd::cout << score;  // 8','*','*p는 score 자체를 가리키는 표현식이에요. *p += 1은 포인터가 저장한 주소를 그대로 두고 score를 8로 바꿔요.']],
ts:[
['숫자를 나타내는 기본 타입을 입력하세요.','let xp: ___ = 10;','number','일반적인 정수와 실수에는 number를 사용해요.'],
['실행 시 값의 종류를 확인할 연산자를 쓰세요.','if (___ x === "string") x.trim();','typeof','typeof 검사로 문자열 타입을 좁힐 수 있어요.'],
['선택적 프로퍼티로 만드는 기호를 채우세요.','type User = { name: string; age___: number };','?','선택적 프로퍼티는 생략할 수 있어요.'],
['반환값을 사용하지 않는 콜백의 일반적인 반환 타입을 쓰세요.','type Log = (message: string) => ___;','void','void로 호출자가 반환값을 사용하지 않음을 나타내요.'],
['제네릭 매개변수에 제약을 추가할 키워드를 쓰세요.','function size<T ___ { length: number }>(x: T) {\n  return x.length;\n}','extends','extends는 T가 만족해야 하는 조건을 지정해요.'],
['조건부 타입에서 배열 원소 타입을 추론하는 키워드를 쓰세요.','type Item<T> = T extends Array<___ U> ? U : T;','infer','infer는 참 분기에서 사용할 타입 변수를 도입해요.'],
['검증 전에는 사용할 수 없도록 외부 입력을 담는 안전한 최상위 타입을 쓰세요.','const payload: ___ = await response.json();','unknown','unknown 값은 검사로 타입을 좁힌 뒤 사용할 수 있어요.'],
['유니온의 각 멤버에서 지정한 타입을 제거하는 내장 유틸리티를 채우세요.','type NoNull<T> = ___<T, null>;','Exclude','Exclude는 조건부 타입의 분배를 활용해 일치하는 멤버를 제거해요.']]
};
