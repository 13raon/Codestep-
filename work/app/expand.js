for(const [key,extra] of Object.entries({...window.MORE_LANG,...window.MORE_BOARD})){
 for(const unit of extra)for(const field of ['units','lessons','labs'])ADVANCED[key][field].push(...unit[field])
}
function githubTrack(list){return Object.fromEntries(['units','lessons','labs'].map(key=>[key,list.flatMap(u=>u[key])]))}
const ghBase=githubTrack(GH_BASIC);
COURSES.github=ghBase.lessons;units.github=ghBase.units.join('|');LABS.github=ghBase.labs;
ADVANCED.github=githubTrack(GH_ADV);
art.github='<circle cx="20" cy="20" r="19" fill="#21324b"/><g fill="none" stroke="#82efd0" stroke-width="2.8"><path d="M13 12v16m0-4c0-6 14-1 14-11"/><circle cx="13" cy="10" r="3"/><circle cx="13" cy="30" r="3"/><circle cx="27" cy="10" r="3"/></g>';
function gitMenu(){return [['learn','home','학습'],['week','book','주간 계획'],['gitSearch','github','GitHub 검색'],['gitGuide','book','오픈소스 가이드'],['publishGuide','book','게시 가이드'],['githubLink','github','GitHub 연동'],['pullLab','github','PR 실습'],['osLab','code','가상 터미널'],['capstone','trophy','종합 프로젝트'],['portfolio','book','포트폴리오'],['review','book','복습'],['profile','trophy','학습 기록'],['closePi','book','메인으로']]}
function gitPath(){Path3.index()}
const gitMissions=[
 ['저장소 복제','가상의 공개 저장소를 받아 작업 폴더로 이동해요. 예제 이름은 demo/garden입니다.',['HTTPS 주소 https://github.com/demo/garden.git 을 복제하세요.','git clone https://github.com/demo/garden.git','Cloning into garden…'],['복제한 폴더로 이동하세요.','cd garden','~/garden'],['현재 저장소 상태를 확인하세요.','git status','On branch main\nnothing to commit, working tree clean']],
 ['첫 커밋','README.md에 프로젝트 설명을 추가한 상황입니다.',['스테이징 전 변경 내용을 확인하세요.','git diff','+ # Garden'],['README.md만 준비하세요.','git add README.md','README.md 준비 완료'],['커밋에 들어갈 변경을 확인하세요.','git diff --staged','+ # Garden'],['설명을 "Add README"로 지정해 커밋하세요.','git commit -m "Add README"','[main 53ab102] Add README']],
 ['작업 브랜치','팀 저장소에서 독립된 작업 공간을 만들어요.',['현재 브랜치 이름을 출력하세요.','git branch --show-current','main'],['새 브랜치 docs를 만들면서 이동하세요.','git switch -c docs','Switched to a new branch docs'],['현재 상태를 확인하세요.','git status','On branch docs\nnothing to commit, working tree clean']],
 ['Pull Request 준비','docs 브랜치에 커밋한 뒤 변경을 검토하고 원격에 브랜치를 올리는 단계예요.',['main 이후 docs에서 추가한 커밋을 한 줄씩 보세요.','git log --oneline main..docs','8f2e912 Update guide'],['공통 조상부터 docs까지 변경한 파일 이름만 확인하세요.','git diff --name-only main...docs','README.md'],['원격 origin에 docs를 처음 올리며 추적 관계를 설정하세요.','git push -u origin docs','가상 푸시 완료 · GitHub에서 base를 main, compare를 docs로 선택해 Pull Request를 만들어요.']],
 ['병합 뒤 동기화','GitHub에서 변경을 main으로 병합했어요. 내 작업 폴더는 정리된 상태예요.',['main으로 전환하세요.','git switch main','Switched to branch main'],['origin의 main을 빠른 전진만 허용해 반영하세요.','git pull --ff-only origin main','Fast-forward\nREADME.md | 2 ++'],['최신 커밋 한 개를 확인하세요.','git log -1','Merge pull request #4 from demo/docs']],
 ['릴리스 기준 표시','검증이 끝난 main의 현재 커밋을 가상 태그로 표시할 거예요.',['v1.0.0 태그를 만드세요.','git tag v1.0.0','로컬 태그 생성 완료'],['태그 목록을 확인하세요.','git tag --list','v1.0.0'],['방금 만든 태그 하나만 origin에 올리세요.','git push origin v1.0.0','가상 전송 완료 · GitHub Releases에서 이 태그를 선택하고 변경 사항을 작성해요.']]
];
