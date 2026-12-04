const Backup39=(()=>{
 let busy='',candidate=null;
 const fields={xp:'누적 XP',days:'학습한 날',lessons:'완료 레슨',labs:'유닛 과제',projects:'프로젝트',circuits:'저장한 회로',capstones:'종합 프로젝트'};
 const button=(label,act,cl='')=>'<button type="button" class="b39button '+cl+'" onclick="Backup39.'+act+'">'+label+'</button>';
 const prior=KEY+'-previous39';
 function info(state,other){
  const a=Archive39.summarize(state),b=other&&Archive39.summarize(other);
  const num=n=>Number(n).toLocaleString('ko-KR');
  return b?'<table class="b39table"><thead><tr><th>항목</th><th>현재 PC</th><th>복원 후</th></tr></thead><tbody>'+Object.entries(fields).map(([k,v])=>'<tr><th>'+v+'</th><td>'+num(a[k])+'</td><td>'+num(b[k])+'</td></tr>').join('')+'</tbody></table>':
   '<div class="b39stats">'+Object.entries(fields).map(([k,v])=>'<div><small>'+v+'</small><b>'+num(a[k])+'</b></div>').join('')+'</div>'
 }
 function hub(note='',bad=false){
  if(piWindow)return toast('메인 창의 설정에서 이용할 수 있어요.');
  if(busy)return;
  candidate=null;
  popup('백업 및 복원','<div class="b39">'+(note?'<p role="status" class="'+(bad?'b39bad':'b39ok')+'">'+safe(note)+'</p>':'')+
   '<p>Linux와 Windows에서 같은 백업 파일을 사용할 수 있어요. 이 PC의 모든 과정과 작성한 코드를 한 파일에 담습니다.</p>'+info(S)+
   '<div class="b39buttons">'+button('백업 파일 저장',"request('export')",'primary39')+button('백업 불러오기',"request('import')")+'</div>'+
   '<div class="b39rollback"><b>복원 직전 기록</b><p>복원할 때마다 직전 기록 한 건을 이 PC에 보관해요.</p>'+button('이전 기록 확인',"request('previous')")+'</div>'+
   '<small>백업은 암호화되지 않은 JSON 파일입니다. 코드에 개인 정보가 있는지 확인하고, 직접 만든 파일만 불러오세요. 파일 크기는 최대 64 MiB입니다.</small></div>')
 }
 function failure(err){busy='';hub(err?.message||'파일을 읽지 못했어요. 백업 파일을 다시 확인해 주세요.',true)}
 function wait(op){
  busy=op;
  popup('백업 및 복원','<div class="b39"><p role="status">'+({export:'백업 파일을 준비하고 있어요.',import:'백업 파일을 확인하고 있어요.',previous:'복원 전 기록을 읽고 있어요.',restore:'기록을 복원하고 있어요.'})[op]+'</p></div>');
  modal.querySelector('.x').disabled=true
 }
 // The main desktop hosts use their own file dialogs. A local browser can run the same UI.
 async function browser(op,text){
  if(op==='export'){
   const url=URL.createObjectURL(new Blob([text],{type:'application/json'})),a=document.createElement('a');
   a.download='CodeStep-'+date()+'.json';a.href=url;a.click();setTimeout(()=>URL.revokeObjectURL(url),30000);
   return reply({op,status:'ok',filename:a.download})
  }
  if(op==='previous'){
   const raw=localStorage.getItem(prior);if(!raw)throw Error('복원 전 기록이 아직 없어요.');
   return reply({op,status:'ok',text:raw})
  }
  if(op==='import'){
   const f=document.createElement('input');f.type='file';f.accept='.json,application/json';
   f.oncancel=()=>reply({op,status:'cancelled'});
   f.onchange=async()=>{try{const file=f.files[0];if(!file)return f.oncancel();
    if(file.size>64*1024*1024)throw Error('64 MiB 이하인 백업 파일을 선택하세요.');
    await reply({op,status:'ok',text:await file.text(),filename:file.name})
   }catch(e){failure(e)}};
   f.click();return
  }
  const old=localStorage.getItem(prior);
  try{localStorage.setItem(prior,JSON.stringify(S));localStorage.setItem(KEY,JSON.stringify(candidate.state))}
  catch(e){if(old===null)localStorage.removeItem(prior);else localStorage.setItem(prior,old);throw Error('저장 공간이 부족해 복원을 중단했어요.')}
  return reply({op,status:'ok'})
 }
 async function request(op){
  if(busy||piWindow||!['export','import','previous'].includes(op))return;
  wait(op);
  try{
   const text=op==='export'?await Archive39.encode(S):undefined;
   if(native)sendNative('backup39',{op,text});else await browser(op,text)
  }catch(e){failure(e)}
 }
 function preview(){
  const r=candidate,back=r.previous;
  popup(back?'복원 직전 기록 확인':'백업 내용 확인','<div class="b39"><p><b>'+safe(back?'이 PC에 보관한 이전 기록':r.filename)+'</b>'+
   (back?'':'<br>CodeStep '+safe(r.version)+'　·　'+safe(new Date(r.created).toLocaleString('ko-KR')))+'</p>'+info(S,r.state)+
   '<p class="b39bad">현재 진도, 프로젝트, 회로, 설정 전체가 선택한 기록으로 교체됩니다. 복원 직전 기록은 한 건만 유지돼요.</p>'+
   '<label class="b39agree"><input type="checkbox" id="agree39">현재 기록을 교체하는 데 동의합니다.</label><div class="b39buttons">'+button('취소','hub()')+button('전체 복원','restore()','primary39')+'</div></div>');
  const go=modal.querySelector('.primary39');go.disabled=true;$('#agree39').onchange=e=>go.disabled=!e.target.checked
 }
 async function restore(){
  if(piWindow||busy||!candidate||!$('#agree39')?.checked)return;
  wait('restore');
  try{if(native)sendNative('restore39',{state:candidate.state});else await browser('restore')}catch(e){failure(e)}
 }
 async function reply({op,status,text,filename,error}){
  if(!busy||op!==busy)return;
  try{
   if(status==='cancelled'){busy='';return hub()}
   if(status!=='ok')throw Error(error||'작업을 완료하지 못했어요.');
   if(op==='export'){busy='';return hub((native?'저장 완료 · ':'다운로드 요청 · ')+filename)}
   if(op==='restore'){
    const next=candidate.state;busy='';candidate=null;
    modal.close();session=null;editor=null;page='learn';todayKey=date();
    window.restoreProgress(next);scrollTo(0,0);
    return hub('복원했어요. 아래에서 새 기록을 확인하세요.')
   }
   if(op==='previous'){
    let raw;try{raw=JSON.parse(text)}catch{throw Error('이전 기록을 읽을 수 없어요.')}
    Archive39.validate(raw);candidate={state:raw,previous:true}
   }else candidate={...await Archive39.decode(text),filename};
   busy='';preview()
  }catch(e){failure(e)}
 }
 modal.addEventListener('cancel',e=>{if(busy)e.preventDefault()});
 modal.addEventListener('close',()=>{if(!busy&&!modal.open)candidate=null});
 window.backupReply39=reply;
 return {hub,request,restore}
})();
