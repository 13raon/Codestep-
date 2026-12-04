// Header order follows Espressif esp-dev-kits J2/J3 (classic), J1/J3 (C3 and S3 v1.1).
// Offline teaching model: isolated experiments, ideal ADC, 8-bit LEDC and two local nodes.
const EspLab49=(()=>{
 const boards=[
  {name:'ESP32-DevKitC V4',chip:'ESP32-WROOM-32',rgb:null,adc:[36,39,34,35,32,33],input:[36,39,34,35],special:[0,2,5,12,15],tx:1,rx:3,output:23,
   left:['3V3','EN',36,39,34,35,32,33,25,26,27,14,12,'GND',13,'D2','D3','CMD','5V'],
   right:['GND',23,22,1,3,21,'GND',19,18,5,17,16,4,0,2,15,'D1','D0','CLK']},
  {name:'ESP32-C3-DevKitM-1',chip:'ESP32-C3-MINI-1',rgb:8,adc:[0,1,2,3,4],input:[],special:[2,8,9],tx:21,rx:20,output:7,
   left:['GND','3V3','3V3',2,3,'GND','RST','GND',0,1,10,'GND','5V','5V','GND'],
   right:['GND',21,20,'GND',9,8,'GND',7,6,5,4,'GND',18,19,'GND']},
  {name:'ESP32-S3-DevKitC-1 v1.1',chip:'S3-WROOM-1 · N16R8',rgb:38,adc:[1,2,3,4,5,6,7,8,9,10],input:[],special:[0,3,45,46],tx:43,rx:44,output:21,
   left:['3V3','3V3','RST',4,5,6,7,15,16,17,18,8,3,46,9,10,11,12,13,14,'5V','GND'],
   right:['GND',43,44,1,2,42,41,40,39,38,37,36,35,0,45,48,47,21,20,19,'GND','GND']}
 ];
 const node=id=>document.getElementById('esp49'+id);
 const btn=(id,title,active=false)=>`<button type="button" id="esp49${id}" aria-pressed="${active}">${title}</button>`;
 const opt=(v,t,sel)=>`<option value="${v}" ${v===sel?'selected':''}>${t}</option>`;
 const tabs=['GPIO · 버튼','ADC · PWM','네오픽셀','가상 무선 통신'];
 const init=i=>({i,tab:0,pin:boards[i].output,led:false,button:false,mode:0,duty:128,adc:50,
  colors:['#2cba83',...Array(7).fill('#172e27')],index:0,color:'#ff8054',radio:0,ready:[false,false,false],channels:[6,6],temp:24,rx:null,count:0,status:''});
 let s=init(0);
 const board=()=>boards[s.i];
 function reason(pin){
  const b=board();
  if(typeof pin!=='number')return ['EN','RST'].includes(pin)?'재설정 전용':pin==='GND'?'접지 기준점':pin.endsWith('V')||pin==='3V3'?'전원 핀':'플래시 메모리 연결';
  if(pin===b.tx||pin===b.rx)return '직렬 통신용으로 보존';
  if(s.i===2&&[35,36,37].includes(pin))return '이 모듈의 메모리 연결';
  if((s.i===1&&[18,19].includes(pin))||(s.i===2&&[19,20].includes(pin)))return 'USB용으로 보존';
  if(b.special.includes(pin))return '부팅 설정에 사용';
  if(b.rgb===pin)return '내장 RGB LED 연결';
  if(s.tab===1&&s.mode===0)return b.adc.includes(pin)?'':'ADC1 입력 핀이 아님';
  if(b.input.includes(pin))return '입력 전용 · 내부 풀업 없음';
  return ''
 }
 const chooseDefault=()=>{s.pin=s.tab===1&&s.mode===0?board().adc[0]:board().output};
 function view(){return '<div id="espLab49"></div>'}
 function mount(){
  const root=document.getElementById('espLab49');if(!root)return;
  root.innerHTML=`<div class="esp49row"><label>실습 보드 <select id="esp49board">${boards.map((b,i)=>opt(i,b.name,s.i)).join('')}</select></label>${btn('reset','초기화')}</div>
  <div class="esp49tabs">${tabs.map((t,i)=>btn('tab'+i,t,s.tab===i)).join('')}</div>
  <div id="esp49body"></div><p class="esp49fine">오프라인 가상 실험 · 보드의 동작을 단순화한 모형이에요. 실제 장치나 네트워크에 연결하지 않으며 아래 코드 조각은 동작을 설명하는 예시예요.</p>`;
  node('board').onchange=e=>{const t=s.tab;s=init(+e.target.value);s.tab=t;chooseDefault();mount()};
  node('reset').onclick=()=>{const t=s.tab;s=init(s.i);s.tab=t;chooseDefault();mount()};
  tabs.forEach((_,i)=>node('tab'+i).onclick=()=>{if(s.tab===i)return;s.tab=i;s.mode=0;chooseDefault();mount()});
  if(s.tab===3)wireless();else bench()
 }
 function pinName(x){
  const b=board();if(x===b.tx)return 'TX '+x;if(x===b.rx)return 'RX '+x;
  if(!s.i&&[36,39].includes(x))return (x===36?'VP ':'VN ')+x;
  return String(x)
 }
 function drawBoard(){
  const b=board(),h=b.left.length*20+46,mid=h-73;
  function row(list,right){
   return list.map((x,j)=>{
    const y=27+j*20,active=x===s.pin,why=reason(x),cx=right?304:116,tx=right?331:89;
    return `<g data-side="${+right}" data-j="${j}"><title>${typeof x==='number'?'GPIO '+x:x} · ${why||'선택 가능'}</title>
     <rect x="${right?292:9}" y="${y-9}" width="119" height="18" rx="6" fill="${active?'#f8c970':'transparent'}"/>
     <circle cx="${cx}" cy="${y}" r="6" stroke="${why?'#979d91':'#e8c283'}" stroke-width="3" fill="${active?'#ffffe5':'#102a28'}"/>
     <text x="${tx}" y="${y+5}" text-anchor="${right?'start':'end'}" font-size="14" fill="${active?'#352711':why?'#737f75':'#174f40'}">${pinName(x)}</text></g>`
   }).join('')
  }
  node('diagram').innerHTML=`<svg viewBox="0 0 420 ${h}" aria-label="${b.name} 핀 배치, GPIO ${s.pin} 선택" role="img">
   <rect x="101" y="8" width="218" height="${h-17}" rx="12" fill="#193936"/>
   <rect x="131" y="10" width="158" height="137" rx="5" fill="#23302e"/>
   <path d="M143 39V18h17v21h17V18h17v21h17V18h17v21h17V18h28v24" stroke="#d5b771" stroke-width="4" fill="none"/>
   <rect x="134" y="50" width="152" height="94" rx="5" fill="#cdd6d1" stroke="#9ba6a1"/>
   <g text-anchor="middle" fill="#2c413c"><text x="210" y="88" font-size="23" font-weight="700">${['ESP32','ESP32-C3','ESP32-S3'][s.i]}</text><text x="210" y="114" font-size="12">${b.chip}</text></g>
   <g stroke="#50736b" stroke-width="2" fill="none">${Array.from({length:5},(_,j)=>`<path d="M${140+12*j} 149v${15+8*j}l12 12v${mid-178-8*j}"/>`).join('')}</g>
   <rect x="224" y="164" width="47" height="45" fill="#101f1c" rx="3"/><circle cx="235" cy="175" r="3" fill="#6f8980"/>
   <circle cx="262" cy="231" r="5" fill="#e58552"/><text x="248" y="236" text-anchor="end" fill="#c2dad1" font-size="11">PWR</text>
   ${[152,268].map((x,i)=>`<rect x="${x-16}" y="${mid}" width="32" height="30" rx="4" fill="#aebcb5"/><circle cx="${x}" cy="${mid+15}" r="10" fill="#1e2320"/><text x="${x}" y="${mid+48}" text-anchor="middle" fill="#d8ede4" font-size="11">${i?'BOOT':'EN'}</text>`).join('')}
   ${(s.i===2?[181,239]:[210]).map(x=>`<rect x="${x-24}" y="${h-43}" width="48" height="38" rx="4" fill="#b9c9c4"/><rect x="${x-17}" y="${h-18}" width="34" height="8" rx="3" fill="#435651"/>`).join('')}
   ${row(b.left,false)}${row(b.right,true)}</svg>`;
  node('diagram').onclick=ev=>{
   const g=ev.target.closest('g[data-j]');if(!g)return;
   const x=(+g.dataset.side?b.right:b.left)[+g.dataset.j],why=reason(x);
   if(why){node('tip').textContent=pinName(x)+' · '+why+' 핀이라 이 실험에서는 사용할 수 없어요.';return}
   s.pin=x;bench()
  }
 }
 function bench(){
  const b=board(),pins=[...b.left,...b.right].filter(x=>!reason(x)).sort((x,y)=>x-y);
  const subtitle=s.tab===1&&!s.mode?'ADC1 입력':s.tab===0&&s.mode?'내부 풀업 입력':'외부 출력';
  node('body').innerHTML=`<div class="esp49grid"><section class="esp49box"><div class="esp49row"><strong>보드 핀맵</strong><small>${s.i?'J1':'J2'}　·　J3</small></div>
  <div id="esp49diagram"></div><p id="esp49tip" role="status">원하는 핀을 눌러 보세요. 회색 표시는 현재 실험에서 제외한 핀이에요.</p></section>
  <section class="esp49box"><div id="esp49modes" class="esp49tabs"></div>
  <label>${subtitle}<select id="esp49pin">${pins.map(x=>opt(x,'GPIO '+x,s.pin)).join('')}</select></label>
  <div id="esp49control"></div><div id="esp49read" aria-live="polite"></div><pre id="esp49code"></pre><p id="esp49help"></p></section></div>`;
  node('pin').onchange=ev=>{s.pin=+ev.target.value;bench()};
  const modes=[['LED 출력','버튼 입력'],['ADC 입력','PWM 출력'],['8픽셀 스트립']][s.tab];
  node('modes').innerHTML=modes.map((t,i)=>btn('mode'+i,t,i===s.mode)).join('');
  modes.forEach((_,i)=>node('mode'+i).onclick=()=>{if(s.mode!==i){s.mode=i;chooseDefault();bench()}});
  drawBoard();
  const control=node('control');
  if(!s.tab){
   const key=s.mode?'button':'led';
   control.innerHTML=btn(key,'');
   node(key).onclick=()=>{s[key]=!s[key];update()}
  }else if(s.tab===1){
   const key=s.mode?'duty':'adc';
   control.innerHTML=`<label>${s.mode?'8비트 듀티 값':'가상 센서 입력 비율'} <output id="esp49value"></output><input type="range" id="esp49${key}" min="0" max="${s.mode?255:100}" value="${s[key]}"></label>`;
   node(key).oninput=ev=>{s[key]=+ev.target.value;update()}
  }else{
   control.innerHTML=`<div id="esp49strip"></div><div class="esp49row"><label>표시 색상 <input type="color" id="esp49color" value="${s.color}"></label>${btn('paint','색상 적용')}${btn('clear','모두 끄기')}</div>`;
   node('color').oninput=ev=>s.color=ev.target.value;
   node('paint').onclick=()=>{s.colors[s.index]=s.color;update()};
   node('clear').onclick=()=>{s.colors.fill('#000000');update()}
  }
  update()
 }
 function update(){
  const p=s.pin;let msg,code,help;
  if(s.tab===0){
   const key=s.mode?'button':'led',high=s.mode?!s.button:s.led;
   node(key).textContent=s.mode?(s.button?'버튼 놓기':'버튼 누르기'):(s.led?'LED 끄기':'LED 켜기');
   node(key).setAttribute('aria-pressed',String(s[key]));
   msg=`<i style="background:${high?'#f7c966':'#78928a'}"></i> GPIO ${p}　${high?'HIGH':'LOW'}<small>${s.mode?(s.button?'버튼 눌림':'버튼 열림'):(s.led?'외부 LED 켜짐':'외부 LED 꺼짐')}</small>`;
   code=s.mode?`pinMode(${p}, INPUT_PULLUP);\nint state = digitalRead(${p});`:`pinMode(${p}, OUTPUT);\ndigitalWrite(${p}, ${high?'HIGH':'LOW'});`;
   help=s.mode?'내부 풀업을 켜면 평소에 HIGH예요. 가상 버튼을 누르면 핀이 접지와 연결되어 LOW로 바뀌어요.':'외부 LED와 전류 제한 저항이 연결된 가상 출력이에요. HIGH일 때 켜지도록 구성했어요.'
  }else if(s.tab===1&&!s.mode){
   const val=Math.round(s.adc*4095/100);node('value').textContent=s.adc+'%';
   msg=val+' / 4095<small>12비트 ADC · 이상적인 환산값</small>';
   code=`analogReadResolution(12);\nint raw = analogRead(${p});`;
   help='입력 비율 × 4095를 반올림해요. 실제 ADC는 보드와 감쇠 설정에 따라 측정 가능한 전압과 오차가 달라져요.'
  }else if(s.tab===1){
   const f=s.duty/255;node('value').textContent=s.duty;
   msg=`<i style="background:rgb(255 200 70 / ${f})"></i> ${(f*100).toFixed(1)}%<small>5 kHz · 8비트 정규화 밝기</small>`;
   code=`ledcAttach(${p}, 5000, 8);\nledcWrite(${p}, ${s.duty});`;help='Arduino-ESP32 3.x 기준이에요. 한 주기에서 HIGH인 시간의 비율을 바꿔요. 이 모형의 표시 밝기는 듀티 값에 비례해요.'
  }else{
   node('strip').innerHTML=s.colors.map((c,j)=>`<button id="esp49px${j}" aria-label="${j}번 픽셀" aria-pressed="${j===s.index}"><i style="background:${c}"></i>${j}</button>`).join('');
   s.colors.forEach((_,i)=>node('px'+i).onclick=()=>{s.index=i;update()});
   const hex=s.colors[s.index],rgb=[1,3,5].map(k=>parseInt(hex.slice(k,k+2),16));
   msg=s.index+'번　'+hex.toUpperCase()+'<small>RGB　'+rgb.join(' · ')+'</small>';
   code=`strip.setPin(${p});\nstrip.setPixelColor(${s.index}, strip.Color(${rgb.join(', ')}));\nstrip.show();`;
   help='가상 외부 스트립에서 번호를 고른 뒤 색상을 적용하세요. 초기화된 Adafruit NeoPixel 객체를 가정해요.'+(board().rgb!==null?' 이 보드의 내장 RGB는 별도로 GPIO '+board().rgb+'에 연결돼요.':'')
  }
  node('read').innerHTML=msg;node('code').textContent=code;node('help').textContent=help
 }
 function wireless(){
  const names=['Wi-Fi · 웹','BLE 알림','ESP-NOW'],actions=['같은 공유기에 연결','연결하고 알림 구독','상대 보드 등록'],send=['상태 요청','알림 보내기','표본 보내기'];
  const t=s.radio;
  node('body').innerHTML=`<section class="esp49box"><div class="esp49tabs">${names.map((n,i)=>btn('proto'+i,n,t===i)).join('')}</div>
  <div class="esp49nodes"><div><small>송신 노드 A · 온도 센서</small><strong id="esp49sample"></strong><label>온도 조절<input type="range" min="0" max="50" id="esp49temp" value="${s.temp}"></label></div>
  <b aria-hidden="true">→</b><div><small>수신 노드 B · 표시 장치</small><strong id="esp49received"></strong><small id="esp49count"></small></div></div>
  ${t===2?`<div class="esp49tabs">${s.channels.map((v,j)=>`<label>노드 ${j?'B':'A'} 채널 <select id="esp49ch${j}">${[1,6,11].map(k=>opt(k,k,v)).join('')}</select></label>`).join('')}</div>`:''}
  <div class="esp49tabs">${btn('pair',s.ready[t]?(t===2?'등록 해제':'연결 해제'):actions[t],s.ready[t])}${btn('send',send[t])}</div>
  <div id="esp49result" role="status"></div><pre id="esp49data"></pre>
  <p>${['B가 A의 가상 웹 서버에 상태를 요청할 때만 측정값을 받아요. 온도를 바꾸고 다시 요청해 보세요.','B가 알림을 구독한 뒤 A가 특성값을 알림으로 보내요. 별도의 웹 요청은 필요하지 않아요.','두 보드가 같은 Wi-Fi 채널을 사용해야 해요. 수신기의 채널만 바꾸고 결과를 비교해 보세요.'][t]}</p></section>`;
  names.forEach((_,i)=>node('proto'+i).onclick=()=>{if(s.radio!==i){s.radio=i;s.rx=null;s.count=0;s.status='';wireless()}});
  node('temp').oninput=ev=>{s.temp=+ev.target.value;render()};
  if(t===2)s.channels.forEach((_,i)=>node('ch'+i).onchange=ev=>{s.channels[i]=+ev.target.value;s.status='채널 설정을 바꿨어요. 새 표본을 보내 보세요.';render()});
  node('pair').onclick=()=>{s.ready[t]=!s.ready[t];s.status=s.ready[t]?'준비됐어요. '+send[t]+'를 눌러 보세요.':'통신을 정지했어요. 마지막 수신값은 유지돼요.';wireless()};
  node('send').onclick=()=>{
   if(!s.ready[t])s.status='먼저 ‘'+actions[t]+'’ 단계를 완료하세요.';
   else if(t===2&&s.channels[0]!==s.channels[1])s.status='채널이 달라 전송되지 않았어요. 두 채널을 맞추세요.';
   else{s.rx=s.temp;s.count++;s.status='노드 B에서 '+s.rx+' °C를 받았어요.'}
   render()
  };
  function render(){
   node('sample').textContent=s.temp+' °C';node('received').textContent=s.rx===null?'—':s.rx+' °C';node('count').textContent='수신 '+s.count+'회';
   node('result').textContent=s.status||'두 가상 노드 사이에서 온도 한 건을 전달해 보세요.';
   node('data').textContent=s.rx===null?'수신 기록이 없어요.':('마지막 수신 기록\n'+['GET /status → 200 OK\n'+JSON.stringify({temperature:s.rx}),'BLE notify · temperature = '+s.rx+' °C','ESP-NOW · #'+s.count+' · '+s.rx+' °C'][t])
  }
  render()
 }
 return {view,mount}
})();
