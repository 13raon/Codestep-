// Independent brief: the learner owns the contract. A fourth case must expose a real gap in v1.
const Final492=(()=>{
 const topics={
  start:['생활비 계산 도우미','여러 비용을 받아 합계와 남은 예산을 보여 주세요.','특정 비용에만 할인이 붙으면 어떻게 할까요?'],
  cpp:['배송 작업 배정기','여러 작업을 처리 순서와 용량에 맞게 배정하세요.','같은 우선순위에 새로운 정렬 조건이 필요해졌어요.'],
  py:['생활 기록 분석기','날짜별 수치를 요약하고 눈에 띄는 변화를 찾아 주세요.','누락된 날짜를 별도로 표시해야 해요.'],
  js:['예약 대기열','신청과 취소 이벤트를 처리하여 최종 명단을 보여 주세요.','재신청 고객에게 별도 규칙이 생겼어요.'],
  ts:['주문 상태 처리기','여러 형태의 주문 이벤트를 구분하고 상태 전이를 검사하세요.','기존 주문에 부분 환불을 지원해 보세요.'],
  java:['도서관 대출 관리','도서와 사용자를 구분하고 대출과 반환 결과를 기록하세요.','예약 대기자가 있을 때의 반환 규칙을 확장해 보세요.'],
  arduino:['작은 온실 제어기','센서 기록에 따라 팬과 조명의 상태 변화를 계산하세요.','수동 제어가 자동 제어보다 먼저 적용돼야 해요.'],
  electronics:['전원 설계 검토기','부품 사양과 부하 목록을 받아 허용 범위를 판정하세요.','온도에 따라 허용 전류가 달라져요.'],
  iot:['온실 환경 모니터','장치별 측정 시각과 온도를 받아 중복을 제거하고 구간별 평균과 누락 수를 표시하세요.','한 장치가 재시작하면 순번이 다시 0부터 시작해요.'],
  robot:['실내 운반 로봇 경로 기록기','좌우 바퀴 기록과 센서 관측으로 이동 거리와 정지 사유를 계산하세요.','바닥에 따라 바퀴별 보정 계수가 달라져요.'],
  esp:['배터리 센서 노드','측정과 절전 주기에 맞춰 전송할 데이터와 소비량을 계산하세요.','전송 실패 시 재시도 예산을 추가하세요.'],
  pi:['관측 기록 정리기','시간별 센서 기록을 모아 보관할 표본을 결정하세요.','이상치가 나타난 구간만 더 촘촘히 보관해 보세요.'],
  piCpp:['벨트 이동량 추적기','엔코더 기록을 누적하고 목표 지점에서 정지 여부를 출력하세요.','역방향 이동 기록을 지원하세요.'],
  piOS:['작업 스케줄러','도착 시간과 실행 시간을 이용해 완료 순서와 대기 시간을 계산하세요.','긴 작업 사이에 짧은 작업을 처리하는 규칙을 추가하세요.'],
  piServer:['서비스 상태 보고서','응답 기록을 요약하고 지연 경보를 내보내세요.','일부 구간에는 다른 경보 기준을 적용하세요.'],
  github:['변경 요청 병합 판정기','가상 저장소의 리뷰와 빌드 기록을 모아 병합 가능 여부를 판정하세요.','문서만 바꾼 경우에는 필요한 검토 횟수가 달라져요.']
 };
 let k,waiting=false;
 const sizes={brief:3000,design:3000,source:40000,change:2000,revision:40000,note:2000};
 for(let i=0;i<4;i++){sizes['in'+i]=2000;sizes['out'+i]=2000}
 const state=()=>S.final492?.[k]||{phase:0};
 function open(key){
  if(!Object.hasOwn(topics,key)||waiting)return;
  k=key;nav('final492')
 }
 function edit(f,value){
  if(waiting||!Object.hasOwn(sizes,f))return;
  const d=(S.final492??={})[k]??={phase:0};
  d[f]=value.slice(0,sizes[f]);save();Design493.stale();$('#resultFinal492').textContent=''
 }
 function field(f,t,r=2,ro=false){
  return `<label>${t}<textarea ${ro?'readonly':''} id="final-${f}" rows="${r}" maxlength="${sizes[f]}" spellcheck="false" oninput="Final492.edit('${f}',this.value)">${safe(state()[f])}</textarea></label>`
 }
 function link(key){
  const stage=S.final492?.[key]?.phase||0;
  return `<button class="entry492" onclick="Final492.open('${key}')"><span>자유 설계 평가 · ${topics[key][0]}<small>${['내 요구사항과 테스트 설계','변경 요청 재현','수정과 회귀 테스트','검증 완료 ✓'][stage]}</small></span><b>›</b></button>`
 }
 function view(){
  const d=state(),p=d.phase,[title,desc,change]=topics[k];
  const io=i=>`<h3>${['일반 입력','경계 조건','예외 상황','변경된 요구사항'][i]}</h3><div class="io492">${field('in'+i,'입력',2,i===3?p>1:p>0)}${field('out'+i,'예상 출력',2,i===3?p>1:p>0)}</div>`;
  let v1=field('brief','해결할 문제와 입출력 규칙',3,p>0)+field('design','처리 단위, 자료구조, 예외 처리 계획',3,p>0)+io(0)+io(1)+io(2)+(p?'':Design493.panel(k,0,'final'))+field('source','첫 번째 프로그램 · '+Build492.language(k),12,p>0);
  return `<div class="hub491 independent492"><button class="link" onclick="Build492.open('${k}')">‹　${safe(Build492.title(k))} 실전 목록</button>
   <h1>${title}</h1><p>자유 설계 평가 · ${p}/3단계</p>
   <div class="spec492">${desc}<p>위 주제를 참고하거나 자신만의 문제를 정하세요. 표준 입출력 프로그램으로 만들고, 장치와 서비스는 데이터로 표현하세요.</p>앱은 직접 정한 테스트의 결과만 비교합니다. 요구사항이 충분한지와 설계의 품질은 직접 검토하세요.</div>
   ${p?'<details '+(p===1?'open':'')+'><summary>첫 번째 프로그램과 테스트 확인</summary>'+v1+'</details>':v1}
   ${p>=1?'<h2>새 요구사항 재현</h2><p>예를 들어 이런 요청이 들어올 수 있어요. '+change+' 기존 세 사례의 결과는 유지하면서 첫 버전이 잘못된 결과를 내는 새로운 입력을 작성하세요.</p>'+field('change','내가 추가할 동작',2,p>1)+io(3):''}
   ${p>=2?'<div class="notice492">첫 버전의 실제 출력　'+safe(d.observed||'(출력 없음)')+'</div>'+field('note','원인과 수정 전략',3,p===3)+field('revision','수정한 프로그램 · '+Build492.language(k),12,p===3):''}
   ${p?Design493.panel(k,0,'final'):''}
   ${p===3?'<div class="notice492 ok492">기존 3개와 새 요구사항 1개를 모두 통과했어요. 두 버전의 차이와 테스트에서 빠진 상황을 설명해 보세요.</div>':'<button class="btn" id="finalRun492" onclick="Final492.run()">'+['첫 버전 테스트 3개 실행','첫 버전으로 새 입력 실행','수정본 테스트 4개 실행'][p]+'</button>'}
   <div id="resultFinal492" role="status"></div>
   ${p?'<details><summary>요구사항 다시 편집</summary><p>작성한 내용은 남고, 세 단계의 검증을 다시 진행해요.</p><button class="link" onclick="Final492.reopen()">첫 단계로 돌아가기</button></details>':''}</div>`
 }
 function reopen(){
  if(waiting)return;
  S.final492[k].phase=0;save();nav('final492')
 }
 const clean=v=>String(v??'').trim().replace(/\s+/g,' ');
 async function run(){
  const d=state(),p=d.phase;
  if(waiting||p===3)return;
  const show=t=>{const el=$('#resultFinal492');el.className='notice492';el.textContent=t;el.scrollIntoView({block:'nearest'})};
  const ids=p===0?[0,1,2]:[0,1,2,3],source=p===2?d.revision:d.source;
  if(!clean(d.brief)||!clean(d.design)||!clean(source)||p&& !clean(d.change)||p===2&&!clean(d.note)||ids.some(i=>!clean(d['in'+i])||!clean(d['out'+i])))return show('요구사항, 코드와 테스트를 빠짐없이 적어 주세요.');
  if(new Set(ids.map(i=>clean(d['in'+i]))).size<ids.length)return show('각 테스트의 입력을 다르게 작성해 주세요.');
  if(p===2&&d.revision===d.source)return show('첫 버전의 코드를 수정한 뒤 실행하세요.');
  const runIds=p===1?[3]:ids;
  waiting=true;$('#finalRun492').disabled=true;
  document.querySelectorAll('.independent492 textarea:not([readonly])').forEach(t=>t.disabled=true);
  try{
   const rows=await runNative(runIds.map(i=>d['in'+i]),source,Build492.engine(k));
   for(const [j,i] of runIds.entries()){
    const row=rows[j];
    if(row?.status!=='ok')return show('실행을 확인하세요. '+(row?.output||row?.status||'실행 실패'));
    const ok=clean(row.output)===clean(d['out'+i]);
    if(p===1){
     if(ok)return show('첫 버전이 이미 처리하는 경우예요. 기존 동작과 차이가 나는 요구사항과 입력을 찾으세요.');
     d.observed=String(row.output).slice(0,2000);d.revision??=d.source
    }else if(!ok)return show('테스트 '+(i+1)+' 불일치\n예상　'+d['out'+i]+'\n실제　'+row.output)
   }
   d.phase++;save();render();scrollTo(0,0)
  }catch{show('실행 환경을 확인하고 다시 시도하세요.')}
  finally{waiting=false;if($('#finalRun492'))$('#finalRun492').disabled=false;document.querySelectorAll('.independent492 textarea').forEach(t=>t.disabled=false)}
 }
 return {open,view,link,edit,run,reopen,topics,busy:()=>waiting}
})();
