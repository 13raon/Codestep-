"""CodeStep desktop bridge: one UTF-8 JSON request and response per process.

The desktop caller obtains confirmation before run/trace31. User programs have
the user's permissions; the process and output bounds are not a sandbox.
"""
import json
import os
from pathlib import Path
import re
import shutil
import signal
import subprocess
import sys
import tempfile
import threading
import time

ROOT = Path(__file__).resolve().parent
WINDOWS = os.name == 'nt'
BIN = ROOT / 'mingw' / 'bin'
LIB = ROOT / 'linux'
CHECK = ROOT / 'analysis'
DEVEL = not WINDOWS and not LIB.is_dir()
if DEVEL:
    LIB = ROOT.parent / 'linux'
    CHECK = ROOT.parent / 'feedback-qa' / 'check'
sys.path.insert(0, str(LIB))
sys.dont_write_bytecode = True

def tool(relative, name):
    path = ROOT / relative
    if path.is_file():
        return str(path)
    if DEVEL and name == 'node' and (CHECK.parent/'node').is_file():
        return str(CHECK.parent/'node')
    return shutil.which(name) or ''

PYTHON = tool('python/python.exe','python3') if WINDOWS else sys.executable
PYTHON = PYTHON or sys.executable
NODE = tool('node.exe','node')
CXX = tool('mingw/bin/g++.exe','g++')
GDB = tool('mingw/bin/gdb.exe','gdb')
PYARGS = [PYTHON, '-I', '-B', '-X', 'utf8']
MODES = {'start':'py','pi':'py','piServer':'py','arduino':'cpp','piCpp':'cpp'}

def result(status, msg):
    return {'status':status, 'output':msg}

class Job:
    """Group compiler children and user subprocesses so they end together."""
    def __init__(self, proc):
        self.proc = proc
        self.handle = None
        if not WINDOWS:
            return
        try:
            self.attach(proc)
        except (ImportError, OSError, AttributeError):
            # A minimal Windows runtime can omit the ctypes extension.
            return

    def attach(self,proc):
        import ctypes as c
        from ctypes.wintypes import HANDLE, BOOL, DWORD
        self.api = api = c.WinDLL('kernel32', use_last_error=True)
        for fn, args, ret in (
            ('CreateJobObjectW',[c.c_void_p,c.c_wchar_p],HANDLE),
            ('AssignProcessToJobObject',[HANDLE,HANDLE],BOOL),
            ('TerminateJobObject',[HANDLE,DWORD],BOOL),
            ('CloseHandle',[HANDLE],BOOL)):
            method = getattr(api,fn)
            method.argtypes,method.restype = args,ret
        handle = api.CreateJobObjectW(None,None)
        if handle:
            if api.AssignProcessToJobObject(handle, int(proc._handle)):
                self.handle = handle
            else:
                api.CloseHandle(handle)

    def close(self):
        if self.handle:
            self.api.TerminateJobObject(self.handle,1)
            self.api.CloseHandle(self.handle)
        elif not WINDOWS:
            try:
                os.killpg(self.proc.pid,signal.SIGKILL)
            except ProcessLookupError:
                pass
        if self.proc.poll() is None:
            self.proc.kill()
        self.proc.wait()

def peak_kib(proc):
    if WINDOWS:
        try:
            import ctypes as c
            class Counters(c.Structure):
                _fields_=[('cb',c.c_uint32),('faults',c.c_uint32),('peak',c.c_size_t),('remaining',c.c_size_t*7)]
            data=Counters()
            data.cb=c.sizeof(data)
            fn=c.WinDLL('psapi').GetProcessMemoryInfo
            fn.argtypes=[c.c_void_p,c.POINTER(Counters),c.c_uint32]
            if fn(int(proc._handle),c.byref(data),data.cb) and data.peak:
                return data.peak//1024
        except (ImportError,AttributeError,OSError):
            pass
    return None

