// Only project commands are interpreted here. File names are resolved in the current project.
const Terminal37=(()=>{
 const actions=['run','build','debug','step','continue','stop'];
 const help=[
  'ls                    파일 목록  (* 현재 파일)',
  'cat [파일]            파일 내용 보기',
  'open 파일 / touch 파일  파일 열기 / 새 파일 만들기',
  'input                 표준 입력 확인',
  'input 3 4             다음 실행의 입력을 3 4로 바꾸기',
  'input --clear         표준 입력 비우기  (줄바꿈은 \\n)',
  'build / run           빌드 / 실행',
  'break 3               현재 파일 3줄에 중단점 설정 또는 해제',
  'break math.py:5       다른 파일의 중단점 설정 또는 해제',
  'debug / vars          디버깅 시작 / 지역 변수 보기',
  'step / continue / stop  한 단계 / 계속 / 디버깅 종료',
  'clear / help          출력 비우기 / 명령어 보기',
  '↑ ↓  명령 기록 탐색    Ctrl + L  출력 비우기'
 ].join('\n');
 function mount(host,api){
  host.innerHTML=`<div class="term37" role="region" aria-label="프로젝트 터미널">
   <div class="term37-top">
    <strong><span aria-hidden="true">›_</span> 프로젝트 터미널</strong>
    <button type="button" data-cmd="help">명령어</button>
    <button type="button" data-cmd="clear">비우기</button>
   </div>
   <div class="term37-log" role="log" aria-label="터미널 출력" tabindex="0"></div>
   <div class="term37-prompt"><span aria-hidden="true">›</span>
    <input type="text" aria-label="프로젝트 명령어" spellcheck="false" autocomplete="off" autocapitalize="off" maxlength="4096" placeholder="명령어 입력  ·  help">
    <button type="button" data-cmd="submit" aria-label="명령 실행" title="명령 실행 (Enter)">↵</button>
   </div>
  </div>`;
  const log=host.querySelector('.term37-log'),box=host.querySelector('.term37-prompt input');
  const history=[];let cursor=0,draft='',size=0;
  function write(text,kind=''){
   let s=String(text??'');
   if(s.length>66000)s=s.slice(0,66000)+'\n… 긴 출력의 뒷부분을 생략했어요.';
   const item=document.createElement('div');item.className='term37-line '+kind;
   item.textContent=s;log.append(item);size+=s.length;
   while(log.childElementCount>300||size>200000){
    size-=log.firstChild.textContent.length;log.firstChild.remove()
   }
   log.scrollTop=log.scrollHeight;
   if(s===help)log.scrollTop+=item.getBoundingClientRect().top-log.getBoundingClientRect().top-10
  }
  function clear(){log.replaceChildren();size=0}
  function focus(){box.focus({preventScroll:true})}
  const warn=msg=>write(msg,'term37-warn');
  const usage=example=>warn('사용 예시  '+example);
  function known(name){
   if(api.files().includes(name))return true;
   warn('프로젝트에 해당 파일이 없어요. ls로 파일 목록을 확인하세요.');return false
  }
  async function execute(raw){
   const text=raw.trimStart(),verb=text.match(/^\S+/)[0].toLowerCase();
   const rest=text.slice(verb.length),arg=rest.trim();
   if((actions.includes(verb)||['ls','vars','help','clear'].includes(verb))&&arg)return usage(verb);
   if(actions.includes(verb))return api.action(verb);
   switch(verb){
    case 'help':return write(help);
    case 'clear':return clear();
    case 'ls':return write(api.files().map(n=>(n===api.current()?'* ':'  ')+n).join('\n')||'프로젝트가 비어 있어요.');
    case 'cat':{
     const name=arg||api.current();
     if(known(name))write(api.read(name)||'(빈 파일)');
     return
    }
    case 'open':
     if(!arg)return usage('open main.py');
     if(known(arg))return api.open(arg);
     return;
    case 'touch':
     if(!arg)return usage('touch helper.py');
     if(api.files().includes(arg))return warn('이미 있는 파일이에요. open으로 열어 보세요.');
     return api.create(arg);
    case 'input':{
     if(arg){
      const value=arg==='--clear'?'':rest.slice(1).replace(/\\(\\|n)/g,(_,c)=>c==='n'?'\n':'\\');
      await api.setInput(value)
     }
     return write('표준 입력\n'+(api.input()||'(비어 있음)'))
    }
    case 'break':{
     const match=/^(?:([^:]+):)?([1-9]\d*)$/.exec(arg);
     if(!match)return usage('break 3  ·  break helper.py:5');
     const name=match[1]||api.current(),line=Number(match[2]);
     if(!known(name))return;
     const total=api.read(name).split('\n').length;
     if(line>total)return warn(name+' 파일에는 '+total+'줄이 있어요.');
     const on=await api.toggle(name,line);
     if(typeof on==='boolean')write(name+' '+line+'줄 중단점 '+(on?'설정':'해제'));
     return
    }
    case 'vars':{
     const pairs=Object.entries(api.vars()||{});
     return write(pairs.length?pairs.map(([key,value])=>key+' = '+value).join('\n'):'표시할 지역 변수가 없어요. 디버깅 중 멈춘 줄에서 확인하세요.')
    }
    default:warn('지원하지 않는 명령이에요. help로 프로젝트 명령어를 확인하세요.')
   }
  }
  function submit(raw){
   if(!raw.trim())return;
   if(history[history.length-1]!==raw)history.push(raw);
   if(history.length>80)history.shift();
   cursor=history.length;draft='';box.value='';
   write('› '+raw,'term37-echo');
   execute(raw).catch(e=>warn(e?.message||'명령을 마치지 못했어요.'))
  }
  box.addEventListener('keydown',e=>{
   if(e.isComposing||e.keyCode===229)return;
   if(e.key==='Enter'||e.key==='ArrowUp'||e.key==='ArrowDown'||(e.ctrlKey&&e.key.toLowerCase()==='l')){
    e.preventDefault();e.stopPropagation();
    if(e.key==='Enter')return submit(box.value);
    if(e.key.toLowerCase()==='l')return clear();
    if(cursor===history.length)draft=box.value;
    cursor=Math.max(0,Math.min(history.length,cursor+(e.key==='ArrowUp'?-1:1)));
    box.value=history[cursor]??draft;
    box.setSelectionRange(box.value.length,box.value.length)
   }
  });
  for(const b of host.querySelectorAll('[data-cmd]'))b.onclick=()=>{
   focus();
   if(b.dataset.cmd==='submit')submit(box.value);
   else if(b.dataset.cmd==='clear')clear();
   else write(help)
  };
  write('이 프로젝트의 명령만 사용할 수 있어요.','term37-hint');
  write('ls  파일 목록    run  실행    help  명령어 보기','term37-hint');
  return {write,focus,clear}
 }
 return {mount}
})();
