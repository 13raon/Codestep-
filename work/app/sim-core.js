// Classic AVR desktop sketch adapter. Prefix can be preceded by #define CODESTEP_BOARD 0, 1 or 2.
// One frame: delta(ms) button(D2) A0 A1 PIR(D3) distance(cm) temperature(C) humidity(%) mask.
// Bits 0..8: button, dial, PWM D9, light, PIR, HC-SR04, servo D5, buzzer D6, DHT22.
// Sensors return zero when absent except pull-up D2 (HIGH). One loop invocation per frame.
// No physical timing, electrical effects or AVR integer-width emulation. Times are virtual.
window.SIM_PREFIX = String.raw`
#include <algorithm>
#include <array>
#include <cmath>
#include <cstdint>
#include <cstdio>
#include <cstdlib>
#include <iomanip>
#include <iostream>
#include <limits>
#include <sstream>
#include <stdexcept>
#include <string>
#include <string_view>
#include <type_traits>
#include <utility>

using byte = unsigned char;
using boolean = bool;
using word = uint16_t;
using std::max;
using std::min;
constexpr int INPUT=0, OUTPUT=1, INPUT_PULLUP=2, LOW=0, HIGH=1;
#ifndef CODESTEP_BOARD
#define CODESTEP_BOARD 0
#endif
static_assert(CODESTEP_BOARD>=0 && CODESTEP_BOARD<=2,"Invalid CODESTEP_BOARD");
constexpr int LED_BUILTIN=13;
constexpr int NUM_DIGITAL_PINS=CODESTEP_BOARD==2?70:20;
constexpr int NUM_ANALOG_INPUTS=CODESTEP_BOARD==2?16:(CODESTEP_BOARD==1?8:6);
constexpr int A0=CODESTEP_BOARD==2?54:14, A1=A0+1, A2=A0+2, A3=A0+3, A4=A0+4, A5=A0+5;
#if CODESTEP_BOARD != 0
constexpr int A6=A0+6, A7=A0+7;
#endif
#if CODESTEP_BOARD == 2
constexpr int A8=62,A9=63,A10=64,A11=65,A12=66,A13=67,A14=68,A15=69;
#endif
constexpr int D0=0,D1=1,D2=2,D3=3,D4=4,D5=5,D6=6,D7=7,D8=8,D9=9,D10=10,D11=11,D12=12,D13=13;
constexpr int DEC=10, HEX=16, BIN=2, OCT=8;
constexpr double PI=3.14159265358979323846;
#ifndef F
#define F(x) (x)
#endif

namespace codestep_uno {
 // button, dial, external LED, light, PIR, trigger, echo, servo, buzzer, DHT
 #ifdef CODESTEP_WIRING
 constexpr std::array<int,10> wiring={CODESTEP_WIRING};
 constexpr bool manualWiring=true;
 #else
 constexpr std::array<int,10> wiring={2,A0,9,A1,3,7,8,5,6,4};
 constexpr bool manualWiring=false;
 #endif
 struct Board {
  uint64_t us=0;
  int button=HIGH, sensor=0, light=0, pir=0, cm=0, temp=0, humidity=0, mask=0;
  int servo=90, hz=0, soundPin=-1;
  bool ping=false;
  uint64_t soundUntil=0;
  std::array<int,NUM_DIGITAL_PINS> modes{}, outputs{};
  std::string serial;
 };
 inline Board board;
 inline int pin(int p) {
  if(CODESTEP_BOARD==1 && (p==20 || p==21))
   throw std::out_of_range("클래식 Nano의 A6와 A7은 아날로그 입력 전용이에요.");
  if(p<0 || p>=NUM_DIGITAL_PINS)
   throw std::out_of_range(CODESTEP_BOARD==2?"Mega 2560의 디지털 핀 범위는 0~69예요.":"디지털 핀 범위는 0~19예요.");
  return p;
 }
 inline bool pwmPin(int p) {if(CODESTEP_BOARD==2)return (p>=2 && p<=13)||(p>=44 && p<=46);return p==3 || p==5 || p==6 || p==9 || p==10 || p==11;}
 template<class T> std::string number(T v, int base) {
  if(base==10) return std::to_string(v);
  if(base==0) return std::string(1,static_cast<char>(v));
  if(base<2 || base>36) throw std::invalid_argument("진법은 2에서 36 사이로 지정하세요.");
  uint64_t n=static_cast<uint64_t>(v);
  if constexpr(std::is_signed_v<T>) if(v<0) n=static_cast<uint32_t>(v);
  std::string s;
  do {s.push_back("0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ"[n%base]);n/=base;} while(n);
  std::reverse(s.begin(),s.end()); return s;
 }
 inline std::string real(double x, int digits) {
  std::ostringstream out;
  out<<std::fixed<<std::setprecision(std::clamp(digits,0,16))<<x;
  return out.str();
 }
 inline std::string quote(std::string_view text) {
  std::string out="\"";
  constexpr char digits[]="0123456789abcdef";
  for(unsigned char c:text) {
   if(c=='"' || c=='\\') {out+='\\';out+=char(c);}
   else if(c<32) {out+="\\u00";out+=digits[c>>4];out+=digits[c&15];}
   else out+=char(c);
  }
  out+='"';return out;
 }
}

class String : public std::string {
 public:
 using std::string::string;
 using std::string::operator=;
 String()=default;
 String(const std::string& s):std::string(s){}
 String(char c):std::string(1,c){}
 template<typename T, std::enable_if_t<std::is_integral_v<T>,int> =0>
 explicit String(T n,int base=DEC):std::string(codestep_uno::number(n,base)){}
 explicit String(double d,int decimals=2):std::string(codestep_uno::real(d,decimals)){}
 long toInt()const{return std::strtol(c_str(),nullptr,10);}
 float toFloat()const{return std::strtof(c_str(),nullptr);}
};
inline uint32_t millis(){return static_cast<uint32_t>(codestep_uno::board.us/1000ULL);}
inline uint32_t micros(){return static_cast<uint32_t>(codestep_uno::board.us);}
inline void delay(uint32_t ms){codestep_uno::board.us+=uint64_t(ms)*1000ULL;}
inline void delayMicroseconds(uint32_t us){codestep_uno::board.us+=us;}
inline void pinMode(int p,int mode) {
 auto& b=codestep_uno::board;
 codestep_uno::pin(p);
 if(mode!=INPUT && mode!=OUTPUT && mode!=INPUT_PULLUP)
  throw std::invalid_argument("pinMode에는 INPUT, OUTPUT, INPUT_PULLUP 중 하나를 지정하세요.");
 b.modes[p]=mode;
 if(mode!=OUTPUT) b.outputs[p]=mode==INPUT_PULLUP?255:0;
}
inline void digitalWrite(int p,int value){
 auto& b=codestep_uno::board;
 codestep_uno::pin(p);
 if(p==codestep_uno::wiring[5] && b.modes[p]==OUTPUT && b.outputs[p] && value==LOW)b.ping=true;
 b.outputs[p]=value==LOW?0:255;
 if(b.modes[p]!=OUTPUT)b.modes[p]=value==LOW?INPUT:INPUT_PULLUP;
}
inline int digitalRead(int p){
 auto& b=codestep_uno::board;
 codestep_uno::pin(p);
 if(b.modes[p]!=OUTPUT && p==codestep_uno::wiring[0]) return b.button;
 if(b.modes[p]!=OUTPUT && p==codestep_uno::wiring[4]) return b.pir;
 if(b.modes[p]!=OUTPUT && p==codestep_uno::wiring[3]) return b.light>=512?HIGH:LOW;
 if(b.modes[p]!=OUTPUT && p==codestep_uno::wiring[1]) return b.sensor>=512?HIGH:LOW;
 return b.outputs[p]>=128?HIGH:LOW;
}
inline int analogRead(int p){
 if(p>=0 && p<NUM_ANALOG_INPUTS)p+=A0;
 if(p<A0 || p>=A0+NUM_ANALOG_INPUTS)
  throw std::out_of_range("선택한 보드의 아날로그 입력 핀 범위를 확인하세요.");
 auto& b=codestep_uno::board;
 return p==codestep_uno::wiring[1]?b.sensor:(p==codestep_uno::wiring[3]?b.light:0);
}
inline void analogWrite(int p,int v){
 pinMode(p,OUTPUT);
 codestep_uno::board.outputs[p]=codestep_uno::pwmPin(p)?std::clamp(v,0,255):(v>=128?255:0);
}
inline long map(long x,long inMin,long inMax,long outMin,long outMax) {
 if(inMin==inMax)throw std::invalid_argument("map의 입력 최솟값과 최댓값이 같아요.");
 return (x-inMin)*(outMax-outMin)/(inMax-inMin)+outMin;
}
template<typename T,typename L,typename H> inline auto constrain(T val,L low,H high){
 using R=std::common_type_t<T,L,H>;
 if(R(low)>R(high))throw std::invalid_argument("constrain의 최솟값이 최댓값보다 커요.");
 return R(std::clamp(R(val),R(low),R(high)));
}

class Servo {
 int p=-1, angle=90, lo=544, hi=2400;
 public:
 uint8_t attach(int pin,int minUs=544,int maxUs=2400){
  pinMode(pin,OUTPUT);
  if(minUs>=maxUs)throw std::invalid_argument("서보의 최소 펄스 폭은 최대보다 작아야 해요.");
  p=pin;lo=minUs;hi=maxUs;
  if(p>=0 && p==codestep_uno::wiring[7])codestep_uno::board.servo=angle;
  return 0;
 }
 void write(int n){
  angle=std::clamp(n,0,180);
  if(p>=0 && p==codestep_uno::wiring[7])codestep_uno::board.servo=angle;
 }
 void writeMicroseconds(int us){write(static_cast<int>(map(std::clamp(us,lo,hi),lo,hi,0,180)));}
 int read()const{return angle;}
 int readMicroseconds()const{return static_cast<int>(map(angle,0,180,lo,hi));}
 bool attached()const{return p>=0;}
 void detach(){p=-1;}
};
inline void noTone(int p){
 codestep_uno::pin(p);
 auto& b=codestep_uno::board;
 if(b.soundPin==p){b.hz=0;b.soundUntil=0;b.soundPin=-1;}
}
inline void tone(int p,int freq,uint32_t duration=0){
 pinMode(p,OUTPUT);
 auto& b=codestep_uno::board;
 b.soundPin=p;
 b.hz=std::clamp(freq,0,20000);
 b.soundUntil=duration?b.us+uint64_t(duration)*1000ULL:0;
}
inline unsigned long pulseIn(int p,int state,unsigned long timeout=1000000UL){
 codestep_uno::pin(p);
 auto& b=codestep_uno::board;
 if(p!=codestep_uno::wiring[6] || state!=HIGH || !(b.mask&32))return 0;
 if(codestep_uno::manualWiring&&!b.ping)return 0;
 b.ping=false;
 unsigned long span=static_cast<unsigned long>(b.cm)*58UL;
 return span<=timeout?span:0;
}
constexpr int DHT22=22;
class DHT {
 int pin_,type_;
 public:
 DHT(int p,int type,int=6):pin_(codestep_uno::pin(p)),type_(type){}
 void begin(int=55){}
 bool connected()const{return pin_==codestep_uno::wiring[9] && type_==DHT22 && (codestep_uno::board.mask&256);}
 float readTemperature(bool fahrenheit=false,bool=false){
  if(!connected())return 0;
  const float t=codestep_uno::board.temp;
  return fahrenheit?t*1.8f+32.0f:t;
 }
 float readHumidity(bool=false){return connected()?codestep_uno::board.humidity:0;}
};

class UnoSerial {
 size_t append(std::string_view str){
  auto& buf=codestep_uno::board.serial;
  if(str.size()>8192-buf.size()) throw std::length_error("한 번의 실행에서 시리얼 출력이 8KB를 넘었어요.");
  buf.append(str);return str.size();
 }
 public:
 void begin(unsigned long, int=0){}
 void end(){}
 void flush(){}
 explicit operator bool() const {return true;}
 size_t print(const char* s){return append(s?s:"");}
 size_t print(const std::string& s){return append(s);}
 size_t print(char c){return append(std::string_view(&c,1));}
 template<typename T,std::enable_if_t<std::is_integral_v<T>,int> =0>
 size_t print(T n,int base=DEC){return append(codestep_uno::number(n,base));}
 size_t print(double x,int digits=2){return append(codestep_uno::real(x,digits));}
 size_t println(){return append("\n");}
 template<typename T,typename... Args> size_t println(const T& x,Args... args){
  auto n=print(x,args...);return n+println();
 }
 size_t write(uint8_t x){return print(char(x));}
 size_t write(const char* s){return print(s);}
};
inline UnoSerial Serial;
void setup();
void loop();
#line 1 "sketch.ino"
`;

