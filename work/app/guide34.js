// Short reading cues tied to syntax actually present in the example.
const Guide34=(()=>{
 const cues=[
 ['cpp piCpp arduino',/#include\s*</,'#include','꺾쇠 안 이름에 해당하는 헤더를 불러와요. 아래 코드가 어떤 도구를 쓰는지 확인하세요.'],
 ['cpp piCpp arduino',/\b(?:int|double|auto|char|float)\s*\*\s*\w/,'*와 주소','선언에서 *가 붙은 이름은 포인터예요. 식에서 *p는 p가 가리키는 대상을 뜻해요.'],
 ['cpp piCpp',/std::cin\s*>>/,'std::cin >>','표준 입력에서 값을 읽어 오른쪽 변수에 저장해요. 입력이 변수의 타입과 맞는지 확인하세요.'],
 ['cpp piCpp',/std::cout\s*<</,'std::cout <<','오른쪽 값을 출력으로 보내요. 여러 번 이어 쓰더라도 값 사이에 공백은 자동으로 생기지 않아요.'],
 ['cpp piCpp arduino java',/\bint\s+\w+\s*=/,'int','정수로 값을 보관해요. = 오른쪽을 계산한 뒤 왼쪽 이름을 통해 그 값을 읽을 수 있어요.'],
 ['cpp piCpp java js ts arduino',/\bfor\s*\([^;]+;[^;]+;[^)]+\)/,'for (시작; 조건; 갱신)','처음에 한 번 준비하고, 조건이 참이면 본문을 실행해요. 그다음 갱신하고 다시 조건으로 돌아가요.'],
 ['cpp piCpp java js ts arduino',/\breturn\b/,'return','여기서 현재 함수 실행을 마쳐요. 뒤에 식이 있으면 그 결과를 호출한 곳으로 돌려줘요.'],
 ['start py pi piServer',/\bprint\(/,'print(값)','괄호 안에서 식을 먼저 계산한 다음 출력해요. 기본적으로 출력이 끝나면 다음 줄로 이동해요.'],
 ['start py pi piServer',/\binput\(/,'input()','한 줄을 읽어 문자열로 돌려줘요. 정수 계산이라면 int로 바꿀 수 있는 입력인지 확인하세요.'],
 ['start py pi piServer',/\brange\(/,'range','끝값 바로 앞에서 멈춰요. range(2, 5)는 2, 3, 4를 차례로 제공해요.'],
 ['start py pi piServer',/\bdef\s+\w+\(/,'def','함수를 정의해요. 들여쓴 본문은 함수를 호출했을 때 실행돼요.'],
 ['js ts',/\bconst\s+/,'const','이 이름에 다른 값을 다시 대입할 수 없어요. 연결된 객체의 속성까지 고정하지는 않아요.'],
 ['js ts',/\blet\s+/,'let','현재 블록에서 쓸 변수를 선언해요. 나중에 값을 다시 대입할 수 있어요.'],
 ['js ts',/=>/,'=>','화살표 앞은 매개변수, 뒤는 함수의 동작이에요. 중괄호 없이 식 하나만 쓰면 그 결과를 반환해요.'],
 ['js ts',/===/,'===','타입을 변환하지 않고 비교해요. 숫자 2와 문자열 "2"를 비교하면 false예요.'],
 ['js ts',/console\.log\(/,'console.log','괄호 안에 식을 쓰면 계산된 값을 콘솔에서 확인할 수 있어요.'],
 ['ts',/:\s*(?:number|boolean|string)\b/,': 타입','이름 뒤의 콜론은 어떤 종류의 값을 허용할지 명시해요. 타입 검사는 실행 전에 이 약속을 확인해요.'],
 ['java',/System\.out\.println\(/,'println','값을 출력한 뒤 줄을 바꿔요. 연달아 두 번 호출하면 두 줄이 돼요.'],
 ['java',/\bnew\s+\w+/,'new','새 객체를 만들고 생성자를 호출해요. 같은 내용으로 두 번 만들어도 별개의 객체일 수 있어요.'],
 ['java',/\.equals\(/,'equals','문자열이라면 두 값의 글자 내용이 같은지 비교해요. 참조가 같은지 확인하는 ==와 구별하세요.'],
 ['arduino',/\bpinMode\(/,'pinMode','첫 인수는 핀 번호, 둘째는 동작 모드예요. 입력을 받을 핀인지 신호를 보낼 핀인지 정해요.'],
 ['arduino',/\bdigitalWrite\(/,'digitalWrite','출력으로 설정한 핀을 HIGH 또는 LOW로 바꿔요. LED가 켜지는 쪽은 회로 연결에 따라 달라요.'],
 ['arduino',/\bdelay\(/,'delay','괄호 안의 밀리초만큼 현재 흐름이 기다려요. 1000이면 1초예요.'],
 ['github',/git add\b/,'git add','지금 파일의 내용을 다음 커밋 후보로 올려요. 이후 다시 수정한 내용은 따로 추가해야 해요.'],
 ['github',/git commit\b/,'git commit','스테이징한 내용을 로컬 기록에 남겨요. 이 단계만으로 원격 저장소가 갱신되지는 않아요.'],
 ['github',/git fetch\b/,'git fetch','원격 정보를 가져와요. 그 작업만으로 현재 작업 브랜치에 변경이 합쳐지지는 않아요.'],
 ['piOS piServer pi piCpp',/\bcd\s+/,'cd','셸이 기준으로 삼는 현재 폴더를 바꿔요. 다음 상대 경로는 이동한 폴더를 기준으로 읽어요.'],
 ['piOS piServer pi piCpp',/\bpython3\s+[^\n]+\.py/,'python3 파일명','셸이 파이썬을 시작하고 파일 이름을 전달해요. 파이썬 코드 안에 적는 문장이 아니에요.'],
 ['piServer piOS java js ts',/\bGET\s+\//,'GET','경로로 지정한 자원의 표현을 요청해요. 응답의 상태 코드와 본문을 구분해 읽으세요.'],
 ['piServer piOS java py',/\bSELECT\b.*\bFROM\b/i,'SELECT … FROM','SELECT 뒤에는 가져올 열이나 식을, FROM 뒤에는 기준이 되는 테이블을 적어요.']
 ];
 return code=>{
  const found=cues.filter(([keys,pattern])=>keys.split(' ').includes(lang())&&pattern.test(code)).slice(0,3);
  return found.length?'<div class="explain34"><h3>문법 짚어 보기</h3>'+found.map(([,,token,body])=>'<div><code>'+safe(token)+'</code><p>'+body+'</p></div>').join('')+'</div>':''
 }
})();
