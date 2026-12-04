// Standalone specialization. Keep numeric IDs stable independently of language course indices.
function boardCourse48({content,field,rootId,heading,intro,groups,lab,labName,extras,extraIntro,groupSize=16}){
 const route=field==='iot51'?'iot':field==='robot50'?'robot':field==='esp49'?'esp':'electronics';
 const {unitCount,basicUnits,basicCount,lessonCount,projectStart,diagnostic,reviewId,finalId,rows,steps,unitOf,lessonTitle,projects,task,keys}=content;

 const tabs=[['Basic','기본 학습'],['Advanced','심화 학습'],['Lab',labName],['Modules',extras],['Projects','설계 프로젝트'],['Review','오답 복습']];
 const e=()=>S[field]??={...(route==='esp'?{revision:51}:{}),done:[],misses:[],drafts:{},unit:0,level:0,final:0};
 const count=(lo,hi)=>(S[field]?.done||[]).filter(i=>i>=lo&&i<hi).length;
 const unlocked=()=>count(0,basicCount)===basicCount;
 const allowed=id=>id===finalId?count(0,lessonCount)===lessonCount&&count(projectStart,diagnostic)===5:!(id>=basicCount&&id<lessonCount||id===projectStart+3||id===projectStart+4)||unlocked();
 const b=(text,action,cls='',id='')=>`<button class="eb48 ${cls}" ${id?'id="'+id+'"':''} data-e48="${action}">${text}</button>`;
 const pct=(n,m)=>`<div class="progress48">${n} / ${m}${bar(n,m,'var(--pine)')}</div>`;
 const profile=()=>`<div class="card"><h3>${heading}</h3><p>기본 ${count(0,basicCount)} / ${basicCount}　·　심화 ${count(basicCount,lessonCount)} / ${lessonCount-basicCount}</p>${bar(count(0,lessonCount),lessonCount,'var(--pine)')}<p>${extras} ${count(lessonCount,projectStart)} / 8　·　설계 프로젝트 ${count(projectStart,diagnostic)} / 5</p></div>`;
 const link=()=>`<button class="jump43" onclick="Electronics48.modules()"><span><small>전자공학 연계 · 모듈 보강</small><b>네오픽셀부터 센서와 Wi-Fi까지</b></span><span>${count(lessonCount,projectStart)} / 8　›</span></button>`;
 let tab=0,unit=null,active=null,back=null;
 function modules(){tab=3;nav('electronics')}
 function openCourse(){back=null;unit=null;tab=0;nav(route)}
 function openLab(){tab=2;back=null;nav(route)}
 function view(){return '<div id="'+rootId+'" class="boardCourse48"></div>'}
 function mount(){
  const box=$('#'+rootId);active=null;
  if(tab===1&&!unlocked())tab=0;
  if(unit==null){unit=e().unit;if(unit>=basicUnits&&unlocked()&&tab===0)tab=1}
  if(unit>=basicUnits&&!unlocked())unit=0;
  box.onclick=event=>{
   const button=event.target.closest('[data-e48]');if(!button||button.disabled)return;
   if(route==='esp'&&EspEditor51.busy())return toast('실행이 끝날 때까지 기다려 주세요.');
   const [what,arg]=button.dataset.e48.split('/'),n=Number(arg);
   if(what==='tab'){
    if(n===1&&!unlocked())return toast('기본 학습 '+(basicCount-count(0,basicCount))+'개를 더 마치면 심화가 열려요.');
    back=n===2&&active!==null?{tab,id:active}:null;tab=n;active=null;home();return
   }
   if(what==='back'&&back){tab=back.tab;const id=back.id;back=null;return read(id)}
   if(what==='unit'){unit=n;e().unit=n;save();home(false);$('#focus48').scrollIntoView({block:'nearest'});return}
   if(what==='read')return read(n);
   if(what==='begin')return begin(n);
   if(what==='home'){active=null;home();return}
   if(what==='answer')return check(n);
   if(what==='next')return next();
  };
  home()
 }
 function home(top=true){
  lab.stop?.();
  const root=$('#'+rootId),s=e();
  if(tab===0&&unit>=basicUnits)unit=0;
  if(tab===1&&unit<basicUnits)unit=basicUnits;
  root.innerHTML=`<div class="erow48"><div><h1>${heading}</h1><p>${intro}</p></div>
  <div><small>${heading} 레슨 완료</small>${pct(count(0,lessonCount),lessonCount)}</div></div>
  ${tab<2?Build492.link(route):''}
  <div class="etabs48">${tabs.map(([key,label],i)=>b((i===1&&!unlocked()?'잠김 · ':'')+label+(i===5?' '+s.misses.length:''),'tab/'+i,tab===i?'eon48':'','e48'+key)).join('')}</div>
  ${tab<2?course():tab===2?(back?b('‹　'+safe(lessonTitle(back.id))+' 돌아가기','back'):'')+lab.view():tab===3?cards(lessonCount,projectStart):tab===4?cards(projectStart,diagnostic):review()}`;
  if(tab===2)lab.mount();
  if(tab<2){
   const box=$('.eunits48'),selected=$('.eunits48 .eon48');
   if(selected)box.scrollTop=Math.max(0,selected.offsetTop-box.offsetTop-box.clientHeight/2+selected.offsetHeight/2)
  }
  if(top)scrollTo(0,0)
 }
 function course(){
  const s=e(),lo=tab?basicUnits:0,hi=tab?unitCount:basicUnits;
  const u=unit,group=Math.floor(u/groupSize),start=group*groupSize;
  const resume=Object.keys(s.drafts).map(Number).find(i=>i>=lo*5&&i<hi*5);
  let first=lo*5;while(first<hi*5&&s.done.includes(first))first++;
  const next=resume??first;
  return `<div class="estart48"><div><small>${tab?'심화 · '+(lessonCount-basicCount)+'개':'기본 · '+basicCount+'개'}　·　레슨당 8문제</small><h2>${next===hi*5?'이 단계의 레슨을 모두 마쳤어요':safe(lessonTitle(next))}</h2></div><div class="erow48">
    ${b('레벨 테스트'+(s.level?' · 최고 '+s.level+'/20':''),'read/'+diagnostic)}
    ${next<hi*5?b(resume!=null?'풀던 문제 계속':'다음 레슨 시작','read/'+next,'ego48','e48Start'):b(tab?'설계 프로젝트':'심화 학습','tab/'+(tab?4:1),'ego48')}</div></div>
   <div class="egroups48">${groups.map((g,i)=>i*groupSize<lo||i*groupSize>=hi?'':b((i+1)+'　'+g,'unit/'+(i*groupSize),i===group?'eon48':'')).join('')}</div>
   <div class="egrid48"><div class="eunits48" aria-label="유닛 목록">${rows.slice(start,start+groupSize).map(([name],j)=>{
     const v=start+j;return b('<span>'+String(v+1).padStart(2,'0')+'　'+safe(name)+'</span><small>'+count(5*v,5*v+5)+'/5</small>','unit/'+v,u===v?'eon48':'')
   }).join('')}</div><section id="focus48" class="ebox48"><small>유닛 ${u+1}　·　${groups[group]}</small>
    <h2>${safe(rows[u][0])}</h2><p>${safe(rows[u][1])}</p>
    <div class="esteps48">${steps.map((t,j)=>{
      const id=u*5+j;return b('<span>'+(j+1)+'　'+t+'</span><b>'+(s.drafts[id]?'이어하기':s.done.includes(id)?'✓ 완료':'시작 ›')+'</b>','read/'+id)
    }).join('')}</div><small>6문제 이상 정답이면 완료 · 최초 완료 시 10 XP</small></section></div>`
 }
 function cards(lo,hi){
  const ar=lo===lessonCount,s=e();
  return `<p>${ar?extraIntro:'요구 사항을 읽고 설계를 기록한 뒤 네 가지 계산이나 조건을 모두 확인해요. 각 프로젝트를 처음 마치면 30 XP를 받아요.'}</p>
   <div class="ecards48">${Array.from({length:hi-lo},(_,i)=>{
    const id=lo+i;return b('<small>'+(ar?extras:'설계')+' '+(i+1)+'</small><strong>'+safe(lessonTitle(id))+'</strong><p>'+safe(ar?rows[unitCount+i][1]:projects[i][1])+'</p><b>'+(!allowed(id)?'기본 학습 후 열림':s.drafts[id]?'이어하기':s.done.includes(id)?'✓ 완료':'시작하기 ›')+'</b>','read/'+id,'ebox48')
   }).join('')}</div>${ar?'':b('최종 평가 · '+(allowed(finalId)?'최고 '+s.final+'/20':heading+' '+lessonCount+'개와 설계 5개 완료 후 열림'),'read/'+finalId,'ego48')}`
 }
 function review(){
  const ids=[...new Set(e().misses.map(k=>Math.floor(k/10)))];
  return `<section class="ebox48"><h2>다시 풀 문제 ${e().misses.length}개</h2><p>틀린 문제는 맞힐 때까지 남아 있어요. 한 번에 최대 20개씩 연습해요.</p>
  ${e().misses.length||e().drafts[reviewId]?b('오답 복습 시작','read/'+reviewId,'ego48'):''}
  <div class="esteps48">${ids.map(i=>b(safe(lessonTitle(i))+'　›','read/'+i)).join('')}</div></section>`
 }
 function shell(id,html){
  $('#'+rootId).innerHTML=`<div class="earticle48"><div class="erow48">${b('‹　목록으로','home')}<small>자동 저장　·　${S.xp} XP</small></div><h1>${safe(lessonTitle(id))}</h1>${html}</div>`;scrollTo(0,0)
 }
 function read(id){
  lab.stop?.();
  if(!allowed(id))return toast(id===finalId?heading+' 레슨과 설계 프로젝트를 먼저 완료하세요.':'기본 과정을 먼저 완료하세요.');
  active=id;const s=e(),d=s.drafts[id];
  let body='';
  if(id<projectStart){
   const u=unitOf(id),[title,rule,scene,yes,no,why,fill,ans,code]=rows[u],phase=id<lessonCount?id%5:0;
   if(id<lessonCount){unit=u;s.unit=u;tab=u<basicUnits?0:1;save()}
   const [a,c]=content.transfer[u]||[];
   const cases=[
    ['예제로 이해하기',scene,yes+' · '+why],
    ['조건에서 결과 예측하기',a?.[0],a?.[1]+' · '+a?.[3]],
    ['오류 분석',c?.[0]+'\n잘못된 결론　'+c?.[2],'수정한 결론　'+c?.[1]+' · '+c?.[3]],
    ['직접 빈칸 채우기',fill,fill.replace('___',()=>ans)],
    ['유닛 평가 준비',scene,'이유를 설명할 수 있나요? '+why]
   ];
   const [label,context,explain]=cases[phase];
   body=`<div class="ebox48"><h2>${safe(title)}</h2><p>${safe(rule)}</p>${code?'<small>'+((route==='robot'||route==='iot')?'Python 3 · 동작 예측':route==='esp'&&id<lessonCount?'C++ · 계산 예시':'초기화와 라이브러리 설정을 가정한 코드 조각')+'</small><pre>'+safe(code)+'</pre>':''}
   <h3>${label}</h3><div class="eexample48">${safe(context)}</div><details ${phase===0?'open':''}><summary>풀이 확인</summary><p>${safe(explain)}</p></details></div>`
  }else if(id<diagnostic){
   const [,brief,tip]=projects[id-projectStart];
   body=`<div class="ebox48"><p>${safe(brief)}</p><h3>설계 조건</h3><p>${safe(tip)}</p><label>내 설계 메모 · 직접 검토<textarea id="note48" maxlength="3000" placeholder="사용할 부품, 계산 과정, 예상 결과를 적으세요.">${safe(s.notes?.[id]||'')}</textarea></label><small>메모는 이 기기에 저장되며 채점은 계산과 조건 판단에만 적용돼요.</small></div>`
  }else body='<p>'+(id===diagnostic?'20문제로 기본 개념을 진단해요. 틀린 주제를 복습하고 추천 유닛에서 시작하세요. 진단으로 심화 잠금이 풀리지는 않아요.':id===reviewId?'이전에 틀린 문제를 문항별로 다시 풀어요.':'기본부터 심화까지 20문제로 확인해요. 16문제 이상 맞히면 통과예요.')+'</p>';
  shell(id,body+`<div class="erow48">${b(labName+' 열기','tab/2')}${b(d?'이어하기 · '+d.marks.length+'/'+d.keys.length:keys(id,s.misses).length+'문제 시작','begin/'+id,'ego48','e48Begin')}</div>`);
  if(route==='esp'&&id>=400&&id<lessonCount)EspEditor51.attach(unitOf(id),id%5);
  if($('#note48'))$('#note48').oninput=ev=>{(s.notes??={})[id]=ev.target.value;save()}
 }
 function begin(id){
  if(active!==id||!allowed(id))return;
  const s=e();s.drafts[id]??={keys:keys(id,s.misses),marks:[],checked:false,answer:'',note:''};
  save();draw()
 }
 const normalize=a=>String(a).normalize('NFKC').replace(/[\s,]/g,'').replace(/−/g,'-').replace(/Ω/g,'Ω');
 function draw(){
  const d=e().drafts[active],i=d.marks.length-Number(d.checked);
  if(i>=d.keys.length)return finish();
  const q=task(d.keys[i]),correct=d.marks[i],disabled=d.checked?'disabled':'';
  const choices=q.opts?q.opts.map((opt,j)=>`<button class="eb48 opt48 ${d.checked?(opt===q.a?'right48':opt===d.answer?'wrong48':''):''}" data-e48="answer/${j}" ${disabled}>${safe(opt)}</button>`).join(''):`<form id="form48"><input id="input48" aria-label="내 답" maxlength="200" placeholder="답을 입력하세요" value="${safe(d.answer)}" autocomplete="off" ${disabled}>${d.checked?'':'<button class="eb48 ego48">확인</button>'}</form>`;
  const snippet=(route==='robot'||route==='iot')&&active>=lessonCount&&active<projectStart?rows[unitOf(active)][8]:null;
  shell(active,`<div class="erow48"><small>문제 ${i+1} / ${d.keys.length}</small>${pct(d.marks.length,d.keys.length)}</div>
  <div class="ebox48"><h2>${safe(q.q)}</h2>${snippet?'<pre>'+safe(snippet)+'</pre>':''}<div class="eexample48">${safe(q.ctx)}</div><div class="esteps48">${choices}</div>
  ${d.checked?`<div role="status" class="feedback48 ${correct?'right48':'wrong48'}"><strong>${correct?'정답이에요':'정답　'+safe(q.a)}</strong><p>${safe(q.why)}</p></div>${b(i+1===d.keys.length?'결과 보기':'다음 문제','next','ego48','e48Next')}`:''}</div>`);
  if($('#form48')&&!d.checked){
   $('#input48').oninput=event=>{d.answer=event.target.value;save()};
   $('#form48').onsubmit=event=>{event.preventDefault();check(-1)};
   $('#input48').focus()
  }
 }
 function check(n){
  const s=e(),d=s.drafts[active];if(!d||d.checked)return;
  const k=d.keys[d.marks.length],q=task(k);
  d.answer=q.opts?q.opts[n]:$('#input48').value.trim();
  if(!d.answer)return toast('답을 입력하세요.');
  const a=normalize(q.a),v=normalize(d.answer);
  const ok=q.opts?d.answer===q.a:a===v||([a,v].every(x=>/^[+-]?(?:\d+\.?\d*|\.\d+)$/.test(x))&&Number(a)===Number(v));
  d.marks.push(ok);d.checked=true;
  if(ok)s.misses=s.misses.filter(x=>x!==k);
  else if(!s.misses.includes(k))s.misses.push(k);
  save();tone(ok);draw()
 }
 function next(){
  const d=e().drafts[active];if(!d?.checked)return;
  d.checked=false;d.answer='';
  if(d.marks.length===d.keys.length)return finish();
  save();draw()
 }
 function finish(){
  const id=active,s=e(),d=s.drafts[id],score=d.marks.filter(Boolean).length,total=d.keys.length;
  const pass=score>=(id<projectStart?6:id<diagnostic?4:id===finalId?16:0),points=id<diagnostic&&pass&&!s.done.includes(id)?(id<projectStart?10:30):0;
  const weak=[...new Set(d.keys.filter((k,i)=>!d.marks[i]).map(k=>Math.floor(k/10)))];
  delete s.drafts[id];if(points)s.done.push(id);
  if(id===diagnostic)s.level=Math.max(s.level,score);
  if(id===finalId)s.final=Math.max(s.final,score);
  if(points)earn(points,score===total);else save();
  const msg=id===diagnostic?(score<8?'기초부터 차근차근':score<16?'핵심 개념 보강':'응용 준비 완료'):id===reviewId?'복습 결과':pass?'완료했어요':'조금 더 연습해 보세요';
  const target=id===diagnostic?(weak[0]??(count(0,basicCount)===basicCount?basicCount:Math.max(0,Array.from({length:basicCount},(_,i)=>i).find(i=>!s.done.includes(i))))):pass&&id<lessonCount-1&&allowed(id+1)?id+1:null;
  shell(id,`<div class="ebox48"><h2>${msg}</h2><h1>${score} / ${total}　${points?'+'+points+' XP':''}</h1>
  <p>${weak.length?'다시 볼 주제　'+weak.slice(0,5).map(i=>safe(lessonTitle(i))).join(' · '):'모든 문제를 맞혔어요.'}</p>
  <div class="erow48">${b('목록으로','home')}${b('다시 풀기','read/'+id)}${target!=null?b((id===diagnostic?'추천 유닛　':'다음 레슨　')+safe(lessonTitle(target)),'read/'+target,'ego48'):''}${s.misses.length?b('오답 복습','tab/5'):''}</div></div>`)
 }
 return {view,mount,modules,profile,link,openCourse,openLab,read}
}
const Electronics48=boardCourse48({content:EContent48,field:'electronics48',rootId:'elec48',heading:'전자공학',intro:'회로를 읽고 계산한 뒤 가상 계측기로 확인해 보세요.',groups:['전기량과 측정','직렬과 병렬 회로','부품과 신호','증폭과 시간 응답','디지털 회로와 PCB'],lab:ELab48,labName:'회로 실습',extras:'아두이노 모듈',extraIntro:'모듈의 원리와 코드 조각을 읽고 동작을 예측해요. 실제 보드 없이 진행할 수 있어요.'});
const Esp49=boardCourse48({content:EspContent49,field:'esp49',rootId:'esp49',heading:'ESP32',intro:'보드와 핀을 고르고, 센서 값이 무선으로 전달되는 과정을 실험해 보세요.',groups:['보드와 개발 환경','GPIO와 버튼','ADC와 PWM','통신과 센서','조명과 화면','Wi-Fi와 BLE','BLE와 ESP-NOW','웹 서버와 MQTT','카메라와 메모리','절전과 안정성','타이머와 태스크','센서 신호 처리','버퍼와 직렬 통신','현장 운영과 복구'],groupSize:8,lab:EspLab49,labName:'시뮬레이터',extras:'코드 읽기',extraIntro:'Arduino-ESP32 3.x 코드의 핵심 줄을 읽고 동작을 예측하세요. 보드와 라이브러리 초기화가 필요한 예제는 해당 설정을 마쳤다고 가정해요.'});

