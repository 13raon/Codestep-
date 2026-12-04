// Reference material
// https://docs.python.org/3/library/http.server.html
// https://www.rfc-editor.org/rfc/rfc9110.html
// https://nginx.org/en/docs/beginners_guide.html
// https://nginx.org/en/docs/http/ngx_http_core_module.html
// https://nginx.org/en/docs/http/ngx_http_index_module.html
// https://nginx.org/en/docs/http/ngx_http_proxy_module.html#proxy_pass
// https://nginx.org/en/docs/switches.html
(()=>{
 const q=(prompt,code,choices,why)=>[prompt,code,...choices.split('|'),why];
 const url='http://127.0.0.1:8000/news.html?day=2';
 const cmd='python3 -m http.server 8000 --bind 127.0.0.1 --directory site';
 const site='server {\n    listen 127.0.0.1:8080;\n    root /srv/garden;\n    index index.html;\n}';
 const routes='location / { try_files $uri $uri/ =404; }\nlocation /api/ {\n    proxy_pass http://127.0.0.1:9000;\n}';
 const proxy='location /api/ {\n    proxy_pass http://127.0.0.1:9000/;\n}';
 window.OS_HOST=[
 osUnit('내 첫 웹 서버와 HTTP',['site 폴더만 제공하도록 디렉터리 옵션의 이름을 채우세요.','python3 -m http.server 8000 --bind 127.0.0.1 --___ site','directory','--directory 뒤에 웹 파일을 모아 둔 폴더를 적어요.'],[
 ['로컬 주소 분해하기','라즈베리파이에서 브라우저와 서버를 함께 실행한다고 가정해요. 127.0.0.1은 지금 브라우저가 실행 중인 기기 자신을 가리켜요. 예제는 코드와 결과를 읽는 방식으로 진행해요.',
 q('이 주소에서 서버가 요청을 기다리는 포트는요?',url,'8000|127|2|80','호스트와 경로 사이의 콜론 뒤 숫자가 포트예요.'),
 q('서버가 받을 파일 경로는요?',url,'/news.html|day=2|http|127.0.0.1','물음표 앞까지가 경로이고 뒤쪽은 쿼리예요.'),
 q('요청에 함께 전달되는 쿼리는요?',url,'day=2|news.html|8000|http://','쿼리는 물음표 뒤에 쓰며, 서버 앱이 값을 해석할 수 있어요.'),
 q('노트북 브라우저에서 이 주소를 열면 어느 기기에 접속을 시도할까요?',url,'노트북 자신|별도의 라즈베리파이|공유기|같은 방의 모든 컴퓨터','각 컴퓨터의 루프백 주소는 그 컴퓨터 안으로 이어져요.')],
 ['정적 페이지 준비하기','전용 site 폴더 안에 index.html과 style.css를 준비해요. 정적 서버는 저장된 파일을 읽어 전달하고, 브라우저가 HTML을 해석한 뒤 필요한 파일을 추가로 요청해요.',
 q('사이트의 첫 화면을 담을 파일은요?','site/\n  index.html\n  style.css','index.html|style.css|site.log|package.txt','이 예제의 기본 문서는 index.html이에요.'),
 q('HTML 파일과 같은 폴더에 있는 스타일 파일을 지정하려면요?','<link rel="stylesheet" href="___">','style.css|index.html|/site/site.css|style.js','같은 폴더에 있는 파일은 이름만으로 참조할 수 있어요.'),
 q('아래 HTML이 /index.html이라면 그림 요청 경로는요?','<img src="images/leaf.png" alt="잎">','/images/leaf.png|/index.html/leaf.png|/leaf.png|/images/index.html','브라우저가 문서의 기준 경로에 상대 경로를 붙여요.'),
 q('사이트 폴더에 둘 파일 조합은요?','가상 텃밭 일지 사이트','공개할 HTML과 그림|개인 일기와 전체 홈 폴더|운영체제 백업 파일|모든 프로젝트의 원본 기록','브라우저에서 보이도록 선택한 파일만 사이트 폴더에 모아요.')],
 ['파이썬으로 로컬 미리보기','site 폴더가 있는 위치에서 Python의 http.server를 실행해요. --bind로 이 기기에서만 접속하게 제한해요. 간단한 개발 미리보기용이에요.',
 q('표준 라이브러리 모듈을 실행하는 옵션은요?',cmd,'-m|--bind|--directory|-V','python3 -m 뒤에 실행할 모듈 이름을 적어요.'),
 q('같은 기기에서 홈페이지를 여는 주소는요?',cmd,'http://127.0.0.1:8000/|http://127.0.0.1:8080/|https://127.0.0.1:8000/|file:///8000','여기서는 HTTP 프로토콜과 8000번 포트를 사용해요.'),
 q('브라우저가 /leaf.png를 요청하면 어느 파일을 찾나요?',cmd,'site/leaf.png|site/site/leaf.png|site/index.html|8000/leaf.png','--directory로 지정한 site가 웹 경로의 시작점이에요.'),
 q('터미널에서 직접 실행 중인 미리보기 서버를 끝내는 키는요?',cmd,'Ctrl+C|Ctrl+L|Ctrl+F|Tab','포그라운드에서 실행한 서버에 인터럽트를 보내 종료해요.')],
 ['요청과 응답 읽기','브라우저가 GET으로 자료를 요청하면 서버는 상태 코드, 헤더, 경우에 따라 본문을 보내요. 정적 페이지 한 장에도 여러 요청이 생길 수 있어요.',
 q('요청 메서드를 고르세요.','GET /garden.html HTTP/1.1','GET|garden.html|HTTP/1.1|HTML','요청 줄의 맨 앞은 수행할 동작이에요.'),
 q('자료가 정상적으로 전달된 응답은요?','GET /index.html','200 OK|404 Not Found|500 Internal Server Error|503 Service Unavailable','정상적인 GET 결과에 흔히 쓰는 성공 코드는 200이에요.'),
 q('응답의 자료 형식은요?','HTTP/1.1 200 OK\nContent-Type: text/css','CSS 스타일시트|HTML 문서|JSON 자료|PNG 그림','Content-Type은 본문을 어떤 형식으로 읽을지 알려 줘요.'),
 q('헤더 정보만 보고 싶을 때 사용하는 메서드는요?','서버가 해당 메서드를 지원한다고 가정해요.','HEAD|POST|PATCH|DELETE','HEAD 응답에는 본문이 없고 GET에 대응하는 헤더 정보를 받아요.')],
 ['깨진 그림 고치기','페이지가 열려도 CSS나 그림 요청은 따로 실패할 수 있어요. 웹 서버의 요청 기록에서 파일 경로와 상태 코드를 대응해 보세요.',
 q('다음 기록에서 빠진 자료는요?','GET / 200\nGET /style.css 200\nGET /leaf.png 404','leaf.png|style.css|첫 화면|모든 파일','404가 표시된 경로의 해당 자료를 서버가 찾지 못했어요.'),
 q('대소문자를 구분하는 파일 시스템에서 올바른 참조는요?','실제 파일  site/images/Leaf.png\n문서  site/index.html','images/Leaf.png|images/leaf.png|Images/Leaf.png|Leaf.png','폴더와 파일의 대소문자를 모두 맞춰야 해요.'),
 q('주소와 포트는 맞지만 서버를 종료했어요. 새로 요청하면 어떻게 될까요?','캐시 없이 다시 요청해요. 다른 서버는 없어요.','연결이 성립하지 않아요.|서버가 404를 보내요.|서버가 200을 보내요.|서버가 빈 HTML을 보내요.','요청에 응답할 프로세스가 없으므로 HTTP 상태 코드도 없어요.'),
 q('수정 결과를 확인할 때 적절한 순서는요?','잘못된 그림 경로를 수정하고 저장했어요.','새로고침 후 그림과 요청 결과 확인|브라우저만 닫고 끝내기|HTML 파일 이름만 계속 바꾸기|포트 번호를 임의로 바꾸기','화면과 그림 요청의 응답을 함께 보면 수정이 실제로 반영됐는지 알 수 있어요.')]
 ]),
 osUnit('Nginx로 정적 사이트 호스팅',['요청 경로 앞에 /srv/garden을 붙여 파일을 찾게 하세요. 빈칸에 지시어 이름을 입력하세요.','server {\n    listen 127.0.0.1:8080;\n    ___ /srv/garden;\n}','root','root는 정적 파일을 찾을 기본 디렉터리를 지정해요.'],[
 ['요청을 받는 서버 블록','Nginx가 설치된 라즈베리파이에서 가상의 텃밭 홈페이지를 운영해요. 아래 server 블록은 http 설정 안에 들어가는 예시예요. 전체 설정을 교체하는 파일은 아니에요.',
 q('요청을 받을 주소와 포트를 지정하는 지시어는요?',site,'listen|root|index|include','listen에 127.0.0.1과 8080을 지정했어요.'),
 q('같은 기기에서 확인할 주소는요?',site,'http://127.0.0.1:8080/|http://127.0.0.1:8000/|http://127.0.0.1:9000/|https://127.0.0.1:8080/','미리보기 서버와 구분해 Nginx에 8080번 포트를 지정했어요.'),
 q('다음 중 예시의 문법에 맞는 한 줄은요?','Nginx의 단순 지시어','index index.html;|index = index.html|index(index.html)|index: index.html','단순 지시어는 공백으로 인수를 구분하고 세미콜론으로 끝나요.'),
 q('정적 사이트를 호스팅하는 Nginx의 역할은요?',site,'요청에 맞는 파일을 브라우저에 전달|HTML 파일을 직접 편집|브라우저 화면을 그림으로 저장|매번 운영체제 재설치','웹 서버는 요청을 받고 파일의 내용을 HTTP 응답으로 돌려줘요.')],
 ['문서 루트와 경로','root가 /srv/garden일 때 /images/pot.jpg는 /srv/garden/images/pot.jpg에 대응해요. 주소의 경로와 디스크의 경로를 구분해 보세요.',
 q('GET /about.html 요청이 찾는 파일은요?',site,'/srv/garden/about.html|/srv/about.html|/about.html|/srv/garden/index.html','root 뒤에 /about.html이 이어져요.'),
 q('다음 파일을 요청할 웹 경로는요?','root /srv/garden;\n파일 /srv/garden/css/main.css','/css/main.css|/srv/garden/css/main.css|/main.css|/garden/css/main.css','문서 루트 자체는 웹 경로에서 제외해요.'),
 q('배포 폴더를 바꿨어요. /logo.svg에 대응하는 파일은요?','root /srv/releases/v2;','/srv/releases/v2/logo.svg|/srv/releases/logo.svg|/srv/releases/v2/index.html|/srv/garden/logo.svg','새 root가 기준 경로가 돼요.'),
 q('다음 요청에서 파일 이름에 포함되지 않는 부분은요?','GET /img/pot.png?v=3 HTTP/1.1','?v=3|pot.png|img|.png','쿼리는 경로와 분리돼 정적 파일 이름에 붙지 않아요.')],
 ['첫 화면과 하위 페이지','디렉터리 주소에 요청이 오면 index 지시어가 지정한 파일을 순서대로 찾아요. 서로 다른 폴더에 같은 이름의 첫 화면을 둘 수 있어요.',
 q('GET / 요청에서 표시할 기본 파일은요?',site,'/srv/garden/index.html|/srv/index.html|/index|/srv/garden.html','/에 대응하는 폴더에서 index.html을 찾아요.'),
 q('GET /notes/에 필요한 첫 화면은요?',site,'/srv/garden/notes/index.html|/srv/garden/notes.html|/srv/garden/index.html|/srv/notes/index.html','주소가 하위 디렉터리라면 그 안에서 첫 페이지를 찾아요.'),
 q('두 문서가 모두 있을 때 먼저 찾는 이름은요?','index home.html index.html;','home.html|index.html|welcome.html|둘을 합쳐서 표시','index의 후보는 왼쪽부터 순서대로 검사해요.'),
 q('다음 설정에서 home.html은 없고 index.html만 있어요. 어느 파일을 사용하나요?','index home.html index.html;','index.html|home.html|home.htm|항상 404','첫 후보가 없으면 다음 후보를 찾아요.')],
 ['경로에 따라 파일 선택하기','location은 요청 경로에 맞는 처리 규칙을 묶어요. try_files는 파일과 폴더 후보를 순서대로 확인한 뒤 모두 없으면 지정한 결과로 끝낼 수 있어요.',
 q('가장 먼저 확인하는 대상은요?','try_files $uri $uri/ =404;','현재 URI에 대응하는 파일|기본 오류 페이지|새 데이터베이스|상위 폴더 전체','첫 인수 $uri가 현재 요청 경로를 나타내요.'),
 q('디렉터리 존재 여부를 확인하는 후보는요?','try_files $uri $uri/ =404;','$uri/|=404|try_files|$args','후보 끝에 슬래시가 있으면 디렉터리를 검사해요.'),
 q('후보가 모두 없을 때의 상태 코드는요?','try_files $uri $uri/ =404;','404|200|301|500','마지막 =404는 해당 상태 코드로 처리를 끝내요.'),
 q('두 접두사 규칙만 있을 때 /images/pot.jpg를 처리하는 블록은요?','location / { ... }\nlocation /images/ { ... }','/images/|/|둘 다 동시에|일치하는 블록 없음','접두사 규칙끼리는 더 길게 일치하는 쪽이 선택돼요.')],
 ['배포 후 설정 반영하기','Nginx 설정을 바꿨다면 먼저 문법을 검사하고 통과하면 다시 읽게 해요. 일반적인 정적 파일 내용만 바꿨다면 브라우저에서 결과를 확인하면 돼요.',
 q('설정 문법과 참조 파일 열기를 검사하는 옵션은요?','sudo nginx ___','-t|-v|-h|-V','-t는 설정을 시험해요. 사이트가 기대대로 보이는지는 따로 확인해요.'),
 q('검사에 실패했다면 다음 할 일은요?','nginx: configuration file test failed','표시된 파일과 줄을 수정한 뒤 다시 검사|무조건 새 설정 적용|폴더 이름을 전부 변경|HTML만 새로고침','오류 위치를 확인하고 설정이 통과한 뒤 적용해요.'),
 q('실행 중인 Nginx가 설정을 다시 읽게 하려면요?','설정을 수정하고 검사를 통과했어요.','sudo nginx -s reload|nginx -v|nginx -h|nginx -t','reload 신호로 새 설정을 읽게 해요.'),
 q('설정 검사만으로 확인되지 않는 항목은요?','nginx: configuration file test is successful','브라우저에 올바른 사진이 표시되는지|설정 구문 분석 성공 여부|지시어 문법 검사 결과|설정 파일을 읽을 수 있는지','홈페이지와 이미지 등 실제 요청 결과까지 확인해야 배포가 완료돼요.')]
 ]),
 osUnit('웹 앱 호스팅과 리버스 프록시',['/api/로 시작하는 요청을 9000번 앱에 경로 그대로 넘길 지시어를 적으세요.','location /api/ {\n    ___ http://127.0.0.1:9000;\n}','proxy_pass','proxy_pass에 별도 URI를 붙이지 않아 /api/ 경로가 유지돼요.'],[
 ['웹 앱과 정적 파일 나누기','라즈베리파이에 텃밭 대시보드를 만들어 봐요. Nginx는 화면 파일을 보내고 별도 앱은 온도 기록을 읽어 요청 시점에 JSON을 만들어요.',
 q('저장된 모습 그대로 제공하기 적합한 파일은요?','텃밭 대시보드','logo.svg|방금 측정한 온도|최근 10분 평균|현재 시각','로고는 요청 때마다 별도 계산을 하지 않아도 돼요.'),
 q('현재 온도를 반환하는 앱이 처리할 요청은요?','화면 /index.html · 자료 /api/current','GET /api/current|GET /index.html|GET /style.css|GET /logo.svg','자료를 받는 경로를 화면 파일과 분리했어요.'),
 q('다음 JSON에서 습도 값은요?','{"temp": 24, "humidity": 61}','61|24|humidity|temp','humidity에 대응하는 숫자를 읽어요.'),
 q('이 자료를 나타내는 일반적인 Content-Type은요?','{"temp": 24}','application/json|text/css|image/png|text/html','JSON 문서의 미디어 형식은 application/json이에요.')],
 ['요청을 두 프로그램에 나누기','같은 파이에서 Nginx는 8080번, 이미 실행 중인 앱은 9000번에서 기다려요. 리버스 프록시는 브라우저의 요청을 대신 앱으로 전달하고 응답을 돌려줘요.',
 q('브라우저가 처음 접속할 포트는요?','브라우저 → Nginx :8080 → 앱 :9000','8080|9000|80|443','브라우저는 앞단의 Nginx에 접속해요.'),
 q('Nginx가 앱에 접속할 때 사용하는 포트는요?',routes,'9000|8080|404|8000','proxy_pass에 앱 주소와 9000번이 적혀 있어요.'),
 q('앱에 전달되는 요청은요?',routes,'/api/temperature|/style.css|/index.html|/images/pot.jpg','/api/로 시작하는 요청만 앱에 전달하도록 구성했어요.'),
 q('이 두 블록이 들어갈 위치는요?',routes,'해당 사이트의 server 블록 내부|HTML 문서의 head 내부|CSS 파일 마지막|JSON 응답 내부','이 예제는 server 안에서 경로별 location을 나눠요.')],
 ['끝 슬래시가 바꾸는 경로','단순한 접두사 location에서 proxy_pass의 주소 뒤에 경로를 쓰면 일치한 접두사를 해당 경로로 교체해요. 별도 경로가 없으면 원래 요청 경로를 유지해요.',
 q('브라우저가 /api/current를 요청했어요. 앱이 받을 경로는요?',routes,'/api/current|/current|/api/|/','9000 뒤에 URI가 없어 /api/가 유지돼요.'),
 q('이번에도 /api/current를 요청했어요. 앱이 받을 경로는요?',proxy,'/current|/api/current|/api/api/current|/','9000 뒤의 /가 /api/ 접두사를 대신해요.'),
 q('다음 설정에서 /api/day/2는 어떻게 전달되나요?','location /api/ {\n    proxy_pass http://127.0.0.1:9000/v1/;\n}','/v1/day/2|/api/day/2|/day/2|/v1/api/day/2','/api/ 부분만 /v1/으로 교체해요.'),
 q('앱이 /api/current를 그대로 기대해요. 어떤 설정이 맞나요?','location /api/ { ... }','proxy_pass http://127.0.0.1:9000;|proxy_pass http://127.0.0.1:9000/;|proxy_pass http://127.0.0.1:9000/v1/;|index current;','뒤에 별도 URI가 없는 첫 형태에서 접두사가 보존돼요.')],
 ['상태 코드와 운영 기록','페이지는 열리지만 측정값이 비어 있다면 화면 요청과 자료 요청을 나눠 봐요. Nginx의 접근 기록과 오류 기록, 앱의 처리 기록을 같은 시간대에 맞춰 비교해요.',
 q('문제가 생긴 경로는요?','GET /index.html 200\nGET /api/current 502','/api/current|/index.html|/style.css|모두 정상','첫 화면은 성공했고 자료 요청에서 프록시 오류가 발생했어요.'),
 q('다음 오류 기록과 관련 깊은 점검 항목은요?','Nginx 502 · 연결 거절\n설정상 앱 주소 127.0.0.1:9000','앱 실행 여부와 설정한 포트|HTML 글자색|화면 해상도|로고의 가로 길이','앱이 멈췄거나 다른 포트를 사용하면 연결이 거절될 수 있어요.'),
 q('앱이 실제로 받은 경로와 기대한 경로가 달라요. 무엇을 확인할까요?','기대 /api/current\n앱 기록 GET /current 404','proxy_pass의 경로 부분|그림 해상도|서버의 시간대|HTML 언어 속성','접두사 교체로 경로가 바뀌었을 수 있어요.'),
 q('게이트웨이가 앱 응답을 제때 받지 못했다는 상태는요?','앱의 오래 걸리는 계산을 기록과 대조해요.','504 Gateway Timeout|200 OK|301 Moved Permanently|404 Not Found','504는 상위 서버에서 제때 응답이 오지 않았음을 나타내요.')],
 ['텃밭 대시보드 배포 점검','로컬 사이트를 완성했다면 HTML, 스타일, 자료 응답, 화면의 값을 차례대로 검토해요. 각 단계의 예상 결과를 기록하면 업데이트 뒤에도 같은 검사를 반복할 수 있어요.',
 q('두 프로그램이 모두 필요할 때 올바른 구성은요?','같은 기기, 같은 IPv4 주소, 소켓 공유 없음','Nginx 8080과 앱 9000|둘 다 8080|둘 다 9000|브라우저만 실행','각 프로세스가 다른 포트에서 요청을 받아요.'),
 q('정적 화면에 최신 데이터를 표시할 상대 요청 경로는요?','Nginx의 /api/가 앱으로 연결돼요.','/api/current|/srv/garden|/index.html|/style.css','브라우저에서 같은 사이트의 API 경로를 사용하면 Nginx가 앱으로 전달해요.'),
 q('응답은 성공했지만 화면이 비었어요. 먼저 맞출 부분은요?','응답 {"temp": 23}\n화면 코드 data.temperature','화면 코드의 속성을 data.temp로 변경|Nginx 포트를 변경|index.html을 삭제|로고 파일을 교체','응답의 키가 temp이므로 같은 이름의 속성을 읽어야 해요.'),
 q('새 버전의 결과를 검증하기에 가장 알맞은 기록은요?','오늘 배포한 대시보드 점검표','화면·스타일·API 응답과 실제 표시값|사이트 제목만 기록|서버 케이스 색상만 기록|HTML 파일의 글자 수만 기록','여러 요청의 성공 여부와 화면의 실제 값까지 대조해야 기능을 검증할 수 있어요.')]
 ])
 ];
})();
