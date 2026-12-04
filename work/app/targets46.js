// Resolve against the active track at launch time. Weekly slots never unlock
// units, create quiz attempts or discard an unfinished answer while being drawn.
const Targets46=(()=>{
 const target=(title,why,weight,run)=>({title,why,weight,run});
 const pendingKind=p=>!p?null:['boost','review'].includes(p.type)?'review':'lesson';
 function continuing(p){
  const title=({test:'레벨 테스트',review:'오답 복습',boost:p.adaptive39?'맞춤 복습':'보충 학습',lab:unit(p.id)+' · 유닛 과제',lesson:lessons()[p.id]?.title})[p.type];
  return target(title+' 이어하기','풀이를 저장한 '+(p.at+1)+'번째 문제부터 이어가세요.',100,resume)
 }
 function lesson(){
  const c=C(),kind=pendingKind(c.pending);
  if(kind)return kind==='lesson'?continuing(c.pending):null;
  const gate=Check32.needed();
  if(gate!==null)return target(Check32.name(gate)+' 평가','이 구간의 레슨과 과제를 마쳤어요. 단계 평가로 배운 내용을 확인하세요.',85,()=>Check32.open(gate));
  // Prefer the learner's current position, including the unit they chose after placement.
  const order=unitOrder(),at=Math.max(0,order.indexOf(c.unit)),done=new Set(c.done);
  for(const u of order.slice(at).concat(order.slice(0,at))){
   if(Check32.blocked(u))continue;
   let j=0;while(j<5&&done.has(5*u+j))j++;
   if(j===5&&c.labs.includes(u))continue;
   const task=j===5;
   const title=task?unit(u)+' · 유닛 과제':lessons()[5*u+j].title;
   const why='유닛 '+unitNumber(u)+' · '+(task?'레슨 5개를 마쳤어요. 직접 빈칸을 채워 보세요.':(j+1)+'번째 레슨에서 새 개념을 익혀 보세요.');
   return target(title,why,task?75:50,()=>{goUnit(u);openStep(j)})
  }
  return null
 }
 function review(){
  const c=C(),kind=pendingKind(c.pending);
  if(kind==='review')return continuing(c.pending);
  if(c.deck31)return target('간격 복습 이어하기','저장한 복습 카드 '+(c.deck31.at+1)+'번부터 시작하세요.',95,Studio31.queue);
  const top=!kind&&Adaptive39.analyze().ranked[0];
  const focus=()=>target(lessons()[top.i].title,top.top.reason+' · '+Adaptive39.plan([top],top.i).length+'문제로 이 개념을 다시 확인하세요.',
    top.wrong?90:top.hints?80:top.top.due?70:20,()=>Adaptive39.start(top.i));
  if(top&&(top.wrong||top.hints))return focus();
  const today=date(),due=c.done.filter(i=>(c.recall?.[i]?.due||'')<=today);
  if(due.length)return target('간격 복습 · '+Math.min(due.length,10)+'문제','다시 확인할 때가 된 레슨을 오래된 순서로 복습하세요.',70,Studio31.queue);
  return top?focus():null
 }
 function terminal(){
  const c=P(),missions=lang()==='github'?gitMissions:osMissions;
  const pending=missions.findIndex((m,i)=>{
   const t=c.terminal?.[i];return t&&t.step<m.length-2&&(t.step||t.draft||t.log?.length)
  });
  const i=pending>=0?pending:missions.findIndex((m,i)=>!c.solved.includes(i));
  if(i<0)return null;
  return target(missions[i][0],pending>=0?'가상 터미널에서 풀던 미션을 이어가세요.':'가상 터미널에서 다음 미션을 직접 해결하세요.',pending>=0?65:35,()=>osChoose(i))
 }
 function practice(){
  if(lang()==='github'){
   const pr=Review47.recommend(),term=terminal();
   if(pr&&(pr.started||!term||P().solved.includes(3)&&term.weight<65))
    return target(pr.title,pr.started?'저장한 PR 실습을 이어가세요.':'브랜치를 비교하고 변경 내용을 직접 리뷰하세요.',pr.started?65:35,()=>{nav('pullLab');Review47.open(pr.index)});
   return term
  }
  if(lang()==='piOS')return terminal();
  const {group,key,i}=Training43.recommend(),task=Drills43.get(key,i);
  const rec=S.training43?.[lang()]?.tasks?.[key+'-'+i];
  return target(task.title,Drills43.labels[key]+' · '+(rec?.passed?'모든 맞춤 훈련을 마쳤어요. 힌트 없이 다시 풀어 보세요.':group.reason),
   rec?.passed?10:group.score>0?60:35,()=>Training43.open(key,i))
 }
 const resolve=kind=>kind==='lesson'?lesson():kind==='review'?review():kind==='practice'?practice():null;
 function priority(){
  return ['lesson','review','practice'].map(kind=>({kind,item:resolve(kind)})).filter(v=>v.item)
   .sort((a,b)=>b.item.weight-a.item.weight).map(v=>v.kind)
 }
 function pick(kind){
  const v=resolve(kind);
  return v?{title:v.title,why:v.why}:null
 }
 function start(kind){
  const v=resolve(kind);
  if(!v)return false;
  modal.close();v.run();return true
 }
 return {pick,start,priority}
})();
