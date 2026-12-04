const $=s=>document.querySelector(s),root=$('#root'),modal=$('#modal'),KEY='codestep-v1';
const safe=x=>String(x??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const names={cpp:'C++',js:'JavaScript',py:'Python',ts:'TypeScript',arduino:'아두이노',pi:'라즈베리파이 · Python',piCpp:'라즈베리파이 · C++',piOS:'OS · 서버 · 프로젝트',piServer:'서버 구축과 운영',github:'GitHub'};
const levels=['입문','초급','초급 심화','중급','중급 심화','고급','실무 심화','전문가'];
const units={cpp:'기초 문법|조건과 반복|배열과 컨테이너|함수와 구조체|클래스와 자원 관리|제네릭과 표준 라이브러리|성능과 동시성|현대 C++ 설계|포인터',ts:'타입 기초|조건과 반복|배열과 객체|함수와 활용|타입 좁히기와 제네릭|타입 변환과 추론|비동기와 검증|고급 타입 설계',py:'첫 코드와 변수|조건과 반복|데이터 모음|함수와 활용|객체와 함수 설계|실행 원리와 오류 처리|비동기와 성능|실전 설계와 검증'};units.js=units.py;units.arduino='첫 스케치와 LED|버튼과 디지털 입력|센서와 PWM|시리얼 통신과 시간';
const initial=()=>({lang:'start',days:{},xp:0,goal:30,sound:true,courses:{}});
let S=initial(),page='home',session=null,toastTimer,editor=null;
try{S=JSON.parse(localStorage.getItem(KEY))||S}catch{}
let piWindow=false,piKey=null,piDest="learn";
const lang=()=>piWindow&&piKey?piKey:S.lang,label=()=>names[lang()];
const blankCourse=()=>({unit:0,done:[],errors:[],labs:[],solved:[],drafts:{},pending:null,asked:false});
const P=()=>Path3.progress(lang());
const unlocked=(k=lang())=>!!S.courses[k]&&(Path3.progress(k).priorAccess||(Path3.complete(k)&&Check32.cleared(k,0)&&Check32.cleared(k,1)));
const advanced=()=>P().track==='advanced'&&unlocked();
const C=()=>advanced()?(P().advanced??={...blankCourse(),unit:Path3.first(lang(),true)}):P();
const lessons=()=>advanced()?ADVANCED[lang()].lessons:COURSES[lang()];
const labs=()=>advanced()?ADVANCED[lang()].labs:LABS[lang()];
const unit=(u=C().unit)=>advanced()?ADVANCED[lang()].units[u]:units[lang()].split('|')[u];
function lockedInfo(){
 if(Path3.complete(lang()))return Check32.prompt(Check32.cleared(lang(),0)?1:0);
 const left=COURSES[lang()].filter((_,i)=>!P().done.includes(i)).length;
 const labsLeft=LABS[lang()].filter((_,i)=>!P().labs.includes(i)).length;
 const next=Path3.order(lang(),false).find(u=>!P().labs.includes(u)||[0,1,2,3,4].some(j=>!P().done.includes(5*u+j)));
 popup('심화 학습 잠금', '<p>'+label()+' 기본 레슨, 유닛 과제와 단계 평가를 모두 마치면 열려요.</p><div class="sideNote" style="margin-top:16px">남은 레슨 '+left+'개　·　남은 과제 '+labsLeft+'개</div>'+btn('유닛 '+unitNumber(next)+' 이어가기','goUnit('+next+')','full'))
}
function setTrack(track){if(track==='advanced'&&!unlocked())return lockedInfo();P().track=track;C();save();nav(page==='review'?'review':'learn')}
function trackTabs(){
 return '<div class="track-tabs" aria-label="학습 과정">'+[['basic','기본 학습'],['advanced','심화 학습']].map(([id,name],i)=>{
  const active=advanced()===Boolean(i);
  return '<button aria-pressed="'+active+'" onclick="setTrack(\''+id+'\')">'+icon(i?(unlocked()?'trophy':'lock'):'book',24)+name+'</button>'
 }).join('')+'</div>'
}
// Persisted IDs are stable across versions. Unit 8 is displayed fifth in C++.
const unitOrder=()=>Path3.order(lang(),advanced());
const unitNumber=u=>unitOrder().indexOf(u)+1;
const unitLevel=u=>Path3.stage(u);
const nextUnit=u=>unitOrder()[unitNumber(u)];
const native=window.webkit?.messageHandlers?.codestep;
function sendNative(action,fields={}){native.postMessage(JSON.stringify({action,...fields}))}
function save(){try{if(native)sendNative('save',{state:S});else localStorage.setItem(KEY,JSON.stringify(S))}catch{toast('저장 공간을 확인해 주세요. 현재 변경 사항을 저장하지 못했어요.')}}
function toast(t){const el=$('#toast');el.textContent=t;el.style.display='block';clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.style.display='none',3000)}
function date(n=0){let d=new Date();d.setDate(d.getDate()+n);return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-')}
function streak(){let n=S.days[date()]?0:1,k=0;while(S.days[date(-n++)])k++;return k}
function earn(xp,perfect=false){S.xp+=xp;const d=S.days[date()]??={xp:0,n:0,perfect:0};d.n++;d.xp+=xp;if(perfect)d.perfect++;save()}
function tone(win=true){if(!S.sound)return;try{let a=new AudioContext();[win?523:260,win?784:196].forEach((f,i)=>{let o=a.createOscillator(),g=a.createGain();o.frequency.value=f;o.connect(g);g.connect(a.destination);let t=a.currentTime+i*.09;g.gain.setValueAtTime(.065,t);g.gain.exponentialRampToValueAtTime(.001,t+.2);o.start(t);o.stop(t+.21)});setTimeout(()=>a.close(),600)}catch{}}
const btn=(text,act,style='')=>'<button class="btn '+style+'" onclick="'+act+'">'+text+'</button>';
const bar=(v,m,color='#58cc02')=>'<div class="meter"><i style="width:'+Math.min(100,100*v/m)+'%;background:'+color+'"></i></div>';
function popup(title,html){modal.innerHTML='<div class="spread"><h2>'+title+'</h2><button class="x" aria-label="닫기" onclick="modal.close()">×</button></div><div class="dialogbody">'+html+'</div>';if(!modal.open)modal.showModal();modal.scrollTop=0}
modal.addEventListener('click',e=>{if(e.target===modal){const r=modal.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)modal.close()}});
function nav(p){if((page==='esp'&&EspEditor51.busy()||page==='recheck493'&&Clinic493.busy()||page==='build492'&&Build492.busy()||page==='final492'&&Final492.busy()))return toast('실행이 끝날 때까지 기다려 주세요.');if(page==='workshop'&&Checks45.busy())return toast('테스트가 끝날 때까지 기다려 주세요.');if(page==='debugMissions'&&!Missions44.leave())return;if(page==='capstone'&&!Cap40.leave())return;if(page==='sim'||page==='piSim')disposeScope38();if(page==='workshop')Workshop37.leave();if(page==='sim')stopSim();
 if(page==='iot')IotLab51.stop();if(page==='robot')Track50.stop();if(page==='piSim')Pi.stop();modal.close();page=p;session=null;editor=null;render();scrollTo(0,0)}
