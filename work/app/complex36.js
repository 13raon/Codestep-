// Structural estimate only. Never execute learner text or expand user-defined calls.
const Complex36=(()=>{
 const unknown='판단 보류';
 const limit=()=>({time:unknown,space:unknown,line:1,reason:'한 번에 함수 하나를 선택해 다시 검사해 보세요.',spaceReason:'긴 식이나 깊은 중첩은 일부만 보고 크기를 단정하기 어려워요.',notes:['한 번에 64,000자, 논리 문장 4,000개, 중첩 40단계까지 살펴봐요.']});
 function mask(text,py){
  let quote='',block=false,line=false,out='';
  for(let i=0;i<text.length;i++){
   const c=text[i],pair=text.slice(i,i+2);
   if(c==='\n'){line=false;out+='\n';if(quote.length===1&&quote!=='`')quote='';continue}
   if(line){out+=' ';continue}
   if(block){if(pair==='*/'){block=false;i++;out+=' '}out+=' ';continue}
   if(quote){
    if(c==='\\'&&text[i+1]!=='\n'){i++;out+='  ';continue}
    if(text.startsWith(quote,i)){out+=' '.repeat(quote.length);i+=quote.length-1;quote=''}else out+=' ';
    continue
   }
   if((py&&c==='#')||(!py&&pair==='//')){line=true;out+=' ';continue}
   if(!py&&pair==='/*'){block=true;i++;out+='  ';continue}
   if(c==='"'||c==="'"||(!py&&c==='`')){
    quote=(py||c==='"')&&text.startsWith(c.repeat(3),i)?c.repeat(3):c;
    i+=quote.length-1;out+='0'+' '.repeat(quote.length-1);continue
   }
   out+=c
  }
  return out
 }
 const shape=(n,l)=>{
  const power=(v,k)=>k===0?'':k===1?v:k===2?v+'²':k===3?v+'³':v+'^'+k;
  const terms=[power('n',n),l?power('log',l)+' n':''].filter(Boolean);
  return 'O('+(terms.join(' ')||'1')+')'
 };
 function analyze(lang,source){
  if(typeof source!=='string'||source.length>64000)return limit();
  const py=['start','py','pi','piServer'].includes(lang),web=['js','ts'].includes(lang),java=lang==='java',cpp=!py&&!web&&!java;
  const s=mask(source.replace(/\r\n?/g,'\n'),py);
  if(!s.trim())return {time:unknown,space:unknown,line:1,reason:'분석할 문장을 입력해 주세요.',spaceReason:'빈 코드에서는 저장 공간을 추정할 수 없어요.',notes:[]};
  let max={n:0,l:0,line:1,desc:'입력 크기에 따라 늘어나는 반복이나 알려진 일괄 연산을 찾지 못했어요.'},memory=0,memLine=1,memDesc='추가로 늘어나는 저장소를 찾지 못했어요. 고정된 수의 변수만 쓴다고 가정해요.';
  let spaceLogs=0,issue=null,recursive=0,sort=false,sortSpace=false,loops=0,constant=false,branch=false;
  const notes=[],entries=[],containers=new Map(),sets=new Set(),stack=[];
  const storage=(degree,num,desc,logs=0)=>{if(degree>memory||degree===memory&&logs>spaceLogs){memory=degree;spaceLogs=logs;memLine=num;memDesc=desc}};
  const warn=(line,text)=>{if(!issue)issue={line,text}};
  function loop(head,line){
   loops++;
   if(py&&/\bsorted\s*\(/.test(head))statement(head.slice(head.indexOf('sorted')),line);
   const fixed=py?/^for\s+\w+\s+in\s+range\(\s*\d+\s*(?:,\s*\d+\s*){0,2}\)/.test(head):/^(?:for|for each)\s*\([^;]{0,160}=\s*\d+\s*;\s*\w+\s*(?:<=?|>=?)\s*\d+\s*;/.test(head);
   const always=/^while\s*(?:\(\s*)?(?:true|True|1)\s*[):]/.test(head)||/^for\s*\(\s*;\s*;\s*\)/.test(head);
   const log=/[*/]\s*=\s*[2-9]\d*\b|(?:>>|<<)=\s*[1-9]/.test(head);
   if(fixed)constant=true;
   const entry={kind:fixed?'fixed':log?'log':always?'always':/^while\b/.test(head)?'while':'linear',head,line};
   entries.push({code:'',line,loops:[...stack.filter(f=>f.kind),entry]});
   return entry
  }
  function statement(code,line){
   code=code.trim();if(!code)return;
   const active=stack.filter(f=>f.kind);
   for(const f of active){
    if(f.kind!=='while')continue;
    const update=code.match(/\b([A-Za-z_]\w*)\s*(?:(?:\*|\/\/?|<<|>>)=\s*([1-9]\d*)\b|=\s*\1\s*(?:\*|\/\/?|<<|>>)\s*([1-9]\d*)\b)/);
    if(update&&f.head.split(/\W+/).includes(update[1])&&(+update[2]>1||+update[3]>1||/[<>]{2}/.test(update[0])))f.kind='log'
   }
   let fn;for(let i=stack.length-1;i>=0;i--)if(stack[i].fn){fn=stack[i].fn;break}
   if(fn&&code.match(/[A-Za-z_$][\w$]*\s*\(/g)?.some(m=>m.slice(0,-1).trim()===fn))recursive=line;
   if(py){
    const comps=code.match(/\bfor\s+[\w, ]{1,90}?\s+in\b/g)||[];
    for(const _ of comps)active.push({kind:'linear',line});
    if(comps.length&&/[\[{]/.test(code))storage(comps.length,line,'컴프리헨션이 만드는 결과 원소를 모두 보관한다고 가정했어요.')
   }
   entries.push({code,line,loops:active})
  }
  function fnName(header){
   if(py)return header.match(/^(?:async\s+)?def\s+(\w+)\s*\(/)?.[1];
   const a=header.match(/(?:^|\s)(?:const|let|var)\s+(\w+)\s*=\s*(?:async\s+)?(?:\([^()]*\)|\w+)\s*=>/);
   if(a)return a[1];
   const name=header.match(/([A-Za-z_$][\w$]*)\s*\([^()]*\)\s*(?:const|noexcept|:[\w .<>\[\]]+)?\s*$/)?.[1];
   return name&&!/^(if|else|switch|catch|for|while|return|with|try)$/.test(name)?name:null
  }
  const lines=s.split('\n');let buf='',line=0,par=0,pending=0;
  function flush(open){
   let body=buf.trim();buf='';if(!body&&!open)return;
   const fn=fnName(body);
   if(!fn||!open)statement(body,line);
   if(open){
    const cb=body.match(/\.(?:map|forEach|filter|reduce|some|every|find)\s*\(/);
    const f=cb?loop('callback',line):{fn};
    f.pending=pending;f.par=par;stack.push(f);pending=0;par=0
   }else{stack.length=Math.max(0,stack.length-pending);pending=0}
  }
  for(let r=0;r<lines.length;r++){
   if(entries.length>4000||stack.length>40||buf.length>2300||lines[r].length>3500)return limit();
   const raw=lines[r];if(!raw.trim())continue;
   if(!buf.trim())line=r+1;
   if(py){
    if(buf==='')line=r+1;
    buf+=' '+raw.trim();
    for(const c of raw){if('([{'.includes(c))par++;if(')]}'.includes(c))par--}
    if(par>0)continue;
    const indent=lines[line-1].match(/^\s*/)[0].replace(/\t/g,'        ').length;
    while(stack.length&&stack.at(-1).indent>=indent)stack.pop();
    const code=buf.trim();buf='';
    const header=code.match(/^(?:(?:async\s+)?(?:def|for|with)|while|if|elif|else|class|try|except|finally)\b[^:]*:/);
    if(header){
     const h=header[0],f=/^(for|while)\b/.test(h)?loop(h,line):{fn:fnName(h)};
     if(/^(?:if|elif)\b/.test(h))statement(h,line);
     f.indent=indent;stack.push(f);statement(code.slice(h.length),line);
    }else statement(code,line)
   }else{
    if(raw.trim().startsWith('#'))continue;
    for(const c of raw){
     if(stack.length>40||entries.length>4000||buf.length>3500)return limit();
     if(c==='{'){flush(true);continue}
     if(c==='}'){
      flush(false);const f=stack.pop();if(f){stack.length=Math.max(0,stack.length-(f.pending||0));par=f.par||0}continue
     }
     if(c===';'&&par===0){flush(false);continue}
     if(!buf&&!c.trim())continue;
     if(!buf)line=r+1;buf+=c;
     if(c==='(')par++;
     if(c===')'&&--par===0&&/^(?:for|while)\s*\(/.test(buf)){
      stack.push(loop(buf,line));pending++;buf=''
     }
    }
    if(web&&!par&&buf&&!/[=,.:+&|?\-]$/.test(buf.trim())&&!/^[\w\s<>]*\([^()]*\)\s*$/.test(buf.trim()))flush(false);
    if(buf)buf+=' '
   }
  }
  if(buf.trim())statement(buf,line);
  if(entries.length>4000)return limit();
  for(const row of entries){
   const {code:c,line:num,loops:active}=row;
   let n=0,l=0,desc='';
   for(const f of active){
    if(f.kind==='always')warn(f.line,'끝나는 시점이 정해지지 않은 반복이에요. 이벤트 한 번을 처리하는 비용을 따로 살펴보세요.');
    if(f.kind==='while')warn(f.line,'while의 반복 횟수가 입력 크기와 어떻게 연결되는지 확인해야 해요.');
    if(f.kind==='linear')n++;if(f.kind==='log')l++
   }
   const depth=n;
   const sortHere=/\b(?:sorted|sort|stable_sort|qsort|toSorted)\s*\(/.test(c);
   const listAdd=c.match(/\b(\w+)\s*\.\s*(?:append|add|push|push_back|emplace_back|insert|put|set)\s*\(/);
   const memo=c.match(/\b(\w+)\s*=\s*(?:\[\s*\]|\{\s*\}|(?:new\s+)?(?:Set|Map|Array|ArrayList|HashSet|HashMap|list|dict|set)\s*[(<])/);
   if(memo){containers.set(memo[1],n);if(/\b(?:set|Set|Map|dict|HashSet|HashMap)\b/.test(c))sets.add(memo[1])}
   if(listAdd&&(n||l))storage(Math.max(n?1:0,n-(containers.get(listAdd[1])||0)),num,'반복할 때마다 원소를 보관하면 저장한 개수만큼 공간이 필요해요.',l);
   if(/\bnew\s+\w+\s*\[\s*\w+\s*\]\s*\[\s*\w+\s*\]/.test(c)||/\bvector\s*<\s*(?:std::)?vector\s*</.test(c))storage(2,num,'행과 열이 각각 n까지 커지는 2차원 저장소를 가정했어요.');
   else if(/\bnew\s+\w+\s*\[\s*[A-Za-z_]\w*\s*\]|\b(?:std::)?vector\s*<[^>]+>\s*\w+\s*\(\s*[A-Za-z_]|\b(?:Array|Uint\d+Array|Int\d+Array)\s*\(\s*[A-Za-z_]|\]\s*\*\s*[A-Za-z_]|\[\s*\.\.\.|\[:\]|\b(?:list|set|dict|sorted|Array\.from)\s*\(\s*\w|\.(?:split|map|filter|slice|toSorted|copy)\s*\(/.test(c))storage(1,num,'새로 만든 배열이나 컬렉션에 입력 크기만큼 원소가 남는다고 보았어요.');
   if(py&&/\bfor\s+/.test(c)&&/[\[{]/.test(c))desc='컴프리헨션에서 입력을 순회해요.';
   const membership=c.match(/\b(?:in|not\s+in)\s+(\w+)\b/);
   const method=c.match(/\b(\w+)\.(?:includes|indexOf|contains|index|count|find)\s*\(/);
   const matrix=/\bnew\s+\w+\s*\[\s*[A-Za-z_]\w*\s*\]\s*\[\s*[A-Za-z_]\w*\s*\]/.test(c);
   const dense=/\bnew\s+\w+\s*\[\s*[A-Za-z_]\w*\s*\]|\bvector\s*<[^>]+>\s*\w+\s*\(\s*[A-Za-z_]|\b(?:Uint|Int|Float)\d+Array\s*\(\s*[A-Za-z_]|\.fill\s*\(/.test(c);
   if(py&&/\]\s*\*\s*[A-Za-z_]\w*\s+for\b/.test(c))storage(2,num,'각 반복에서 길이 n인 목록을 새로 만들어 결과에 보관해요.');
   if(matrix||dense){
    n+=matrix?2:1;desc=matrix?'n행 n열 배열의 모든 원소를 초기화한다고 보았어요.':'길이 n인 저장소를 채우는 비용을 포함했어요.';
   }else if(sortHere){
    sort=true;n++;l++;sortSpace=true;desc='비교 정렬 한 번의 비용을 O(n log n)으로 가정했어요.';
   }else if(/\b(?:binary_search|lower_bound|upper_bound|bisect_left|bisect_right|binarySearch)\s*\(/.test(c)){l++;desc='임의 접근이 가능한 정렬된 자료에서 탐색 범위를 절반씩 줄이는 경우예요.'}
   else if((method&&!sets.has(method[1]))||(py&&membership&&!/\bfor\b/.test(c)&&!sets.has(membership[1]))||/\.(?:shift|unshift)\s*\(|\.pop\(\s*0\s*\)/.test(c)){
    n++;desc='배열에서 순차 탐색이나 맨 앞 원소 이동이 최대 n개에 영향을 준다고 가정해요.';branch=true
   }else if(/\.(?:map|filter|forEach|reduce|some|every|split|slice|copy)\s*\(|\b(?:sum|min|max|any|all|accumulate|reverse|list|set|dict|Array\.from)\s*\(\s*[A-Za-z_]\w*\s*\)|\[\s*\.\.\.|\[:\]|\]\s*\*\s*[A-Za-z_]/.test(c)){
    n++;desc='일괄 처리나 복사가 입력을 한 번 훑는다고 가정해요.'
   }
   if(n>depth&&depth>0&&desc)desc+=' 이 작업이 바깥 순회 안에서 반복돼요.';
   if(n>max.n||n===max.n&&l>max.l){
    if(!desc)desc=(n>=2?'입력 길이에 따라 늘어나는 반복이 '+n+'단계로 겹쳐요.':n===1?'입력을 한 번씩 훑는 반복이 보여요.':'')+(l?' 매 단계 값이 일정한 배수로 변하고 종료 조건에 가까워진다고 가정해요.':'');
    max={n,l,line:num,desc:desc.trim()}
   }
  }
  if(recursive)issue={line:recursive,text:'자기 자신을 호출해요. 호출 수, 입력 감소 폭, 중복 계산을 확인해야 해요.'};
  if(loops>1)notes.push('연달아 실행하는 반복은 비용을 더하고, 중첩된 반복은 안쪽 실행 횟수까지 계산해요.');
  if(constant)notes.push('숫자로 고정된 반복 범위는 입력이 늘어나도 그대로라고 보았어요.');
  if(branch)notes.push('해시 기반 집합이나 사전이라면 탐색 비용이 달라질 수 있어요.');
  if(sort)notes.push('정렬 방식과 비교 함수의 비용에 따라 실제 결과가 달라져요.');
  notes.push('n은 각 입력의 대표 크기예요. 보이는 구문만 추정하며 외부 함수 내부, 입출력, 실행 환경 비용은 제외해요.');
  const deferSpace=recursive||sortSpace&&!memory;
  return {time:issue?unknown:shape(max.n,max.l),line:issue?.line||max.line,
   reason:issue?issue.line+'줄 · '+issue.text:max.line+'줄 · '+max.desc,
   space:deferSpace?unknown:shape(memory,spaceLogs),
   spaceReason:recursive?'재귀 호출 깊이에 따라 호출 스택이 커져요.':deferSpace?'정렬 구현에 따라 작업 공간이 달라요.':(memory||spaceLogs?memLine+'줄 · ':'')+memDesc,
   notes}
 }
 return {analyze}
})();
