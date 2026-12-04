// Saved IDs, checkpoints and scoring stay shared with earlier versions.
const Lesson33=(()=>{
 const phases=['원리 이해','결과 예측','오류 분석','직접 작성','연결과 응용'];
 const title=['어떻게 작동할까요?','어떤 조건이 결과를 바꿀까요?','어디서 판단이 달라졌을까요?','원리를 표현으로 바꾸기','기억한 내용을 연결하기'];
 const box=(a,b)=>'<div class="result33"><b>'+safe(a)+'</b><span>'+safe(b)+'</span></div>';
 const pre=x=>'<pre>'+safe(x)+'</pre>',para=x=>'<p>'+safe(x)+'</p>';
 const details=(name,html)=>'<details><summary>'+safe(name)+'</summary>'+html+'</details>';
 const answer=q=>q.choices[q.answer];
 function content(i,writing=false){
  const list=lessons(),l=list[i],u=Math.floor(i/5),first=list[u*5],q=l.questions[0],j=l.step3;
  const custom=Worked34(i),legacy=j===undefined,rd=legacy?l.reading:first.reading;
  const rule=legacy?l.tip:first.tip,ex=rd?.examples?.[0],why=ex?.[2]||q.why;
  const sample=rd?.ctx||q.code||q.prompt,expected=ex?.[1]??answer(q);
  const head=custom?.[0]||title[j]||'이번 레슨의 핵심';
  let intro=custom?.[1]||rule,extra='',body='',name='예제로 이해하기';
  if(custom){
   body=pre(custom[2])+box('실행과 해석',custom[3])+'<div class="walk34">'+para(custom[4])+para(custom[5])+'</div>';
  }else if(legacy){
   if(rd){
    body=pre(sample)+box(ex[0],expected)+para(why);
    if(rd.examples.length>1)body+=details('다른 사례 '+(rd.examples.length-1)+'개 비교하기',rd.examples.slice(1).map(([a,b,c])=>box(a,b)+para(c)).join(''));
   }else{
    name='먼저 생각해 보기';
    body=para(q.prompt)+(q.code?pre(q.code):'')+details('답과 이유 확인하기',box('예제 풀이',answer(q))+para(q.why));
   }
   extra=Guide34(sample);
  }else if(j===0){
   body=pre(sample)+box(ex[0],expected)+para(why);
   extra=Guide34(sample);
  }else if(j===1||j===2){
   const err=j===2;
   name=err?'잘못된 판단 고치기':'먼저 결과 예상하기';
   body=pre(sample)+(err?'<div class="warn33"><b>다른 학습자의 잘못된 답</b>'+para(rd.examples[1][1])+'</div>':'');
   if(writing)body+=Path3.think(i);
   const solution=box(err?'바르게 고친 답':'결과',expected)+para(why);
   body+=writing?details(err?'수정 근거와 비교하기':'예상과 비교하기',solution):solution;
  }else if(j===3){
   name='빈칸을 직접 채워 보세요';
   body=pre(l.reading.ctx);
   if(writing){
    body+='<form id="fill34" class="answer34"><input aria-label="빈칸 연습 답" autocomplete="off" spellcheck="false" maxlength="160" placeholder="___에 들어갈 표현" value="'+safe(C().fill34?.[i]||'')+'"><button class="btn outline">확인</button></form><div id="fill-result34" role="status"></div>';
    body+=details('앞서 배운 예제 다시 보기',pre(sample)+para(why))
   }else body+=pre(sample)+para(why);
   extra=Guide34(l.reading.ctx);
  }else{
   name='설명할 수 있는지 확인하기';
   const recap=l.questions[1],prev=unitOrder()[unitNumber(u)-2];
   body=para('이 원리를 처음 듣는 사람에게 설명한다면 어떤 예를 들겠어요?');
   if(writing)body+='<label class="think31">내 말로 정리하기<textarea maxlength="700" placeholder="상황과 그 결과를 한 문장으로 써 보세요." oninput="Path3.note('+i+',this.value)">'+safe(C().forecast31?.[i])+'</textarea></label>';
   body+=details('예시와 비교하기',pre(sample)+box('예상 결과',expected)+para(why));
   if(recap&&recap.code&&recap.code!==sample){
    body+='<h3>앞에서 배운 내용 떠올리기</h3>'+pre(recap.code)+details('결과와 원리 확인하기',box('답',answer(recap))+para(recap.why));
   }else if(prev!==undefined)body+=details('이전 유닛 · '+unit(prev),para(list[prev*5].tip));
  }
  return '<article class="concept33"><small>01　개념 설명</small><h2>'+safe(head)+'</h2>'+para(intro)+'</article><article class="example33"><small>02　'+name+'</small>'+body+extra+'</article>'
 }
 function mountFill(i){
  const form=$('#fill34');if(!form)return;
  const input=form.querySelector('input'),out=$('#fill-result34'),l=lessons()[i],q=l.questions[0],key=answer(q).trim();
  input.oninput=()=>{(C().fill34??={})[i]=input.value;save();out.textContent=''};
  form.onsubmit=e=>{
   e.preventDefault();const v=input.value.trim();if(!v){out.textContent='먼저 입력해 보세요.';return}
   const ok=v===key;
   out.innerHTML=ok?box('완성했어요',l.reading.ctx.replace('___',()=>key)):'<div class="warn33"><b>다시 살펴보세요.</b>'+para(v.toLowerCase()===key.toLowerCase()?'알파벳의 대소문자를 확인하세요.':v.replace(/\s/g,'')===key.replace(/\s/g,'')?'띄어쓰기를 예제와 맞춰 보세요.':'빈칸 앞뒤에 이미 적힌 글자를 빼고 수업에서 배운 표현만 적어 보세요.')+'</div>';
   if(!ok)input.select()
  }
 }
 function open(i,review=false){
  const c=C(),l=lessons()[i],u=Math.floor(i/5);
  if(!l||Check32.guard(u))return;
  modal.close();session=null;editor=null;c.asked=true;if(!review)c.unit=u;save();
  const inProgress=c.pending?.type==='lesson'&&c.pending.id===i;
  const head='<div class="spread"><button class="link" onclick="nav(\''+(review?'review':'learn')+'\')">‹　'+(review?'복습 목록':'학습으로')+'</button><button class="book34" onclick="Glossary34.open()">'+icon('book',19)+' 용어 사전</button></div>';
  const progress='<div class="title33"><small>'+safe(label())+'　/　'+(advanced()?'심화':'기본')+'　·　유닛 '+unitNumber(u)+'　·　레슨 '+(i%5+1)+' / 5</small><h1>'+safe(l.title)+'</h1></div>';
  const strip='<div class="phase34" aria-label="유닛 순서">'+listFor(u).map((n,j)=>'<div class="'+(n===i?'here':c.done.includes(n)?'seen':'')+'" '+(n===i?'aria-current="step"':'')+'><span></span>'+safe(l.step3===undefined?'레슨 '+(j+1):phases[j])+'</div>').join('')+'</div>';
  const trial=i%5===4?'<div class="try34"><div><b>새로운 상황에 도전하기</b><small>코스별 응용 문제　·　첫 시도 성공 '+Challenge34.progress()+'</small></div>'+btn('응용 도전','Challenge34.open('+i+','+review+')','outline')+'</div>':'';
  root.innerHTML='<div class="read33">'+head+progress+strip+content(i,true)+Visual34.html(i)+demoBtn(i)+trial+'<div class="ready33"><small>총 '+(inProgress?c.pending.keys.length:l.questions.length)+'문제　·　'+Math.ceil((inProgress?c.pending.keys.length:l.questions.length)*.75)+'개 이상 맞히면 완료해요.</small>'+btn(inProgress?'퀴즈 이어하기':c.done.includes(i)?'퀴즈 다시 풀기　+5 XP':'퀴즈 시작하기　+15 XP',"begin('lesson',"+i+")")+'</div></div>';
  mountFill(i);Visual34.mount();Glossary34.decorate($('.read33'));scrollTo(0,0)
 }
 const listFor=u=>[0,1,2,3,4].map(j=>u*5+j);
 function peek(){
  if(!session||session.type==='test')return;
  const id=session.type==='lab'?session.id*5:session.keys[session.at][0];
  Skills32.hint();reference(question().from35??id)
 }
 function reference(id){
  popup('개념 다시 보기',content(id)+btn('문제로 돌아가기','modal.close()','full'));
  Glossary34.decorate(modal.querySelector('.dialogbody'))
 }
 return {open,peek,content,reference}
})();
