// Preserve every 3.4 question ID. Old pending sessions keep their original key arrays.
const Round35=(()=>{
 const key=q=>q.choices[q.answer],id=q=>q.prompt+'\u0000'+q.code;
 function shuffle(list,seed){
  let x=2166136261;
  for(const ch of seed)x=Math.imul(x^ch.charCodeAt(0),16777619);
  const a=list.slice();for(let n=a.length-1;n>0;n--){x=(Math.imul(1664525,x)+1013904223)>>>0;const j=x%(n+1);[a[n],a[j]]=[a[j],a[n]]}return a
 }
 const build=(k,adv)=>{
  const ls=adv?ADVANCED[k].lessons:COURSES[k],titles=adv?ADVANCED[k].units:units[k].split('|'),order=Path3.order(k,adv);
  const base=ls.map(l=>l.questions.slice());
  const heads=order.map(u=>ls[u*5]);
  const fields=heads.map(l=>[l.topic||l.title,l.tip,l.reading?.ctx||l.questions[0].code||l.questions[0].prompt,l.reading?.examples[0][1]||key(l.questions[0]),l.reading?.examples[0][2]||l.questions[0].why]);
  for(const [pos,u] of order.entries()){
   const first=u*5,[name,rule,ctx,value,why]=fields[pos],near=[];
   for(let d=1;d<Math.min(order.length,10);d++)for(const n of [pos-d,pos+d])if(fields[n])near.push(fields[n]);
   const col=n=>near.map(a=>a[n]);
   for(let j=0;j<5;j++){
    const i=first+j,l=ls[i],qs=l.questions,seed=k+'-'+adv+'-'+i;
    const orig=base[i],seen=new Set(orig.map(id)),used=new Set(orig.map(key));
    function add(q,kind,repeat=false){
     if(qs.length>=6||!q||seen.has(id(q))||(!repeat&&used.has(key(q))))return;
     qs.push({...q,kind});seen.add(id(q));used.add(key(q))
    }
    function make(kind,prompt,code,correct,options,reason,typed=false,repeat=false){
     if(qs.length>=6||!correct||!reason)return;
     const tmp=[...new Set(options.filter(s=>s&&s.trim()&&s.trim()!==correct.trim()))].slice(0,3);
     if(tmp.length!==3)return;
     const choices=shuffle([correct,...tmp],seed+prompt+code);
     add({prompt,code,choices,answer:choices.indexOf(correct),why:reason,typed},kind,repeat)
    }
    const variants=Variants35(k,adv,titles[u],l.title,i);
    for(const q of variants)add(q,'새 예제',true);
    if(qs.length===6)continue;
    if(l.step3!==undefined){
     const wrong=ls[first].reading.examples[1][1],fill=base[first+3][0];
     if(j!==3&&j!==0)add(fill,'직접 완성');
     if(j!==1&&j!==2)make('결과 판단','다음 사례에서 알맞은 결과나 판단을 고르세요.',ctx,value,[wrong,...col(3)],why);
     if(j!==2&&j!==1)make('오류 분석','아래 답을 고칠 때 근거가 되는 설명은 무엇인가요?',ctx+'\n\n제출한 답　'+wrong,why,col(4),value+' · '+why);
     if(j!==0)make('개념 연결','이 사례의 기준이 되는 원리를 찾으세요.',ctx,rule,col(1),why);
     if(j===0)add(fill,'직접 완성');
     if(j!==4)make('사례 찾기','이번 레슨에서 이 원리를 설명한 사례를 찾으세요.',rule,ctx,col(2),value+' · '+why);
     if(j===3)make('핵심 개념','이 원리를 다룬 주제는 무엇인가요?',rule,name,col(0),why);
    }else{
     const examples=l.reading?.examples;
     if(examples?.length===4&&new Set(examples.map(row=>row[1])).size===4){
      const row=examples[(u+j)%4];make('역방향 적용','이 설명에 대응하는 항목을 찾으세요.',row[1],row[0],examples.map(r=>r[0]),row[2]);
     }
     const q=orig[(u+j)%orig.length];
     make('근거 확인','이 답을 뒷받침하는 설명을 찾으세요.',[q.prompt,q.code,'답　'+key(q)].filter(Boolean).join('\n'),q.why,orig.map(x=>x.why),l.tip);
    }
    // Interleave earlier material in teaching order, never a future unit.
    const prior=[];
    if(j>0&&l.step3===undefined)prior.push(first+j-1);
    for(const d of [1,2,4,8])if(pos>=d)prior.push(order[pos-d]*5+(j+d)%5);
    for(const n of prior){
     if(qs.length>=6)break;
     const r=base[n][(i+n)%base[n].length];
     add({...r,prompt:'복습 · '+ls[n].title+'\n'+r.prompt,from35:n},'누적 복습')
    }
    if(qs.length<6){
     // A precise cloze from the worked explanation, with its original sentence as feedback.
     for(const text of [...new Set([l.step3===undefined?l.tip:rule,why,...orig.map(q=>q.why)])]){
      const words=[...new Set(text.match(/[A-Za-z_][A-Za-z_0-9.]{1,25}|[가-힣]{2,14}/g)||[])].filter(x=>!/(해요|예요|어요|아요|세요|니다|이에요|있죠|므로|따라|에서|하면|때문|그리고|이렇게)$/.test(x));
      if(words.length<2)continue;
      const target=words.find(w=>/^[a-zA-Z]/.test(w))||words[(i+1)%words.length];
      const options=[...words,...(col(1).join(' ').match(/[가-힣]{2,10}/g)||[])];
      make('설명 완성','개념 설명의 빈칸에 들어갈 표현을 고르세요.',text.replace(target,'___'),target,options,text);
      if(qs.length===6)break
     }
    }
    for(const n of [first+3,first+1,first+2,first,first+4])for(const q of base[n]){
     if(qs.length===6)break;
     if(n!==i&&(l.step3!==undefined||n<i))add(q,'유닛 복습',true)
    }
    if(qs.length!==6)throw Error('Question count '+seed+' '+qs.length)
   }
  }
 };
 for(const k of Object.keys(names))for(const adv of [false,true])build(k,adv);
 return {hint(){
  const [i,n]=session.keys[session.at],q=lessons()[i].questions[n],l=lessons()[q.from35??i];
  Skills32.hint();const t=q.kind?(l.step3===undefined?l.tip:lessons()[Math.floor((q.from35??i)/5)*5].tip):l.clue||l.tip;
  popup('힌트','<p>'+safe(t)+'</p>'+btn('돌아가기','modal.close()','full'))
 }}
})();