def execute(argv, folder, data, *, build=False, cap=65536, watch=()):
    # A real input file also supports Node's fs.readFileSync(0) on Windows.
    if argv[0]=='/usr/bin/python3':
        argv=[PYTHON,'-X','utf8',*argv[1:]]
    if not argv[0]:
        return result('missing','실행 도구가 없어요. CodeStep 설치 파일을 확인하세요.')
    seconds=25 if build else 5
    env={k:v for k,v in os.environ.items() if k.upper() in
         ('SYSTEMROOT','WINDIR','SYSTEMDRIVE','COMSPEC','PATHEXT','PATH','PROCESSOR_ARCHITECTURE','NUMBER_OF_PROCESSORS')}
    env.update(HOME=folder,TEMP=folder,TMP=folder,TMPDIR=folder,LANG='C.UTF-8',
               LC_ALL='C.UTF-8',PYTHONIOENCODING='utf-8',DEBUGINFOD_URLS='')
    if BIN.is_dir():
        env['PATH']=str(BIN)+os.pathsep+env.get('PATH','')
    options={'creationflags':subprocess.CREATE_NO_WINDOW} if WINDOWS else {'start_new_session':True}
    buf=[bytearray(),bytearray()]
    over=threading.Event()
    lock=threading.Lock()
    def receive(pipe, block):
        try:
            while True:
                chunk=pipe.read1(8192)
                if not chunk:
                    break
                with lock:
                    if len(buf[0])+len(buf[1])+len(chunk)>cap:
                        over.set()
                        break
                    block.extend(chunk)
        finally:
            pipe.close()
    with tempfile.TemporaryFile(dir=folder) as handle:
        handle.write(data.encode('utf-8'))
        handle.seek(0)
        started=time.monotonic()
        proc=subprocess.Popen(argv,cwd=folder,env=env,stdin=handle,stdout=subprocess.PIPE,
                              stderr=subprocess.PIPE,shell=False,**options)
        job=Job(proc)
        threads=[threading.Thread(target=receive,args=(s,b),daemon=True)
                 for s,b in zip((proc.stdout,proc.stderr),buf)]
        for t in threads:t.start()
        peak=0
        until=time.monotonic()+seconds
        try:
            while proc.poll() is None:
                if WINDOWS and not build:peak=max(peak,peak_kib(proc) or 0)
                if over.wait(.008):break
                if time.monotonic()>=until:
                    return result('timeout',f'{"컴파일 또는 분석" if build else "실행"} 시간이 {seconds}초를 넘었어요.')
                if any(p.is_file() and p.stat().st_size>limit for p,limit in watch):
                    over.set()
                    break
        finally:
            job.close()
            for t in threads:t.join(1)
    if over.is_set():
        return result('error','출력이 너무 길어요. 반복문과 출력 범위를 확인하세요.')
    out,err=(b.decode('utf-8','replace').replace('\r\n','\n') for b in buf)
    if proc.returncode:
        return result('error',(err or out or '종료 코드 '+str(proc.returncode)).replace(folder+os.sep,''))
    return dict(result('ok',out),ms=round((time.monotonic()-started)*1000,1),peakKiB=max(peak,peak_kib(proc) or 0) or None)

def compile_cpp(root, trace=False):
    if not CXX:return result('missing','C++ 컴파일러 g++을 찾지 못했어요.')
    args=[CXX,'-std=c++20','-fmax-errors=5','-fdiagnostics-color=never',
          '-finput-charset=UTF-8','-fexec-charset=UTF-8']
    args+=(['-O0','-g','-gdwarf-4','capture.cpp'] if trace else ['-O2'])
    return execute([*args,'main.cpp','-o','solution.exe'],str(root),'',build=True)

