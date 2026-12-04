// Offline operations only. Each answer describes a change in a fictitious workspace.
(()=>{
 const add=(key,text)=>PROJECTS[key]=text.trim().split('\n\n').map(block=>{
  const [title,goal,...rows]=block.split('\n');
  const steps=rows.map(r=>r.split('§'));
  return {title,goal,steps,format:'각 단계의 지시에 따라 한 줄씩 작성하세요. 예시 저장소와 장치에서만 진행되는 모의 작업이에요.',hint:steps.map(s=>s[2]).join(' · ')}
 });
 add('github',`
문서 변경만 제안하기
main에서 시작합니다. README.md와 개인 메모가 바뀌었어요. 설명서만 올리세요.
switch로 docs 브랜치를 만들고 전환§git switch -c docs§새 브랜치는 -c로 만들어요.
설명서만 스테이징§git add README.md§파일 이름을 명시해요.
스테이징한 변경 내용 확인§git diff --staged|git diff --cached§작업 폴더와 인덱스를 구분해요.
메시지 docs로 커밋§git commit -m docs|git commit -m "docs"§-m 다음에 메시지를 써요.
-u로 origin에 docs 브랜치를 처음 게시§git push -u origin docs§원격 이름을 브랜치보다 먼저 적어요.

리뷰와 최신 변경 통합
현재 ui 브랜치이고 원격 이름은 origin이에요. main의 변경을 확인한 다음 병합하세요.
작업 폴더를 바꾸지 않고 origin 갱신§git fetch origin§fetch는 원격 추적 참조를 갱신해요.
origin/main에 없는 HEAD 커밋을 한 줄씩 조회§git log --oneline origin/main..HEAD§A..B는 B에만 있는 이력을 보여줘요.
origin/main을 현재 브랜치에 병합§git merge origin/main§현재 브랜치는 ui예요.
theme.css의 충돌을 편집기로 해결했어요. 이를 표시§git add theme.css§해결한 결과를 인덱스에 올려요.
기본 메시지를 그대로 사용해 커밋§git commit --no-edit§메시지 편집기를 생략하세요.

작업 중 긴급 수정
feature에서 추적 파일을 수정했어요. 임시로 보관하고 main에 반영된 수정 사항을 확인한 후 복귀하세요.
현재 작업을 wip 메시지로 stash에 보관§git stash push -m wip|git stash push -m "wip"§push에 메시지를 붙여요.
main으로 이동§git switch main|git checkout main§기존 브랜치로 이동해요.
현재 추적 브랜치에서 빨리 감기만 허용해 갱신§git pull --ff-only§분기되었다면 자동 병합하지 않아요.
feature로 복귀§git switch feature|git switch -|git checkout feature§직전 브랜치로 돌아가도 돼요.
보관 항목을 남긴 채 최신 작업 복원§git stash apply|git stash apply stash@{0}§pop과 달리 apply는 보관본이 남아요.

공유 브랜치 변경 되돌리기
공유 이력을 지우지 말고 일반 커밋 abc1234의 변경을 취소하세요. 현재 main이에요.
해당 커밋 내용 확인§git show abc1234§show로 패치를 검토해요.
기본 메시지로 취소 커밋 생성§git revert --no-edit abc1234|git revert abc1234 --no-edit§revert는 반대 변경을 새로 기록해요.
최근 두 커밋을 한 줄씩 확인§git log --oneline -2|git log -2 --oneline§원본도 이력에 남아야 해요.
origin의 main에 반영§git push origin main§이미 공유한 이력을 덮어쓰지 않아요.

릴리스 브랜치에 수정 이식
main의 단일 수정 커밋 f12ab34만 release로 옮깁니다.
release로 전환§git switch release|git checkout release§대상 브랜치에 먼저 서요.
원본 출처를 -x로 남겨 수정 적용§git cherry-pick -x f12ab34§한 커밋만 선택해요.
마지막 커밋의 변경량을 통계로 조회§git show --stat HEAD|git show --stat§파일별 변경량을 살펴요.
release 브랜치 게시§git push origin release§release만 지정하세요.

오픈소스 포크 동기화
origin은 내 포크, upstream은 원본이에요. 내 main은 독립 커밋이 없어요.
원격 목록과 주소 확인§git remote -v§상세 표시 옵션을 써요.
원본 변경 가져오기§git fetch upstream§원본은 upstream이에요.
내 main으로 전환§git switch main|git checkout main§로컬 브랜치를 골라요.
upstream/main으로 빨리 감기 병합§git merge --ff-only upstream/main§분기되면 중단되도록 해요.
내 포크에 반영§git push origin main§쓰기 대상은 원본이 아니에요.

개인 브랜치 리베이스
아직 공유하지 않은 화면 작업을 최신 main 위로 옮겨요. 작업 폴더는 깨끗합니다.
현재 위치를 backup이라는 로컬 브랜치로 표시§git branch backup§전환 없이 참조를 만들어요.
현재 작업을 main 위로 재배치§git rebase main§기준 브랜치를 지정해요.
충돌을 편집한 후 ui.js만 준비§git add ui.js§수정 결과를 스테이징해요.
재배치 재개§git rebase --continue§중단된 작업을 계속해요.
main과 현재 브랜치의 파일별 차이 요약§git diff --stat main HEAD|git diff --stat main..HEAD§두 스냅샷을 비교하세요.

회귀 발생 커밋 추적
HEAD에서 테스트가 실패하고 v1에서는 통과해요. 가상 이진 탐색 절차를 작성하세요.
이진 탐색 시작§git bisect start§bisect 하위 명령을 써요.
현재 커밋을 실패로 표시§git bisect bad|git bisect bad HEAD§비교할 나쁜 지점이에요.
v1을 성공으로 표시§git bisect good v1§정상 기준을 지정해요.
중간 지점도 테스트에 성공했어요. 결과 기록§git bisect good§새 HEAD를 평가해요.
원인이 확인됐어요. 탐색 종료 및 원래 위치 복귀§git bisect reset§bisect 내부 상태만 정리해요.

자동 검사 워크플로 설계
GitHub Actions에서 PR마다 테스트하는 YAML을 구성해요. 들여쓰기는 앱에서 처리하니 각 줄의 내용만 입력하세요.
pull_request 이벤트 선언 한 줄§on: pull_request|on: [pull_request]§on에 계기를 적어요.
최상위 작업 모음 키§jobs:§복수형 키예요.
검사 작업의 식별자를 test로 선언§test:§작업 이름을 키로 적어요.
러너를 ubuntu-latest로 지정§runs-on: ubuntu-latest§실행 환경을 지정해요.
단계 목록의 키§steps:§작업 안에 순서대로 단계를 나열해요.
소스 준비 단계 다음에 npm ci 실행 항목 작성. 앞에 - 포함§- run: npm ci§잠금 파일 기준으로 의존성을 설치해요.
npm test 실행 항목 작성§- run: npm test§테스트 실패를 숨기지 않아요.

릴리스 검증과 게시
배포 후보 HEAD를 태그하기 전에 v1.0.0 이후 변경을 검토하고 새 태그 하나만 게시합니다.
작업 상태를 짧게 확인§git status --short|git status -s§변경된 파일이 없는지 확인해요.
이전 버전 이후 커밋을 한 줄씩 표시§git log --oneline v1.0.0..HEAD§태그부터 HEAD까지를 비교해요.
메시지 stable로 주석 태그 v1.1.0 생성§git tag -a v1.1.0 -m stable|git tag -a v1.1.0 -m "stable"§주석 태그는 -a로 만들어요.
새 태그 내용 확인§git show v1.1.0§대상 커밋을 확인해요.
해당 태그만 origin으로 게시§git push origin v1.1.0|git push origin refs/tags/v1.1.0§다른 태그는 보내지 않아요.
`);
 add('piOS',`
측정 파일 정리
현재 폴더에 readings.csv가 있어요. 원본을 보존하고 복사본을 검증하세요.
archive 디렉터리를 없을 때만 생성§mkdir -p archive§-p는 이미 있는 디렉터리도 허용해요.
원본을 archive 안에 같은 이름으로 복사§cp readings.csv archive/|cp readings.csv archive|cp readings.csv archive/readings.csv§원본을 이동하지 마세요.
cmp로 원본과 보관본의 바이트 비교§cmp readings.csv archive/readings.csv§차이가 없다면 출력 없이 정상 종료돼요.
보관본의 줄 수 확인§wc -l archive/readings.csv§줄바꿈 수를 세요.

디스크 사용량 보고서
수집기의 저장 공간을 점검하고 데이터 규모를 기록하세요.
현재 경로가 있는 파일 시스템 여유 공간을 읽기 쉽게 조회§df -h .§마운트 단위 통계를 살펴요.
data 폴더 전체 크기만 읽기 쉽게 요약§du -sh data|du -hs data§하위 파일을 합산해요.
data 아래 일반 파일 목록만 조회§find data -type f§파일 유형을 제한해요.
위 명령을 파이프로 연결해 줄 수만 계산. 파일명에 개행은 없어요.§find data -type f | wc -l§목록을 wc로 넘겨요.

센서 서비스 인수
사용자 단위로 설치된 sensor.service를 갱신했어요. 관리자 권한 없이 반영하세요.
사용자 서비스 정의 다시 읽기§systemctl --user daemon-reload§사용자 매니저를 선택해요.
자동 시작 설정 및 즉시 시작§systemctl --user enable --now sensor.service|systemctl --user enable --now sensor§enable과 --now를 조합해요.
현재 활성 여부만 조회§systemctl --user is-active sensor.service|systemctl --user is-active sensor§실행 중인지 확인해요.
사용자 저널에서 이 서비스의 마지막 20줄 읽기§journalctl --user -u sensor.service -n 20|journalctl --user -u sensor -n 20§유닛과 줄 수를 제한해요.

관측 데이터 복구 연습
백업 파일은 data.tar이고 비어 있는 복구 폴더에서 검증합니다. 원본과 분리하세요.
압축되지 않은 아카이브 목록 확인§tar -tf data.tar|tar tf data.tar§내용을 풀기 전에 목록부터 봐요.
restore 폴더 생성§mkdir restore|mkdir -p restore§복구 전용 경로를 만들어요.
-C로 restore 아래에만 아카이브 풀기§tar -xf data.tar -C restore|tar xf data.tar -C restore§상대 경로의 검증된 백업만 사용해요.
복구 폴더로 이동§cd restore§체크섬의 상대 경로를 맞춰요.
SHA256SUMS에 기록된 체크섬과 복구본 비교§sha256sum -c SHA256SUMS|sha256sum --check SHA256SUMS§-c는 기록된 해시와 비교해요.
`);
})();
