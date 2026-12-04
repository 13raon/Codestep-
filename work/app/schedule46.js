// The caller supplies local calendar dates. UTC arithmetic on date-only strings
// keeps a civil day equal to one step even across daylight-saving transitions.
const Schedule46=(()=>{
 const cost=Object.freeze({lesson:10,review:5,practice:15});
 const dayMs=86400000;
 const add=(day,n)=>new Date(Date.parse(day)+n*dayMs).toISOString().slice(0,10);
 const weekday=day=>(new Date(day).getUTCDay()+6)%7;
 const isDay=d=>typeof d==='string'&&/^\d{4}-\d\d-\d\d$/.test(d)&&Number.isFinite(Date.parse(d))&&add(d,0)===d;
 const kind=k=>typeof k==='string'&&Object.hasOwn(cost,k);
 const budget=m=>Array.isArray(m)&&m.length===7&&m.every(n=>[0,15,30,45,60].includes(n));
 const obj=x=>!!x&&typeof x==='object'&&!Array.isArray(x);
 // At most 12 five-minute blocks per day. Carry only the trailing week and
 // today's deferred blocks. A long absence never creates weeks of phantom work.
 const maxDay=12,maxQueue=maxDay*8;
 function valid(p){
  if(!obj(p)||!isDay(p.monday)||weekday(p.monday)!==0||!budget(p.minutes)||
    !Array.isArray(p.slots)||p.slots.length>maxDay*7||!Array.isArray(p.queue)||p.queue.length>maxQueue)return false;
  const start=p.monday,end=add(start,6),earliest=add(start,-7);
  const row=s=>obj(s)&&isDay(s.day)&&isDay(s.from)&&s.from<=s.day&&s.from>=earliest&&
   s.day<=end&&kind(s.kind)&&typeof s.done==='boolean'&&
   (s.title===undefined||typeof s.title==='string'&&s.title.length<=240);
  const spent=Array(7).fill(0),todo=Array(7).fill(0);
  for(const s of p.slots){
   if(!row(s)||s.day<start)return false;
   const i=weekday(s.day);
   spent[i]+=cost[s.kind];if(!s.done)todo[i]+=cost[s.kind]
  }
  return spent.every((x,i)=>x<=60&&(!todo[i]||x<=p.minutes[i]))&&p.queue.every(s=>row(s)&&!s.done&&s.from===s.day)
 }
 function build(old,today,minutes,priority,restDay=''){
  if(!isDay(today)||!budget(minutes)||!Array.isArray(priority)||!priority.every(kind))throw Error('학습 날짜와 요일별 시간을 확인하세요.');
  const index=weekday(today),monday=add(today,-index),earliest=add(today,-7);
  const plan={monday,minutes:minutes.slice(),slots:[],queue:[]};
  const days=Array.from({length:7},()=>[]);
  const rest=restDay===today||!minutes[index];
  const pending=[],order=Array.from(new Set(priority));
  for(const s of [...(old?.slots||[]),...(old?.queue||[])]){
   if(s.done){
    if(old.monday===monday)days[weekday(s.day)].push({...s});
   }else if(s.from>=earliest&&(s.from<today||rest&&s.from===today)){
    pending.push({day:s.from,kind:s.kind,from:s.from,done:false})
   }
  }
  // The same carry list must give the same result after reloading, even if
  // smaller blocks overtook larger ones to fit the previous day's remainder.
  pending.sort((a,b)=>a.from.localeCompare(b.from)||priority.indexOf(a.kind)-priority.indexOf(b.kind));
  const place=slot=>{
   plan.slots.push(slot);
   const i=order.indexOf(slot.kind);
   if(i>=0)order.push(...order.splice(i,1));
  };
  for(let i=0;i<7;i++){
   const day=add(monday,i);
   let free=i===index&&rest?0:minutes[i];
   for(const s of days[i]){place(s);free-=cost[s.kind]}
   if(i<index)continue;
   // Each deferred activity displaces new work instead of adding minutes.
   for(let j=0;j<pending.length&&free>=5;){
    const s=pending[j];
    if(!order.includes(s.kind)||cost[s.kind]>free){j++;continue}
    pending.splice(j,1);place({...s,day});free-=cost[s.kind]
   }
   while(free>=5){
    const k=order.find(k=>cost[k]<=free);
    if(!k)break;
    place({day,kind:k,from:day,done:false});free-=cost[k]
   }
  }
  plan.queue=pending.slice(0,maxQueue);
  return plan
 }
 return {cost,build,valid}
})();
