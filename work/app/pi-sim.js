const Pi=(()=>{
 const pythonDemos=[
 ['버튼과 두 LED','LED, Button','red = LED(17)\ngreen = LED(27)\nkey = Button(22)','red.value = not key.is_pressed\ngreen.value = key.is_pressed\nprint("버튼", key.value)\nsleep(0.2)'],
 ['번갈아 깜빡이기','LED','a = LED(17)\nb = LED(27)','a.on()\nb.off()\nsleep(0.5)\na.off()\nb.on()\nsleep(0.5)'],
 ['움직임 감지등','MotionSensor, LED','pir = MotionSensor(24)\nlamp = LED(27)','lamp.value = pir.motion_detected\nprint("감지" if pir.motion_detected else "대기")\nsleep(0.3)'],
 ['PWM 숨쉬기 조명','PWMLED','lamp = PWMLED(18)','for i in range(41):\n    lamp.value = 1 - abs(i - 20) / 20\n    sleep(0.06)'],
 ['서보 위치 바꾸기','Servo, Button','arm = Servo(12)\nkey = Button(22)','if key.is_pressed:\n    arm.max()\nelse:\n    arm.min()\nsleep(0.1)'],
 ['움직임 알림과 음소거','Buzzer, Button, MotionSensor','sound = Buzzer(23)\nkey = Button(22)\npir = MotionSensor(24)','sound.value = pir.motion_detected and not key.is_pressed\nprint("부저", sound.value)\nsleep(0.2)'],
 ['버튼 누른 횟수','Button','key = Button(22)\nlast = False\ncount = 0','if key.is_pressed and not last:\n    count += 1\n    print("누른 횟수", count)\nlast = key.is_pressed\nsleep(0.05)'],
 ['빈 코드','','','']
 ];
 const cpp=()=>lang()==='piCpp';
 const demos=()=>cpp()?window.piCppDemos:pythonDemos;
 const config=()=>S[cpp()?'piCppSim':'piSim']??={selected:0,files:{},button:0,motion:0};
 const initial=i=>{if(cpp())return demos()[i][1];const [,imports,setup,body]=demos()[i];return imports?'from gpiozero import '+imports+'\nfrom time import sleep\n\n'+setup+'\n\nwhile True:\n    '+body.replaceAll('\n','\n    ')+'\n':'# 가상 GPIO Zero · BCM 핀 번호\nfrom gpiozero import LED, Button\nfrom time import sleep\n\n'};
 const source=code=>cpp()?window.piCppSource(code):piLib+String.raw`
import json, time, io, traceback
channel=sys.stdout
sys.stdout=io.StringIO()
ms=0
def receive():
    data=list(map(int,sys.stdin.readline().split()))
    pins[22],pins[24]=data[1],data[4]
def frame(done=False,error=None):
    log=sys.stdout.getvalue()[-4096:]
    sys.stdout.seek(0)
    sys.stdout.truncate()
    print(json.dumps(dict(ms=ms,outputs=pins,log=log,done=done,error=error)),file=channel,flush=True)
def sleep(seconds):
    global ms
    if not 0<=seconds<=86400:raise ValueError("sleep 범위는 0~86400초입니다.")
    left=max(1,round(seconds*1000))
    while left:
        step=min(100,left)
        ms+=step
        left-=step
        frame()
        receive()
time.sleep=sleep
time.monotonic=lambda:ms/1000
receive()
try:
    exec(compile(`+JSON.stringify(code)+String.raw`, "main.py", "exec"),{"__name__":"__main__"})
    frame(True)
except BaseException as exc:
    frame(True,''.join(traceback.format_exception(type(exc),exc,exc.__traceback__)[1:])[-3000:])
`;
 let run=null,timer;
 function stop(){
  if(run)sendNative('simStop');run=null;clearTimeout(timer);simSound(0);buttons()
 }
 function buttons(){
  if(!$('#pi-go'))return;
  $('#pi-go').textContent=run?(run.pause?'▶ 계속':'Ⅱ 일시정지'):'▶ 실행';
  $('#pi-go').disabled=!!run&&!run.ready;
  $('#pi-stop').disabled=!run;$('#pi-code').readOnly=!!run;
  $('#pi-status').textContent=!run?'실행 준비':!run.ready?'준비 중…':run.pause?'일시정지':'실행 중';
 }
 function start(){
  if(run){run.pause=!run.pause;buttons();if(run.pause){clearTimeout(timer);simSound(0)}else tick();return}
  if(!native)return toast('리눅스용 CodeStep에서 실행해 주세요.');
  const code=$('#pi-code').value;if(!code.trim())return toast('실행할 코드를 입력하세요.');
  scope38?.reset();run={id:++simSeq,ms:0};$('#pi-log').textContent='';paint({});buttons();
  sendNative('simStart',{id:run.id,source:source(code),board:cpp()?'cppPi':'pi'})
 }
 function tick(){
  if(!run||run.pause||run.wait)return;run.wait=true;
  run.input38=sample();sendNative('simTick',{id:run.id,args:[0,config().button,0,0,config().motion,10,20,50,0]})
 }
 function reply(id,d){
  if(!run||run.id!==id)return;
  if(d.ready){run.ready=true;buttons();tick();return}
  const log=$('#pi-log');log.textContent=(log.textContent+(d.log||'')+(d.error||'')).slice(-12000);log.scrollTop=log.scrollHeight;
  if(d.outputs){
   const pins=d.outputs;
   scope38?.push(d.ms,{...run.input38,red:Number(!!pins[17]),green:Number(!!pins[27]),pwm:Math.round((pins[18]||0)*100),buzzer:Number(!!pins[23]),servo:pins[12]==null?null:Math.round(pins[12]*90+90)});
   paint(d.outputs);$('#pi-time').textContent=(d.ms/1000).toFixed(2)+' s'}
  if(d.done||d.error){stop();$('#pi-status').textContent=d.error?'실행 중단':'실행 완료';return}
  run.wait=false;
  if(!run.pause)timer=setTimeout(tick,Math.max(15,d.ms-run.ms));run.ms=d.ms
 }
 const parts=[[17,'빨강 LED','#f24959'],[27,'초록 LED','#56cf22'],[18,'PWM LED','#1abfff'],[23,'부저','#f5ac00'],[12,'서보','#6553d5']];
 function paint(p){
  for(const [pin,name,color] of parts){
   const el=$('#pi-part-'+pin),v=p[pin];el.style.setProperty('--light',color);
   el.querySelector('b').textContent=pin===12?(v==null?'분리':Math.round(v*90+90)+'°'):pin===18?Math.round((v||0)*100)+'%':v?'켜짐':'꺼짐';
   el.querySelector('i').style.setProperty('--v',v??0);el.classList.toggle('glow',!!v);
   $('#pi-pin-'+pin).setAttribute('fill',v?color:'#ffdc82')
  }
  simSound(run&&!run.pause&&p[23]?440:0)
 }
 function flip(key){
  const c=config();c[key]=1-c[key];save();inputs()
 }
 function inputs(){
  for(const [key,pin] of [['button',22],['motion',24]]){
   const v=config()[key],e=$('#pi-'+key);e.setAttribute('aria-pressed',String(!!v));e.querySelector('b').textContent=key==='button'?(v?'눌림':'떼짐'):(v?'감지':'대기');
   $('#pi-pin-'+pin).setAttribute('fill',v?'#1fe4ff':'#ffdc82')
  }
 }
 function board(){
  const layout=['3V3','5V',2,'5V',3,'GND',4,14,'GND',15,17,18,27,'GND',22,23,'3V3',24,10,'GND',9,25,11,8,'GND',7,0,1,5,'GND',6,12,13,'GND',19,16,26,20,'GND',21];
  return `<svg class="pi-board" viewBox="0 0 540 244" role="img" aria-label="라즈베리파이 가상 40핀 보드"><rect x="8" y="6" width="524" height="232" rx="19" fill="#21945e"/><rect x="32" y="29" width="478" height="46" rx="6" fill="#193d3c"/>
  ${layout.map((v,i)=>{const x=45+Math.floor(i/2)*23.65,y=i%2?41:63;return `<circle id="pi-pin-${typeof v==='number'?v:'p'+i}" cx="${x}" cy="${y}" r="7" fill="${v==='GND'?'#839ba2':typeof v==='string'?'#ff938a':'#ffdc82'}"><title>물리 ${i+1}번 · ${typeof v==='number'?'BCM ':''}${v}</title></circle><text text-anchor="middle" font-size="11" fill="#fff" x="${x}" y="${i%2?23:89}">${v}</text>`}).join('')}
  <g fill="#a8f3b9" font-size="12"><text x="15" y="67">1</text><text x="511" y="45">40</text></g>
  <g fill="#186f49"><path d="M23 123h99l25 25h133v47h89l17-17h95M25 135h89l25 25h129v48h104" fill="none" stroke="#6fcf94" stroke-width="3"/><rect x="55" y="114" width="104" height="96" rx="10"/></g>
  <rect x="61" y="119" width="92" height="86" rx="8" fill="#29424b"/><rect x="70" y="127" width="74" height="69" rx="5" fill="#b6cad0"/><g transform="translate(84 138) scale(1.16)">${art.pi}</g>
  <text x="186" y="147" font-size="24" fill="white" font-weight="bold">Raspberry Pi</text><text x="186" y="172" font-size="15" fill="#c3f5dd">GPIO · BCM</text>
  ${[0,1,2].map(i=>`<rect x="${375+i*48}" y="128" width="42" height="91" fill="#b5cbd2" rx="4"/><rect x="${379+i*48}" y="191" width="34" height="24" rx="3" fill="#466172"/>`).join('')}</svg>`
 }
 function capture38(){
  const c=config(),example=c.selected;
  return {k:cpp()?'piCpp':'pi',example,label:demos()[example][0],data:{button:c.button,motion:c.motion,source:c.files[example]??initial(example)}}
 }
 function replace38(item){
  const c=config();c.selected=item.example;
  const before=capture38();
  c.files[item.example]=item.data.source;c.button=item.data.button;c.motion=item.data.motion;
  return before
 }
 function sample(){const c=config();return {button:c.button,motion:c.motion}}
 function render(){
  const c=config();root.innerHTML=`<div class="pi-shell"><div class="spread pi-head"><div class="row"><button class="link" onclick="piSwitch('piSim')">‹ 언어 선택</button><button class="link" onclick="nav('learn')">학습</button>${icon('pi',42)}<h1>라즈베리파이 · ${cpp()?'C++':'Python'}</h1></div><div class="row"><button class="link" onclick="Pi.help()">사용 방법</button><button class="btn outline" id="pi-stop" onclick="Pi.stop()">정지</button><button class="btn" id="pi-go" onclick="Pi.start()">▶ 실행</button></div></div>
  <div class="spread pi-tools"><div class="row"><select aria-label="코드 예제" onchange="Pi.pick(+this.value)">${demos().map(([n],i)=>`<option value="${i}" ${c.selected===i?'selected':''}>${n}</option>`).join('')}</select><button class="link" onclick="Pi.reset()">예제 초기화</button></div><div class="row"><span id="pi-status"></span><span id="pi-time">0.00 s</span></div></div>
  ${Circuits38.toolbar()}
  <div class="pi-grid"><section><div class="spread"><h2>가상 보드</h2><small>고정 배선 · BCM 번호</small></div>${board()}
  <div class="pi-outputs">${parts.map(([pin,name])=>`<div id="pi-part-${pin}"><small>GPIO ${pin}</small><i></i>${name}<b></b></div>`).join('')}</div>
  <div class="spread pi-label"><h2>입력</h2><label><input type="checkbox" id="sim-audio" onchange="soundSwitch(this.checked)"> 부저 소리</label></div>
  <div class="pi-inputs"><button id="pi-button" onclick="Pi.flip('button')">버튼 · 22 <b></b></button><button id="pi-motion" onclick="Pi.flip('motion')">움직임 · 24 <b></b></button></div>
  <p>실행 중 버튼이나 움직임을 클릭하면 입력 상태가 바뀌어요.</p></section>
  <section class="pi-right"><div class="spread"><h2>main.${cpp()?'cpp':'py'}</h2><small id="pi-saved">자동 저장</small></div><textarea aria-label="제어 코드" spellcheck="false" class="source" id="pi-code"></textarea><div class="spread"><h2>출력</h2><button class="link" onclick="document.getElementById('pi-log').textContent=''">지우기</button></div><pre id="pi-log"></pre></section></div></div>`;
  const ed=$('#pi-code');ed.value=c.files[c.selected]??initial(c.selected);
  ed.oninput=()=>{c.files[c.selected]=ed.value;save();$('#pi-saved').textContent='저장됨 ✓'};
  ed.onkeydown=e=>{if(e.key==='Tab'&&!ed.readOnly){e.preventDefault();ed.setRangeText('    ',ed.selectionStart,ed.selectionEnd,'end');ed.oninput()}};
  buttons();inputs();paint({});
  mountScope38('pi',{read:sample,set:(k,v)=>{if(['button','motion'].includes(k)&&config()[k]!==v)flip(k)}})
 }
 function help(){if(cpp())return popup('C++ 가상 GPIO 사용 방법','<p>'+piPinText+'</p><p>CodeStep 전용 codestep.h를 사용해요. 실제 Raspberry Pi의 표준 라이브러리가 아니에요.</p><pre>pinMode(17, OUTPUT);\ndigitalWrite(17, HIGH);\ndigitalRead(22); // 누르면 LOW\ndigitalRead(24); // 감지하면 HIGH\npwmWrite(18, 50); // 0~100\nservoWrite(12, 90); // 0~180\ndelay(100);</pre><p>반복문에 delay를 넣어 입력과 출력을 갱신하세요.</p>');popup('가상 GPIO 사용 방법','<p>Python 3와 GPIO Zero의 일부 기능을 모의해요. 실제 장치나 운영체제를 실행하지 않아요.</p><p>'+piPinText+'</p><pre>LED(17), LED(27) · on(), off(), toggle()\nPWMLED(18).value · 0~1\nButton(22).is_pressed\nMotionSensor(24).motion_detected\nBuzzer(23) · on(), off()\nServo(12).value · -1~1</pre><p>반복문 안에 time.sleep(0.1)을 넣어 입력을 갱신하고 출력을 표시하세요. sleep 없이 3초 이상 걸리면 중지돼요. 핀 위에 마우스를 올리면 물리 번호가 보여요.</p>')}
 function pick(i){stop();config().selected=i;save();render()}
 function reset(){popup('예제 초기화','<p>이 예제에 작성한 코드만 초기화해요.</p>'+btn('초기화','Pi.restore()','full')+btn('취소','modal.close()','outline full'))}
 function restore(){modal.close();const c=config();delete c.files[c.selected];pick(c.selected)}
 return {capture38,replace38,render,stop,reply,start,flip,pick,help,reset,restore,source,initial}
})();
