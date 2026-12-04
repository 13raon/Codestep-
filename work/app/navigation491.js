// Only the main window groups routes. GitHub and Pi keep their own course menus.
const Navigation491=(()=>{
 const menu=[['home','홈'],['catalog','학습'],['practice','실습'],['simChoose','시뮬레이터'],['tools','개발 도구'],['projects','프로젝트'],['manage','학습 관리'],['settings','설정']];
 const groups={
  tools:[
   ['feedback','코드 피드백','코드의 오류와 개선점을 확인해요.','code'],
   ['gitSearch','GitHub 검색','프로젝트와 예제 코드를 찾아보세요.','search'],
   ['gitGuide','오픈소스 가이드','저장소를 찾고 활용하는 방법을 배워요.','book'],
   ['publishGuide','게시 가이드','파일을 정리하고 GitHub에 올리는 방법을 읽어요.','upload'],
   ['githubLink','GitHub 연동','계정 연결 방법과 연동 상태를 확인해요.','link']
  ],
  projects:[
   ['build492','독립 개발 실전','설계부터 구현, 오류 수정과 검증까지 직접 도전해요.','code'],
   ['workshop','프로젝트 작업실','파일을 편집하고 코드를 실행하거나 테스트해요.','folder'],
   ['capstone','종합 프로젝트','배운 내용을 모아 프로젝트를 완성해요.','flag'],
   ['portfolio','포트폴리오','완성한 작업과 개발 기록을 정리해요.','case']
  ],
  manage:[
   ['clinic493','보충 학습과 재평가','틀린 실전 과제의 핵심 개념을 다시 익히고 새 입력으로 확인해요.','target'],
   ['week','주간 계획','이번 주에 할 일과 달성한 목표를 확인해요.','calendar'],
   ['review','복습','오답과 완료한 레슨을 다시 풀어요.','repeat'],
   ['training','맞춤 추천','학습 기록에 맞춰 추천받은 문제를 연습해요.','target'],
   ['profile','학습 기록','과목별 진도와 누적 XP, 연속 학습일을 확인해요.','chart']
  ]
 };
 const paths={
  home:'M3 10 12 3l9 7v10h-6v-7H9v7H3z',
  book:'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14',
  code:'m7 7-5 5 5 5m10-10 5 5-5 5M14 4l-4 16',
  simChoose:'M5 5h14v14H5zM9 9h6v6H9zM9 2v3m6-3v3M9 19v3m6-3v3M2 9h3m-3 6h3m14-6h3m-3 6h3',
  tools:'M21 5a6 6 0 0 1-7 8L6 21a2 2 0 0 1-3-3l8-8a6 6 0 0 1 8-7l-4 4 2 2z',
  folder:'M2 6q0-2 2-2h6l2 3h8q2 0 2 2v9q0 2-2 2H4q-2 0-2-2zM2 10h20',
  chart:'M3 3v18h18M8 16v-5m5 5V5m5 11V8',
  search:'M18 10a8 8 0 1 1-16 0 8 8 0 1 1 16 0zm-2 6 6 6',
  upload:'M12 16V3m-6 6 6-6 6 6M3 15v6h18v-6',
  link:'M10 14l4-4m-6 1-3 3a4 4 0 0 0 6 6l3-3m2-4 3-3a4 4 0 0 0-6-6l-3 3',
  flag:'M5 22V4q4-2 8 0t8 0v10q-4 2-8 0t-8 0',
  case:'M2 7h20v13H2zM8 7V3h8v4M2 12q10 4 20 0m-10 0v3',
  calendar:'M3 5h18v16H3zM7 3v4m10-4v4M3 10h18m-13 5 3 3 5-5',
  repeat:'M4 10a8 8 0 1 1 1 7M4 4v6h6',
  target:'M21 12a9 9 0 1 1-9-9m5 9a5 5 0 1 1-5-5m0 5L21 3m-4 0v4h4',
  electronics:'M1 12h4l3-7 4 14 4-14 3 7h4'
 };
 const symbol=k=>'<svg aria-hidden="true" viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="'+paths[k]+'"/></svg>';
 const owner={recheck493:"manage",final492:"projects",learn:"catalog",electronics:'catalog',iot:'catalog',robot:'catalog',esp:'catalog',master:'catalog',tasks:'practice',debugMissions:'practice'};
 for(const [section,links] of Object.entries(groups))for(const [dest] of links)owner[dest]=section;
 function sidebar(){
  return menu.map(([dest,name])=>{
   const on=(owner[page]||page)===dest;
   const key=({catalog:'book',projects:'folder',manage:'chart',practice:'code'})[dest]||dest;
   return `<button aria-label="${name}" title="${name}" class="nav${on?' on':''}" ${on?'aria-current="page"':''} onclick="${dest==='settings'?'settings()':"menuNav('"+dest+"')"}">${dest==='settings'?'':symbol(key)}<span>${name}</span></button>`
  }).join('')
 }
 function card([id,title,desc,key]){
  return `<button class="route491" data-dest="${id}" onclick="menuNav('${id}')"><span class="glyph491">${symbol(key)}</span><span><strong>${title}</strong><small>${desc}</small></span><span aria-hidden="true">›</span></button>`
 }
 function hub(){
  return `<div class="hub491"><h1>${menu.find(([k])=>k===page)[1]}</h1><div class="routes491">${groups[page].map(card).join('')}</div></div>`
 }
 function course(k){
  const board={electronics:'electronics48',esp:'esp49',iot:'iot51',robot:'robot50'}[k],limit=k==='iot'?350:k==='esp'?560:k==='robot'?450:400,pi=k==='piWindow';
  const name=({start:'코딩 기초',electronics:'전자공학',iot:'IoT',robot:'로봇공학',esp:'ESP32',piWindow:'라즈베리파이'})[k]||names[k];
  const keys=pi?['pi','piCpp','piOS','piServer']:[k];
  const state=board?S[board]:S.courses[k];
  const done=board?state?.done.filter(i=>i<limit).length||0:keys.reduce((a,id)=>a+(S.courses[id]?.done.length||0)+(S.courses[id]?.advanced?.done.length||0),0);
  const total=board?limit:keys.reduce((a,id)=>a+COURSES[id].length+ADVANCED[id].lessons.length,0);
  const extra=keys.reduce((n,key)=>n+Build492.packs[key].length*4,0),earned=keys.reduce((n,key)=>n+Build492.progress(key),0);
  const pic=k==='electronics'?symbol(k):icon(pi?'pi':k,38);
  let hint=pi?'과정 선택':'시작하기';
  if(state&&!pi){
   if(board)hint='유닛 '+(state.unit+1);
   else{
    const adv=state.track==='advanced'&&!!state.advanced;
    const n=Path3.order(k,adv).indexOf((adv?state.advanced:state).unit);
    if(n>=0)hint=(adv?'심화':'기본')+' · 유닛 '+(n+1)
   }
  }
  return `<div class="wrap492"><button class="course491" data-dest="${k}" onclick="Navigation491.open('${k}')"><span class="title491">${pic}<strong>${safe(name)}</strong><span aria-hidden="true">›</span></span><span class="meta491"><span>${hint}</span><span>${done+earned} / ${total+extra}</span></span>${bar(done+earned,total+extra,'var(--pine)')}</button>${Dashboard492.star(k,name)}</div>`
 }
 function catalog(){
  const tracks=[['프로그래밍',['start','cpp','py','java','js','ts']],['전자공학·하드웨어',['electronics','arduino','esp','robot','iot','piWindow']],['개발·응용',['github']]];
  return `<div class="hub491"><h1>학습</h1>${Dashboard492.search()}${Build492.link()}${tracks.map(([title,ids])=>'<section><h2>'+title+'</h2><div class="courses491">'+ids.map(course).join('')+'</div></section>').join('')}</div>`
 }
 function open(k){
  if(k==='iot')return Iot51.openCourse();
  if(k==='robot')return Robot50.openCourse();
  if(['electronics','esp','piWindow','github'].includes(k))return menuNav(k);
  if(S.lang!==k){S.lang=k;save()}
  nav('learn')
 }
 const debug=()=>card(['debugMissions','디버깅 미션','오류를 찾아 고치는 연습을 해요.','search']);
 return {sidebar,hub,catalog,open,debug,course}
})();
