"""Static checks only. This helper is isolated in its own time-limited process."""
import ast, json, re, resource, subprocess, sys, warnings
from pathlib import Path
base=Path(__file__).resolve().parent
sys.path.insert(0,str(base/'pyflakes.whl'))
resource.setrlimit(resource.RLIMIT_AS,(768*1024**2,768*1024**2))
resource.setrlimit(resource.RLIMIT_FSIZE,(2*1024**2,2*1024**2))
lang=sys.argv[1]
src=sys.stdin.read()
rows=[]
def add(line,level,title,tip,raw='',example=''):
    if len(rows)<50:
        rows.append(dict(line=max(1,int(line or 1)),level=level,title=title,tip=tip,raw=str(raw)[:400],example=example if len(example)<=480 else ''))
def python():
    with warnings.catch_warnings(record=True) as messages:
        warnings.simplefilter('always',SyntaxWarning)
        try:
            tree=ast.parse(src)
            compile(tree,'main.py','exec')
        except SyntaxError as e:
            msg=e.msg
            tip=('같은 블록의 들여쓰기를 맞추고 탭과 공백을 섞지 마세요.' if isinstance(e,IndentationError)
                 else '조건문·함수 선언 끝에 콜론(:)을 붙이세요.' if "expected ':'" in msg
                 else '여는 괄호에 맞는 닫는 괄호가 있는지 확인하세요.' if 'closed' in msg or 'match' in msg
                 else '문자열을 시작한 따옴표와 같은 따옴표로 닫아 주세요.' if 'string literal' in msg
                 else '이 줄과 바로 위 줄의 괄호, 연산자, 들여쓰기를 확인하세요.')
            add(e.lineno,'error','파이썬 문법 오류',tip,msg);return
        for w in messages:add(w.lineno,'warn','표현식 확인','두 값을 비교할 때는 ==, 객체 자체를 비교할 때는 is를 쓰세요.' if '"is"' in str(w.message) else '이 줄에 사용한 표현식을 살펴보세요.',w.message)
    from pyflakes.checker import Checker
    hints={
      'UndefinedName':('정의되지 않은 이름','이름의 철자와 변수 선언 순서, import 문을 확인하세요.'),
      'UndefinedLocal':('할당 전에 사용한 지역 변수','모든 분기에서 값을 먼저 정한 뒤 읽도록 바꾸세요.'),
      'UnusedImport':('쓰지 않은 import','사용하지 않는 모듈이라면 가져오는 줄을 정리하세요.'),
      'UnusedVariable':('사용되지 않는 지역 변수','계산 결과를 반환하거나 다음 단계에서 사용하는지 확인하세요.'),
      'RedefinedWhileUnused':('이전 정의를 덮어써요','같은 이름으로 두 번 선언한 부분을 확인하세요.'),
      'FStringMissingPlaceholders':('보간할 값이 없는 f 문자열','변수를 넣을 계획이 없다면 앞의 f를 지워도 돼요.'),
      'MultiValueRepeatedKeyLiteral':('딕셔너리 키 중복','같은 키가 여러 번 나오면 뒤에 적은 값만 남아요.')}
    import builtins, difflib
    names={z.id for z in ast.walk(tree) if isinstance(z,ast.Name) and isinstance(z.ctx,ast.Store)}
    names.update(z.arg for z in ast.walk(tree) if isinstance(z,ast.arg))
    names.update(z.name for z in ast.walk(tree) if isinstance(z,(ast.FunctionDef,ast.AsyncFunctionDef,ast.ClassDef)))
    names.update(z.asname or z.name.partition('.')[0] for z in ast.walk(tree) if isinstance(z,ast.alias))
    candidates=sorted(names|set(dir(builtins)))[:500]
    for m in sorted(Checker(tree).messages,key=lambda x:x.lineno):
        key=type(m).__name__
        h=hints.get(key,('코드 흐름 확인','아래 분석 메시지가 가리키는 표현식과 변수의 사용 위치를 살펴보세요.'))
        if key=='UndefinedName' and len(rows)<25 and len(m.message_args[0])<=64:
            typo=m.message_args[0]
            match=difflib.get_close_matches(typo,candidates,n=1,cutoff=.76)
            if match and match[0]!=typo:
                h=(h[0],f'혹시 {typo} 대신 {match[0]}을 쓰려던 건가요? 이 범위에서 사용할 수 있는 이름인지 확인하세요.')
        add(m.lineno,'error' if key in ('UndefinedName','UndefinedLocal') else 'warn',*h,m.message%m.message_args)
    def named(node,name):
        return isinstance(node,ast.Name) and node.id==name
    def builtin(node,name):
        return isinstance(node,ast.Call) and named(node.func,name) and name not in names
    def one_arg(node,name):
        return builtin(node,name) and len(node.args)==1 and not node.keywords
    def show(node):
        return ast.unparse(node)
    def none_test(node):
        if (isinstance(node,ast.Compare) and len(node.ops)==1 and isinstance(node.ops[0],(ast.Eq,ast.NotEq))
                and any(isinstance(v,ast.Constant) and v.value is None for v in [node.left]+node.comparators)):
            op=ast.Is() if isinstance(node.ops[0],ast.Eq) else ast.IsNot()
            return ast.Compare(left=node.left,ops=[op],comparators=node.comparators)
    def index_loop(n):
        if not (isinstance(n.target,ast.Name) and one_arg(n.iter,'range') and one_arg(n.iter.args[0],'len')):return
        seq=n.iter.args[0].args[0]
        if not isinstance(seq,ast.Name) or seq.id==n.target.id:return
        idx=n.target.id
        nodes=[z for statement in n.body for z in ast.walk(statement)]
        hits=[z for z in nodes if isinstance(z,ast.Subscript) and named(z.value,seq.id) and named(z.slice,idx)]
        if not hits or any(not isinstance(z.ctx,ast.Load) for z in hits):return
        if any(isinstance(z,(ast.Lambda,ast.FunctionDef,ast.AsyncFunctionDef,ast.comprehension)) or
               isinstance(z,ast.Name) and z.id in (idx,seq.id) and not isinstance(z.ctx,ast.Load) or
               isinstance(z,ast.Attribute) and named(z.value,seq.id) for z in nodes):return
        item=next((v for v in ('item','value','element','current') if v not in names),None)
        if not item:return
        needs_index=sum(named(z,idx) for z in nodes)>len(hits)
        if needs_index and 'enumerate' in names:return
        header=f'for {idx}, {item} in enumerate({seq.id}):' if needs_index else f'for {item} in {seq.id}:'
        body=f'    ...  # {seq.id}[{idx}] 대신 {item} 사용'
        if len(n.body)==1 and len(show(n.body[0]))<140 and not isinstance(n.body[0],(ast.For,ast.While,ast.If,ast.Try,ast.With)):
            import copy
            class ReplaceIndex(ast.NodeTransformer):
                def visit_Subscript(self,z):
                    if named(z.value,seq.id) and named(z.slice,idx):return ast.Name(id=item,ctx=ast.Load())
                    return self.generic_visit(z)
            body='    '+show(ReplaceIndex().visit(copy.deepcopy(n.body[0])))
        reason=('번호와 값이 둘 다 필요하면 enumerate가 한 번에 꺼내 줘요.' if needs_index else
                '번호를 값 조회에만 쓴다면 요소를 직접 꺼내면 돼요. 반복문의 목적이 더 잘 보여요.')
        add(n.lineno,'tip','번호와 값을 함께 꺼내기' if needs_index else '요소를 직접 순회하기',
            reason+' 반복 중 목록의 길이를 바꾸지 않을 때 적합해요.',example=header+'\n'+body)
    for parent in ast.walk(tree):
        for _,body in ast.iter_fields(parent):
            if not isinstance(body,list) or len(body)<2 or not isinstance(body[0],ast.stmt):continue
            for start,loop in zip(body,body[1:]):
                if not (isinstance(start,ast.Assign) and len(start.targets)==1 and isinstance(start.targets[0],ast.Name)
                        and isinstance(start.value,ast.Constant) and type(start.value.value) is int and start.value.value==0
                        and isinstance(loop,ast.For) and len(loop.body)==1 and not loop.orelse and isinstance(loop.target,ast.Name)
                        and isinstance(loop.body[0],ast.AugAssign) and isinstance(loop.body[0].op,ast.Add) and 'sum' not in names):continue
                total=start.targets[0].id
                if named(loop.body[0].target,total) and named(loop.body[0].value,loop.target.id) and total!=loop.target.id:
                    add(start.lineno,'tip','합계는 sum으로 표현하기','숫자를 모두 더하는 게 목적이고 반복 변수를 나중에 쓰지 않는다면, 누적 과정을 한 줄로 줄일 수 있어요.',example=f'{total} = sum({show(loop.iter)})')
    for n in ast.walk(tree):
        if isinstance(n,ast.For):index_loop(n)
        if (lang=='py' and one_arg(n,'len') and one_arg(n.args[0],'list')
                and builtin(n.args[0].args[0],'range')):
            seq=n.args[0].args[0]
            add(n.lineno,'tip','개수만 필요하면 range를 그대로 사용하기',
                'range에는 길이 정보가 있어요. 숫자 전체를 목록에 담는 시간과 메모리를 절약할 수 있어요.',
                example='len('+show(seq)+')')
        if (lang=='py' and isinstance(n,ast.Subscript) and one_arg(n.value,'sorted')
                and isinstance(n.slice,ast.Constant) and type(n.slice.value) is int and n.slice.value==0
                and 'min' not in names and not isinstance(n.value.args[0],ast.Starred)):
            add(n.lineno,'tip','가장 작은 값만 한 번에 찾기',
                '비어 있지 않은 숫자 목록에서 최솟값 하나만 쓴다면 min으로 한 번만 훑어 보세요. 빈 입력의 예외는 IndexError에서 ValueError로 달라져요.',
                example='min('+show(n.value.args[0])+')')
        if isinstance(n,ast.Assign) and len(n.targets)==1 and isinstance(n.targets[0],ast.Name) and builtin(n.value,'open'):
            handle=n.targets[0].id
            add(n.lineno,'tip','파일을 자동으로 닫기','이 블록에서만 파일이 필요하다면 with로 묶어 보세요. 도중에 예외가 생겨도 파일을 닫아 줘요.',example=f'with {show(n.value)} as {handle}:\n    ...  # 파일을 사용하는 코드를 여기에 넣어요')
        if one_arg(n,'sum') and isinstance(n.args[0],ast.ListComp) and not any(g.is_async for g in n.args[0].generators):
            add(n.lineno,'tip','중간 목록 없이 합산하기','값을 합산할 때만 쓴다면 하나씩 생성해서 넘겨 보세요. 항목이 많을수록 메모리를 절약할 수 있어요.',example='sum('+show(n.args[0])[1:-1]+')')
        if isinstance(n,ast.If) and len(n.body)==len(n.orelse)==1 and all(isinstance(z,ast.Return) and isinstance(z.value,ast.Constant) and type(z.value.value) is bool for z in n.body+n.orelse):
            yes,no=n.body[0].value.value,n.orelse[0].value.value
            if yes!=no and 'bool' not in names:
                test=show(none_test(n.test) or n.test)
                expr='bool('+test+')' if yes else 'not ('+test+')'
                add(n.lineno,'tip','조건의 결과를 바로 반환하기','두 갈래에서 참과 거짓만 돌려주므로, 조건을 한 번 평가해 반환하면 같은 의도를 더 짧게 표현할 수 있어요.',example='return '+expr)
        if isinstance(n,(ast.FunctionDef,ast.AsyncFunctionDef)):
            for x in n.args.defaults+n.args.kw_defaults:
                if isinstance(x,(ast.List,ast.Dict,ast.Set)):
                    add(x.lineno,'warn','호출 사이에 기본값이 공유돼요','기본값을 None으로 두고 함수 안에서 매번 새 목록이나 사전을 만드세요.')
        if isinstance(n,ast.ExceptHandler) and n.type is None:
            add(n.lineno,'warn','모든 예외를 한꺼번에 처리해요','예상하는 예외만 잡으세요. 정수 변환이라면 except ValueError:로 범위를 좁힐 수 있어요.')
        if (comparison:=none_test(n)) is not None:
            add(n.lineno,'tip','None 비교','값이 실제로 None인지 확인하려면 is를 사용해 보세요. 객체마다 다르게 정의할 수 있는 동등 비교의 영향을 받지 않아요.',example=show(comparison))
        if isinstance(n,ast.BinOp) and isinstance(n.op,(ast.Div,ast.FloorDiv,ast.Mod)) and isinstance(n.right,ast.Constant) and n.right.value==0:
            add(n.lineno,'error','0으로 나누는 식','나눗셈이나 나머지 연산 전에 나누는 값이 0인지 확인하세요.')
        if lang=='pi' and isinstance(n,ast.While) and isinstance(n.test,ast.Constant) and n.test.value and not any(isinstance(z,(ast.Break,ast.Return,ast.Await,ast.Yield)) or isinstance(z,ast.Call) and getattr(z.func,'attr',getattr(z.func,'id','')) in ('sleep','wait','wait_for_press','pause','readline','input') for z in ast.walk(n)):
            add(n.lineno,'tip','반복 주기 점검','입력을 계속 읽는다면 짧게 쉬어 CPU 사용량을 줄일 수 있어요. 0.01초보다 빠른 반응이 필요하면 이벤트로 처리해 보세요.',example='from time import sleep\n\nwhile True:\n    ...  # 기존 입력 처리\n    sleep(0.01)')
