// Evidence is course-specific. Retain only aggregate counts, never hidden fixtures or output.
const Rank43=(()=>{
 const keys=['boundary','loop','sequence','text','math','format','branch','state'];
 const rules=[
  ['boundary',/경계|양 끝|끝점|범위 밖|한계|비어|빈 (?:배열|입력|문자열|줄)|오프바이원|정확히 도달|하나뿐|원소 하나|첫 원소|마지막 원소|최소 입력|최대 입력|(?:^|\s)0인 경우/],
  ['format',/출력 형식|서식|소수점 자리|줄바꿈|띄어쓰기|포맷|출력하기|표준 출력|출력 확인하기/],
  ['text',/문자|단어|글자|회문|괄호|대소문자|알파벳|텍스트|자릿수|문장|어휘|string|split|join/i],
  ['state',/상태|변수|누적|캐시|갱신|이벤트|저장|기록|전이|잔액|카운터|재고|동적 계획|흐름|제어|최장 연속|신호|버퍼|공유|예약|재시도|복구/],
  ['sequence',/수열|배열|리스트|벡터|정렬|인덱스|원소|빈도표|구간|순위|첫 위치|인접|이웃|스택|그래프|자료구조|탐색|집합|사전|해시|큐|행렬|슬라이딩|최단 거리|컨테이너|미로|포인터|array|list|vector/i],
  ['loop',/반복|순회|여러 번|루프|횟수|쌍 세기|세어|누구나 반복|\b(?:for|while)\b/i],
  ['branch',/조건|분기|판정|선택|논리|비교|홀짝|여부|분류|같을 때|할인|최댓값|최솟값|최소 |최대 |가능|임계|구별|\b(?:if|switch|else)\b/i],
  ['math',/산술|평균|사칙|덧셈|뺄셈|곱셈|나눗셈|정수|배수|나머지|연산|계산|더하기|나누기|곱하기|분수|약분|주기|비율|합계|절댓값|합산|합을|넓이|분해|몫|거리|수식|온도|면적/]
 ];
 const infer=text=>rules.find(([,pattern])=>pattern.test(text||''))?.[0];
 function classify(p,t={},r={}){
  const expected=String(t.output??'').trim(),actual=String(r.output??'').trim();
  if(expected&&actual&&expected!==actual&&expected.toLowerCase().replace(/\s/g,'')===actual.toLowerCase().replace(/\s/g,''))return 'format';
  const tag=infer(t.tag);
  if(tag==='boundary'||tag==='format')return tag;
  const topic=infer(p.topic)||infer(p.title);
  if(expected&&actual&&/^-?\d+$/.test(expected)&&/^-?\d+$/.test(actual)&&Math.abs(Number(expected)-Number(actual))===1&&['loop','branch','sequence'].includes(topic))return 'boundary';
  return topic||tag||infer(p.description)||'state'
 }
 const taskId=id=>typeof id==='string'&&/^x?\d{1,6}$/.test(id);
 const obj=x=>x&&typeof x==='object'&&!Array.isArray(x);
 function valid(rows){
  return Array.isArray(rows)&&rows.length<=36&&rows.every(e=>obj(e)&&taskId(e.id)&&obj(e.counts)&&Object.keys(e.counts).length>0&&
   Object.entries(e.counts).every(([key,pair])=>keys.includes(key)&&Array.isArray(pair)&&pair.length===2&&pair.every(Number.isSafeInteger)&&pair[0]>=0&&pair[0]<=pair[1]&&pair[1]>0&&pair[1]<=1000))
 }
 function lookup(k,id){
  if(!taskId(id)||typeof lang!=='function'||lang()!==k)return;
  const i=id.startsWith('x')?taskCount(k)+Number(id.slice(1)):Number(id);
  if(i<Judge35.total(k)&&Judge35.idx(i)===id)return Judge35.get(i)
 }
 function record(k,p,tests,rows,marks){
  const c=S.courses[k];if(!c||!Array.isArray(tests)||!Array.isArray(rows)||!Array.isArray(marks))return;
  const counts={};
  tests.forEach((t,n)=>{
   const r=rows[n];if(!t||r?.status!=='ok'||typeof marks[n]!=='boolean')return;
   const key=classify(p,t,r),pair=counts[key]??=[0,0];
   pair[1]++;if(!marks[n])pair[0]++
  });
  if(!Object.keys(counts).length)return;
  let i=typeof editor==='number'&&lang()===k?editor:-1;
  if(i<0||Judge35.get(i)!==p){
   for(i=0;i<Judge35.total(k)&&Judge35.get(i)!==p;i++);
  }
  if(i>=Judge35.total(k))return;
  const entry={id:Judge35.idx(i),counts};
  c.rank43=[entry,...(c.rank43||[])].slice(0,36)
 }
 function analyze(k){
  const c=S.courses[k]||{},drills=S.training43?.[k]?.tasks||{},seen=new Set();
  const rows=Object.fromEntries(keys.map(key=>[key,{key,wrong:0,attempts:0,score:0,recent:0,legacy:0,quiz:0}]));
  // Count comparable checks across submissions, but a corrected exercise no longer
  // contributes an unresolved failure to the ranking.
  (c.rank43||[]).forEach(({id,counts},i)=>{
   for(const [key,[wrong,n]] of Object.entries(counts)){
    const row=rows[key];row.wrong+=wrong;row.attempts+=n;
    if(!seen.has(id)&&wrong){
     row.recent+=wrong;
     row.score+=18+Math.round(15*wrong/n)+Math.max(0,12-i)
    }
   }
   seen.add(id)
  });
  // Before 4.3 only one tag per exercise was saved. It is evidence about
  // the topic, not enough to recreate previous individual test outcomes.
  for(const [id,m] of Object.entries(c.judge35||{})){
   if(seen.has(id)||!m.tries)continue;
   seen.add(id);
   if(m.lastOK!==false||!m.lastFail||/오류|실행 확인|실행 도구|실행 취소|시간 초과|실행 중|컴파일|미실행/.test(m.lastFail))continue;
   const p=lookup(k,id);if(!p)continue;
   const row=rows[classify(p,{tag:m.lastFail})];row.legacy++;row.score+=15
  }
  for(const h of S.history36||[]){
   if(!h.id.startsWith(k+'-'))continue;
   const id=h.id.slice(k.length+1),v=h.versions[0];
   if(seen.has(id)||!v||!v.passed||v.passed>=v.total)continue;
   const p=lookup(k,id);if(!p)continue;
   const row=rows[classify(p)];row.legacy++;row.score+=12;seen.add(id)
  }
  for(const [track,ls] of [[c,window.COURSES?.[k]],[c.advanced,window.ADVANCED?.[k]?.lessons]]){
   if(!track||!ls)continue;
   const errors=new Set((track.errors||[]).map(v=>v.join('/')));
   for(const e of Object.values(track.evidence32||{}))for(const v of e.mistakes||[])errors.add(v.join('/'));
   for(const token of errors){
    if(track.recall39?.stats?.[token]?.result>0)continue;
    const l=ls[Number(token.split('/')[0])],category=infer(l?.topic||l?.title);
    if(category)rows[category].quiz++
   }
  }
  return keys.map((key,index)=>{
   const {wrong,attempts,legacy,quiz,recent}=rows[key];
   const tasks=[0,1,2].map(n=>drills[key+'-'+n]);
   const finished=tasks.filter(t=>t?.passed).length;
   const retry=tasks.filter(t=>!t?.passed&&t?.tries>0&&t.marks?.some(v=>v===false)).length;
   let score=rows[key].score+Math.min(quiz*2,10)+(retry?30:0);
   const reason=retry?'아직 통과하지 못한 변형 문제 '+retry+'개를 다시 풀어 보세요.':
    recent?'실습별 마지막 채점에서 이 유형의 테스트 '+recent+'개를 통과하지 못했어요.':
    legacy?'이전 실습 '+legacy+'개에서 관련 오답이 남아 있어요.':
    quiz?'관련 레슨에서 틀린 문항 '+quiz+'개를 코드로 연습해 보세요.':
    finished===3?'이 유형의 변형 문제 3개를 모두 통과했어요.':
    finished?'변형 문제 '+finished+'개를 통과했어요. 다음 문제에 도전해 보세요.':
    attempts&&wrong?'최근에 수정한 유형을 새 문제로 점검해 보세요.':
    attempts?'실습에서 통과한 유형을 다른 조건으로 연습해 보세요.':
    '아직 판단할 기록이 없어요. 첫 문제로 실력을 확인해 보세요.';
   if(finished===3)score-=10000;
   else if(finished)score=Math.round(score*(1-finished/4));
   return {key,reason,score,wrong,attempts}
  }).sort((a,b)=>b.score-a.score)
 }
 return {analyze,record,classify,valid}
})();
