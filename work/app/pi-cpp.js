// CodeStep's virtual GPIO API. No host GPIO access or third-party libraries.
const PI_CPP_TASKS=(()=>{
 const lib=String.raw`#include <iostream>
#include <algorithm>
#include <string>
#include <sstream>
#include <stdexcept>
#include <cstdlib>
#include <cstdint>
constexpr int INPUT=0, OUTPUT=1, INPUT_PULLUP=2, HIGH=1, LOW=0;
namespace cs_gpio {
 int level[28]={}, mode[28]={};
 std::uint64_t now=0;
 void inputs(int button, int motion){level[22]=!button;level[24]=motion;}
 void need(bool ok,const char* message){if(!ok) throw std::runtime_error(message);}
}
void pinMode(int pin,int mode){
 bool input=pin==22||pin==24, output=pin==17||pin==27||pin==18||pin==23||pin==12;
 cs_gpio::need((input&&(mode==INPUT||(pin==22&&mode==INPUT_PULLUP)))||(output&&mode==OUTPUT),"BCM 번호와 입출력 모드를 확인하세요.");
 cs_gpio::mode[pin]=mode;
}
int digitalRead(int pin){
 cs_gpio::need(pin==22||pin==24,"입력은 BCM 22(버튼) 또는 24(움직임 센서)를 사용하세요.");
 return cs_gpio::level[pin];
}
void digitalWrite(int pin,int value){
 cs_gpio::need(pin==17||pin==27||pin==23,"디지털 출력은 BCM 17, 27, 23을 사용하세요.");
 cs_gpio::need(cs_gpio::mode[pin]==OUTPUT,"pinMode로 출력 핀을 OUTPUT으로 설정하세요.");
 cs_gpio::need(value==LOW||value==HIGH,"디지털 값은 LOW 또는 HIGH예요.");
 cs_gpio::level[pin]=value;
}
void pwmWrite(int pin,int percent){
 cs_gpio::need(pin==18&&percent>=0&&percent<=100,"pwmWrite(18, 밝기)에서 밝기는 0~100이에요.");
 cs_gpio::level[pin]=percent;
}
void servoWrite(int pin,int angle){
 cs_gpio::need(pin==12&&angle>=0&&angle<=180,"servoWrite(12, 각도)에서 각도는 0~180이에요.");
 cs_gpio::level[pin]=angle;
}
std::uint64_t millis(){return cs_gpio::now;}
`;
 const runtime=String.raw`
namespace cs_gpio {
 std::ostream port(std::cout.rdbuf());
 std::ostringstream text;
 std::string escaped(const std::string& s){
  std::string out="\"";
  for(size_t i=0;i<s.size()&&i<4096;i++){
   unsigned char c=s[i];
   if(c>=128){size_t n=c>=240?4:c>=224?3:2;if(i+n>4096||i+n>s.size())break;out.append(s,i,n);i+=n-1;continue;}
   if(c=='"'||c=='\\'){out+='\\';out+=c;}
   else if(c=='\n')out+="\\n";
   else if(c=='\t')out+="\\t";
   else if(c=='\r')out+="\\r";
   else if(c>=32)out+=c;
  }
  return out+'"';
 }
 void receive(){
  int a[9];
  for(auto& n:a)if(!(std::cin>>n))std::_Exit(0);
  inputs(a[1],a[4]);
 }
 void send(bool done,const char* error=nullptr){
  port<<"{\"ms\":"<<now<<",\"outputs\":{\"17\":"<<level[17]<<",\"27\":"<<level[27]
      <<",\"18\":"<<level[18]/100.0<<",\"12\":";
  if(level[12]<0)port<<"null";else port<<(level[12]-90)/90.0;
  port<<",\"23\":"<<level[23]<<"},\"log\":"<<escaped(text.str())<<",\"done\":"<<(done?"true":"false");
  if(error)port<<",\"error\":"<<escaped(error);
  port<<"}"<<std::endl;text.str("");text.clear();
 }
 struct Session {
  Session(){
   level[12]=-1;
   std::cout.rdbuf(text.rdbuf());
   std::cerr.rdbuf(text.rdbuf());
   std::set_terminate([](){
    try {if(auto e=std::current_exception())std::rethrow_exception(e);}
    catch(const std::exception& e){send(true,e.what());std::_Exit(1);}
    catch(...){}
    send(true,"프로그램 실행 중 예외가 발생했어요.");std::_Exit(1);
   });
   receive();
  }
  ~Session(){
   send(true);
   std::cout.rdbuf(port.rdbuf());
   std::cerr.rdbuf(port.rdbuf());
  }
 } session;
}
void delay(long long ms){
 cs_gpio::need(ms>=0&&ms<=86400000,"delay 범위는 0~86400000밀리초예요.");
 cs_gpio::now+=std::max(1LL,ms);
 cs_gpio::send(false);cs_gpio::receive();
}
#line 1 "main.cpp"
`;
 window.piCppSource=code=>lib+runtime+code.replace(/^[ \t]*#[ \t]*include[ \t]*[<"]codestep\.h[>"]/gm,'');
 const demo=(name,setup,body)=>[name,'#include "codestep.h"\n#include <iostream>\n\nint main() {\n  '+setup.replaceAll('\n','\n  ')+'\n  while (true) {\n    '+body.replaceAll('\n','\n    ')+'\n  }\n}\n'];
 window.piCppDemos=[
 demo('버튼과 두 LED','pinMode(17, OUTPUT);\npinMode(27, OUTPUT);\npinMode(22, INPUT_PULLUP);','bool pressed = digitalRead(22) == LOW;\ndigitalWrite(17, !pressed);\ndigitalWrite(27, pressed);\nstd::cout << (pressed ? "눌림" : "떼짐") << std::endl;\ndelay(100);'),
 demo('번갈아 깜빡이기','pinMode(17, OUTPUT);\npinMode(27, OUTPUT);\nbool red = true;','digitalWrite(17, red);\ndigitalWrite(27, !red);\nred = !red;\ndelay(500);'),
 demo('감지등 켜기','pinMode(24, INPUT);\npinMode(27, OUTPUT);','bool moving = digitalRead(24) == HIGH;\ndigitalWrite(27, moving);\nstd::cout << (moving ? "감지" : "대기") << std::endl;\ndelay(200);'),
 demo('PWM 숨쉬기 조명','pinMode(18, OUTPUT);\nint light = 0, step = 5;','pwmWrite(18, light);\nif (light == 100) step = -5;\nif (light == 0) step = 5;\nlight += step;\ndelay(60);'),
 demo('버튼으로 서보 움직이기','pinMode(12, OUTPUT);\npinMode(22, INPUT_PULLUP);','bool pressed = digitalRead(22) == LOW;\nservoWrite(12, pressed ? 180 : 0);\ndelay(100);'),
 demo('움직임 알림과 음소거','pinMode(23, OUTPUT);\npinMode(22, INPUT_PULLUP);\npinMode(24, INPUT);','bool muted = digitalRead(22) == LOW;\nbool moving = digitalRead(24) == HIGH;\ndigitalWrite(23, moving && !muted);\ndelay(100);'),
 demo('버튼을 누른 횟수','pinMode(22, INPUT_PULLUP);\nbool last = false;\nint count = 0;','bool pressed = digitalRead(22) == LOW;\nif (pressed && !last) {\n  ++count;\n  std::cout << "누른 횟수 " << count << std::endl;\n}\nlast = pressed;\ndelay(50);'),
 ['빈 코드','#include "codestep.h"\n#include <iostream>\n\nint main() {\n  // BCM 핀 모드를 정하고 코드를 작성하세요.\n  return 0;\n}\n']
 ];
 const list=[];
 const pins={17:'빨강 LED',27:'초록 LED',23:'부저',12:'서보 각도(°)',18:'밝기(%)'};
 const specs={
  button:['버튼 상태가 순서대로 주어져요. 1은 누름, 0은 뗌이에요.','x,0','bool pressed = digitalRead(22) == LOW;'],
  motion:['움직임 감지 기록이에요. 1은 감지, 0은 대기예요.','0,x','bool moving = digitalRead(24) == HIGH;'],
  both:['각 줄에 버튼(1은 누름)과 움직임 센서(1은 감지) 값이 순서대로 들어와요.','x,y','bool pressed = digitalRead(22) == LOW;\n  bool moving = digitalRead(24) == HIGH;'],
  temp:['정수 온도(°C)가 차례로 들어와요.','0,0',''],
  lux:['밝기 측정값(0~200)이 차례로 들어와요.','0,0',''],
  angle:['목표 각도(0~180)가 차례로 들어와요.','0,0',''],
  time:['시작 후 경과한 시간(밀리초)이 차례로 들어와요.','0,0',''],
  step:['각 값은 한 번의 이동 명령이에요. -1은 왼쪽, 0은 정지, 1은 오른쪽이에요.','0,0','']
 };
 function task(level,title,description,mode,outs,rows,state=''){
  const [input,inputs,body]=specs[mode],pair=mode==='both';
  const param=body?'':mode==='time'?'':'int '+mode;
  const prefix=lib+'\nvoid delay(unsigned ms){cs_gpio::now+=ms;}\n#line 1 "solution.cpp"\n';
  const init=outs.map(p=>'pinMode('+p+',OUTPUT);').join(' ');
  const write=outs.map(p=>'cs_gpio::level['+p+']').join(" << ' ' << ");
  const suffix='\nint main(){'+init+' int x,y; while(std::cin>>x'+(pair?'>>y':'')+'){cs_gpio::inputs('+inputs+');'+(mode==='time'?'cs_gpio::now=x;':'')+'control('+(param?'x':'')+');std::cout << '+write+' << std::endl;}}';
  const starter=(state?state+'\n\n':'')+'void control('+param+') {\n  '+(body?body+'\n  ':'')+'// 여기에 코드를 작성하세요.\n}\n';
  const output='입력마다 '+outs.map(p=>pins[p]+' (BCM '+p+')').join(' → ')+' 상태를 기록해요.';
  list.push({level,title,description,input,output,starter,prefix,suffix,cpp:true,gpio:true,tests:rows.map(([i,o])=>({input:i,output:o}))});
 }
 const d='digitalWrite(핀, HIGH 또는 LOW)',p='pwmWrite(18, 밝기)',s='servoWrite(12, 각도)';
 task('기초','버튼과 빨간 LED',d+'를 사용해 버튼을 누른 동안만 빨간 LED를 켜세요.','button',[17],[['0 1 1 0','0 1 1 0'],['1 0 1','1 0 1'],['0 0','0 0']]);
 task('기초','움직임 감지등','움직임을 감지하면 초록 LED를 켜고, 움직임이 사라지면 끄세요. '+d+'를 사용해요.','motion',[27],[['1 0 0 1','1 0 0 1'],['0 1','0 1'],['1 1','1 1']]);
 task('기초','대기 상태등','버튼을 떼면 빨간 LED만 켜고, 누르면 초록 LED만 켜세요.','button',[17,27],[['0 1 0','1 0\n0 1\n1 0'],['1 1','0 1\n0 1'],['0','1 0']]);
 task('조건 제어','동작 감지와 음소거','움직임이 감지되면 부저를 켜세요. 버튼이 눌려 있는 동안은 항상 무음이에요.','both',[23],[['0 1\n1 1\n0 0','1 0 0'],['1 0\n0 1','0 1'],['1 1\n1 0','0 0']]);
 task('조건 제어','실내 온도 표시등','18~26도에서는 초록 LED만, 26도보다 높으면 빨간 LED만 켜세요. 18도 미만이면 둘 다 끄세요.','temp',[17,27],[['18 27 15','0 1\n1 0\n0 0'],['17 26 27','0 0\n0 1\n1 0'],['-3 45','0 0\n1 0']]);
 task('PWM','어두울수록 밝게','측정값이 100 이상이면 0%, 그 아래면 100에서 측정값을 뺀 밝기를 '+p+'로 출력하세요.','lux',[18],[['20 99 100 101','80 1 0 0'],['0 200','100 0'],['67 13','33 87']]);
 task('PWM','움직임에 반응하는 조명','센서가 대기 중이면 10%, 움직임이 있으면 75%로 밝히세요. 버튼을 누르면 다른 조건과 관계없이 100%로 바꿔요. '+p+'를 사용해요.','both',[18],[['0 0\n0 1\n1 1','10 75 100'],['1 0\n0 0','100 10'],['0 1\n1 0','75 100']]);
 task('서보','서보 범위 제한하기','목표 각도를 30~150도 범위로 제한하고 '+s+'를 호출하세요. 예를 들어 20도는 30도로 맞춰요.','angle',[12],[['10 75 180','30 75 150'],['29 30 31','30 30 31'],['149 150 151','149 150 150']]);
 task('서보','버튼과 서보로 여닫기','버튼을 누르면 '+s+'로 서보를 120도로 움직이고 초록 LED를 켜세요. 떼면 15도로 되돌리고 불을 꺼요.','button',[12,27],[['1 0','120 1\n15 0'],['0 1 0','15 0\n120 1\n15 0'],['1 1','120 1\n120 1']]);
 task('상태 기억','한 번씩 눌러 조명 반전','처음에는 꺼져 있어요. 버튼을 새로 누를 때마다 빨강 LED를 반전하세요. 누른 채로 유지하면 다시 반전하지 않아요.','button',[17],[['0 1 1 0 1','0 1 1 1 0'],['1 1 0','1 1 1'],['1 0 1 0 1','1 1 0 0 1']],'bool last = false, lit = false;');
 task('상태 기억','두 번 연속 감지','연속 두 번 이상 움직임이 감지된 동안만 초록 LED를 켜세요. 한 번이라도 대기 상태가 되면 끄세요.','motion',[27],[['0 1 1 1 0','0 0 1 1 0'],['1 0 1','0 0 0'],['1 1 0 1 1','0 1 0 0 1']],'bool last = false;');
 task('상태 기억','야간등 떨림 막기','조도가 30 미만이면 켜고 70 이상이면 끄세요. 중간에서는 초록 LED의 이전 상태를 유지하세요. 처음에는 꺼져 있어요.','lux',[27],[['50 29 30 69 70','0 1 1 1 0'],['30 0 40 100','0 1 1 0'],['69 70 10','0 0 1']],'bool lit = false;');
 task('상태 기억','서보 한 칸씩 움직이기','서보는 90도에서 시작해요. 왼쪽이면 30도 감소, 오른쪽이면 30도 증가시킨 뒤 '+s+'로 출력하세요. 0~180도를 벗어나지 않게 제한해요.','step',[12],[['1 1 0 -1','120 150 150 120'],['-1 -1 -1 -1 1','60 30 0 0 30'],['1 1 1 1 -1','120 150 180 180 150']],'int angle = 90;');
 task('시간 제어','500ms 간격으로 깜빡이기','millis()를 사용하세요. 0~499ms는 켜짐, 500~999ms는 꺼짐이며 1초마다 같은 패턴으로 빨간 LED를 제어해요.','time',[17],[['0 499 500 999 1000','1 1 0 0 1'],['1500 2500 3000','0 0 1'],['123 3456 9876','1 1 0']]);
 task('시간 제어','반복되는 밝기 계단','millis()로 현재 시각을 읽어 250ms마다 밝기를 0, 25, 50, 75, 100% 순으로 바꾸세요. 1250ms부터 다시 0%로 시작해요. '+p+'로 출력하세요.','time',[18],[['0 250 500 750 1000 1250','0 25 50 75 100 0'],['249 499 1249','0 25 100'],['1750 2250 2500','50 100 0']]);
 task('프로젝트','현관 방문 알림','감지 중이면 빨강만, 대기 중이면 초록만 켜세요. 움직임이 새로 감지된 첫 순간에만 부저를 켜되 버튼을 누르면 그 알림을 건너뛰세요. 처음에는 대기 상태예요.','both',[17,27,23],[['0 0\n0 1\n0 1\n0 0','0 1 0\n1 0 1\n1 0 0\n0 1 0'],['1 1\n0 1\n0 0\n0 1','1 0 0\n1 0 0\n0 1 0\n1 0 1'],['0 1\n1 0','1 0 1\n0 1 0']],'bool last = false;');
 return list
})();