arduino="""
#pragma once
#include <cstdint>
#include <string>
#include <cmath>
#include <algorithm>
using byte=unsigned char; using boolean=bool; using String=std::string;
using std::min;using std::max;
enum {LOW,HIGH,INPUT,OUTPUT,INPUT_PULLUP,LED_BUILTIN=13,A0=14,A1,A2,A3,A4,A5,A6,A7,RISING,FALLING,CHANGE,DHT11,DHT22};
void pinMode(int,int); void digitalWrite(int,int); int digitalRead(int); int analogRead(int); void analogWrite(int,int);
void delay(unsigned long);void delayMicroseconds(unsigned); unsigned long millis(); unsigned long micros();
void tone(int,unsigned,unsigned long=0);void noTone(int);long map(long,long,long,long,long);long constrain(long,long,long);
unsigned long pulseIn(int,int,unsigned long=1000000);int digitalPinToInterrupt(int);void attachInterrupt(int,void(*)(),int);
struct SerialPort{void begin(long); int read(); int available();template<class...T>void print(T...);template<class...T>void println(T...);};extern SerialPort Serial;
struct Servo{void attach(int);void write(int);int read();void detach();};
struct DHT{DHT(int,int);void begin();float readHumidity();float readTemperature();};
"""
def cpp():
    board=lang=='arduino'
    if board:
        Path('Arduino.h').write_text(arduino)
        for h in ('Servo.h','DHT.h'):Path(h).touch()
    if lang=='piCpp':
        Path('codestep.h').write_text('enum {LOW,HIGH,INPUT,OUTPUT,INPUT_PULLUP};void pinMode(int,int);int digitalRead(int);void digitalWrite(int,int);void pwmWrite(int,int);void servoWrite(int,int);void delay(long);unsigned long millis();')
    file='main.cpp'
    Path(file).write_text(src)
    args=['/usr/bin/g++','-std=c++20','-Wall','-Wextra','-Wshadow','-Wpedantic','-fsyntax-only','-fdiagnostics-format=json','-fdiagnostics-column-unit=display','-fmax-errors=6','-I.']
    if board:args+=['-include','Arduino.h']
    with open('results','wb') as output:
        proc=subprocess.run(args+[file],stdout=subprocess.DEVNULL,stderr=output)
    try:data=json.loads(Path('results').read_text(errors='replace'))
    except ValueError:
        add(1,'warn','C++ 분석을 완료하지 못했어요','코드를 작은 단위로 나누고 포함 파일을 확인하세요.');return
    for d in data:
        if d.get('kind') not in ('error','fatal error','warning'):continue
        loc=(d.get('locations') or [{}])[0].get('caret',{})
        msg=d.get('message','')
        level='warn' if d['kind']=='warning' else 'error'
        title='컴파일 경고' if level=='warn' else '컴파일 오류'
        tip='표시된 줄과 바로 앞줄의 타입, 연산자, 괄호를 확인하세요.'
        for part,t,h in [
            ('too few arguments','함수에 넘긴 값이 부족해요','digitalWrite에는 핀 번호와 출력 상태가 필요해요. 예를 들어 digitalWrite(17, HIGH)처럼 두 값을 넘기세요.' if 'digitalWrite' in msg else '선언에 있는 매개변수와 전달한 인자의 수를 비교하세요.'),
            ('too many arguments','함수에 넘긴 값이 많아요','함수 선언에서 필요한 인자 수와 순서를 확인하세요.'),
            ('No such file','헤더 파일을 찾지 못했어요','기본 제공되지 않는 외부 라이브러리라면 실제 프로젝트의 빌드 환경에서 확인하세요.'),
            ('unused','사용하지 않은 이름','값이 필요한 곳에 제대로 전달됐는지 확인하고 불필요한 선언은 정리하세요.'),
            ('not declared','선언을 찾을 수 없어요','이름의 철자와 선언 순서, 필요한 헤더, std:: 지정 여부를 확인하세요.'),
            ('before','구문을 마무리하지 못했어요','이 줄과 앞줄 끝에 필요한 세미콜론(;)이나 닫는 괄호가 있는지 보세요.'),
            ('return','반환값 확인','반환 타입이 void가 아니라면 모든 실행 경로에서 알맞은 값을 반환하세요.'),
            ('conversion','타입 변환 확인','대입하는 값과 대상의 타입을 확인하고 알맞은 타입을 선택하세요.'),
            ('cannot convert','타입이 맞지 않아요','함수의 매개변수 또는 대입할 변수와 값의 타입을 일치시키세요.'),
            ('shadows','같은 이름의 변수를 가려요','바깥 범위와 안쪽 범위에서 쓰는 변수 이름을 구분하세요.'),
            ('assignment','조건 안의 대입 확인','두 값을 비교하려는 의도라면 = 대신 ==를 사용하세요.'),
            ('division by zero','0으로 나누는 식','분모가 0일 때의 처리 방식을 추가하세요.'),
            ('signedness','부호가 다른 정수의 비교','인덱스와 컨테이너 크기 타입을 맞추세요. std::size_t나 범위 기반 for문을 고려하세요.')]:
            if part in msg:title,tip=t,h;break
        n=loc.get('line',1) if loc.get('file')==file else 1
        if "did you mean" in msg:tip="이름의 철자를 확인해 보세요. 컴파일러가 제안한 이름은 "+msg.split("did you mean")[-1].strip(" ?")+"예요."
        add(n,level,title,tip,msg)
    if proc.returncode and not rows:add(1,'warn','일부 분석이 중단됐어요','작은 파일로 나누거나 제공되지 않는 라이브러리를 확인하세요.')
    clean=re.sub(r'//[^\n]*|/\*.*?\*/|"(?:\\.|[^"\\])*"',lambda m:'\n'*m.group().count('\n'),src,flags=re.S)
    if board:
        for fn in ['setup','loop']:
            if not re.search(r'\bvoid\s+'+fn+r'\s*\(\s*(?:void)?\s*\)\s*\{',clean):
                add(1,'tip',fn+' 함수 확인','전체 스케치라면 void '+fn+'() 함수를 작성하세요. 코드 일부를 붙인 경우에는 생략할 수 있어요.')
    def suggest(m,title,reason,example):
        if m and not any(r['title']==title for r in rows):
            add(clean.count('\n',0,m.start())+1,'tip',title,reason,example=example)
    if lang=='cpp':
        # Restrict the patterns to named vectors of ordinary sortable values.
        vectors=set(re.findall(r'\b(?:std::)?vector\s*<\s*(?:int|long|double|float|char|(?:std::)?string)\s*>\s+(\w+)',clean))
        for m in re.finditer(r'\bstd::sort\s*\(\s*(\w+)\.begin\(\)\s*,\s*\1\.end\(\)\s*\)',clean):
            if m[1] in vectors:
                suggest(m,'전체 범위를 한 번만 지정하기','C++20에서 벡터 전체를 정렬할 때는 <algorithm>의 ranges::sort에 벡터를 직접 넘길 수 있어요. 시작과 끝에 같은 변수 이름을 반복할 필요가 없어요.',f'std::ranges::sort({m[1]})')
        for m in re.finditer(r'(?:^|[;{}])\s*(\w+)\.erase\(\s*\1\.begin\(\)\s*,\s*\1\.end\(\)\s*\)\s*;',clean,re.M):
            if m[1] in vectors:
                add(clean.count('\n',0,m.start(1))+1,'tip','벡터 전체 비우기','모든 원소를 지우고 반환 반복자가 필요 없다면 clear()로 목적을 드러내세요. 예약된 저장 용량은 유지돼요.',example=f'{m[1]}.clear();')
                break
    if lang in ('piCpp','arduino'):
        pins={}
        for m in re.finditer(r'\b(pinMode|digitalWrite|digitalRead|analogRead|analogWrite|pwmWrite)\s*\(\s*(\d{1,3})\s*[,)]',clean):
            pins.setdefault(m[2],[]).append(m)
        for pin,uses in pins.items():
            if len(uses)>1:
                suggest(uses[0],'핀 번호에 이름 붙이기','같은 핀을 여러 곳에서 사용하고 있어요. 역할에 맞는 상수로 묶으면 배선을 바꿀 때 한 곳만 수정하면 돼요.',f'constexpr int devicePin = {pin};\n'+'// '+', '.join(sorted(set(u[1] for u in uses)))+' 호출에서 핀 번호를 devicePin으로 바꿔요.')
        for m in re.finditer(r'\bdelay\s*\(\s*(\d{1,8})\s*\)',clean):
            if int(m[1])>=500:
                suggest(m,'기다리는 동안에도 입력 받기','버튼을 계속 확인해야 한다면 지난 시간을 비교해 보세요. 아래 조건 밖에서 입력을 읽으면 주기 작업을 기다리는 동안에도 반응해요.',f'static unsigned long last = 0;\nconst auto now = millis();\nif (now - last >= {m[1]}UL) {{\n    last = now;\n    // 주기적으로 실행할 코드\n}}')
    m=re.search(r'\b(?:std::)?cout\s*<<[^;\n]*?<<\s*(?:std::)?endl\s*;',clean)
    if m:
        line=src.splitlines()[clean.count('\n',0,m.start())]
        snippet=re.search(r'\b(?:std::)?cout\s*<<[^;\n]*?<<\s*(?:std::)?endl\s*;',line)
        example=re.sub(r'(?:std::)?endl\s*;$',lambda _:r"'\n';",snippet[0]) if snippet else r"std::cout << value << '\n';"
        suggest(m,'줄바꿈과 즉시 출력 구분하기','매번 출력 버퍼를 비울 필요가 없다면 줄바꿈 문자만 써 보세요. 반복 출력에서 불필요한 대기를 줄여요. 즉시 보여야 하는 메시지라면 endl을 유지하세요.',example)
    m=re.search(r'\bfor\s*\(\s*(?:const\s+)?auto\s+(\w+)\s*:\s*(\w+)\s*\)',clean)
    if m:suggest(m,'반복할 때 원소 복사 줄이기','문자열이나 큰 객체를 읽기만 한다면 상수 참조로 받으면 원소를 매번 복사하지 않아요. 작은 정수나 복사본을 수정할 때는 그대로 두어도 좋아요.',f'for (const auto& {m[1]} : {m[2]})')
    m=re.search(r'\b(\w+)\.size\(\)\s*([!=]=)\s*0\b',clean)
    if m:suggest(m,'비어 있는지 바로 표현하기','표준 컨테이너에 항목이 있는지만 궁금할 때는 empty()가 조건의 의도를 바로 보여줘요.',('!' if m[2]=='!=' else '')+m[1]+'.empty()')
    m=re.search(r'\bif\s*\(([^(){};\n]{1,90})\)\s*\{?\s*return true;\s*\}?\s*(?:else\s*\{?\s*)?return false;',clean)
    if m:suggest(m,'조건의 결과를 바로 반환하기','조건에 따라 참과 거짓만 반환하는 bool 함수라면 같은 판단을 한 줄로 표현할 수 있어요.',f'return static_cast<bool>({m[1].strip()});')
    m=re.search(r'\b(?:auto|[\w:]+)\s*\*?\s+(\w+)\s*=\s*new\s+([\w:]+)\s*\(([^;()\n]*)\)\s*;',clean)
    if m:suggest(m,'객체의 수명을 자동으로 관리하기','이 객체를 한 곳에서만 소유한다면 <memory>의 make_unique를 고려하세요. 범위를 벗어나면 자동으로 정리하므로 기존 delete도 함께 제거하세요.',f'auto {m[1]} = std::make_unique<{m[2]}>({m[3]});')

try:
    if lang in ('py','pi'):python()
    else:cpp()
except Exception as e:
    add(1,'warn','검사를 마무리하지 못했어요','파일을 나누어 다시 시도해 주세요.',str(e))
print(json.dumps(rows[:25],ensure_ascii=False))