def run(lang, source, inputs):
    if lang not in ('py','cpp','js','ts') or not isinstance(source,str) or len(source)>262144 or not isinstance(inputs,list) or not 1<=len(inputs)<=8 or any(not isinstance(x,str) or len(x)>65536 for x in inputs):
        return [result('error','지원하지 않는 언어이거나 코드 또는 입력이 너무 커요.')]
    with tempfile.TemporaryDirectory(prefix='cs-run-',ignore_cleanup_errors=True) as folder:
        root=Path(folder)
        name={'py':'main.py','js':'main.cjs','ts':'main.ts','cpp':'main.cpp'}[lang]
        (root/name).write_text(source,encoding='utf-8',newline='\n')
        if lang=='cpp':
            r=compile_cpp(root)
            if r['status']!='ok':return [r]
            args=[str(root/'solution.exe')]
        elif lang=='py':
            args=PYARGS+[name]
        else:
            args=[NODE,'--no-warnings']+(['--experimental-strip-types'] if lang=='ts' else [])+[name]
        rows=[]
        for entry in inputs:
            r=execute(args,folder,entry)
            rows.append(r)
            if r['status']!='ok':break
        return rows

def gcc_rows(report):
    # GCC 15+ dropped the legacy JSON format. Convert its plain, colour-free
    # diagnostics to the small subset consumed by the shared checker instead.
    rows=[]
    for s in report.splitlines():
        m=re.match(r'^(.*?):(\d+):(?:(\d+):)?\s*(fatal error|error|warning):\s*(.*)',s)
        if m:
            rows.append({'kind':m[4],'message':m[5],
                         'locations':[{'caret':{'file':Path(m[1]).name,'line':int(m[2])}}]})
    if report.strip() and not rows:
        raise ValueError('diagnostic format')
    return rows

def analyzer(lang):
    # Only the shipped static checker is loaded here. Learner text remains on
    # stdin for ast.parse / GCC -fsyntax-only, never in the bootstrap code.
    file=(LIB if DEVEL else CHECK)/'feedback.py'
    code=file.read_text(encoding='utf-8')
    code=code.replace('re, resource, subprocess','re, subprocess')
    code=re.sub(r'^resource\.setrlimit.*$','',code,flags=re.M)
    code=code.replace("'/usr/bin/g++'",repr(CXX))
    code=code.replace("'-fdiagnostics-format=json'","'-fdiagnostics-color=never','-fno-diagnostics-show-caret','-fmessage-length=0'")
    code=code.replace("json.loads(Path('results').read_text","gcc_rows(Path('results').read_text")
    sys.argv=[str(file),lang]
    exec(compile(code,str(file),'exec'),{'__name__':'__main__','__file__':str(CHECK/'feedback.py'),'gcc_rows':gcc_rows})

_JS_ANALYZE=r"""
const fs=require('fs'),path=require('path'),root=process.argv[1],file=process.argv[2];
const text=fs.readFileSync(file,'utf8').replace('path.dirname(f)!==__dirname',
 'path.resolve(path.dirname(f))!==path.resolve(__dirname)')
 .replace('declare const require:any','declare module "fs"; declare module "node:fs"; declare const require:any');
process.argv.splice(1,2,file);
new Function('require','__dirname',text)(require('node:module').createRequire(path.join(root,'feedback.cjs')),root);
"""
def feedback(lang,source):
    if lang not in ('cpp','py','js','ts','pi','piCpp','arduino') or not isinstance(source,str) or len(source)>64000:
        return {'error':'지원하지 않는 언어이거나 코드가 64,000자를 넘었어요.'}
    if lang in ('cpp','piCpp','arduino') and not CXX:
        return {'error':'C++ 검사에 필요한 g++을 찾지 못했어요.'}
    if lang in ('js','ts'):
        args=[NODE,'--max-old-space-size=360','-e',_JS_ANALYZE,str(CHECK),str((LIB if DEVEL else CHECK)/'feedback.cjs'),lang]
    else:
        args=PYARGS+[str(Path(__file__).resolve()),'--analyze',lang]
    with tempfile.TemporaryDirectory(prefix='cs-review-',ignore_cleanup_errors=True) as folder:
        r=execute(args,folder,source,build=True,cap=128*1024,watch=((Path(folder)/'results',2*1024*1024),))
    if r['status']!='ok':
        return {'error':'분석 도구가 검사를 마치지 못했어요. '+r['output'][:260]}
    return {'rows':json.loads(r['output'])}

