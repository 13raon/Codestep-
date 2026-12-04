"""Execution snapshots for a single, explicitly confirmed local exercise.

The normal CodeStep runner's time/output bounds apply. Like that runner this is
not a sandbox. No network listener, external target, or user-specified file path.
"""
import json
from pathlib import Path
import tempfile
from runner import _execute

_PY = r'''
import sys, json, types, itertools
source = open('main.py', encoding='utf8').read()
code = compile(source, 'main.py', 'exec')
log = open('steps', 'w', encoding='utf8', buffering=1)
count = 0
def value(x, depth=0):
    t = type(x)
    if t in (str, bytes): return repr(x[:80])[:110] + ('…' if len(x)>80 else '')
    if t is int and x.bit_length()>320: return '<큰 정수>'
    if t in (bool, type(None), int, float, complex, range): return repr(x)[:110]
    if depth<2 and t in (list, tuple, set, dict):
        left, right = {list:'[]',tuple:'()',set:'{}',dict:'{}'}[t]
        if t is dict:
            parts = [value(k, depth+1)+': '+value(v, depth+1) for k,v in itertools.islice(x.items(),6)]
        else:
            parts = [value(v, depth+1) for v in itertools.islice(x,6)]
        if len(x)>6: parts.append('…')
        return (left+', '.join(parts)+right)[:110]
    return '<'+t.__name__[:50]+'>'
def capture(frame,event,arg):
    global count
    if frame.f_code.co_filename!='main.py':return None
    if event not in ('line','return') or not frame.f_lineno: return capture
    if count>=140:
        log.write('!\n')
        sys.settrace(None)
        return None
    data={}
    for k,v in frame.f_locals.items():
        if not isinstance(k,str) or k.startswith('__') or type(v) in (types.ModuleType,types.FunctionType,type,types.BuiltinFunctionType):continue
        try: data[k[:50]]=value(v)
        except Exception: continue
        if len(data)>=12:break
    if event=='return' and arg is not None:
        try:data['반환값']=value(arg)
        except Exception:pass
    log.write(json.dumps({'line':frame.f_lineno,'vars':data,'end':event=='return','func':frame.f_code.co_name[:64]},ensure_ascii=False)+'\n')
    count+=1
    return capture
ns={'__name__':'__main__','__file__':'main.py'}
sys.argv=['main.py']
sys.settrace(capture)
try:exec(code,ns)
finally:sys.settrace(None); log.close()
'''