const Robot50=boardCourse48({content:RobotContent50,field:'robot50',rootId:'robot50',heading:'로봇공학',intro:'바퀴의 움직임을 예측하고 가상 주행장에서 직접 제어해 보세요.',groups:['로봇의 구조와 안전','동력과 기어','바퀴와 주행','센서와 보정','제어 코드와 상태','라인 추종과 장애물 회피','피드백과 PID','위치 추정과 오차','지도와 경로 계획','시스템 통합과 검증'],groupSize:9,lab:Track50,labName:'가상 주행장',extras:'제어 코드 읽기',extraIntro:'Python 코드의 센서 값과 제어 출력을 추적해 보세요. 직접 코드를 작성하려면 독립 개발 실전을 열어 주세요.'});

const Iot51=boardCourse48({content:IotContent51,field:'iot51',rootId:'iot51',heading:'IoT',intro:'센서 기록을 수집하고 누락과 중복을 찾아 대시보드에서 확인해 보세요.',groups:['장치와 측정값','시간과 수집 주기','메시지와 전송','누락과 중복 처리','센서 데이터 요약','실시간 대시보드','연결 장애와 복구','시간 구간과 집계','경보와 상태 관리','운영과 품질 검증'],groupSize:7,lab:IotLab51,labName:'실시간 대시보드',extras:'코드 읽기',extraIntro:'Python으로 측정 기록을 정리하고 결과를 예측해 보세요.'});
