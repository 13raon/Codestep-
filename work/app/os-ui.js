(()=>{
 const combine=items=>Object.fromEntries(['units','lessons','labs'].map(k=>[k,items.flatMap(item=>item[k])]));
 const basic=combine([...OS_BASIC,...OS_HOST,...OS_PROJECTS,gitProject,gamesProject]);
 COURSES.piOS=basic.lessons;LABS.piOS=basic.labs;units.piOS=basic.units.join('|');
 ADVANCED.piOS=combine([sqlProject,storageProject,serviceProject,containerProject])
})();
art.piOS='<rect x="2" y="5" width="36" height="30" rx="7" fill="#185d87"/><rect x="2" y="4" width="36" height="7" rx="3" fill="#24a8e8"/><path d="m10 17 5 5-5 5m10 0h9" stroke="white" stroke-width="3.2" fill="none" stroke-linecap="round" stroke-linejoin="round"/>';
const osMissions=[
 ['작업 위치 찾기','앨범 사이트를 관리할 계정으로 로그인했어요.',['현재 폴더의 절대 경로를 출력하세요.','pwd','/home/mina'],['현재 폴더 안의 항목을 나열하세요.','ls','photos   site   weather.csv'],['site 폴더로 들어가세요.','cd site','현재 위치  /home/mina/site'],['이 폴더에 있는 웹 문서를 확인하세요.','ls','index.html   style.css']],
 ['사이트 문서 준비','홈 폴더에 index.html이 있어요.',['public이라는 새 폴더를 만드세요.','mkdir public','public/ 생성 완료'],['index.html을 public/에 복사하세요.','cp index.html public/','public/index.html 복사 완료'],['복사한 파일 내용을 읽으세요.','cat public/index.html','<h1>나의 작은 정원</h1>']],
 ['디스크 용량 계산','여행 사진을 저장하려고 해요.',['루트 파일 시스템의 용량을 읽기 쉬운 단위로 확인하세요.','df -h /','Filesystem  Size  Used  Avail\n/dev/root    29G   18G    11G'],['photos 폴더의 전체 크기를 요약하세요.','du -sh photos','4.0G    photos'],['장치와 파일 시스템 목록을 확인하세요.','lsblk -f','mmcblk0p2  ext4  /\nsda1       ext4  /mnt/album']],
 ['첫 로컬 웹 서버','홈 폴더에 site/index.html 파일이 있어요.',['Python으로 site 폴더만 127.0.0.1의 8000번 포트에 제공하세요.','python3 -m http.server 8000 --bind 127.0.0.1 --directory site','Serving HTTP on 127.0.0.1 port 8000 …\n두 번째 가상 터미널로 전환했어요.'],['curl로 방금 실행한 서버의 첫 페이지를 읽으세요.','curl http://127.0.0.1:8000/','<h1>나의 작은 정원</h1>'],['같은 주소에 -I 옵션으로 응답 헤더만 요청하세요.','curl -I http://127.0.0.1:8000/','HTTP/1.0 200 OK\nContent-Type: text/html']],
 ['정적 사이트 배포','연습용 서버에 새 Nginx 설정을 준비해 두었어요.',['적용 전에 nginx 설정 문법을 검사하세요.','sudo nginx -t','configuration file syntax is ok\ntest is successful'],['systemctl로 nginx에 설정 다시 읽기를 요청하세요.','sudo systemctl reload nginx','nginx 설정 적용 완료'],['로컬 8080번 포트의 첫 화면을 확인하세요.','curl http://127.0.0.1:8080/','<h1>정원 일지 v2</h1>']],
 ['앱 연결 복구','프록시가 연결할 garden.service가 중지되었어요.',['systemctl로 garden 서비스 상태를 확인하세요.','systemctl status garden','garden.service   inactive (dead)'],['garden 서비스를 지금 시작하세요.','sudo systemctl start garden','garden.service   active (running)'],['8080번 포트의 /api/weather에 요청하세요.','curl http://127.0.0.1:8080/api/weather','{"temp":22,"humidity":55}']],
 ['타임랩스 계산','자신의 화분을 1분간 관찰해요.',['rpicam-still로 test.jpg에 시험 사진을 저장하세요.','rpicam-still -o test.jpg','사진 저장 완료  test.jpg'],['60초간 5초마다 촬영해 plant%03d.jpg 패턴으로 저장하세요. -t, --timelapse, -o 순서로 적어요.','rpicam-still -t 60000 --timelapse 5000 -o plant%03d.jpg','가상 시간 60초 경과 · 약 12장 촬영']],
 ['거실 미디어 센터','현재 폴더에 여행 영상이 있어요.',['파일 목록을 확인하세요.','ls','travel.mp4   cover.jpg'],['VLC로 여행 영상을 전체 화면 재생하세요.','vlc --fullscreen travel.mp4','여행 영상 재생 후 가상 터미널로 돌아왔어요.']],
 ['변경 이력 관리','저장소에서 index.html만 수정했어요.',['Git으로 작업 폴더 상태를 확인하세요.','git status','modified: index.html'],['변경된 페이지를 스테이징하세요.','git add index.html','스테이징 완료'],['커밋 전 스테이징된 차이를 확인하세요.','git diff --staged','-<h1>v1</h1>\n+<h1>v2</h1>']],
 ['관측 데이터 조회','weather.db에 log 테이블이 있어요.',['sqlite3로 weather.db를 여세요.','sqlite3 weather.db','SQLite · log(temp)'],['log에서 모든 온도를 조회하세요.','SELECT temp FROM log;','16\n20\n24'],['AVG로 전체 온도의 평균을 구하세요.','SELECT AVG(temp) FROM log;','20.0']],
 ['자동 실행과 로그','site.service와 설치 대상 설정이 준비됐어요.',['systemd가 유닛 파일을 다시 읽도록 하세요.','sudo systemctl daemon-reload','유닛 정보 갱신 완료'],['site를 부팅 시 시작하도록 활성화하고 지금도 실행하세요.','sudo systemctl enable --now site','site.service   enabled · active'],['site 로그 중 최근 2줄만 출력하세요.','journalctl -u site -n 2','Started site.service\nListening on 127.0.0.1:9000']],
 ['컨테이너 배포 확인','Docker가 설치된 가상 Pi에서 준비한 앱을 시험해요.',['로컬 Docker 이미지 목록을 확인하세요.','docker image ls','REPOSITORY    TAG\nsite          v1'],['site:v1을 분리 모드(-d)로 실행하고 127.0.0.1의 8080을 내부 80에 연결하세요.','docker run -d -p 127.0.0.1:8080:80 site:v1','컨테이너가 시작됐어요.'],['실행 중인 컨테이너 목록을 확인하세요.','docker ps','IMAGE      PORTS\nsite:v1    127.0.0.1:8080->80/tcp']]
];
function osCard(){
 const c=S.courses.piOS;if(piDest==='tasks')return `<button data-pi="piOS" class="os-card" onclick="piSelect('piOS')">${icon('piOS',55)}<div><strong>가상 터미널</strong><small>파일 관리부터 로컬 서버 배포까지</small>${bar(c?.solved.length||0,osMissions.length)}</div><b>${c?.solved.length||0} / ${osMissions.length}　›</b></button>`;const n=(c?.done.length||0)+(c?.advanced?.done.length||0);
 return `<button data-pi="piOS" class="os-card" onclick="piSelect('piOS')">${icon('piOS',55)}<div><strong>OS · 서버 · 활용 프로젝트</strong><small>웹 호스팅, 카메라, 미디어 센터, 홈 자동화 등</small>${bar(n,COURSES.piOS.length+ADVANCED.piOS.lessons.length)}</div><b>${n} / ${COURSES.piOS.length+ADVANCED.piOS.lessons.length}　›</b></button>`
}
function osPath(){
 const items=unitOrder().map((u,i)=>`<button class="listbtn ${C().unit===u?'here':''}" onclick="goUnit(${u})"><span class="chip">${i+1}</span><div><small>${safe(unitLevel(u))}</small>${safe(unit(u))}</div><small>${C().done.filter(i=>Math.floor(i/5)===u).length}/5　›</small></button>`);
 popup('활용 프로젝트 고르기','<div class="stack">'+items.join('')+'</div>')
}
function osLab(){
 const missions=lang()==='github'?gitMissions:osMissions;
 const c=P(),i=c.mission??0,m=missions[i],state=(c.terminal??={})[i]??={step:0,log:[],draft:''},done=state.step>=m.length-2,q=m[state.step+2];
 const form=m.kind==='form'||q?.kind==='form';
 const shell=form?'입력 ›':lang()==='github'?'git $':m[0]==='관측 데이터 조회'&&state.step?'sqlite>':'mina@pi $';
 root.innerHTML=`<div class="os-lab"><div class="spread"><button class="link" onclick="nav('learn')">‹ ${lang()==='github'?'GitHub 학습':'활용 학습'}</button><b class="tag">${c.solved.length} / ${missions.length} 완료</b></div><h1>가상 터미널</h1><p>단계별 입력 연습입니다. ${lang()==='github'?'실제 GitHub에 접속하거나 변경을 전송하지 않아요.':'실제 파일, 장치, 네트워크에 접근하지 않아요.'}</p>
 ${lang()==='github'?Studio31.gitTools():''}
 <div class="os-layout"><div class="os-menu">${missions.map(([name],j)=>`<button class="${i===j?'active':''}" onclick="osChoose(${j})">${c.solved.includes(j)?'✓':j+1}　${safe(name)}</button>`).join('')}</div><section><h2>${safe(m[0])}</h2><p>${safe(m[1])}</p>${bar(state.step,m.length-2)}
 <div class="os-screen"><pre id="os-log">${safe(state.log.join('\n'))}</pre>${done?'':`<form id="os-form"><label for="os-input">${shell}</label><input id="os-input" spellcheck="false" autocomplete="off" aria-label="명령어 입력" value="${safe(state.draft)}"><button>실행 ↵</button></form>`}</div>
 ${done?`<h3>미션 완료! ${state.reward?'+30 XP':''}</h3><div class="row">${btn('다시 연습','osRetry()','outline')}${i+1<missions.length?btn('다음 미션','osChoose('+(i+1)+')'):btn('학습으로',"nav('learn')")}</div>`:`<h3>${state.step+1}단계 · ${safe(q[0])}</h3><details><summary>${form?'입력 예시':'명령어 힌트'}</summary><pre>${safe(q[1])}</pre></details>`}
 </section></div></div>`;
 if(lang()==='github')Studio31.gitMount();
 const log=$('#os-log');log.scrollTop=log.scrollHeight;
 if(done)return;
 $('.os-layout details').ontoggle=e=>{if(e.target.open)Skills32.support('term'+i)};
 const inp=$('#os-input');inp.focus({preventScroll:true});inp.oninput=()=>{state.draft=inp.value;save()};
 $('#os-form').onsubmit=e=>{
  e.preventDefault();const v=inp.value.trim();if(!v)return;
  const norm=x=>x.replace(/\s+/g,' ').replace(/^cd site\/$/,'cd site').replace(/(http:\/\/127\.0\.0\.1:\d+)\/?$/,'$1').replace(/public\/$/,'public').replace(/\.service$/,'');
  const ok=shell==='sqlite>'?norm(v).toLowerCase()===norm(q[1]).toLowerCase():norm(v)===norm(q[1]);
  state.log.push(shell+' '+v,ok?q[2]:'이 단계의 예시와 달라요. 철자와 순서를 확인하거나 힌트를 열어 보세요.');state.log=state.log.slice(-16);
  if(!ok||state.step===m.length-3)Skills32.challenge('term'+i,ok);
  if(ok){state.draft='';state.step++;if(state.step===m.length-2)Week46.credit('practice',m[0]);if(state.step===m.length-2&&!c.solved.includes(i)){c.solved.push(i);state.reward=true;earn(30,true)}}
  save();osLab()
 }
}
function osChoose(i){P().mission=i;save();nav('osLab')}
function osRetry(){delete P().terminal[P().mission??0];save();osLab()}
