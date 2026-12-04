const boards=['UNO R3','Nano Classic','Mega 2560'];
const modules=[
 ['푸시 버튼','D2','LOW가 누른 상태예요.'],
 ['가변저항','A0','다이얼 값을 0~1023으로 읽어요.'],
 ['PWM LED','D9','0~255로 밝기를 조절해요.'],
 ['조도 센서','A1','빛이 밝을수록 값이 커져요.'],
 ['PIR 움직임 센서','D3','움직임을 감지하면 HIGH예요.'],
 ['초음파 거리 센서','D7 · D8','HC-SR04의 Trig는 D7, Echo는 D8이에요.'],
 ['서보 모터','D5','0~180°로 회전해요.'],
 ['피에조 부저','D6','tone()으로 주파수를 지정해요.'],
 ['온습도 센서','D4','DHT22의 온도와 습도를 읽어요.']
];
const examples=[
 ['버튼과 LED 밝기',7,`void setup() {
  pinMode(2, INPUT_PULLUP);
  pinMode(LED_BUILTIN, OUTPUT);
  pinMode(9, OUTPUT);
  Serial.begin(9600);
}

void loop() {
  int value = analogRead(A0);
  bool pressed = digitalRead(2) == LOW;
  digitalWrite(LED_BUILTIN, pressed);
  analogWrite(9, map(value, 0, 1023, 0, 255));
  Serial.println(value);
  delay(100);
}`],
 ['내장 LED 깜빡이기',0,`unsigned long last = 0;
bool lit = false;

void setup() {
  pinMode(LED_BUILTIN, OUTPUT);
}

void loop() {
  if (millis() - last >= 500) {
    last = millis();
    lit = !lit;
    digitalWrite(LED_BUILTIN, lit);
  }
}`],
 ['조도 센서 야간등',12,`void setup() {
  pinMode(9, OUTPUT);
  Serial.begin(9600);
}

void loop() {
  int light = analogRead(A1);
  analogWrite(9, map(light, 0, 1023, 255, 0));
  Serial.println(light);
  delay(100);
}`],
 ['움직임 감지등',16,`void setup() {
  pinMode(3, INPUT);
  pinMode(LED_BUILTIN, OUTPUT);
}

void loop() {
  digitalWrite(LED_BUILTIN, digitalRead(3));
}`],
 ['초음파 거리 측정',32,`void setup() {
  pinMode(7, OUTPUT);
  pinMode(8, INPUT);
  Serial.begin(9600);
}

void loop() {
  digitalWrite(7, LOW);
  delayMicroseconds(2);
  digitalWrite(7, HIGH);
  delayMicroseconds(10);
  digitalWrite(7, LOW);
  unsigned long us = pulseIn(8, HIGH);
  Serial.print(us / 58);
  Serial.println(" cm");
  delay(150);
}`],
 ['다이얼로 서보 제어',66,`#include <Servo.h>
Servo arm;

void setup() {
  arm.attach(5);
}

void loop() {
  int angle = map(analogRead(A0), 0, 1023, 0, 180);
  arm.write(angle);
  delay(20);
}`],
 ['버튼으로 부저 울리기',129,`void setup() {
  pinMode(2, INPUT_PULLUP);
  pinMode(6, OUTPUT);
}

void loop() {
  if (digitalRead(2) == LOW) {
    tone(6, 440);
  } else {
    noTone(6);
  }
}`],
 ['온도와 습도 읽기',256,`#include <DHT.h>
DHT sensor(4, DHT22);

void setup() {
  Serial.begin(9600);
  sensor.begin();
}

void loop() {
  Serial.print(sensor.readTemperature());
  Serial.print(" C, ");
  Serial.print(sensor.readHumidity());
  Serial.println(" %");
  delay(2000);
}`],
 ['빈 스케치',0,'void setup() {\n  \n}\n\nvoid loop() {\n  \n}\n']
];
let simRun=null,simSeq=0,simTimer,simAudio,simOsc;
const simConfig=()=>S.simulator??={board:0,example:0,files:{}};
function sketch(){
 const s=simConfig(),ex=examples[s.example];
 return s.files[s.board+'-'+s.example]??={mask:ex[1],source:ex[2],args:[1,512,700,0,80,24,50]}
}
function simControls(){
 const m=sketch(),a=m.args;
 const slider=(id,lo,hi,unit='',text='')=>`<label class="sim-slider">${text}<input type="range" aria-label="${text||['','가변저항','조도','','거리'][id]}" min="${lo}" max="${hi}" value="${a[id]}" oninput="simInput(${id},+this.value);this.nextElementSibling.textContent=this.value+'${unit}'"><b>${a[id]}${unit}</b></label>`;
 const toggle=(i,t,f)=>`<button class="sim-switch" aria-pressed="${i===0?!a[i]:!!a[i]}" onclick="simInput(${i},1-sketch().args[${i}]);this.setAttribute('aria-pressed',String(this.getAttribute('aria-pressed')!=='true'));this.textContent=sketch().args[${i}]?'${t}':'${f}'">${a[i]?t:f}</button>`;
 const widgets=[toggle(0,'버튼 누르기','눌림 · 떼기'),slider(1,0,1023),'<span class="row"><i id="pwm-light"></i><b id="pwm-val">0 / 255</b></span>',slider(2,0,1023),toggle(3,'감지 중','움직임 없음'),slider(4,2,400,' cm'),'<span class="row"><i class="servo-base"><i id="servo-hand"></i></i><b id="servo-val">0°</b></span>','<span class="row"><b id="buzzer-val">0 Hz</b><label><input type="checkbox" id="sim-audio" onchange="soundSwitch(this.checked)"> 소리</label></span>','<div>'+slider(5,-20,60,'°C','온도')+slider(6,0,100,'%','습도')+'</div>'];
 return modules.map(([name,pin],i)=>m.mask&(1<<i)?`<div class="module-row"><div><b>${name}</b><small>${safe(BB.pinName(i))}</small></div>${widgets[i]}</div>`:'').join('')||'<p class="soft">내장 LED만 사용 중이에요. 모듈을 추가해 보세요.</p>'
}
function simInput(i,v){sketch().args[i]=v;BB.indicate();save()}
function simPick(field,v){stopSim();simConfig()[field]=+v;save();renderSimulator()}
let scope38=null;
function disposeScope38(){scope38?.dispose();scope38=null}
function mountScope38(kind,api){
 disposeScope38();scope38=Scope38.mount($('#graph38'),kind,api)
}
const keys38=['button','pot','light','motion','distance','temp','humidity'];
function sample38(a=sketch().args){
 return Object.fromEntries(keys38.map((k,i)=>[k,i===0?1-a[0]:a[i]]))
}
function channels38(){
 const mask=BB.resolve().mask;
 return ['led',...['button','pot','pwm','light','motion','distance','servo','hz','temp','humidity'].filter((k,i)=>mask&(1<<Math.min(i,8)))]
}
function setSensor38(k,v){
 const i=keys38.indexOf(k);if(i<0)return;
 const sound=$('#sim-audio')?.checked;
 simInput(i,i===0?1-v:v);
 $('#bb-inputs').innerHTML=simControls();
 if($('#sim-audio'))$('#sim-audio').checked=!!sound;
 if(simRun?.last38)showDevices38(simRun.last38)
}
function renderSimulator(){
 const s=simConfig(),m=sketch();BB.setup();
 const options=(arr,index)=>arr.map((v,i)=>`<option value="${i}" ${i===index?'selected':''}>${v}</option>`).join('');
 root.innerHTML=`<div class="sim-shell wire-editor">
 <div class="spread wire-header"><div class="row"><button class="link" onclick="nav('simChoose')">‹ 보드 선택</button>${icon('arduino',40)}<h1>회로 시뮬레이터</h1></div>
 <div class="row"><button class="link" onclick="BB.help()">사용 방법</button><button class="btn outline" id="sim-stop" onclick="stopSim()" disabled>정지</button><button class="btn" id="sim-start" onclick="startSim()">▶ 실행</button></div></div>
 <div class="spread bb-options"><div class="row">
 <select aria-label="보드 선택" id="sim-board" onchange="simPick('board',this.value)">${options(boards,s.board)}</select>
 <select id="sim-example" aria-label="스케치 예제" onchange="simPick('example',this.value)">${options(examples.map(x=>x[0]),s.example)}</select>
 <button class="link" onclick="simReset()">예제 초기화</button></div>
 <div class="row sim-clock"><i id="run-light"></i><b id="sim-status">실행 준비</b><span id="sim-time">0 ms</span><span id="led-val">D13 · 꺼짐</span></div></div>
 ${Circuits38.toolbar()}
 <div class="bb-layout">${BB.panel()}
 <div class="bb-sidebar">
 <div class="bb-tabs">${[['parts','부품'],['code','코드'],['inputs','입출력']].map(([id,t])=>`<button data-tab="${id}" onclick="BB.tab('${id}')">${t}</button>`).join('')}</div>
 <div data-pane="parts"><div class="spread tray-title"><b>모듈 9종</b><button class="link" onclick="BB.wireList()">전선 목록 · 삭제</button></div>${BB.paletteHTML()}<p class="tray-note">부품을 끌어 놓거나 클릭해서 추가하세요.</p></div>
 <div data-pane="code" hidden><div class="sim-edit"><div class="spread"><span>sketch.ino</span><small id="sim-save">자동 저장</small></div><textarea id="sim-source" aria-label="스케치 코드" spellcheck="false" autocomplete="off"></textarea></div><button class="link" onclick="wideCode()">코드 크게 보기</button></div>
 <div data-pane="inputs" hidden id="bb-inputs">${simControls()}</div>
 <div class="sim-terminal"><div class="spread"><h3>시리얼 모니터</h3><button class="link" onclick="document.getElementById('sim-out').textContent=''">지우기</button></div><pre id="sim-out"></pre></div>
 </div></div></div>`;
 BB.bind();
 mountScope38('arduino',{available:channels38,read:sample38,set:setSensor38});
 const ed=$('#sim-source');ed.value=m.source;
 ed.oninput=()=>{m.source=ed.value;save();$('#sim-save').textContent='저장됨 ✓'};
 ed.onkeydown=e=>{if(e.key==='Tab'&&!ed.readOnly){e.preventDefault();ed.setRangeText('  ',ed.selectionStart,ed.selectionEnd,'end');ed.oninput()}};
}
function wideCode(){
 popup('sketch.ino','<textarea spellcheck="false" class="source" id="wide-code"></textarea>'+btn('닫기','modal.close()','full'));
 const ed=$('#wide-code'),src=$('#sim-source');ed.value=src.value;ed.readOnly=src.readOnly;ed.oninput=()=>{src.value=ed.value;src.oninput()};ed.onkeydown=e=>{if(e.key==='Tab'&&!ed.readOnly){e.preventDefault();ed.setRangeText('  ',ed.selectionStart,ed.selectionEnd,'end');ed.oninput()}}
}
function simReset(){popup('현재 예제를 초기화할까요?','<p>이 보드의 현재 스케치와 모듈 설정만 처음 상태로 돌아가요.</p>'+btn('초기화','resetSketch()','full')+btn('취소','modal.close()','outline full'))}
function resetSketch(){stopSim();const s=simConfig();delete s.files[s.board+'-'+s.example];save();modal.close();renderSimulator()}
function soundSwitch(enable){
 if(enable){try{simAudio??=new AudioContext();simAudio.resume()}catch{}}
 else simSound(0)
}
function simSound(hz){
 if(!$('#sim-audio')?.checked||!simAudio||hz<=0){if(simOsc){simOsc.stop();simOsc=null}return}
 if(!simOsc){simOsc=simAudio.createOscillator();const gain=simAudio.createGain();gain.gain.value=.028;simOsc.connect(gain).connect(simAudio.destination);simOsc.start()}
 simOsc.frequency.value=hz
}
function simButtons(){
 const run=$('#sim-start');if(!run)return;
 run.textContent=!simRun?'▶ 실행':!simRun.ready?'컴파일 중…':simRun.paused?'▶ 계속':'Ⅱ 일시정지';
 run.disabled=!!simRun&&!simRun.ready;$('#sim-stop').disabled=!simRun;
 $('#sim-source').readOnly=!!simRun;
 $('#sim-status').textContent=!simRun?'실행 준비':!simRun.ready?'스케치 준비 중':simRun.paused?'일시정지':'실행 중';
 $('#run-light').classList.toggle('live',!!simRun?.ready&&!simRun.paused)
}
function stopSim(){
 clearTimeout(simTimer);simSound(0);
 if(simRun&&native)sendNative('simStop');
 simRun=null;simButtons()
}
function startSim(){
 if(simRun){simRun.paused=!simRun.paused;clearTimeout(simTimer);simButtons();if(simRun.paused)simSound(0);else simTick();return}
 const net=BB.resolve();
 if(net.errors.length)return BB.check();
 BB.cancel();BB.tab('inputs');
 if(net.issues.length)toast('배선이 완성된 모듈만 동작해요.');
 if(!native)return toast('리눅스용 CodeStep에서 실행해 주세요.');
 const code=sketch().source.replace(/^\s*#\s*include\s*[<"](Arduino|Servo|DHT)\.h[>"].*$/gm,'');
 scope38?.reset();
 simRun={id:++simSeq,ready:false,paused:false,waiting:false,ms:0};simButtons();$('#sim-out').textContent='';
 sendNative('simStart',{id:simRun.id,source:'#define CODESTEP_BOARD '+simConfig().board+'\n#define CODESTEP_WIRING '+net.pins.join(',')+'\n'+SIM_PREFIX+'\n'+code+'\n'+SIM_SUFFIX})
}
function simTick(dt=50){
 if(!simRun?.ready||simRun.paused||simRun.waiting)return;
 simRun.input38=sample38();simRun.waiting=true;sendNative('simTick',{id:simRun.id,args:[dt,...sketch().args,BB.resolve().mask]})
}
window.simReply=([id,data])=>{
 if(page==='piSim')return Pi.reply(id,data);
 if(!simRun||simRun.id!==id||page!=='sim')return;
 const out=$('#sim-out');
 if(data.error){stopSim();BB.tab('code');$('#sim-status').textContent='실행 중단';out.textContent=data.error;out.scrollIntoView({block:'nearest'});return}
 if(data.ready){simRun.ready=true;simButtons();simTick(0);return}
 simRun.waiting=false;BB.feedback(data);
 const values={...simRun.input38,led:Number(!!data.led),pwm:data.pwm,servo:data.servo,hz:data.hz};
 const available=channels38();for(const key in values)if(!available.includes(key))values[key]=null;
 scope38?.push(data.ms,values);simRun.last38=data;
 $('#sim-time').textContent=data.ms.toLocaleString()+' ms';
 $('#led-val').textContent='D13 · '+(data.led?'켜짐':'꺼짐');$('#sim-led')?.setAttribute('fill',data.led?'#ffdd23':'#527273');
 showDevices38(data);
 if(data.serial){out.textContent=(out.textContent+data.serial).slice(-7000);out.scrollTop=out.scrollHeight}
 if(!simRun.paused)simTimer=setTimeout(()=>simTick(),Math.max(50,Math.min(2000,data.ms-simRun.ms)));
 simRun.ms=data.ms
};

function showDevices38(data){
 if($('#pwm-val')){$('#pwm-val').textContent=data.pwm+' / 255';$('#pwm-light').style.opacity=.12+.88*data.pwm/255}
 if($('#servo-val')){$('#servo-val').textContent=data.servo+'°';$('#servo-hand').style.transform='rotate('+(data.servo-90)+'deg)'}
 if($('#buzzer-val')){$('#buzzer-val').textContent=data.hz+' Hz';simSound(simRun.paused?0:data.hz)}
}
