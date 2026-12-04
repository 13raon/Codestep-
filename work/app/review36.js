// The pasted-code coach lives in memory. Practice comparisons use graded submissions only.
const Review36=(()=>{
 const esc=s=>safe(String(s??''));
 const code=s=>'<pre>'+esc(s)+'</pre>';
 const btn36=(text,action,cls='')=>'<button type="button" class="rbtn36 '+cls+'" onclick="Review36.'+action+'">'+esc(text)+'</button>';
 const labels={py:'Python',cpp:'C++',js:'JavaScript',ts:'TypeScript',java:'Java',start:'Python',pi:'라즈베리파이 Python',piServer:'서버 Python',piCpp:'라즈베리파이 C++',arduino:'아두이노'};
 let active=null;
 const snapshots=new Map();
 const sourceOf=(k,i)=>k+'-'+Judge35.idx(i);
 const historyFor=id=>S.history36?.find(h=>h.id===id)?.versions||[];
 function measure(rows){
  const times=rows.map(r=>r.ms).filter(Number.isFinite),mem=rows.map(r=>r.peakKiB).filter(v=>v>0);
  return {ms:times.length===rows.length?Math.max(...times):null,kib:mem.length?Math.max(...mem):null,complete:mem.length===rows.length}
 }
 function record(i,src,rows,passed,total,cases){
  const id=sourceOf(lang(),i),versions=historyFor(id),prev=versions[0];
  const v={src,stamp:Date.now(),passed,total,...measure(rows)};
  if(cases){
   const normal=s=>String(s).trim().replace(/\s+/g,' ');
   v.marks=cases.map((t,j)=>rows[j]?.status==='ok'&&normal(rows[j].output)===normal(t.output));
   v.tags=cases.map((t,j)=>j?'숨은 테스트 '+j:'공개 예제')
  }
  const older=prev?.src===src?versions[1]:prev;
  const h={id,versions:older?[v,older]:[v]};
  S.history36=[h,...(S.history36||[]).filter(x=>x.id!==id)].slice(0,12);
  save()
 }
 function inspect(k,s){
  const c=Complex36.analyze(k,s),tips=Advice36.analyze(k,s);
  return {c,tips}
 }
 function metrics(c){
  return '<div class="metrics36"><div><small>시간 복잡도 추정</small><b>'+esc(c.time)+'</b></div><div><small>보조 공간 추정</small><b>'+esc(c.space)+'</b></div></div>'
 }
 function card(ctx){
  const {c,tips}=ctx.analysis,extra=ctx.editorial;
  const a=ctx.history?.length>1||!!ctx.previous;
  const title=ctx.ok?'통과한 코드 돌아보기':'코드 분석';
  return '<div class="r36"><div class="rhead36"><strong>'+title+'</strong><small>개선 제안 '+tips.length+'건</small></div>'+metrics(c)+
   '<p>'+esc(tips.length?tips[0].title:c.reason)+'</p><div class="rbuttons36">'+btn36('분석 근거','show(0)')+(tips.length?btn36('개선 전후','show(1)','accent36'):'')+(extra?btn36('풀이 비교','show(2)','accent36'):'')+(a?btn36(ctx.history?'제출 비교':'수정 비교','show(3)'):'')+'</div></div>'
 }
 function coach(k,area,source,data){
  const last=snapshots.get(k);
  if(last?.src!==source)snapshots.set(k,{src:source,previous:last?.src});
  const item=snapshots.get(k);
  const ctx={k,area,src:source,previous:item.previous,analysis:inspect(k,source),hasError:data?.rows?.some(r=>r.level==='error')||!!data?.error};
  active=ctx;
  const el=$('#coach-output');
  el.insertAdjacentHTML(ctx.hasError?'beforeend':'afterbegin',card(ctx));
  if(ctx.hasError)$('#coach-summary').insertAdjacentHTML('beforeend',' '+btn36('효율 분석','show(0)'));
 }
 function forget(k){snapshots.delete(k);if(active?.k===k)active=null}
 function attach(area,anchor,k,i=null){
  const host=document.createElement('div');host.className='review36';anchor.after(host);
  function render(force=false){
   if(!host.isConnected)return;
   const src=area.value,graded=i!==null,versions=graded?historyFor(sourceOf(k,i)):null;
   const last=versions?.[0],same=last&&last.src===src,ok=!!same&&last.total===last.passed;
   const editorial=ok&&Judge35.isExtra(i)?(BoardReview36.get(k,Judge35.get(i))||Editorial36.get(k,Judge35.get(i))):null;
   const ctx={k,area,src,history:versions,ok,editorial};
   active=ctx;
   if(src.trim()&&(force||same)){
    ctx.analysis=inspect(k,src);host.innerHTML=card(ctx);
   }else{
    host.innerHTML='<div class="rbuttons36">'+btn36('현재 코드 분석','check()')+(versions?.length>1?btn36('제출 비교','show(3)'):'')+'</div>'
   }
   if(graded&&versions.length)host.insertAdjacentHTML('beforeend','<small class="saved36">최근 12문제에서 서로 다른 제출 코드 2개씩 기기에 보관해요.</small>');
   ctx.render=render;
  }
  const onEdit=area.oninput;area.oninput=function(e){onEdit?.call(this,e);render()};
  host.refresh=render;render()
 }
 function refresh(){const host=$('.review36');host?.refresh?.(true)}
 function check(){if(!active?.area.value.trim())return toast('먼저 코드를 작성하세요.');active.render(true)}
 function jump(n){
  const a=active?.area;if(!a?.isConnected)return;
  modal.close();if(a.id==='coach-source')return Coach.jump(n);
  const lines=a.value.split('\n'),idx=Math.max(0,Math.min(lines.length-1,n-1));
  const start=lines.slice(0,idx).join('\n').length+(idx?1:0);
  a.focus();a.setSelectionRange(start,start+lines[idx].length);a.scrollTop=Math.max(0,(idx-3)*(parseFloat(getComputedStyle(a).lineHeight)||22))
 }
 const go=n=>Number.isInteger(n)&&n>0?btn36(n+'줄로 이동 ↗','jump('+n+')'):'';
 function rationale(ctx){
  const {c}=ctx.analysis;
  return (ctx.hasError?'<div class="warning36">먼저 진단 결과를 확인하세요. 오류가 있는 코드의 추정치는 달라질 수 있어요.</div>':'')+metrics(c)+
   '<div class="rhead36"><h3>시간이 늘어나는 이유</h3>'+go(c.line)+'</div><p>'+esc(c.reason)+'</p><h3>추가로 필요한 메모리</h3><p>'+esc(c.spaceReason)+'</p>'+
   (c.notes||[]).map(t=>'<p class="note36">'+esc(t)+'</p>').join('')+
   '<details><summary>복잡도 표기 읽는 법</summary><p>입력 크기 n이 100에서 200으로 늘어날 때 핵심 연산 횟수의 증가를 비교해 보세요.</p><div class="growth36">'+[['O(1)','일정','1 → 1'],['O(log n)','절반씩 줄이기','약 7 → 8'],['O(n)','한 번씩 처리','100 → 200'],['O(n²)','모든 쌍 검사','10,000 → 40,000']].map(r=>'<div>'+r.map(v=>'<span>'+v+'</span>').join('')+'</div>').join('')+'</div><p>표에 표시한 수는 대표 연산의 예시입니다. 실제 소요 시간은 기기, 언어와 입력에 따라 달라요.</p></details>'
 }
 function advice(ctx){
  const rows=ctx.analysis.tips;
  if(!rows.length)return '<p>현재 규칙에 해당하는 개선 패턴을 찾지 못했어요. 빈 입력, 최솟값과 최댓값, 중복된 값에서도 의도대로 동작하는지 확인하세요.</p>';
  return rows.map((r,j)=>'<section class="advice36"><div class="rhead36"><small>'+esc(r.category)+'　·　'+(j+1)+' / '+rows.length+'</small>'+go(r.line)+'</div><h3>'+esc(r.title)+'</h3><p>'+esc(r.why)+'</p><div class="pair36"><div><b>현재 코드</b>'+code(r.before)+'</div><div><b>개선 예시</b>'+code(r.after)+'</div></div>'+(r.caution?'<p class="note36">'+esc(r.caution)+'</p>':'')+'</section>').join('')
 }
 function editorial(ctx){
  const e=ctx.editorial;
  return '<h3>다른 풀이의 핵심</h3><p>'+esc(e.method)+'</p><div class="pair36"><div><b>내 제출 코드</b>'+code(ctx.src)+'</div><div><b>참고 풀이 · 의사 코드</b>'+code(e.example)+'</div></div><h3>참고 풀이의 비용</h3>'+metrics(e).replaceAll(' 추정','')+'<p>'+esc(e.reason)+'</p><p class="note36">두 풀이의 입력 범위와 자료구조가 같은지 확인하세요. 의사 코드는 아이디어를 설명하며 그대로 실행되지는 않아요.</p>'
 }
 const when=t=>new Date(t).toLocaleString('ko-KR');
 function compare(ctx){
  const pair=ctx.history,[b,a]=pair||[{src:ctx.src},{src:ctx.previous}];
  if(!a)return '<p>코드를 수정한 뒤 다시 검사하면 이전 버전과 비교할 수 있어요.</p>';
  const report=[a,b].map(v=>Complex36.analyze(ctx.k,v.src));
  const row=(name,x,y)=>'<tr><th>'+name+'</th><td>'+esc(x)+'</td><td>'+esc(y)+'</td></tr>';
  const fmt=(n,unit)=>Number.isFinite(n)?(+n.toFixed(1))+' '+unit:'측정 안 됨';
  const passed=v=>v.passed+' / '+v.total,full=pair&&a.passed===a.total&&b.passed===b.total&&a.total===b.total;
  return '<h3>'+(pair?'최근 서로 다른 제출 두 건':'최근 검사한 코드 두 건')+'</h3><table class="table36"><thead><tr><th>비교 항목</th><th>이전</th><th>최근</th></tr></thead><tbody>'+
   (pair?row('제출 시각',when(a.stamp),when(b.stamp))+row('테스트 통과',passed(a),passed(b)):'')+row('시간 추정',report[0].time,report[1].time)+row('보조 공간 추정',report[0].space,report[1].space)+
   (full?row('가장 긴 실행',fmt(a.ms,'ms'),fmt(b.ms,'ms'))+row('최대 메모리',...[a,b].map(v=>v.complete?fmt(v.kib/1024,'MiB'):'일부 측정 누락')):'')+'</tbody></table>'+
   (pair?'<p class="note36">'+(full?'각 제출의 테스트별 최댓값이에요. 런타임 시작을 포함하고 컴파일은 제외해요. 한 번의 측정만으로 성능 차이를 단정하기는 어려워요.':'두 제출이 같은 수의 테스트를 모두 통과하면 실행 시간과 메모리를 비교해요.')+'</p>':'')+
   '<h3>수정 전후 코드</h3>'+Diff43.html(a,b)+
   '<details><summary>두 코드 전체 보기</summary><div class="pair36"><div><b>이전</b>'+code(a.src)+'</div><div><b>최근</b>'+code(b.src)+'</div></div></details>'
 }
 function show(tab){
  const c=active;if(!c?.area.isConnected)return;
  if(tab!==3&&c.area.value!==c.src)return toast('코드가 바뀌었어요. 다시 분석하세요.');
  const names=['분석 근거','개선 전후','풀이 비교',c.history?'제출 비교':'수정 비교'];
  const tabs=names.map((name,j)=>{
   if(j===2&&!c.editorial||j===3&&!(c.previous||c.history?.length>1)||j!==3&&!c.analysis)return '';
   return '<button aria-pressed="'+(j===tab)+'" onclick="Review36.show('+j+')">'+name+'</button>'
  }).join('');
  popup(esc(labels[c.k]||c.k)+' · 코드 피드백','<div class="report36"><div class="tabs36">'+tabs+'</div>'+[rationale,advice,editorial,compare][tab](c)+'<p class="foot36">코드 패턴을 바탕으로 한 추정입니다. 원본은 변경되지 않아요.</p></div>');
  modal.querySelector('.dialogbody').scrollTop=0
 }
 return {attach,refresh,record,coach,forget,show,check,jump}
})();