# MinGW GDB often has no embedded Python. Use only batch CLI commands here.
# The student's program is the only file loaded; no attach or remote operations.
_CAPTURE=r'''
#include <cstdio>
namespace {
struct Streams {
    Streams() {
        std::freopen("input", "rb", stdin);
        std::freopen("output", "wb", stdout);
        std::freopen("usererr", "wb", stderr);
    }
} streams;
}
'''
_GDB_INIT='''set confirm off
set pagination off
set width 0
set height 0
set style enabled off
set auto-load off
set print elements 6
set print repeats 3
set print max-depth 2
set print thread-events off
file solution.exe
'''
def trace_cpp(source,stdin):
    data={'frames':[],'truncated':False,'output':''}
    def fail(message):
        data['error']=message[:3000]
        return data
    if not GDB:return fail('단계별 C++ 실행에 필요한 gdb를 찾지 못했어요.')
    with tempfile.TemporaryDirectory(prefix='cs-cpp-',ignore_cleanup_errors=True) as folder:
        root=Path(folder)
        def write(name,s):
            (root/name).write_text(s,encoding='utf-8',newline='\n')
        def read(name):
            if not (root/name).is_file():return ''
            with (root/name).open('rb') as f:
                return f.read(65537).decode('utf-8','replace').replace('\r\n','\n')
        write('main.cpp',source)
        write('capture.cpp',_CAPTURE)
        write('input',stdin)
        r=compile_cpp(root,True)
        if r['status']!='ok':return fail(r['output'])
        def debug(commands):
            write('debug.gdb',_GDB_INIT+commands)
            return execute([GDB,'-nx','-q','-batch','-x','debug.gdb'],folder,'',cap=1024*1024,
                           watch=tuple((root/f,65536) for f in ('output','usererr')))
        info=debug('info address main\nmaintenance info line-table main.cpp\n')
        if info['status']!='ok':return fail(info['output'])
        points=sorted({int(n) for n in re.findall(r'^\s*\d+\s+(\d+)\s+0x',info['output'],re.M) if int(n)>0})
        if not points:return fail('소스에서 실행 위치를 찾지 못했어요. main 함수를 확인하세요.')
        if len(points)>500:data['truncated']=True
        points=points[:500]
        commands=''.join('break main.cpp:%d\n'%n for n in points)
        commands+='set $cs_count=0\ncommands 1-'+str(len(points))+r'''
silent
set $cs_count=$cs_count+1
if $cs_count > 140
 echo __CS_TRUNCATED__\n
 disable breakpoints
else
 echo __CS_FRAME__\n
 frame
 info args
 info locals
end
continue
end
run
if !$_isvoid($_exitcode)
 printf "__CS_EXIT__%d\n", $_exitcode
end
'''
        r=debug(commands)
        data['output']=read('output')
        if len(data['output'])>65536:return fail('출력이 너무 길어요.')
        if r['status']!='ok':return fail(read('usererr') or r['output'])
        trace=r['output']
        data['truncated']|='__CS_TRUNCATED__' in trace
        lines=source.splitlines()
        decls={}
        for number,line in enumerate(lines,1):
            for match in re.finditer(r'\b(?:int|auto|float|double|long|short|char|bool|string|size_t)\s*[&* ]+\b(\w+)\b',line):
                decls.setdefault(match[1],number)
        for entry in trace.split('__CS_FRAME__\n')[1:141]:
            m=re.search(r'^#0\s+(.*?)\s+at\s+.*?main\.cpp:(\d+)',entry,re.M)
            if not m:continue
            n=int(m[2])
            if not 1<=n<=len(lines):continue
            values={}
            for k,v in re.findall(r'^(\w+) = ([^\n]*)',entry,re.M):
                # GDB also exposes locals before their declaration executes.
                if decls.get(k,0)>=n:continue
                values[k[:50]]=v[:110]
                if len(values)>=12:break
            data['frames'].append({'line':n,'func':m[1].split('(')[0].strip()[:55],'vars':values})
        exit_code=re.search(r'__CS_EXIT__(-?\d+)',trace)
        if not exit_code or int(exit_code[1])!=0:
            return fail(read('usererr') or ('종료 코드 '+exit_code[1] if exit_code else '실행이 중단됐어요. '+trace[-240:]))
        return data

