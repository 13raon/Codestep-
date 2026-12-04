// Workshop test cases are saved with the project. Raw process output is transient.
const Checks45=(()=>{
 const limit=8, chars=4000;
 let p, changed, job=null, serial=-2000000, lastRows=[], removed=null;
 const busy=()=>!!job;
 const suite=()=>p.checks45||{cases:[],marks:[]};
 const norm=s=>String(s??'').replace(/\r\n?/g,'\n').split('\n').map(x=>x.trimEnd()).join('\n').replace(/^\n+|\n+$/g,'');
 const button=(id,label,style='')=>'<button type="button" class="wbtn37 '+style+'" id="'+id+'">'+label+'</button>';
 function valid(project){
  const q=project?.checks45;
  if(q===undefined)return true;
  const text=(s,n)=>typeof s==='string'&&s.length<=n;
  return !!q&&typeof q==='object'&&!Array.isArray(q)&&Array.isArray(q.cases)&&q.cases.length<=limit&&
   q.cases.every(t=>t&&typeof t==='object'&&!Array.isArray(t)&&text(t.input,chars)&&text(t.output,chars)&&text(t.label,48))&&
   Array.isArray(q.marks)&&(q.marks.length===0||q.marks.length===q.cases.length)&&q.marks.every(v=>typeof v==='boolean')
 }
 function mount(project,onChanged){
  p=project;changed=onChanged;lastRows=[];removed=null;
  const host=$('#checks45');
  host.innerHTML='<details class="wpanel37" id="suite45"><summary>내 테스트 <span id="checkCount45"></span></summary>'+
   '<p>입력과 기대 출력을 저장하고 코드가 바뀔 때마다 다시 실행해 보세요. 줄 끝 공백과 맨 앞뒤 빈 줄은 무시합니다.</p>'+
   '<div id="cases45"></div><div id="checkBar45">'+button('addCase45','＋ 테스트 추가')+button('undoCase45','삭제 취소')+button('runCases45','전체 테스트 실행','solid37')+'</div>'+
   '<div role="status" id="checkStatus45"></div></details>';
  $('#addCase45').onclick=add;$('#runCases45').onclick=grade;$('#undoCase45').onclick=undo;
  render();if(job){$('#work37').inert=true;$('#suite45').open=true}
 }
 function open(){
  const details=$('#suite45');if(!details)return;
  details.open=true;details.scrollIntoView({block:'nearest'})
 }
 function render(){
  const {cases}=suite();
  $('#cases45').innerHTML=cases.length?cases.map((t,i)=>`<section>
   <div class="caseTop45"><input data-key="label" aria-label="테스트 ${i+1} 이름" value="${safe(t.label)}" placeholder="테스트 ${i+1}" maxlength="48"><b class="state45"></b>
   <button type="button" aria-label="테스트 ${i+1} 삭제" class="removeCase45">삭제</button></div>
   <div class="io45"><label>표준 입력<textarea data-key="input" spellcheck="false" maxlength="${chars}" rows="2" placeholder="입력이 없으면 비워 두세요."></textarea></label>
   <label>기대 출력<textarea data-key="output" spellcheck="false" maxlength="${chars}" rows="2" placeholder="출력이 없으면 비워 두세요."></textarea></label></div>
   <div class="actual45"></div></section>`).join(''):'<div class="emptyChecks45">첫 테스트를 추가하면 작업실의 표준 입력을 가져와요. 기대 출력은 직접 작성하세요.</div>';
  for(const [i,section] of Array.from($('#cases45').children).entries()){
   if(!cases[i])break;
   for(const el of section.querySelectorAll('[data-key]')){
    const key=el.dataset.key;el.value=cases[i][key];
    el.oninput=()=>{
     if(busy())return;
     cases[i][key]=el.value.slice(0,key==='label'?48:chars);
     if(key!=='label')invalidate();
     save();changed?.()
    }
   }
   section.querySelector('.removeCase45').onclick=()=>{
    if(busy())return;
    removed={i,item:cases.splice(i,1)[0]};update()
   }
  }
  $('#undoCase45').hidden=!removed;
  $('#addCase45').disabled=cases.length>=limit;
  $('#runCases45').disabled=!cases.length;
  results()
 }
 function update(){
  p.checks45.marks=[];lastRows=[];render();save();changed?.()
 }
 function add(){
  if(busy()||suite().cases.length>=limit)return;
  const {cases}=p.checks45??={cases:[],marks:[]};
  const copy=!cases.length&&p.input.length<=chars;
  cases.push({label:'',input:copy?p.input:'',output:''});removed=null;update();
  $('#cases45 section:last-child input').focus();
  if(cases.length===1&&!copy)$('#checkStatus45').textContent='작업실 입력이 4,000자를 넘어 빈 테스트를 만들었어요.'
 }
 function undo(){
  if(busy()||!removed)return;
  suite().cases.splice(removed.i,0,removed.item);removed=null;update()
 }
 function results(message=''){
  const {marks,cases}=suite();
  const summary=marks.length?marks.filter(Boolean).length+' / '+marks.length+' 통과':cases.length+' / '+limit+'개'+(cases.length?' · 미채점':'');
  $('#checkCount45').textContent=summary;
  $('#checkStatus45').textContent=message||(marks.length?summary+' · 버전을 저장하면 이 결과도 함께 기록돼요.':'');
  cases.forEach((t,i)=>{
   const el=$('#cases45').children[i],tag=el.querySelector('.state45'),actual=el.querySelector('.actual45');
   const v=marks[i],row=lastRows[i];
   tag.textContent=v===undefined?'':v?'✓ 통과':'× 실패';tag.classList.toggle('bad45',v===false);actual.replaceChildren();
   if(v===false){
    if(!row){actual.textContent='실제 출력을 확인하려면 테스트를 다시 실행하세요.';return}
    const label=document.createElement('strong'),out=document.createElement('pre');
    label.textContent=row.status==='ok'?'실제 출력':'실행 오류';
    out.textContent=String(row.output||row.error||(row.status==='ok'?'(출력 없음)':row.status||'실행 실패'));
    actual.append(label,out)
   }
  })
 }
 function invalidate(){
  if(!p?.checks45||!$('#suite45'))return;
  if(!suite().marks.length&&!$('#checkStatus45').textContent)return;
  p.checks45.marks=[];lastRows=[];results()
 }
 function grade(){
  if(busy()||!suite().cases.length)return;
  if(Workshop37.locked())return toast('실행 또는 디버깅을 먼저 마쳐 주세요.');
  if(!native)return toast('설치한 CodeStep에서 테스트를 실행할 수 있어요.');
  if(!p.files[p.entry].trim())return toast('시작 파일에 코드를 작성하세요.');
  const id=--serial;
  job={id,project:p};$('#work37').inert=true;
  results('테스트 '+suite().cases.length+'개 실행 중…');
  try{
   const inputs40=suite().cases.map(({input})=>input&&!input.endsWith('\n')?input+'\n':input);
   sendNative('project37',{id,lang:p.lang,files:p.files,entry:p.entry,inputs40})
  }catch{reply(id,{status:'error',output:'실행 요청을 보내지 못했어요. 다시 시도하세요.'})}
 }
 function reply(id,res){
  if(!job||id!==job.id)return;
  const project=job.project;job=null;
  if($('#work37'))$('#work37').inert=false;
  if(p!==project||!$('#suite45'))return;
  if(res?.status==='cancelled')return results('테스트를 취소했어요.');
  const q=suite();
  if(res?.status!=='batch'||res.rows?.length!==q.cases.length){
   lastRows=[];q.marks=[];save();changed?.();
   return results(res?.output||res?.error||'테스트 결과를 확인할 수 없어요.')
  }
  lastRows=res.rows;
  q.marks=q.cases.map((t,i)=>lastRows[i]?.status==='ok'&&norm(lastRows[i].output)===norm(t.output));
  save();changed?.();results();
  const target=$('#cases45 .bad45')?.closest('section')||$('#checkStatus45');
  target.scrollIntoView({block:'nearest'})
 }
 return {mount,busy,open,reply,valid,invalidate}
})();
