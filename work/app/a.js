(() => {
for (const lang of ['py','js']) {
  const py = lang === 'py', d = (a,b) => py ? a : b, lessons = window.COURSES[lang] = [];
  const say = x => (py?'print':'console.log')+'('+x+')';
  const set = (name,value) => (py?'':'let ')+name+' = '+value;
  const join = (...lines) => lines.join('\n');
  const q = (prompt,code,answer,others,why) => {
    const choices = [answer,...others.split('|')].map(String);
    const pos = (lessons.length*3 + code.length + prompt.length)%4;
    choices.unshift(...choices.splice(4-pos));
    return {prompt,code,choices,answer:pos,why};
  };
  const out = (code,a,o,w) => q('화면에 무엇이 출력될까요?',code,a,o,w);
  const expr = (code,a,o,w) => out(say(code),a,o,w);
  const add = (title,tip,...questions) => lessons.push({title,tip,questions});
  const T=d('True','true'), F=d('False','false'), eq=d('==','==='), ne=d('!=','!=='), and=d('and','&&'), or=d('or','||'), not=d('not ','!');
  const len=x=>d('len('+x+')',x+'.length');
  const loop=(v,seq,body)=>d('for '+v+' in '+seq+':\n    '+body,'for (const '+v+' of '+seq+') {\n  '+body+'\n}');
  const cond=(test,a,b)=>d('if '+test+':\n    '+a+(b?'\nelse:\n    '+b:''),'if ('+test+') {\n  '+a+'\n}'+(b?' else {\n  '+b+'\n}':''));
  const fn=(name,params,body)=>d('def '+name+'('+params+'):\n    return '+body,'function '+name+'('+params+') {\n  return '+body+'\n}');
  add('첫 출력',say('"안녕"')+'처럼 따옴표로 감싼 글자를 출력해 보세요.',
    expr('"반가워요"','반가워요','"반가워요"|안녕|오류','따옴표는 문자열의 경계를 표시하고 출력할 때는 사라져요.'),
    q('숫자 7을 출력하는 코드는 어느 것일까요?','',say('7'),say('1')+'|'+say('77')+'|'+say('0'),'괄호 안에 출력할 값 7을 넣어요.'),
    out(join(say('"봄"'),say('"여름"')),'봄\n여름','여름\n봄|봄여름|여름','코드는 위에서부터 실행되고 두 출력은 줄이 나뉘어요.'),
    out(join(d('# 메모','// 메모'),say('"출발!"')),'출발!','메모|메모 출발!|오류',d('#','//')+' 뒤의 내용은 한 줄 주석이라 실행되지 않아요.'));
  add('변수에 값 담기',set('score','10')+'처럼 이름을 정하고 = 오른쪽 값을 저장하세요.',
    out(join(set('score','8'),say('score')),8,'score|0|10','score에 담은 값은 8이에요.'),
    out(join(set('pet','"토끼"'),say('"pet"')),'pet','토끼|"토끼"|오류','따옴표 속 pet은 글자 그대로 출력돼요.'),
    out(join(set('x','2'),'x = 9',say('x')),9,'2|11|29','다시 값을 넣으면 마지막으로 넣은 9가 남아요.'),
    out(join(set('x','4'),set('y','x'),'x = 6',say('y')),4,'6|10|x','y에 숫자 4를 복사한 뒤 x만 바꿨어요.'));
  add('숫자 계산','곱셈과 나눗셈은 덧셈보다 먼저 계산해요. 괄호로 순서를 바꿀 수 있어요.',
    expr('3 + 2 * 4',11,'20|14|9','2 × 4를 먼저 계산하고 3을 더해요.'),
    expr('(3 + 2) * 4',20,'11|9|24','괄호 속 5를 먼저 구한 뒤 4를 곱해요.'),
    expr('17 % 5',2,'3|5|12','%는 나머지 연산자예요. 17을 5로 나누면 2가 남아요.'),
    out(join(set('coins','12'),'coins -= 5',say('coins')),7,'5|12|17','-= 5는 현재 값에서 5를 빼서 다시 저장해요.'));
  add('문자열 연결','+로 두 문자열을 이을 수 있어요. 공백도 한 글자로 취급해요.',
    expr('"코" + "딩"','코딩','코 딩|딩코|코+딩','두 글자 사이에 공백을 넣지 않았어요.'),
    expr('"2" + "3"','23','5|6|32','따옴표로 감싼 숫자는 문자열이라 그대로 이어져요.'),
    expr(len('"A B"'),3,'2|4|1','A와 B 사이의 공백도 길이에 포함돼요.'),
    out(join(set('name','"별"'),say('"안녕, " + name')),'안녕, 별','안녕, name|안녕,별|별','첫 문자열 끝의 공백 뒤에 name의 값이 붙어요.'));
  add('자료형 바꾸기',d('int("7")은 정수 7을, str(7)은 문자열 "7"을 만들어요.','Number("7")은 숫자 7을, String(7)은 문자열 "7"을 만들어요.'),
    expr(d('int','Number')+'("12") + 3',15,'123|9|오류','문자열을 숫자로 변환한 뒤 3을 더해요.'),
    expr(d('str','String')+'(8) + "0"','80','8|0|오류','8을 문자열로 바꿔서 "0"과 연결했어요.'),
    q('문자열에 해당하는 값은 무엇일까요?','','"42"','42|4.2|'+T,'따옴표로 둘러싼 값은 문자열이에요.'),
    expr(d('float("2.5")','Number("2.5")')+' + 1',3.5,'2.51|3|오류','소수도 숫자로 바꾸면 덧셈을 할 수 있어요.'));
  add('참과 거짓','같은 값인지 확인할 때는 '+eq+', 다른 값인지 확인할 때는 '+ne+'를 써요.',
    expr('5 > 3',T,F+'|5|3','5는 3보다 커서 참이에요.'),
    expr('4 < 4',F,T+'|4|0','<는 두 값이 같을 때 거짓이에요.'),
    expr('6 '+eq+' 2 * 3',T,F+'|6|오류','양쪽 값이 모두 6이에요.'),
    q('점수가 80점 이상인 조건은 무엇일까요?',set('score','80'),'score >= 80','score > 80|score < 80|score '+ne+' 80','이상은 경계값 80도 포함해요.'));
  add('조건에 따라 선택',d('if 뒤에 조건과 콜론을 쓰고 실행할 줄을 들여쓰세요.','if의 괄호에 조건을 쓰고 실행할 코드를 중괄호로 감싸세요.'),
    out(cond('7 > 2',say('"통과"'),say('"대기"')),'통과','대기|통과 대기|오류','조건이 참이므로 첫 번째 블록만 실행해요.'),
    out(join(set('n','9'),cond('n % 2 '+eq+' 0',say('"짝수"'),say('"홀수"'))),'홀수','짝수|9|0','9를 2로 나눈 나머지가 1이라 else로 넘어가요.'),
    out(join(set('x','5'),cond('x > 5','x += 3'),say('x')),5,'8|3|0','5는 5보다 크지 않으므로 더하지 않아요.'),
    q('조건이 거짓일 때 실행되는 부분을 시작하는 단어는 무엇일까요?',cond('2 > 3',say('1'),say('0')),'else','if|for|return','else 블록은 앞의 조건이 거짓일 때 실행돼요.'));
  add('조건 조합',and+'는 두 조건이 모두 참일 때, '+or+'는 하나라도 참일 때 성립해요.',
    expr(T+' '+and+' '+F,F,T+'|1|오류','한쪽이 거짓이라 전체도 거짓이에요.'),
    expr(F+' '+or+' '+T,T,F+'|0|오류','오른쪽 조건이 참이면 충분해요.'),
    expr(not+'(3 > 1)',F,T+'|3|오류','부정 연산자는 참과 거짓을 뒤집어요.'),
    out(join(set('age','15'),say('age >= 13 '+and+' age <= 19')),T,F+'|15|19','15는 두 경곗값 사이에 있어 두 조건을 모두 만족해요.'));
  const repeat=(n,body)=>d('for i in range('+n+'):\n    '+body,'for (let i = 0; i < '+n+'; i++) {\n  '+body+'\n}');
  add('정해진 횟수 반복',d('range(3)은 0, 1, 2를 차례로 만들어요.','i가 0에서 시작해 1씩 증가하면 i < 3일 때 0, 1, 2를 거쳐요.'),
    q('별은 몇 번 출력될까요?',repeat(3,say('"★"')),3,'2|4|0','0, 1, 2에서 한 번씩 실행돼요.'),
    out(repeat(2,say('i')),'0\n1','1\n2|0\n1\n2|2','0부터 시작하고 2에 도달하면 멈춰요.'),
    out(join(set('s','0'),repeat(4,'s += i'),say('s')),6,'4|10|3','0 + 1 + 2 + 3은 6이에요.'),
    out(join(set('n','1'),repeat(3,'n *= 2'),say('n')),8,'6|3|4','1에서 시작해 2를 세 번 곱해요.'));
  const wh=(test,body)=>d('while '+test+':\n    '+body,'while ('+test+') {\n  '+body+'\n}');
  add('조건이 맞는 동안','while은 반복하기 전에 매번 조건을 확인해요. 조건이 언젠가 거짓이 되도록 값을 바꾸세요.',
    out(join(set('n','0'),wh('n < 3','n += 1'),say('n')),3,'0|2|4','n이 3이 되는 순간 조건이 거짓이 돼요.'),
    out(join(set('n','5'),wh('n < 2','n += 1'),say('n')),5,'2|6|0','처음부터 조건이 거짓이면 한 번도 실행하지 않아요.'),
    out(join(set('n','7'),wh('n > 0','n -= 2'),say('n')),-1,'0|1|7','7, 5, 3, 1에서 각각 2를 빼고 -1에서 멈춰요.'),
    q('이 반복문을 즉시 끝내는 키워드는 무엇일까요?',wh(T,'____'),'break','continue|if|else','break는 현재 반복문에서 즉시 빠져나와요.'));
  const list=d('리스트','배열');
  add(list+' 시작',list+'는 여러 값을 순서대로 담아요. 첫 번째 값의 위치는 0이에요.',
    out(join(set('a','[7, 4, 9]'),say('a[0]')),7,'0|4|9','첫 번째 원소는 0번 위치에 있어요.'),
    out(join(set('a','["빨강", "파랑", "초록"]'),say('a[2]')),'초록','빨강|파랑|2','2번 위치는 세 번째 원소예요.'),
    expr(len('[1, 1, 2, 2]'),4,'2|3|6','값이 같아도 각 원소를 한 번씩 세요.'),
    out(join(set('a','[3, 5, 7]'),say('a[0] + a[1]')),8,'12|10|15','첫 두 원소는 3과 5예요.'));
  const append=d('append','push');
  add(list+' 수정','.'+append+'(값)은 맨 뒤에 값을 추가하고 .pop()은 마지막 값을 꺼내요.',
    out(join(set('a','[2, 3]'),'a.'+append+'(8)',say('a[2]')),8,'2|3|오류','8이 맨 뒤인 2번 위치에 들어가요.'),
    out(join(set('a','[7, 8, 9]'),say('a.pop()')),9,'7|8|3','pop()은 마지막 원소 9를 꺼내 반환해요.'),
    out(join(set('a','[1, 2]'),'a[1] = 6',say('a[0] + a[1]')),7,'3|8|9','두 번째 원소가 6으로 바뀌어 합은 7이에요.'),
    out(join(set('a','[1]'),'a.pop()',say(len('a'))),0,'1|2|오류','유일한 원소를 제거하면 비어 있어요.'));
  add('문자열 다루기','문자열도 0부터 위치를 세요. '+d('s[1:3]','s.slice(1, 3)')+'은 1번부터 3번 직전까지 잘라요.',
    expr('"CODE"[1]','O','C|D|E','1번은 두 번째 글자 O예요.'),
    expr(d('"HELLO"[1:4]','"HELLO".slice(1, 4)'),'ELL','HELL|ELLO|HEL','1, 2, 3번 위치의 글자만 포함해요.'),
    expr(d('"go".upper()','"go".toUpperCase()'),'GO','go|Go|gO','모든 영문 소문자를 대문자로 바꿔요.'),
    expr(len('"a,b,c".split(",")'),3,'2|5|1','쉼표 두 개를 기준으로 a, b, c 세 부분이 생겨요.'));
  const obj='{"name": "두리", "level": 2}';
  add(d('딕셔너리','객체')+'로 묶기','키와 값을 쌍으로 저장해요. user["name"]으로 name에 대응하는 값을 읽어요.',
    out(join(set('user',obj),say('user["name"]')),'두리','name|level|2','name이라는 키에 두리라는 값이 연결돼요.'),
    out(join(set('user',obj),'user["level"] += 1',say('user["level"]')),3,'1|2|두리','기존 level 값인 2에 1을 더했어요.'),
    out(join(set('bag','{}'),'bag["coin"] = 5',say('bag["coin"]')),5,'0|coin|오류','비어 있는 '+d('딕셔너리','객체')+'에 새 키와 값을 추가했어요.'),
    out(join(set('team','{"scores": [8, 9]}'),say('team["scores"][1]')),9,'8|1|17','scores에서 꺼낸 '+list+'의 두 번째 값은 9예요.'));
  add('여러 값 순회하기',d('for x in items','for (const x of items)')+'로 각 원소를 앞에서부터 하나씩 처리해요.',
    out(loop('x','[2, 4]',say('x * 2')),'4\n8','2\n4|6|8\n4','각 원소에 2를 곱해서 순서대로 출력해요.'),
    out(join(set('s','0'),loop('x','[3, 1, 5]','s += x'),say('s')),9,'3|5|8','0에 3, 1, 5를 차례대로 더해요.'),
    out(join(set('s','""'),loop('c','"ABC"','s = c + s'),say('s')),'CBA','ABC|A|C','매번 새 글자를 앞에 붙여 순서가 뒤집혀요.'),
    out(join(set('n','0'),loop('x','[4, 7, 9]',d('if x > 5:\n        n += 1','if (x > 5) n += 1')),say('n')),2,'1|3|16','5보다 큰 값은 7과 9 두 개예요.'));
  add('함수 만들기',d('def','function')+'로 함수에 이름을 붙여요. return은 계산한 값을 호출한 곳으로 돌려줘요.',
    out(join(fn('double','x','x * 2'),say('double(6)')),12,'6|8|36','x 자리에 6이 들어가 6 × 2를 계산해요.'),
    out(join(fn('add','a, b','a + b'),say('add(3, 4)')),7,'34|12|1','a에 3, b에 4를 전달해요.'),
    q('함수의 결과를 돌려주는 키워드는 무엇일까요?',fn('one','','1').replace('return','____'),'return','break|for|if','return 뒤에 돌려줄 값을 적어요.'),
    out(join(fn('hello','','"안녕"'),say('hello() + "!"')),'안녕!','hello!|안녕|!','hello()가 돌려준 문자열 뒤에 느낌표를 붙여요.'));
  add('매개변수와 기본값','매개변수에 기본값을 정하면 호출할 때 그 인수를 생략할 수 있어요.',
    out(join(fn('plus','x, n=1','x + n'),say('plus(4)')),5,'4|1|오류','n을 생략하면 기본값 1을 써요.'),
    out(join(fn('plus','x, n=1','x + n'),say('plus(4, 3)')),7,'5|4|8','직접 전달한 3을 n에 사용해요.'),
    out(join(fn('sub','a, b','a - b'),say('sub(2, 7)')),-5,'5|9|14','순서대로 2에서 7을 빼요.'),
    out(join(fn('square','x','x * x'),say('square(square(2))')),16,'4|8|6','안쪽 호출 결과 4를 다시 제곱해요.'));
  add('함수와 조건식','비교 결과도 함수에서 반환할 수 있어요. 결과를 if의 조건으로 사용해 보세요.',
    out(join(fn('even','n','n % 2 '+eq+' 0'),say('even(8)')),T,F+'|8|0','8을 2로 나눈 나머지가 0이므로 참을 돌려줘요.'),
    out(join(fn('passTest','n','n >= 60'),say('passTest(59)')),F,T+'|59|60','59는 60보다 작아 기준을 통과하지 못해요.'),
    out(join(fn('empty','a',len('a')+' '+eq+' 0'),cond('empty([])',say('"비었어요"'),say('"있어요"'))),'비었어요','있어요|0|오류','빈 '+list+'의 길이는 0이므로 조건이 참이에요.'),
    out(join(fn('inRange','x','x > 0 '+and+' x < 10'),say('inRange(10)')),F,T+'|10|0','x < 10에는 10이 포함되지 않아요.'));
  const transform=(op)=>d('['+op+' for x in a]','a.map(x => '+op+')');
  const filter=test=>d('[x for x in a if '+test+']','a.filter(x => '+test+')');
  add('변환과 필터링',d('[x * 2 for x in a]는 각 값을 두 배로 만들어요. 뒤에 if를 붙이면 원소를 고를 수 있어요.','map은 각 값을 변환하고 filter는 조건에 맞는 원소만 남겨요.'),
    out(join(set('a','[1, 2, 3]'),set('b',transform('x * 2')),say('b[1]')),4,'2|6|3','두 번째 원소 2를 두 배로 만들어요.'),
    out(join(set('a','[2, 5, 8]'),set('b',filter('x > 4')),say(len('b'))),2,'1|3|0','5와 8이 조건에 맞아요.'),
    out(join(set('a','[1, 3, 4, 6]'),set('b',filter('x % 2 '+eq+' 0')),say('b[0]')),4,'1|3|6','짝수만 남기면 첫 번째 값은 4예요.'),
    out(join(set('a','[2, 4]'),set('b',transform('x + 1')),say('a[0]')),2,'3|4|5','변환 결과는 새 '+list+' b에 담고 원본 a는 그대로 둬요.'));
  add('미니 프로젝트 · XP 계산','학습 점수를 모으고 목표 달성 여부를 판단해 보세요. 변수 값이 바뀌는 순서를 따라가세요.',
    out(join(set('xp','0'),loop('score','[10, 15, 10]','xp += score'),say('xp')),35,'30|25|15','레슨 세 개의 점수를 모두 합하면 35점이에요.'),
    out(join(fn('bonus','days','days * 2'),set('xp','20'),say('xp + bonus(3)')),26,'23|60|22','3일 보너스 6점을 원래 20점에 더해요.'),
    out(join(set('xp','30'),cond('xp >= 30',say('"목표 달성"'),say('"도전 중"'))),'목표 달성','도전 중|30|오류','목표와 같은 점수도 달성으로 처리해요.'),
    out(join(set('log','[10, 0, 20, 5]'),set('active',filter('x > 0').replace(py?' in a ':'a.filter',py?' in log ':'log.filter')),say(len('active'))),3,'4|2|35','점수가 0보다 큰 날만 세면 총 3일이에요.'));
}
})();
(() => {
for(const lang of ['py','js']){
const py=lang==='py', d=(a,b)=>py?a:b, course=window.COURSES[lang];
function lesson(title,tip,rows){
  const questions=rows.map(([prompt,code,options,why],i)=>{
    const choices=options.split('|'),answer=(course.length*7+i*3+prompt.length)%4;
    choices.splice(answer,0,choices.shift());
    return {prompt,code,choices,answer,why};
  });
  course.push({title,tip,questions});
}
const output=(code,choices,why)=>['실행 결과는 무엇일까요?',code,choices,why];
const ask=(prompt,choices,why)=>[prompt,'',choices,why];
const run=(p,j,choices,why)=>output(d(p,j),choices,why);
lesson('참조와 복사','두 이름이 같은 객체를 가리킬 수 있어요. 얕은 복사는 바깥 컨테이너만 새로 만들어요.',[
 run('a = [1]\nb = a\nb.append(2)\nprint(len(a))','const a = [1], b = a\nb.push(2)\nconsole.log(a.length)','2|1|0|오류','a와 b가 같은 객체를 가리켜요.'),
 run('a = [1]\nb = a.copy()\nb[0] = 9\nprint(a[0])','const a = [1], b = [...a]\nb[0] = 9\nconsole.log(a[0])','1|9|0|오류','복사본의 첫 칸만 수정했어요.'),
 run('a = [[1]]\nb = a.copy()\nb[0][0] = 9\nprint(a[0][0])','const a = [[1]], b = [...a]\nb[0][0] = 9\nconsole.log(a[0][0])','9|1|0|오류','안쪽 객체는 공유하므로 변경이 원본에도 보여요.'),
 ask('중첩된 숫자 목록을 내부까지 독립적으로 복사하려면?',d('copy.deepcopy(a)|a.copy()|a[:]|b = a','structuredClone(a)|[...a]|a.slice()|const b = a'),'중첩된 일반 데이터까지 복제해야 내부 변경을 격리할 수 있어요.')]);
lesson('함수도 값이에요','함수를 변수에 담거나 다른 함수에 전달할 수 있어요. 괄호를 붙이는 순간 호출돼요.',[
 run('def inc(x): return x + 1\nf = inc\nprint(f(4))','const inc = x => x + 1\nconst f = inc\nconsole.log(f(4))','5|4|inc|오류','함수 자체를 f에 할당했어요.'),
 run('def twice(f, x): return f(f(x))\nprint(twice(lambda x: x * 3, 2))','const twice = (f, x) => f(f(x))\nconsole.log(twice(x => x * 3, 2))','18|12|6|9','2에 3을 두 번 곱해요.'),
 ask('함수를 즉시 실행하지 않고 전달하는 표현은?', 'register(save)|register(save())|save()|register("save")','save는 함수 값이고 save()는 실행 결과예요.'),
 ask('고차 함수의 정의에 맞는 것은?', '함수를 받거나 반환하는 함수|항상 재귀하는 함수|변수가 많은 함수|비동기 전용 함수','함수 값을 입력이나 출력으로 다루는 함수를 말해요.')]);
lesson('클로저','함수가 자신이 만들어진 범위의 변수를 기억하면 바깥 함수가 끝난 뒤에도 그 값을 사용할 수 있어요.',[
 run('def make(n):\n    return lambda x: x + n\nf = make(7)\nprint(f(3))','const make = n => x => x + n\nconst f = make(7)\nconsole.log(f(3))','10|3|7|오류','반환된 함수가 n이 7인 환경을 참조해요.'),
 run('def make(n): return lambda: n\na, b = make(2), make(9)\nprint(a())','const make = n => () => n\nconst a = make(2), b = make(9)\nconsole.log(a())','2|9|11|오류','각 호출은 서로 다른 지역 범위를 만들어요.'),
 run('def make():\n    x = 1\n    f = lambda: x\n    x = 8\n    return f\nprint(make()())','function make() {\n  let x = 1\n  const f = () => x\n  x = 8\n  return f\n}\nconsole.log(make()())','8|1|0|오류','클로저는 변수의 바뀐 값을 읽어요.'),
 ask('카운터별 상태를 독립적으로 유지하려면?', '생성 함수마다 지역 변수 만들기|모든 카운터가 전역 변수 공유|호출할 때마다 0 반환|하나의 상수만 공유','생성 함수의 호출마다 새 환경이 생겨요.')]);
lesson('클래스와 인스턴스',d('__init__에서 self에 인스턴스별 속성을 저장해요.','constructor에서 this에 인스턴스별 속성을 저장해요.'),[
 run('class Cat:\n    def __init__(self, n): self.n = n\nprint(Cat(3).n)','class Cat { constructor(n) { this.n = n } }\nconsole.log(new Cat(3).n)','3|n|Cat|오류','생성 시 받은 숫자를 n 속성에 저장했어요.'),
 ask('인스턴스를 만들 때 초기화 작업을 담당하는 것은?',d('__init__|__repr__|__len__|__iter__','constructor|toString|valueOf|length'),'초기화 단계에서 필요한 상태를 준비해요.'),
 ask('모든 객체가 서로 다른 장바구니를 가져야 한다면?',d('self.items = []를 __init__에 작성|클래스에 items = []만 선언|전역 목록 사용|하나의 목록을 모두에게 전달','constructor에서 this.items = []|static items = []만 사용|전역 배열 사용|공유 배열 하나를 모두에게 전달'),'객체를 생성할 때마다 새 목록을 만들면 공유 문제가 사라져요.'),
 run('class Box:\n    def size(self): return 2\nb = Box()\nprint(b.size() + 1)','class Box { size() { return 2 } }\nconst b = new Box()\nconsole.log(b.size() + 1)','3|2|1|오류','메서드가 반환한 값에 1을 더해요.')]);
lesson('다형성과 합성','같은 메서드를 서로 다르게 구현할 수 있어요. 필요한 동작을 별도 객체로 받아 조합할 수도 있어요.',[
 run('class A:\n    def f(self): return 1\nclass B(A):\n    def f(self): return 4\nprint(B().f())','class A { f() { return 1 } }\nclass B extends A { f() { return 4 } }\nconsole.log(new B().f())','4|1|5|오류','자식 클래스의 메서드가 부모 구현을 재정의해요.'),
 ask('부모 클래스의 f 메서드를 호출하는 표현은?',d('super().f()|parent::f()|this.super.f()|base->f()','super.f()|super().f()|parent::f()|base->f()'),'super를 통해 상위 구현에 접근해요.'),
 ask('저장 방식을 파일에서 메모리로 쉽게 교체하려면?', '저장 객체를 인수로 전달|저장 경로를 곳곳에 고정|함수마다 같은 코드 복사|호출부에서 내부 필드 직접 수정','동작을 외부에서 주입하면 구현을 교체하기 쉬워요.'),
 ask('서로 다른 클래스가 같은 draw() 호출에 각자 반응하는 성질은?', '다형성|직렬화|정렬|캐싱','공통 호출 방식 아래 실제 구현이 달라져요.')]);
if(py){
lesson('이름과 스코프','지역 → 바깥 함수 → 전역 → 내장 범위 순으로 이름을 찾아요. 대입은 기본적으로 지역 변수를 만들어요.',[
 output('x = 7\ndef f():\n    x = 2\nf()\nprint(x)','7|2|9|오류','함수 안에서 새 지역 변수 x를 만들었어요.'),
 output('x = 3\ndef f():\n    print(x)\n    x = 1\nf()','UnboundLocalError|3|1|None','함수 안 대입 때문에 지역 변수로 정해졌지만 읽는 시점에 값이 없어요.'),
 ask('중첩 함수가 바깥 함수의 x에 다시 대입하려면?', 'nonlocal x|global x|local x|static x','nonlocal은 둘러싼 함수 범위에 이미 있는 이름을 찾아요.'),
 output('fs = [lambda: i for i in range(3)]\nprint(fs[0]())','2|0|1|3','람다가 같은 i를 공유하고 호출 시점의 마지막 값을 읽어요.')]);
lesson('이터레이터와 생성기','iter로 이터레이터를 만들고 next로 값을 하나씩 꺼내요. yield는 상태를 보존하며 실행을 멈춰요.',[
 output('it = iter([3, 8])\nnext(it)\nprint(next(it))','8|3|11|None','첫 번째 값은 이미 소비했어요.'),
 output('it = iter([])\nprint(next(it, 99))','99|None|0|StopIteration','소진된 경우 두 번째 인수가 기본값으로 쓰여요.'),
 output('def gen():\n    yield 2\n    yield 5\ng = gen()\nprint(sum(g), sum(g))','7 0|7 7|2 5|0 7','첫 sum 호출이 생성기를 끝까지 소비했어요.'),
 ask('일반적인 생성기 표현식의 메모리 이점은?', '결과 전체를 미리 저장하지 않음|입력을 무조건 복사함|항상 병렬 실행함|자동으로 정렬함','필요한 시점에 다음 원소를 계산해요.')]);
lesson('데코레이터','@deco를 함수 위에 쓰면 정의 시점에 함수를 deco로 감싸요. 래퍼에서는 원래 반환값을 전달해야 해요.',[
 ask('@deco로 f를 꾸미는 것과 같은 대입은?', 'f = deco(f)|f = f(deco)|f = deco()|f = f()','데코레이터가 반환한 값을 함수 이름에 다시 연결해요.'),
 output('def deco(f):\n    return lambda: f() + 1\n@deco\ndef n(): return 4\nprint(n())','5|4|1|None','래퍼가 원래 결과에 1을 더해요.'),
 ask('@a 바로 아래에 @b를 쓰고 f를 정의하면?', 'a(b(f))|b(a(f))|a(f) + b(f)|f(a, b)','함수에 가까운 b부터 적용해요.'),
 ask('래퍼가 원본 함수의 이름과 문서 문자열을 보존하도록 돕는 것은?', 'functools.wraps|itertools.chain|os.path|list.copy','wraps는 원본 메타데이터를 래퍼에 복사해요.')]);
}else{
lesson('스코프와 호이스팅','let과 const는 블록 범위를 가져요. 선언 위치에 도달하기 전에는 해당 바인딩을 읽을 수 없어요.',[
 output('let x = 7\n{ let x = 2 }\nconsole.log(x)','7|2|9|오류','블록 안쪽 x는 바깥 x와 달라요.'),
 output('console.log(x)\nlet x = 3','ReferenceError|undefined|3|null','초기화 전 접근은 일시적 사각지대 오류를 일으켜요.'),
 output('console.log(x)\nvar x = 3','undefined|3|ReferenceError|null','var 선언은 먼저 undefined로 초기화돼요.'),
 output('const fs = []\nfor (let i = 0; i < 3; i++) fs.push(() => i)\nconsole.log(fs[0]())','0|2|3|1','for의 let은 반복마다 별도 바인딩을 만들어요.')]);
lesson('this와 프로토타입','일반 함수의 this는 호출 방식에 따라 정해져요. 객체에 없는 속성은 프로토타입 체인에서 찾아요.',[
 output('const a = { n: 3, f() { return this.n } }\nconsole.log(a.f())','3|undefined|0|오류','a.f()로 호출해서 this가 a예요.'),
 output('function f() { return this.x }\nconst g = f.bind({ x: 8 })\nconsole.log(g())','8|undefined|null|오류','bind가 지정한 객체에 this가 고정돼요.'),
 output('const a = Object.create({ n: 4 })\nconsole.log(a.n, Object.hasOwn(a, "n"))','4 false|4 true|undefined false|오류','n은 상속받은 속성이라 자신의 속성은 아니에요.'),
 ask('화살표 함수의 this는 어디에서 올까요?', '정의된 바깥 범위|항상 전역 객체|첫 번째 인수|가장 최근 호출 객체','화살표 함수는 독립적인 this 바인딩을 만들지 않아요.')]);
lesson('타입 변환과 기본값','엄격한 비교는 타입을 자동 변환하지 않아요. ??는 null과 undefined에만 기본값을 적용해요.',[
 output('console.log("2" + 1, "2" - 1)','21 1|3 1|21 21|오류','+는 문자열을 연결하고 -는 피연산자를 숫자로 바꿔요.'),
 output('console.log(0 ?? 7)','0|7|false|null','0은 null이나 undefined가 아니에요.'),
 output('console.log(Boolean([]))','true|false|undefined|오류','빈 배열도 참으로 평가되는 객체예요.'),
 output('console.log(NaN === NaN, Number.isNaN(NaN))','false true|true true|true false|false false','NaN을 판별하려면 Number.isNaN을 사용해요.')]);
}
lesson('예외와 복구','예상 가능한 실패를 처리하고, 정리 작업은 finally에 두세요. 처리할 수 없는 오류는 호출자에게 전달해요.',[
 run('try:\n    int("x")\nexcept ValueError:\n    print("복구")','try { JSON.parse("x") }\ncatch (e) { console.log("복구") }','복구|x|0|출력 없음','잘못된 형식을 변환할 때 예외가 발생해 처리 블록으로 이동해요.'),
 run('try:\n    print("A")\nfinally:\n    print("B")','try { console.log("A") }\nfinally { console.log("B") }','A\nB|A|B|B\nA','예외가 없어도 finally가 실행돼요.'),
 ask('직접 예외를 발생시키는 구문은?',d('raise ValueError()|throw ValueError()|catch ValueError()|error ValueError()','throw new Error()|raise Error()|catch Error()|return new Error()'),'예외를 발생시키면 가까운 처리 블록으로 제어가 이동해요.'),
 ask('원인을 알 수 없는 오류를 잡았을 때 적절한 대응은?', '맥락을 기록하고 다시 던지기|조용히 성공 반환|영원히 재시도|무조건 0 반환','원인을 추적할 정보를 남기고 실패를 상위 계층에 알려요.')]);
lesson('자원 수명 관리',d('with는 블록 종료 시 컨텍스트 관리자의 정리 작업을 실행해요.','사용이 끝난 타이머와 리스너를 해제하고 예외 경로에서도 정리하세요.'),[
 py?output('from io import StringIO\nwith StringIO("a") as f:\n    text = f.read()\nprint(f.closed)','True|False|a|None','with 블록을 떠나면 파일 객체가 닫혀요.'):ask('setInterval이 반환한 id로 반복 타이머를 멈추려면?', 'clearInterval(id)|stop(id)|delete id|cancel(id)','clearInterval에 해당 타이머 식별자를 전달해요.'),
 ask(d('with 블록에 들어갈 때 호출되는 메서드는?','이벤트 리스너를 해제할 때 필요한 함수는?'),d('__enter__|__start__|__iter__|__init_subclass__','등록한 함수와 같은 참조|내용이 같은 새 함수|무관한 빈 함수|아무 문자열'),'등록과 해제에 사용되는 규약을 지켜야 해요.'),
 ask(d('컨텍스트 관리자의 __exit__가 예외 상황에서 참을 반환하면?','이벤트를 한 번만 처리한 뒤 자동 해제하는 옵션은?'),d('예외 전파를 억제함|항상 다시 던짐|프로세스를 종료함|블록을 반복함','{ once: true }|{ passive: true }|{ capture: true }|{ repeat: false }'),d('참을 반환하면 해당 예외가 처리된 것으로 간주해요.','once 옵션은 첫 호출 뒤 리스너를 제거해요.')),
 ask('예외가 발생해도 자원을 정리해야 하는 이유는?', '누수와 잠금 잔류 방지|계산 순서 무작위화|입력값 변경|반복 횟수 증가','열린 연결과 사용 중인 자원이 쌓이면 이후 작업에 지장을 줘요.')]);
lesson('비동기 실행 순서','await는 현재 비동기 함수의 진행을 잠시 멈춰요. 그동안 이벤트 루프는 다른 작업을 진행할 수 있어요.',[
 ask('async 함수 호출 자체가 돌려주는 객체는?',d('코루틴 객체|항상 정수|스레드|프로세스','Promise|항상 정수|스레드|타이머 ID'),d('async def로 정의한 일반 코루틴 함수는 호출만으로 본문을 실행하지 않아요.','async 함수의 반환값은 Promise로 감싸져요.')),
 run('import asyncio\nasync def f(): print("B")\nasync def main():\n    c = f()\n    print("A")\n    await c\nasyncio.run(main())','async function f() {\n  await 0\n  console.log("B")\n}\nf()\nconsole.log("A")','A\nB|B\nA|A|B',d('코루틴 c를 기다리기 전에 A를 출력해요.','await 이후의 작업은 현재 동기 코드가 끝난 뒤 이어져요.')),
 ask('이벤트 루프에서 오래 걸리는 동기 연산을 수행하면?', '다른 작업의 응답도 지연됨|자동 병렬화됨|결과가 자동 캐싱됨|모든 대기가 취소됨','제어권을 돌려주기까지 다른 작업이 기다려야 해요.'),
 ask('대기 중 이벤트 루프에 제어권을 돌려주는 표현은?',d('await asyncio.sleep(1)|time.sleep(1)|while True: pass|sum(range(100))','await new Promise(r => setTimeout(r, 1000))|while (true) {}|Date.now()|Math.sqrt(4)'),'비동기 대기는 실행 스레드를 계속 점유하지 않아요.')]);
lesson('동시 작업 조율','독립적인 작업을 함께 시작하면 대기 시간이 겹쳐져요. 결과의 순서와 실패 처리 규칙을 확인하세요.',[
 ask('독립적인 비동기 작업의 결과를 한꺼번에 기다리는 함수는?',d('asyncio.gather|asyncio.sleep|time.time|list.sort','Promise.all|Promise.reject|setTimeout|JSON.parse'),'여러 작업의 결과를 모아서 전달해요.'),
 ask(d('gather(a(), b())에서 b가 먼저 끝나면 첫 결과는?','Promise.all([a, b])에서 b가 먼저 이행되면 첫 결과는?'),'a의 결과|b의 결과|항상 null|무작위 결과','성공 결과는 완료 순서와 관계없이 입력 순서로 모여요.'),
 ask('실패까지 포함해 모든 작업의 개별 결과를 얻으려면?',d('gather에 return_exceptions=True 지정|첫 예외에서 즉시 종료|각 작업을 취소|작업 목록 삭제','Promise.allSettled|Promise.race|Promise.any|Promise.reject'),'실패한 작업까지 결과로 수집해 개별 처리할 수 있어요.'),
 ask('독립적인 2초, 3초 대기 작업을 동시에 시작하면 예상 소요 시간은?','약 3초|약 5초|약 6초|약 1초','추가 비용이 작다면 가장 긴 대기 시간이 전체 시간을 결정해요.')]);
lesson('경쟁 상태와 취소','읽기와 쓰기 사이에 await가 있으면 다른 작업이 상태를 바꿀 수 있어요. 상태 갱신과 작업 취소를 명시적으로 설계하세요.',[
 ask('두 작업이 각각 0을 읽고 대기한 뒤 읽은 값에 1을 더해 덮어쓰면 최종 값은?', '1|2|0|3','두 작업이 모두 같은 1을 쓰므로 한 번의 증가가 사라져요.'),
 ask('동일한 상태를 갱신하는 작업이 겹치지 않게 하려면?',d('asyncio.Lock으로 임계 구역 보호|무작위로 잠시 대기|전역 변수만 사용|예외 무시','갱신 작업을 큐로 직렬화|무작위로 잠시 대기|상수 이름 변경|예외 무시'),'한 번에 하나의 갱신만 수행하면 읽기와 쓰기가 엇갈리지 않아요.'),
 ask(d('asyncio 작업 t에 취소를 요청하려면?','fetch에 전달한 signal의 취소를 요청하려면?'),d('t.cancel()|t.closeAll()|del t|t.stopNow()','controller.abort()|signal.pause()|delete signal|fetch.stop()'),'취소는 요청이며 대상 코드에서 이를 지원해야 해요.'),
 ask('검색 요청이 역순으로 완료될 수 있을 때 최신 결과만 보이려면?', '요청 번호를 확인한 뒤 반영|마지막으로 도착한 응답 무조건 표시|모든 응답을 연결|첫 요청만 표시','화면 갱신 전에 현재 검색과 같은 요청인지 검사해요.')]);
lesson('시간 복잡도','입력 크기 n이 늘 때 연산 수가 어떻게 증가하는지 따져 보세요. 상수 배수는 빅오 표기에서 생략해요.',[
 ask('원소 n개를 한 번씩 확인하는 선형 탐색의 최악 시간은?', 'O(n)|O(1)|O(log n)|O(n²)','맨 끝에 찾는 값이 있거나 값이 없으면 모두 확인해요.'),
 ask('정렬된 배열에서 탐색 구간을 매번 절반으로 줄이는 이진 탐색은?', 'O(log n)|O(n)|O(n²)|O(2ⁿ)','크기가 두 배가 되어도 비교 횟수는 약 한 번만 늘어요.'),
 ask('n번 반복하는 루프 안에서 매번 n번 더 반복하면 총 반복 횟수는?', 'n²|2n|n + 1|log n','바깥 n회와 안쪽 n회를 곱해요.'),
 ask('중복 여부를 자주 확인할 때 평균적으로 빠른 자료구조는?',d('set|list의 순차 검색|tuple의 순차 검색|문자열 연결','Set|배열의 순차 검색|문자열 연결|배열 전체 정렬'),'해시 기반 집합은 보통 전체 순회 없이 원소를 찾아요.')]);
lesson('캐시와 메모리','계산 결과를 재활용하면 반복 비용을 줄일 수 있지만 캐시의 크기와 유효 기간을 정해야 해요.',[
 ask('메모이제이션이 가장 잘 맞는 함수는?', '같은 입력에 같은 계산 결과를 반환|매번 현재 시각을 반환|호출마다 로그를 기록해야 함|매번 난수를 생성','입력으로 결과를 결정할 수 있어야 재사용이 안전해요.'),
 ask('LRU 캐시가 가득 차면 어떤 항목을 먼저 내보낼까요?', '마지막 사용 시점이 가장 오래된 항목|가장 큰 숫자|가장 최근 사용한 항목|무조건 첫 번째 키','LRU는 최근에 가장 오랫동안 쓰이지 않은 항목을 제거해요.'),
 ask('용량 2인 빈 LRU 캐시에 A, B, A, C를 차례로 요청하면 남는 키는?', 'A와 C|A와 B|B와 C|C만 남음','A를 재사용해 B의 마지막 사용 시점이 가장 오래됐어요.'),
 ask('대량의 서로 다른 키가 계속 들어오는 캐시에서 필요한 조치는?', '최대 크기와 만료 정책 설정|영구 보존|키를 계속 복제|매번 용량 두 배 증가','보존량을 제한하면 메모리 증가를 제어할 수 있어요.')]);
lesson('경계값과 단위 테스트','조건이 바뀌는 경계 바로 아래와 경계, 바로 위를 검증하세요. 실패한 입력은 회귀 테스트로 남겨요.',[
 ask('통과 기준이 60점 이상일 때 경계 테스트로 적절한 세 값은?', '59, 60, 61|10, 20, 30|80, 90, 100|0, 1, 2','최소 통과 점수 주변에서 비교 연산자 오류를 찾을 수 있어요.'),
 ask('빈 목록의 평균을 구하는 함수의 동작은 어떻게 정해야 할까요?', '빈 입력의 결과 또는 예외를 명세하고 검증|테스트에서 항상 제외|우연한 반환값에 의존|첫 원소를 무조건 읽기','정상 입력뿐 아니라 정의되지 않는 경우도 계약에 포함해요.'),
 ask('난수에 의존하는 테스트를 반복 가능하게 하려면?', '고정된 난수 공급자를 주입|매번 실제 시간 사용|통과할 때까지 실행|실패를 무시','입력을 통제하면 동일한 상황을 재현할 수 있어요.'),
 ask('버그 수정 후 같은 문제가 재발하는지 확인하는 테스트는?', '회귀 테스트|부하 생성|코드 포매팅|문서 생성','이전 실패를 재현한 사례를 계속 실행해요.')]);
lesson('불변식과 속성 테스트','특정 예시를 넘어 모든 유효한 입력에서 유지돼야 할 성질을 찾아보세요.',[
 ask('오름차순 정렬에서 모든 인접 원소가 만족해야 하는 조건은?', 'a[i] <= a[i+1]|a[i] > a[i+1]|a[i] != a[i+1]|a[i] == 0','중복된 값은 같아도 되지만 앞의 값이 더 커서는 안 돼요.'),
 ask('정렬 결과에서 원소가 사라지는 오류까지 검출하려면?', '각 값의 등장 횟수도 비교|첫 값만 비교|마지막 값만 비교|정렬 시간만 측정','정렬은 순서만 바꾸므로 중복 개수도 같아야 해요.'),
 ask('손실 없는 인코더와 디코더의 왕복 속성은?', 'decode(encode(x)) = x|encode(x) = 0|decode(x) = x|encode(x) = x','인코딩 후 복원한 값은 유효한 원래 입력과 같아야 해요.'),
 ask('목록 역순 변환을 두 번 적용하면?', '원래 순서로 복원|항상 오름차순|빈 목록|중복 제거','같은 작업을 두 번 하면 모든 위치가 원래대로 돌아와요.')]);
lesson('성능 문제 추적','같은 입력과 환경에서 기준값을 측정한 뒤 병목을 찾아 한 번에 한 가지씩 바꾸세요.',[
 ask('가장 많은 시간을 사용하는 함수를 찾는 도구는?',d('cProfile|json.dumps|str.strip|list.copy','성능 프로파일러|JSON.stringify|Array.join|String.trim'),'프로파일러는 함수별 실행 시간과 호출 정보를 보여줘요.'),
 ask('전체 10초 중 8초인 부분을 두 배 빠르게 만들었다면 새 총시간은?', '6초|5초|4초|2초','개선된 부분 4초에 나머지 2초를 더해요.'),
 ask('평균은 빠르지만 일부 요청이 느릴 때 함께 볼 지표는?', '95·99번째 백분위 지연 시간|소스 코드 줄 수|변수 이름 길이|최소 응답 시간만','상위 백분위는 느린 요청의 지연을 드러내요.'),
 ask('최적화 효과를 신뢰성 있게 비교하려면?', '같은 조건에서 여러 번 측정|가장 빠른 한 번만 채택|매번 다른 입력 사용|개선 전 측정 생략','반복 측정으로 변동성을 파악하고 공정한 비교를 할 수 있어요.')]);
lesson('재시도와 일관성','응답을 받지 못한 작업도 이미 처리됐을 수 있어요. 한 요청을 여러 번 보내도 효과가 한 번만 나타나도록 설계하세요.',[
 ask('같은 요청을 여러 번 적용해도 최종 효과가 같은 성질은?', '멱등성|재귀성|가변성|다형성','반복 실행해도 추가 변화가 없어야 해요.'),
 ask('레슨 완료 요청을 재전송할 때 XP 중복을 막으려면?', '동일 완료 ID로 한 번만 적립|재시도마다 새 ID 생성|매 요청마다 점수 증가|중복 확인 생략','같은 완료 사건을 식별하고 중복 처리를 막아야 해요.'),
 ask('완료 기록과 XP 적립 중 하나만 저장되는 상황을 막으려면?', '두 변경을 한 트랜잭션으로 처리|각 변경 사이에 대기|순서만 바꾸기|오류를 무시하고 진행','원자적으로 처리하면 둘 다 반영되거나 둘 다 취소돼요.'),
 ask('일시적 장애 때 다수의 클라이언트가 동시에 재시도하지 않게 하려면?', '지수 백오프에 무작위 지연 추가|즉시 무제한 재시도|모두 같은 시각에 재시도|요청 수 두 배 증가','대기 시간을 늘리고 분산하면 부하가 한꺼번에 몰리지 않아요.')]);
lesson('최종 설계 · 연속 학습','하루에 여러 번 공부해도 연속 학습일은 한 번만 늘어야 해요. 날짜 기준, 중복 처리, 기록 복원까지 검토하세요.',[
 ask('자정 전후 학습을 서로 다른 날로 세는 적절한 기준은?', '정해진 시간대의 달력 날짜|무조건 24시간 경과|앱 실행 횟수|UTC 시각의 분 단위 차이','달력 날짜가 바뀌는 순간은 사용한 시간대에 따라 달라져요.'),
 ask('학습일이 1일, 2일, 2일, 4일, 5일일 때 5일의 연속 기록은?', '2일|3일|4일|5일','3일을 건너뛰어 4일부터 새로 시작하며 중복 날짜는 한 번만 세요.'),
 ask('서로 다른 두 레슨을 동시에 완료해도 하루 출석을 한 번만 기록하려면?', '사용자와 날짜 조합에 고유 제약 설정|기록 전 1초 대기|레슨별 출석을 무조건 추가|메모리에서만 중복 확인','저장소의 고유 제약으로 동시 요청에서도 중복을 막아요.'),
 ask('통계가 잘못 계산된 경우 다시 만들 수 있도록 보존할 자료는?', '고유 ID와 시각을 포함한 완료 이력|현재 합계만|마지막 화면 색상|최고 점수만','원본 이력이 있으면 날짜와 적립 규칙을 적용해 통계를 다시 계산할 수 있어요.')]);
}
})();
