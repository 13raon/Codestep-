import json,os,sys,zipfile,tempfile,tarfile,threading,shutil,subprocess,hashlib,re
from pathlib import Path
try:
 import gi
 gi.require_version('Gtk','3.0')
 gi.require_version('WebKit2','4.1')
 from gi.repository import Gtk,WebKit2 as W,GLib,Gio
except (ImportError,ValueError) as err:
 msg='CodeStep에 GTK와 WebKitGTK가 필요합니다. Ubuntu 또는 Debian 터미널에서 다음 명령을 실행하세요.\n\nsudo apt install python3-gi gir1.2-gtk-3.0 gir1.2-webkit2-4.1 g++'
 print(msg,err,file=sys.stderr)
 if shutil.which('zenity'):subprocess.run(['zenity','--error','--text='+msg])
 sys.exit(1)
from runner import run, _execute
from simulator import Simulator
os.umask(0o077)
BASE=Path(GLib.get_user_data_dir())/'codestep'
WEB=BASE/'app'
CHECK=BASE/'analysis'
PROGRESS=BASE/'progress.json'
PREVIOUS39=BASE/'before-restore39.json'
LIMIT39=64*1024*1024
ARCHIVE=Path(sys.argv[0])
NODE=BASE/'node-22.22.0'
def put(path,data):
 f=tempfile.NamedTemporaryFile(dir=path.parent,delete=False)
 try:
  with f:
   f.write(data);f.flush();os.fsync(f.fileno())
  os.replace(f.name,path)
 finally:Path(f.name).unlink(missing_ok=True)
def check_size39(data):
 if len(data)>LIMIT39:raise ValueError('64 MiB 이하의 백업 파일을 사용하세요.')
 return data
def read_backup39(path):
 if not path.is_file():raise ValueError('이 PC에 있는 백업 파일을 선택하세요.')
 with path.open('rb') as f:data=check_size39(f.read(LIMIT39+1))
 try:return data.decode('utf-8-sig')
 except UnicodeError:raise ValueError('UTF-8로 저장한 CodeStep 백업 파일을 선택하세요.') from None
def export_backup39(path,text):
 if path.suffix.lower()!='.json':raise ValueError('파일 이름이 .json으로 끝나도록 저장하세요.')
 if path.resolve().is_relative_to(BASE.resolve()) or path.parent.resolve().is_relative_to(BASE.resolve()):
  raise ValueError('앱의 내부 저장 폴더 대신 문서 폴더 등 다른 위치를 선택하세요.')
 if not isinstance(text,str):raise ValueError('내보낼 백업 데이터를 확인하세요.')
 put(path,check_size39(text.encode('utf-8')))
def restore_backup39(state):
 if not isinstance(state,dict) or not isinstance(state.get('courses'),dict) or type(state.get('xp')) not in (int,float) or state['xp']<0:
  raise ValueError('백업 파일의 학습 기록을 확인하세요.')
 data=check_size39(json.dumps(state,ensure_ascii=False,allow_nan=False,separators=(',',':')).encode('utf-8'))
 if PROGRESS.exists():put(PREVIOUS39,PROGRESS.read_bytes())
 put(PROGRESS,data)
def install():
 WEB.mkdir(exist_ok=True,parents=True)
 CHECK.mkdir(exist_ok=True)
 with zipfile.ZipFile(ARCHIVE) as z:
  for name in z.namelist():
   if name.startswith(('assets/','analysis/')):
    p=(CHECK if name.startswith('analysis/') else WEB)/Path(name).name
    data=z.read(name)
    if not p.exists() or p.read_bytes()!=data:put(p,data)
def node():
 if not NODE.is_file() or not os.access(NODE,os.X_OK):
  with zipfile.ZipFile(ARCHIVE) as z,z.open('node.tar.xz') as raw,tarfile.open(fileobj=raw,mode='r|xz') as tf:
   for m in tf:
    if m.name.endswith('/bin/node') and m.isfile():
     put(NODE,tf.extractfile(m).read());NODE.chmod(0o700);break
 return str(NODE)
