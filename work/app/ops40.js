// Offline workspaces. Only interpreted project events are stored. Never invoke a host shell.
const Ops40=(()=>{
 const quiz=(prompt,choices,answer,why)=>({prompt,choices,answer,why});
 const checks=rows=>rows.map(([label,input,output])=>({label,input,output}));
 const github={
  id:'stationdocs',title:'관측소 데이터 규격 배포',summary:'센서 데이터 예시와 안내서를 함께 검토하고 두 번의 릴리스를 관리하세요.',
  brief:'학교 관측소가 앱 개발팀에 매일 데이터를 전달합니다. station.json을 JSON 객체로 작성하세요. station은 문자열 A01, temperature는 숫자 21.5, humidity는 정수 54입니다. 세 필드만 사용하세요. GUIDE.md에 제목과 세 필드의 의미를 설명하고 두 단위 °C와 %를 포함하세요.\nmain에서 feature/report 브랜치를 만들어 두 파일을 한 커밋에 담습니다. 가상 원격에 푸시하고 PR 검사와 병합을 마친 다음 로컬 main을 동기화하고 v1.0.0을 배포하세요.',
  format:'편집기에서 파일을 바꾸고 아래 가상 터미널에서 Git과 GitHub CLI 명령을 실행하세요. 명령어 목록은 help로 확인합니다. 검사 실패 후에는 같은 브랜치에서 수정하고 다시 커밋·푸시할 수 있습니다.',
  change:'기존 앱이 읽는 세 필드와 값을 유지하고 unit 필드를 문자열 C로 추가하세요. 안내서에 unit, C, 기존 고객이 추가 필드를 무시할 수 있다는 설명을 넣으세요. fix/unit 브랜치에서 같은 검토 절차로 v1.1.0을 배포합니다. v1.0.0에 unit이 없어야 합니다.',
  checks:[
   quiz('temperature 값에 대한 올바른 계약은 무엇인가요?',['"21.5°C"라는 문자열','단위가 없는 숫자 21.5','화씨로 변환한 정수'],1,'숫자를 저장해야 소비자가 바로 계산할 수 있습니다. 단위는 안내서에 설명합니다.'),
   quiz('기존 고객의 계산을 깨뜨리는 변경은 무엇인가요?',['temperature를 다른 이름으로 교체','안내서에 예시 추가','알 수 없는 필드를 건너뛰는 동작 설명'],0,'기존 소비자는 약속한 필드 이름을 기준으로 데이터를 찾습니다.'),
   quiz('검토할 때 예시와 설명이 서로 어긋나지 않도록 하려면?',['가이드만 먼저 병합한다','main에서 두 번 덮어쓴다','같은 변경 묶음으로 제출하고 함께 검사한다'],2,'하나의 커밋과 PR에서 문서와 데이터의 변경을 비교하면 불일치를 발견하기 쉽습니다.'),
   quiz('검사 후에 커밋을 추가했다면 무엇을 확인할까요?',['이전 성공 기록을 재사용한다','새로 푸시된 커밋을 다시 검사한다','이전 릴리스를 삭제한다'],1,'검사 결과의 대상은 특정 커밋입니다. 새 커밋이 도착하면 기존 결과를 무효화해야 합니다.')
  ],
  tests:checks([
   ['작업 분리','현재 브랜치와 커밋 범위','feature/report에서 두 파일을 함께 커밋'],
   ['데이터 계약','station.json의 필드, 타입과 값','A01 · 21.5 · 54'],
   ['사용 설명','GUIDE.md의 제목, 필드, 단위','세 필드와 단위 기록'],
   ['원격 검토','PR 검사 대상과 최신 커밋 비교','최신 커밋 검사 통과'],
   ['병합 동기화','검토 후 로컬 main 상태','main 동기화 완료'],
   ['릴리스 보존','최초 배포 태그','v1.0.0']
  ]),extra:checks([
   ['후속 브랜치','개선 사항의 작업 이력','fix/unit에서 두 파일을 함께 커밋'],
   ['기존 계약 호환','이전 데이터와 새 unit 필드 비교','기존 값 유지 · unit=C'],
   ['변경 가이드','신규 필드와 이전 고객 안내','추가 필드 무시 안내'],
   ['후속 검토','두 번째 PR과 동기화 이력','검사 통과 · main 동기화'],
   ['두 버전 유지','릴리스 태그와 원본 스냅샷','v1.0.0 + v1.1.0']
  ]),
  hint:'git status로 작업 트리와 스테이징 상태를 구분하세요. 원격에 새 커밋이 반영되면 gh pr checks로 해당 변경을 확인하세요.',
  designPrompt:'데이터와 안내서를 어떤 검사로 묶을지, 잘못된 규격이 배포된 경우 이전 고객을 어떻게 보호할지 설계하세요.'
 };
 const piOS={
  id:'displayservice',title:'안내판 서비스 운영',summary:'라즈베리파이의 전시장 안내판을 부팅 시 시작하고, 재시작 정책을 개선하세요.',
  brief:'무인 안내판이 재부팅 뒤에도 동작해야 합니다. display.json에는 title 문자열로 전시장, interval 정수로 30을 넣으세요. 이 설정은 30초 간격으로 화면을 갱신합니다.\n사용자 서비스 display.service의 [Service]에는 ExecStart=/opt/display/run display.json을, [Install]에는 WantedBy=default.target을 지정하세요. 가상 사용자 서비스 관리자가 설정을 다시 읽게 하고 자동 시작을 등록한 뒤 실행 상태를 점검하세요. displayctl probe로 정상 화면을 확인합니다.',
  format:'편집기와 가상 사용자 서비스 관리자를 사용합니다. 터미널에서 help를 입력해 명령을 확인하세요. displayctl은 이 프로젝트의 화면 점검 도구입니다. 가상 사용자는 부팅할 때 자동 로그인합니다.',
  change:'안내판을 세로로 설치합니다. 기존 제목과 갱신 주기를 그대로 두고 display.json에 rotation 정수 90을 추가하세요. [Service]에서 Restart=on-failure, RestartSec=5를 지정합니다. 다시 로드하고 재시작한 뒤 displayctl simulate-failure로 복구를 시험하고 displayctl probe로 화면을 재확인하세요.',
  checks:[
   quiz('interval 값 30의 의미는 무엇인가요?',['30초마다 화면 갱신','30회 뒤 종료','30분마다 전원 끄기'],0,'화면 갱신의 시간 단위는 초입니다.'),
   quiz('서비스가 지금 켜져 있어도 다음 부팅 때 실행되지 않을 수 있는 이유는?',['제목이 한글이다','간격이 정수다','자동 시작이 등록되지 않았다'],2,'현재 실행 상태와 다음 로그인 때 자동으로 시작할지는 별개입니다.'),
   quiz('서비스 단위 파일을 바꾼 후 새 실행 설정을 적용하려면?',['로그만 지운다','관리자가 단위 파일을 다시 읽게 한 뒤 서비스를 재시작한다','JSON만 다시 저장한다'],1,'관리자가 읽은 설정과 이미 실행 중인 프로세스의 설정은 서로 다를 수 있습니다.'),
   quiz('서비스 상태가 active일 때도 화면 점검이 필요한 이유는?',['실행 중이라는 표시만으로 화면 내용까지 검증할 수 없다','자동 시작을 해제하기 위해','디스크 이름을 확인하기 위해'],0,'프로세스의 생존과 실제 사용자에게 보이는 출력은 각각 검사해야 합니다.')
  ],
  tests:checks([
   ['화면 설정','display.json 제목 및 갱신 주기','전시장 · 30초'],
   ['시작 명령','사용자 단위 파일의 서비스 명령과 대상','실행 경로와 로그인 대상 일치'],
   ['설정 반영','메모리에 로드한 서비스 정의 비교','최신 단위 로드'],
   ['자동 시작','로그인 시 등록 상태','enabled'],
   ['서비스 실행','현재 프로세스가 읽은 설정 비교','active · 최신 화면'],
   ['동작 점검','화면 확인 도구 결과','화면 점검 통과']
  ]),extra:checks([
   ['이전 기능','제목과 갱신 주기 비교','제목과 주기 유지'],
   ['세로 모드','rotation 값과 타입','정수 90'],
   ['복구 정책','재시작 조건과 대기 시간','실패 시 5초 뒤 재시작'],
   ['장애 시험','최신 설정에서 가상 장애 후 상태','자동 복구 성공'],
   ['복구 후 점검','세로 화면 최종 응답','복구 후 화면 점검 통과']
  ]),
  hint:'systemctl --user status display로 자동 시작과 현재 상태를 따로 확인하세요. 오류가 나면 journalctl --user -u display로 마지막 진단을 읽으세요.',
  designPrompt:'사용자 로그인부터 화면 출력까지 어떤 파일과 실행 단계가 필요한지, 설정 변경을 어떻게 적용하고 정상 동작을 입증할지 설계하세요.'
 };
 const bank={github,piOS};
 const list=k=>Object.hasOwn(bank,k)?[bank[k]]:[];
 const initial=k=>k==='github'?{'station.json':'{\n  "station": "A01"\n}\n','GUIDE.md':'# 관측소 데이터\n'}:
  {'display.json':'{\n  "title": "전시장",\n  "interval": 10\n}\n','display.service':'[Unit]\nDescription=Exhibition display\n\n[Service]\nExecStart=/opt/display/run\n\n[Install]\nWantedBy=default.target\n'};
 const names=k=>Object.keys(initial(k));
 const json=text=>{try{const d=JSON.parse(text);return d&&typeof d==='object'&&!Array.isArray(d)?d:{}}catch{return {}}};
 const same=(a,b)=>!!a&&!!b&&Object.keys(b).every(f=>b[f]===a[f]);
 const branch=v=>v?'fix/unit':'feature/report',tag=v=>v?'v1.1.0':'v1.0.0';
 function gitChecks(files,v){
  const obj=json(files['station.json']),doc=files['GUIDE.md'];
  const data=obj.station==='A01'&&obj.temperature===21.5&&obj.humidity===54&&Object.keys(obj).length===(v?4:3)&&(!v||obj.unit==='C');
  const guide=/^#\s+\S/m.test(doc)&&['station','temperature','humidity','°C','%'].every(k=>doc.includes(k))&&(!v||(/\bunit\b/.test(doc)&&/\bC\b/.test(doc)&&/무시|건너뛰|ignore/i.test(doc)));
  return {data,guide}
 }
 function parseUnit(text){
  let section='';const m={};
  for(const line of text.split('\n')){
   const t=line.trim();if(!t||/^[#;]/.test(t))continue;
   const heading=t.match(/^\[([a-zA-Z]+)\]$/);
   if(heading){section=heading[1];continue}
   const eq=t.indexOf('=');if(eq<=0)return {};
   m[section+'.'+t.slice(0,eq).trim()]=t.slice(eq+1).trim()
  }
  return m
 }
 function screenChecks(files,v){
  const obj=json(files['display.json']),m=parseUnit(files['display.service']);
  const base=obj.title==='전시장'&&obj.interval===30;
  const unit=m['Service.ExecStart']==='/opt/display/run display.json'&&m['Install.WantedBy']==='default.target';
  const policy=m['Service.Restart']==='on-failure'&&['5','5s'].includes(m['Service.RestartSec']);
  return {base,unit,policy,rotation:obj.rotation===90,data:base&&(!v||obj.rotation===90)}
 }
 const ok=message=>({message,changed:true}),info=message=>({message,changed:false});
 const ghelp='git status  ·  git log --oneline\ngit switch -c 브랜치명  ·  git switch main\ngit add 파일명 …  또는  git add .\ngit commit -m "변경 요약"\ngit push -u origin 브랜치명  ·  git push\ngh pr create --fill  ·  gh pr checks  ·  gh pr merge --merge\ngit pull --ff-only\ngh release create 태그 --generate-notes  ·  gh release list';
 const phelp='systemctl --user daemon-reload\nsystemctl --user enable display\nsystemctl --user start display  ·  systemctl --user restart display\nsystemctl --user status display\njournalctl --user -u display\ndisplayctl probe  ·  displayctl simulate-failure';
 function git(s,cmd,v){
  const br=branch(v),label=tag(v),files=s.files;
  if(cmd==='git status'||cmd==='git status -s'){
   const stages=Object.keys(s.index),modified=Object.keys(files).filter(f=>(s.index[f]??s.head[f])!==files[f]);
   return info('브랜치 '+s.branch+' · 로컬 '+s.commit+' · 원격 '+s.pushed+'\n스테이징 '+(stages.join(', ')||'없음')+'\n변경 '+(modified.join(', ')||'없음')+'\nPR '+(s.merged?'병합 완료':s.pr?'열림':'없음'))
  }
  if(cmd==='git log --oneline')return info(s.log.slice().reverse().join('\n')||'초기 커밋');
  if(cmd==='gh release list')return info(s.tags.slice().reverse().join('\n')||'아직 릴리스가 없어요.');
  if(s.released)return info('이 단계의 릴리스를 만들었어요. 평가를 진행하세요.');
  if(s.merged){
   if(cmd==='git switch main'){if(s.branch==='main')return info('이미 main입니다.');s.branch='main';return ok('main으로 전환했어요. 원격 변경을 받아 오세요.')}
   if(s.branch!=='main')return info('병합이 끝났어요. 먼저 main으로 전환하세요.');
   if(cmd==='git pull --ff-only'||cmd==='git pull'){s.synced=true;return ok('main을 병합된 커밋으로 동기화했어요.')}
   if(!s.synced)return info('원격 main을 먼저 받아 오세요.');
   if(cmd==='gh release create '+label+' --generate-notes'||cmd==='gh release create '+label){
    s.released=true;s.tags.push(label);return ok(label+' 릴리스를 만들었어요.')
   }
   return info('이번 배포 태그는 '+label+'입니다. gh release create 사용법을 확인하세요.')
  }
  if(cmd==='git switch -c '+br||cmd==='git checkout -b '+br){
   if(s.branch===br)return info('이미 '+br+' 브랜치입니다.');
   s.branch=br;return ok(br+' 생성 및 전환 완료')
  }
  if(s.branch!==br)return info('main은 보호된 브랜치예요. '+br+' 브랜치를 먼저 만드세요.');
  if(cmd.startsWith('git add ')){
   const args=cmd.slice(8).split(/\s+/),keys=args[0]==='.'?Object.keys(files):args;
   if(!keys.every(n=>Object.hasOwn(files,n)))return info('파일 이름을 확인하세요. ls로 목록을 볼 수 있어요.');
   for(const n of keys){if(files[n]===s.head[n])delete s.index[n];else s.index[n]=files[n]}
   return ok('스테이징한 파일 '+Object.keys(s.index).length+'개')
  }
  const commit=cmd.match(/^git commit -m (.+)$/);
  if(commit){
   const msg=commit[1].replace(/^[\x22']|[\x22']$/g,'').trim();
   if(!msg)return info('커밋 메시지를 입력하세요.');
   if(Object.keys(s.index).length<2&&!s.together)return info('첫 커밋에는 변경된 두 파일을 함께 담으세요. git status로 확인하세요.');
   if(!Object.keys(s.index).length)return info('먼저 변경한 파일을 스테이징하세요.');
   s.together=true;s.head={...s.head,...s.index};s.index={};s.commit++;s.log.push(br+' #'+s.commit+' '+msg);s.checked=false;
   return ok('커밋 '+s.commit+' · '+msg)
  }
  if(cmd==='git push -u origin '+br||cmd==='git push origin '+br||(cmd==='git push'&&s.pushed)){
   if(!s.commit)return info('푸시할 커밋이 없어요.');
   s.pushed=s.commit;return ok('원격 '+br+'에 커밋 '+s.pushed+' 반영')
  }
  if(!s.pushed||s.pushed!==s.commit)return info('현재 커밋을 원격 '+br+' 브랜치로 푸시하세요.');
  if(cmd==='gh pr create --fill'){
   if(s.pr)return info('이미 열린 PR입니다.');
   s.pr=true;return ok('PR 열림 · '+br+' → main')
  }
  if(!s.pr)return info('main을 대상으로 PR을 먼저 만드세요.');
  if(cmd==='gh pr checks'){
   const t=gitChecks(s.head,v);
   if(!t.data||!t.guide)return info('검사 실패 · '+[!t.data?'JSON 필드와 타입':'',!t.guide?'제목, 필드 설명과 단위':''].filter(Boolean).join(' / ')+'을 확인하고 수정한 파일을 다시 커밋·푸시하세요.');
   s.checked=true;return ok('커밋 '+s.commit+'의 규격과 문서 검사 통과')
  }
  if(cmd==='gh pr merge --merge'){
   if(!s.checked)return info('최신 커밋의 PR 검사를 먼저 통과하세요.');
   if(!same(files,s.head)||Object.keys(s.index).length)return info('아직 커밋되지 않은 변경이 있어요. 저장한 두 파일을 확인하세요.');
   s.merged=true;return ok('원격 main에 병합했어요. 로컬 브랜치를 확인하세요.')
  }
  return info('지원하는 명령을 help로 확인하세요.')
 }
 function screen(s,cmd,v){
  const t=screenChecks(s.files,v),loaded=s.loaded===s.files['display.service'],fresh=s.active&&same(s.running,s.files);
  cmd=cmd.replace(/ display\.service$/,' display');
  const call=cmd.replace('systemctl --user ','');
  if(call==='status display'&&cmd.startsWith('systemctl --user '))return info('display.service · '+(s.enabled?'enabled':'disabled')+' · '+(s.active?'active':'inactive')+'\n'+(loaded?'단위 최신':'daemon-reload 필요')+' · '+(fresh?'설정 적용됨':'실행 설정 확인 필요'));
  if(cmd==='journalctl --user -u display')return info(s.journal||'아직 서비스 기록이 없어요.');
  if(cmd==='systemctl --user daemon-reload'){
   s.loaded=s.files['display.service'];s.journal=t.unit?'서비스 정의를 읽었어요.':'서비스 경로나 [Install] 항목을 확인하세요.';
   return ok(s.journal)
  }
  if(!loaded)return info('서비스 정의가 바뀌었어요. 사용자 관리자가 파일을 다시 읽도록 하세요.');
  if(!t.unit)return info('단위 파일의 [Service]와 [Install] 항목을 확인하세요.');
  if(cmd==='systemctl --user enable display'){s.enabled=true;return ok('default.target에 서비스 등록 완료')}
  if(cmd==='systemctl --user start display'||cmd==='systemctl --user restart display'){
   if(call==='start display'&&s.active)return info('이미 실행 중입니다. 설정을 바꿨다면 재시작하세요.');
   s.active=t.data;s.recovered=false;s.probed=false;s.running={...s.files};
   s.journal=s.active?'active · 안내판이 켜졌어요.':'시작 실패 · display.json의 제목, 갱신 주기와 데이터 타입을 확인하세요.'+(v?' 회전 값도 확인하세요.':'');
   return ok(s.journal)
  }
  if(cmd==='displayctl simulate-failure'){
   if(!v)return info('장애 시험은 변경 요청 단계에서 사용할 수 있어요.');
   if(!fresh)return info('최신 설정으로 서비스를 실행해야 합니다.');
   s.probed=false;s.active=t.policy;s.recovered=t.policy;
   s.journal=t.policy?'장애 발생 → 가상 시간 5초 경과 → 자동 복구 완료':'서비스 중단 · 재시작 정책과 대기 시간을 확인하세요.';
   return ok(s.journal)
  }
  if(cmd==='displayctl probe'){
   if(!fresh)return info('화면에 새 설정이 반영되지 않았어요. 실행 상태와 로그를 확인하세요.');
   s.probed=true;s.journal='응답 정상 · 전시장 · 30초'+(v?' · 90°':'');return ok(s.journal)
  }
  return info('지원하는 명령을 help로 확인하세요.')
 }
 function apply(s,k,cmd,v){
  if(cmd==='help')return info((k==='github'?ghelp:phelp)+'\nls  ·  cat 파일명  ·  history  ·  clear');
  if(cmd==='ls')return info(names(k).join('  '));
  if(cmd.startsWith('cat '))return info(Object.hasOwn(s.files,cmd.slice(4))?s.files[cmd.slice(4)]:'파일 이름을 확인하세요.');
  return k==='github'?git(s,cmd,v):screen(s,cmd,v)
 }
 function init(k,old){
  const files={...(old?.files||initial(k))};
  return k==='github'?{files,head:{...files},branch:'main',index:{},log:old?.log.slice()||[],tags:old?.tags.slice()||[],commit:0,pushed:0}:
   {files,enabled:!!old?.enabled,loaded:old?.loaded,active:!!old?.active,running:old?.running}
 }
 function flags(k,s,v){
  if(k==='github'){
   const t=gitChecks(s.files,v),synced=s.merged&&s.synced&&same(s.head,s.files);
   return v?[s.together,t.data,t.guide,s.checked&&synced,s.released&&s.tags.join()==='v1.0.0,v1.1.0'&&synced]:
    [s.together,t.data,t.guide,s.checked&&s.pr&&s.commit===s.pushed,synced,s.released&&synced]
  }
  const t=screenChecks(s.files,v),loaded=s.loaded===s.files['display.service'],active=s.active&&same(s.running,s.files)&&loaded;
  return v?[t.base,t.rotation,t.policy&&loaded&&t.unit,s.recovered&&active,s.probed&&s.recovered&&active&&s.enabled]:
   [t.base,t.unit,loaded,s.enabled,active,s.probed&&active]
 }
 const clean=o=>o&&typeof o==='object'&&!Array.isArray(o);
 function replay(k,draft,v){
  const steps=draft.steps||[];let s=init(k),baseline=null;
  for(const [phase,cmd,edits] of steps){
   if(phase===2&&!baseline){baseline=s;s=init(k,s)}
   if(baseline&&phase===1)throw Error('잘못된 작업 순서');
   Object.assign(s.files,edits);
   if(!apply(s,k,cmd,phase===2).changed)throw Error('일치하지 않는 작업 이력')
  }
  if(v&&!baseline){baseline=s;s=init(k,s)}
  Object.assign(s.files,draft.edits||{});
  return {s,baseline}
 }
 function valid(k,d){
  if(!list(k).length||!clean(d)||Object.keys(d).some(n=>!['steps','edits'].includes(n)))return false;
  const edit=o=>clean(o)&&Object.keys(o).every(n=>names(k).includes(n)&&typeof o[n]==='string'&&o[n].length<=8000);
  if(d.edits!==undefined&&!edit(d.edits))return false;
  if(d.steps!==undefined&&(!Array.isArray(d.steps)||d.steps.length>160||!d.steps.every(t=>Array.isArray(t)&&t.length===3&&[1,2].includes(t[0])&&typeof t[1]==='string'&&t[1].length<=200&&edit(t[2]))))return false;
  try{const {baseline}=replay(k,d,false);return !baseline||flags(k,baseline,false).every(Boolean)}catch{return false}
 }
 function grade(k,d,v){
  const {s,baseline}=replay(k,d,v),spec=bank[k];
  const base=flags(k,baseline||s,false);
  const results=v?[...base,...flags(k,s,true)]:base;
  return [...spec.tests,...(v?spec.extra:[])].map((test,i)=>({status:'ok',output:results[i]?test.output:'미충족 · '+test.label}))
 }
 function files(k,d){
  const {s}=replay(k,d,false);
  const log=(d.steps||[]).map(([phase,cmd])=>'[v'+phase+'] '+cmd).join('\n');
  const result={'operations.txt':'CodeStep · 가상 작업 이력\n'+log+'\n'};
  for(const [name,text] of Object.entries(s.files))result[name==='display.service'?'display-service.txt':name]=text;
  return result
 }
 function mount(host,k,draft,onChange,v2=false){
  const v=!!v2,isGit=k==='github',phase=v?2:1,paths=names(k);
  let {s}=replay(k,draft,v),current=paths[0],resetting=false;
  host.innerHTML='<div class="ops40"><div class="ops40-top"><strong>가상 작업 공간</strong><span></span></div><div class="ops40-tabs"></div><textarea class="ops40-file" spellcheck="false" maxlength="8000" wrap="off"></textarea><div class="ops40-tools"><b>프로젝트 터미널</b><button type="button" data-op="help">명령어</button><button type="button" data-op="history">이력</button><button type="button" data-op="reset">단계 초기화</button></div><div class="ops40-log" role="log" tabindex="0"></div><form class="ops40-prompt"><span aria-hidden="true">›</span><input aria-label="가상 작업 명령" autocomplete="off" maxlength="200" spellcheck="false" placeholder="help로 명령어 확인"><button type="submit">입력 ↵</button></form><small>모든 작업은 가상 환경에만 반영됩니다. 파일 편집과 작업 이력은 자동 저장돼요.</small></div>';
  const q=sel=>host.querySelector(sel),box=q('.ops40-file'),log=q('.ops40-log'),input=q('input');
  const tabs=paths.map(n=>{const b=document.createElement('button');b.type='button';b.textContent=n;b.onclick=()=>choose(n);q('.ops40-tabs').append(b);return b});
  function choose(n){current=n;box.value=s.files[n];box.setAttribute('aria-label',n+' 편집');tabs.forEach((el,i)=>el.setAttribute('aria-pressed',String(paths[i]===n)));status()}
  function status(){
   q('.ops40-top span').textContent=isGit?(s.released?tag(v)+' 배포됨':s.branch+(s.merged?' · 병합됨':'')):(s.enabled?'enabled':'disabled')+' · '+(s.active?'active':'inactive');
   box.readOnly=!!(isGit&&s.merged)
  }
  function write(text,style=''){
   const line=document.createElement('div');line.className=style;line.textContent=text;log.append(line);
   while(log.childElementCount>100)log.firstChild.remove();
   log.scrollTop=log.scrollHeight
  }
  function cancelReset(){resetting=false;q('[data-op=reset]').textContent='단계 초기화'}
  function history(){return (draft.steps||[]).map(([n,c])=>'v'+n+'  '+c).join('\n')||'저장된 명령이 없어요.'}
  const recent=[];let at=0;
  function submit(raw){
   const cmd=raw.trim();if(!cmd)return;
   cancelReset();input.value='';recent.push(cmd);at=recent.length;
   if(cmd==='clear'){log.replaceChildren();return}
   write('› '+cmd,'ops40-echo');
   if(cmd==='history'){write(history());return}
   const next=JSON.parse(JSON.stringify(s)),r=apply(next,k,cmd,v);
   if(r.changed){
    if(draft.steps?.length>=160)return write('저장 가능한 명령 수를 넘었어요. 현재 단계를 초기화하세요.');
    (draft.steps??=[]).push([phase,cmd,{...draft.edits}]);draft.edits={};s=next;status();onChange()
   }
   write(r.message,r.changed?'ops40-ok':'');
   if(cmd==='help')log.scrollTop+=log.lastChild.getBoundingClientRect().top-log.getBoundingClientRect().top-8
  }
  box.oninput=()=>{cancelReset();s.files[current]=box.value;(draft.edits??={})[current]=box.value;onChange()};
  q('form').onsubmit=e=>{e.preventDefault();submit(input.value);input.focus()};
  input.onkeydown=e=>{if(!e.isComposing&&['ArrowUp','ArrowDown'].includes(e.key)){e.preventDefault();at=Math.min(recent.length,Math.max(0,at+(e.key==='ArrowUp'?-1:1)));input.value=recent[at]||''}};
  q('[data-op=help]').onclick=()=>submit('help');q('[data-op=history]').onclick=()=>submit('history');
  q('[data-op=reset]').onclick=()=>{
   if(!resetting){resetting=true;q('[data-op=reset]').textContent='초기화 확정';write('현재 단계에서 수정한 파일과 실행 이력이 사라집니다. 한 번 더 눌러 확정하거나 다른 명령을 입력해 취소하세요.');return}
   draft.steps=(draft.steps||[]).filter(([n])=>n<phase);draft.edits={};onChange();mount(host,k,draft,onChange,v)
  };
  choose(current);write(isGit?'가상 저장소 · '+branch(v)+' → main · '+tag(v):'사용자 서비스 · display.service');
  write('help로 명령어를 확인하세요. ↑와 ↓로 최근 입력을 다시 불러옵니다.')
 }
 return {list,mount,grade,files,valid}
})();
