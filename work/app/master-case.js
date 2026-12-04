// Append, never renumber: stored questions, pending quizzes and old review IDs stay valid.
(()=>{
 const labs={...window.MLANG_LABS,...window.MBOARDS_LABS,...window.MGIT_LABS};
 for(const [k,list] of Object.entries({...window.MLANG,...window.MBOARDS,...window.MGIT})){
  const track=ADVANCED[k];
  list.forEach(([name,...cases],u)=>{
   track.units.push(name);track.labs.push(labs[k][u]);
   cases.forEach(([title,ctx,good,bad,why],j)=>{
    const others=[1,2,3,4].map(n=>cases[(j+n)%5]);
    function ask(prompt,code,correct,pool,reason,offset){
     const choices=[...new Set(pool)].filter(x=>x!==correct).slice(0,3);
     const seed=Array.from(name+title+code).reduce((x,c)=>Math.imul(x^c.codePointAt(0),16777619)>>>0,23)+offset;
     if(seed%3)choices.push(choices.shift());
     if(seed%7<3)choices.reverse();
     const answer=seed%4;choices.splice(answer,0,correct);
     return {prompt,code,choices,answer,why:reason}
    }
    const prev=cases[(j+4)%5];
    const questions=[
     ask('이 상황에 가장 적합한 판단은 무엇인가요?',ctx,good,[bad,...others.map(r=>r[2]),...others.map(r=>r[3])],why,1),
     ask('이 결론을 뒷받침하는 근거를 고르세요.',ctx+'\n→ '+good,why,others.map(r=>r[4]),why,6),
     ask('다음 오답은 어느 사례에 대한 판단이었나요?',bad,ctx,others.map(r=>r[1]),good+' · '+why,3),
     ask('사례 비교 · 이 상황에는 어떻게 대응할까요?',prev[1],prev[2],[prev[3],good,bad,...others.map(r=>r[2]),...others.map(r=>r[3])],prev[4],5)
    ];
    track.lessons.push({title,tip:why,reading:{ctx,examples:[['권장 판단',good,why],['이 상황에서 피할 선택',bad,'위 판단의 전제와 비교해 보세요.'],['함께 비교할 사례',prev[1],prev[2]+' · '+prev[4]]]},questions,field:true})
   })
  })
 }
})();
