// The examples with data-file are also used to build and test the downloadable sample.
const Folders474=[
 ['폴더 구조 한눈에','src와 tests에는 어떤 파일을 넣을까요?',`
 <p>점수 계산기에 설명서와 테스트를 추가하다 보면 파일 이름만으로는 용도를 구분하기 어려워져요. 소스 코드는 <code>src</code>에, 결과를 확인하는 코드는 <code>tests</code>에 모아 볼게요. 둘 다 직접 이름을 붙여 만드는 폴더예요.</p>
 <h3>완성된 저장소 모습</h3>
 <pre>score-calculator/
├── src/
│   └── score.py
├── tests/
│   └── test_score.py
├── docs/
│   └── usage.md
├── assets/
│   └── result.png
├── .gitignore
└── README.md</pre>
 <p>맨 위의 <code>score-calculator</code>가 저장소의 최상위 폴더예요. 이 위치를 <b>루트</b>라고 불러요. <code>src/score.py</code>는 루트에서 src 폴더를 열면 score.py가 있다는 뜻이에요.</p>
 <ul><li><b>src</b>는 source의 줄임말이에요. 실제 계산을 수행하는 파일을 넣어요.</li>
 <li><b>tests</b>에는 12와 8을 더하면 20이 나오는지 자동으로 확인하는 코드를 둬요.</li>
 <li><b>docs</b>에는 긴 사용 설명을, <b>assets</b>에는 직접 만든 그림이나 실행 화면을 넣어요.</li>
 <li><b>README.md</b>는 첫 화면의 안내문이고, <b>.gitignore</b>는 Git이 새로 추적하지 않아도 되는 파일을 정해요.</li></ul>
 <div class="sample472"><strong>처음에는 src 하나로 시작해도 돼요</strong><p>5장에서 웹으로 폴더를 만들고, 6장에서 필요한 파일을 더하세요. 컴퓨터에서 먼저 정리하려면 8장을 보세요. 이미지가 없다면 assets와 이미지 링크는 생략해도 돼요.</p></div>
 <h3>다른 언어에 적용하기</h3>
 <p>C++ 프로젝트라면 <code>src/main.cpp</code>에 실행 코드를, <code>include/score.hpp</code>에 함수 선언을 둘 수 있어요. 웹 프로젝트라면 <code>index.html</code>에서 <code>src/main.js</code>와 <code>assets/logo.png</code>를 연결해요. 기존 프로젝트에서는 이미 쓰는 구조를 먼저 살펴보세요.</p>`],
 ['웹에서 src 만들기','GitHub에서 src 폴더와 첫 파일 만들기',`
 <p>GitHub에서 새 파일의 이름 앞에 폴더 이름과 <code>/</code>를 붙이면 그 위치에 파일이 생겨요. <b>저장소 → Code</b>에서 최상위 파일 목록이 보이는 상태로 시작하세요.</p>
 <div class="sample472"><strong>파일 이름 칸에 입력할 경로</strong><pre data-copy="경로 복사">src/score.py</pre><p>먼저 <code>src/</code>를 입력하면 src가 칸 왼쪽의 경로로 옮겨져요. 이어서 <code>score.py</code>를 입력하세요. 이미 src 안이라면 파일 이름만 적어요.</p></div>
 <h3>처음 만드는 경우</h3>
 <ol><li><b>Add file → Create new file</b>을 누르세요. 파일 이름 칸에 위 경로를 넣고, 그 아래 편집 영역에 다음 코드를 붙여 넣으세요.</li></ol>
 <pre data-file="src/score.py">def add_scores(first, second):
    return first + second


if __name__ == "__main__":
    first = int(input())
    second = int(input())
    print(add_scores(first, second))</pre>
 <ol start="2"><li><b>Commit changes…</b>를 눌러 ‘src에 점수 계산기 추가’라고 적어요. 개인 연습 저장소라면 기본 브랜치를 선택해 저장해요. 새 브랜치로 올렸다면 그 브랜치에서 결과를 확인하세요.</li>
 <li>저장소 이름을 눌러 루트로 돌아가 <b>src → score.py</b>를 열어요. 파일 첫 줄에 <code>def add_scores</code>가 보이면 성공이에요.</li></ol>
 <h3>2장에서 이미 score.py를 올렸다면</h3>
 <p>위의 새 파일 만들기를 건너뛰세요. 기존 <code>score.py</code>를 열고 연필 버튼을 눌러요. 파일 이름 맨 앞에 커서를 놓고 <code>src/</code>를 입력해 위치를 바꾸세요. 이 연습의 기존 세 줄을 위 코드로 바꾸고 변경 내역을 확인한 뒤 커밋하세요. 테스트에서 덧셈 함수만 가져올 수 있도록 입력 부분을 분리한 거예요.</p>
 <p>README의 실행 명령도 Linux는 <code>python3 src/score.py</code>, Windows는 <code>py src/score.py</code>로 고쳐요. 실행 위치는 저장소 루트예요.</p>
 <h3>빈 폴더가 안 보일 때</h3>
 <p>Git은 파일이 하나도 없는 폴더를 기록하지 않아요. 실제 파일을 넣으면 폴더도 나타나요. 빈 위치만 미리 공유하려면 <code>assets/.gitkeep</code>이라는 빈 파일을 커밋할 수 있어요. .gitkeep은 자리를 표시하기 위해 관례로 쓰는 파일 이름이에요.</p>`],
 ['테스트·문서·이미지','테스트를 실행하고 문서와 스크린샷 연결하기',`
 <p>5장에서 만든 <code>src/score.py</code>를 기준으로 진행해요. 각 파일을 만들 때마다 저장소 이름을 눌러 루트로 돌아오세요. 같은 브랜치에서 <b>Add file → Create new file</b>로 아래 경로를 입력하고 내용을 붙여 넣은 뒤 각각 커밋하세요.</p>
 <h3>1. tests/test_score.py</h3>
 <pre data-file="tests/test_score.py">import unittest
from src.score import add_scores


class ScoreTest(unittest.TestCase):
    def test_sum(self):
        self.assertEqual(add_scores(12, 8), 20)

    def test_zero(self):
        self.assertEqual(add_scores(0, 7), 7)</pre>
 <p>테스트 파일은 계산기를 불러와 실제 결과와 기대한 값을 비교해요. 두 파일을 모두 받은 뒤 내 컴퓨터의 저장소 루트에서 다음 명령을 실행하세요. Windows에서는 <code>python3</code> 대신 <code>py</code>를 사용할 수 있어요.</p>
 <pre data-copy="명령어 복사">python3 -m unittest discover -s tests</pre>
 <p><code>Ran 2 tests</code>와 <code>OK</code>가 나오면 통과예요. 0개라면 파일명이 <code>test_</code>로 시작하는지, src를 못 찾는다면 현재 폴더에 src와 tests가 나란히 있는지 확인하세요.</p>
 <h3>2. docs/usage.md</h3>
 <pre data-file="docs/usage.md"># 점수 계산기 사용법

저장소 루트에서 Linux는 python3 src/score.py,
Windows는 py src/score.py를 실행합니다.

12와 8을 한 줄에 하나씩 입력하면 20이 출력됩니다.</pre>
 <h3>3. assets/result.png</h3>
 <p>결과 화면을 캡처해 개인 정보가 보이는 부분을 잘라 내고 <code>result.png</code>로 저장해요. assets가 없다면 먼저 <code>assets/.gitkeep</code>을 만들어 커밋하세요. <b>assets 폴더 안에서 Add file → Upload files</b>를 선택하고 PNG를 끌어다 놓은 뒤 커밋해요.</p>
 <h3>4. 루트의 README.md에서 연결하기</h3>
 <pre data-copy="링크 복사">[사용 방법](docs/usage.md)

![점수 계산 결과](assets/result.png)</pre>
 <p>README의 연필 버튼을 눌러 위 내용을 추가해요. 첫 줄은 문서 링크, 느낌표로 시작하는 줄은 이미지예요. <b>Preview</b>에서 확인하고 저장하세요. 이미지가 깨지면 파일 이름의 대소문자와 확장자, 같은 브랜치에 있는지 확인해요. docs/usage.md 안에서 그림을 넣을 때는 한 단계 위로 가는 <code>../assets/result.png</code>를 써요.</p>`],
 ['설정과 라이선스','.gitignore, LICENSE, 의존성 파일 추가하기',`
 <p>이 파일들은 보통 저장소 루트에 둬요. 먼저 <b>Add file → Create new file</b>을 누르고 파일 이름을 입력하세요. 같은 이름의 파일이 이미 있으면 기존 내용을 읽고 연필 버튼으로 필요한 줄만 추가하세요.</p>
 <h3>.gitignore로 불필요한 파일 제외하기</h3>
 <p>파일 이름의 맨 앞에 점을 붙여 <code>.gitignore</code>라고 적어요. 아래 내용을 넣고 ‘파이썬 임시 파일 제외’로 커밋하세요.</p>
 <pre data-file=".gitignore">__pycache__/
*.pyc
.venv/
.env</pre>
 <p>위에서부터 파이썬 캐시 폴더, 컴파일된 파일, 가상 환경, 로컬 설정 파일을 제외해요. Git은 이미 추적 중인 파일에는 새 제외 규칙을 적용하지 않아요. 웹에 직접 올릴 때도 파일을 직접 확인하세요. 비밀번호와 개인 자료는 업로드 목록에서 빼야 해요.</p>
 <h3>LICENSE로 재사용 조건 알리기</h3>
 <p>직접 만든 프로젝트를 공개하면서 다른 사람의 재사용을 허용하고 싶다면 파일 이름에 <code>LICENSE</code>를 입력하세요. <b>Choose a license template</b>에서 조건을 읽고 원하는 양식을 선택한 다음 <b>Review and submit</b>으로 내용을 확인하고 커밋해요. 저작권자와 연도를 점검하고, 가져온 코드의 라이선스와 출처 표시도 유지하세요.</p>
 <h3>외부 라이브러리가 필요할 때</h3>
 <p>이 점수 계산기는 Python 기본 기능만 쓰므로 별도 설치 목록이 필요 없어요. 나중에 외부 패키지를 쓴다면 루트에 <code>requirements.txt</code>를 만들고 실제 사용하는 패키지를 한 줄에 하나씩 적어 커밋하세요. JavaScript 프로젝트라면 <code>npm init -y</code>로 만든 <code>package.json</code>을 확인하고, npm이 생성한 <code>package-lock.json</code>도 앱과 함께 올리세요. <code>node_modules/</code>는 .gitignore에 추가해요.</p>
 <div class="sample472"><strong>함께 개발한다면</strong><p>루트에 <code>CONTRIBUTING.md</code>를 만들고 테스트 명령과 변경 요청 절차를 적어 보세요. <code>CHANGELOG.md</code>에는 버전과 변경 내용을 기록하면 다음에 무엇이 바뀌었는지 찾기 쉬워요.</p></div>`],
 ['폴더째 올리기','내 컴퓨터의 폴더 구조를 그대로 올리기',`
 <p>웹에서 5~7장을 이미 끝냈다면 같은 파일을 다시 올릴 필요가 없어요. 이 장은 <b>내 컴퓨터에서 먼저 정리하는 방법</b>이에요. 사진을 포함한 파일이 여러 개라면 아래 두 방법 중 하나를 고르세요.</p>
 <h3>웹에서 폴더를 끌어다 놓기</h3>
 <p>브라우저에서 저장소 루트의 <b>Add file → Upload files</b>를 열어요. 파일 관리자에서 프로젝트 폴더 <b>안으로</b> 들어가 src, tests, docs, assets를 선택해 함께 끌어다 놓으세요. 최상위 폴더까지 끌어 넣으면 이름이 한 번 더 들어갈 수 있어요. 목록에 <code>src/score.py</code>처럼 경로가 보이는지 확인하고 커밋하세요.</p>
 <p>폴더 끌어놓기가 작동하지 않으면 5장처럼 경로를 입력해 파일을 만들거나 아래 Git 방법을 쓰세요. 숨겨진 .gitignore는 7장처럼 웹에서 별도로 만들 수 있어요.</p>
 <h3>Git으로 기존 저장소에 추가하기</h3>
 <p>README가 있는 내 저장소의 <b>Code → HTTPS</b>에서 주소를 복사하세요. 컴퓨터에 이미 복제한 폴더가 있으면 그 폴더로 이동하세요. 처음이면 아래 주소를 내 주소로 바꿔 두 줄을 실행해요.</p>
 <pre>git clone https://github.com/YOUR-NAME/score-calculator.git
cd score-calculator</pre>
 <p>복제한 폴더에서 필요한 폴더를 만들어요. 이미 있는 이름은 명령에서 빼세요. Linux 터미널과 Windows PowerShell 모두 아래처럼 한 줄씩 만들 수 있어요.</p>
 <pre data-copy="폴더 생성 명령 복사">mkdir src
mkdir tests
mkdir docs
mkdir assets</pre>
 <p>편집기로 5~7장의 파일을 각 경로에 저장해요. 루트에 Git으로 관리하던 score.py가 있다면 먼저 <code>git mv score.py src/score.py</code>로 옮긴 뒤 5장의 함수 형태로 수정하세요. README의 실행 경로와 링크도 고치세요.</p>
 <pre data-copy="확인 명령 복사">git status --short
git add src/score.py tests/test_score.py docs/usage.md .gitignore README.md
git diff --cached</pre>
 <p>그림을 준비했다면 <code>git add assets/result.png</code>도 실행하고 변경 목록을 다시 확인하세요. 빠진 파일이나 개인 정보가 없는지 확인한 뒤 아래 두 줄을 실행해요. 처음 복제한 내 기본 브랜치에 직접 올릴 권한이 있을 때의 예시예요.</p>
 <pre>git commit -m "점수 계산기 소스와 테스트, 사용 설명 정리"
git push</pre>
 <div class="sample472"><strong>올린 뒤 확인하기</strong><p>GitHub의 Code 탭에서 같은 브랜치를 선택해 src와 tests를 열어 보세요. README의 문서 링크와 그림도 확인하세요. 새 프로젝트를 빈 저장소에 처음 연결하는 절차는 다음 장에서 별도의 예제로 설명해요.</p></div>`]
];
