art.arduino='<g fill="none" stroke="#009ca4" stroke-width="4.3" stroke-linecap="round"><path d="M20 20C12 4 3 11 3 20s10 16 17 0S37 11 37 20s-9 16-17 0Z"/><path d="M8 20h5m14 0h5m-2.5-2.5v5" stroke-width="2.4"/></g>';
const BOARD_TASKS=(()=>{
 const prefix=`#include <iostream>
#include <vector>
#include <cstdint>
#include <stdexcept>
constexpr int HIGH=1, LOW=0, OUTPUT=1, INPUT=0, INPUT_PULLUP=2;
constexpr int LED_BUILTIN=13, A0=14;
using byte = unsigned char;
namespace board {
 int modes[20]={}, outs[20]={}, button=1, sensor=0;
 uint32_t ms=0;
 void check(int p){ if(p<0||p>=20) throw std::runtime_error("Pin must be 0..19"); }
}
void pinMode(int p,int mode){board::check(p);board::modes[p]=mode;}
void digitalWrite(int p,int v){board::check(p);board::outs[p]=v?1:0;}
int digitalRead(int p){board::check(p);return p==2?board::button:board::outs[p];}
int analogRead(int p){return (p==A0||p==0)?board::sensor:0;}
void analogWrite(int p,int v){board::check(p);board::modes[p]=OUTPUT;board::outs[p]=v;}
uint32_t millis(){return board::ms;}
void delay(unsigned long dt){board::ms+=dt;}
long map(long x,long a,long b,long c,long d){if(a==b)throw std::runtime_error("empty range");return (x-a)*(d-c)/(b-a)+c;}
struct Monitor {
 void begin(long){}
 template<class T> void print(T x){std::cout<<x;}
 template<class T> void println(T x){std::cout<<x<<'\\n';}
 void println(){std::cout<<'\\n';}
} Serial;
`;
 const build=(level,title,description,input,output,starter,cases,driver,kind='led')=>({
  level,title,description,input,output,starter,prefix,
  suffix:'int main(){\n setup();\n int x;\n while(std::cin >> x){\n  '+driver+'\n }\n}\n',
  tests:cases.map(([a,b])=>({input:String(a),output:String(b)})),kind
 });
 const led='if(board::modes[13]!=OUTPUT){std::cerr<<"LED_BUILTIN 핀을 OUTPUT으로 설정하세요.";return 1;} std::cout<<board::outs[13]<<" ";';
 const setup='void setup() {\n  pinMode(LED_BUILTIN, OUTPUT);\n}\n\n';
 return [
 build('입문','내장 LED 켜기','setup()에서 LED_BUILTIN을 출력으로 설정하고 불을 켜세요. loop()를 반복해도 켜져 있어야 해요.','숫자 하나마다 loop()를 한 번 호출해요. 숫자 자체는 쓰지 않아요.','각 호출 뒤 내장 LED가 켜져 있으면 1, 꺼져 있으면 0으로 기록돼요.',
 'void setup() {\n  // 출력 핀을 설정하고 LED를 켜세요.\n}\n\nvoid loop() {\n}\n',
 [['0 0 0','1 1 1'],['0','1'],['0 0 0 0 0','1 1 1 1 1']],'loop(); '+led),
 build('입문','버튼으로 LED 제어하기','2번 핀을 INPUT_PULLUP으로 설정하세요. 버튼을 누르면 LOW가 입력돼요. 누른 동안에만 내장 LED를 켜세요.','2번 핀 입력이 순서대로 들어와요. 0은 누름, 1은 뗌이에요.','각 입력에 따른 내장 LED 상태를 기록해요.',
 setup.replace('OUTPUT);','OUTPUT);\n  // 2번 핀 모드를 설정하세요.')+'void loop() {\n  int button = digitalRead(2);\n  // 버튼 입력을 LED에 반영하세요.\n}',
 [['1 0 0 1','0 1 1 0'],['0 1 0','1 0 1'],['1 1 1','0 0 0'],['0','1']],'board::button=x; loop(); if(board::modes[2]!=INPUT_PULLUP){std::cerr<<"2번 핀을 INPUT_PULLUP으로 설정하세요.";return 1;} '+led),
 build('초급','빛 센서로 야간등 만들기','A0의 센서 값이 400보다 작으면 내장 LED를 켜고, 400 이상이면 끄세요.','A0에서 읽을 0~1023 범위의 센서 값이에요.','각 값에 따른 내장 LED 상태가 차례대로 표시돼요.',
 setup+'void loop() {\n  int light = analogRead(A0);\n  // 400을 기준으로 LED를 제어하세요.\n}',
 [['800 399 400 0','0 1 0 1'],['1023 0 1023','0 1 0'],['401 400 399','0 0 1'],['39 170','1 1']],'board::sensor=x; loop(); '+led),
 build('초급','다이얼로 밝기 조절하기','A0의 값을 map()으로 0~255에 맞춰 9번 핀에 analogWrite()로 출력하세요. 소수점 아래는 버려요.','다이얼의 아날로그 값은 0~1023이에요.','각 입력에서 9번 핀에 쓴 PWM 값을 기록해요.',
 'void setup() {\n  pinMode(9, OUTPUT);\n}\n\nvoid loop() {\n  int raw = analogRead(A0);\n  // map()과 analogWrite()를 사용하세요.\n}',
 [['0 512 1023','0 127 255'],['4 5 8 9','0 1 1 2'],['256 768 950','63 191 236'],['1 1022','0 254']],'board::sensor=x; loop(); std::cout<<board::outs[9]<<" ";','pwm'),
 build('중급','시리얼로 센서 값 전송하기','setup()에서 Serial.begin(9600)을 호출하고, loop()마다 A0의 센서 값을 두 배로 계산해 Serial.println()으로 출력하세요.','각 숫자가 한 번의 loop()에서 읽을 센서 값이에요.','계산한 정수만 한 줄에 하나씩 출력하세요.',
 'void setup() {\n  Serial.begin(9600);\n}\n\nvoid loop() {\n  int sample = analogRead(A0);\n  // 두 배로 계산한 값을 전송하세요.\n}',
 [['5 23 100','10\n46\n200'],['0 1023','0\n2046'],['511 512','1022\n1024'],['1 2 3','2\n4\n6']],'board::sensor=x; loop();','serial'),
 build('심화','멈추지 않는 깜빡이','처음에는 LED가 꺼져 있어요. millis()를 읽고 마지막 전환 시점부터 500ms 이상 지났다면 한 번만 상태를 반전하고 현재 시각을 저장하세요. delay()는 쓰지 마세요.','각 loop() 시작 시각이 밀리초 단위로 주어져요. 기준 시각은 0이에요.','각 시각의 LED 상태를 기록해요. 시간 간격이 길어도 호출당 최대 한 번만 반전해요.',
 'unsigned long last = 0;\nbool on = false;\n\n'+setup+'void loop() {\n  unsigned long now = millis();\n  // 경과 시간을 비교하고 상태를 바꾸세요.\n  digitalWrite(LED_BUILTIN, on);\n}',
 [['0 499 500 999 1000','0 0 1 1 0'],['540 1000 1040 1542','1 1 0 1'],['2000 2010 3000','1 1 0'],['10 20 30','0 0 0']],'board::ms=x; loop(); if(board::ms!=(uint32_t)x){std::cerr<<"delay() 없이 구현하세요.";return 1;} '+led)
 ];
})();
// Keep these after the six original IDs so drafts and completions remain valid.
(()=>{
 const base=BOARD_TASKS[0].prefix.replace('A0=14;', 'A0=14, A1=15;')
  .replace('sensor=0;', 'sensor=0, light=0, motion=0, angle=90, hz=0, echo=0, temp=0, humidity=0;')
  .replace(':board::outs[p];',':p==3?board::motion:board::outs[p];')
  .replace('?board::sensor:0;', '?board::sensor:(p==A1||p==1)?board::light:0;');
 // Only the subset of the API used by the practice boards is emulated.
 const mock=base+`
#include <algorithm>
template<class T,class L,class H> auto constrain(T x,L lo,H hi){
 using R=std::common_type_t<T,L,H>;return std::clamp(R(x),R(lo),R(hi));
}
void tone(int p,int hz){board::check(p);if(p==6)board::hz=hz;}
void noTone(int p){board::check(p);if(p==6)board::hz=0;}
void delayMicroseconds(unsigned long){}
unsigned long pulseIn(int p,int state,unsigned long timeout=1000000UL){
 return p==8 && state==HIGH && board::echo<=timeout?board::echo:0;
}
struct Servo {
 int pin=-1;
 int attach(int p){board::check(p);pin=p;return 0;}
 void write(int angle){if(pin==5)board::angle=std::clamp(angle,0,180);}
 int read()const{return board::angle;}
};
constexpr int DHT22=22;
struct DHT {
 bool ready=false, valid;
 DHT(int pin,int type):valid(pin==4&&type==DHT22){}
 void begin(){ready=valid;}
 float readTemperature(){return ready?board::temp:0;}
 float readHumidity(){return ready?board::humidity:0;}
};
`;
 const controls={
  button:['D2 입력이 차례로 들어와요. 0은 누름, 1은 뗌이에요.','board::button=x;'],
  dial:['A0의 측정값이 차례로 들어와요. 범위는 0~1023이에요.','board::sensor=x;'],
  pir:['D3의 PIR 센서 값이에요. 1은 감지, 0은 움직임 없음이에요.','board::motion=x;'],
  echo:['D8에서 측정할 HIGH 펄스 길이(μs)예요. 0은 응답 없음이에요.','board::echo=x;'],
  temp:['한 줄에 DHT22의 온도(°C)와 상대 습도(%)가 들어와요. 측정 간격은 2초예요.','board::temp=x;board::humidity=y;board::ms+=2000;'],
  light:['한 줄에 A1의 밝기(0~1023)와 D3의 움직임(1 또는 0)이 주어져요.','board::light=x;board::motion=y;'],
  pair:['한 줄에 A0의 다이얼(0~1023)과 D2의 버튼(0은 누름, 1은 뗌)이 주어져요.','board::sensor=x;board::button=y;'],
  clock:['한 줄에 시작 후 지난 밀리초와 D2의 버튼(0은 누름, 1은 뗌)이 주어져요.','board::ms=x;board::button=y;'],
  time:['각 loop()를 시작할 때의 millis() 값이에요.','board::ms=x;']
 };
 const reads={led:'outs[13]',pwm:'outs[9]',servo:'angle',tone:'hz'};
 const results={
  led:'각 입력 뒤 내장 LED 상태를 1(켜짐) 또는 0(꺼짐)으로 기록해요.',
  pwm:'각 입력 뒤 D9에 출력한 PWM 값을 기록해요.',
  servo:'각 입력 뒤 D5에 연결한 서보의 목표 각도를 도 단위로 기록해요.',
  tone:'각 입력 뒤 D6에 설정한 주파수(Hz)를 기록해요. 무음은 0이에요.',
  serial:'입력마다 결과 하나를 Serial.println()으로 출력하세요.'
 };
 const led='pinMode(LED_BUILTIN, OUTPUT);',btn='pinMode(2, INPUT_PULLUP);',ser='Serial.begin(9600);',pwm='pinMode(9, OUTPUT);',pir='pinMode(3, INPUT);';
 const push='bool pressed = digitalRead(2) == LOW;',dial='int raw = analogRead(A0);',motion='bool moving = digitalRead(3) == HIGH;';
 const servo='Servo arm;',dht='DHT sensor(4, DHT22);';
 const pulse='digitalWrite(7, LOW);\n  delayMicroseconds(2);\n  digitalWrite(7, HIGH);\n  delayMicroseconds(10);\n  digitalWrite(7, LOW);\n  unsigned long us = pulseIn(8, HIGH, 30000);';
 const ping='pinMode(7, OUTPUT);\n  pinMode(8, INPUT);';
 const both='int t = sensor.readTemperature();\n  int h = sensor.readHumidity();';
 const withPins=(...a)=>a.join('\n  ');
 const buttons=[[1,0,0,1,0,1,0],[0,0,0,1],[1,1,1],[0,1,0,1,0,1,0,1,0]];
 const values=[[0,255,512,768,1023],[1023,1022,1,0],[199,200,201,799,800,801],[340,341,342,681,682,683],[299,300,301,699,700,701]];
 const samples=[[100,200,300,900,0],[5,7,3,11,6,10],[1023,1023,1023,0,1],[0],[901,111,222,432,222,999]];
 const echoes=[[580,1160,2320,0],[0,0,58,579,580],[1159,1160,1161,1218,23200],[58,0,59,174,406]];
 const weather=[[[24,45],[30,60],[27,80],[31,84]],[[29,69],[30,69],[29,70],[30,70]],[[-9,30],[0,0],[42,100]],[[31,50],[29,60],[27,65],[26,62],[27,99]]];
 const paired=[[[0,1],[512,0],[1023,1],[256,0]],[[1023,0],[0,1],[100,1],[0,0]],[[345,1],[900,1]],[[500,0],[800,0],[100,1],[1000,0]]];
 const add=(level,title,description,source,kind,globals,init,body,sets,expected)=>{
  const [input,inject]=controls[source],pair=Array.isArray(sets[0][0]);
  const sample=kind==='serial'?'':'std::cout << board::'+reads[kind]+' << " ";';
  const check=kind==='led'?'if(board::modes[13]!=OUTPUT)throw std::runtime_error("내장 LED에 OUTPUT 모드를 지정하세요.");':'';
  const time=source==='time'||source==='clock'?'if(board::ms!=uint32_t(x))throw std::runtime_error("delay() 없이 millis()로 시간을 비교하세요.");':'';
  const tests=sets.map(xs=>({input:pair?xs.map(x=>x.join(' ')).join('\n'):xs.join(' '),output:expected(xs).join(kind==='serial'?'\n':' ')}));
  const starter=(globals?globals+'\n\n':'')+'void setup() {\n  '+init+'\n}\n\nvoid loop() {\n  '+body+'\n  // 여기에 코드를 작성하세요.\n}\n';
  const suffix='int main(){setup(); int x,y; while(std::cin >> x'+(pair?' >> y':'')+'){'+inject+'loop();'+check+time+sample+'}}';
  BOARD_TASKS.push({level,title,description,input,output:results[kind],starter,prefix:mock,suffix,kind,tests});
 };
 const state=(start,f)=>xs=>{let value=start;return xs.map((x,i)=>value=f(value,x,i,xs))};
 const rising=(x,i,xs)=>!x&&(i===0||xs[i-1]===1);
 add('초급 · 입력','PIR 센서로 복도등 켜기','D3에서 움직임을 감지하는 동안만 내장 LED를 켜세요. 센서가 HIGH를 유지하면 LED도 계속 켜져야 해요.','pir','led','',withPins(pir,led),motion,[[0,1,1,0],[1,0,1],[0,0],[1,1,1]],xs=>xs);
 add('초급 · 입력','버튼으로 조명 토글하기','처음에 불은 꺼져 있고 버튼은 떼어져 있어요. D2가 HIGH에서 LOW로 바뀔 때마다 불을 반전하세요. 계속 누르고 있으면 상태를 유지해요.','button','led','bool wasPressed = false;\nbool lit = false;',withPins(btn,led),push,buttons,state(0,(v,x,i,xs)=>v^Number(rising(x,i,xs))));
 add('중급 · 입력','버튼을 누른 횟수 세기','D2 버튼을 새로 누를 때마다 카운터를 1 늘리세요. 처음에는 0회이고 버튼은 떼어져 있어요. 매번 지금까지의 누적 횟수를 출력하세요.','button','serial','bool wasPressed = false;\nint count = 0;',withPins(btn,ser),push,buttons,state(0,(v,x,i,xs)=>v+Number(rising(x,i,xs))));
 add('중급 · 입력','두 번 연속 감지 확인하기','PIR 센서가 두 번 이상 연속으로 움직임을 감지할 때만 LED를 켜세요. 한 번이라도 감지가 끊기면 즉시 끄세요.','pir','led','bool previous = false;',withPins(pir,led),motion,[[1,1,1,0,1,1],[0,1,0,1,0],[1,0,0,1,1,1],[0,0]],xs=>xs.map((x,i)=>Number(x&&i>0&&xs[i-1])));
 add('초급 · 측정','배터리 표시를 백분율로','A0에 연결한 다이얼로 배터리 잔량을 흉내 내요. 0을 0%, 1023을 100%로 선형 변환하고 소수점 아래를 버리세요. % 기호는 생략해요.','dial','serial','',ser,dial,values,xs=>xs.map(x=>Math.floor(x*100/1023)));
 add('초급 · 측정','조이스틱의 세 구역','조이스틱의 가로축이 341 미만이면 LEFT, 341~681이면 CENTER, 682 이상이면 RIGHT를 출력하세요.','dial','serial','',ser,dial,values,xs=>xs.map(x=>x<341?'LEFT':x<682?'CENTER':'RIGHT'));
 add('중급 · 측정','센서의 유효 구간 보정','측정값을 200~800 범위로 제한한 뒤, 그 구간을 0~255로 선형 변환해 D9에 출력하세요. 소수점 아래는 버려요. constrain()과 map()을 쓸 수 있어요.','dial','pwm','',pwm,dial,values,xs=>xs.map(x=>Math.max(0,Math.min(255,Math.floor((x-200)*255/600)))));
 add('중급 · 측정','깜빡임을 줄이는 야간등','A0의 밝기가 300 미만이면 켜고 700 이상이면 끄세요. 300~699에서는 이전 상태를 유지해요. 처음에는 꺼져 있어요.','dial','led','bool lit = false;',led,dial,[...values,[500,299,300,699,700,699,300,299]],state(0,(v,x)=>x<300?1:x>=700?0:v));
 add('초급 · 출력','세 단계 다이얼 조명','입력이 300 미만이면 밝기 0, 300~699이면 128, 700 이상이면 255를 D9에 출력하세요.','dial','pwm','',pwm,dial,values,xs=>xs.map(x=>x<300?0:x<700?128:255));
 add('중급 · 출력','서보로 다이얼 따라가기','A0의 0~1023을 0~180도로 선형 변환하세요. 소수점 아래를 버리고 arm.write()로 각도를 지정하세요. Servo 클래스는 준비돼 있어요.','dial','servo',servo,'arm.attach(5);',dial,values,xs=>xs.map(x=>Math.floor(x*180/1023)));
 add('중급 · 출력','서보의 이동 속도 제한하기','서보는 90도에서 시작해요. 다이얼이 512 미만이면 30도, 그 이상이면 150도가 목표예요. 매번 목표를 향해 최대 15도씩 이동하고 도착하면 멈추세요.','dial','servo',servo+'\nint angle = 90;','arm.attach(5);',dial,[[0,0,0,0,0,1023],[512,512,512,512,512],[511,512,511,512],[1023,1,1,0,0,1,0]],state(90,(v,x)=>x<512?Math.max(30,v-15):Math.min(150,v+15)));
 add('초급 · 출력','버튼으로 피에조 부저 울리기','버튼이 눌리면 tone(6, 440)으로 라 음을 내고, 떼면 noTone(6)으로 멈추세요.','button','tone','',btn,push,buttons,xs=>xs.map(x=>x?0:440));
 add('중급 · 출력','다이얼 미니 피아노','D6 부저를 제어하세요. 200 미만이면 무음, 200~499이면 262Hz, 500~799이면 330Hz, 800 이상이면 392Hz예요. tone()과 noTone()을 사용하세요.','dial','tone','','pinMode(6, OUTPUT);',dial,[...values,[499,500,501,799,800,0]],xs=>xs.map(x=>x<200?0:x<500?262:x<800?330:392));
 add('중급 · 모듈','초음파로 거리 계산하기','HC-SR04의 신호를 읽는 부분은 준비돼 있어요. 펄스 길이를 58로 나눈 정수 몫을 cm 단위로 출력하세요. 응답이 없으면 -1을 출력해요.','echo','serial','',withPins(ping,ser),pulse,echoes,xs=>xs.map(x=>x?Math.floor(x/58):-1));
 add('중급 · 모듈','거리로 부저 음높이 바꾸기','HC-SR04의 펄스 길이 58μs를 1cm로 봐요. 10cm 미만은 880Hz, 10cm 이상 20cm 미만은 440Hz로 D6 부저를 울리세요. 20cm 이상이거나 응답이 없으면 무음이에요.','echo','tone','',ping,pulse,echoes,xs=>xs.map(x=>!x||x>=1160?0:x<580?880:440));
 add('중급 · 모듈','온실의 온습도 표시등','DHT22의 온도가 30°C 이상이거나 습도가 70% 이상이면 내장 LED를 켜세요. 두 조건이 모두 해제되면 꺼요. DHT 클래스가 준비돼 있어요.','temp','led',dht,withPins('sensor.begin();',led),both,weather,xs=>xs.map(([t,h])=>Number(t>=30||h>=70)));
 add('중급 · 모듈','자동 환기창 서보','DHT22의 온도에 따라 서보로 창을 여세요. 30°C 이상이면 120도, 26°C 이하이면 0도예요. 그 사이에서는 이전 각도를 유지해요. 처음에는 0도예요.','temp','servo',dht+'\n'+servo+'\nint angle = 0;',withPins('sensor.begin();','arm.attach(5);','arm.write(0);'),both,weather,state(0,(v,[t])=>t>=30?120:t<=26?0:v));
 add('중급 · 조합','어두울 때만 켜지는 감지등','A1에서 읽은 밝기가 400 미만이고 D3에서 움직임을 감지할 때만 내장 LED를 켜세요.','light','led','',withPins(pir,led),withPins('int light = analogRead(A1);',motion),[[[0,1],[399,1],[400,1],[390,0]],[[1023,1],[1,0],[1,1]],[[0,0],[400,0]],[[200,1],[200,0],[200,1]]],xs=>xs.map(([x,m])=>Number(x<400&&m===1)));
 add('중급 · 조합','버튼을 누를 때만 밝기 적용','버튼을 누른 동안 A0의 값을 0~255로 선형 변환해 D9에 출력하세요. 소수점 아래는 버려요. 버튼을 떼면 마지막 밝기를 유지해요. 처음에는 0이에요.','pair','pwm','int brightness = 0;',withPins(btn,pwm),withPins(dial,push),paired,state(0,(v,[x,b])=>b?v:Math.floor(x*255/1023)));
 add('심화 · 필터','지금까지의 측정 범위','각 입력을 받은 뒤 지금까지 수집한 값의 최댓값에서 최솟값을 뺀 차이를 출력하세요. 첫 번째 결과는 0이에요.','dial','serial','int low = 1023;\nint high = 0;',ser,dial,samples,xs=>xs.map((x,i)=>Math.max(...xs.slice(0,i+1))-Math.min(...xs.slice(0,i+1))));
 add('심화 · 필터','최근 세 값의 이동 평균','현재 값을 포함한 최근 세 값의 정수 평균을 출력하세요. 세 개가 모이기 전에는 지금까지 받은 값만 사용해요. 소수점 아래는 버려요.','dial','serial','int buffer[3] = {};\nint pos = 0, count = 0, sum = 0;',ser,dial,samples,xs=>xs.map((x,i)=>{const a=xs.slice(Math.max(0,i-2),i+1);return Math.floor(a.reduce((s,n)=>s+n,0)/a.length)}));
 add('심화 · 시간','3단계 신호등 시간표','시작 시각 0부터 6초마다 같은 주기를 반복해요. 처음 3초는 RED, 다음 2초는 GREEN, 마지막 1초는 YELLOW를 출력하세요. delay() 없이 현재 시각으로 판단하세요.','time','serial','',ser,'unsigned long now = millis();',[[0,2999,3000,4999,5000,5999,6000],[9000,11000,12000],[123,2222,10000],[35999,36000,39000]],xs=>xs.map(x=>x%6000<3000?'RED':x%6000<5000?'GREEN':'YELLOW'));
 add('심화 · 시간','길게 누른 버튼 감지','버튼을 처음 누른 시각부터 800ms 이상 계속 누르면 LED를 켜세요. 떼면 즉시 끄고 다음 누름부터 시간을 다시 재요. delay() 없이 작성하세요.','clock','led','unsigned long start = 0;\nbool wasPressed = false;',withPins(btn,led),withPins('unsigned long now = millis();',push),[[[0,1],[100,0],[899,0],[900,0],[950,1]],[[0,0],[800,0],[850,0],[900,1]],[[0,0],[780,1],[790,0],[800,0]],[[4000,0],[4600,0],[4900,0],[4901,1],[4902,0]]],xs=>{let start=null;return xs.map(([t,b])=>{if(b)start=null;else start??=t;return Number(start!==null&&t-start>=800)})});
 add('심화 · 시간','버튼 접점 튐 걸러내기','버튼의 관측 상태가 바뀔 때마다 그 시각을 저장하세요. 같은 관측 상태가 30ms 이상 유지된 것이 확인된 호출에서만 LED를 갱신해요. 누르면 켜고 떼면 꺼요. 처음에는 버튼을 뗀 상태이고 LED는 꺼져 있어요. delay()를 쓰지 마세요.','clock','led','bool last = false, stable = false;\nunsigned long changed = 0;',withPins(btn,led),withPins('unsigned long now = millis();',push),[[[0,1],[5,0],[10,1],[12,0],[41,0],[42,0],[50,1],[80,1]],[[0,0],[29,0],[30,0],[31,1],[40,0],[70,0]],[[100,0],[105,1],[112,0],[130,1],[300,1]],[[300,0],[500,0],[700,1],[710,1],[730,1]]],xs=>{let last=1,since=0,stable=1;return xs.map(([t,b])=>{if(last!==b){last=b;since=t}if(t-since>=30)stable=b;return 1-stable})});
})();

