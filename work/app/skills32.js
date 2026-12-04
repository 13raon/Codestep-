// Per-track evidence is keyed by permanent unit IDs, independent of curriculum order.
const Skills32=(()=>{
 const day=()=>((P().week32??={})[date()]??={n:0,ok:0,h:0,sec:0});
 const recent=(c,u)=>(c.evidence32??={})[u]??={last:[],mistakes:[],total:0,solo:0,help:0};
 function record(c,u,ok,hint=false,key=null,kind='문항'){
  const m=recent(c,u),d=day();
  m.total++;d.n++;if(ok){d.ok++;if(!hint)m.solo++}if(hint){m.help++;d.h++}
  m.last.push(ok?(hint?1:2):0);m.last=m.last.slice(-10);m.date=date();m.kind=kind;
  if(key){Adaptive39.record(c,key,ok,hint);m.mistakes=m.mistakes.filter(([i,j])=>i!==key[0]||j!==key[1]);if(!ok)m.mistakes.push(key)}
 }
 function answer(s,ok){
  const key=s.keys[s.at],lab=s.type==='lab';
  record(C(),lab?s.id:Math.floor(key[0]/5),ok,!!s.hints?.[s.at],lab?null:key,lab?'유닛 과제':s.type==='test'?'진단':s.type==='boost'?'보충 학습':'문항')
 }
 function hint(){if(session&&!session.checked){(session.hints??={})[session.at]=true;save()}}
 function challenge(id,ok,u=null,c=C(),assisted=false){
  const row=(P().work32??={})[id]??={tries:0};
  row.tries++;row.last=date();row.help=!!(assisted||P().help32?.[id]);row.ok=ok;
  if(ok){row.passed=true;if(!row.help)row.solo=true}
  if(u!==null)record(c,u,ok,row.help,null,'직접 구현');
  else {const d=day();d.n++;if(ok)d.ok++;if(row.help)d.h++}
  save()
 }
 function support(id){(P().help32??={})[id]=true;save()}
 function watch(id){const el=$('.road31 details,.workbench details[data-hint]');if(el)el.ontoggle=()=>{if(el.open)support(id)}}
 function summary(u){
  const c=C(),e=c.evidence32?.[u],n=c.done.filter(i=>Math.floor(i/5)===u).length,lab=c.labs.includes(u);
  const wrong=new Set([...(e?.mistakes||[]),...c.errors.filter(([i])=>Math.floor(i/5)===u)].map(x=>x.join('/'))).size;
  const a=e?.last||[],solo=a.filter(v=>v===2).length,h=a.filter(v=>v===1).length;
  const score=Math.round(n*9+(lab?15:0)+(a.length?40*(solo+0.5*h)/a.length:0));
  const seen=!!(n||lab||a.length||wrong),due=c.done.some(i=>Math.floor(i/5)===u&&c.recall?.[i]?.due<=date());
  const status=!seen?'시작 전':wrong?'오답 복습':!a.length?'진도만 반영':score>=90&&solo>=3?'숙달':score>=70?'다지기':n<5?'학습 중':'집중 연습';
  return {u,n,lab,wrong,score,seen,due,status,solo,h,count:a.length,miss:a.length-h-solo}
 }
 const rows=()=>unitOrder().map(summary);
 function recommend(list){
  if(C().pending)return ['저장된 학습','풀던 문제로 돌아가기','resume()'];
  const open=list.filter(r=>!Check32.blocked(r.u));
  const wrong=open.filter(r=>r.wrong).sort((a,b)=>b.wrong-a.wrong||a.score-b.score)[0];
  const due=open.find(r=>r.due),weak=open.filter(r=>r.count&&r.n===5&&r.lab&&r.score<90).sort((a,b)=>a.score-b.score)[0];
  const mid=Check32.needed();
  if(wrong)return ['맞춤 복습 · 오답 '+wrong.wrong+'개',unit(wrong.u),"nav('review')"];
  if(mid!==null)return ['단계 평가 준비 완료',Check32.name(mid),'Check32.open('+mid+')'];
  if(due)return ['오늘 복습할 개념',unit(due.u),'Studio31.queue()'];
  if(weak)return [weak.h?'힌트 없이 다시 풀기':'약한 개념 보충',unit(weak.u),'Skills32.boost('+weak.u+')'];
  const next=open.find(r=>r.seen&&(!r.lab||r.n<5))||open.find(r=>!r.seen);
  if(next)return [next.seen?'이어서 학습하기':'다음 개념',unit(next.u),'Skills32.learn('+next.u+')'];
  return ['다음 목표','실전 프로젝트와 종합 시험',"nav('master')"]
 }
 function learn(u){
  if(Check32.guard(u))return;
  goUnit(u);openStep(current()-5*u)
 }
 function strip(){
  const [why,title,act]=recommend(rows());
  return '<div class="s32strip"><button onclick="'+act+'"><small>오늘의 추천　·　'+why+'</small><b>'+safe(title)+'　›</b></button><button onclick="Skills32.open()">숙련도</button><button onclick="Check32.hub()">단계 평가</button></div>'
 }
 function boost(u){
  if(Check32.guard(u))return;
  const c=C(),e=c.evidence32?.[u],bag=[...(e?.mistakes||[]),...c.errors.filter(([i])=>Math.floor(i/5)===u)];
  for(const j of [2,1,3,0,4]){
   const i=u*5+j,l=lessons()[i];bag.push([i,(e?.total||0)%l.questions.length])
  }
  const pairs=[...new Map(bag.map(k=>[k.join('/'),k])).values()].slice(0,4);
  if(c.pending)return popup('진행 중인 학습이 있어요','<p>기존 학습을 마치면 보충 학습을 시작할 수 있어요.</p>'+btn('이어하기','resume()','full'));
  c.unit=u;c.pending={type:'boost',id:u,keys:pairs,at:0,marks:[],selected:null,checked:false,hints:{}};
  resume()
 }
 function week(){
  const data=Array.from({length:14},(_,i)=>P().week32?.[date(i-13)]||{}),sum=(a,k)=>a.reduce((t,x)=>t+(x[k]||0),0);
  const now=data.slice(7),before=data.slice(0,7),total=sum(now,'n'),p=sum(before,'n'),sec=sum(now,'sec'),acc=a=>Math.round(sum(a,'ok')*100/sum(a,'n'));
  const diff=total&&p?acc(now)-acc(before):null;
  return '<section class="s32box"><div class="spread"><h2>최근 7일</h2><small>이전 7일 대비　'+(diff===null?'비교 기록 부족':(diff>0?'+':'')+diff+'%p')+'</small></div><div class="s32numbers"><div>채점 횟수<b>'+total+'회</b></div><div>통과율<b>'+(total?acc(now)+'%':'—')+'</b></div><div>힌트 사용<b>'+sum(now,'h')+'회</b></div><div>활동 시간<b>'+Math.floor(sec/60)+'분 '+sec%60+'초</b></div></div><div class="s32week">'+now.map((d,i)=>'<div><b>'+(d.n||0)+'</b><i style="height:'+Math.max(3,Math.round(55*(d.n||0)/Math.max(1,...now.map(x=>x.n||0))))+'px"></i>'+date(i-6).slice(5).replace('-','/')+'</div>').join('')+'</div><small>이 과정의 기본·심화 응답과 제출 횟수예요. 활동 시간은 학습 화면에서 최근 60초 안에 조작한 시간만 추정해요.</small></section>'
 }
 function open(){
  modal.close();session=null;editor=null;
  const list=rows(),stats=Object.values(P().work32||{}),e=Object.values(C().evidence32||{}),sum=k=>e.reduce((n,x)=>n+x[k],0);
  root.innerHTML='<div class="s32"><div class="spread"><button class="link" onclick="nav(\'learn\')">‹　학습으로</button><small>'+label()+'　/　'+(advanced()?'심화':'기본')+'</small></div><h1>내 학습 분석</h1>'+strip()+'<div class="s32cols">'+week()+'<section class="s32box"><h2>독립 풀이 기록</h2><div class="s32numbers"><div>힌트 없이 정답<b>'+sum('solo')+'회</b></div><div>숙달 개념<b>'+list.filter(x=>x.status==='숙달').length+'개</b></div></div><p>과정 전체의 실습과 평가에서 힌트 없이 해결한 과제 <b>'+stats.filter(x=>x.solo).length+'개</b> · 힌트를 보고 해결한 과제 <b>'+stats.filter(x=>x.passed&&!x.solo).length+'개</b></p><details><summary>점수 계산 방법</summary><p>레슨 5개에 각 9점, 유닛 과제에 15점, 최근 10회 이내 풀이에 40점을 배정해요. 힌트를 본 정답은 절반으로 계산해요. 90점 이상, 최근 독립 정답 3회 이상, 남은 오답 0개면 숙달로 표시해요. 이전 기록은 확인 가능한 진도만 반영해요.</p></details></section></div><section class="s32box"><div class="spread"><h2>개념별 숙련도</h2><select aria-label="개념 필터" onchange="Skills32.filter(this.value)"><option value="all">전체 개념</option><option value="weak">집중 연습</option><option value="due">복습 예정일 도래</option><option value="seen">학습한 개념</option></select></div><div id="rows32"></div></section></div>';
  filter('all');scrollTo(0,0)
 }
 function filter(f){
  const list=rows().filter(r=>f==='all'||(f==='weak'?r.seen&&(r.wrong||r.score<70):f==='due'?r.due:r.seen));
  $('#rows32').innerHTML=list.map(r=>'<div class="s32row"><div><b>'+safe(unit(r.u))+'</b><small>'+r.status+'　·　레슨 '+r.n+'/5'+(r.count?'　·　최근 독립 정답 '+r.solo+' / 힌트 정답 '+r.h+' / 오답 '+r.miss:'')+'</small></div><div><b>'+(r.seen?r.score+'%':'—')+'</b>'+bar(r.score,100,r.wrong?'#cf7744':'#148274')+'</div><button class="link" onclick="'+(r.seen?'Skills32.boost('+r.u+')':'goUnit('+r.u+')')+'">'+(Check32.blocked(r.u)?'평가 안내':r.seen?'보충 학습':'시작하기')+' ›</button></div>').join('')||'<p>이 조건에 맞는 개념이 없어요.</p>'
 }
 let last=0,prev=Date.now();
 for(const type of ['keydown','pointerdown','input','wheel'])document.addEventListener(type,()=>{last=Date.now()},{passive:true});
 setInterval(()=>{
  const now=Date.now(),delta=Math.min(10,Math.floor((now-prev)/1000));prev=now;
  if(delta>0&&document.hasFocus()&&!document.hidden&&now-last<60000&&(session||$('.workbench,.road31,.exam32,.play,.os-layout,.algo31,.tr3'))){day().sec+=delta;save()}
 },10000);
 return {strip,learn,open,filter,boost,hint,answer,record,summary,challenge,support,watch}
})();