# Parse the learner file once. Only insert before statements and the end of
# normal blocks, preserving JS/TS syntax, shebangs and the original line numbers.
_JS_PREP = r'''
const fs=require('node:fs'),ts=require(process.argv[2]),file=process.argv[3];
const src=fs.readFileSync(file,'utf8');
const tree=ts.createSourceFile(file,src,ts.ScriptTarget.Latest,true,file.endsWith('.ts')?ts.ScriptKind.TS:ts.ScriptKind.JS);
if (tree.parseDiagnostics.length) {
 const d=tree.parseDiagnostics[0]; console.error((tree.getLineAndCharacterOfPosition(d.start).line+1)+'줄 · '+ts.flattenDiagnosticMessageText(d.messageText,' '));process.exit(1)
}
const line=pos=>tree.getLineAndCharacterOfPosition(pos).line+1;
const patches=new Map();
function insert(pos,text){patches.set(pos,(patches.get(pos)||'')+text)}
function bind(names,n){
 if(!n)return;
 if(ts.isIdentifier(n))names.add(n.text);
 else if(ts.isObjectBindingPattern(n)||ts.isArrayBindingPattern(n))for(const e of n.elements)if(e.name)bind(names,e.name)
}
function capture(pos,names,fn,end=false){
 const vars=[...names].slice(-12).map(k=>'['+JSON.stringify(k)+',()=>'+k+']').join(',');
 return ';globalThis.__cs_record_31('+line(pos)+',['+vars+'],'+JSON.stringify(fn)+','+end+');'
}
function visit(n,outer,fn){
 const names=new Set(outer);
 if(ts.isFunctionLike(n)){
  fn=n.name?.getText(tree)?.slice(0,55)||'함수';
  for(const p of n.parameters)if(p.name.getText(tree)!=='this')bind(names,p.name)
 }
 if(ts.isForStatement(n)||ts.isForOfStatement(n)||ts.isForInStatement(n)){
  if(n.initializer&&ts.isVariableDeclarationList(n.initializer))for(const d of n.initializer.declarations)bind(names,d.name);
 }
 if(ts.isCatchClause(n))bind(names,n.variableDeclaration?.name);
 if(ts.isBlock(n)||ts.isSourceFile(n)||ts.isCaseClause(n)||ts.isDefaultClause(n)){
  let directive=true,any=false;
  for(const s of n.statements){
   if(directive&&ts.isExpressionStatement(s)&&ts.isStringLiteral(s.expression))continue;
   directive=false;
   if(ts.isTypeAliasDeclaration(s)||ts.isInterfaceDeclaration(s)||ts.isImportDeclaration(s)||ts.isFunctionDeclaration(s)||ts.isEmptyStatement(s)||s.modifiers?.some(m=>m.kind===ts.SyntaxKind.DeclareKeyword)){
    visit(s,names,fn);continue
   }
   const at=s.getStart(tree);
   insert(at,capture(at,names,fn));any=true;
   visit(s,names,fn);
   if(ts.isVariableStatement(s))for(const d of s.declarationList.declarations)bind(names,d.name);
  }
  if(any&&(ts.isBlock(n)||ts.isSourceFile(n))){
   const at=ts.isBlock(n)?n.end-1:n.statements[n.statements.length-1].end;
   insert(at,capture(at,names,fn,true))
  }
  return
 }
 ts.forEachChild(n,c=>{
  const one=(ts.isIfStatement(n)&&(n.thenStatement===c||n.elseStatement===c))||((ts.isForStatement(n)||ts.isForOfStatement(n)||ts.isForInStatement(n)||ts.isWhileStatement(n)||ts.isDoStatement(n))&&n.statement===c);
  if(one&&!ts.isBlock(c)&&!ts.isEmptyStatement(c)){
   const at=c.getStart(tree);insert(at,'{'+capture(at,names,fn));visit(c,names,fn);insert(c.end,'}');return
  }
  visit(c,names,fn)
 })
}
visit(tree,new Set(),'<main>');
let out='',offset=0;
for(const at of [...patches.keys()].sort((a,b)=>a-b)){
 out+=src.slice(offset,at)+patches.get(at);offset=at;
 if(out.length>2e6)throw Error('코드를 더 작은 함수로 나눠 주세요.')
}
fs.writeFileSync(file,out+src.slice(offset));
'''
_JS_CAPTURE = r'''
const fs=require('node:fs'), util=require('node:util'),fd=fs.openSync('steps','w');
let count=0;
globalThis.__cs_record_31=(line,bindings,func,end)=>{
 if(count>=140){if(count++===140)fs.writeSync(fd,'!\n');return}
 const vars=Object.create(null);
 for(const [key,get] of bindings)try{
  const v=get();if(typeof v==='function')continue;
  vars[key.slice(0,50)]=util.inspect(v,{depth:1,compact:true,breakLength:Infinity,maxStringLength:70,maxArrayLength:6,customInspect:false,getters:false}).slice(0,110)
 }catch{}
 fs.writeSync(fd,JSON.stringify({line,vars,func,end})+'\n');count++;
};
'''
# GDB is restricted here to a new program compiled from the current editor.
_GDB=r'''
import gdb, json, os
query=gdb.execute
for setup in ('set pagination off','set confirm off','set print elements 8','set print repeats 3','set disable-randomization off','set debuginfod enabled off','set auto-load off'):
 try:query(setup,to_string=True)
 except gdb.error:pass
query('file ./solution',to_string=True)
log=open('steps','w',encoding='utf8',buffering=1)
total=0
status=None
def on_exit(e):
 global status
 status=getattr(e,'exit_code',None)
gdb.events.exited.connect(on_exit)
def collect():
 frame=gdb.selected_frame()
 sal=frame.find_sal()
 if not sal.symtab or os.path.realpath(sal.symtab.fullname())!=os.path.realpath('main.cpp'): return
 data={}
 try:
  block=frame.block()
  while block and not block.is_static and not block.is_global:
   for s in block:
    if len(data)>=12:break
    if not (s.is_argument or s.is_variable) or not s.name or s.name in data:continue
    if not s.is_argument and s.line>=sal.line:continue
    try:
     v=s.value(frame)
     if v.is_optimized_out:continue
     data[s.name[:50]]=v.format_string(max_elements=6,max_depth=2)[:110]
    except Exception:
     try:data[s.name[:50]]=str(s.value(frame))[:110]
     except Exception:pass
   block=block.superblock
 except Exception:pass
 return {'line':sal.line,'vars':data,'func':(frame.name() or '')[:55]}
main=gdb.lookup_global_symbol('main')
numbers=sorted(set(x.line for x in main.symtab.linetable() if x.line>0))
points=[]
for line in numbers[:500]:
 try:
  point=gdb.Breakpoint('main.cpp:'+str(line),internal=True)
  point.silent=True
  points.append(point)
 except gdb.error:pass
if len(numbers)>500:log.write('!\n')
stopped=False
def on_stop(event):
 global stopped
 stopped=isinstance(event,gdb.BreakpointEvent)
gdb.events.stop.connect(on_stop)
msg=query('run < input > output 2> usererr',to_string=True)
while status is None and stopped:
 if total>=140:
  log.write('!\n')
  for point in points:point.enabled=False
 else:
  row=collect()
  if row:
   total+=1
   log.write(json.dumps(row,ensure_ascii=False)+'\n')
 stopped=False
 msg=query('continue',to_string=True)
if status is None:
 print('실행이 중간에 멈췄어요. '+msg[-400:]);query('quit 1')
if status:
 print('종료 코드 '+str(status));query('quit 1')
log.close()
'''
def trace(lang,source,stdin,node_path,check_path=None):
    """Return bounded snapshots of a trusted exercise. No persistence."""
    result={'frames':[],'output':'','truncated':False}
    if lang=='start':lang='py'
    if lang not in ('py','cpp','js','ts') or not isinstance(source,str) or not isinstance(stdin,str) or len(source)>64000 or len(stdin)>12000:
        result['error']='지원하지 않는 언어이거나 입력이 너무 커요.'
        return result
    try:
        with tempfile.TemporaryDirectory(prefix='codestep-lines-') as folder:
            root=Path(folder)
            def put(name,data):
                (root/name).write_text(data,encoding='utf8')
            def read(name,limit=65536):
                if not (root/name).is_file():return ''
                with (root/name).open('rb') as f:return f.read(limit).decode('utf8','replace')
            def fail(text):
                if lang in ('js','ts') and '__cs_record_31' in text:
                    text='\n'.join(line for line in text.splitlines() if '__cs_record_31' not in line and line.strip()!='^')
                if lang=='py' and 'File "main.py"' in text:
                    text='File "main.py"'+text.split('File "main.py"',1)[1]
                result['error']=text[:3000]
                return result
            if lang=='py':
                put('main.py',source);put('learn.py',_PY)
                args=['/usr/bin/python3','-I','-B','learn.py']
            elif lang=='cpp':
                if not Path('/usr/bin/gdb').is_file():return fail('C++ 단계별 실행은 gdb 패키지가 필요해요.')
                put('main.cpp',source);put('input',stdin);put('lesson.py',_GDB)
                r=_execute(['/usr/bin/g++','-std=c++20','-g','-O0','-fmax-errors=4','main.cpp','-o','solution'],folder,'',build=True)
                if r['status']!='ok':return fail(r['output'])
                args=['/usr/bin/python3','-I','-c',"import resource,os; resource.setrlimit(resource.RLIMIT_FSIZE,(1048576,1048576));resource.setrlimit(resource.RLIMIT_CPU,(4,4));os.execv('/usr/bin/gdb',['gdb','-nx','-q','-batch','-x','lesson.py'])"]
            else:
                compiler=Path(check_path if check_path else Path(node_path).parent/'analysis')/'typescript.js'
                if not compiler.is_file():return fail('분석 도구를 찾지 못했어요. 앱을 다시 시작해 주세요.')
                fname='main.ts' if lang=='ts' else 'main.cjs'
                put(fname,source);put('prep.cjs',_JS_PREP);put('capture.cjs',_JS_CAPTURE)
                r=_execute([str(node_path),'--max-old-space-size=300','prep.cjs',str(compiler.resolve()),fname],folder,'',build=True)
                if r['status']!='ok':return fail(r['output'])
                args=[str(node_path),'--no-warnings','--require','./capture.cjs']
                if lang=='ts':args+=['--experimental-strip-types']
                args.append(fname)
            r=_execute(args,folder,stdin)
            lines=read('steps',1024*1024).split('\n')
            for entry in lines[:142]:
                if entry=='!':result['truncated']=True
                if not entry.startswith('{'):continue
                try:row=json.loads(entry)
                except (ValueError,RecursionError):continue
                if type(row)!=dict or type(row.get('line'))!=int or type(row.get('vars'))!=dict:continue
                row['vars']={str(k)[:50]:str(v)[:110] for k,v in list(row['vars'].items())[:12]}
                result['frames'].append({k:row[k] for k in ['line','vars','end','func'] if k in row})
                if len(result['frames'])>=140:break
            result['truncated'] |= '!' in lines
            if lang=='cpp':
                out=read('output',65537)
                result['output']=out[:65536]
                if len(out)>65536:return fail('출력이 너무 길어요. 출력 범위를 줄여 보세요.')
                if r['status']!='ok':return fail(read('usererr',2000) or r['output'])
            elif r['status']!='ok':return fail(r['output'])
            else:result['output']=r['output']
    except (OSError,ValueError,TypeError) as exc:result['error']='도구 실행을 확인하세요. '+str(exc)[:300]
    return result