function boardHelp(p){
 return '<section class="board-sim"><div class="spread"><b>UNO R3 · 모의 출력</b>'+icon('arduino',37)+'</div><div id="board-result" aria-live="polite">실행하면 첫 예제의 출력이 여기에 표시돼요.</div></section><details class="harness"><summary>모의 실행 방식</summary><p>PC에서 C++20으로 컴파일하고 setup()을 한 번, 입력 묶음마다 loop()를 한 번 호출해요. 이 문제에 쓰이는 핀, 시각, 모듈과 시리얼 함수만 간단히 모의해요. 필요한 클래스는 미리 제공하므로 라이브러리 헤더를 추가하지 마세요. 실제 회로의 전기적 특성이나 보드의 정수 크기는 재현하지 않아요.</p></details>'
}
function showBoard(p,output){
 const box=$('#board-result');if(!box)return;
 if(p.kind==='tone'||p.kind==='servo'){const unit=p.kind==='tone'?' Hz':'°';box.innerHTML='<pre>'+safe(output.trim().split(/\s+/).filter(Boolean).slice(0,10).map(v=>v+unit).join(' → ')||'(출력 없음)')+'</pre>';return}
 if(p.kind==='serial'){box.innerHTML='<pre>'+safe(output.slice(0,200)||'(출력 없음)')+'</pre>';return}
 const vals=output.trim().split(/\s+/).slice(0,10);
 box.innerHTML='<div class="board-values">'+vals.map(v=>'<span><i style="opacity:'+(.12+.88*Math.max(0,Math.min(1,Number(v)/(p.kind==='pwm'?255:1))))+'"></i>'+safe(v)+'</span>').join('')+'</div>'
}
function boardGuide(){
 return `<div class="board-tutor">
 <div class="spread"><b>센서로 LED 켜기</b><span class="board-state" id="light-state">켜짐</span></div>
 <svg viewBox="0 0 340 155" role="img" aria-label="아두이노의 A0 입력과 내장 LED를 나타낸 그림" style="width:100%">
 <rect x="35" y="9" width="269" height="135" rx="13" fill="#008b95"/>
 <rect x="20" y="25" width="61" height="41" rx="4" fill="#b7ccd3"/><path d="M21 31h54v29H21" stroke="#e1eef2" stroke-width="5" fill="none"/>
 <rect x="28" y="102" width="45" height="26" rx="4" fill="#244552"/>
 <g fill="#183c4b"><rect x="105" y="16" width="117" height="12" rx="2"/><rect x="230" y="16" width="62" height="12" rx="2"/><rect x="137" y="125" width="67" height="12" rx="2"/><rect x="221" y="125" width="71" height="12" rx="2"/></g>
 <g stroke="#86a8b4" stroke-width="4" stroke-dasharray="3 7"><path d="M110 22h110M235 22h53M141 131h58M225 131h64"/></g>
 <path d="M229 124V77H112V54" stroke="#68d8d3" stroke-width="2" fill="none" stroke-dasharray="4 3"/>
 <rect x="132" y="86" width="124" height="21" rx="3" fill="#13424e"/>
 <path d="M138 85h112M138 108h112" stroke="#b4d6d9" stroke-width="5" stroke-dasharray="3 6"/>
 <g fill="white" font-family="N, sans-serif" font-size="13"><text x="126" y="53">L · D13</text><text x="218" y="121">A0</text><text x="211" y="61" font-size="22">UNO</text></g>
 <rect x="103" y="39" width="17" height="17" rx="4" fill="#16424f"/><circle id="guide-light" cx="111.5" cy="47.5" r="7" fill="#ffdc19"/>
 <circle cx="227" cy="131" r="4" fill="#ffe771"/>
 </svg>
 <label for="sensor" class="spread">A0 센서 값 <b id="light-level">240</b></label>
 <input id="sensor" type="range" min="0" max="1023" value="240" oninput="updateLight(this.value)">
 <p>입력값이 400보다 작으면 내장 LED가 켜져요. 슬라이더를 움직여 경계값을 확인하세요.</p>
 <pre>int light = analogRead(A0);\ndigitalWrite(LED_BUILTIN,\n             light &lt; 400);</pre>
 </div>`
}
function updateLight(v){
 const on=Number(v)<400;
 $('#guide-light').setAttribute('fill',on?'#ffdc19':'#55727b');
 $('#light-level').textContent=v;$('#light-state').textContent=on?'켜짐':'꺼짐';
 $('#light-state').classList.toggle('off',!on)
}
