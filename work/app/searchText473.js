// Supplement the 2048 walkthrough with three self-contained search lessons.
const SearchText473=[
 ['검색 결과 좁히기','검색 결과가 너무 많거나 적을 때',`
 <p>이번에는 ‘파이썬으로 방향키를 쓰는 게임을 만들고 싶다’고 해 볼게요. 검색할 때는 문장을 <b>언어</b>, <b>주제</b>, <b>꼭 필요한 기능</b>으로 나누고, 조건을 하나씩 바꿔 보세요. 어떤 단어가 결과를 바꾸는지 알 수 있어요.</p>
 <h3>CodeStep에서 세 번에 걸쳐 찾기</h3>
 <ol><li>왼쪽 <b>GitHub 검색</b>에서 ‘파이썬 게임’을 검색하세요. 결과 제목 아래에 표시된 영어 검색어와 언어를 확인해요. Python이 감지되지 않았다면 언어 메뉴에서 직접 선택하세요.</li>
 <li>게임 엔진과 완성된 게임이 섞여 있다면 <code>pygame snake</code>로 바꾸고 언어를 Python으로 맞춰 보세요. Pygame으로 만든 뱀 게임은 방향키 처리를 살펴보기 좋은 예제예요.</li>
 <li>카드 두세 개를 열어 README에 실행 방법이 있는지, 파일 목록에서 게임을 시작하는 파일을 찾을 수 있는지 비교하세요. 원하는 예제가 없으면 목록 아래 <b>결과 더 보기</b>를 눌러 보세요.</li></ol>
 <div class="sample472"><strong>같은 검색어로 정렬만 바꿔 보세요</strong><p>‘별 많은 순’은 관심을 많이 받은 프로젝트부터 보여 줘요. ‘최근 업데이트순’은 최근에 바뀐 저장소를 찾기 좋아요. 두 목록에서 각각 하나씩 열고, 내가 따라 할 수 있는 실행 설명이 어느 쪽에 있는지 읽어 보세요.</p></div>
 <h3>부품명이나 모델명으로 찾기</h3>
 <p>‘아두이노 네오 픽셀’을 검색하면 <code>arduino neopixel</code>도 함께 찾아요. 제품에 적힌 <code>WS2812B</code>로 검색해도 좋아요. 저장소 이름에는 모델명이 없을 수 있으니 <b>README까지 넓게 검색</b>을 눌러 설명서에만 나오는 예제도 확인하세요. 언어 조건은 유지돼요.</p>
 <p>GitHub 검색 결과에 없는 추천 예제가 있으면 <b>앱 추천</b> 버튼으로 바로 이동할 수 있어요. 같은 검색은 2분간 이 창에서 이전 결과를 다시 보여 줘요. 최신 정보를 보려면 <b>새로고침</b>을 누르세요.</p>
 <h3>아무것도 나오지 않는다면</h3>
 <p>먼저 <code>pygame snake</code>에서 <code>pygame</code>만 남겨 보세요. 그래도 결과가 적으면 ‘모든 언어’를 선택해요. 여러 언어를 섞어 만든 저장소는 언어 필터에 걸릴 수 있어요.</p>
 <p>‘앱에 담긴 관련 저장소’가 보이면 CodeStep에 미리 담아 둔 목록을 보고 있어요. 연결 오류나 일시적인 요청 제한 안내가 있다면 잠시 뒤 <b>다시 검색</b>을 누르세요.</p>`],
 ['GitHub 검색 조건','GitHub 웹사이트에서 조건을 조합해 찾기',`
 <p>‘이름에 2048이 있고, JavaScript로 만들었으며, 별이 100개 이상인 게임’을 찾아볼까요? 브라우저에서 GitHub 첫 화면을 열고 상단 검색창에 아래 한 줄을 입력하세요. Enter를 누른 다음 결과 유형에서 <b>Repositories</b>를 선택해요.</p>
 <pre>2048 in:name language:JavaScript stars:&gt;=100</pre>
 <p>이런 검색 조건은 <b>GitHub 웹사이트 검색창</b>에서 사용해요. CodeStep에서는 짧은 검색어를 입력하고 화면의 언어와 정렬 메뉴를 이용하세요.</p>
 <h3>한 줄을 나눠 읽어 보기</h3>
 <ul><li><code>2048 in:name</code>은 저장소 이름에서 2048을 찾아요. 이름이 기억나지 않고 안내문에서 본 단어만 기억나면 <code>2048 in:readme</code>로 바꿔 보세요.</li>
 <li><code>language:JavaScript</code>는 언어를 지정해요. 파이썬으로 만든 버전이 궁금하면 <code>language:Python</code>으로 바꿔 보세요.</li>
 <li><code>stars:&gt;=100</code>은 별이 정확히 100개인 저장소도 포함해요. 처음 공개된 작은 예제를 찾는다면 이 조건을 지워 보세요.</li></ul>
 <div class="sample472"><strong>다른 주제에 응용하기</strong>
 <pre>topic:arduino servo in:readme pushed:&gt;=2025-01-01</pre>
 <p>아두이노 주제 태그가 붙고, README에 servo가 있으며, 2025년 1월 1일부터 지금까지 한 번이라도 코드가 올라온 저장소를 찾아요. 결과가 적을 때는 날짜 조건부터 지워 보세요. 태그를 붙이지 않은 프로젝트까지 보려면 <code>arduino servo in:readme</code>로 검색하세요.</p></div>
 <h3>검색 대상 확인하기</h3>
 <p>저장소 안에서 검색을 시작하면 <code>repo:소유자/저장소</code>가 검색창에 들어 있을 수 있어요. GitHub 전체에서 다른 프로젝트를 찾을 때는 이 부분을 지우고 다시 검색하세요.</p>`],
 ['코드와 예제 찾기','저장소 안에서 방향키를 처리하는 코드 찾기',`
 <p>2048 게임에서 위쪽 방향키를 누르면 어떤 코드가 실행될까요? 파일 이름을 알고 있을 때와 코드에 쓰인 단어만 알 때는 찾는 방법이 달라요. 브라우저에서 <b>gabrielecirulli/2048</b>을 열고 두 가지 방법을 따라 해 보세요.</p>
 <h3>파일 이름을 알 때　·　Go to file</h3>
 <ol><li>저장소의 <b>Code</b> 탭에서 <b>Go to file</b>을 누르세요. 검색창 밖에서 키보드의 <b>t</b>를 눌러도 파일 찾기가 열려요.</li>
 <li><code>keyboard</code>를 입력하고 <code>js/keyboard_input_manager.js</code>를 선택해요. 목록에 비슷한 이름이 여러 개면 파일 앞의 폴더 경로를 비교하세요.</li>
 <li>파일에서 <b>Ctrl + F</b>로 <code>var map</code>을 찾아보세요. 바로 아래 <code>38: 0</code> 옆에 <code>Up</code>이라는 설명이 있어요. 이 게임에서는 위쪽 방향키의 번호 38을 이동 방향 0으로 바꿔요.</li></ol>
 <h3>코드에 쓰인 단어만 알 때　·　Code 검색</h3>
 <p>GitHub에 로그인하고 상단 검색창 전체를 아래 한 줄로 바꾸세요. Enter를 누른 뒤 검색 결과 유형에서 <b>Code</b>를 선택해요. 공개 저장소의 코드 검색에도 로그인이 필요해요.</p>
 <pre>repo:gabrielecirulli/2048 path:js/ "new GameManager"</pre>
 <p><code>repo:</code>는 저장소 하나로, <code>path:js/</code>는 파일 경로에 js/가 있는 곳으로 범위를 좁혀요. 큰따옴표 안의 문구를 그대로 찾아 <code>js/application.js</code>를 열면 게임을 시작할 때 <code>KeyboardInputManager</code>를 넘기는 부분을 볼 수 있어요.</p>
 <div class="sample472"><strong>다른 프로젝트에서 예제를 찾는 요령</strong><p>파일 찾기에서 <code>examples</code>, <code>samples</code>, <code>demo</code>를 차례로 입력해 보세요. 별도 예제 폴더가 없다면 README의 Usage에서 함수 이름을 하나 골라 코드 검색의 큰따옴표 안에 넣고, <code>repo:</code> 뒤도 해당 저장소 이름으로 바꾸세요.</p></div>`]
];
