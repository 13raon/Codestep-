// The index is built once from the bundled lessons, never from learner answers or files.
const Search492=(()=>{
 const courses={
  start:['코딩 기초','컴퓨터·코딩 기초 입문 기초 프로그래밍'],
  cpp:['C++','cpp 씨플플 씨뿔뿔 씨플러스플러스 시플러스플러스'],
  py:['Python','파이썬 파이선 py'],java:['Java','자바'],
  js:['JavaScript','자바스크립트 자바스크립 js'],ts:['TypeScript','타입스크립트 ts'],
  electronics:['전자공학','전자회로 전기회로 electronics'],
  iot:['IoT','사물인터넷 아이오티'],
  robot:['로봇공학','로봇 로보틱스 robotics robot'],
  arduino:['아두이노','arduino'],esp:['ESP32','esp 에스피32 이에스피32'],
  piWindow:['라즈베리파이','raspberrypi 라즈베리 파이 rpi pi'],
  github:['GitHub','깃허브 깃헙 깃 git']
 };
 const piTracks={pi:'Python',piCpp:'C++',piOS:'OS · 활용',piServer:'서버 구축과 운영'};
 const menus=[
  ['home','홈','대시보드 이어서 학습 최근 과목 즐겨찾기'],['catalog','학습','과목 레슨 강의 강좌 수업 커리큘럼 즐겨찾기'],
  ['practice','실습','코딩 문제 연습 문제풀기'],['debugMissions','디버깅 미션','디버그 오류 수정 실습 debug'],
  ['simChoose','시뮬레이터','시뮬레이션 아두이노 라즈베리파이 ESP32 가상 보드 simulator'],
  ['tools','개발 도구','도구'],['feedback','코드 피드백','코드 검사 코드 리뷰 오류 분석'],
  ['gitSearch','GitHub 검색','오픈소스 예제 저장소 찾기'],['gitGuide','오픈소스 가이드','GitHub 검색 사용법 라이선스'],
  ['publishGuide','게시 가이드','GitHub 게시 업로드 배포 올리기 README src'],['githubLink','GitHub 연동','GitHub 계정 연결'],
  ['projects','프로젝트','개발 프로젝트'],['workshop','프로젝트 작업실','편집기 실행 테스트'],
  ['capstone','종합 프로젝트','최종 과제 캡스톤'],['portfolio','포트폴리오','작품 기록 portfolio'],
  ['manage','학습 관리','학습 계획'],['week','주간 계획','일정 이번 주 목표'],['review','복습','오답 노트 다시 풀기'],
  ['training','맞춤 추천','맞춤 훈련 개인 맞춤형 학습'],['profile','학습 기록','진도 통계 성취 출석 연속 학습 XP'],
  ['settings','설정','백업 복원 소리 하루 목표 환경설정']
 ];
 const words=[
  '포인터 pointer','네오픽셀 neopixel ws2812 ws2812b','와이파이 wifi 무선랜','블루투스 bluetooth ble',
  '서보 servo 서보모터','함수 function','배열 array','반복문 반복 loop','조건문 조건 분기',
  '변수 variable','객체 object','class 클래스','딥슬립 deepsleep','저장소 repository repo',
  '서버 server','호스팅 hosting','라즈베리파이 raspberrypi rpi','전류 current','저항 resistor',
  '출력 print','입력 input','심화 고급 advanced','기본 basic','리눅스 linux','디스플레이 display oled lcd',
  '엘이디 led','엔에프씨 nfc','커밋 commit','브랜치 branch','깃허브 깃헙 github'
 ];
 const aliases=new Map();
 for(const line of words){
  const forms=line.split(' ');
  for(const word of forms)aliases.set(word,forms)
 }
 const clean=s=>s.normalize('NFKC').toLowerCase().replace(/[·.,:;|()\[\]{}「」“”"'/_-]+/g,' ').trim().replace(/\s+/g,' ');
 const compact=s=>clean(s).replaceAll(' ','');
 const courseTerms=new Map();
 for(const [id,[title,extra]] of Object.entries(courses)){
  for(const alias of [title,...extra.split(' ')])courseTerms.set(compact(alias),id)
 }
 // Generic topics are not course filters. Keep short aliases out of arbitrary substring matches.
 for(const word of ['기초','입문','프로그래밍','전기회로','전자회로','파이','깃','git'])courseTerms.delete(word);
 let rows;
 function build(){
  const list=[];
  function add(kind,id,title,sub,topic,body,tag,advanced=false,index=-1){
   list.push({result:{kind,id,title,sub,advanced,index},title:compact(title),topic:compact(topic),body:compact(body),tag})
  }
  for(const [id,[title,extra]] of Object.entries(courses))add('course',id,title,'학습 · 과목',extra,'',[id]);
  for(const [id,title,extra] of menus)add('menu',id,title,'메뉴',extra,'',[]);
  for(const id of Object.keys(names)){
   const pi=piTracks[id],course=pi?'라즈베리파이 · '+pi:courses[id][0];
   const tags=pi?['piWindow',...(id==='pi'?['py']:id==='piCpp'?['cpp']:[])]:[id];
   for(const advanced of [false,true]){
    const lessons=advanced?ADVANCED[id].lessons:COURSES[id];
    const titles=advanced?ADVANCED[id].units:units[id].split('|');
    const track=advanced?'심화':'기본';
    // The displayed order differs from saved lesson indices in several courses.
    Path3.order(id,advanced).forEach((u,n)=>{
     for(let j=0;j<5;j++){
      const index=u*5+j,q=lessons[index];
      add('lesson',id,q.title,course+' · '+track+' · 유닛 '+(n+1)+' · '+(j+1)+'/5',
       titles[u]+' '+track+(pi?' '+pi:''),[q.tip,q.clue,q.reading?.ctx].join(' '),tags,advanced,index)
     }
    })
   }
  }
  for(const [id,content] of [['electronics',EContent48],['esp',EspContent49],['robot',RobotContent50],['iot',IotContent51]]){
   for(let i=0;i<content.lessonCount;i++){
    const u=content.unitOf(i),[topic,rule,example]=content.rows[u],track=i<content.basicCount?'기본':'심화';
    add('lesson',id,content.lessonTitle(i),courses[id][0]+' · '+track+' · 유닛 '+(u+1)+' · '+(i%5+1)+'/5',
     topic+' '+track,rule+' '+example,[id],i>=content.basicCount,i)
   }
  }
  add('menu','iotLab','IoT 실시간 대시보드','시뮬레이터','사물인터넷 아이오티 가상 센서 기록 온도 습도 누락 중복 처리','',['iot']);
  add('menu','robotLab','로봇 가상 주행장','시뮬레이터','로봇공학 주행 시뮬레이터 라인 추종 장애물 회피 바퀴','',['robot']);
  add('menu','clinic493','보충 학습과 재평가','학습 관리','취약 개념 보완 오답 복습 재시험 보충 레슨','',[]);
  add('menu','build492','독립 개발 실전','프로젝트','설계 직접 구현 오류 수정 독립 검증 실전 과제','',[]);
  for(const [id,pack] of Object.entries(Build492.packs)){
   const tags=piTracks[id]?['piWindow',...(id==='pi'?['py']:id==='piCpp'?['cpp']:[])]:[id];
   add('final',id,Final492.topics[id][0],Build492.title(id)+' · 자유 설계 평가','자유 설계 평가 변경 요청 회귀 테스트',Final492.topics[id][1],tags);
   Clinic493.packs[id].forEach(([topic,keywords,lesson],index)=>add('clinic',id,topic,Build492.title(id)+' · 보충 학습 · '+pack[index][0],'보충 레슨 재평가 '+keywords+' '+pack[index][0],lesson,tags,false,index));
   pack.forEach(([name,desc],index)=>add('mission',id,name,Build492.title(id)+' · 독립 개발 실전 · 4레슨','실전 과제 설계 구현 디버깅 검증 '+(piTracks[id]||''),desc,tags,false,index))
  }
  return list
 }
 function find(query){
  let input=clean(String(query??''))
   .replace(/자바 스크립트/g,'자바스크립트').replace(/타입 스크립트/g,'타입스크립트')
   .replace(/라즈베리 파이|raspberry pi/g,'라즈베리파이').replace(/git hub|깃 허브/g,'github')
   .replace(/wi fi/g,'wifi').replace(/neo pixel|네오 픽셀/g,'네오픽셀').replace(/esp 32/g,'esp32')
   .replace(/c\s*\+\s*\+/g,'c++');
  if(!input)return [];
  rows??=build();
  const phrase=compact(input);
  // A course followed by a topic is often typed without a space, e.g. 씨플플포인터.
  if(!input.includes(' ')&&!courseTerms.has(input)){
   const prefix=Array.from(courseTerms.keys()).filter(k=>k.length>=3&&input.startsWith(k)).sort((a,b)=>b.length-a.length)[0];
   if(prefix)input=prefix+' '+input.slice(prefix.length)
  }
  const terms=[...new Set(input.split(' '))].map(word=>{
   const key=courseTerms.get(word);
   const forms=key?[compact(courses[key][0])]:aliases.get(word)||[word];
   return {key,forms}
  });
  const scored=[];
  for(const row of rows){
   let score=0,ok=true;
   for(const {key,forms} of terms){
    if(key&&row.tag.includes(key)){
     score+=row.result.kind==='course'?110:row.tag[0]===key?47:30;
     continue
    }
    // Course names scope lessons, but can also be part of a tool name (e.g. GitHub 검색).
    if(key&&row.result.kind!=='menu'){ok=false;break}
    let best=0;
    for(const form of forms){
     if(row.title===form)best=95;
     else if(row.title.startsWith(form))best=Math.max(best,64);
     else if(row.title.includes(form))best=Math.max(best,52);
     else if(row.topic.includes(form))best=Math.max(best,34);
     else if(row.body.includes(form))best=Math.max(best,8)
    }
    if(!best){ok=false;break}
    score+=best
   }
   if(ok){
    if(row.title===phrase)score+=100;
    if(row.result.kind==='menu')score+=14;
    if(row.result.kind==='course')score+=12;
    scored.push({score,result:row.result})
   }
  }
  return scored.sort((a,b)=>b.score-a.score).map(x=>x.result)
 }
 return {find}
})();
