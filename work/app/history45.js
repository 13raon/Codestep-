// Snapshots contain plain source and test data, never the project or its previous snapshots.
const History45=(()=>{
 const limit=20,copy=x=>JSON.parse(JSON.stringify(x));
 let ctx,items,left,right;
 const model=()=>ctx.owner.history45||[];
 const button=(id,label,primary=false)=>'<button type="button" id="'+id+'" class="'+(primary?'save45':'')+'">'+label+'</button>';
 function snapshot(c,title,reason='',note='',auto=''){
  return {title,reason,note,auto,at:auto&&c.date?c.date:new Date().toISOString(),entry:c.entry||'',input:c.input||'',files:{...c.files},tests:copy(c.tests)}
 }
 function auto(c,title){
  const list=c.owner.history45??=[];
  if(!list.some(v=>v.auto===title))list.push(snapshot(c,title,c.reason||'배포에 성공한 시점의 코드와 평가 결과입니다.','',title));
  return true
 }
 function workshop(p){
  if(Workshop37.locked()||Checks45.busy())return;
  const tests=(p.checks45?.cases||[]).map((t,i)=>({...t,pass:p.checks45.marks[i]??null}));
  open({owner:p,name:p.name,files:p.files,entry:p.entry,input:p.input,tests,work:true})
 }
 function open(c){
  ctx=c;
  if(!model().length)return form();
  show()
 }
 const dateText=v=>v.at.length===10?v.at:new Date(v.at).toLocaleString('ko-KR',{dateStyle:'short',timeStyle:'short'});
 const summary=v=>!v.tests.length?'테스트 없음':v.tests.every(x=>x.pass===null)?'미채점':v.tests.filter(x=>x.pass).length+' / '+v.tests.length+' 통과';
 function shell(html){
  popup('버전 기록','<div id="versions45"><div class="vHead45"><b>'+safe(ctx.name)+'</b><span>저장한 버전 '+model().length+'개</span></div>'+html+'</div>')
 }
 function form(v=null){
  const old=!!v,all=model(),n=all.filter(x=>!x.auto).length;
  if(!old&&n>=limit)return toast('직접 저장한 버전이 20개예요. 필요 없는 버전을 먼저 삭제하세요.');
  const now=v||snapshot(ctx,'');
  shell(`<form id="snapshot45">
   <h3>${old?'기록 편집':'현재 버전 저장'}</h3>
   <p>${Object.keys(now.files).length}개 파일 · ${summary(now)}　${old?'코드와 테스트 결과는 그대로 유지됩니다.':'이 PC의 학습 기록에 함께 저장됩니다.'}</p>
   <label>버전 이름<input id="title45" required maxlength="60" placeholder="예: 할인 조건 수정" value="${safe(now.title)}"></label>
   <label>변경 이유<textarea id="reason45" rows="2" maxlength="1000" placeholder="어떤 문제를 해결하려고 했나요?">${safe(now.reason)}</textarea></label>
   <label>개발 회고<textarea id="note45" rows="3" maxlength="2000" placeholder="어떤 방법이 효과적이었나요? 다음에는 무엇을 바꿀까요?">${safe(now.note)}</textarea></label>
   <div class="vBar45">${button('cancel45',all.length?'기록으로':'취소')}<button class="save45" type="submit">${old?'수정 저장':'버전 저장'}</button></div>
  </form>`);
  $('#cancel45').onclick=()=>all.length?show():modal.close();
  $('#title45').focus();
  $('#snapshot45').onsubmit=e=>{
   e.preventDefault();
   const title=$('#title45').value.trim(),reason=$('#reason45').value.trim(),note=$('#note45').value.trim();
   if(!title){$('#title45').focus();return toast('버전 이름을 입력하세요.')}
   if(old)Object.assign(v,{title,reason,note});
   else (ctx.owner.history45??=[]).push(snapshot(ctx,title,reason,note));
   save();show(old?model().indexOf(v):undefined)
  }
 }
 function show(focus){
  const saved=model(),n=saved.length;
  if(!n)return form();
  items=[...saved,snapshot(ctx,'현재 작업')];
  const same=(a,b)=>a.entry===b.entry&&JSON.stringify(a.files)===JSON.stringify(b.files)&&JSON.stringify(a.tests)===JSON.stringify(b.tests);
  right=focus??(n>1&&same(items[n-1],items[n])?n-1:n);
  left=right>0?right-1:0;if(left===right)right=n;
  const opts=items.map((v,i)=>'<option value="'+i+'">'+(i<n?'#'+(i+1)+'　':'')+safe(v.title)+'</option>').reverse().join('');
  shell(`<div class="vBar45"><h3>변경 내용 비교</h3>${button('add45','＋ 현재 버전 저장',true)}</div>
    <div class="vSelect45"><label>기준 버전<select id="from45">${opts}</select></label><span>→</span><label>비교할 버전<select id="to45">${opts}</select></label></div>
    <div id="compare45" aria-live="polite"></div>
    <h3>저장한 버전</h3><div id="list45">${saved.map((v,i)=>`<article>
     <div class="vBar45"><b>#${i+1}　${safe(v.title)}</b><small>${v.auto?safe(v.auto)+' · ':''}${dateText(v)} · ${summary(v)}</small></div>
     ${v.reason?'<p><b>변경 이유</b>　'+safe(v.reason)+'</p>':''}${v.note?'<p><b>개발 회고</b>　'+safe(v.note)+'</p>':''}
     <div class="vTools45"><button data-compare="${i}">현재와 비교</button><button data-edit="${i}">회고 편집</button>
     ${ctx.work?'<button data-fork="'+i+'">새 프로젝트로 복원</button>':''}
     ${v.auto?'':'<button data-remove="'+i+'">삭제</button>'}</div></article>`).reverse().join('')}</div>
    <p>직접 저장한 버전은 프로젝트당 최대 20개입니다. 버전 기록과 회고는 GitHub에 자동으로 올라가지 않아요.</p>`);
  $('#add45').onclick=()=>form();
  const a=$('#from45'),b=$('#to45');
  function choose(){a.value=left;b.value=right;compare(items[left],items[right])}
  a.onchange=()=>{if(+a.value===right)right=left;left=+a.value;choose()};
  b.onchange=()=>{if(+b.value===left)left=right;right=+b.value;choose()};
  $('#list45').onclick=e=>{
   const d=e.target.dataset;
   if(d.edit!=null)form(saved[d.edit]);
   if(d.compare!=null){left=+d.compare;right=n;choose();modal.scrollTop=0;a.focus()}
   if(d.fork!=null)fork(saved[d.fork]);
   if(d.remove!=null)remove(+d.remove)
  };
  choose()
 }
 function testReport(a,b){
  const title='<div class="vBar45"><b>테스트 결과</b><span>'+summary(a)+' → '+summary(b)+'</span></div>';
  if(!a.tests.length&&!b.tests.length)return title+'<p>작업실의 ‘내 테스트’에서 입력과 기대 출력을 등록하면 버전별 결과를 비교할 수 있어요.</p>';
  // A changed test is a removal + addition, never a regression or a fix.
  const used=new Set(),rows=[];
  const mark=t=>!t?'없음':t.pass===null?'미채점':t.pass?'통과':'실패';
  function row(x,y){
   const change=!x?'추가':!y?'삭제':x.pass===false&&y.pass===true?'새로 통과':x.pass===true&&y.pass===false?'다시 실패':'';
   const name=(y||x).label||('테스트 '+(rows.length+1));
   const t=y||x;
   const label=ctx.work?'<details><summary>'+safe(name)+'</summary><b>입력</b><pre>'+safe(t.input||'(없음)')+'</pre><b>기대 출력</b><pre>'+safe(t.output||'(없음)')+'</pre></details>':'<span>'+safe(name)+'</span>';
   rows.push('<div class="vTest45">'+label+'<strong class="'+(change==='다시 실패'?'bad45':'')+'">'+change+'</strong><span>'+mark(x)+' → '+mark(y)+'</span></div>')
  }
  a.tests.forEach(x=>{
   const i=b.tests.findIndex((y,i)=>!used.has(i)&&x.input===y.input&&x.output===y.output);
   if(i>=0)used.add(i);
   row(x,b.tests[i])
  });
  b.tests.forEach((y,i)=>{if(!used.has(i))row(null,y)});
  return title+rows.join('')
 }
 function compare(a,b){
  const files=[...new Set([...Object.keys(a.files),...Object.keys(b.files)])];
  const changes=files.filter(f=>a.files[f]!==b.files[f]);
  const state=f=>!Object.hasOwn(a.files,f)?'추가':!Object.hasOwn(b.files,f)?'삭제':'수정';
  $('#compare45').innerHTML='<div class="vTests45">'+testReport(a,b)+'</div>'+
    (a.entry!==b.entry?'<p>시작 파일　'+safe(a.entry)+' → '+safe(b.entry)+'</p>':'')+
    (changes.length?'<div class="vBar45"><b>변경 파일 '+changes.length+'개</b><select aria-label="변경 파일" id="file45">'+changes.map((f,i)=>'<option value="'+i+'">'+state(f)+' · '+safe(f)+'</option>').join('')+'</select></div><div id="diff45"></div>':'<p class="vSame45">두 버전의 소스 코드가 같아요.</p>');
  if(changes.length){
   const pick=$('#file45');
   pick.onchange=()=>{
    const f=changes[+pick.value];
    $('#diff45').innerHTML=Diff43.html({src:a.files[f]??''},{src:b.files[f]??''})
   };
   pick.onchange()
  }
 }
 function remove(i){
  const v=model()[i];if(!v||v.auto)return;
  shell('<h3>저장한 버전을 삭제할까요?</h3><p>‘'+safe(v.title)+'’의 코드 사본과 회고가 삭제됩니다. 현재 작업은 유지됩니다.</p><div class="vBar45">'+button('cancel45','취소')+button('remove45','버전 삭제')+'</div>');
  $('#cancel45').onclick=()=>show();
  $('#remove45').onclick=()=>{model().splice(i,1);save();if(model().length)show();else modal.close()}
 }
 function fork(v){
  const w=S.workshop37;
  const base=ctx.name.slice(0,20)+' 복원';
  let name=base,i=1;
  while(w.projects.some(x=>x.name===name))name=base+' '+(++i);
  const p=Workshop37.make(ctx.owner.lang,name,true);
  Object.assign(p,{files:{...v.files},entry:v.entry,current:v.entry,input:v.input});
  if(v.tests.length)p.checks45={cases:v.tests.map(({label,input,output})=>({label,input,output})),marks:v.tests.every(t=>t.pass!==null)?v.tests.map(t=>t.pass):[]};
  w.index=w.projects.push(p)-1;save();modal.close();Workshop37.mount();toast('새 프로젝트로 복원했어요. 원래 프로젝트도 그대로 있어요.')
 }
 function valid(state,workshop){
  const obj=x=>x&&typeof x==='object'&&!Array.isArray(x),str=(x,n)=>typeof x==='string'&&x.length<=n;
  function check(p,work){
   if(!obj(p))return false;
   if(work&&p.checks45!==undefined&&!Checks45.valid(p))return false;
   if(p.history45===undefined)return true;
   const list=p.history45,seen=new Set();
   if(!Array.isArray(list)||list.length>limit+2)return false;
   for(const v of list){
    if(!obj(v)||!str(v.title,60)||!v.title.trim()||!str(v.reason,1000)||!str(v.note,2000)||!str(v.at,32)||!Number.isFinite(Date.parse(v.at))||!str(v.entry,150)||!str(v.input,64000)||!obj(v.files)||!Array.isArray(v.tests)||v.tests.length>(work?8:16))return false;
    if(!['','배포 1','배포 2'].includes(v.auto)||v.auto&&(work||seen.has(v.auto)))return false;
    if(v.auto)seen.add(v.auto);
    if(Object.keys(v.files).length>30||!Object.entries(v.files).every(([n,s])=>str(n,150)&&str(s,1000000)))return false;
    if(!v.tests.every(t=>obj(t)&&str(t.label,200)&&str(t.input,4000)&&str(t.output,4000)&&(t.pass===null||typeof t.pass==='boolean')))return false;
    if(work){
     workshop({index:0,projects:[{lang:p.lang,name:v.title,input:v.input,entry:v.entry,current:v.entry,files:v.files,breakpoints:{}}]});
     if(v.tests.some(t=>t.label.length>48)||!v.tests.every(t=>(t.pass===null)===(v.tests[0].pass===null)))return false
    }
   }
   return list.length-seen.size<=limit
  }
  return (state.workshop37?.projects??[]).every(p=>check(p,true))&&Object.values(state.capstone40??{}).every(p=>check(p,false))
 }
 return {open,auto,workshop,valid}
})();