window.SIM_SUFFIX = String.raw`
#line 1 "codestep-driver.cpp"
int main(){
 using namespace codestep_uno;
 bool initialized=false;
 std::string line;
 try {
  while(std::getline(std::cin,line)){
   std::istringstream in(line);
   int dt=0,key=1,raw=0,light=0,pir=0,cm=0,temp=0,rh=0,mask=7;
   if(!(in>>dt>>key>>raw))throw std::invalid_argument("경과 시간, 버튼, 센서 값을 확인하세요.");
   in>>std::ws;
   if(!in.eof()){
    if(!(in>>light>>pir>>cm>>temp>>rh>>mask))
     throw std::invalid_argument("시뮬레이터의 센서 입력이 불완전해요.");
    in>>std::ws;
   }
   if(!in.eof()||dt<0||dt>1000||key<0||key>1||raw<0||raw>1023||
      light<0||light>1023||pir<0||pir>1||((mask&32)&&(cm<2||cm>400))||
      temp< -20||temp>60||rh<0||rh>100||mask<0||mask>511)
    throw std::invalid_argument("시뮬레이터 입력값이 허용 범위를 벗어났어요.");
   auto& b=codestep_uno::board;
   b.serial.clear();
   b.mask=mask;b.button=(mask&1)?key:HIGH;b.sensor=(mask&2)?raw:0;
   b.light=(mask&8)?light:0;b.pir=(mask&16)?pir:0;b.cm=(mask&32)?cm:0;
   b.temp=(mask&256)?temp:0;b.humidity=(mask&256)?rh:0;
   delay(static_cast<uint32_t>(dt));
   if(!initialized){setup();initialized=true;}
   loop();
   const int led=b.modes[13]==OUTPUT && b.outputs[13]!=0?1:0;
   const int lightPin=wiring[2];
   const int pwm=(b.mask&4)&&lightPin>=0&&lightPin<NUM_DIGITAL_PINS&&b.modes[lightPin]==OUTPUT?b.outputs[lightPin]:0;
   if(b.soundUntil && b.us>=b.soundUntil)b.hz=0;
   const int servo=(b.mask&64)&&wiring[7]>=0?b.servo:0;
   const int hz=(b.mask&128)&&wiring[8]>=0&&b.soundPin==wiring[8]?b.hz:0;
   std::cout<<"{\"ms\":"<<millis()<<",\"led\":"<<led<<",\"pwm\":"<<pwm
            <<",\"servo\":"<<servo<<",\"hz\":"<<hz<<",\"serial\":"<<codestep_uno::quote(b.serial)<<"}"<<std::endl;
  }
 }catch(const std::exception& e){std::cerr<<e.what()<<std::endl;return 1;}
 catch(...){std::cerr<<"스케치 실행 중 예외가 발생했어요."<<std::endl;return 1;}
 return 0;
}
`;