def trace(lang,source,stdin):
    if not isinstance(source,str) or not isinstance(stdin,str) or len(source)>64000 or len(stdin)>12000:
        return {'error':'코드 또는 입력이 너무 커요.'}
    if lang=='cpp':return trace_cpp(source,stdin)
    if lang in ('js','ts') and not NODE:return {'error':'Node.js를 찾지 못했어요.'}
    import learntrace
    learntrace._execute=execute
    return learntrace.trace(lang,source,stdin,NODE,str(CHECK))

def dispatch(req):
    action=req.get('action')
    lang=req.get('lang')
    source=req.get('source')
    if action=='release40':
        import base64, release40
        data=release40.make_zip(req.get('files'))
        return {'zip':base64.b64encode(data).decode('ascii')}
    if action=='project37':
        import project37
        return project37.run(req,execute,dict(python=PYTHON,cpp=CXX,node=NODE,java=ROOT/'java17',check=CHECK))
    if lang=='java':
        import java33
        return java33.process(action,source,[req.get('input','')] if action=='trace31' else req.get('inputs'),ROOT/'java17',CHECK,execute)
    if action=='feedback':
        return feedback({'start':'py','piServer':'py'}.get(lang,lang),source)
    lang=MODES.get(lang,lang)
    if action=='run':return run(lang,source,req.get('inputs'))
    if action=='trace31':return trace(lang,source,req.get('input',''))
    return {'error':'알 수 없는 요청이에요.'}

def main():
    if len(sys.argv)==3 and sys.argv[1]=='--analyze':
        analyzer(sys.argv[2])
        return
    req={}
    try:
        # JSON escaping can turn one byte into six. Only portfolio destinations
        # accept larger messages and enforce the 24 MiB UTF-8 content limit.
        portfolio=sys.argv[1:]==['--portfolio42']
        github=sys.argv[1:]==['--github44']
        limit=(146 if portfolio or github else 4)*1024*1024
        raw=sys.stdin.buffer.read(limit+1)
        if len(raw)>limit:raise ValueError('요청이 너무 커요.')
        obj=json.loads(raw.decode('utf-8-sig'))
        if not isinstance(obj,dict):raise ValueError('요청 형식을 확인하세요.')
        req=obj
        if github:
            import github44
            if req.get('action')!='github44':raise ValueError('GitHub 요청을 확인하세요.')
            output=github44.request(req)
        elif portfolio:
            import portfolio42
            if req.get('action')!='portfolio42':raise ValueError('내보내기 요청을 확인하세요.')
            try:
                output={'path':portfolio42.export(req['parent'],req['tag'],req['files'],[ROOT,req['profile']])}
            except ValueError as exc:output={'error':str(exc)}
            except OSError:output={'error':'포트폴리오를 저장하지 못했어요. 폴더 권한과 남은 공간을 확인하세요.'}
        else:
            output=dispatch(req)
    except Exception as exc:
        note='도구를 실행할 수 없어요. '+str(exc)[:300]
        output=[result('error',note)] if req.get('action')=='run' else {'error':note}
    sys.stdout.buffer.write(json.dumps(output,ensure_ascii=False,separators=(',',':')).encode('utf-8','replace'))
    sys.stdout.buffer.flush()

if __name__=='__main__':main()
