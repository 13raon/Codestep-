art.iot='<g stroke="#196354" stroke-width="2.4" fill="none" stroke-linecap="round"><rect x="3" y="13" width="34" height="23" rx="5" fill="#d8efe4"/><path d="M8 27h5l4-8 5 12 4-8 2 4h4M12 6q8-7 16 0M16 9q4-3 8 0"/><circle cx="28" cy="27" r="2.5" fill="#f4bf5f"/></g>';
art.robot='<g fill="none" stroke="#185846" stroke-linecap="round" stroke-width="2.5"><path d="M20 5v6M3 18v10m34-10v10"/><rect x="6" y="10" width="28" height="25" rx="8" fill="#d2ebde"/><rect x="10" y="15" width="20" height="12" rx="6" fill="#185846"/><path stroke="#f9da86" stroke-width="3.5" d="M16 21v.1m8-.1v.1"/><path d="M17 31h6"/></g><circle cx="20" cy="5" r="3" fill="#d58d39"/>';
art.esp='<rect x="7" y="1" width="26" height="38" rx="4" fill="#174941"/><path d="M10 6v28M30 6v28" stroke="#fcd482" stroke-width="2.6" stroke-dasharray="1.9 2.1"/><rect x="13" y="7" width="14" height="17" rx="1.5" fill="#dce9e4"/><path d="M15 14q5-5 10 0m-8 3q3-3 6 0m-4 3h2" stroke="#174941" stroke-width="1.7" fill="none"/><path d="M16 33h8v6h-8z" fill="#a1b6bc"/>';
art.pi='<path fill="#53b900" d="M20 13Q5 14 5 2q12-2 15 8Q23 0 35 2q0 12-15 11"/><g fill="#e22c64" stroke="#fff" stroke-width="1.5">'+[[14,15],[26,15],[9,23],[31,23],[15,30],[25,30],[20,35],[20,22]].map(([x,y])=>'<circle cx="'+x+'" cy="'+y+'" r="6.6"/>').join('')+'</g>';
if(window.PI_BASIC){
 COURSES.pi=PI_BASIC.lessons;LABS.pi=PI_BASIC.labs;units.pi=PI_BASIC.units.join('|');ADVANCED.pi=PI_ADVANCED
}
function simPicker(){
 return `<div class="practice-picker sim-picker"><h1>시뮬레이터</h1><p>어떤 장치로 실습할까요?</p><div class="practice-grid">
 ${[['arduino','sim','UNO · Nano · Mega','C++'],['pi','piSim','40핀 GPIO','C++ · Python'],['esp','esp','GPIO · 가상 무선 통신','ESP32 · C3 · S3'],['robot','robot','센서 · 좌우 바퀴 제어','가상 주행장'],['iot','iot','온도 · 습도 · 데이터 정제','실시간 대시보드']].map(([k,target,t,code])=>`<button class="practice-choice" data-board="${k}" onclick="${k==='pi'?"openPi('piSim')":k==='iot'?'Iot51.openLab()':k==='robot'?'Robot50.openLab()':k==='esp'?'Esp49.openLab()':"nav('sim')"}">${icon(k,88)}<strong>${k==='pi'?'라즈베리파이':k==='iot'?'IoT':k==='robot'?'로봇공학':k==='esp'?'ESP32':names[k]}</strong><span class="practice-count">${t}</span><span class="board-badge">${code}</span></button>`).join('')}</div></div>`
}
// Fixed virtual circuit shared by Python practice and the live simulator.
const piLib=String.raw`import sys, types
_gpio=types.ModuleType("gpiozero")
sys.modules["gpiozero"]=_gpio
pins={17:0,27:0,18:0,23:0,12:None,22:0,24:0}
class _Device:
    def __init__(self,pin):
        if pin not in self.allowed:
            raise ValueError(f"{type(self).__name__} 가상 핀은 BCM {self.allowed} 입니다.")
        self.pin=pin
    @property
    def value(self):return pins[self.pin]
    @property
    def is_active(self):return bool(self.value)
class LED(_Device):
    allowed=(17,27)
    @_Device.value.setter
    def value(self,x):
        if x not in (0,1):raise ValueError("디지털 출력은 0 또는 1이에요.")
        pins[self.pin]=int(x)
    def on(self):self.value=1
    def off(self):self.value=0
    def toggle(self):self.value=1-self.value
    @property
    def is_lit(self):return self.is_active
class PWMLED(LED):
    allowed=(18,)
    @_Device.value.setter
    def value(self,x):
        if not 0<=x<=1:raise ValueError("밝기는 0~1 사이예요.")
        pins[self.pin]=float(x)
class Buzzer(LED):allowed=(23,)
class Button(_Device):
    allowed=(22,)
    @property
    def is_pressed(self):return self.is_active
class MotionSensor(_Device):
    allowed=(24,)
    @property
    def motion_detected(self):return self.is_active
class Servo(_Device):
    allowed=(12,)
    @_Device.value.setter
    def value(self,x):
        if x is not None and not -1<=x<=1:raise ValueError("서보 위치는 -1~1 사이예요.")
        pins[self.pin]=x
    def min(self):self.value=-1
    def mid(self):self.value=0
    def max(self):self.value=1
    def detach(self):self.value=None
for _cls in (LED,PWMLED,Buzzer,Button,MotionSensor,Servo):
    setattr(_gpio,_cls.__name__,_cls)
`;
const piPinText='BCM 핀 번호 · 빨강 LED 17, 초록 LED 27, PWM LED 18, 버튼 22, 부저 23, 움직임 센서 24, 서보 12';
function piHelp(p){if(p.cpp)return '<div class="sideNote">CodeStep 가상 GPIO 함수로 control()을 완성하세요. 버튼은 누르면 LOW, 움직임 감지는 HIGH예요. main()과 출력문은 필요 없어요.<br>'+piPinText+'</div>';return '<div class="sideNote">'+(p.gpio?'가상 GPIO Zero를 사용해요. '+piPinText+'<br>함수를 작성하면 각 입력에 대한 부품 상태를 자동으로 채점해요. 출력용 print는 필요 없어요.':'Python 표준 입력으로 가상의 센서 기록을 읽고 결과를 print로 출력하세요.')+'</div>'}
const PI_TASKS=(()=>{
 const list=[];
 function task(level,title,description,args,mods,output,rows,starter=''){
 const devices=mods.split(' ').map(s=>s.split(':'));
 const prefix=piLib+'\n_args=list(map(int,input().split()))\n'+args+' = _args'+(args.includes(',')?'':'[0]')+'\n'+(args.includes('pressed')?'pins[22]=pressed\n':'')+(args.includes('motion')?'pins[24]=motion\n':'');
 const suffix='control('+args+')\nprint('+output.split(' ').map(n=>n==='18'?'round(pins[18]*100)':n==='12'?'pins[12]':'int(pins['+n+'])').join(', ')+')';
 list.push({gpio:true,level,title,description,input:args+' 순서의 정수값. 버튼과 움직임은 1이면 감지, 0이면 미감지예요.',output:output.split(' ').map(n=>({17:'빨강',27:'초록',23:'부저',18:'밝기(%)',12:'서보 위치'}[n])).join(' → ')+' 순서로 상태를 확인해요.',prefix,suffix,starter:'from gpiozero import '+[...new Set(devices.map(d=>d[1]))].join(', ')+'\n\n'+devices.map(([v,c,n])=>v+' = '+c+'('+n+')').join('\n')+'\n\ndef control('+args+'):\n    '+(starter||'# 여기에 코드를 작성하세요.\n    pass')+'\n',tests:rows.map(([a,b])=>({input:String(a),output:String(b)}))})
 }
 const red='red:LED:17',green='green:LED:27',both=red+' '+green,button=' button:Button:22',buzz=' buzzer:Buzzer:23',pir=' pir:MotionSensor:24',pwm='lamp:PWMLED:18',servo='arm:Servo:12';
 task('기초','첫 LED 켜기','state가 1일 때만 빨간 LED를 켜세요.','state',red,'17',[[1,1],[0,0]],'if state == 1:\n        # LED를 켜세요.\n        pass');
 task('기초','누르면 켜지는 조명','button.is_pressed를 읽어 누르는 동안 초록 LED를 켜세요.','pressed',green+button,'27',[[0,0],[1,1]]);
 task('기초','반대로 동작하는 스위치','버튼을 떼면 빨간 LED가 켜지고 누르면 꺼져야 해요.','pressed',red+button,'17',[[1,0],[0,1]]);
 task('기초','모션 센서 표시등','pir.motion_detected가 참일 때만 초록 LED를 켜세요.','motion',green+pir,'27',[[1,1],[0,0]]);
 task('조건 제어','온도 상태등','온도가 28도 이상이면 빨강만, 그 아래면 초록만 켜세요.','temp',both,'17 27',[[31,'1 0'],[28,'1 0'],[27,'0 1'],[-5,'0 1']]);
 task('조건 제어','야간 자동등','조도가 30 미만이고 움직임이 감지될 때만 초록 LED를 켜세요.','lux, motion',green+pir,'27',[['22 1',1],['29 0',0],['30 1',0],['0 1',1]]);
 task('조건 제어','호출 부저','버튼을 누르고 무음 모드(mute)가 0일 때만 부저를 켜세요.','pressed, mute','button:Button:22'+buzz,'23',[['1 0',1],['1 1',0],['0 1',0],['0 0',0]]);
 task('PWM','밝기 백분율','밝기 0~100을 0~1로 바꿔 lamp.value에 대입하세요.','percent',pwm,'18',[[25,25],[0,0],[100,100],[73,73]]);
 task('PWM','주변 밝기 보상','lux가 0일 때 100%, 100 이상이면 0%로 설정하세요. 그 사이에서는 1씩 증가할 때마다 1%씩 줄이세요.','lux',pwm,'18',[[30,70],[140,0],[100,0],[0,100]]);
 task('서보','3단 방향 전환','각도가 60도 미만이면 arm.min(), 120도 초과면 arm.max(), 나머지는 arm.mid()를 호출하세요.','angle',servo,'12',[[90,0],[60,0],[120,0],[121,1],[59,-1]]);
 task('서보','버튼으로 여닫기','버튼을 누르면 서보를 최대로 이동하고 초록 LED를 켜세요. 떼면 최솟값으로 돌아가고 LED는 꺼져요.','pressed',servo+button+' '+green,'12 27',[[0,'-1 0'],[1,'1 1']]);
 task('프로젝트','냉장고 온도 감시','2~8도(양 끝 포함)면 초록만 켜고 그 외에는 빨강과 부저를 켜세요. 버튼을 누르면 부저만 음소거해요.','temp, pressed',both+buzz+button,'17 27 23',[['10 0','1 0 1'],['1 1','1 0 0'],['2 0','0 1 0'],['8 1','0 1 0'],['-1 0','1 0 1']]);
 function data(title,description,input,output,rows){list.push({level:'데이터 처리',title,description,input,output,tests:rows.map(([a,b])=>({input:a,output:String(b)}))})}
 data('BCM 번호 찾기','물리 핀 11, 12, 13, 15는 각각 BCM 17, 18, 27, 22예요. 해당 BCM 번호를 출력하세요.','물리 핀 번호 1개','BCM 번호',['11','12','13','15'].map((v,i)=>[v,[17,18,27,22][i]]));
 data('버튼을 누른 횟수','초기 상태는 0이에요. 연속으로 눌린 1은 한 번으로 세세요.','공백으로 구분된 버튼 기록','누르기 시작한 횟수',[['0 1 1 0 1',2],['1 1 1',1],['0 0',0],['1 0 1 0 1',3]]);
 data('센서 오류 걸러내기','온도 기록 중 -40~85 범위를 벗어난 값을 버리고 정상 최댓값을 구하세요. 정상 기록이 없으면 NA를 출력하세요.','정수 온도 목록','최댓값 또는 NA',[['12 999 18',18],['-41 86','NA'],['-40 -35',-35],['85 86',85]]);
 data('연속 점등 시간','각 값은 1초 동안의 LED 상태예요. 가장 오래 연속으로 켜졌던 시간을 구하세요.','공백으로 구분된 0과 1','최장 점등 시간(초)',[['1 1 0 1 1 1',3],['0 0',0],['1 1 0',2],['0 1 0 1',1]]);
 return list
})();
if(window.PI_CPP_BASIC){
 COURSES.piCpp=PI_CPP_BASIC.lessons;LABS.piCpp=PI_CPP_BASIC.labs;units.piCpp=PI_CPP_BASIC.units.join('|');ADVANCED.piCpp=PI_CPP_ADVANCED
}
art.piCpp=art.pi;
const isPi=k=>k==='piServer'||k==='piOS'||k==='pi'||k==='piCpp';
// Search destinations are temporary window arguments, never part of the learner's saved progress.
function validChildLesson492(k,advanced,index){
 return ['github','pi','piCpp','piOS','piServer'].includes(k)&&typeof advanced==='boolean'&&
  Number.isInteger(index)&&index>=0&&index<(advanced?ADVANCED[k].lessons:COURSES[k]).length
}
function openSearchWindow492(k,advanced,index){
 if(!validChildLesson492(k,advanced,index))return toast('레슨 위치를 확인해 주세요.');
 const target=['lesson492',k,+advanced,index].join(':');
 if(native)return sendNative('openPi',{target});
 enterSearchWindow492(target)
}
function enterSearchWindow492(target){
 const match=/^lesson492:(github|pi|piCpp|piOS|piServer):([01]):(0|[1-9][0-9]{0,2})$/.exec(target);
 if(!match||!validChildLesson492(match[1],match[2]==='1',+match[3])){
  toast('레슨 위치를 확인해 주세요.');
  return
 }
 const [,k,track,index]=match;
 piWindow=true;piKey=k;piDest='learn';
 nav('learn');
 Dashboard492.openLesson(k,track==='1',+index)
}
function openPi(target='learn'){
 if(native)return sendNative('openPi',{target});
 piWindow=true;piSwitch(target)
}
function closePi(){
 if(native)return sendNative('closePi');
 piWindow=false;piKey=null;nav('learn')
}
function piSwitch(target='learn'){piDest=target;piKey=null;nav('piPicker')}
function piSelect(k){piKey=k;nav(k==='piOS'&&piDest==='tasks'?'osLab':piDest)}
function backToPractice(){if(piWindow)piSwitch('tasks');else nav('practice')}
function homePage(){if(piWindow&&piKey==='github')nav('learn');else if(piWindow)piSwitch();else nav('home')}
function menuNav(p){if(page==='workshop'&&Checks45.busy())return toast('테스트가 끝날 때까지 기다려 주세요.');
 if(page==='debugMissions'&&['github','piWindow','feedback'].includes(p)&&!Missions44.leave())return;
 if(p==='clinic493')return Clinic493.list();
 if(p==='githubLink'){nav('portfolio');if(page==='portfolio')Github44.open();return}
 if(page==='capstone'&&['piWindow','github','closePi'].includes(p)&&!Cap40.leave())return;
 if(page==='workshop'&&['piWindow','github'].includes(p)){if($('#status37').textContent==='실행 중…')return toast('실행이 끝나면 창을 열 수 있어요.');Workshop37.leave()}
 if(p==='feedback')return Coach.pick(null);
 if(p==='github'){
  if(native)return sendNative('openPi',{target:'github'});
  piWindow=true;piKey='github';return nav('learn')
 }
 if(p==='piWindow')return openPi();
 if(p==='piPicker')return piSwitch();
 if(p==='closePi')return closePi();
 nav(p)
}
function piMenu(){return [['piPicker','pi','과정 선택'],...(piKey?[['learn','home','학습'],['week','book','주간 계획'],...(piKey==='piServer'?[['tasks','code','실습']]:piKey==='piOS'?[['osLab','piOS','가상 터미널']]:[['tasks','code','실습'],['piSim','arduino','시뮬레이터']]),['capstone','trophy','종합 프로젝트'],['portfolio','book','포트폴리오'],['review','book','복습'],...(piKey==='piOS'?[]:[['training','code','맞춤 훈련']]),['profile','trophy','학습 기록']]:[]),['closePi','book','메인으로']]}
function piPicker(){
 const text={learn:'어떤 과정을 공부할까요?',tasks:'어떤 실습을 할까요?',piSim:'시뮬레이터에서 사용할 언어를 선택하세요.'}[piDest];
 return `<div class="practice-picker sim-picker"><h1>라즈베리파이</h1><p>${text}</p><div class="practice-grid">${[['piCpp','cpp'],['pi','py']].map(([k,id])=>{
 const c=S.courses[k],v=piDest==='tasks'?Judge35.solved(k):(c?.done.length||0)+(c?.advanced?.done.length||0);
 const n=piDest==='tasks'?Judge35.total(k):COURSES[k].length+ADVANCED[k].lessons.length;
 return `<button class="practice-choice" data-pi="${k}" onclick="piSelect('${k}')">${icon(id,86)}<strong>${names[id]}</strong>${piDest==='piSim'?'<span class="board-badge">'+(k==='pi'?'GPIO Zero':'CodeStep GPIO')+'</span>':'<span class="practice-count">'+v+' / '+n+(piDest==='tasks'?'문제':'레슨')+' 완료</span>'+bar(v,n)}</button>`
 }).join('')}</div>${piDest==='piSim'?'':serverCard()+osCard()}</div>`
}
