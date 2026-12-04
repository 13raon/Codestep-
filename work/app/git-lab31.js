// The six original terminal mission IDs are permanent. Each block starts from its own offline snapshot.
(()=>{
 const group=(unit,raw)=>{
  for(const row of raw.trim().split('\n')){
   const [title,context,...fields]=row.split('§');
   const mission=[title,context];mission.group=unit;
   for(let i=0;i<fields.length;i+=3){
    const step=fields.slice(i,i+3);
    if(step[0].startsWith('@')){step.kind='form';step[0]=step[0].slice(1)}
    mission.push(step)
   }
   if(mission.slice(2).every(q=>q.kind==='form'))mission.kind='form';
   gitMissions.push(mission)
  }
 };
 group('Git 시작과 작업 환경',`
도구 설치 확인§새 노트북에서 Git을 처음 사용해요.§Git의 버전을 긴 옵션으로 확인하세요.§git --version§git version 2.45.2§도움말의 주요 명령 목록을 help로 여세요.§git help§시작하기 · clone, init / 이력 조사 · log, show
첫 로컬 저장소§비어 있는 폴더에서 main을 첫 브랜치로 지정해요.§-b 옵션으로 현재 폴더를 초기화하세요.§git init -b main§Initialized empty Git repository in /home/mina/notes/.git/§브랜치와 상태를 짧게 확인하세요. -sb를 사용해요.§git status -sb§## No commits yet on main
과제 전용 저장소§현재 폴더 아래 새 저장소를 만들어요.§init의 경로 인자로 garden-notes를 지정하세요.§git init garden-notes§Initialized empty Git repository in garden-notes/.git/§생성한 폴더로 이동하세요.§cd garden-notes§~/garden-notes
작업 트리 찾기§여러 폴더를 이동하다가 프로젝트 위치를 잊었어요.§현재 경로를 출력하세요.§pwd§/home/mina/notes/src/ui§rev-parse로 저장소 최상위 경로를 출력하세요.§git rev-parse --show-toplevel§/home/mina/notes
저장소 안팎 구분§일반 폴더와 Git 작업 폴더를 구분해요.§rev-parse로 작업 트리 안인지 확인하세요.§git rev-parse --is-inside-work-tree§true§현재 위치에서 Git 메타데이터 디렉터리를 확인하세요.§git rev-parse --git-dir§.git
작성자 이름 설정§개인 연습 저장소에만 표시 이름 Mina를 사용해요.§--local로 user.name을 지정하세요.§git config --local user.name Mina§이 저장소에만 Mina를 기록했어요.§--get으로 적용된 이름을 읽으세요.§git config --get user.name§Mina
연습용 메일 주소§가상 저장소의 커밋 작성자 정보를 완성해요.§--local로 user.email을 mina@example.org로 정하세요.§git config --local user.email mina@example.org§저장소별 커밋 작성자 주소를 지정했어요.§--show-origin --get 순서로 설정 출처와 주소를 확인하세요.§git config --show-origin --get user.email§file:.git/config    mina@example.org
짧은 상태 명령 만들기§자주 쓰는 상태 확인 명령에 저장소 전용 별칭을 붙여요.§--local로 alias.st에 "status -sb"를 큰따옴표로 지정하세요.§git config --local alias.st "status -sb"§st 별칭을 등록했어요.§새 별칭을 실행하세요.§git st§## main
하위 폴더에서 상대 위치 확인§현재 위치는 저장소 안의 docs/api예요.§rev-parse의 --show-prefix를 실행하세요.§git rev-parse --show-prefix§docs/api/§현재 위치에서 맨 위까지의 상대 경로를 --show-cdup으로 확인하세요.§git rev-parse --show-cdup§../../
다른 폴더를 기준으로 실행§터미널 위치를 바꾸지 않고 하위 폴더 garden을 조사해요.§-C garden을 사용해 현재 브랜치 이름만 출력하세요.§git -C garden branch --show-current§docs§같은 폴더에 대해 status의 --short를 실행하세요.§git -C garden status --short§ M README.md
`);
 group('변경과 스테이징',`
새 파일 확인§설명서와 실행 코드가 처음 생겼어요.§status -uall로 추적하지 않는 파일을 전부 확인하세요.§git status -uall§Untracked files: README.md, src/app.py§src/app.py 하나만 스테이징하세요.§git add src/app.py§A  src/app.py
추적 파일 목록§저장소에 기록된 파일과 개인 메모를 구분해요.§인덱스에 있는 파일을 기본 ls-files로 나열하세요.§git ls-files§README.md, src/app.py, tests/test_app.py§테스트 폴더로 범위를 좁히세요. 끝에 /를 붙여요.§git ls-files tests/§tests/test_app.py
작성 중인 파일 비교§app.py의 변경 중 일부만 스테이징한 상태예요.§아직 올리지 않은 app.py의 차이를 -- 뒤에 경로를 써서 확인하세요.§git diff -- app.py§+print("ready")§같은 경로의 스테이징된 차이를 --staged로 읽으세요.§git diff --staged -- app.py§+count = 0
바뀐 파일의 종류§작업 폴더의 변경을 검토해요.§diff --name-status로 변경 종류와 이름을 보세요.§git diff --name-status§M  README.md / D  old.txt§--diff-filter=M --name-only 순서로 수정된 파일 이름만 출력하세요.§git diff --diff-filter=M --name-only§README.md
추가 전 예행연습§여러 문서를 한 번에 담기 전에 파일 선택을 확인해요.§add --dry-run으로 docs/ 폴더를 미리 보세요.§git add --dry-run docs/§add 'docs/guide.md' / add 'docs/faq.md'§두 파일이 맞아요. 폴더를 그대로 스테이징하세요.§git add docs/§문서 두 개가 다음 커밋 후보로 들어갔어요.
기존 파일만 준비§추적 중인 main.py를 수정하고 새 memo.txt도 썼어요.§현재 폴더의 추적 파일 변경만 -u와 점으로 준비하세요.§git add -u .§main.py만 인덱스에 반영했어요.§status -s로 개인 메모가 제외됐는지 확인하세요.§git status -s§M  main.py / ?? memo.txt
공백 실수 점검§리뷰 전에 줄 끝의 불필요한 공백을 정리해요.§커밋 후보에 --staged --check 순서로 공백 검사를 실행하세요.§git diff --staged --check§guide.md:4: trailing whitespace.§편집기에서 수정했어요. 같은 파일을 다시 준비하세요.§git add guide.md§새 인덱스에는 줄 끝 공백이 없어요.
무시 규칙의 출처§빌드 산출물이 목록에 보이지 않아요.§check-ignore -v로 build/out.js에 적용된 규칙을 확인하세요.§git check-ignore -v build/out.js§.gitignore:3:build/  build/out.js§무시된 폴더도 보이게 status --short --ignored 순서로 입력하세요.§git status --short --ignored§!! build/
의도한 이름 변경§이미 추적하는 intro.md를 overview.md로 바꿔요. 대상 파일은 없어요.§Git의 mv로 이름을 변경하세요.§git mv intro.md overview.md§이동과 인덱스 반영이 끝났어요.§--staged --summary로 변경 요약을 읽으세요.§git diff --staged --summary§rename intro.md => overview.md (100%)
커밋 범위 예측§현재 준비한 파일만 기록되는지 시험해요.§커밋을 만들지 말고 commit --dry-run을 실행하세요.§git commit --dry-run§Changes to be committed: modified: docs.md§의도한 파일만 있어요. 메시지를 "Explain setup"으로 적으세요.§git commit -m "Explain setup"§[docs a12ce45] Explain setup
`);
 group('이력과 근거 확인',`
최근 작업 세 개§변경 제목을 최신순으로 빠르게 읽어요.§log --oneline -3 순으로 입력하세요.§git log --oneline -3§8aa135a Fix test / 2bf3410 Add chart / 322cefb First draft§가장 최근 커밋의 파일별 통계를 show --stat HEAD로 확인하세요.§git show --stat HEAD§Fix test · tests.py | 2 +-
커밋 한 개의 부모§병합이 없는 선형 이력에서 이전 기록을 읽어요.§현재 커밋의 짧은 ID를 rev-parse --short로 보세요.§git rev-parse --short HEAD§2ab3c45§같은 방법으로 한 단계 전 HEAD~1을 조회하세요.§git rev-parse --short HEAD~1§e3ff880
파일의 과거 내용§지금 파일을 바꾸지 않고 과거 문서를 읽어요.§show로 두 커밋 전 README.md 내용을 출력하세요.§git show HEAD~2:README.md§# Garden draft§현재 커밋에 기록된 같은 파일의 내용을 확인하세요.§git show HEAD:README.md§# Garden notebook
관련 커밋 찾기§제목이나 본문에 chart가 있는 커밋을 찾으세요.§log --oneline 다음에 --grep=chart를 넣으세요.§git log --oneline --grep=chart§11aa22b Add chart legend§발견한 ID의 변경 파일 이름을 show --name-only로 확인하세요.§git show --name-only 11aa22b§Add chart legend / chart.js / chart.css
작성자별 이력§Mina의 작업 목록과 기여 횟수를 보고서에 넣어요.§log --oneline에서 --author=Mina를 사용하세요.§git log --oneline --author=Mina§aab0112 Add guide / ed038d1 Start guide§shortlog -sn HEAD로 작성자별 건수를 확인하세요.§git shortlog -sn HEAD§3  Joon / 2  Mina
특정 날짜 이후 변경§2026년 4월에 작성한 문서 작업을 검토해요.§log --oneline 뒤에 --since=2026-04-01을 지정하세요.§git log --oneline --since=2026-04-01§cc55220 Update guide / ac55198 Fix plot§같은 명령 뒤에 -- docs/를 더해 문서로만 좁히세요.§git log --oneline --since=2026-04-01 -- docs/§cc55220 Update guide
이름이 바뀐 파일 추적§manual.md는 예전에 guide.md였어요.§log --follow --oneline -- 순서로 manual.md 이력을 찾으세요.§git log --follow --oneline -- manual.md§14a22de Rename guide / aa45f32 Add guide§이름을 바꾼 커밋의 요약을 show --summary로 보세요.§git show --summary 14a22de§rename guide.md => manual.md (100%)
한 줄의 변경 배경§app.py 12번째 줄이 바뀐 이유를 알아보세요.§blame에서 -L 12,12로 app.py 한 줄만 읽으세요.§git blame -L 12,12 app.py§7be23ad1 (Mina 12) limit = 30§짧은 커밋 ID 7be23ad1의 상세 설명을 조회하세요.§git show 7be23ad1§Limit results on small screens
두 버전의 규모 비교§v1과 v2 사이 파일별 변경량을 확인해요.§diff --stat 뒤에 두 태그를 오래된 순서로 적으세요.§git diff --stat v1 v2§app.py | 8 +++++--- / tests.py | 2 ++§같은 두 태그의 커밋 수를 rev-list --count와 v1..v2로 세세요.§git rev-list --count v1..v2§4
루트 디렉터리 스냅샷§이전 커밋의 최상위 파일과 현재 상태를 비교해요.§ls-tree --name-only로 HEAD~1을 조회하세요.§git ls-tree --name-only HEAD~1§README.md / src§같은 명령으로 HEAD를 확인하세요.§git ls-tree --name-only HEAD§README.md / src / tests
`);
 group('브랜치와 병합 판단',`
생성과 전환 나누기§현재 main에서 feature를 만들되 위치는 그대로 두세요.§branch 명령으로 feature를 만드세요.§git branch feature§feature가 main의 현재 커밋을 가리켜요.§현재 브랜치를 확인하세요.§git branch --show-current§main
직전 브랜치로 복귀§main에서 이미 존재하는 report를 잠깐 살펴봐요.§switch로 report로 이동하세요.§git switch report§Switched to branch 'report'§switch와 하이픈 하나로 직전 위치에 돌아가세요.§git switch -§Switched to branch 'main'
기준점에서 별도 작업§v2.0 태그를 기준으로 문서 초안을 만들려고 해요.§switch -c로 docs-v2를 만들고 마지막에 v2.0을 지정하세요.§git switch -c docs-v2 v2.0§Switched to a new branch 'docs-v2'§현재 커밋에 붙은 태그만 --points-at으로 확인하세요.§git tag --points-at HEAD§v2.0
브랜치 목록 필터링§여러 작업 중 문서 관련 브랜치 이름만 찾아요.§branch --list 뒤에 작은따옴표를 사용해 docs/로 시작하는 패턴을 적으세요.§git branch --list 'docs/*'§docs/api / docs/home§docs/api가 가리키는 마지막 커밋 제목을 log -1 --oneline으로 보세요.§git log -1 --oneline docs/api§f102bc1 Add endpoint examples
작업 이름 정정§현재 브랜치의 이름이 featuer로 잘못 적혀 있어요.§branch -m으로 현재 브랜치를 feature로 바꾸세요.§git branch -m feature§브랜치 이름만 변경했어요.§status -b --short로 이름과 작업 상태를 확인하세요.§git status -b --short§## feature
공통 출발점 찾기§main과 chart가 언제 갈라졌는지 확인해요.§merge-base로 main과 chart의 공통 조상을 구하세요.§git merge-base main chart§7c5b102acd40bd1bfec4e46b768a127dd99120ac§log --oneline과 7c5b102..chart로 이후 chart 커밋만 보세요.§git log --oneline 7c5b102..chart§fe70132 Add axis
양쪽 고유 커밋 세기§main도 바뀌고 chart도 바뀌었어요.§rev-list --left-right --count와 main...chart를 사용하세요.§git rev-list --left-right --count main...chart§2    1§오른쪽 chart에만 있는 이력을 한 줄씩 확인하세요.§git log --oneline main..chart§fe70132 Add axis
병합된 작업 구별§main에 반영된 브랜치와 남은 브랜치를 구분해요.§branch --merged main을 사용하세요.§git branch --merged main§* main / docs§반대로 아직 합쳐지지 않은 목록을 확인하세요.§git branch --no-merged main§chart
빠른 전진 병합§현재 main은 docs의 조상이고 변경 사항은 없어요.§--ff-only로 docs를 현재 브랜치에 병합하세요.§git merge --ff-only docs§Fast-forward / guide.md | 3 +++§같은 지점을 가리키는 브랜치를 --points-at HEAD로 나열하세요.§git branch --points-at HEAD§docs / * main
충돌 해결 확인§두 브랜치의 문서가 충돌해 자동 병합이 멈췄어요.§diff --name-only --diff-filter=U로 미해결 경로만 보세요.§git diff --name-only --diff-filter=U§guide.md§편집기로 양쪽 내용을 반영하고 충돌 표시를 지웠어요. 이 경로를 준비하세요.§git add guide.md§미해결 목록에서 guide.md가 빠졌어요. 병합 커밋 전 결과를 검토하세요.
`);
 group('원격 저장소와 작업 보관',`
등록한 원격 확인§origin과 upstream을 혼동하지 않도록 주소를 확인해요.§등록한 원격 이름을 기본 명령으로 나열하세요.§git remote§origin / upstream§remote get-url로 upstream 주소만 확인하세요.§git remote get-url upstream§https://github.com/demo/garden.git
원격 추적 브랜치 읽기§마지막 동기화 때 기록된 정보를 조사해요.§branch -r로 원격 추적 브랜치를 나열하세요.§git branch -r§origin/main / origin/docs§원격 추적 브랜치 origin/docs의 최신 커밋을 log -1 --oneline으로 확인하세요.§git log -1 --oneline origin/docs§51bd80c Improve setup
추적 관계 확인§현재 docs 브랜치가 어느 원격 브랜치를 따라가는지 알아봐요.§branch -vv로 각 로컬 브랜치의 추적 관계를 읽으세요.§git branch -vv§* docs 483d001 [origin/docs: ahead 1] Explain chart§현재 브랜치의 업스트림을 rev-parse --abbrev-ref와 @{u}로 출력하세요.§git rev-parse --abbrev-ref @{u}§origin/docs
원격에만 있는 작업 시작§origin/charts는 있지만 같은 이름의 로컬 브랜치는 없어요.§switch --track으로 origin/charts에 대응하는 브랜치를 만드세요.§git switch --track origin/charts§로컬 charts가 origin/charts를 추적해요.§status -sb로 관계를 확인하세요.§git status -sb§## charts...origin/charts
통합 전 변경 확인§가상 팀 저장소에서 작업 트리를 유지한 채 새 이력을 확인해요.§origin의 main만 fetch하세요.§git fetch origin main§origin/main이 2개 커밋만큼 앞섰어요.§log --oneline으로 HEAD에는 없고 origin/main에만 있는 이력을 확인하세요.§git log --oneline HEAD..origin/main§809d24b Fix labels / 7d2915a Add data
로컬 수정 전송 범위§현재 main에서 아직 공유하지 않은 작업을 검토하세요.§rev-list --count로 origin/main 이후 HEAD의 커밋을 세세요.§git rev-list --count origin/main..HEAD§2§두 끝점의 차이를 diff --name-only origin/main HEAD로 확인하세요.§git diff --name-only origin/main HEAD§docs/setup.md / README.md
분기된 이력 진단§가상 동기화에서 빨리 감기가 불가능하다는 메시지를 받았어요.§log --graph --oneline --all로 분기 모양을 보세요.§git log --graph --oneline --all§main과 origin/main 양쪽에 독립된 커밋이 있어요.§양쪽 고유 커밋 수를 rev-list --left-right --count와 HEAD...origin/main으로 구하세요.§git rev-list --left-right --count HEAD...origin/main§1    2 · 양쪽 내용을 검토한 뒤 팀의 통합 방식을 따르세요.
보관한 작업 미리 보기§이전에 임시 보관한 변경 중 원하는 항목을 찾아요.§stash 목록을 확인하세요.§git stash list§stash@{0}: WIP on docs / stash@{1}: WIP on chart§두 번째 항목을 stash show --stat으로 요약하세요.§git stash show --stat stash@{1}§chart.js | 4 ++++
보관본을 남기고 적용§현재 작업 폴더는 깨끗하고 최신 보관본은 docs 작업이에요.§stash apply에 stash@{0}을 명시해 적용하세요.§git stash apply stash@{0}§modified: docs.md§보관본이 남았는지 목록으로 확인하세요.§git stash list§stash@{0}: WIP on docs
다른 작업 트리 준비§현재 작업을 두고 별도 경로에서 검토해요. review 브랜치는 아직 없어요.§worktree add -b 다음에 review, ../review, main 순서로 적으세요.§git worktree add -b review ../review main§Preparing worktree (new branch 'review')§연결된 작업 트리를 확인하세요.§git worktree list§/home/mina/garden [main] / /home/mina/review [review]
`);
 group('GitHub 이슈와 문서',`
저장소 소개 작성§가상의 GitHub 새 저장소 화면이에요. 안내된 항목의 값만 입력하세요.§@Repository name에 garden-journal을 적으세요.§garden-journal§저장소 주소의 마지막 부분이 garden-journal이 돼요.§@초안은 나와 초대한 사람만 봐야 해요. 공개 범위의 영문 선택지를 적으세요.§Private§초대받은 사람과 설정한 권한을 다시 확인하세요.
첫 README 제목§저장소 첫 화면에서 프로젝트와 실행 방법을 구분해요.§@Markdown의 가장 큰 제목으로 Garden을 쓰세요.§# Garden§Garden이 문서 제목으로 표시돼요.§@두 번째 수준 제목으로 실행 방법을 적으세요.§## 실행 방법§실행 방법이 Garden 아래의 구역으로 들어가요.
상대 링크 연결§README.md와 docs 폴더가 저장소 최상위에 있어요.§@링크 글자 안내서, 경로 docs/guide.md인 Markdown 링크를 적으세요.§[안내서](docs/guide.md)§같은 저장소 안의 안내 문서로 연결해요.§@대체 글자 차트, 경로 docs/chart.png인 이미지 문법을 쓰세요.§![차트](docs/chart.png)§이미지를 볼 수 없을 때 차트라는 설명을 읽을 수 있어요.
미완료 작업 기록§이슈 본문에서 진행 상황을 관리해요.§@할 일 문구 테스트 추가를 하이픈으로 시작하는 미완료 체크박스로 쓰세요.§- [ ] 테스트 추가§미완료 1개§@테스트를 마쳤어요. 같은 항목을 소문자 x로 완료 표시하세요.§- [x] 테스트 추가§완료 1개
이슈 분류와 담당§가상 GitHub의 새 이슈에서 잘못된 합계 문제를 등록해요.§@팀 라벨은 bug와 docs예요. 계산 오류에 적용할 이름을 쓰세요.§bug§문서 작업과 기능 오류가 구분돼요.§@mina가 담당해요. 담당자를 고르는 오른쪽 영역의 영문 항목명은?§Assignees§mina가 처리할 일 목록에 표시돼요.
재현 가능한 오류 보고§도움 요청을 읽는 사람이 같은 현상을 재현하도록 숫자를 남겨요.§@입력이 2와 3인 합계의 기대 결과를 숫자만 적으세요.§5§예상 결과 5를 기록했어요.§@화면에는 23이 나왔어요. 실제 결과를 숫자만 적으세요.§23§입력 2, 3 / 예상 5 / 실제 23 · 문자열로 연결했는지 점검할 수 있어요.
진행 중인 이슈 검색§저장소 검색창에 GitHub 검색식을 입력하세요.§@이슈 중 열려 있는 것만 선택해요. is:issue를 먼저 쓰세요.§is:issue is:open§열린 이슈 12건§@같은 검색식 뒤에 bug 라벨 조건을 추가하세요.§is:issue is:open label:bug§열린 버그 3건
담당자 없는 이슈 찾기§새 팀원이 맡을 수 있는 작업을 골라요.§@is:open 뒤에 no: 조건으로 담당자가 없는 항목을 찾아요.§is:open no:assignee§담당자 없는 열린 항목 6건§@검색식 끝에 공백이 있는 good first issue 라벨을 큰따옴표로 지정하세요.§is:open no:assignee label:"good first issue"§첫 기여 후보 2건
프로젝트 보드 이동§Status 선택지는 Todo, In Progress, Done이에요.§@개발을 시작한 카드의 상태를 적으세요.§In Progress§진행 중 열에 카드가 표시돼요.§@리뷰와 검증이 끝났어요. 최종 상태를 입력하세요.§Done§완료된 항목으로 집계돼요.
릴리스 목표 묶기§여러 이슈를 한 버전 목표에 연결해요.§@이슈와 PR을 버전 목표로 묶는 기능의 영문 단수 명칭은?§Milestone§마감일과 설명을 설정할 수 있어요.§@목표 8건 가운데 6건이 완료됐어요. 완료율을 퍼센트 숫자만 입력하세요.§75§6 ÷ 8 × 100 = 75%
`);
 group('GitHub 협업과 리뷰',`
포크에서 기여하기§원본 저장소에 직접 쓸 수 없어 내 계정 아래에 기여용 사본이 필요해요.§@GitHub에서 원본과 연결된 저장소 사본을 만드는 기능 이름을 영어로 쓰세요.§Fork§가상 계정 mina에 garden 사본을 준비했어요.§@계정과 저장소를 owner/repo 형식으로 쓰세요.§mina/garden§내 저장소에서 작업을 시작해 원본에 변경을 제안할 수 있어요.
PR 병합 방향§기능 브랜치 feat/chart를 main에 합치려고 해요.§@base에 고를 브랜치 이름을 적으세요.§main§변경을 받아들일 대상이에요.§@compare에 고를 이름을 적으세요.§feat/chart§제안한 변경을 담은 출발점이에요.
PR 변경 검토 순서§리뷰 요청에서 커밋 내역과 최종 변경을 차례로 살펴봐요.§@커밋 목록을 보는 영문 탭 이름을 쓰세요.§Commits§세 커밋이 어떤 목적이었는지 확인했어요.§@최종 파일 차이를 검토할 영문 탭 이름을 적으세요.§Files changed§파일별 추가·삭제된 줄을 비교할 수 있어요.
본문으로 이슈 연결§기본 브랜치에 합쳐질 PR의 설명을 작성해요.§@같은 저장소의 23번 이슈를 번호 기호와 함께 참조하세요.§#23§참조만으로는 자동 종료하지 않아요.§@Closes로 시작해 같은 이슈가 병합 후 닫히도록 작성하세요.§Closes #23§기본 브랜치에 병합되면 연결된 이슈가 닫힐 수 있어요.
다른 저장소의 이슈 참조§문서 PR이 demo/garden의 17번 이슈도 다루고 있어요.§@소유자와 저장소를 포함한 이슈 참조 한 개를 적으세요.§demo/garden#17§다른 저장소의 17번으로 연결돼요.§@이번에는 같은 형식으로 demo/help의 9번을 참조하세요.§demo/help#9§두 저장소의 관련 작업이 구분돼요.
준비 중인 PR§완성 전부터 변경 내용을 공유하되 검토 준비 상태를 구분하세요.§@초안 PR의 상태를 영문 한 단어로 적으세요.§Draft§구현과 검증이 남아 있음을 표시했어요.§@준비를 끝낸 뒤 클릭할 영문 전환 문구를 쓰세요.§Ready for review§정식 검토를 요청할 단계예요.
리뷰 의견의 강도§가상 리뷰 화면에 Comment, Approve, Request changes가 있어요.§@선택적인 변수명 제안만 남기며 승인 여부는 판단하지 않아요.§Comment§일반 의견을 남겼어요.§@다른 PR에서 데이터 손실 버그가 보여 수정 후 검토하겠어요.§Request changes§수정 요청을 남겼어요. 실제 병합 조건은 저장소 규칙에 따라 달라요.
리뷰와 자동 검사의 차이§사람의 검토와 테스트 자동화 결과를 별도로 확인해요.§@PR에서 자동 실행 결과를 보는 영문 탭 이름은?§Checks§단위 테스트 한 개가 실패했어요.§@수정 후 모든 검사가 통과했고 코드를 검토했어요. 찬성할 때 사용하는 영문 리뷰 선택지는?§Approve§검토 의견과 자동 검사 두 조건을 모두 살폈어요.
커밋 정리 방법§실험 커밋 12개를 기본 브랜치에서는 한 개로 기록하고 싶어요.§@병합 메뉴의 Squash로 시작하는 영문 항목을 적으세요.§Squash and merge§변경을 합쳐 하나의 새 커밋을 만들어요.§@이 방식으로 기본 브랜치에 새로 추가될 커밋 수를 적으세요.§1§기존 작업 브랜치의 열두 커밋은 자체 이력에 남아요.
검토 대기 검색§내가 검토해야 하는 PR과 내가 작성한 PR을 따로 찾아요.§@is:pr is:open 뒤에 review-requested 조건과 @me를 붙이세요.§is:pr is:open review-requested:@me§내게 리뷰가 요청된 열린 PR 목록이에요.§@같은 두 기본 조건 뒤에 author 조건과 @me를 사용하세요.§is:pr is:open author:@me§내가 작성한 열린 PR 목록이에요.
`);
 group('Actions와 자동 검사',`
워크플로 파일 배치§자동 검사 구성 파일을 저장할 위치를 골라요.§@저장소 루트 아래 워크플로 폴더를 마지막 슬래시 없이 적으세요.§.github/workflows§GitHub가 워크플로를 찾는 폴더예요.§@그 폴더에 check.yml을 만들어요. 전체 상대 경로를 적으세요.§.github/workflows/check.yml§파일 안에 이벤트와 작업을 정의할 수 있어요.
검사 이름과 이벤트§YAML의 키와 값을 한 줄씩 작성하세요. 들여쓰기는 앱에서 처리해요.§@워크플로의 이름을 Verify로 지정하세요. 따옴표는 생략해요.§name: Verify§실행 목록에 Verify로 표시돼요.§@pull_request 이벤트 한 개만 on 키에 직접 지정하세요.§on: pull_request§PR 관련 기본 이벤트에 반응해요.
수동 실행 워크플로§필요할 때만 실행하는 점검 기능을 설계해요.§@on 키에 workflow_dispatch를 한 줄로 연결하세요.§on: workflow_dispatch§기본 브랜치의 워크플로에서 수동 실행을 지원해요.§@Actions 화면에서 해당 워크플로를 직접 실행하는 영문 버튼 이름을 적으세요.§Run workflow§여기서는 실행을 요청하지 않고 선택 절차만 연습해요.
작업과 실행 환경§자동 검사 작업 하나를 정의해요.§@여러 작업을 담는 최상위 키를 콜론까지 입력하세요.§jobs:§아래에 test라는 작업이 준비됐어요.§@test의 runs-on을 ubuntu-latest로 지정하세요.§runs-on: ubuntu-latest§작업 실행 시 Ubuntu 러너를 요청해요.
단계 순서 조립§소스 코드와 Node 환경 준비가 끝났고 잠금 파일이 있어요.§@목록 기호 - 로 시작하는 run 단계로 npm ci를 실행하세요.§- run: npm ci§고정된 의존성을 설치한 상태로 가정해요.§@다음 목록 항목으로 npm test를 실행하세요.§- run: npm test§의존성을 준비한 뒤 테스트하는 순서예요.
작업 의존성§build 작업은 test가 성공한 다음 시작해야 해요.§@build 아래에 필요한 선행 작업을 needs로 한 줄에 지정하세요.§needs: test§test의 성공을 기다려요.§@배포는 build가 성공한 뒤 시작해요. 배포의 선행 작업을 지정하세요.§needs: build§test → build → 배포 순서를 만들었어요.
행렬 검사 규모§운영체제 2종과 언어 버전 3종을 전부 조합해요.§@기본 조합 수를 숫자로 적으세요.§6§2 × 3 조합이에요.§@호환되지 않는 조합 하나만 빼면 몇 개가 남나요?§5§나머지 다섯 조합의 성공을 확인해야 해요.
자동 검사 시간 제한§한 작업이 지나치게 오래 실행되는 상황을 줄여요.§@작업 수준의 timeout-minutes를 12로 지정하세요.§timeout-minutes: 12§작업에 12분 한도를 둬요.§@이 한도를 초 단위 숫자로 바꾸세요.§720§12분을 초로 환산하면 720초예요.
실패한 실행 기록 분석§가상의 GitHub CLI에서 검사 결과를 확인해요.§gh run list에서 --limit 2로 최근 실행 두 개만 조회하세요.§gh run list --limit 2§107 failure Verify / 106 success Verify§107번의 실패한 단계 로그만 --log-failed로 보세요.§gh run view 107 --log-failed§test: Expected 3, received 2 · 오류를 재현하고 수정한 뒤 다시 검사하세요.
의존성 캐시와 결과물§두 방식의 영문 이름 Cache와 Artifact를 구분해요.§@다음 실행에서 패키지 다운로드를 줄이기 위한 용도를 고르세요.§Cache§다시 받아도 되는 의존성의 사본이에요.§@사람이 특정 실행의 테스트 보고서를 내려받게 하려면 어느 쪽인가요?§Artifact§실행에서 생성한 결과물을 보관 기간 안에 받을 수 있어요.
`);
 group('릴리스와 Pages',`
버전 태그 찾기§여러 릴리스 중 2계열 버전을 정리해요.§tag --list 뒤에 작은따옴표를 사용해 v2.로 시작하는 태그를 찾으세요.§git tag --list 'v2.*'§v2.0.0 / v2.1.0 / v2.1.1§가장 최근 패치 태그를 show --stat으로 확인하세요.§git show --stat v2.1.1§Fix spacing · theme.css | 2 +-
주석 태그 만들기§검토한 커밋에 릴리스 설명을 남겨요. v3.0.0은 아직 없어요.§tag -a v3.0.0 뒤에 -m과 큰따옴표로 "Garden 3"을 지정하세요.§git tag -a v3.0.0 -m "Garden 3"§가상의 주석 태그를 만들었어요.§cat-file -t로 해당 태그 객체의 종류를 확인하세요.§git cat-file -t v3.0.0§tag
변경 목록 초안§지난 버전과 이번 버전 사이 사용자에게 보일 커밋을 찾으세요.§log --oneline --no-merges로 v1.0.0..v1.1.0 범위를 보세요.§git log --oneline --no-merges v1.0.0..v1.1.0§938bf10 Add CSV export / 09dd371 Fix date label§같은 범위의 변경 파일을 diff --name-only로 확인하세요.§git diff --name-only v1.0.0..v1.1.0§export.py / labels.py / README.md
버전 숫자 결정§이 프로젝트는 안정 버전에 시맨틱 버전 규칙을 적용해요.§@현재 2.3.4에서 호환되는 버그 수정만 반영하세요. v는 생략해요.§2.3.5§패치 번호만 증가했어요.§@그다음 기존 기능과 호환되는 새 기능을 추가하세요.§2.4.0§부 버전을 올리고 패치 번호를 0으로 돌려요.
시험 배포 구분§정식 v2.0.0을 발표하기 전 첫 릴리스 후보를 준비해요.§@v 접두어와 -rc.1 접미어로 태그를 적으세요.§v2.0.0-rc.1§설치 전에 시험용임을 알아볼 수 있어요.§@Draft와 Pre-release 중 공개 시험판에 맞는 표시를 적으세요.§Pre-release§초안 상태와 사용자에게 공개한 시험판을 구별했어요.
게시된 릴리스 조회§가상 GitHub CLI에서 최근 버전과 첨부 파일을 살펴봐요.§gh release list에서 --limit 1로 최근 릴리스 한 건만 확인하세요.§gh release list --limit 1§Garden 3 · v3.0.0 · Latest§gh release view 뒤에 버전 태그를 넣으세요.§gh release view v3.0.0§Garden 3 · 차트 개선 · garden.zip
Pages 원본 폴더§main 브랜치의 docs 폴더에서 사이트를 공개하려고 해요.§@Pages의 브랜치 게시 방식에서 선택할 브랜치 이름을 적으세요.§main§게시 원본 브랜치가 main이에요.§@폴더 목록에서 /로 시작하는 문서 폴더를 적으세요.§/docs§docs 폴더 안의 자료가 사이트의 시작 위치예요.
프로젝트 사이트 첫 화면§기본 주소를 사용하는 mina 계정의 garden 저장소예요.§@docs가 게시 원본일 때 저장소에서 첫 HTML 파일 경로를 적으세요.§docs/index.html§브라우저 주소에는 docs를 다시 붙이지 않아요.§@https로 시작하고 슬래시로 끝나는 프로젝트 사이트 주소를 쓰세요.§https://mina.github.io/garden/§사이트의 기본 경로는 /garden/이에요.
하위 경로의 그림 복구§게시 루트의 index.html과 assets/leaf.png를 함께 배포했어요.§@앞에 슬래시 없이 이미지의 상대 경로를 적으세요.§assets/leaf.png§사이트가 하위 경로에 있어도 현재 문서 기준으로 찾아요.§@사이트가 /garden/에 있을 때 브라우저가 요청할 절대 경로를 적으세요.§/garden/assets/leaf.png§도메인 루트에서 바로 assets를 찾는 문제를 피했어요.
게시 파일 대소문자§HTML에는 logo.png로 적었지만 이미지를 찾지 못해요.§ls-tree -r --name-only HEAD 뒤에 docs/를 지정해 경로를 확인하세요.§git ls-tree -r --name-only HEAD docs/§docs/index.html / docs/Logo.png§@같은 폴더에 있는 이미지의 정확한 파일명만 입력하세요.§Logo.png§경로에 쓰는 대소문자까지 일치해야 해요.
`);
 group('종합 문제',`
문서 기여 첫날§가상 팀 저장소의 main에서 문서 수정을 시작해요.§switch -c로 guide-typo 브랜치를 만드세요.§git switch -c guide-typo§guide-typo로 전환했어요.§편집기로 고친 docs/guide.md만 스테이징하세요.§git add docs/guide.md§문서 한 개를 준비했어요.§변경을 "Fix typo"라는 메시지로 커밋하세요.§git commit -m "Fix typo"§[guide-typo 56a9b32] Fix typo§@가상 브랜치가 게시됐어요. PR의 base에 들어갈 기본 브랜치 이름을 입력하세요.§main§문서 수정이 main을 향하는지 검토했어요.
이슈에서 검사까지§검색 버그 42번을 고친 가상 PR은 51번이에요.§가상 CLI에서 gh issue view로 42번을 확인하세요.§gh issue view 42§#42 Empty results when searching for 0§@기본 브랜치로 병합될 PR 본문에 Fixes로 시작하는 연결 문구를 쓰세요.§Fixes #42§기본 브랜치에 반영될 때 이슈와 연결돼요.§gh pr checks로 51번 PR의 검사를 보세요.§gh pr checks 51§test pass / build pass · 자동 검사와 별개로 리뷰도 확인하세요.
병합 이후 회귀 조사§업데이트 후 표의 날짜가 달라졌어요. 작업 폴더를 변경하지 않고 원인을 좁혀요.§직전 릴리스 v1.2.0 이후 HEAD의 커밋을 log --oneline으로 보세요.§git log --oneline v1.2.0..HEAD§5af6142 Change date format / c38e0ad Add footer§show와 커밋 ID 5af6142 뒤에 -- date.py로 파일을 제한하세요.§git show 5af6142 -- date.py§- format = "YYYY-MM-DD" / + format = "DD-MM-YYYY"§@정상 형식이 YYYY-MM-DD였어요. 2026년 3월 7일의 기대 출력을 쓰세요.§2026-03-07§변경 근거와 재현 가능한 기대값을 함께 보고할 수 있어요.
릴리스와 웹 문서 대조§정식 v4.0.0의 설치 문서가 사이트에도 반영됐는지 검증해요.§가상 CLI에서 gh release view로 v4.0.0을 조회하세요.§gh release view v4.0.0§Garden 4 · 설치 안내 갱신§태그 시점의 docs/index.html을 git show로 확인하세요.§git show v4.0.0:docs/index.html§Garden 4 설치 안내§현재 HEAD에서 같은 파일의 내용을 확인하세요.§git show HEAD:docs/index.html§Garden 4 설치 안내§@소스는 같은데 화면은 3버전이에요. Actions 실행의 배포 커밋이 HEAD와 같은지 확인할 때 비교하는 식별자 약자 세 글자는?§SHA§브랜치 끝과 실제 배포 시점이 같은지 확인한 후 게시 경로와 캐시를 점검하세요.
`);
})();
