// A portfolio contains only explicitly selected source snapshots and public documentation.
// It is not a learning-record backup. Never serialize a draft or assessment spec wholesale.
const FolioFiles42=(()=>{
 const tracks=['start','cpp','js','py','ts','java','arduino','pi','piCpp','piOS','piServer','github'];
 const extensions={py:['py'],cpp:['cpp','h','hpp'],java:['java'],js:['js','mjs','cjs'],ts:['ts']};
 const ignore=['# Generated files and local settings','__pycache__/','*.py[cod]','*.class','*.exe','*.o','*.out','node_modules/','build/','dist/','.venv/','.env','.env.*','.idea/','.vscode/','.DS_Store','Thumbs.db',''].join('\n');
 const md=value=>String(value??'').replace(/[\u0000-\u001F\u007F\u2028\u2029]+/g,' ').trim()
  .replace(/[\\`*_{}[\]()|!~#]/g,'\\$&').replace(/^([-+]) /,'\\$1 ').replace(/^(\d+)[.] /,'$1\\. ')
  .replace(/[&<>@]/g,c=>'&#'+c.charCodeAt(0)+';');
 const prose=value=>String(value??'').trim().split(/\r\n?|\n/).map(md).join('  \n');
 const json=value=>JSON.stringify(value,null,2)+'\n';
 const doc=parts=>parts.filter(Boolean).join('\n\n')+'\n';
 const section=(name,body)=>body?.trim()?'## '+name+'\n\n'+body:'';
 const isOps=k=>k==='github'||k==='piOS';
 function sources(k,draft){
  if(isOps(k)){
   const files=Ops40.files(k,draft);
   // Only output artifacts. The simulated console can include the author's private text.
   delete files['operations.txt'];
   return files
  }
  if(!draft?.files||!Object.hasOwn(extensions,draft.lang)||!Object.hasOwn(draft.files,draft.entry))throw Error('시작 파일과 언어를 확인하세요.');
  const seen=new Set();
  for(const [name,body] of Object.entries(draft.files)){
   const lower=name.toLowerCase();
   if(typeof body!=='string'||!name.match(/^[A-Za-z_][A-Za-z0-9_-]{0,47}[.][a-z]+$/)||/^(con|prn|aux|nul|com[1-9]|lpt[1-9])[.]/i.test(name)||seen.has(lower)||!extensions[draft.lang].includes(name.split('.')[1]))throw Error('소스 파일의 이름과 확장자를 확인하세요.');
   seen.add(lower)
  }
  return draft.files
 }
 function release(k,spec,r,v){
  const draft=v===2?r.draft:r.first;
  const tests=v===2?[...spec.tests,...spec.extra]:spec.tests;
  if(!r.releases?.[v-1]||r.tests?.[v-1]?.length!==tests.length||!r.tests[v-1].every(x=>x===true))return null;
  const files=sources(k,draft),date=r.releases[v-1];
  const examples=[...spec.tests.slice(0,2),...(v===2?spec.extra.slice(0,2):[])].map(({label,input,output})=>({label,input,output}));
  const report={track:k,project:spec.id,release:v,date,passed:tests.length,total:tests.length};
  return {files,draft,v,date,examples,report}
 }
 function inventory(){
  const rows=[];
  function add(id,folder,title,track,summary,snap,details={}){
   const kind=snap.v?'capstone':'workshop',sourceFiles=Object.keys(snap.files).sort();
   const lang=isOps(details.k)?'가상 작업 환경':names[snap.draft.lang];
   const stats=snap.v?'v'+snap.v+' · 테스트 '+snap.report.total+'개 통과':'소스 '+sourceFiles.length+'개 · 미채점';
   const files=['README.md',...sourceFiles.map(f=>'src/'+f),...(snap.v?['examples.json','assessment.json']:[])].map(f=>folder+'/'+f);
   const item={id,title,track,lang,kind,summary,date:snap.date||'',stats,files,sourceFiles};
   rows.push({item,folder,snap,...details})
  }
  for(const k of tracks){
   for(const spec of (isOps(k)?Ops40:Cases40).list(k)){
    const key=k+'-'+spec.id,r=S.capstone40?.[key];
    if(!r||![4,5].includes(r.stage))continue;
    const snap=release(k,spec,r,r.stage===5?2:1);
    if(snap)add('cap-'+key,'projects/'+key.toLowerCase(),spec.title,names[k],spec.summary,snap,{k,spec,r})
   }
  }
  const used=new Set();
  (S.workshop37?.projects||[]).forEach((p,i)=>{
   if(!Object.values(p.files).some(text=>text.trim()))return;
   const token=/^[a-f0-9]{24}$/i.test(p.folioId)?p.folioId:String(i);
   const base='projects/'+p.lang+'-'+token.slice(0,8).toLowerCase();
   let folder=base,n=1;
   while(used.has(folder))folder=base+'-'+(++n);
   used.add(folder);
   add('work-'+token,folder,p.name,'프로젝트 작업실','시작 파일 '+p.entry,{files:sources(null,p),draft:p})
  });
  return rows
 }
 function instructions(snap,k){
  if(isOps(k))return 'CodeStep의 가상 환경에서 검증한 결과물입니다. 아래 파일 목록에서 설정이나 데이터를 열어 보고 공개 예시와 비교할 수 있습니다.';
  const {lang,entry}=snap.draft;
  const matching=ext=>Object.keys(snap.files).filter(f=>f.endsWith(ext)).join(' ');
  const commands={
   py:['Python 3','python3 '+entry],js:['Node.js 22','node '+entry],
   cpp:['C++20을 지원하는 g++','g++ -std=c++20 '+matching('.cpp')+' -o program.out\n./program.out'],
   java:['JDK 17','javac -encoding UTF-8 '+matching('.java')+'\njava '+entry.slice(0,-5)],
   ts:['Node.js 22, TypeScript 5.7 이상과 Node.js 타입 선언(@types/node)','tsc --target ES2022 --module commonjs --strict --skipLibCheck --esModuleInterop --rewriteRelativeImportExtensions --outDir ../build '+matching('.ts')+'\nnode ../build/'+entry.slice(0,-3)+'.js']
  };
  const [tool,cmd]=commands[lang];
  return tool+' 환경에서 이 문서가 있는 폴더를 열고 아래 명령을 실행합니다. 시작 파일은 [`'+entry+'`](src/'+entry+')입니다.\n\n```sh\ncd src\n'+cmd+'\n```'+
   (snap.v?'\n\n[공개 예시](examples.json)의 input을 표준 입력으로 넣고 output과 비교합니다.':'\n\n표준 입력과 프로젝트에서 사용하는 추가 라이브러리는 별도로 준비합니다.')
 }
 function render(out,row,snap,folder,note,history){
  const {item,k,spec,r}=row, sourceNames=Object.keys(snap.files).sort();
  const put=(path,text)=>{out[folder+'/'+path]=text};
  for(const f of sourceNames)put('src/'+f,snap.files[f]);
  const parts=['# '+md(item.title),item.track+' · '+item.lang+(snap.v?' · v'+snap.v+' · '+md(snap.date):''),section('프로젝트 소개',prose(note))];
  if(snap.v){
   put('examples.json',json(snap.examples));put('assessment.json',json(snap.report));
   parts.push(section('요구사항',prose(spec.brief)+'\n\n'+prose(spec.format)),section('설계',prose(r.design)),section('경계 사례',prose(r.boundary)));
   if(snap.v===2)parts.push(section('변경 요청',prose(spec.change)),section('변경 내역과 검증',prose(r.change)));
   parts.push(section('테스트 결과','전체 '+snap.report.total+'개 통과 · [평가 기록](assessment.json) · [공개 예시](examples.json)'+(history?'\n\n[첫 배포의 소스와 검증 결과](history/v1/README.md)':'')))
  }
  parts.push(section(isOps(k)?'결과 확인':'실행 방법',instructions(snap,k)),snap.v?section('사용 안내',prose(r.guide)):'',
   section('파일 목록',sourceNames.map(f=>'- [`'+f+'`](src/'+f+')').join('\n')));
  put('README.md',doc(parts))
 }
 function build(ids,options={}){
  if(!Array.isArray(ids)||!ids.length)throw Error('내보낼 프로젝트를 선택해 주세요.');
  const rows=new Map(inventory().map(row=>[row.item.id,row]));
  const out={'.gitignore':ignore},links=[];
  for(const id of new Set(ids)){
   const row=rows.get(id);
   if(!row)throw Error('선택한 프로젝트가 바뀌었어요. 목록에서 다시 선택해 주세요.');
   const {item,snap,folder,k,spec,r}=row;
   const first=options.history&&snap.v===2?release(k,spec,r,1):null;
   if(first)render(out,row,first,folder+'/history/v1','',false);
   render(out,row,snap,folder,options.notes?.[id],!!first);
   links.push('### ['+md(item.title)+']('+folder+'/README.md)\n\n'+item.track+' · '+item.lang+' · '+item.stats+(item.date?' · '+md(item.date):'')+'\n\n'+prose(options.notes?.[id]||item.summary))
  }
  const author=md(options.author);
  out['README.md']=doc(['# '+(md(options.title)||'개발 포트폴리오'),author?'작성자 '+author:'',prose(options.intro),'## 프로젝트 '+links.length+'개',...links]);
  return out
 }
 return {list:()=>inventory().map(row=>row.item),build}
})();
