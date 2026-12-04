"""Java 17 console lessons. Execution is explicitly confirmed by the desktop host."""
from pathlib import Path
import json,re,tempfile,os

def process(action,source,inputs,home,helpers,execute):
    windows=os.name=='nt'
    def tool(k):return str(Path(home)/'bin'/(k+'.exe' if windows else k))
    def failure(msg,status='error'):
        return [dict(status=status,output=msg)] if action=='run' else {'error':msg}
    if not isinstance(source,str) or len(source)>262144:return failure('코드가 너무 길어요.')
    if action!='feedback' and (not isinstance(inputs,list) or not 1<=len(inputs)<=8 or any(not isinstance(x,str) or len(x)>65536 for x in inputs)):return failure('실행할 입력을 확인하세요.')
    try:
        with tempfile.TemporaryDirectory(prefix='csjava-',ignore_cleanup_errors=True) as tmp:
            p=Path(tmp)
            (p/'Main.java').write_text(source,encoding='utf-8')
            cmd=[tool('javac'),'-J-Xmx192m','-J-Duser.language=en','-J-Dfile.encoding=UTF-8','-proc:none','-encoding','UTF-8','-g','-d','.','Main.java']
            built=execute(cmd,tmp,'',build=True)
            if action=='feedback':
                rows=[]
                def add(line,level,title,tip,raw='',example=''):
                    rows.append(dict(line=line,level=level,title=title,tip=tip,raw=raw,example=example))
                if built['status']!='ok':
                    for line,err in re.findall(r'Main.java:(\d+): error: ([^\n]+)',built['output'])[:12]:
                        tip=next((msg for key,msg in [('expected','괄호와 세미콜론이 빠졌는지 앞줄까지 살펴보세요.'),('cannot find symbol','이름의 대소문자와 선언 위치, import를 확인하세요.'),('incompatible','대입하거나 반환하는 값의 타입이 맞는지 확인하세요.'),('should be declared','이 편집기에서 public 클래스의 이름은 Main으로 쓰세요.') ] if key in err),'해당 줄의 선언과 식을 컴파일러 메시지와 비교하세요.')
                        add(int(line),'error','컴파일 오류',tip,err)
                    if not rows:return failure(built['output'][:1500])
                for i,l in enumerate(source.splitlines(),1):
                    if len(rows)>=24:break
                    if l.strip().startswith(('//','*')):continue
                    if re.search(r'==\s*"|".*?"\s*==',l):add(i,'warn','문자열 비교','==는 참조를 비교해요. 내용이 같아야 한다면 equals를 사용하세요.',example='"yes".equals(answer)')
                    if re.search(r'catch\s*\([^)]*\)\s*\{\s*\}',l):add(i,'warn','예외를 무시하고 있어요','처리 가능한 예외만 잡고 실패 원인을 남기세요.')
                    if re.search(r'\b(?:List|Map|Set)\s+\w+\s*=\s*new ',l):add(i,'tip','타입 매개변수','원소 타입을 명시하면 잘못된 값을 컴파일 시점에 찾을 수 있어요.',example='List<String> names = new ArrayList<>();')
                if not rows and not (p/'Main.class').exists():add(1,'tip','실행 진입점','앱에서 실행하려면 Main 클래스와 public static void main(String[] args)가 필요해요.')
                return {'rows':rows}
            if built['status']!='ok':return failure(built['output'],built['status'])
            if not (p/'Main.class').is_file():return failure('패키지 선언 없이 Main 클래스에 main 메서드를 작성하세요.')
            cmd=[tool('java'),'-Xmx160m','-Dfile.encoding=UTF-8','-Dstdout.encoding=UTF-8','-Dstderr.encoding=UTF-8','-cp']
            if action=='trace31':
                r=execute(cmd+[str(Path(helpers).resolve()),'JavaSteps'],tmp,inputs[0])
                data={'frames':[],'output':r['output'] if r['status']=='ok' else '','truncated':False}
                if r['status']!='ok':data['error']=r['output'][:1900]
                if (p/'steps').is_file():
                    with (p/'steps').open('rb') as f:
                        for row in f.read(2500000).decode('utf8','replace').split('\n')[:141]:
                            if row=='!':data['truncated']=True;break
                            if not row:continue
                            a=json.loads(row)
                            if isinstance(a.get('line'),int) and isinstance(a.get('vars'),dict):data['frames'].append(a)
                return data
            rows=[]
            for sample in inputs:
                rows.append(execute(cmd+['.','Main'],tmp,sample))
                if rows[-1]['status']!='ok':break
            return rows
    except Exception as err:return failure('Java 실행 도구를 확인하세요. '+str(err)[:300])