function choose(l){if(l===lang())return;S.lang=l;save();nav(page)}
function right(){
 const d=S.days[date()]||{xp:0,n:0,perfect:0};
 let days=Array.from({length:7},(_,i)=>{const offset=i-((new Date().getDay()+6)%7),done=S.days[date(offset)];return '<div class="day '+(offset===0?'today ':'')+(done?'done':'')+'">'+'월화수목금토일'[i]+'<i>'+(done?icon('check',19):'')+'</i></div>'}).join('');
 const mission=(sym,t,v,max,color)=>'<div class="mission">'+icon(sym,36)+'<div><div class="spread"><b>'+t+'</b><small>'+Math.min(v,max)+' / '+max+'</small></div>'+bar(v,max,color)+'</div></div>';
 return '<section class="right"><div class="strip">'+[['fire',streak()+'일','#ff890a'],['xp',S.xp+' XP','#eead00'],['trophy',(Object.values(S.courses).reduce((a,c)=>a+c.done.length+(c.advanced?.done.length||0),0)+(S.electronics48?.done.filter(n=>n<408).length||0)+(S.esp49?.done.filter(n=>n<568).length||0)+(S.robot50?.done.filter(n=>n<458).length||0)+(S.iot51?.done.filter(n=>n<358).length||0)+Build492.progress())+'개','#d49700']].map(([i,v,c],k)=>'<button title="'+['연속 학습','누적 XP','완료한 레슨'][k]+'" class="stat" style="color:'+c+'" onclick="nav(\'profile\')">'+icon(i,29)+v+'</button>').join('')+'</div><div class="card"><div class="spread"><h2>오늘의 퀘스트</h2><button class="link" onclick="settings()">목표 설정</button></div>'+mission('xp',S.goal+' XP 획득하기',d.xp,S.goal,'#ffbf00')+mission('target','학습 2회 완료하기',d.n,2,'#58cc02')+mission('trophy','만점 1회 받기',d.perfect,1,'#1cb0f6')+'</div><div class="card"><div class="spread"><h2>연속 학습</h2><b style="color:#ff890a">'+icon('fire',25)+' '+streak()+'일</b></div><div class="days">'+days+'</div><p>'+(d.n?'오늘도 출석 완료! 내일 또 만나요.':'오늘 첫 학습을 완료하고 출석해요!')+'</p></div>'+Week46.link()+assessmentCard()+'</section>'
}
function assessmentCard(){return '<div class="card"><div class="row">'+icon(lang(),34)+'<h3>'+label()+(advanced()?' 심화':'')+' 레벨 테스트</h3></div><p>'+(C().report?'최근 결과 · '+unitLevel(C().report.u)+' 단계 추천':'실력에 맞는 시작 유닛을 찾아보세요.')+'</p>'+btn(C().report?'분석 결과 보기':C().pending?.type==='test'?'테스트 이어하기':'레벨 테스트 시작','placement()','outline full')+'</div>'}
function render(){
 if(page==='sim'){renderSimulator();return}
 if(page==='osLab'){osLab();return}
 if(page==='piSim'){Pi.render();return}
 const picker=['clinic493','recheck493','home','final492','build492','catalog','tools','projects','manage','iot','robot','esp','electronics','publishGuide','gitGuide','gitSearch','pullLab','week','debugMissions','training','portfolio','capstone','workshop','feedback','practice','simChoose','piPicker'].includes(page);
 const menu=piWindow?(piKey==='github'?gitMenu():piMenu()):null;
 root.innerHTML='<aside'+(piWindow?'':' class="primary491"')+'><button class="brand" onclick="homePage()"><img src="logo.svg" alt=""><span>codestep</span></button>'+(menu?menu.map(([p,i,t])=>'<button aria-label="'+t+'" title="'+t+'" class="nav '+((page===p||page==='tasks'&&p==='practice')?'on':'')+'" onclick="'+(p==='settings'?'settings()':"menuNav('"+p+"')")+'">'+icon(i,33)+'<span>'+t+'</span></button>').join(''):Navigation491.sidebar())+'</aside><main class="'+(picker?'practice-home':'')+'"><section class="middle">'+({clinic493:Clinic493.hub,recheck493:Clinic493.view,home:Dashboard492.view,final492:Final492.view,build492:Build492.view,catalog:Navigation491.catalog,tools:Navigation491.hub,projects:Navigation491.hub,manage:Navigation491.hub,iot:Iot51.view,robot:Robot50.view,esp:Esp49.view,electronics:Electronics48.view,publishGuide:Publish473.view,gitGuide:Guide472.view,gitSearch:Search471.view,pullLab:Review47.view,week:Week46.view,debugMissions:Missions44.view,training:Training43.view,portfolio:Portfolio42.view,capstone:Cap40.view,workshop:Workshop37.view,master:Master.hub,feedback:Coach.view,learn:mapPage,tasks:taskListPage,review:reviewPage,profile:profilePage,practice:practicePage,simChoose:simPicker,piPicker:piPicker}[page])()+'</section>'+(picker?'':right())+'</main>'+(picker||piWindow?'':'<footer class="langs">'+Object.entries(names).filter(([id])=>!isPi(id)&&id!=='github').sort(([a],[b])=>(b==='start')-(a==='start')).map(([id,name])=>'<button class="'+(lang()===id?'on':'')+'" onclick="choose(\''+id+'\')">' +icon(id,33)+(id==='start'?'코딩 기초':name)+'</button>').join('')+'</footer>');
 if(page==='iot')Iot51.mount();
 if(page==='robot')Robot50.mount();
 if(page==='esp')Esp49.mount();
 if(page==='electronics')Electronics48.mount();
 if(page==='publishGuide')Publish473.mount();
 if(page==='gitGuide')Guide472.mount();
 if(page==='gitSearch')Search471.mount();
 if(page==='workshop')Workshop37.mount();
 if(page==='debugMissions')Missions44.mount();
 if(page==='capstone')Cap40.mount();
 if(page==='portfolio')Portfolio42.mount();
 if(page==='feedback')Coach.mount();
}
function current(){let start=C().unit*5;for(let i=start;i<start+5;i++)if(!C().done.includes(i))return i;return start+5}
function mapPage(){
 const c=C(),u=c.unit,now=current(),start=5*u,next=nextUnit(u);
 let s=trackTabs()+Path3.toolbar()+'<div class="banner spread '+(advanced()?'advanced-banner':'')+'"><button onclick="curriculum()"><small>유닛 '+unitNumber(u)+' · '+unitLevel(u)+((['pi','piCpp'].includes(lang()))?' · '+(lang()==='pi'?'Python':'C++'):'')+'　⌄</small><h1>'+(isPi(lang())||lang()==='start'?'':label()+' ')+safe(unit().replace(/^파이썬 /,''))+'</h1></button><button class="guide row" onclick="guide()">'+icon('guide',23)+'<span>가이드북</span></button></div>';
 if(!piWindow)s+=Build492.link(lang());
 if(lang()==='github')s+=Review47.link();
 if(lang()==='arduino')s+=Electronics48.link();
 if(lang()==='piServer')s+='<div class="os-shortcuts server-tools">'+btn('서버 학습 목차','serverLibrary()','outline')+btn('실전 노트','serverNotes()','outline')+btn('코딩 실습',"nav('tasks')",'outline')+'</div>';
 else if(['piCpp','pi'].includes(lang()))s+=btn('라즈베리파이 시뮬레이터 열기',"nav('piSim')",'outline full');
 if(inBoard())s+='<button class="catalog-open spread" onclick="moduleCatalog()"><span class="row">'+icon('arduino',30)+'모듈별 레슨 찾기</span><span>검색　›</span></button>';
 s+=Skills32.strip()+Master.strip()+Studio31.tools()+Road31.card();
 if(c.pending)s+=btn((c.pending.adaptive39?'맞춤 복습':c.pending.type==='test'?'레벨 테스트':'학습')+' 이어하기　›','resume()','outline full');
 s+='<div class="map"><img class="dragon" src="dragon.svg" alt="노트북을 사용하는 코딩 공룡"><i class="tuft" style="left:17%;top:137px"></i><i class="tuft" style="right:13%;top:410px"></i><i class="tuft" style="left:19%;top:513px"></i>';
 for(let j=0;j<6;j++){let i=start+j,lab=j===5,done=lab?c.labs.includes(u):c.done.includes(i),active=!done&&i===now,cl=done?'passed':active?'active':'locked',title=lab?'유닛 코딩 과제':lessons()[i].title;
 s+='<div class="step" style="left:'+([0,-14,-22,-14,0,14][j])+'%"><button aria-label="'+safe(title)+'" title="'+safe(title)+'" class="node '+cl+(lab?' chest':'')+'" onclick="openStep('+j+')">'+(active?'<span class="bubble">'+(lab?'코딩 과제':j===0?'시작하기':'계속하기')+'</span>':'')+icon(lab?'chest':done?'check':active||j===1?'star':j===4?'trophy':'lock',lab?78:38)+'</button></div>'}
 return s+'</div><div class="section-line">'+(next===undefined?'마지막 유닛':'다음 유닛')+'</div>'+btn(next===undefined?(advanced()?'실전 프로젝트와 종합 시험':unlocked()?'심화 학습 시작하기':'심화 학습 잠금 확인'):unit(next)+'　›',next===undefined?(advanced()?"nav('master')":"setTrack('advanced')"):'goUnit('+next+')','outline full')+Path3.practiceLink()+'<div class="mobiletest">'+assessmentCard()+'</div>'
}
function goUnit(u){if(Check32.guard(u))return;C().unit=u;save();nav('learn')}
function curriculum(){return Path3.index()}
function guide(){popup('유닛 '+unitNumber(C().unit)+' · '+unit(),'<div class="stack">'+(lang()==='cpp'&&!advanced()&&C().unit===8?memoryPanel():inBoard()&&[0,2,6].includes(C().unit)?boardGuide():inBoard()&&C().unit===4?btn('브레드보드 열기',"nav('sim')",'outline'):'')+Master.field()+lessons().slice(C().unit*5,C().unit*5+5).map((l,i)=>'<div><h3>'+(i+1)+'. '+safe(l.title)+'</h3><p class="soft">'+safe(l.tip)+'</p>'+serverReading(l)+Master.worked(l)+demoBtn(C().unit*5+i)+'</div>').join('')+btn('전체 학습 경로','curriculum()','outline')+'</div>')}
function openStep(j){if(Check32.guard(C().unit))return;const c=C(),i=c.unit*5+j,lab=j===5;if(i>current()&&!(lab?c.labs.includes(c.unit):c.done.includes(i))){popup('아직 잠겨 있어요','<p>먼저 ‘'+safe(lessons()[current()].title)+'’ 레슨을 완료하세요.</p>'+btn('다음 레슨 보기','openStep('+(current()-5*c.unit)+')','full'));return}
 if(!advanced()&&!c.asked&&!c.pending&&!c.done.length&&c.unit===unitOrder()[0]){popup(label()+' 시작하기','<p>처음이라면 첫 레슨부터, 배운 적이 있다면 레벨 테스트부터 시작해 보세요.</p>'+btn('내 수준 알아보기','startTest()','full')+btn('입문부터 시작','intro('+j+')','outline full'));return}
 intro(j)
}
function intro(j){
 const c=C();
 if(j!==5)return Lesson33.open(c.unit*5+j);
 c.asked=true;save();
 popup('유닛 코딩 과제','<p>유닛의 핵심을 기억해 빈칸을 채워 보세요.</p>'+Master.field()+btn('직접 작성하고 확인하기','Road31.lab()','outline full')+btn(c.labs.includes(c.unit)?'다시 풀기　+5 XP':'도전하기　+20 XP',"begin('lab',"+c.unit+")",'full')+Path3.practiceLink())
}
function settings(){if((page==='esp'&&EspEditor51.busy()||page==='recheck493'&&Clinic493.busy()||page==='build492'&&Build492.busy()||page==='final492'&&Final492.busy()))return toast('코드를 실행 중이에요.');if(page==='workshop'&&Checks45.busy())return toast('테스트가 끝날 때까지 기다려 주세요.');popup('설정','<small>CodeStep 5.1.0</small><h3>하루 XP 목표</h3><div class="row" style="margin:15px 0">'+[15,30,50,100].map(x=>btn(x,'setGoal('+x+')',S.goal===x?'':'outline')).join('')+'</div><label class="checkrow">효과음<input type="checkbox" '+(S.sound?'checked':'')+' onchange="S.sound=this.checked;save();tone()"></label><p class="soft">진도, XP, 레벨 테스트 결과와 실습 코드는 이 PC의 현재 사용자 계정에 자동 저장돼요.</p>'+(piWindow?'<p>백업과 복원은 메인 창의 설정에서 사용할 수 있어요.</p>':btn('백업 및 복원','Backup39.hub()','outline full'))+btn('완료','modal.close()','full'))}
function setGoal(x){S.goal=x;save();if(page!=='debugMissions')render();settings()}
function reviewPage(){let c=C();return trackTabs()+Adaptive39.card()+Training43.link()+Studio31.reviewCard()+'<div class="stack"><h1>복습</h1><div class="card"><h2>오답 노트 · '+c.errors.length+'문제</h2><p>'+(c.errors.length?'다시 맞힌 문제는 오답 노트에서 사라져요.':'틀린 문제가 생기면 여기에 모아 드릴게요.')+'</p>'+(c.errors.length?btn('오답 복습하기',"begin('review',0)",'full'):'')+'</div><h2>완료한 레슨</h2>'+(c.done.length?c.done.slice().reverse().map(i=>'<button class="listbtn" onclick="Lesson33.open('+i+',true)">'+icon('star',27)+'<div><small>'+('유닛 '+unitNumber(Math.floor(i/5))+' · '+unit(Math.floor(i/5)))+'</small>'+safe(lessons()[i].title)+'</div>+5 XP</button>').join(''):btn('첫 레슨 시작하기',"nav('learn')",'outline'))+'</div>'}
function profilePage(){
 const cards=Object.entries(names).filter(([k])=>piWindow?(piKey==='github'?k==='github':isPi(k)):!isPi(k)).map(([k,name])=>{
  const b=S.courses[k],a=b?.advanced;
  const counter=(t,v,m,color)=>'<div class="spread progress-label"><b>'+t+'</b><small>'+v+' / '+m+'</small></div>'+bar(v,m,color);
  return '<div class="card"><h3>'+icon(k)+' '+name+'</h3>'+counter('기본 학습',b?.done.length||0,COURSES[k].length,'#58cc02')+counter(unlocked(k)?'심화 학습':'심화 학습 · 잠김',a?.done.length||0,ADVANCED[k].lessons.length,'#9866ef')+'<p>코딩 과제 '+((b?.labs.length||0)+(a?.labs.length||0))+' / '+(LABS[k].length+ADVANCED[k].labs.length)+'　·　실습 '+Judge35.solved(k)+' / '+Judge35.total(k)+'</p><p>'+Master.badge(k)+'</p>'+Cap40.badge(k)+(b?.previousMaster?.best?'<p>이전 버전 시험 최고 '+b.previousMaster.best+'%</p>':'')+'</div>'
 }).join('');
 return '<div class="stack"><h1>학습 기록</h1>'+Skills32.strip()+'<div class="card"><div class="spread"><b>'+icon('fire')+' '+streak()+'일 연속</b><b>'+icon('xp')+' '+S.xp+' XP</b></div><p>총 '+Object.keys(S.days).length+'일 학습 · 오늘 '+(S.days[date()]?.xp||0)+' XP</p></div>'+(piWindow?'':Build492.summary()+Electronics48.profile()+Esp49.profile()+Robot50.profile()+Iot51.profile())+cards+assessmentCard()+'</div>'
}
function placement(){
 if(C().pending?.type==='test')return resume();
 if(C().report)return report();
 popup(label()+(advanced()?' 심화':'')+' 레벨 테스트','<p>학습 순서에 따라 최대 12개 유닛을 골라 두 문제씩 풀어요. 두 유닛 연속 정답이 없으면 일찍 마쳐요.</p><p class="soft">최대 '+(Path3.sample().length*2)+'문항 · 점수와 추천 유닛은 언어별로 저장돼요. 기존 진도와 XP는 그대로 유지돼요.</p>'+btn('테스트 시작','startTest()','full'))
}
function startTest(){begin('test',0)}
function begin(type,id,replace=false){
 if((type==='lesson'||type==='lab')&&Check32.guard(type==='lesson'?Math.floor(id/5):id))return;
 const c=C();if(c.pending&&!replace){if(c.pending.type===type&&c.pending.id===id)return resume();return popup('진행 중인 학습이 있어요','<p>새로 시작하면 진행 중인 문제의 응답은 지워져요. 완료한 기록은 그대로 유지돼요.</p>'+btn('이어하기','resume()','full')+btn('새로 시작',"begin('"+type+"',"+id+",true)",'outline full'))}
 let keys=[];
 if(type==='test'){for(const u of Path3.sample())for(let j=0;j<2;j++){let i=5*u+(j?3:0)+Math.floor(Math.random()*2);keys.push([i,Math.floor(Math.random()*lessons()[i].questions.length)])}}
 else if(type==='review')keys=c.errors.slice(0,10);
 else if(type==='lesson')keys=lessons()[id].questions.map((q,i)=>[id,i]);
 else keys=[[id,0]];
 c.asked=true;c.pending={type,id,keys,at:0,marks:[],selected:null,checked:false};resume()
}
function resume(){modal.close();session=C().pending;save();quiz()}
function question(){let s=session;if(s.type==='lab'){let [prompt,code,answer,why]=labs()[s.id];return {prompt,code,answer,why}}const [i,k]=s.keys[s.at];return lessons()[i].questions[k]}
function quiz(){
 const s=session,q=question(),lab=s.type==='lab',written=lab||(q.typed&&s.type!=='test'),test=s.type==='test',checked=s.checked,good=s.marks[s.at],i=s.keys[s.at][0];
 const title=test?'레벨 테스트 · '+unitLevel(Math.floor(i/5)):lab?'유닛 코딩 과제':(s.adaptive39?'맞춤 복습 · '+s.reasons39[s.at]+' · ':s.type==='review'?'오답 복습 · ':s.type==='boost'?'보충 학습 · ':'')+lessons()[i].title;
 let result=checked?'<div class="feedback"><h2>'+(good?'정답이에요!':'다시 기억해 봐요')+'</h2>'+(good?'':'<b>정답　'+safe(lab?(q.answer==='|'?'|':q.answer.replaceAll('|',' 또는 ')):q.choices[q.answer])+'</b><br>')+safe(q.why)+'</div>':'<div>'+(test?'<small>결과는 마지막에 확인해요.</small>':lab?'<small>빈칸에 들어갈 코드만 입력해요.</small>':'<button class="link" onclick="hint()">힌트 보기</button> <button class="link" onclick="Lesson33.peek()">개념 다시 보기</button>')+'</div>';
 root.innerHTML='<div class="play"><div class="row"><button aria-label="저장하고 나가기" class="x" onclick="leave()">×</button>'+bar(s.at+(checked?1:0),s.keys.length)+'<b>'+(s.at+1)+' / '+s.keys.length+'</b></div><section class="quiz"><small>'+label()+'　·　'+safe(title)+'</small>'+(!test&&q.kind?'<b class="type35">'+safe(q.kind)+'</b>':'')+'<h1>'+safe(q.prompt)+'</h1>'+(q.code?'<pre>'+safe(q.code)+'</pre>':'')+(checked&&s.type==='lesson'&&s.at===0?Path3.recall(i):'')+(written?'<input autocomplete="off" spellcheck="false" aria-label="코드 입력" placeholder="답을 입력하세요" class="codeinput" '+(checked?'disabled':'')+' oninput="selectAnswer(this.value)" value="'+safe(s.selected)+'">':'<div class="answers">'+q.choices.map((v,k)=>'<button class="choice '+(checked?k===q.answer?'good':s.selected===k?'bad':'':s.selected===k?'on':'')+'" '+(checked?'disabled':'')+' onclick="selectAnswer('+k+')"><span>'+(k+1)+'</span>'+safe(v)+'</button>').join('')+'</div>')+'</section></div><div class="foot '+(checked?(good?'ok':'no'):'')+'"><div class="spread">'+result+'<button id="submit" class="btn" onclick="submitAnswer()" '+(s.selected===null||s.selected===''?'disabled':'')+'>'+(checked||test?(s.at===s.keys.length-1?'결과 보기':'계속하기'):'확인')+'</button></div></div>';scrollTo(0,0);if(written&&!checked)$('.codeinput').focus()
}
function hint(){Round35.hint()}
function leave(){save();nav(session?.adaptive39?'review':'learn')}
function selectAnswer(v){if(session.checked)return;session.selected=v;save();document.querySelectorAll('.choice').forEach((el,i)=>el.classList.toggle('on',i===v));$('#submit').disabled=String(v).trim()===''}
function submitAnswer(){
 let s=session;if(!s||s.selected===null||String(s.selected).trim()==='')return;
 if(!s.checked){
 const q=question(),ok=s.type==='lab'?(q.answer===s.selected.trim()||q.answer.split('|').includes(s.selected.trim())):q.typed&&s.type!=='test'?String(s.selected).trim()===q.choices[q.answer].trim():s.selected===q.answer;
 Skills32.answer(s,ok);s.marks.push(ok);s.checked=true;save();
 if(s.type!=='test'){tone(ok);quiz();return}
 }
 s.at++;s.checked=false;s.selected=null;
 if(s.at===s.keys.length||(s.type==='test'&&s.at>=4&&s.at%2===0&&s.marks.slice(-4).every(x=>!x)))return finish();
 save();quiz()
}
function finish(){
 let s=session,c=C(),score=s.marks.filter(Boolean).length,n=s.marks.length;c.pending=null;session=null;
 if(s.type==='test'){
 let results=[];for(let k=0;k<n;k+=2)results.push(Number(s.marks[k])+Number(s.marks[k+1]));
 const order=s.keys.filter((_,i)=>i%2===0).map(([id])=>Math.floor(id/5));
 const idx=results.findIndex((x,i)=>x===0||(x===1&&results[i+1]!==2));
 const u=order[idx<0?order.length-1:idx];
 Week46.credit('lesson','레벨 테스트');c.report={order,results,u,score,n,date:date(),weak:s.keys.slice(0,n).filter((_,i)=>!s.marks[i]).map(([i])=>lessons()[i].title)};save();nav('learn');report();return
 }
 if(['lesson','review','boost'].includes(s.type))s.keys.forEach(([i,k],j)=>{c.errors=c.errors.filter(([a,b])=>i!==a||k!==b);if(!s.marks[j])c.errors.push([i,k])});
 if(s.type==='boost'&&score>0)Week46.credit('review',s.adaptive39?'맞춤 복습':'보충 학습');
 if(s.adaptive39)return Adaptive39.finish(s,score);
 if(s.type==='boost'){
  const ok=score===n;if(score)earn(score*2,ok);else save();
  nav('learn');popup('보충 학습 결과','<p>'+score+' / '+n+' 정답 · +'+score*2+' XP</p><p>틀린 문제는 오답 노트에 기록했어요. 보충 학습은 정규 레슨 완료에 포함되지 않아요.</p>'+btn('숙련도 확인','Skills32.open()','full')+btn('유닛 다시 보기','goUnit('+s.id+')','outline full'));return
 }
 const wasLocked=!unlocked();
 const pass=score>=Math.ceil(n*.75),arr=s.type==='lab'?c.labs:c.done;
 if(s.type==='lesson'&&pass)Studio31.schedule(c,s.id,s.marks.every(Boolean));
 let xp=0;if(pass){Week46.credit(s.type==='review'?'review':'lesson',s.type==='lesson'?lessons()[s.id].title:s.type==='lab'?unit(s.id)+' · 유닛 과제':'오답 복습');xp=s.type==='review'||arr.includes(s.id)?5:s.type==='lab'?20:15;if(s.type!=='review'&&!arr.includes(s.id))arr.push(s.id);earn(xp,score===n)}
 save();tone(pass);
 const opened=wasLocked&&unlocked();
 const ready=pass&&s.type!=='review'&&advanced()&&Master.passed()===false&&ADVANCED[lang()].lessons.length===c.done.length&&c.labs.length===labs().length;
 const gate=pass&&s.type!=='review'?Check32.needed():null;
 const action=gate!==null?'Check32.open('+gate+')':ready?"nav('master')":opened?"setTrack('advanced')":pass?(s.type==='lab'&&nextUnit(s.id)!==undefined?'goUnit('+nextUnit(s.id)+')':s.type==='review'?"nav('review')":"nav('learn')"):s.type==='lesson'?'Lesson33.open('+s.id+')':"begin('"+s.type+"',"+s.id+")";
 root.innerHTML='<div class="finish center"><img src="dragon.svg" alt=""><h1>'+(opened?'심화 학습이 열렸어요!':pass?'학습 완료!':'조금만 더 연습해요!')+'</h1><p class="soft">'+(pass?'오늘의 학습 기록이 저장되었어요.':'정답률 75% 이상이면 완료돼요. 틀린 부분을 확인하고 다시 도전하세요.')+'</p><div class="row"><div class="card"><small>획득 XP</small><b>'+icon('xp')+' +'+xp+'</b></div><div class="card"><small>맞힌 문제</small><b>'+score+' / '+n+'</b></div><div class="card"><small>연속 학습</small><b>'+icon('fire')+' '+streak()+'일</b></div></div>'+(pass&&s.type==='lab'?btn(Road31.stage()>=0?'포인터 단계 실습하기':'직접 작성하고 검증하기','Road31.lab()','full'):s.type==='lesson'&&(!pass||lessons()[s.id].step3===2)?btn('오류 수정 훈련','Road31.fix()','outline full'):'')+btn(gate!==null?Check32.name(gate)+' 평가 시작':ready?'실전 프로젝트와 종합 시험':opened?'심화 학습 시작':pass?'계속하기':'다시 도전하기',action,'full')+(pass?'':btn('학습 홈',"nav('learn')",'outline full'))+Week46.back()+'</div>';scrollTo(0,0)
}
function report(){const r=C().report,order=r.order||[0,1,2,3,4,5,6,7];popup(label()+' 진단 결과','<div class="testresult"><small>'+r.date+'　·　'+r.n+'문제 중 '+r.score+'문제 정답</small><h2 style="color:#55b905">'+unitLevel(r.u)+' 단계 추천</h2><p class="soft">유닛별 정답 수로 시작 단계를 추정했어요. 한 문제만 놓치고 다음 유닛에서 만점을 받으면 다음 단계로 넘어가요.</p>'+r.results.map((x,i)=>'<div class="spread reportline"><div>'+safe(unit(order[i]))+'</div><b style="color:'+(x===2?'#55b905':'#e28c00')+'">'+(x===2?'강점':x===1?'보완':'기초 복습')+'　'+x+' / 2</b></div>').join('')+(r.n<order.length*2?'<p class="soft">나머지 '+(order.length-r.n/2)+'개 유닛은 평가하지 않았어요.</p>':'')+(r.weak.length?'<p class="soft">복습할 개념 · '+safe(r.weak.join(', '))+'</p>':'<p class="soft">모든 문항을 맞혔어요. 마지막 유닛과 실습에 도전해 보세요.</p>')+btn('추천 유닛 '+unitNumber(r.u)+'부터 시작','goUnit('+r.u+')','full')+btn('다시 테스트하기','startTest()','outline full')+'</div>')}
document.addEventListener('keydown',e=>{if(modal.open||!session||e.isComposing||e.repeat)return;if(e.key==='Escape')return leave();if(e.key==='Enter'){e.preventDefault();submitAnswer()}else if(!$('.codeinput')&&session.type!=='lab'&&/^[1-4]$/.test(e.key))selectAnswer(+e.key-1)});

let todayKey=date();
setInterval(()=>{if(todayKey!==date()&&!session&&editor===null&&!modal.open&&document.querySelector('aside')){todayKey=date();render()}},30000);
