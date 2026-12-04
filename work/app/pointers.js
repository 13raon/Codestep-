(() => {
  let n = 0;
  const order = [1, 3, 0, 2, 3, 0, 2, 1, 2, 3, 1, 0, 1, 0, 3, 2, 3, 2, 0, 1];
  function q(prompt, code, options, why) {
    const choices = options.split('~');
    const answer = order[n++];
    [choices[0], choices[answer]] = [choices[answer], choices[0]];
    return {prompt, code, choices, answer, why};
  }
  const out = (code, options, why) => q('실행하면 무엇이 출력될까요?', code, options, why);
  const lesson = (title, tip, ...questions) => ({title, tip, questions});
  window.POINTERS = [
    lesson('주소와 역참조',
      'int x = 7;에서 x는 정수 7을 담아요. int* p = &x;라고 쓰면 p는 x의 주소를 담아요. *p로 그 주소에 있는 x를 읽거나 바꿀 수 있어요.',
      q('정수 x의 주소를 저장할 p의 자료형은 무엇일까요?',
        'int x = 7;\n___ p = &x;', 'int*~int~int&~double*',
        '&x는 int 객체의 주소예요. int*는 이런 주소를 저장하는 포인터 타입이에요.'),
      q('포인터 p가 x를 가리키도록 빈칸을 채우세요.',
        'int x = 7;\nint* p = ___;', '&x~x~*x~&p',
        '&는 변수의 주소를 구해요. x는 값 7이고 &x는 그 값이 저장된 위치예요.'),
      out('int x = 7;\nint* p = &x;\nx = 9;\nstd::cout << *p;', '9~7~x의 주소~p의 주소',
        '*p는 p가 가리키는 x를 읽어요. 현재 x의 값은 9예요. 이렇게 주소를 따라가서 객체에 접근하는 것을 역참조라고 해요.'),
      out('int x = 7;\nint* p = &x;\n*p += 3;\nstd::cout << x;', '10~7~3~x의 주소',
        '*p에 3을 더하면 x가 직접 바뀌어요. p에 저장된 주소는 그대로예요.')),
    lesson('포인터와 참조로 전달하기',
      'int* p는 주소를 저장하므로 다른 대상을 가리킬 수 있어요. int& r = x;에서 r은 x의 또 다른 이름이에요. 함수가 원본을 바꾸려면 포인터로 *p에 쓰거나 참조로 r에 써요.',
      out('int x = 2, y = 8;\nint* p = &x;\np = &y;\n*p = 5;\nstd::cout << x << " " << y;', '2 5~5 8~5 5~2 8',
        'p = &y는 포인터의 대상을 y로 바꿔요. 그다음 *p = 5가 y를 바꿔요.'),
      out('int x = 2, y = 8;\nint& r = x;\nr = y;\nr++;\nstd::cout << x << " " << y;', '9 8~2 9~8 9~2 8',
        'r = y는 y의 값 8을 x에 복사해요. r은 여전히 x의 별명이므로 r++는 x를 9로 만들어요.'),
      q('함수에 x의 주소를 넘겨 x를 1 증가시키려면 어떻게 호출할까요?',
        'void inc(int* p) { ++(*p); }\nint main() {\n    int x = 4;\n    ___;\n}', 'inc(&x)~inc(x)~inc(*x)~inc(&inc)',
        'inc가 받는 값은 int*예요. &x를 전달하면 함수 안의 *p가 원래 x를 가리켜요.'),
      out('void clear(int* p) { p = nullptr; }\nint main() {\n    int x = 4;\n    int* a = &x;\n    clear(a);\n    std::cout << *a;\n}', '4~0~nullptr~컴파일 오류',
        'p는 a에 든 주소의 복사본이에요. p에 다른 주소를 대입해도 a는 그대로예요. 호출자의 포인터 자체를 바꾸려면 int*&로 받을 수 있어요.')),
    lesson('널 포인터와 const',
      'nullptr는 아무 객체도 가리키지 않는다는 뜻이에요. const int* p는 *p를 통한 변경을 막고, int* const p는 p에 다른 주소를 넣는 것을 막아요.',
      q('대상이 아직 없는 포인터를 명시적으로 초기화한 코드는 무엇일까요?',
        '', 'int* p = nullptr;~int* p;~int p = 0;~int* p = new int(0);',
        'nullptr로 초기화하면 대상이 없다는 사실을 검사할 수 있어요. 함수 안의 초기화하지 않은 지역 포인터는 사용하면 안 돼요.'),
      out('int* p = nullptr;\nif (p && *p > 0) std::cout << "양수";\nelse std::cout << "없음";', '없음~양수~0~컴파일 오류',
        '&&는 왼쪽이 거짓이면 오른쪽을 평가하지 않아요. p가 널이어서 *p를 읽지 않고 else로 가요.'),
      q('아래 선언 뒤에 컴파일할 수 있는 문장은 무엇일까요?',
        'int x = 1, y = 2;\nconst int* p = &x;', 'p = &y;~*p = 9;~++(*p);~int* q = p;',
        'const int*는 p를 통해 정수를 수정할 수 없다는 뜻이에요. p가 가리키는 대상은 바꿀 수 있어요.'),
      q('가리키는 대상은 고정하고 그 값은 바꿀 수 있게 선언하세요.',
        'int x = 1;\n___ = &x;\n*p = 9;', 'int* const p~const int* p~const int* const p~int& p',
        '* 뒤의 const는 포인터 p 자체에 적용돼요. p가 가리키는 x는 수정할 수 있어요.')),
    lesson('배열과 포인터 연산',
      'int a[] = {3, 6, 9};에서 int* p = a;는 p를 첫 원소에 연결해요. p + 1은 다음 정수의 주소예요. 배열 끝 바로 다음 주소는 반복 종료를 표시할 때만 쓰고 역참조하지 마세요.',
      out('int a[] = {3, 6, 9};\nint* p = a;\nstd::cout << *(p + 1);', '6~3~4~9',
        'p + 1은 정수 한 칸을 이동한 주소예요. *(p + 1)은 a[1]과 같아요.'),
      out('int a[] = {3, 6, 9};\nint* p = &a[1];\np[1] = 7;\nstd::cout << a[2];', '7~9~6~3',
        'p[1]은 *(p + 1)이에요. p가 두 번째 원소를 가리키므로 한 칸 뒤의 세 번째 원소가 바뀌어요.'),
      q('반복문이 배열의 세 원소를 정확히 한 번씩 읽도록 끝 주소를 고르세요.',
        'int a[] = {3, 6, 9};\nint sum = 0;\nfor (int* p = a; p != ___; ++p) {\n    sum += *p;\n}', 'a + 3~a + 2~a + 1~a',
        'a + 3은 마지막 원소 바로 다음 주소예요. p가 이 주소가 되면 조건이 거짓이 되어 반복문을 끝내요.'),
      out('int a[] = {3, 6, 9, 12};\nint* p = &a[1];\nint* q = &a[3];\nstd::cout << q - p;', '2~8~3~6',
        '같은 배열 안에서 포인터끼리 빼면 원소 단위의 거리가 나와요. 인덱스 3과 1의 차이는 2예요.')),
    lesson('객체 수명과 스마트 포인터',
      '포인터에 주소가 남아 있어도 그 객체의 수명이 끝났을 수 있어요. 수명이 끝난 객체를 가리키는 포인터는 역참조하면 안 돼요. 소유자가 하나라면 std::unique_ptr로 수명을 관리할 수 있어요.',
      q('블록이 끝난 뒤 p를 역참조하면 안 되는 이유는 무엇일까요?',
        'int* p = nullptr;\n{\n    int x = 7;\n    p = &x;\n}\n// 여기에서 p의 상태는?', '지역 변수 x의 수명이 끝났어요.~p가 자동으로 nullptr가 돼요.~x의 값이 0으로 초기화돼요.~주소를 저장하면 x가 복사돼요.',
        '블록을 벗어나면 x가 사라져요. p가 널인지 확인하는 것만으로는 대상의 수명까지 알 수 없어요.'),
      q('아래 배열을 직접 할당한 뒤 한 번만 해제하려면 무엇을 써야 할까요?',
        'int* p = new int[3]{1, 2, 3};\n___;\np = nullptr;', 'delete[] p~delete p~delete *p~p = nullptr',
        'new[]에는 delete[]를 짝지어요. 주소만 지우면 할당한 메모리를 잃어버려요. 일반적인 배열 관리에는 std::vector가 편리해요.'),
      out('auto p = std::make_unique<int>(7);\nauto q = std::move(p);\nif (!p) std::cout << *q;', '7~0~출력 없음~컴파일 오류',
        '소유권이 q로 이동하고 p는 비어요. q의 수명이 끝나면 관리하던 정수도 자동으로 해제돼요.'),
      q('객체를 계속 살려 두지 않고 관찰하다가 필요할 때만 공유 소유권을 얻으려면 어떤 타입이 알맞을까요?',
        'auto owner = std::make_shared<int>(7);\n___ watch = owner;\nif (auto p = watch.lock()) {\n    std::cout << *p;\n}', 'std::weak_ptr<int>~std::shared_ptr<int>~std::unique_ptr<int>~int*',
        'weak_ptr는 공유 소유자 수를 늘리지 않아요. lock()은 객체가 살아 있으면 shared_ptr를, 수명이 끝났으면 빈 shared_ptr를 돌려줘요.'))
  ];
})();