def java_home():
 with java_lock:
  home=BASE/'java17-33'
  if not (home/'bin/javac').is_file():
   with tempfile.TemporaryDirectory(dir=BASE) as folder:
    with zipfile.ZipFile(ARCHIVE) as z,z.open('jre33.tar.gz') as raw,tarfile.open(fileobj=raw,mode='r|gz') as tar:
     for m in tar:
      if not m.isfile():continue
      dest=(Path(folder)/m.name).resolve()
      if not dest.is_relative_to(Path(folder).resolve()):raise ValueError('Java 경로 오류')
      dest.parent.mkdir(exist_ok=True,parents=True)
      with dest.open('wb') as out:shutil.copyfileobj(tar.extractfile(m),out)
      if m.mode&0o111:dest.chmod(0o700)
    Path(folder).rename(home)
 return home
def java_request(action,src,inputs):
 from java33 import process
 return process(action,src,inputs,java_home(),CHECK,_execute)
java_lock=threading.Lock()
def export_kit(dest,key):
 with zipfile.ZipFile(ARCHIVE) as z:
  files=json.loads(z.read('kits31.json'))[key]['files']
 out=Path(tempfile.mkdtemp(prefix='CodeStep-'+key+'-',dir=dest))
 try:
  for name,body in files.items():
   f=out/name
   if not f.resolve().is_relative_to(out.resolve()):raise ValueError('잘못된 경로')
   f.parent.mkdir(parents=True,exist_ok=True)
   with f.open('x',encoding='utf-8') as fp:fp.write(body)
 except Exception:
  shutil.rmtree(out,ignore_errors=True);raise
 return out
