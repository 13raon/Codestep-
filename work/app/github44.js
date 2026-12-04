// GitHub account data and the last receipt live only in this window.
// The native side confirms the destination and rechecks ownership before sending files.
const Github44=(()=>{
 let sequence=0,pending=null,account=null,receipt=null;
 const external=new Set();
 const active=()=>modal.open&&$('#gh44');
 const button=(id,text,solid=false)=>'<button id="'+id+'" class="'+(solid?'primary44':'')+'">'+text+'</button>';
 function show(body){
  popup('GitHub 연동','<div id="gh44">'+body+'</div>');
  if($('#ghBack44'))$('#ghBack44').onclick=()=>home();
  if($('#ghEdit44'))$('#ghEdit44').onclick=()=>modal.close()
 }
 function link(url){
  if(!native)return;
  const id=++sequence;external.add(id);
  try{sendNative('github44',{id,op:'open',url})}
  catch{external.delete(id);$('#ghLink44').textContent='브라우저에서 직접 열어 주세요. '+url}
 }
 function status(text){
  show('<div role="status" class="ghNote44">'+safe(text)+'</div><p>창을 닫아도 요청은 계속됩니다. 결과는 GitHub 연동에서 다시 확인할 수 있어요.</p>')
 }
 function request(op,params={}){
  if(pending||!native)return;
  const id=++sequence;
  pending={id,op,repo:params.repo,count:Object.keys(params.files||{}).length};
  status(op==='repos'?'GitHub 계정과 저장소를 확인하고 있어요.':'최종 확인 후 새 브랜치에 올립니다. 완료될 때까지 앱을 열어 두세요.');
  try{sendNative('github44',{id,op,...params})}
  catch{window.githubReply44([id,{status:'error',message:'요청을 보낼 수 없어요. 앱을 다시 시작해 주세요.'}])}
 }
 // Desktop Windows builds expose the Electron bridge. GTK uses WebKit.
 const win=!!window.codeStepHost;
 const platform=win?'Windows':'Ubuntu · Debian',terminal=win?'PowerShell':'터미널';
 const commands=[win?'winget install --id GitHub.cli --source winget':'sudo apt install gh',
  'gh auth login --web --hostname github.com','gh auth status'];
 let step=0;
 function guide(){
  return `<details id="ghSteps441" ${account?'':'open'}><summary>처음 연결하기 · ${platform}</summary>
    <div class="ghSteps441">${['설치','로그인','연결 확인'].map((s,i)=>'<button data-step="'+i+'">'+(i+1)+'. '+s+'</button>').join('')}</div>
    <section id="ghBody441" aria-live="polite"></section>
    <span id="ghLink44" role="status"></span>
   </details>`
 }
 function renderStep(i){
  step=i;
  const tabs=$('#ghSteps441').querySelectorAll('[data-step]');
  tabs.forEach((tab,j)=>{
   tab.setAttribute('aria-pressed',String(i===j));
   tab.onclick=()=>renderStep(j)
  });
  const intro=[
   (win?'시작 메뉴에서 <b>PowerShell</b>을 검색해 여세요.':'<b>Ctrl + Alt + T</b>로 터미널을 여세요.')+' 아래 명령어를 붙여넣고 Enter를 눌러 GitHub CLI를 설치하세요.',
   '<b>'+terminal+'</b>에서 아래 명령어를 실행하세요. CodeStep 안의 프로젝트 터미널에서는 실행할 수 없어요.',
   '<b>'+terminal+'</b>에서 아래 명령어로 로그인한 계정을 확인하세요.'
  ];
  const after=[
   '<p>설치가 끝나면 '+terminal+' 창을 닫고 다시 여세요. CodeStep도 완전히 종료한 뒤 다시 열고 <b>GitHub 연동 → 2. 로그인</b>을 누르세요.</p>'+
    '<p>'+(win?'winget을 찾을 수 없다면 공식 설치 파일을 사용하세요.':'gh 패키지를 찾을 수 없다면 공식 Linux 설치 안내를 확인하세요.')+'</p>'+button('ghGuide44','GitHub CLI 공식 설치 안내 ↗'),
   '<ol><li>통신 방식을 물으면 <b>HTTPS</b>를 선택하세요. Git 인증 여부가 나오면 Y를 누르고 Enter를 누르세요.</li>'+
    '<li>표시된 일회용 코드를 복사한 뒤 Enter를 눌러 브라우저를 여세요.</li>'+
    '<li>GitHub에 로그인하고 본인이 시작한 기기 인증 화면에만 코드를 입력하세요. <b>Authorize GitHub CLI</b>를 선택해 승인하세요.</li></ol>',
   '<p><b>Logged in to github.com</b>과 내 계정이 보이면 아래 <b>'+(account?'계정 · 목록 새로고침':'내 저장소 불러오기')+'</b>를 누르세요. 다른 계정이라면 '+terminal+'에서 <b>gh auth switch</b>로 바꿀 수 있어요.</p>'+
    '<p>로그인되지 않았다면 2단계로 돌아가세요. gh 명령을 찾을 수 없으면 1단계에서 설치 후 앱과 '+terminal+'을 다시 여세요.</p>'
  ];
  $('#ghBody441').innerHTML=`<p>${intro[i]}</p>
   <div class="ghCmd441"><code id="ghCode441" tabindex="0">${commands[i]}</code>${button('ghCopy441','복사')}</div>
   <span role="status" id="ghCopied441"></span>${after[i]}
   ${i<2?'<div class="ghNext441">'+button('ghNext441',i===0?'설치했어요 · 로그인 방법 ›':'로그인했어요 · 연결 확인 ›')+'</div>':''}`;
  $('#ghLink44').textContent='';
  if(i===0){
   $('#ghGuide44').disabled=!native;
   $('#ghGuide44').onclick=()=>link('https://cli.github.com/')
  }
  if(i<2)$('#ghNext441').onclick=()=>{renderStep(i+1);tabs[i+1].focus()};
  $('#ghCopy441').onclick=async()=>{
   const msg=$('#ghCopied441'),code=$('#ghCode441');
   try{
    if(!navigator.clipboard?.writeText)throw Error();
    await navigator.clipboard.writeText(commands[i]);
    msg.textContent='복사했어요. '+terminal+'에 붙여넣으세요.'
   }catch{
    if(!code.isConnected)return;
    const range=document.createRange(),selection=window.getSelection();
    range.selectNodeContents(code);selection.removeAllRanges();selection.addRange(range);
    msg.textContent='명령어를 선택했어요. Ctrl + C로 복사하세요.'
   }
  }
 }
 function home(message=''){
  const ready=$('.item42'),repos=account?.repos||[];
  show(`<p>담은 프로젝트와 소개를 내 GitHub 저장소의 새 브랜치에 올립니다. 기본 브랜치는 그대로 유지돼요.</p>
   ${lang()==='github'?button('ghRead473','게시 가이드 읽기 →'):''}
   ${message?'<div class="ghWarn44" role="alert">'+safe(message)+'</div>':''}
   ${native?'':'<div class="ghWarn44">설치된 CodeStep 앱에서 연결할 수 있어요.</div>'}
   ${account?'':guide()}
   <div class="ghBar44"><strong>${account?'@'+safe(account.login):'GitHub CLI 계정'}</strong>${button('ghConnect44',account?'계정 · 목록 새로고침':'내 저장소 불러오기',!account)}</div>
   ${account?(repos.length?`<label>저장소 선택<select id="ghRepo44"><option value="">올릴 저장소를 고르세요</option>${repos.map((r,i)=>'<option value="'+i+'">'+(r.private?'비공개':'공개')+' · '+safe(r.name)+'</option>').join('')}</select></label>`:'<p>올릴 수 있는 저장소가 없어요. GitHub에서 New repository를 누르고 Add README를 켜서 개인 저장소를 만든 뒤 목록을 새로고침하세요.</p>'):''}
   ${account?guide():''}
   ${account&&repos.length?'<p>저장소를 선택한 뒤 <b>전송할 파일 확인</b>에서 내용을 검토하세요. 마지막으로 게시를 승인해야 파일이 올라갑니다.</p>':''}
   ${ready?'':'<div class="ghNote44">포트폴리오의 ‘내 프로젝트’에서 올릴 항목을 먼저 선택하세요.</div>'}
   <div class="ghBar44">${button('ghEdit44',ready?'포트폴리오 편집':'프로젝트 선택하기')}${repos.length?button('ghPreview44','전송할 파일 확인',true):''}</div>
   ${receipt?button('ghLast44','최근 업로드 결과 보기　›'):''}`);
  if($('#ghRead473'))$('#ghRead473').onclick=()=>menuNav('publishGuide');
  $('#ghConnect44').disabled=!native;$('#ghConnect44').onclick=()=>request('repos');
  renderStep(step);
  if(receipt)$('#ghLast44').onclick=done;
  if(!repos.length)return;
  const select=$('#ghRepo44'),next=$('#ghPreview44');
  next.disabled=true;select.onchange=()=>next.disabled=!ready||select.value==='';
  next.onclick=()=>{
   const bundle=Portfolio42.build();
   if(!bundle){modal.close();return}
   preview(repos[Number(select.value)],bundle)
  }
 }
 function preview(repo,{keys,out,bytes}){
  show(`<div class="ghNote44"><strong>${safe(repo.name)} · ${repo.private?'비공개':'공개'}</strong><br>${safe(repo.branch)} 기준으로 새 브랜치와 폴더를 만듭니다.</div>
   <label>전송할 파일 ${keys.length}개 · ${(bytes/1024).toFixed(1)} KiB<select id="ghPath44">${keys.map(k=>'<option>'+safe(k)+'</option>').join('')}</select></label>
   <pre id="ghRaw44" tabindex="0"></pre>
   <div class="ghWarn44">${repo.private?'저장소 접근 권한이 있는 사람이 볼 수 있어요.':'공개 저장소이므로 누구나 파일을 볼 수 있어요.'} 소개와 코드에 개인정보나 비밀 키가 없는지 확인하세요.</div>
   <label class="ghConsent44"><input type="checkbox" id="ghCheck44">저장소의 공개 범위와 전송할 파일을 확인했어요.</label>
   <div class="ghBar44">${button('ghBack44','저장소 다시 선택')}${button('ghPublish44','새 브랜치에 올리기',true)}</div>`);
  const path=$('#ghPath44'),raw=$('#ghRaw44'),check=$('#ghCheck44'),publish=$('#ghPublish44');
  path.value='README.md';path.onchange=()=>{raw.textContent=out[path.value];raw.scrollTop=0};path.onchange();
  publish.disabled=true;check.onchange=()=>publish.disabled=!check.checked;
  publish.onclick=()=>{if(check.checked)request('publish',{repo:repo.name,login:account.login,private:repo.private,files:out})}
 }
 function done(){
  const {repo,count,url,branch,folder}=receipt;
  show(`<div role="status" class="ghNote44"><strong>파일 ${count}개 업로드 완료</strong><br>${safe(repo)}</div>
   <p>새 브랜치 <b>${safe(branch)}</b>의 <b>${safe(folder)}</b> 폴더에 저장했어요. 기본 브랜치에 합치려면 GitHub에서 변경 사항을 검토하고 풀 리퀘스트를 만드세요.</p>
   <code>${safe(url)}</code><span id="ghLink44" role="status"></span>
   <div class="ghBar44">${button('ghBack44','저장소 목록')}${button('ghResult44','GitHub에서 보기 ↗')}${button('ghDraft47','PR 초안 작성',true)}</div>`);
  $('#ghDraft47').onclick=draft;
  $('#ghResult44').onclick=()=>link(url)
 }
 // Keep drafts out of browser URLs and history. Only the comparison address is opened.
 function draft(){
  const {repo,base,branch,folder,count}=receipt;
  const simple=base&&base.split('/').every(s=>/^[A-Za-z0-9_-]+(?:\.[A-Za-z0-9_-]+)*$/.test(s));
  const compare='https://github.com/'+repo+'/compare'+(simple?'/'+base+'...'+branch:'');
  const text=receipt.draft??={title:'CodeStep 포트폴리오 추가',body:'## 변경 내용\n'+folder+' 폴더에 포트폴리오 파일 '+count+'개를 추가합니다.\n\n## 변경 이유\n\n\n## 테스트 방법과 결과\n\n\n## 검토 요청 사항\n'};
  show(`<div class="ghNote44"><strong>풀 리퀘스트 초안 · ${safe(repo)}</strong><br>기준(base)　${safe(base||'기본 브랜치')}<br>변경(compare)　${safe(branch)}</div>
   <p>제목과 본문을 작성해 각각 복사하세요. 초안은 이 창에서 다음 업로드 전까지 유지되며 GitHub로 자동 전송되지 않아요.</p>
   <div class="draft47"><div class="ghBar44"><label for="ghTitle47">제목</label>${button('copyTitle47','제목 복사')}</div>
   <input id="ghTitle47" maxlength="200" autocomplete="off">
   <div class="ghBar44"><label for="ghBody47">본문 · Markdown</label>${button('copyBody47','본문 복사')}</div>
   <textarea id="ghBody47" rows="8" maxlength="12000" spellcheck="false"></textarea>
   <span id="ghCopyStatus47" role="status"></span></div>
   <p>GitHub 비교 화면에서 ${simple?'두 브랜치와 변경 파일을 확인하세요.':'위의 기준 브랜치와 변경 브랜치를 선택하고 파일을 확인하세요.'} <b>Create pull request</b>를 눌러 작성 화면에 붙여넣고, 최종 등록은 GitHub에서 직접 진행하세요.</p>
   <details><summary>비교 주소 보기</summary><code>${safe(compare)}</code></details><span id="ghLink44" role="status"></span>
   <div class="ghBar44">${button('receipt47','업로드 결과')}${button('compare47','GitHub에서 비교 ↗',true)}</div>`);
  for(const [name,field,copy,label] of [['title','#ghTitle47','#copyTitle47','제목'],['body','#ghBody47','#copyBody47','본문']]){
   const el=$(field),btn=$(copy),msg=$('#ghCopyStatus47');
   el.value=text[name];el.oninput=()=>{text[name]=el.value;btn.disabled=!el.value.trim();msg.textContent=''};el.oninput();
   btn.onclick=async()=>{
    try{await navigator.clipboard.writeText(el.value);msg.textContent=label+'을 복사했어요.'}
    catch{el.focus();el.select();msg.textContent=label+'을 선택했어요. Ctrl + C로 복사하세요.'}
   }
  }
  $('#receipt47').onclick=done;
  $('#compare47').onclick=()=>link(compare)
 }
 window.githubReply44=([id,result])=>{
  if(id<0)return Search471.reply(id,result);
  if(external.delete(id)){
   if(result.status!=='ok'&&active()&&$('#ghLink44'))$('#ghLink44').textContent=result.message||'주소를 복사해 브라우저에서 열어 주세요.';
   return
  }
  if(!pending||pending.id!==id)return;
  const {op,repo,count}=pending;pending=null;
  if(op==='repos')account=result.status==='ok'?{login:result.login,repos:result.repos}:null;
  if(result.status!=='ok'){
   const message=result.status==='cancelled'?'업로드를 취소했어요.':result.message||'연결을 확인하고 다시 시도하세요.';
   if(op==='repos'){if(message.includes('설치'))step=0;else if(message.includes('로그인'))step=1}
   if(active())home(message);else toast(message);
   return
  }
  if(op==='publish'){
   receipt={repo,count,url:result.url,branch:result.branch,folder:result.folder,base:result.base||account?.repos.find(r=>r.name===repo)?.branch};
   if(active())done();else toast('GitHub에 올렸어요. GitHub 연동에서 결과를 확인하세요.')
  }else if(active())home()
 };
 function open(){
  if(!$('#folio42'))return;
  if(pending)return status(pending.op==='repos'?'저장소를 확인하고 있어요.':'업로드를 진행하고 있어요.');
  home()
 }
 return {open}
})();
