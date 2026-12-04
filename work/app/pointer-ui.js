COURSES.cpp.push(...POINTERS);
const taskCount=k=>k==='java'?JAVA_TASKS33.tasks.length:k==='start'?FIRST_TASKS.length:k==='github'?gitMissions.length:k==='piServer'?SERVER_TASKS.length:k==='piOS'?osMissions.length:k==='piCpp'?PI_CPP_TASKS.length:k==='pi'?PI_TASKS.length:k==='arduino'?BOARD_TASKS.length:PROBLEMS.length+(k==='cpp'?PTRTASKS.length:0)+(WRITE3[k]?.length||0);
const tasks=()=>lang()==='java'?JAVA_TASKS33.tasks:lang()==='start'?FIRST_TASKS:lang()==='piServer'?SERVER_TASKS:lang()==='piCpp'?PI_CPP_TASKS:lang()==='pi'?PI_TASKS:lang()==='arduino'?BOARD_TASKS:[...PROBLEMS,...(lang()==='cpp'?PTRTASKS:[]),...(WRITE3[lang()]||[])];
function ptrTasks(){
 return PTRTASKS.map((p,i)=>'<button class="listbtn" onclick="editProblem('+(16+i)+')"><span class="chip '+(P().solved.includes(i+16)?'':'gray')+'">'+(P().solved.includes(i+16)?icon('check',22):i+1)+'</span><div><small>C++ 포인터 실습</small>'+safe(p.title)+'</div><small>'+(P().solved.includes(i+16)?'완료':P().drafts[i+16]!==undefined?'이어서 풀기':'도전하기')+'　›</small></button>').join('')
}
function memoryPanel(){
 return '<div class="card pointer-card"><h3>포인터가 가리키는 값은?</h3><p>변수를 선택하고 <code>*p</code>로 그 값을 바꿔 보세요.</p><div id="memory">'+memory('a',7,12)+'</div></div>'
}
function memory(k,a,b){
 const cell=(key,v)=>'<button aria-pressed="'+(key===k)+'" onclick="point(\''+key+'\','+a+','+b+')" class="mem-cell '+(key===k?'selected':'')+'"><code>'+key+' = '+v+'</code><small>p = &amp;'+key+';</small></button>';
 return '<div class="mem-row">'+cell('a',a)+cell('b',b)+'</div><pre>int a = '+a+', b = '+b+';\nint* p = &amp;'+k+';   // *p 는 '+(k==='a'?a:b)+'</pre><div class="spread"><button class="btn" onclick="point(\''+k+'\','+(a+(k==='a'?1:0))+','+(b+(k==='b'?1:0))+')"><code>*p += 1;</code> 실행</button><button class="link" onclick="point(\'a\',7,12)">처음으로</button></div>'
}
function point(k,a,b){$('#memory').innerHTML=memory(k,a,b)}