class App(Gtk.Application):
 def __init__(self):
  super().__init__(application_id='io.codestep.Learn',flags=Gio.ApplicationFlags.FLAGS_NONE)
  self.busy=False
  self.debug37=None
  self.reviewing=False
  self.choosing39=False
  self.parent_view=None
  self.sim=None;self.simid=None
 def do_activate(self):
  if self.get_windows():self.win.present();return
  install()
  self.win=Gtk.ApplicationWindow(application=self,title='CodeStep')
  self.win.set_default_size(1240,850);self.win.set_size_request(650,480)
  self.win.set_icon_from_file(str(WEB/'icon.png'))
  self.open_view()
 def open_view(self):
  manager=W.UserContentManager()
  manager.connect('script-message-received::codestep',self.on_message)
  self.manager=manager
  manager.register_script_message_handler('codestep')
  self.view=W.WebView.new_with_user_content_manager(manager)
  self.view.get_settings().set_hardware_acceleration_policy(W.HardwareAccelerationPolicy.NEVER)
  self.url=(WEB/'index.html').as_uri()
  self.view.connect('decide-policy',self.policy)
  self.win.connect("destroy",lambda *_:self.stop_sim())
  self.view.connect("load-changed",lambda v,e:self.stop_sim() if e==W.LoadEvent.STARTED else None)
  self.win.connect("destroy",lambda *_:self.end_debug())
  self.view.connect("load-changed",lambda v,e:self.end_debug() if e==W.LoadEvent.STARTED else None)
  self.win.add(self.view);self.win.show_all()
  self.view.load_uri(self.url)
 def pi_window(self,target):
  if self.parent_view or self.busy or self.choosing39:return False
  self.parent_view=(self.win,self.view,self.manager)
  self.destination=target
  self.win=Gtk.ApplicationWindow(application=self,title='CodeStep · GitHub' if target=='github' or target.startswith('lesson492:github:') else 'CodeStep · 라즈베리파이')
  self.win.set_transient_for(self.parent_view[0])
  self.win.set_modal(True)
  self.win.set_default_size(*self.parent_view[0].get_size())
  self.win.set_size_request(650,480)
  self.win.set_icon_from_file(str(WEB/'icon.png'))
  self.win.connect("delete-event",self.close_pi)
  self.open_view()
  return False
 def close_pi(self,*unused):
  if self.busy:
   self.js("toast('코드 채점이 끝나면 창을 닫을 수 있어요.')")
   return True
  if not self.parent_view:return False
  self.stop_sim()
  old=self.win
  self.win,self.view,self.manager=self.parent_view
  self.parent_view=None
  old.destroy()
  self.win.present()
  if PROGRESS.is_file():
   self.js("window.restoreProgress("+json.dumps(json.loads(PROGRESS.read_text()))+")")
  return True
 def policy(self,view,decision,kind):
  if kind==W.PolicyDecisionType.NEW_WINDOW_ACTION or (kind==W.PolicyDecisionType.NAVIGATION_ACTION and decision.get_navigation_action().get_request().get_uri()!=self.url):
   decision.ignore();return True
  return False
 def js(self,s):
  self.view.evaluate_javascript(s,-1,None,None,None,None,None)
  return False
 def deliver(self,rows):
  self.busy=False;self.js('window.acceptRun('+json.dumps(rows,ensure_ascii=True)+')');return False
 def on_message(self,manager,result):
  if manager!=self.manager or self.view.get_uri()!=self.url:return
  try:
   req=json.loads(result.get_js_value().to_string());cmd=req['action']
   if cmd=='openPi' and isinstance(req.get('target'),str) and (req['target'] in ('learn','tasks','piSim','github') or re.fullmatch(r'lesson492:(github|pi|piCpp|piOS|piServer):[01]:(0|[1-9][0-9]{0,2})',req['target'])):
    GLib.idle_add(self.pi_window,req['target'])
   elif cmd=='closePi' and self.parent_view:GLib.idle_add(self.close_pi)
   elif cmd=='github44':GLib.idle_add(self.github44,req,self.view)
   elif cmd=='portfolio42':GLib.idle_add(self.portfolio42,req,self.view)
   elif cmd=='release40':GLib.idle_add(self.release40,req,self.view)
   elif cmd in ('backup39','restore39'):
    if self.parent_view:return self.reply39('restore' if cmd=='restore39' else req.get('op'),'error',error='메인 창에서 백업과 복원을 진행하세요.')
    GLib.idle_add(self.backup39,req,self.view)
   elif cmd=='save':
    state=req['state']
    if isinstance(state,dict) and 'courses' in state and 'xp' in state:
     put(PROGRESS,json.dumps(state,ensure_ascii=False).encode())
   elif cmd=='load':
    state=json.loads(PROGRESS.read_text()) if PROGRESS.is_file() else None
    self.js('window.restoreProgress('+json.dumps(state)+','+json.dumps(self.destination if self.parent_view else None)+')')
   elif cmd=='simStop':self.stop_sim()
   elif cmd=='simStart':
    src=req['source'];sid=int(req['id'])
    self.stop_sim()
    if not isinstance(src,str) or len(src)>262144:
     self.js('window.simReply('+json.dumps([sid,{'error':'스케치가 너무 길어요.'}])+')');return
    self.simid=sid
    GLib.idle_add(self.start_sim,sid,src,('cppPi' if req.get('board')=='cppPi' else req.get('board')=='pi'))
   elif cmd=='simTick' and self.sim is not None and self.simid==req.get('id'):
    self.sim_work(self.sim,self.simid,None,req['args'])
   elif cmd=='kit31':
    GLib.idle_add(self.choose_kit,req['key'])
   elif cmd in ('project37','debug37'):
    GLib.idle_add(self.project_request,req)
   elif cmd=='trace31':
    lang,src,data=req.get('lang'),req.get('source'),req.get('input')
    if self.busy or lang not in ('java','py','cpp','ts','js') or not isinstance(src,str) or not isinstance(data,str) or len(src)>64000 or len(data)>12000:
     self.js("window.gotTrace31({error:'실행 중이거나 입력 범위를 초과했어요.'})");return
    self.busy=True
    GLib.idle_add(self.confirm,lang,src,[data],True)
   elif cmd=='feedback':
    self.analyze(req)
   elif cmd=='run' and not self.busy:
    lang=req['lang'];src=req['source'];inputs=req['inputs']
    if lang not in ('java','cpp','js','ts','py') or not isinstance(src,str) or len(src)>262144 or not 1<=len(inputs)<=8 or any(not isinstance(v,str) or len(v)>65536 for v in inputs):
     return self.deliver([dict(status='error',output='코드나 입력이 너무 길어요.')])
    self.busy=True
    GLib.idle_add(self.confirm,lang,src,inputs)
  except Exception as err:
   print(err,file=sys.stderr)
   if 'cmd' in locals() and cmd=='load':
    self.js('window.restoreProgress(null)')
   self.js("toast('기록 파일을 확인해 주세요. 저장 또는 불러오기에 실패했어요.')")
 def reply39(self,op,status,**extra):
  data=json.dumps(dict(op=op,status=status,**extra),ensure_ascii=False)
  return self.js('window.backupReply39('+data+')')
 def backup39(self,req,view):
  if view!=self.view or self.parent_view:return False
  op='restore' if req['action']=='restore39' else req.get('op')
  if self.choosing39 or self.busy:
   return self.reply39(op,'error',error='진행 중인 작업이 끝난 후 다시 시도하세요.')
  self.choosing39=True
  try:
   if op=='restore' and req['action']=='restore39':
    restore_backup39(req.get('state'))
    return self.reply39(op,'ok')
   if op=='previous':
    if not PREVIOUS39.is_file():raise ValueError('아직 복원 전 기록이 없어요. 백업을 복원하면 기존 기록이 여기에 보관됩니다.')
    return self.reply39(op,'ok',text=read_backup39(PREVIOUS39))
   if op not in ('export','import'):raise ValueError('백업 작업을 확인하세요.')
   writing=op=='export'
   dia=Gtk.FileChooserNative.new('CodeStep 백업 저장' if writing else 'CodeStep 백업 열기',self.win,
    Gtk.FileChooserAction.SAVE if writing else Gtk.FileChooserAction.OPEN,'저장' if writing else '열기','취소')
   try:
    dia.set_modal(True);dia.set_local_only(True)
    files=Gtk.FileFilter();files.set_name('CodeStep 백업 (*.json)');files.add_pattern('*.json');files.add_pattern('*.JSON');dia.add_filter(files)
    files=Gtk.FileFilter();files.set_name('모든 파일');files.add_pattern('*');dia.add_filter(files)
    if writing:
     dia.set_do_overwrite_confirmation(True)
     dia.set_current_name(GLib.DateTime.new_now_local().format('CodeStep-%Y-%m-%d.json'))
    if dia.run()!=Gtk.ResponseType.ACCEPT:return self.reply39(op,'cancelled')
    name=dia.get_filename()
    if not name:raise ValueError('이 PC에 있는 폴더를 선택하세요.')
    path=Path(name)
   finally:dia.destroy()
   if writing:
    export_backup39(path,req.get('text'))
    return self.reply39(op,'ok',filename=path.name)
   return self.reply39(op,'ok',filename=path.name,text=read_backup39(path))
  except ValueError as err:return self.reply39(op,'error',error=str(err))
  except Exception as err:
   print(err,file=sys.stderr)
   return self.reply39(op,'error',error='백업 작업을 완료하지 못했어요. 폴더 권한과 남은 저장 공간을 확인하세요.')
  finally:self.choosing39=False
 def github44(self,req,view):
  if view!=self.view:return False
  import github44
  def send(result):
   if view==self.view:self.js('window.githubReply44('+json.dumps([req.get('id'),result])+')')
   return False
  if self.busy or self.choosing39 or self.debug37 or self.sim:
   return send(dict(status='error',message='진행 중인 작업을 먼저 마쳐 주세요.'))
  if req.get('op')=='open':
   try:
    if not github44.valid_link(req.get('url')):raise ValueError()
    Gio.AppInfo.launch_default_for_uri(req['url'],None)
    return send(dict(status='ok'))
   except Exception:return send(dict(status='error',message='브라우저를 열 수 없어요.'))
  if req.get('op')=='publish':
   if (not github44.valid_repo(req.get('repo'),req.get('login')) or
       not isinstance(req.get('files'),dict) or type(req.get('private')) is not bool):
    return send(dict(status='error',message='저장소와 파일을 다시 선택하세요.'))
   self.choosing39=True
   try:
    dialog=Gtk.MessageDialog(transient_for=self.win,modal=True,message_type=Gtk.MessageType.QUESTION,buttons=Gtk.ButtonsType.NONE,text='GitHub에 파일 '+str(len(req['files']))+'개를 올릴까요?')
    dialog.format_secondary_text(req['repo']+(' · 비공개' if req['private'] else ' · 공개 · 누구나 볼 수 있어요.')+'\n새 브랜치와 폴더를 만들어요. 저장소의 자동화가 실행될 수 있어요. 민감한 정보가 없는지 확인하세요.')
    dialog.add_buttons('취소',Gtk.ResponseType.CANCEL,'게시',Gtk.ResponseType.OK)
    dialog.set_default_response(Gtk.ResponseType.CANCEL)
    try:
     if dialog.run()!=Gtk.ResponseType.OK:return send(dict(status='cancelled'))
    finally:dialog.destroy()
   finally:self.choosing39=False
  self.busy=True
  self.hold()
  def finish(result):
   self.busy=False
   try:return send(result)
   finally:self.release()
  def work():GLib.idle_add(finish,github44.request(req))
  try:threading.Thread(target=work,daemon=True).start()
  except Exception:return finish(dict(status='error',message=github44.FAIL))
  return False
 def portfolio42(self,req,view):
  if view!=self.view:return False
  def send(status,**fields):
   if view==self.view:self.js('window.portfolioReply42('+json.dumps([req.get('id'),dict(status=status,**fields)])+')')
   return False
  if self.busy or self.choosing39 or self.debug37 or self.sim:
   return send('error',error='진행 중인 작업을 먼저 마쳐 주세요.')
  problem='포트폴리오를 저장하지 못했어요. 폴더 권한과 남은 공간을 확인하세요.'
  self.choosing39=True
  try:
   dia=Gtk.FileChooserNative.new('포트폴리오를 저장할 상위 폴더 선택',self.win,Gtk.FileChooserAction.SELECT_FOLDER,'선택','취소')
   try:
    dia.set_modal(True);dia.set_local_only(True)
    if dia.run()!=Gtk.ResponseType.ACCEPT:return send('cancelled')
    parent=dia.get_filename()
    if not parent:return send('error',error='이 PC에 있는 폴더를 선택하세요.')
   finally:dia.destroy()
  except Exception:return send('error',error=problem)
  finally:self.choosing39=False
  self.busy=True
  self.hold()
  def finish(result):
   self.busy=False
   try:return send(**result)
   finally:self.release()
  def work():
   try:
    from portfolio42 import export
    saved=export(parent,req.get('tag'),req.get('files'),[BASE])
    result=dict(status='ok',path=saved)
   except ValueError as err:result=dict(status='error',error=str(err))
   except Exception as err:
    print(err,file=sys.stderr);result=dict(status='error',error=problem)
   GLib.idle_add(finish,result)
  try:threading.Thread(target=work,daemon=True).start()
  except Exception:return finish(dict(status='error',error=problem))
  return False
 def release40(self,req,view):
  if view!=self.view:return False
  def send(status,**fields):
   if view==self.view:self.js('window.releaseReply40('+json.dumps([req.get('id'),dict(status=status,**fields)])+')')
   return False
  if self.busy or self.choosing39 or self.debug37 or self.sim:
   return send('error',error='실행 중인 작업을 먼저 마쳐 주세요.')
  self.choosing39=True
  try:
   from release40 import make_zip
   import re
   data=make_zip(req.get('files'))
   dia=Gtk.FileChooserNative.new('프로젝트 배포 ZIP 저장',self.win,Gtk.FileChooserAction.SAVE,'저장','취소')
   try:
    dia.set_modal(True);dia.set_local_only(True);dia.set_do_overwrite_confirmation(True)
    files=Gtk.FileFilter();files.set_name('프로젝트 배포 파일 (*.zip)');files.add_pattern('*.zip');files.add_pattern('*.ZIP');dia.add_filter(files)
    tag=req.get('tag')
    if not isinstance(tag,str) or not re.fullmatch(r'[a-zA-Z0-9_-]{1,60}',tag):
     tag='Release-'+GLib.DateTime.new_now_local().format('%Y-%m-%d')
    dia.set_current_name('CodeStep-'+tag+'.zip')
    if dia.run()!=Gtk.ResponseType.ACCEPT:return send('cancelled')
    name=dia.get_filename()
    if not name:raise ValueError('이 PC의 폴더를 선택하세요.')
    dest=Path(name)
   finally:dia.destroy()
   if dest.suffix.lower()!='.zip':
    dest=Path(name+'.zip')
    if dest.exists() or dest.is_symlink():
     dialog=Gtk.MessageDialog(transient_for=self.win,modal=True,message_type=Gtk.MessageType.QUESTION,buttons=Gtk.ButtonsType.NONE,text=dest.name+' 파일을 덮어쓸까요?')
     dialog.add_buttons('취소',Gtk.ResponseType.CANCEL,'덮어쓰기',Gtk.ResponseType.OK)
     dialog.set_default_response(Gtk.ResponseType.CANCEL)
     try:
      if dialog.run()!=Gtk.ResponseType.OK:return send('cancelled')
     finally:dialog.destroy()
   if dest.parent.resolve().is_relative_to(BASE.resolve()) or dest.resolve().is_relative_to(BASE.resolve()):
    raise ValueError('앱의 내부 저장 폴더 밖에 저장하세요.')
   put(dest,data)
   return send('ok',filename=dest.name)
  except ValueError as err:return send('error',error=str(err))
  except Exception as err:
   print(err,file=sys.stderr)
   return send('error',error='배포 ZIP을 저장하지 못했어요. 폴더 권한과 남은 저장 공간을 확인하세요.')
  finally:self.choosing39=False
 def end_debug(self):
  p,self.debug37=self.debug37,None
  if p:
   def reap():
    try:p.stdin.close();p.wait(timeout=5)
    except Exception:
     if p.poll() is None:p.kill();p.wait()
   threading.Thread(target=reap,daemon=True).start()
 def project_request(self,req):
  uid=int(req['id']);view=self.view
  def send(data):
   if self.view==view:self.js('window.projectReply37('+json.dumps([uid,data])+')')
   return False
  debug=req['action']=='debug37'
  if debug and req['cmd']=='stop':
   if getattr(self,'did',None)==uid:self.end_debug()
   return send({'status':'stopped'})
  if self.busy:return send({'status':'error','output':'다른 실행을 먼저 마쳐 주세요.'})
  if not debug or req['cmd']=='start':
   self.end_debug()
   dialog=Gtk.MessageDialog(transient_for=self.win,modal=True,message_type=Gtk.MessageType.QUESTION,buttons=Gtk.ButtonsType.NONE,text='이 프로젝트를 PC에서 실행할까요?')
   cases=req.get('inputs40')
   batch=f'이 프로젝트를 입력 {len(cases)}건으로 채점해요. ' if isinstance(cases,list) else ''
   dialog.format_secondary_text(batch+'빌드와 실행에는 현재 계정 권한을 사용하며 파일과 네트워크에 접근할 수 있어요. 직접 작성하거나 신뢰하는 프로젝트만 실행하세요.')
   dialog.add_buttons('취소',Gtk.ResponseType.CANCEL,'실행',Gtk.ResponseType.OK)
   dialog.set_default_response(Gtk.ResponseType.CANCEL)
   answer=dialog.run();dialog.destroy()
   if answer!=Gtk.ResponseType.OK:return send({'status':'cancelled','output':'실행을 취소했어요.'})
  if not debug:
   self.busy=True
   def finish(result):
    self.busy=False;return send(result)
   def run_project():
    try:
     import project37
     k=req['lang']
     paths=dict(python='/usr/bin/python3',cpp=shutil.which('g++'),node=node() if k in ('js','ts') else None,java=java_home() if k=='java' else None,check=CHECK)
     result=project37.run(req,_execute,paths)
    except Exception as e:result={'status':'error','output':str(e)[:500]}
    GLib.idle_add(finish,result)
   threading.Thread(target=run_project,daemon=True).start();return False
  if req['cmd']=='start':
   try:
    self.debug37=subprocess.Popen(['/usr/bin/python3','-I','-B','-u','-X','utf8',str(CHECK/'debug37.py')],stdin=subprocess.PIPE,stdout=subprocess.PIPE,stderr=subprocess.DEVNULL)
    self.did=uid
   except Exception as e:return send({'status':'error','output':str(e)})
  p=self.debug37
  if p is None or self.did!=uid:return send({'status':'error','output':'디버깅을 다시 시작하세요.'})
  def deliver(result):
   if self.debug37 is p:
    if result.get('status')!='paused':self.end_debug()
    send(result)
   return False
  def exchange():
   try:
    if req['cmd']=='start':
     if req.get('lang') in ('js','ts'):node()
     if req.get('lang')=='java':java_home()
    p.stdin.write((json.dumps(req,ensure_ascii=False)+'\n').encode());p.stdin.flush()
    result=json.loads(p.stdout.readline())
   except Exception:result={'status':'error','output':'디버거 연결이 종료됐어요.'}
   GLib.idle_add(deliver,result)
  threading.Thread(target=exchange,daemon=True).start()
  return False
 def analyze(self,req):
  lang=req.get('lang');src=req.get('source');uid=int(req['id']);view=self.view
  def reply(data):
   if self.view==view:self.js('window.feedbackReply('+json.dumps([uid,data])+')')
   return False
  if self.reviewing:return reply({'error':'이전 검사를 마친 후 다시 시도해 주세요.'})
  if lang not in ('java','cpp','py','js','ts','arduino','pi','piCpp') or not isinstance(src,str) or len(src)>64000:
   return reply({'error':'한 번에 64,000자 이내의 코드만 검사할 수 있어요.'})
  self.reviewing=True
  def work():
   try:
    if lang=='java':
     data=java_request('feedback',src,[])
     GLib.idle_add(reply,data)
     return
    args=([node(),'--max-old-space-size=360',str(CHECK/'feedback.cjs'),lang] if lang in ('js','ts') else
          ['/usr/bin/python3','-I','-B',str(CHECK/'feedback.py'),lang])
    with tempfile.TemporaryDirectory(prefix='codestep-review-') as d:
     r=_execute(args,d,src,build=True)
    if r['status']=='ok':data={'rows':json.loads(r['output'])}
    else:data={'error':'검사 도구가 완료되지 않았어요. 코드를 작은 단위로 나눠서 다시 시도하세요.'}
   except Exception:
    data={'error':'분석 도구를 준비하지 못했어요. 앱을 다시 시작해 주세요.'}
   finally:self.reviewing=False
   GLib.idle_add(reply,data)
  threading.Thread(target=work,daemon=True).start()
 def stop_sim(self):
  sim,self.sim,self.simid=self.sim,None,None
  if sim:sim.close()
 def sim_reply(self,sid,value):
  if self.simid==sid:
   if value.get('error'):self.stop_sim()
   self.js('window.simReply('+json.dumps([sid,value])+')')
  return False
 def sim_work(self,sim,sid,src,args):
  def task():
   try:
    if src is not None:
     sim.start(src);result={'ready':True}
    else:result=sim.step(*args)
   except Exception as e:result={'error':str(e) or '시뮬레이션을 시작하지 못했어요.'}
   if self.sim is not sim:sim.close()
   else:GLib.idle_add(self.sim_reply,sid,result)
  threading.Thread(target=task,daemon=True).start()
 def start_sim(self,sid,src,pi=False):
  if self.simid!=sid:return False
  dialog=Gtk.MessageDialog(transient_for=self.win,modal=True,message_type=Gtk.MessageType.QUESTION,buttons=Gtk.ButtonsType.NONE,text='이 Python 코드를 PC에서 실행할까요?' if pi is True else '이 스케치를 PC에서 실행할까요?')
  dialog.format_secondary_text('시뮬레이터는 현재 계정의 권한으로 코드를 실행합니다. 파일과 네트워크에 접근할 수 있으므로 신뢰하는 코드만 실행하세요. 실제 보드에는 업로드하지 않습니다.')
  dialog.add_buttons('취소',Gtk.ResponseType.CANCEL,'실행',Gtk.ResponseType.OK)
  dialog.set_default_response(Gtk.ResponseType.CANCEL)
  answer=dialog.run();dialog.destroy()
  if answer!=Gtk.ResponseType.OK:return self.sim_reply(sid,{'error':'실행을 취소했어요.'})
  if self.simid!=sid:return False
  self.sim=Simulator(pi)
  self.sim_work(self.sim,sid,src,None)
  return False
 def choose_kit(self,key):
  dia=Gtk.FileChooserNative.new('새 프로젝트 폴더를 만들 위치 선택',self.win,Gtk.FileChooserAction.SELECT_FOLDER,'여기에 만들기','취소')
  try:
   if dia.run()!=Gtk.ResponseType.ACCEPT:return False
   target=export_kit(dia.get_filename(),key)
   self.js('window.kitSaved31('+json.dumps(str(target))+')')
  except Exception as e:self.js('toast("프로젝트 저장에 실패했어요. 다른 폴더를 선택해 보세요.")')
  finally:dia.destroy()
  return False
 def traced(self,data):
  self.busy=False
  self.js('window.gotTrace31('+json.dumps(data,ensure_ascii=True)+')')
  return False
 def confirm(self,lang,src,inputs,trace_mode=False):
  dialog=Gtk.MessageDialog(transient_for=self.win,modal=True,message_type=Gtk.MessageType.QUESTION,buttons=Gtk.ButtonsType.NONE,text='작성한 코드를 이 PC에서 실행할까요?')
  dialog.format_secondary_text('총 %d개 입력으로 실행합니다. 코드가 현재 계정의 파일과 네트워크에 접근할 수 있어요. 직접 작성하거나 신뢰하는 코드만 실행하세요.'%len(inputs))
  dialog.add_buttons('취소',Gtk.ResponseType.CANCEL,'실행',Gtk.ResponseType.OK)
  dialog.set_default_response(Gtk.ResponseType.CANCEL)
  answer=dialog.run();dialog.destroy()
  if answer!=Gtk.ResponseType.OK:
   if trace_mode:return self.traced({'error':'실행을 취소했어요.'})
   return self.deliver([dict(status='cancelled',output='실행을 취소했습니다.')])
  def task():
   if trace_mode:
    try:
     from learntrace import trace
     data=java_request("trace31",src,inputs) if lang=="java" else trace(lang,src,inputs[0],node() if lang in ('js','ts') else None,str(CHECK))
    except Exception as e:data={'error':'실행 기록을 만들 수 없어요. '+str(e)[:300]}
    GLib.idle_add(self.traced,data)
    return
   try:rows=java_request("run",src,inputs) if lang=="java" else run(lang,src,inputs,node() if lang in ('js','ts') else None)
   except Exception as err:rows=[dict(status='error',output=str(err))]
   GLib.idle_add(self.deliver,rows)
  threading.Thread(target=task,daemon=True).start()
  return False
if __name__=='__main__':
 GLib.set_application_name('CodeStep')
 sys.exit(App().run([sys.argv[0]]))
