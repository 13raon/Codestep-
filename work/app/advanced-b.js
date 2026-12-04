(() => {
 const db=window.ADVANCED??={};
 let target;
 const course=(id,units,labs)=>{target=db[id]={units,lessons:[],labs}};
 // Each four-question case shares a code sample. Hints are available from the lesson.
 const lesson=(title,tip,code,...rows)=>{
   const idx=target.lessons.length;
   const questions=rows.map(([prompt,str,why,extra],k)=>{
     const choices=str.split('~'),answer=[2,0,3,1,0,1,3,2,1,3,2,0,3,2,0,1][(idx*4+k)%16];
     [choices[0],choices[answer]]=[choices[answer],choices[0]];
     return {prompt,code:extra===undefined?code:extra,choices,answer,why};
   });
   target.lessons.push({title,tip,questions});
 };
 course('cpp',['알고리즘과 범위 처리','객체 수명과 인터페이스','컴파일 시점의 타입 설계','동시 작업과 종료 처리'],[
  ['레코드를 id 기준으로 정렬하세요. 투영 인자에 사용할 멤버 이름을 쓰세요.','struct Item { int id; };\nstd::ranges::sort(items, {}, &Item::___);','id','멤버 포인터를 투영 함수로 전달하면 각 객체의 id를 꺼내 비교해요.'],
  ['variant에 현재 저장된 값에 방문자를 적용하는 함수 이름을 쓰세요.','std::variant<int, double> v = 3;\nauto n = std::___([](auto x){ return int(x); }, v);','visit','visit은 활성 대안의 실제 타입에 맞게 호출해요.'],
  ['타입 팩에 들어 있는 타입 개수를 얻는 연산자에서 빈칸을 채우세요.','template<class... Ts>\nconstexpr auto count = ___...(Ts);','sizeof','sizeof...(Ts)는 각 타입의 바이트 크기가 아닌 팩의 원소 수를 구해요.'],
  ['대기 중인 스레드를 모두 깨우는 조건 변수의 메서드를 쓰세요.','{ std::lock_guard lock(m); done = true; }\ncv.___();','notify_all','모든 대기자를 깨운 다음 각 스레드가 잠금을 얻고 조건을 다시 검사해요.']
 ]);
 lesson('지연 평가 파이프라인','C++20 뷰는 원본 범위를 보며 순회 시 필요한 결과를 계산해요. 원본의 수명과 반복자 유효성을 확인하세요.',
 'std::vector<int> a{1,2,3,4,5};\nauto v = a | std::views::filter([](int x){return x%2;})\n           | std::views::transform([](int x){return x*10;})\n           | std::views::take(2);',
 ['v를 순회하면 어떤 값이 나올까요?','10, 30~10, 20~20, 40~1, 3','홀수만 남긴 뒤 열 배로 바꾼 결과 중 앞 두 개예요.'],
 ['v를 만들기만 한 시점에 변환 함수는 몇 번 호출됐나요?','0~2~3~5','transform 뷰의 함수는 반복자를 역참조할 때 실행돼요.'],
 ['take(2)를 filter보다 먼저 적용하면 결과는요?','10만 나옴~10, 30~10, 20~빈 범위','처음 두 값 1, 2 중 홀수는 1뿐이에요.'],
 ['함수 안의 지역 변수 a를 참조하는 이 v를 그대로 반환하면요?','원본 수명이 끝나 순회가 위험함~원본이 자동 복사됨~항상 빈 범위가 됨~변환이 즉시 완료됨','지역 벡터를 참조하는 뷰는 벡터의 수명을 늘려 주지 않아요.']);
 lesson('투영과 이진 탐색','정렬 순서와 탐색 기준을 일치시키세요. lower_bound는 키보다 작지 않은 첫 위치를 반환해요.',
 'struct Item { int id; };\nstd::vector<Item> a{{2},{5},{5},{9}};\nauto it = std::ranges::lower_bound(a, 5, {}, &Item::id);',
 ['it의 0부터 센 인덱스는요?','1~2~0~3','중복된 5 중 가장 앞의 위치예요.'],
 ['마지막 인자의 역할은요?','비교할 id 추출~새 객체 생성~정렬 방향 반전~중복 원소 삭제','투영을 거친 키와 검색값을 비교해요.'],
 ['검색값이 6이면 it가 가리키는 id는요?','9~5~6~끝 반복자','6 이상인 값은 9부터예요.'],
 ['검색값이 10일 때 역참조 전에 필요한 검사는요?','it != a.end()~a.size() > 0~it != a.begin()~a.capacity() > 0','삽입 위치가 끝이면 가리키는 원소가 없어요.']);
 lesson('상위 K개 선별','nth_element는 특정 순위의 값을 제자리에 두고 양옆을 분할해요. 양쪽이 각각 정렬된다는 보장은 없어요.',
 'std::vector<int> a{8,1,7,3,6};\nstd::nth_element(a.begin(), a.begin()+2, a.end());',
 ['실행 뒤 a[2]는요?','6~3~7~8','정렬했다면 1, 3, 6, 7, 8 순서예요.'],
 ['앞 두 값의 집합은요?','{1, 3}~{1, 6}~{3, 6}~{7, 8}','세 번째 값보다 작은 두 수가 앞에 와요.'],
 ['a[0]이 항상 1인가요?','아니요, 3일 수도 있어요~네, 최소값이에요~항상 8이에요~항상 6이에요','분할은 왼쪽 내부의 순서를 보장하지 않아요.'],
 ['앞 세 값을 오름차순으로 확정할 후속 작업은요?','std::sort(a.begin(), a.begin()+3)~a.resize(3)~std::reverse(a.begin(), a.end())~a.reserve(3)','반열린 구간의 끝을 begin()+3으로 지정해요.']);
 lesson('우선순위 큐로 일정 관리','기본 priority_queue는 큰 값을 먼저 꺼내요. 작은 시각이 먼저라면 greater를 비교자로 써요.',
 'using Q = std::priority_queue<int, std::vector<int>, std::greater<int>>;\nQ q;\nfor (int n : {7,2,5,2}) q.push(n);\nq.pop();',
 ['지금 q.top()은요?','2~5~7~0','가장 작은 2가 두 번 들어갔고 한 번만 꺼냈어요.'],
 ['q.size()는요?','3~2~4~1','중복 값도 별도 원소로 저장돼요.'],
 ['같은 입력에 기본 std::priority_queue<int>를 쓰면 pop 후 top은요?','5~7~2~0','최댓값 7을 제거하면 다음 최댓값은 5예요.'],
 ['제거할 값을 보관하는 올바른 순서는요?','int x=q.top(); q.pop();~int x=q.pop();~q.pop(); int x=q.top();~int x=q.front();','pop은 값을 반환하지 않으므로 먼저 복사해요.']);
 lesson('누적합과 구간 질의','길이가 N+1인 누적합 배열에서 p[i]는 처음 i개 원소의 합이에요. [l,r)의 합을 뺄셈 한 번으로 구해요.',
 'std::vector<int> a{3,-1,4,2};\nstd::vector<long long> p(a.size()+1, 0);\nfor (size_t i=0; i<a.size(); ++i)\n    p[i+1] = p[i] + a[i];',
 ['p[3]은요?','6~4~8~2','3에서 1을 빼고 4를 더하면 6이에요.'],
 ['a의 구간 [1,4) 합을 구하는 식은요?','p[4]-p[1]~p[3]-p[1]~p[4]-p[0]~p[3]-p[0]','끝 전까지의 합에서 시작 전까지의 합을 빼요.'],
 ['전처리 후 구간 한 개를 질의하는 시간은요?','O(1)~O(log N)~O(N)~O(N²)','인덱스 접근 두 번과 뺄셈 한 번이면 돼요.'],
 ['a[2]를 1 늘리면 어떤 누적합을 갱신해야 하나요?','p[3], p[4]~p[2]만~p[2], p[3]~p[0]부터 모두','세 개 이상을 합산한 항목부터 a[2]를 포함해요.']);
 lesson('판별 가능한 값 저장','variant는 여러 대안 중 한 타입의 값을 보관해요. get_if는 일치하지 않으면 널 포인터를 돌려줘요.',
 'using V = std::variant<int, std::string>;\nV v = std::string("ab");\nauto p = std::get_if<int>(&v);',
 ['p의 값은요?','nullptr~0을 담은 int 주소~문자열 주소~컴파일 오류','현재 대안은 문자열이므로 정수 주소를 얻을 수 없어요.'],
 ['v.index()는요?','1~0~2~문자열 길이와 항상 같음','대안 목록은 0부터 세고 문자열은 두 번째예요.'],
 ['이때 std::get<int>(v)는요?','std::bad_variant_access 예외~정수 0~nullptr~문자열 길이','get은 잘못된 대안에 접근하면 예외를 던져요.'],
 ['모든 대안에 같은 출력 연산을 적용할 도구는요?','std::visit~std::exchange~std::move~std::tie','visit은 현재 대안에 맞는 호출을 선택해요.']);
 lesson('소멸 순서와 의존성','멤버 초기화는 선언 순서로 진행돼요. 초기화 목록의 순서를 바꿔도 선언 순서가 우선해요.',
 'struct Pair {\n    Log first;\n    Log second;\n    Pair() : second("B"), first("A") {}\n};\n// Log는 생성과 소멸 때 이름을 기록해요.',
 ['생성 기록의 순서는요?','A → B~B → A~둘 중 임의~A만','first가 먼저 선언되었어요.'],
 ['정상 소멸 시 멤버 기록 순서는요?','B → A~A → B~B만~A만','멤버는 완성된 순서의 역순으로 정리돼요.'],
 ['second 생성 중 예외가 나면 이미 완성된 first는요?','소멸자가 호출됨~영구히 남음~한 번 더 생성됨~자동으로 이동됨','부분 생성 실패 시 완성된 하위 객체를 정리해요.'],
 ['second가 first를 사용한다면 안전한 선언 순서는요?','first 다음 second~second 다음 first~초기화 목록만 바꾸기~멤버를 모두 static으로 바꾸기','의존 대상이 먼저 생성되고 나중에 소멸하게 해요.']);
 lesson('구현 숨기기와 불완전 타입','Pimpl에서는 헤더에 구현 타입을 전방 선언하고, 실제 삭제가 일어나는 소멸자는 구현 타입이 완성된 파일에 정의해요.',
 'class Image {\n    struct Impl;\n    std::unique_ptr<Impl> p;\npublic:\n    Image();\n    ~Image();\n};',
 ['헤더의 struct Impl;은 무엇인가요?','전방 선언~완전한 클래스 정의~객체 생성~상속 선언','타입 이름만 알려 주고 구체적인 크기와 멤버는 감춰요.'],
 ['기본 삭제자를 쓰는 ~Image() 정의는 어디가 좋을까요?','Impl 정의 뒤의 구현 파일~Impl 선언 앞의 헤더~main 함수 안~호출하는 모든 파일','삭제 코드를 생성할 때 Impl이 완전해야 해요.'],
 ['별도 복사 구현이 없을 때 Image 복사가 막히는 이유는요?','unique_ptr의 복사가 금지됨~Impl 이름이 너무 짧음~클래스는 항상 복사 불가~생성자가 public임','멤버를 복사할 수 없어 암시적 복사 생성자가 삭제돼요.'],
 ['소멸자를 직접 선언한 이 클래스에 이동을 제공하려면요?','이동 연산을 명시적으로 선언하고 정의~자동 생성을 무조건 기대~복사 대입만 추가~멤버를 const로 선언','사용자 선언 소멸자는 이동 연산의 암시적 생성을 막아요.']);
 lesson('노드 핸들로 키 변경','연관 컨테이너에서 extract로 노드를 분리하면 기존 값을 보존하며 키를 바꿀 수 있어요.',
 'std::map<int,std::string> m{{1,"A"},{2,"B"}};\nauto nh=m.extract(1);\nnh.key()=2;\nauto r=m.insert(std::move(nh));',
 ['r.inserted는요?','false~true~2~예외 발생','키 2가 이미 있어 단일 키 맵에는 삽입되지 않아요.'],
 ['삽입 실패 후 A를 가진 노드는 어디 있나요?','r.node~원래의 m[1]~m.at(2)~이미 파괴됨','실패한 노드의 소유권이 반환 객체에 담겨요.'],
 ['현재 m.size()는요?','1~0~2~3','키 1을 빼고 재삽입이 실패해 키 2만 남아요.'],
 ['충돌 처리를 위해 기존 값 B를 읽는 식은요?','r.position->second~r.node.mapped()~r.position->first~m.at(1)','position은 삽입을 막은 기존 원소를 가리켜요.']);
 lesson('메모리 자원과 컨테이너','pmr 컨테이너는 실행 중 선택한 메모리 자원에 저장소를 요청해요. 자원은 컨테이너보다 오래 살아야 해요.',
 'std::byte buf[4096];\nstd::pmr::monotonic_buffer_resource arena(buf,sizeof buf);\nstd::pmr::vector<int> v(&arena);\nv.reserve(100);',
 ['v의 저장소를 공급하는 객체는요?','arena~v.size()~std::cout~정수 100','생성자에 지정한 자원을 다형적 할당자가 사용해요.'],
 ['reserve 직후 v.size()는요?','0~100~4096~1','용량만 확보했고 원소는 만들지 않았어요.'],
 ['기본 설정에서 초기 버퍼가 모자라면요?','상위 자원에 추가 메모리 요청~항상 즉시 종료~벡터 크기가 0으로 고정~기존 원소를 덮어씀','단조 버퍼 자원은 필요하면 상위 자원에 블록을 요청해요.'],
 ['arena.release()를 호출하기 좋은 시점은요?','v 등 사용 객체를 모두 파괴한 뒤~v가 저장소를 사용 중일 때~각 push_back 직전~reserve 직후','release는 자원에서 받은 저장소를 한꺼번에 무효화할 수 있어요.']);
 lesson('decltype의 괄호 규칙','이름 자체를 감싼 decltype은 선언 타입을, 일반 표현식은 값 범주까지 반영해요.',
 'int n=4; const int c=2;\nint& r=n;',
 ['decltype(n)은요?','int~int&~int&&~const int','괄호 없는 이름은 선언 타입을 따르기 때문이에요.'],
 ['decltype((n))은요?','int&~int~int&&~const int&','괄호로 감싼 n은 lvalue 표현식이에요.'],
 ['decltype((c))는요?','const int&~int&~int~const int&&','읽기 전용 lvalue이므로 const 참조가 돼요.'],
 ['decltype(std::move(r))는요?','int&&~int~int&~const int','move 결과는 xvalue이므로 우측값 참조 타입이에요.']);
 lesson('가변 인자와 폴드 표현식','이항 폴드는 초기값이 있어 빈 팩에도 결과를 정의할 수 있어요.',
 'template<class... T>\nauto sum(T... xs){ return (0 + ... + xs); }',
 ['sum()은요?','0~1~컴파일 오류~nullptr','원소가 없으면 초기값 0만 남아요.'],
 ['sum(1,2,3)은요?','6~123~5~3','((0+1)+2)+3으로 계산해요.'],
 ['sum(1,2.5)의 반환 타입은요?','double~int~float~long','마지막 덧셈에 double이 들어가요.'],
 ['빈 팩에서도 true인 단항 폴드는요?','(xs && ...)~(xs + ...)~(xs * ...)~(xs - ...)','논리 AND의 빈 팩 항등값은 true예요.']);
 lesson('타입이 아닌 템플릿 인자','상수 매개변수는 타입의 일부가 돼요. 크기가 다르면 별개의 클래스 특수화예요.',
 'template<std::size_t N>\nstruct Block { std::array<int,N> data; };\nBlock<4> a; Block<8> b;',
 ['a와 b의 타입은요?','서로 다름~항상 동일~모두 int*~모두 int[8]','템플릿 인자 4와 8이 서로 달라요.'],
 ['a.data.size()는요?','4~8~0~sizeof(int)','array는 타입에 길이를 담아요.'],
 ['std::cin으로 읽은 int n으로 Block<n>을 만들면요?','컴파일 오류~항상 길이 0~동적 배열로 변환~실행 시 특수화','템플릿 인자는 컴파일 시 결정돼야 해요.'],
 ['템플릿 인자로 가능한 표현식은요?','2 + 3~std::rand()~std::cin.get()~std::time(nullptr)','정수 상수식 2+3은 번역 중 계산할 수 있어요.']);
 lesson('오버로드의 우선순위','변환 비용이 더 낮은 후보가 우선이며, 같은 수준의 적합한 후보 사이에서는 비템플릿이 우선할 수 있어요.',
 'int tag(int){return 1;}\ntemplate<class T> int tag(T){return 2;}',
 ['tag(3)은요?','1~2~호출 모호~컴파일 오류','두 후보 모두 정확히 맞아 일반 함수가 선택돼요.'],
 ['tag(3.0)은요?','2~1~3~컴파일 오류','템플릿은 double을 그대로 받아 변환이 없어요.'],
 ['tag<>(3)은요?','2~1~0~호출 모호','빈 템플릿 인자 목록으로 템플릿 호출을 지정했어요.'],
 ['tag(true)는요?','2~1~0~호출 모호','bool 자체를 받는 후보가 int로 승격하는 후보보다 나아요.']);
 lesson('타입 특성과 분기 제거','if constexpr는 템플릿 특수화마다 선택되지 않은 가지의 종속 코드를 인스턴스화하지 않아요.',
 'template<class T> auto read(T x){\n  if constexpr(std::is_pointer_v<T>) return *x;\n  else return x;\n}\nint n = 8;',
 ['read(5)는요?','5~주소~컴파일 오류~0','정수이면 역참조 가지를 버려요.'],
 ['read(&n)은요?','8~n의 주소~0~컴파일 오류','T가 int*여서 *x를 반환해요.'],
 ['constexpr를 제거하고 read(5)를 호출하면요?','*x가 유효하지 않아 컴파일 오류~5~0~런타임 오류','일반 if는 두 가지가 모두 유효해야 해요.'],
 ['read(&n)의 반환 타입은요?','int~int&~int*~int&&','auto 반환 추론은 이 경우 참조를 제거하여 값을 복사해요.']);
 lesson('협력적 작업 중단','jthread는 소멸할 때 연결돼 있으면 중단을 요청하고 종료를 기다려요. 작업이 중단 요청에 응답하도록 설계하세요.',
 'std::jthread worker([](std::stop_token t){\n  while(!t.stop_requested()) do_one();\n});\nworker.request_stop();',
 ['request_stop은 무엇을 하나요?','중단 의사를 전달~즉시 스레드를 파괴~작업을 재시작~예외를 강제로 던짐','중단은 작업이 요청을 확인할 때 반영돼요.'],
 ['do_one()이 무기한 멈추면 어떤 일이 가능한가요?','소멸자가 계속 기다림~강제 중단 보장~즉시 분리~자동 재시도','반복 조건을 다시 검사할 기회가 없어요.'],
 ['요청을 조회하는 객체의 타입은요?','std::stop_token~std::future<int>~std::mutex~std::thread::id','토큰으로 중단 상태를 읽어요.'],
 ['작업 종료까지 명시적으로 기다리는 함수는요?','worker.join()~worker.detach()~worker.joinable()~worker.get_id()','join은 해당 스레드가 끝날 때까지 기다려요.']);
 lesson('조건 변수와 대기 조건','조건 변수는 상태 자체를 저장하지 않아요. 공유 상태를 잠금으로 보호하고 대기 조건을 매번 확인하세요.',
 'std::unique_lock lk(m);\ncv.wait(lk,[&]{return done || !q.empty();});',
 ['q가 비어도 대기가 끝나는 조건은요?','done이 true~done이 false~항상 대기~항상 즉시 종료','OR 조건의 첫 항이 참이면 돼요.'],
 ['대기 중 m은 어떻게 처리되나요?','대기하며 풀고 반환 전에 다시 잠금~계속 독점~영원히 해제~새 뮤텍스를 만듦','생산자가 잠금을 얻어 상태를 갱신할 수 있어요.'],
 ['조건을 반복 확인하는 이유는요?','허위 깨움과 다른 소비자의 처리 가능성~복사 비용 증가~계산 정확도 개선~큐 자동 정렬','깨웠다는 사실만으로 항목이 보장되지는 않아요.'],
 ['대기에서 돌아온 직후 제거 전에 확인할 것은요?','큐에 실제로 항목이 있는지~스레드 ID가 0인지~큐가 정렬됐는지~현재 시각이 짝수인지','종료 신호만으로도 대기가 끝날 수 있어요.']);
 lesson('복수 잠금과 교착 방지','서로 다른 두 뮤텍스를 한 번에 잠글 때 scoped_lock을 사용하면 교착을 피하는 잠금 알고리즘을 활용해요.',
 'void transfer(Account& a, Account& b){\n  if (&a == &b) return;\n  std::scoped_lock lock(a.m, b.m);\n  --a.balance; ++b.balance;\n}',
 ['첫 줄에서 같은 계좌를 거르는 이유는요?','동일한 일반 뮤텍스 중복 획득 방지~정렬 유지~금액 반올림~캐시 삭제','한 계좌라면 두 인자가 같은 잠금을 가리켜요.'],
 ['잠금은 언제 자동 해제되나요?','lock의 수명이 끝날 때~첫 감소 직후~첫 증가 직전~프로그램 종료 때만','지역 잠금 객체가 스코프를 벗어나며 해제해요.'],
 ['두 스레드가 반대 순서로 개별 잠금을 얻으면 생길 수 있는 문제는요?','교착 상태~컴파일 오류~자동 롤백~무조건 값 복사','서로 상대가 보유한 잠금을 기다릴 수 있어요.'],
 ['다른 스레드가 보호 없이 balance를 동시에 읽으면요?','데이터 경쟁 가능~항상 안전~항상 0~자동 잠금','읽는 쪽도 동일한 동기화 규칙을 따라야 해요.']);
 lesson('future와 예외 전달','비동기 작업의 예외는 공유 상태에 저장돼요. future.get()에서 결과를 받거나 예외를 다시 만나요.',
 'auto f = std::async(std::launch::async, []()->int{\n  throw std::runtime_error("bad");\n});\nf.wait();',
 ['작업이 던진 예외를 다시 던지는 호출은요?','f.get()~f.valid()~f.wait()~f.wait_for(0ms)','get이 공유 상태의 예외를 호출자에게 전달해요.'],
 ['wait()가 정상 반환한 사실이 뜻하는 것은요?','공유 상태가 준비됨~반드시 성공~결과가 0~예외가 삭제됨','예외가 저장된 상태도 준비된 상태예요.'],
 ['여러 독자가 같은 결과를 받게 공유할 때 쓰는 타입은요?','std::shared_future<int>~std::future<void*>~std::atomic<int>~std::jthread','shared_future는 복사해 같은 공유 상태에 접근해요.'],
 ['지연 실행을 명시하는 정책은요?','std::launch::deferred~std::launch::async~std::memory_order_relaxed~std::defer_lock','deferred는 최초의 비시간제 대기 호출에서 작업을 수행해요.']);
 lesson('단계별 병렬 처리','latch는 한 번 열리며 barrier는 여러 단계에 걸쳐 반복 사용해요.',
 'std::latch ready(3);\n// 세 작업자가 각자 초기화 후 한 번씩 호출\nready.count_down();\n// 조정 스레드는 ready.wait()를 호출',
 ['두 작업자만 감소시킨 시점의 내부 카운트는요?','1~0~2~3','초기값 3에서 두 번 1을 뺐어요.'],
 ['조정 스레드가 진행할 수 있는 때는요?','카운트가 0이 되면~한 번 감소하면~작업자를 만들자마자~카운트가 1이면','wait는 모든 초기화가 끝날 때까지 기다려요.'],
 ['같은 latch를 3으로 재설정할 수 있나요?','아니요, 일회용이에요~reset(3)으로 가능~wait가 자동 복구~count_up을 사용','latch에는 재설정 연산이 없어요.'],
 ['반복 단계마다 세 작업자가 합류할 때 알맞은 도구는요?','std::barrier~std::unique_ptr~std::optional~std::span','barrier는 한 단계를 완료한 뒤 다음 단계의 합류를 받아요.']);
 course('ts',['타입 연산과 경계 조건','튜플과 문자열 파서','호출 규약과 상태 모델','엄격한 프로젝트 설계'],[
  ['매핑 결과에서 읽기 전용 제약을 제거하도록 빼기 기호 뒤의 키워드를 쓰세요.','type Mutable<T> = { -___ [K in keyof T]: T[K] };','readonly','-readonly는 해당 키의 읽기 전용 수식어를 제거해요.'],
  ['첫 원소를 버리고 나머지 튜플을 추론하도록 키워드를 채우세요.','type Tail<T> = T extends [unknown, ...___ R] ? R : [];','infer','나머지 요소를 R이라는 튜플 타입으로 추론해요.'],
  ['모든 경우를 처리한 분기에서 남은 값이 없어야 한다는 타입을 쓰세요.','function unreachable(x: ___): never { throw Error(String(x)); }','never','never는 처리하지 않은 값이 남으면 호출 지점에서 타입 오류를 드러내요.'],
  ['파일 경로의 대소문자 불일치를 검사할 옵션을 쓰세요.','{ "compilerOptions": { "___": true } }','forceConsistentCasingInFileNames','운영체제마다 다른 파일명 대소문자 처리 때문에 생기는 문제를 줄여요.']
 ]);
 lesson('never를 정확히 판별하기','타입 매개변수를 튜플에 넣어 분배를 막으면 never 자체를 한 번에 비교할 수 있어요.',
 'type A<T> = T extends never ? 1 : 0;\ntype B<T> = [T] extends [never] ? 1 : 0;',
 ['A<never>는요?','never~1~0~unknown','분배 대상이 빈 유니언이라 결과도 never예요.'],
 ['B<never>는요?','1~0~never~unknown','튜플로 감싸 분배를 막아 [never] 자체를 비교해요.'],
 ['B<string | never>는요?','0~1~never~1 | 0','string과 never의 합집합은 string이에요.'],
 ['B<unknown>은요?','0~1~never~unknown','unknown을 never에 대입할 수 없어요.']);
 lesson('유니언의 공통 키와 전체 키','keyof는 유니언의 모든 멤버에서 안전한 키를 구해요. 분배하면 각 멤버의 키를 모을 수 있어요.',
 'type A = { id: number; name: string };\ntype B = { id: number; age: number };\ntype Keys<T> = T extends unknown ? keyof T : never;',
 ['keyof (A | B)는요?','"id"~"name"~"age"~never','모두에게 있는 키는 id뿐이에요.'],
 ['Keys<A | B>는요?','"id" | "name" | "age"~"id"~"name" | "age"~never','분배한 뒤 각 멤버의 키를 합쳐요.'],
 ['keyof (A & B)는요?','"id" | "name" | "age"~"id"~"age"~never','두 요구 사항을 모두 만족하므로 세 키가 존재해요.'],
 ['(A | B)["id"]는요?','number~string~never~unknown','양쪽에서 같은 숫자 타입이에요.']);
 lesson('값 타입을 기준으로 키 걸러내기','키 재매핑에서 never가 된 키는 사라져요. 속성 전체가 조건을 충족하는지 확인하세요.',
 'type Text<T> = { [K in keyof T as T[K] extends string ? K : never]: T[K] };\ntype U = { name: string; id: number; tag: "ok"; note: string | null };\n// strictNullChecks 사용',
 ['keyof Text<U>는요?','"name" | "tag"~"name"~"name" | "note"~"id"','문자열 리터럴 역시 string에 대입할 수 있어요.'],
 ['note가 제외되는 원인은요?','null을 포함함~이름 길이~키가 문자열임~리터럴이 아님','string | null 전체는 string에 대입되지 않아요.'],
 ['Text<U>["tag"]는요?','"ok"~string~never~boolean','값을 T[K] 그대로 유지하여 리터럴이 보존돼요.'],
 ['id 같은 숫자 키만 남기려면 조건은요?','T[K] extends number~K extends number~K extends string~T extends string','키의 이름 대신 키에 대응하는 값 타입을 비교해요.']);
 lesson('브랜드로 ID 혼동 막기','고유 심벌을 타입의 구별 표식으로 쓰면 두 문자열 ID를 분리할 수 있어요. 입력값 자체의 검증은 별도로 필요해요.',
 'declare const brand: unique symbol;\ntype Id<K> = string & { readonly [brand]: K };\ntype User = Id<"user">; type Post = Id<"post">;\ndeclare const u: User; declare const p: Post;\ndeclare function load(id: User): void;',
 ['허용되는 호출은요?','load(u)~load(p)~load("42")~load(42)','브랜드가 user인 값만 매개변수에 맞아요.'],
 ['const s: string = u는요?','허용됨~항상 오류~숫자로 변환~브랜드 객체를 생성','User는 string의 요구 조건을 모두 만족해요.'],
 ['외부 문자열을 as User로 단언하면요?','런타임 검증은 수행되지 않음~형식 오류 자동 검출~심벌이 문자열에 추가됨~항상 예외 발생','타입 단언은 실행 코드에서 사라져요.'],
 ['브랜드 생성을 둘 위치는요?','형식 검증에 성공한 생성 함수~모든 호출부의 무조건 단언~JSON 문자열 내부~컴파일러 옵션','검증과 타입 부여를 한곳에 모으면 신뢰 경계를 관리하기 쉬워요.']);
 lesson('판별 유니언에서 핸들러 표 만들기','유니언 멤버를 직접 순회하고 판별 속성을 키로 재매핑해 이벤트별로 다른 인자를 강제해요.',
 'type E = {kind:"open"; path:string} | {kind:"close"; code:number};\ntype Handlers = { [M in E as M["kind"]]: (e: M) => void };',
 ['keyof Handlers는요?','"open" | "close"~"kind"~"path" | "code"~string','각 kind의 리터럴을 속성 이름으로 사용해요.'],
 ['open의 콜백에서 e.path의 타입은요?','string~number~unknown~never','open 멤버 자체를 매개변수로 받았어요.'],
 ['close 콜백에서 e.path에 바로 접근하면요?','타입 오류~빈 문자열~항상 null~항상 number','close 멤버에는 path가 없어요.'],
 ['E에 kind가 save인 멤버를 추가하면 기존 핸들러 객체는요?','save도 구현해야 함~아무 변화 없음~모든 키가 사라짐~open이 선택적이 됨','매핑 결과에서 새 키도 필수 속성이 돼요.']);
 lesson('가변 튜플 이어 붙이기','readonly 제약으로 상수 튜플을 받고 펼치기로 위치와 길이 정보를 유지해요.',
 'type Join<A extends readonly unknown[], B extends readonly unknown[]> = [...A, ...B];\ntype R = Join<readonly [1,"x"], [true,2]>;',
 ['R["length"]는요?','4~number~2~3','양쪽 길이가 고정이라 합도 리터럴 4예요.'],
 ['R[2]는요?','true~boolean~"x"~2','0부터 센 세 번째 위치는 두 번째 튜플의 첫 값이에요.'],
 ['R[number]는요?','1 | "x" | true | 2~number~unknown~never','숫자 인덱스로 가능한 원소 타입을 모아요.'],
 ['새 R 자체도 readonly인가요?','아니요, 새 튜플은 가변이에요~항상 readonly예요~앞 두 칸만 readonly예요~타입 오류예요','결과의 펼치기 바깥에 readonly가 없어요.']);
 lesson('재귀로 튜플 뒤집기','첫 원소를 분리한 뒤 누산기 앞에 붙이며 나머지 튜플을 줄여 가요.',
 'type Rev<T extends unknown[], A extends unknown[] = []> =\n  T extends [infer H, ...infer R] ? Rev<R, [H,...A]> : A;',
 ['Rev<[1,2,3]>은요?','[3,2,1]~[1,2,3]~[3]~[]','1, 2, 3을 차례대로 누산기의 맨 앞에 넣어요.'],
 ['Rev<[]>는요?','[]~never~unknown~[undefined]','첫 원소가 없어 초기 누산기를 반환해요.'],
 ['Rev<[1], [2,3]>은요?','[1,2,3]~[3,2,1]~[2,3,1]~[1]','기존 누산기의 앞에 1이 추가돼요.'],
 ['Rev<number[]>가 []가 되는 이유는요?','첫 원소를 보장하지 않음~숫자는 재귀 불가~비어 있지 않음이 보장됨~배열이 readonly임','일반 배열은 비어 있을 수도 있어 비어 있지 않은 튜플에 맞지 않아요.']);
 lesson('경로에서 매개변수 뽑기','경로를 슬래시로 분할하고 콜론으로 시작하는 세그먼트에서 이름만 골라내요.',
 'type Part<S> = S extends `:${infer K}` ? K : never;\ntype Params<S> = S extends `${infer H}/${infer T}`\n  ? Part<H> | Params<T> : Part<S>;',
 ['Params<"/users/:id">는요?','"id"~":id"~"users"~never','고정 세그먼트는 never로 사라져요.'],
 ['Params<":a/:b">는요?','"a" | "b"~"a/b"~"b"~["a","b"]','각 세그먼트 결과를 유니언으로 합쳐요.'],
 ['Params<"/home">은요?','never~"home"~""~string','콜론이 붙은 부분이 없어요.'],
 ['Params<":id/:id">의 결과는요?','"id"~["id","id"]~never~"id/id"','동일한 유니언 멤버는 중복되지 않아요.']);
 lesson('함수의 첫 인자 고정','가변 튜플로 첫 번째 매개변수 외의 나머지를 추론해 부분 적용 함수를 만들어요.',
 'declare function bindFirst<A, R extends unknown[], O>(\n  fn: (a:A, ...r:R)=>O, a:A\n): (...r:R)=>O;\nconst f = bindFirst((x:number,y:string,z:boolean)=>z?y:String(x), 1);',
 ['Parameters<typeof f>는요?','[string, boolean]~[number, string]~[boolean]~[]','x는 이미 1로 고정했어요.'],
 ['ReturnType<typeof f>는요?','string~number~boolean~void','두 반환 경로 모두 문자열이에요.'],
 ['호출 가능한 식은요?','f("ok", true)~f(1, "ok", true)~f(true, "ok")~f("ok")','남은 매개변수의 순서와 수가 일치해요.'],
 ['declare function 선언만으로 실행 구현이 생기나요?','아니요, 별도 구현이 필요해요~네, 자동 생성돼요~첫 인자만 구현돼요~항상 Promise가 돼요','주변 선언은 타입을 제공하며 함수 본문은 생성하지 않아요.']);
 lesson('문자열에서 숫자 리터럴 추론','TypeScript 4.8 이상에서는 제한된 infer로 숫자로 왕복 가능한 문자열을 숫자 리터럴로 추론해요.',
 'type Parse<S> = S extends `${infer N extends number}` ? N : never;',
 ['Parse<"42">는요?','42~"42"~never~bigint','표준 숫자 표기와 일치해 숫자 리터럴을 얻어요.'],
 ['Parse<"abc">는요?','never~0~NaN~string','숫자 제약을 충족하지 않아요.'],
 ['Parse<"1.0">는요?','number~"1.0"~never~리터럴 1','숫자 1을 문자열로 되돌리면 1.0이 아니므로 넓은 number로 남아요.'],
 ['Parse<"2" | "x">는요?','2~"2" | "x"~never~2 | "x"','각 멤버에 분배한 결과에서 never가 제거돼요.']);
 lesson('상태별 허용 동작 제한','현재 상태를 키로 사용해 그 시점에 가능한 동작만 선택해요.',
 'type Actions = { idle:"start"; busy:"finish" | "cancel"; done:"reset" };\ntype Allowed<S extends keyof Actions> = Actions[S];',
 ['Allowed<"busy">는요?','"finish" | "cancel"~"start"~"reset"~"busy"','busy에 대응하는 두 동작을 얻어요.'],
 ['Allowed<"idle" | "done">는요?','"start" | "reset"~"idle" | "done"~never~"finish"','두 키의 값 타입을 합쳐요.'],
 ['Allowed<"paused">는요?','제약 조건 오류~never~unknown~"reset"','paused는 정의한 키 목록에 없어요.'],
 ['전체 동작을 추출하는 식은요?','Actions[keyof Actions]~keyof Actions~Actions["idle"]~typeof Actions','모든 키로 인덱싱해 가능한 값을 모아요.']);
 lesson('정확한 콜백 수신자','명시적인 this 매개변수는 호출 문맥을 검사하지만 실제 인자 수에는 포함되지 않아요.',
 'type Counter = { value:number };\nfunction add(this: Counter, n:number){this.value+=n;}\nconst c = {value:2};\n// strict 모드',
 ['Parameters<typeof add>는요?','[number]~[Counter, number]~[Counter]~[]','가짜 this 매개변수는 일반 인자 튜플에서 빠져요.'],
 ['add.call(c,3) 직후 c.value는요?','5~2~3~undefined','this가 c로 바인딩돼 c.value를 수정해요.'],
 ['수신자 타입만 뽑는 유틸리티는요?','ThisParameterType<typeof add>~ReturnType<typeof add>~InstanceType<typeof add>~Parameters<typeof add>','명시한 this 타입을 추출해요.'],
 ['수신자를 미리 고정하는 호출은요?','add.bind(c)~add(c)~add.call(3,c)~new add(c)','bind는 지정한 수신자를 사용하는 새 함수를 만들어요.']);
 lesson('오버로드와 추론 경계','호출은 일치하는 오버로드를 고르지만 ReturnType은 마지막 선언을 기준으로 추론해요.',
 'declare function convert(x:string):number;\ndeclare function convert(x:number):string;\ndeclare function convert(x:string|number):string|number;',
 ['convert("42")의 정적 타입은요?','number~string~boolean~never','첫 번째 오버로드가 맞아요.'],
 ['convert(42)의 정적 타입은요?','string~number~unknown~void','두 번째 오버로드가 맞아요.'],
 ['ReturnType<typeof convert>는요?','string | number~number~string~never','마지막 호출 시그니처를 사용해요.'],
 ['세 번째 선언을 제거하고 유니언 타입 변수를 전달하면요?','일치하는 오버로드 없음~자동으로 두 번 호출~항상 string~항상 number','단일 시그니처가 인자 전체 타입을 받을 수 있어야 해요.']);
 lesson('추론 후보 제어하기','TypeScript 5.4의 NoInfer로 기본값이 허용 목록의 타입을 넓히지 못하도록 해요.',
 'declare function select<C extends string>(\n  options: readonly C[], initial: NoInfer<C>\n): C;\nconst opts = ["red","blue"] as const;',
 ['select(opts,"red")의 반환 타입은요?','"red" | "blue"~"red"~string~unknown','후보는 첫 인자에서만 추론해요.'],
 ['select(opts,"green")은요?','타입 오류~항상 허용~런타임 변환~옵션에 자동 추가','추론된 유니언에 green이 없어요.'],
 ['NoInfer의 영향은요?','해당 위치의 추론 후보 수집 차단~타입 검사 생략~배열 동결~런타임 검증','이미 결정된 타입에 대한 검사는 유지해요.'],
 ['첫 인자가 string[]으로 넓어지면요?','임의 문자열이 허용될 수 있음~항상 never~숫자만 허용~타입이 무조건 red로 고정','리터럴 정보를 잃으면 C가 string이 될 수 있어요.']);
 lesson('비동기 결과를 보존하는 래퍼','Awaited는 중첩된 Promise 계열 타입을 재귀적으로 풀어 실제 완료 값을 구해요.',
 'type Done<F extends (...a:any[])=>unknown> = Awaited<ReturnType<F>>;\ntype Load = () => Promise<{ id:number } | null>;\n// strict 모드',
 ['Done<Load>는요?','{ id:number } | null~Promise<number>~number~never','Promise를 풀어도 null 가능성은 남아요.'],
 ['Done<()=>number>는요?','number~Promise<number>~void~unknown','비동기 객체가 아닌 값은 그대로예요.'],
 ['Awaited<Promise<Promise<string>>>은요?','string~Promise<string>~never~unknown','포장된 타입을 재귀적으로 풀어요.'],
 ['null을 제외한 완료 타입은요?','NonNullable<Done<Load>>~Required<Load>~Partial<Load>~Parameters<Load>','NonNullable은 null과 undefined를 제거해요.']);
 lesson('선택 속성과 누락 구분','exactOptionalPropertyTypes를 쓰면 키를 생략하는 것과 undefined를 명시하는 것을 구별해요.',
 'type Patch = { name?:string };\n// strict, exactOptionalPropertyTypes 사용',
 ['Patch에 대입 가능한 값은요?','{}~{name:undefined}~{name:null}~{name:4}','선택 속성은 생략할 수 있어요.'],
 ['p: Patch에서 p.name 읽기 타입은요?','string | undefined~string~null~never','속성이 없을 수 있어요.'],
 ['"name" in p 검사 후 존재하는 p.name의 타입은요?','string~unknown~null~never','선언상 존재하는 키에는 문자열만 허용했어요.'],
 ['undefined를 명시적으로 넣도록 허용하는 선택 속성은요?','name?: string | undefined~name?: string~name: string~name?: never','속성 값 타입에 undefined를 직접 포함해야 해요.']);
 lesson('안전한 인덱스 접근','noUncheckedIndexedAccess는 존재 여부를 보장할 수 없는 인덱스 조회에 undefined를 포함해요.',
 'declare const map: Record<string, number>;\ndeclare const a: number[];\nconst pair = [1,2] as const;\n// strict, noUncheckedIndexedAccess 사용',
 ['map["missing"]의 정적 타입은요?','number | undefined~number~never~string','키가 실제로 없을 가능성이 있어요.'],
 ['a[0]의 타입은요?','number | undefined~number~0~null','일반 배열은 비어 있을 수 있어요.'],
 ['pair[1]의 타입은요?','2~number | undefined~1~never','고정 길이 튜플에서 존재하는 위치예요.'],
 ['누락 시에만 10으로 대체하고 0은 유지하려면요?','map[k] ?? 10~map[k] || 10~map[k]!~Number(map[k])','널 병합은 유효한 숫자 0을 그대로 둬요.']);
 lesson('선언 병합과 확장 범위','같은 범위의 인터페이스 선언은 합쳐져요. 같은 이름의 일반 속성은 호환되는 동일 타입으로 선언해야 해요.',
 'interface Config { path:string }\ninterface Config { retries:number }',
 ['두 선언 뒤 필수 속성은요?','path와 retries~path만~retries만~없음','두 선언의 멤버가 하나의 인터페이스에 모여요.'],
 ['추가로 path: number를 선언하면요?','타입 충돌 오류~자동 유니언~뒤 선언으로 대체~런타임 경고','같은 일반 속성의 타입이 달라요.'],
 ['같은 이름의 type 별칭 두 개도 병합되나요?','중복 식별자 오류~항상 병합~마지막 별칭만 사용~자동 교차 타입','타입 별칭에는 이 선언 병합 규칙이 없어요.'],
 ['인터페이스를 확장하면 실제 객체에 값이 생성되나요?','아니요, 구현은 따로 필요해요~예, 0으로 초기화돼요~생성자가 추가돼요~자동 검증돼요','인터페이스 선언은 실행 시 사라져요.']);
 lesson('타입 오류 회귀 테스트','@ts-expect-error는 다음 줄의 진단을 예상하며 오류가 사라질 때도 알려 줘요.',
 'declare function save(id:number):void;\n// @ts-expect-error 문자열 ID는 허용하지 않음\nsave("7");',
 ['현재 주석이 기대하는 동작은요?','다음 줄의 타입 오류 억제~문자열을 숫자로 변환~실행 차단~파일 전체 검사 생략','바로 다음 줄의 진단을 대상으로 해요.'],
 ['인자 타입을 number | string으로 바꾸면요?','사용되지 않은 지시문 오류~문자열이 자동 삭제~런타임 예외~아무 진단도 없음','기대했던 오류가 없어졌음을 감지해요.'],
 ['이 지시문만으로 특정 오류 번호까지 검증되나요?','아니요, 다른 오류에도 만족할 수 있어요~예, 항상 고정돼요~문법만 검사해요~주석을 실행해요','테스트할 표현식을 작게 유지해 관련 없는 오류를 줄이세요.'],
 ['JS 파일을 만들지 않고 검사하는 명령은요?','tsc --noEmit~tsc --init~node main.js~npm pack','noEmit은 출력을 만들지 않고 타입 검사를 실행해요.']);
 lesson('라이브러리 선언 파일 배포','실행 코드와 공개 타입 선언을 별도 단계에서 내보낼 수 있어요. 선언 파일도 실제 런타임 API와 일치해야 해요.',
 '{ "compilerOptions": {\n  "declaration": true, "emitDeclarationOnly": true,\n  "outDir": "dist"\n} }\n// 입력 파일은 src/api.ts 하나예요.',
 ['이 설정의 주된 출력은요?','타입 선언 파일~실행 가능한 JS 번들~HTML 문서~네이티브 실행 파일','emitDeclarationOnly는 자바스크립트를 출력하지 않아요.'],
 ['일반 .ts의 선언 파일 확장자는요?','.d.ts~.js~.tsx~.json','공개 API의 타입을 담는 선언 파일이에요.'],
 ['소비자가 런타임 함수를 호출하려면 무엇도 제공해야 할까요?','실제 함수 구현이 담긴 실행 코드~타입 선언만~tsconfig만~인터페이스 이름만','선언은 구현을 대신할 수 없어요.'],
 ['공개 API 타입이 바뀌는지 확인할 검사는요?','소비자 예제를 빌드된 선언과 함께 타입 검사~파일 크기만 비교~코드 줄 수만 비교~출력 디렉터리 이름 변경','실제 배포 경계에서 소비자 코드와의 호환성을 확인해요.']);
})();
