'use strict';
const {app,BrowserWindow,ipcMain,dialog,session,shell}=require('electron');
const path=require('node:path'), fs=require('node:fs'), {spawn}=require('node:child_process'), readline=require('node:readline'), {pathToFileURL}=require('node:url');
const home=path.resolve(__dirname,'../..'), page=path.join(__dirname,'app','index.html'), url=pathToFileURL(page).href;
const python=process.platform==='win32'?path.join(home,'python','python.exe'):'/usr/bin/python3';
const kits=JSON.parse(fs.readFileSync(path.join(home,'kits31.json'),'utf8'));
let main,child,progress;
const views=new Map();
function reply(v,name,...args){if(!v.win.isDestroyed()&&v.win.webContents.getURL()===url)v.win.webContents.send('codestep:reply',name,args)}
function warn(v,m){reply(v,'toast',m)}
function load(v){
 let state=null;
 try{if(fs.existsSync(progress))state=JSON.parse(fs.readFileSync(progress,'utf8'))}
 catch{try{fs.renameSync(progress,progress+'.invalid-'+Date.now())}catch{v.readOnly=true}warn(v,'기존 진도 파일을 읽지 못했어요. 원본을 보존합니다.')}
 reply(v,'restoreProgress',state,v.dest)
}
function save(v,state){
 if(v.readOnly||!state||typeof state.courses!=='object'||typeof state.xp!=='number')return;
 const tmp=progress+'.tmp';
 try{fs.writeFileSync(tmp,JSON.stringify(state),{encoding:'utf8',mode:0o600});fs.renameSync(tmp,progress)}
 catch{warn(v,'진도를 저장하지 못했어요. 디스크 공간과 쓰기 권한을 확인하세요.')}
}
const backupLimit=64*1024*1024;
const previous39=()=>path.join(path.dirname(progress),'before-restore39.json');
function writeAtomic39(file,bytes){
 const tmp=path.join(path.dirname(file),'.codestep-'+require('node:crypto').randomUUID()+'.tmp');
 const fd=fs.openSync(tmp,'wx',0o600);
 try{
  try{fs.writeFileSync(fd,bytes);fs.fsyncSync(fd)}finally{fs.closeSync(fd)}
  fs.renameSync(tmp,file)
 }catch(error){try{fs.unlinkSync(tmp)}catch{}throw error}
}
function read39(file){
 const fd=fs.openSync(file,'r');
 try{
  const stat=fs.fstatSync(fd);
  if(!stat.isFile()||stat.size>backupLimit)throw RangeError();
  const bytes=Buffer.alloc(stat.size);let offset=0;
  while(offset<bytes.length){
   const n=fs.readSync(fd,bytes,offset,bytes.length-offset,null);
   if(!n)throw Error('incomplete');
   offset+=n
  }
  if(fs.readSync(fd,Buffer.alloc(1),0,1,null))throw RangeError();
  return bytes
 }finally{fs.closeSync(fd)}
}
function protected39(file){
 // Resolve the containing directory, including Windows directory junctions.
 const parent=fs.realpathSync.native(path.dirname(file));
 for(const root of [home,path.dirname(progress)]){
  const rel=path.relative(fs.realpathSync.native(root),parent);
  if(!path.isAbsolute(rel)&&rel!=='..'&&!rel.startsWith('..'+path.sep))return true
 }
 return false
}
function backup39(v,q){
 const op=q.action==='restore39'?'restore':q.op;
 const send=(status,fields={})=>reply(v,'backupReply39',{op,status,...fields});
 const fail=error=>send('error',{error});
 if(v.dest)return fail('메인 창에서 백업과 복원을 실행해 주세요.');
 if(v.busy||v.debug37||v.sim)return fail('실행 중인 작업을 마친 후 다시 시도해 주세요.');
 const filters=[{name:'CodeStep 백업',extensions:['json']}];
 try{
  if(op==='export'){
   if(typeof q.text!=='string')return fail('저장할 백업 내용을 확인해 주세요.');
   if(Buffer.byteLength(q.text)>backupLimit)throw RangeError();
   const chosen=dialog.showSaveDialogSync(v.win,{title:'CodeStep 백업 저장',defaultPath:'CodeStep-'+new Date().toISOString().slice(0,10)+'.json',filters,properties:['showOverwriteConfirmation']});
   if(!chosen)return send('cancelled');
   const file=/\.json$/i.test(chosen)?chosen:chosen+'.json';
   if(protected39(file))return fail('CodeStep 설치 및 데이터 폴더 밖에 백업을 저장해 주세요.');
   // The Windows save picker confirms replacement of its selected name.
   // If we added the extension, the final name still needs confirmation.
   if(file!==chosen&&fs.existsSync(file)&&dialog.showMessageBoxSync(v.win,{type:'question',buttons:['취소','덮어쓰기'],defaultId:0,cancelId:0,message:path.basename(file)+' 파일을 덮어쓸까요?'})!==1)return send('cancelled');
   writeAtomic39(file,q.text);return send('ok',{filename:path.basename(file)})
  }
  if(op==='import'||op==='previous'){
   const file=op==='previous'?previous39():dialog.showOpenDialogSync(v.win,{title:'CodeStep 백업 열기',filters,properties:['openFile']})?.[0];
   if(!file)return send('cancelled');
   if(op==='previous'&&!fs.existsSync(file))return fail('복원 전 기록이 아직 없어요.');
   const text=new TextDecoder('utf-8',{fatal:true}).decode(read39(file));
   return send('ok',{text,filename:path.basename(file)})
  }
  if(q.action==='restore39'){
   if(v.readOnly)return fail('현재 진도 파일에 쓸 수 없어요. 파일 권한을 확인해 주세요.');
   if(!q.state?.courses||typeof q.state.courses!=='object'||Array.isArray(q.state.courses)||!Number.isFinite(q.state.xp))return fail('복원할 학습 기록을 확인해 주세요.');
   const next=JSON.stringify(q.state);
   if(Buffer.byteLength(next)>backupLimit)throw RangeError();
   if(fs.existsSync(progress))writeAtomic39(previous39(),read39(progress));
   writeAtomic39(progress,next);return send('ok')
  }
  return fail('지원하지 않는 백업 요청이에요.')
 }catch(error){
  if(error instanceof RangeError)return fail('백업은 64 MiB 이하의 파일만 지원해요.');
  if(error.code==='ERR_ENCODING_INVALID_ENCODED_DATA')return fail('UTF-8 형식의 JSON 백업을 선택하세요.');
  return fail(op==='restore'?'복원하지 못했어요. 이전 기록은 그대로 유지됩니다.':'백업 파일을 처리하지 못했어요. 파일 권한과 디스크 공간을 확인해 주세요.')
 }
}
async function github44(v,q){
 const send=result=>reply(v,'githubReply44',[q.id,result]);
 const fail=message=>send({status:'error',message});
 if(v.busy||v.debug37||v.sim)return fail('진행 중인 작업을 먼저 마쳐 주세요.');
 v.busy=true;
 try{
  if(q.op==='open'){
   const repository=typeof q.url==='string'&&/^https:\/\/github\.com\/[A-Za-z0-9-]{1,39}\/(?!\.{1,2}$)[A-Za-z0-9_.-]{1,100}$/.test(q.url);
   if(!repository&&q.url!=='https://cli.github.com/'&&!(typeof q.url==='string'&&/^https:\/\/github\.com\/[A-Za-z0-9-]{1,39}\/(?!\.{1,2}\/)[A-Za-z0-9_.-]{1,100}\/(?:tree\/(codestep-[0-9a-f]{12})\/\1|compare(?:\/[A-Za-z0-9_-]+(?:\.[A-Za-z0-9_-]+)*(?:\/[A-Za-z0-9_-]+(?:\.[A-Za-z0-9_-]+)*)*\.\.\.codestep-[0-9a-f]{12})?)$/.test(q.url)))return fail('GitHub 주소를 확인하세요.');
   await shell.openExternal(q.url);return send({status:'ok'})
  }
  if(q.op==='publish'){
   if(typeof q.repo!=='string'||!/^[A-Za-z0-9-]{1,39}\/(?!\.{1,2}$)[A-Za-z0-9_.-]{1,100}$/.test(q.repo)||q.repo.split('/')[0]!==q.login||typeof q.private!=='boolean'||!q.files||typeof q.files!=='object'||Array.isArray(q.files))return fail('저장소와 파일을 다시 선택하세요.');
   const detail=q.repo+(q.private?' · 비공개':' · 공개 · 누구나 볼 수 있어요.')+'\n새 브랜치와 폴더를 만들어요. 저장소의 자동화가 실행될 수 있어요. 민감한 정보가 없는지 확인하세요.';
   if(dialog.showMessageBoxSync(v.win,{type:'question',buttons:['취소','게시'],defaultId:0,cancelId:0,noLink:true,title:'CodeStep',message:'GitHub에 파일 '+Object.keys(q.files).length+'개를 올릴까요?',detail})!==1)return send({status:'cancelled'})
  }
  const result=await backend(q);
  if(!result.status)return fail('GitHub 요청을 처리하지 못했어요.');
  return send(result)
 }catch{return fail('GitHub 요청을 처리하지 못했어요. 연결 상태를 확인하세요.')}
 finally{v.busy=false}
}
async function portfolio42(v,q){
 const send=(status,fields={})=>reply(v,'portfolioReply42',[q.id,{status,...fields}]);
 if(v.busy||v.debug37||v.sim)return send('error',{error:'진행 중인 작업을 먼저 마쳐 주세요.'});
 v.busy=true;
 try{
  const chosen=dialog.showOpenDialogSync(v.win,{title:'포트폴리오를 저장할 상위 폴더 선택',properties:['openDirectory','createDirectory']})?.[0];
  if(!chosen)return send('cancelled');
  const parent=fs.realpathSync.native(chosen);
  if(protected39(path.join(parent,'portfolio')))return send('error',{error:'앱의 설치 및 데이터 폴더 밖에 저장하세요.'});
  const result=await backend({action:'portfolio42',tag:q.tag,files:q.files,parent,profile:path.dirname(progress)});
  if(!result.path)return send('error',{error:result.error||'포트폴리오를 저장하지 못했어요.'});
  return send('ok',{path:result.path})
 }catch{return send('error',{error:'포트폴리오를 저장하지 못했어요. 폴더 권한과 남은 공간을 확인하세요.'})}
 finally{v.busy=false}
}
async function release40(v,q){
 const send=(status,fields={})=>reply(v,'releaseReply40',[q.id,{status,...fields}]);
 if(v.busy||v.debug37||v.sim)return send('error',{error:'진행 중인 작업을 먼저 마쳐 주세요.'});
 v.busy=true;
 try{
  const zip=await backend({action:'release40',files:q.files});
  if(!zip.zip)return send('error',{error:zip.error||'배포 파일을 준비할 수 없어요.'});
  const tag=typeof q.tag==='string'&&/^[a-zA-Z0-9_-]{1,60}$/.test(q.tag)?q.tag:'Release-'+new Date().toISOString().slice(0,10);
  const chosen=dialog.showSaveDialogSync(v.win,{title:'프로젝트 배포 ZIP 저장',defaultPath:'CodeStep-'+tag+'.zip',filters:[{name:'프로젝트 배포 파일',extensions:['zip']}],properties:['showOverwriteConfirmation']});
  if(!chosen)return send('cancelled');
  const file=/\.zip$/i.test(chosen)?chosen:chosen+'.zip';
  if(protected39(file))return send('error',{error:'앱의 설치 및 데이터 폴더 밖에 저장하세요.'});
  if(file!==chosen&&fs.existsSync(file)&&dialog.showMessageBoxSync(v.win,{type:'question',buttons:['취소','덮어쓰기'],defaultId:0,cancelId:0,message:path.basename(file)+' 파일을 덮어쓸까요?'})!==1)return send('cancelled');
  writeAtomic39(file,Buffer.from(zip.zip,'base64'));
  return send('ok',{filename:path.basename(file)})
 }catch(err){send('error',{error:'배포 ZIP을 저장하지 못했어요. 폴더 권한과 남은 저장 공간을 확인하세요.'})}
 finally{v.busy=false}
}
function stop(v){
 v.sid=null;
 if(v.sim){const proc=v.sim;v.sim=null;proc.stdin.end(JSON.stringify({action:'simStop'})+'\n');setTimeout(()=>{if(proc.exitCode===null)proc.kill()},4000).unref()}
}
function endDebug(v){
 const p=v.debug37;v.debug37=null;
 if(p){p.stdin.end();setTimeout(()=>{if(p.exitCode===null)p.kill()},5000).unref()}
}
function debugProject(v,q){
 const send=data=>reply(v,'projectReply37',[q.id,data]);
 if(q.cmd==='stop'){if(v.did===q.id)endDebug(v);return send({status:'stopped'})}
 if(q.cmd==='start'){
  if(v.busy)return send({status:'error',output:'다른 실행을 먼저 마쳐 주세요.'});
  endDebug(v);
  if(!trusted(v))return send({status:'cancelled',output:'실행을 취소했어요.'});
  const p=host('linux/debug37.py');v.debug37=p;v.did=q.id;
  const fail=()=>{if(v.debug37===p){endDebug(v);send({status:'error',output:'디버거 연결이 종료됐어요.'})}};
  p.on('error',fail);p.on('close',fail);
  readline.createInterface({input:p.stdout,crlfDelay:Infinity}).on('line',line=>{
   if(v.debug37!==p)return;
   try{const r=JSON.parse(line);if(r.status!=='paused')endDebug(v);send(r)}catch{fail()}
  })
 }
 if(v.debug37&&v.did===q.id)v.debug37.stdin.write(JSON.stringify(q)+'\n');
 else send({status:'error',output:'디버깅을 다시 시작하세요.'})
}
function windowFor(dest=null){
 const w=new BrowserWindow({width:1260,height:870,minWidth:650,minHeight:480,show:false,title:'CodeStep',backgroundColor:'#f3f7fb',icon:path.join(__dirname,'app','icon.png'),...(dest?{parent:main,modal:true}:{}),webPreferences:{preload:path.join(__dirname,'preload.cjs'),sandbox:true,contextIsolation:true,nodeIntegration:false,webSecurity:true,spellcheck:false}});
 const v={win:w,dest};views.set(w.webContents.id,v);const id=w.webContents.id;
 w.setMenu(null);w.webContents.setWindowOpenHandler(()=>({action:'deny'}));w.webContents.on('will-navigate',e=>e.preventDefault());
 w.webContents.on('did-start-loading',()=>endDebug(v));
 w.on('close',e=>{if(v.busy||(!dest&&child)){e.preventDefault();warn(v,child&&!dest?'먼저 학습 창을 닫아 주세요.':'채점이 끝나면 닫을 수 있어요.')}});
 w.once('closed',()=>{endDebug(v);stop(v);views.delete(id);if(dest){child=null;if(main&&!main.isDestroyed()){main.focus();load(views.get(main.webContents.id))}}});
 w.once('ready-to-show',()=>w.show());w.loadFile(page);return w
}
function trusted(v,sim=false,count=0){
 return dialog.showMessageBoxSync(v.win,{type:'question',buttons:['취소','실행'],defaultId:0,cancelId:0,noLink:true,title:'CodeStep',message:sim?'이 코드를 시뮬레이터에서 실행할까요?':'직접 작성한 코드를 실행할까요?',detail:(count?'이 프로젝트를 입력 '+count+'건으로 채점해요. ':'')+'현재 Windows 계정 권한으로 실행되며 파일과 네트워크에 접근할 수 있어요. 직접 작성하거나 신뢰하는 코드만 실행하세요.'})===1
}
function host(script,...args){
 const p=spawn(python,['-I','-B','-X','utf8',path.join(home,script),...args],{cwd:home,windowsHide:true,stdio:['pipe','pipe','pipe']});
 p.stdin.on('error',()=>{});p.stderr.resume();return p
}
function backend(req){
 return new Promise((resolve,reject)=>{
  const p=req.action==='github44'?host('backend.py','--github44'):req.action==='portfolio42'?host('backend.py','--portfolio42'):host('backend.py');let body='',limit=setTimeout(()=>{p.kill();reject(Error('실행 제한 시간을 넘겼어요.'))},Array.isArray(req.inputs40)?150000:100000);
  p.stdout.setEncoding('utf8');p.stdout.on('data',s=>{body+=s;if(body.length>10000000)p.kill()});
  p.on('error',reject);p.on('close',()=>{clearTimeout(limit);try{resolve(JSON.parse(body))}catch{reject(Error('실행 도구의 응답을 읽을 수 없어요. 설치 상태를 확인하세요.'))}});
  p.stdin.end(JSON.stringify(req))
 })
}
function simulate(v,q){
 stop(v);
 if(!trusted(v,true))return reply(v,'simReply',[q.id,{error:'실행을 취소했어요.'}]);
 const p=host('simwin.py');v.sim=p;v.sid=q.id;
 const fail=()=>{if(v.sim===p){reply(v,'simReply',[v.sid,{error:'시뮬레이터 연결이 종료됐어요.'}]);stop(v)}};
 p.on('error',fail);p.on('close',fail);
 readline.createInterface({input:p.stdout,crlfDelay:Infinity}).on('line',line=>{
  if(v.sim!==p)return;
  try{const x=JSON.parse(line);if(x.sid===v.sid){reply(v,'simReply',[x.sid,x.value]);if(x.value.error)stop(v)}}catch{fail()}
 });
 p.stdin.write(JSON.stringify(q)+'\n')
}
function exportKit(v,key){
 if(!Object.hasOwn(kits,key))return;
 const dest=dialog.showOpenDialogSync(v.win,{title:'프로젝트를 만들 폴더 선택',properties:['openDirectory','createDirectory']});if(!dest)return;
 const dir=fs.mkdtempSync(path.join(dest[0],'CodeStep-'+key+'-'));
 for(const [n,body] of Object.entries(kits[key].files)){
  const file=path.resolve(dir,n);if(!file.startsWith(dir+path.sep))throw Error('경로를 확인하세요.');
  fs.mkdirSync(path.dirname(file),{recursive:true});fs.writeFileSync(file,body,{flag:'wx'})
 }
 reply(v,'kitSaved31',dir)
}
ipcMain.on('codestep:request',async(e,payload)=>{
 const v=views.get(e.sender.id);if(!v||e.senderFrame!==e.sender.mainFrame||e.senderFrame.url!==url||(!v.dest&&child))return;
 let q;
 try{
  q=JSON.parse(payload);
  switch(q.action){
   case 'load':return load(v);
   case 'save':return save(v,q.state);
   case 'github44':return github44(v,q);
   case 'portfolio42':return portfolio42(v,q);
   case 'release40':return release40(v,q);
   case 'backup39':case 'restore39':return backup39(v,q);
   case 'openPi':
    if(!v.dest&&!child&&typeof q.target==='string'&&(['learn','tasks','piSim','github'].includes(q.target)||/^lesson492:(github|pi|piCpp|piOS|piServer):[01]:(0|[1-9][0-9]{0,2})$/.test(q.target)))child=windowFor(q.target);
    return;
   case 'closePi':if(v.dest)v.win.close();return;
   case 'kit31':return exportKit(v,q.key);
   case 'simStop':return stop(v);
   case 'simStart':if(typeof q.source==='string'&&q.source.length<=262144)return simulate(v,q);return reply(v,'simReply',[q.id,{error:'입력 범위를 확인하세요.'}]);
   case 'simTick':if(v.sim&&v.sid===q.id)v.sim.stdin.write(JSON.stringify(q)+'\n');return;
   case 'feedback':return reply(v,'feedbackReply',[q.id,await backend(q)]);
   case 'debug37':return debugProject(v,q);
   case 'project37':{
    const send=data=>reply(v,'projectReply37',[q.id,data]);
    if(v.busy||v.debug37)return send({status:'error',output:'다른 실행을 먼저 마쳐 주세요.'});
    if(!trusted(v,false,Array.isArray(q.inputs40)?q.inputs40.length:0))return send({status:'cancelled',output:'실행을 취소했어요.'});
    v.busy=true;try{send(await backend(q))}catch(err){send({status:'error',output:err.message})}finally{v.busy=false}return
   }
   case 'trace31':case 'run':{
    const trace=q.action==='trace31',done=x=>reply(v,trace?'gotTrace31':'acceptRun',x);
    const error=(status,output)=>done(trace?{error:output}:[{status,output}]);
    if(v.busy)return error('busy','실행 중이에요.');
    if(!trusted(v))return error('cancelled','실행을 취소했어요.');
    v.busy=true;try{done(await backend(q))}catch(err){error('error',err.message)}finally{v.busy=false}return
   }
  }
 }catch(err){if(q?.action==='feedback')reply(v,'feedbackReply',[q.id,{error:err.message}]);else warn(v,'작업을 마치지 못했어요. '+err.message)}
});
if(!app.requestSingleInstanceLock())app.quit();
else{
 app.on('second-instance',()=>{const w=child||main;if(w){if(w.isMinimized())w.restore();w.focus()}});
 app.whenReady().then(()=>{
  app.setAppUserModelId('io.codestep.Learn');session.defaultSession.setPermissionRequestHandler((_w,_p,cb)=>cb(false));
  progress=path.join(app.getPath('userData'),'progress.json');main=windowFor()
 });
 app.on('window-all-closed',()=>app.quit())
}
