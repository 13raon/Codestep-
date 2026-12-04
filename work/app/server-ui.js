// Keep the original OS course and all its stored indices independent of this path.
(()=>{
 const [pi,files,wsgi,system,queue,project]=serverCore;
 const [net,http,cache,nginx,proxy,tls]=SERVER_WEB;
 const combine=items=>Object.fromEntries(['units','lessons','labs'].map(k=>[k,items.flatMap(item=>item[k])]));
 const basic=combine([pi,files,net,http,...SERVER_API,wsgi,nginx,proxy,cache,tls,system]);
 COURSES.piServer=basic.lessons;LABS.piServer=basic.labs;units.piServer=basic.units.join('|');
 ADVANCED.piServer=combine([queue,...SERVER_OPS,project])
})();
art.piServer='<g fill="#1c4158"><rect x="2" y="3" width="36" height="15" rx="5"/><rect x="2" y="22" width="36" height="15" rx="5"/></g><g fill="#65e9c6"><circle cx="10" cy="10.5" r="2.5"/><circle cx="10" cy="29.5" r="2.5"/></g><path stroke="#a9c8d9" stroke-linecap="round" stroke-width="2.5" d="M20 10.5h10M20 29.5h10"/>';
const serverLevels=['서버 준비','서버 준비','네트워크','HTTP','개발 환경','Flask','웹 화면','REST API','데이터베이스','테스트','WSGI','Nginx','프록시','캐시','HTTPS','서비스 운영'];
function serverCard(){
 const c=S.courses.piServer,practice=piDest==='tasks',v=practice?Judge35.solved('piServer'):(c?.done.length||0)+(c?.advanced?.done.length||0),n=practice?Judge35.total('piServer'):COURSES.piServer.length+ADVANCED.piServer.lessons.length;
 return `<button data-pi="piServer" class="os-card" onclick="piSelect('piServer')">${icon('piServer',51)}<div><strong>${practice?'서버 프로그래밍 실습':'서버 구축과 운영'}</strong><small>${practice?'Python으로 요청 처리, 데이터 저장, 운영 지표 계산':'HTTP · Flask · Nginx · 데이터베이스 · 배포와 복구'}</small>${bar(v,n)}</div><b>${v} / ${n}　›</b></button>`
}
function serverReading(l,expanded=false){
 if(!l.reading)return '';
 const {ctx,examples}=l.reading;
 return '<details class="server-reading" '+(expanded?'open':'')+'><summary>예제와 해설</summary><pre>'+safe(ctx)+'</pre>'+examples.map(([a,b,why])=>'<div><code>'+safe(a)+'</code><strong>'+safe(b)+'</strong><p>'+safe(why)+'</p></div>').join('')+'</details>'
}
function serverLibrary(){
 popup('서버 학습 목차','<p class="soft">기본 '+LABS.piServer.length+'개 유닛을 마치면 심화 '+ADVANCED.piServer.units.length+'개 유닛이 열려요. 원하는 유닛을 선택해 첫 레슨부터 시작하세요.</p><input type="search" class="catalog-query" aria-label="서버 레슨 검색" placeholder="예: SQLite, 로그, 배포, HTTPS" oninput="serverFind(this.value)"><div id="server-index" class="stack"></div>');
 serverFind('');$('.catalog-query').focus()
}
function serverFind(word){
 const q=word.trim().toLowerCase().replace(/\s/g,''),results=[];
 for(const adv of [false,true]){
  const course=adv?ADVANCED.piServer:{units:units.piServer.split('|'),lessons:COURSES.piServer};
  Path3.order('piServer',adv).forEach((u,idx)=>{const title=course.units[u];
   const group=course.lessons.slice(u*5,u*5+5);
   const match=group.filter(l=>[title,l.title,l.tip,l.reading.ctx,...l.reading.examples.flat()].join(' ').toLowerCase().replace(/\s/g,'').includes(q));
   if(!match.length)return;
   const locked=adv&&!unlocked(),progress=(adv?P().advanced:P())?.done||[];
   results.push(`<button class="listbtn" onclick="${locked?'lockedInfo()':'serverVisit('+adv+','+u+')'}"><div><small>${adv?'심화':'기본'} · 유닛 ${u+1}　${progress.filter(i=>Math.floor(i/5)===u).length} / 5</small>${safe(title)}<small>${safe(match.map(l=>l.title).join(' · '))}</small></div>${locked?icon('lock',19):'›'}</button>`)
  })
 }
 $('#server-index').innerHTML=results.join('')||'<p>일치하는 레슨이 없어요.</p>'
}
function serverVisit(adv,u){
 if(adv&&!unlocked())return lockedInfo();
 P().track=adv?'advanced':'basic';goUnit(u)
}
function serverTaskNote(p){
 return '<p class="sideNote">Python 표준 라이브러리로 함수를 완성하세요. 예제 데이터로 채점하며 별도의 서버나 보드가 필요 없어요.</p><details class="harness"><summary>자동으로 붙는 코드 보기</summary><pre>'+safe(p.prefix+'\n# 작성한 함수가 이곳에 들어갑니다.\n'+p.suffix)+'</pre></details>'
}
