// External hardware examples. References for the library-specific APIs:
// https://github.com/Chris--A/Keypad/tree/master/examples/HelloKeypad
// https://github.com/adafruit/Adafruit_MPR121/tree/master/examples/MPR121test
// https://github.com/Arduino-IRremote/Arduino-IRremote/tree/master/examples/SimpleReceiver
// https://github.com/adafruit/Adafruit_NeoPixel/tree/master/examples/simple
// https://github.com/avishorp/TM1637/blob/master/TM1637Display.h
// https://github.com/arduino-libraries/Stepper/blob/master/src/Stepper.h
// https://github.com/adafruit/Adafruit_Motor_Shield_V2_Library/tree/master/examples/DCMotorTest
// https://github.com/adafruit/Adafruit-PWM-Servo-Driver-Library/tree/master/examples/pwmtest
// https://github.com/wayoda/LedControl/blob/master/src/LedControl.h
(() => {
 const lessons=[];
 let n=0;
 const q=(prompt,code,items,why)=>{
  const choices=items.split('~'),answer=[2,0,3,1,1,3,2,0,0,2,1,3,3,1,0,2][n++%16];
  [choices[0],choices[answer]]=[choices[answer],choices[0]];
  return {prompt,code,choices,answer,why};
 };
 const ask=(p,a,w)=>q(p,'',a,w);
 const fill=(c,a,w)=>q('빈칸에 들어갈 코드를 고르세요.',c,a,w);
 const add=(title,tip,...questions)=>lessons.push({title,tip,questions});
 add('4×4 키패드로 메뉴 고르기','이 유닛은 실제 부품용 예제 코드를 읽는 과정이며 가상 보드에서는 실행하지 않아요. Keypad 라이브러리에서 행과 열이 만나는 위치에 문자 하나를 지정해요.',
  ask('4행 4열 키패드의 행선과 열선은 모두 몇 개일까요?','8개~4개~16개~32개','행 4개와 열 4개로 16개의 위치를 구별해요.'),
  q('배열에서 두 번째 행, 세 번째 열에 해당하는 문자는요?', "char keys[4][4] = {\n  {'1','2','3','A'}, {'4','5','6','B'},\n  {'7','8','9','C'}, {'*','0','#','D'}\n};\nSerial.println(keys[1][2]);",'6~3~5~9','인덱스는 0부터 시작하므로 keys[1]이 두 번째 행이고 그 안의 [2]가 세 번째 열이에요.'),
  fill('char key = keypad.___();\nif (key != NO_KEY) Serial.println(key);','getKey~getMotor~readHumidity~setLed','getKey는 새로 눌린 키를 읽어요. 새 입력이 없다면 NO_KEY를 반환해요.'),
  ask('같은 열의 모든 키가 옆 열의 문자로 표시돼요. 먼저 무엇을 대조할까요?','colPins 배열 순서와 실제 열 배선~모터 회전수~화면 밝기~시리얼 출력의 줄 수','Keypad 객체에 전달한 열 핀 순서가 실제 열 순서와 맞아야 해요.'));
 add('MPR121 터치 패드 읽기','Adafruit_MPR121 라이브러리를 사용해요. cap.touched()의 하위 12비트가 전극 0~11의 접촉 상태를 나타내요. 하나의 숫자에 여러 전극 상태를 담을 수 있어요.',
  q('이 예제에서 0x5A의 의미는요?','Adafruit_MPR121 cap;\nif (!cap.begin(0x5A)) return;','모듈의 I²C 주소~5번 전극의 값~감지 횟수~PWM 주파수','기본 주소로 모듈을 초기화해요. 주소 설정이 다르면 실제 설정과 맞추세요.'),
  q('터치 결과가 5라면 어떤 전극이 눌렸을까요?','uint16_t now = cap.touched(); // 0b0101','0번과 2번~1번과 3번~5번만~0번부터 4번까지','오른쪽 끝이 0번이에요. 5는 1과 4를 더한 값이라 비트 0과 2가 켜져요.'),
  fill('uint16_t now = cap.touched();\nif (now ___ (1U << 3)) { /* 3번 접촉 */ }','&~+~*~==','비트 AND는 다른 전극도 함께 눌렸을 때 3번 상태만 골라낼 수 있어요.'),
  q('이전과 현재의 0번 비트가 모두 1이면 새 터치로 세나요?','bool fresh = (now & 1U) && !(before & 1U);','아니요~매번 한 번씩 세요~두 번 세요~전극 수만큼 세요','현재 접촉 중이고 직전에는 접촉하지 않았을 때만 새 터치예요.'));
 add('적외선 리모컨 명령 읽기','Arduino-IRremote 4.x의 수신 예제예요. IrReceiver.begin(2)로 D2에 연결한 수신기를 준비한 뒤 decode()가 성공하면 명령을 확인해요.',
  fill('#include <IRremote.hpp>\nvoid setup() { IrReceiver.___(2); }','begin~attach~write~endTransmission','begin에 적외선 수신 신호를 읽을 핀 번호를 전달해요.'),
  q('수신된 명령 값을 가리키는 필드는요?','if (IrReceiver.decode()) {\n  auto data = IrReceiver.decodedIRData;\n  Serial.println(data.___, HEX);\n  IrReceiver.resume();\n}','command~address~protocol~flags','command는 리모컨의 명령 값이고 address는 장치 주소예요.'),
  ask('버튼을 길게 누르면 메뉴가 여러 칸 이동해요. 한 번만 이동하려면 어떤 프레임을 구분해야 할까요?','반복 프레임~시리얼 개행 문자~모든 첫 프레임~아날로그 측정값','decodedIRData.flags에서 IRDATA_FLAGS_IS_REPEAT를 검사해 반복 프레임을 건너뛸 수 있어요.'),
  fill('if (IrReceiver.decode()) {\n  Serial.println(IrReceiver.decodedIRData.command);\n  IrReceiver.___(); // 다음 수신 준비\n}','resume~getKey~setSpeed~clearDisplay','현재 데이터를 처리한 뒤 resume으로 다음 프레임을 받을 준비를 해요.'));
 add('NeoPixel에 색 표시하기','Adafruit_NeoPixel 객체 pixels를 begin()으로 초기화한 예제예요. 메모리에서 색을 정한 뒤 show()로 실제 LED에 전송해요.',
  q('픽셀이 8개일 때 마지막 픽셀 번호는요?','Adafruit_NeoPixel pixels(8, 6, NEO_GRB + NEO_KHZ800);','7~8~6~9','8개의 픽셀은 0부터 7까지예요. 생성자의 6은 데이터 핀 번호예요.'),
  q('첫 번째 픽셀에 설정하는 색은요?','pixels.setPixelColor(0, pixels.Color(0, 80, 0));','초록~빨강~파랑~흰색','Color의 기본 인자 순서는 빨강, 초록, 파랑이에요. 실제 전송 순서는 라이브러리가 처리해요.'),
  fill('pixels.setPixelColor(2, pixels.Color(0, 0, 50));\npixels.___(); // 바뀐 색 전송','show~read~clear~begin','show를 호출해야 메모리의 색 데이터가 부품으로 전송돼요.'),
  q('이미 켜진 픽셀이 바로 꺼지지 않는 이유는요?','pixels.clear();\n// 여기에서 실행이 끝나요.','지운 결과를 show로 전송하지 않았어요~초록 값이 너무 커요~마지막 인덱스가 8이에요~버튼 입력이 없어요','clear는 메모리의 색을 지워요. 이어서 pixels.show()를 호출해야 꺼진 상태가 전송돼요.'));
 add('TM1637 숫자 표시기','TM1637Display 라이브러리로 4자리 표시기를 제어해요. CLK는 클록, DIO는 데이터 신호이며 생성자도 이 순서로 핀을 받아요.',
  q('DIO가 연결된 핀은요?','TM1637Display display(4, 5);','D5~D4~A4~A5','첫 번째 4는 CLK이고 두 번째 5가 DIO예요.'),
  fill('display.___(4); // 0~7 중 밝기 4 설정\ndisplay.showNumberDec(25);','setBrightness~setSpeed~setPWMFreq~setPixelColor','setBrightness로 밝기를 정하고 다음 표시 명령에서 적용해요.'),
  q('네 자리를 모두 쓰고 앞을 0으로 채운 결과는요?','display.showNumberDec(42, true);','0042~4200~420~0024','두 번째 인자가 true라서 남는 앞자리에 0을 표시해요.'),
  q('오른쪽 두 자리만 바꾸려면 어느 위치에서 시작할까요?','// 왼쪽부터 위치 0, 1, 2, 3\ndisplay.showNumberDec(7, true, 2, ___);','2~0~1~3','마지막 두 인자는 표시할 자리 수와 시작 위치예요. 위치 2와 3에 07이 표시돼요.'));
 add('28BYJ-48 스테퍼 모터','이 유닛은 실제 부품용 코드 읽기 과정이에요. 28BYJ-48 모터는 ULN2003 드라이버를 통해 제어해요. Arduino Stepper 객체 motor에 올바른 단계 수와 드라이버 입력 순서를 설정했다고 가정해요.',
  ask('모터 코일에 필요한 전류를 제어하는 부품은요?','ULN2003 드라이버~아두이노 입력 핀~시리얼 모니터~키패드','보드 핀은 드라이버에 제어 신호를 보내요. 모터를 보드의 신호 핀에서 직접 구동하지 않아요.'),
  q('아래 코드에서 8의 단위는요?','motor.setSpeed(8);\nmotor.step(100);','분당 회전수~이동할 단계 수~핀 번호~밀리초','Stepper 라이브러리는 setSpeed에 분당 회전수를 받고 step에 이동 단계를 받아요.'),
  q('예제에서 출력축 한 바퀴를 2048단계로 가정하면 몇 바퀴를 요청할까요?','motor.step(512);','1/4바퀴~1/2바퀴~2바퀴~4바퀴','512는 2048의 4분의 1이에요. 실제 한 바퀴의 단계 수는 기어비와 구동 방식에 따라 달라요.'),
  q('두 명령을 모두 마친 뒤 요청한 순이동은요?','motor.step(100);\nmotor.step(-40);','양의 방향 60단계~양의 방향 140단계~음의 방향 60단계~이동 없음','음수는 반대 방향으로 이동해요. 실제 축의 미끄러짐이나 유격은 제외한 계산이에요.'));
 add('DC 모터의 방향과 세기','Adafruit Motor Shield V2 라이브러리에서 AFMS.begin()이 성공했다고 가정해요. getMotor로 채널을 고른 뒤 setSpeed와 run으로 출력 세기와 방향을 각각 지정해요.',
  q('이 코드가 선택한 실드의 단자는요?','Adafruit_DCMotor *fan = AFMS.getMotor(2);','M2~보드 D2~A2~M1','getMotor의 번호는 실드의 모터 채널이에요.'),
  q('이 설정이 뜻하는 것은요?','fan->setSpeed(128);','0부터 255 사이에서 약 절반의 출력 명령~정확히 128rpm~128초 실행~128도 회전','출력 명령은 실제 회전수 측정값이 아니에요. 부하에 따라 속도가 달라져요.'),
  fill('fan->setSpeed(100);\nfan->run(___); // 라이브러리의 정방향 선택','FORWARD~BACKWARD~RELEASE~INPUT','FORWARD와 BACKWARD는 서로 반대 방향이에요. 실제 회전 방향은 모터 배선에 따라 달라요.'),
  q('회전 중에 이 명령을 보내면 어떻게 될까요?','fan->run(RELEASE);','구동을 해제해 관성으로 더 돌 수 있어요~반드시 즉시 고정돼요~정확히 한 바퀴 돌아요~실드가 초기화돼요','RELEASE는 구동을 해제해요. 축을 목표 위치에 고정하는 명령이 아니에요.'));
 add('RGB LED의 세 색 섞기','Uno R3의 D9, D10, D11에 빨강, 초록, 파랑 순서로 각 채널에 전류 제한 저항을 둔 공통 음극 RGB LED를 가정해요. 각 색의 PWM 값을 따로 정해요.',
  q('빨강과 초록을 함께 켜면 어떤 색 계열이 보일까요?','analogWrite(9, 180);\nanalogWrite(10, 180);\nanalogWrite(11, 0);','노랑~파랑~청록~검정','빛의 가산 혼합에서 빨강과 초록을 더하면 노랑 계열이 돼요.'),
  q('세 채널을 모두 끄려면 공통 음극의 각 채널에 어떤 값을 쓸까요?','analogWrite(9, v);\nanalogWrite(10, v);\nanalogWrite(11, v);','0~128~254~255','공통 음극에서는 세 채널의 출력이 모두 LOW이면 꺼져요.'),
  q('초록 채널에만 중간 세기를 요청할 코드는요?','// 빨강과 파랑은 이미 꺼져 있어요.','analogWrite(10, 128);~analogWrite(9, 128);~analogWrite(11, 128);~digitalWrite(10, LOW);','초록을 D10에 연결했으므로 해당 핀에 중간 PWM 값을 써요.'),
  q('공통 양극으로 교체해 출력을 반전한다면 v가 255일 때 실제 인자는요?','analogWrite(9, 255 - v);','0~255~1~128','공통 양극에서는 핀의 LOW 구간에 빛이 나므로 명령을 반전해요.'));
 add('PCA9685로 PWM 채널 늘리기','Adafruit_PWMServoDriver 라이브러리로 I²C 방식의 PCA9685를 제어해요. 16개 출력 채널은 같은 주파수를 사용하고 한 주기를 4096칸으로 나눠요.',
  fill('pwm.begin();\npwm.___(500); // 전체 채널 주파수를 500Hz로 설정','setPWMFreq~setSpeed~setLed~getKey','setPWMFreq는 모듈의 PWM 주파수를 설정해요.'),
  q('어느 출력 채널을 설정할까요?','pwm.setPWM(3, 0, 1024);','3번 채널~보드 D3~0번 채널~1024번 채널','첫 인자가 출력 채널이고 뒤의 두 인자가 한 주기에서 켜고 끄는 위치예요.'),
  q('기본 비반전 출력에서 HIGH인 비율은요?','pwm.setPWM(0, 0, 1024);','25%~50%~75%~100%','4096칸 중 처음 1024칸이 HIGH라서 25%예요.'),
  q('0부터 세는 채널 중 마지막 채널을 고르세요.','pwm.setPWM(___, 0, 2048);','15~16~17~2048','채널 16개의 번호는 0부터 15까지예요.'));
 add('MAX7219에 점으로 그리기','LedControl 라이브러리로 8×8 도트 매트릭스 한 개를 제어해요. 첫 장치의 번호는 0이고 setLed에 장치, 행, 열, 켜짐 여부 순서로 전달해요.',
  q('모듈의 수는 몇 개인가요?','LedControl grid(12, 11, 10, 1);','1개~10개~11개~12개','앞 세 숫자는 데이터, 클록, 칩 선택 핀이고 마지막 숫자가 장치 수예요.'),
  fill('grid.shutdown(0, ___); // 절전 모드 해제\ngrid.setIntensity(0, 5);','false~true~HIGH~1','shutdown의 두 번째 인자를 false로 설정하면 절전 모드를 해제해요.'),
  q('0부터 셀 때 어느 위치를 켤까요?','grid.setLed(0, 2, 5, true);','2행 5열~5행 2열~0행 2열~5행 0열','첫 장치의 논리 좌표는 2행 5열이에요. 실제 보이는 방향은 모듈의 장착 방향에 따라 달라져요.'),
  q('아래 코드를 실행하면 몇 개의 점이 켜질까요?','grid.clearDisplay(0);\nfor (int i = 0; i < 8; ++i) {\n  grid.setLed(0, i, i, true);\n}','8개~7개~16개~64개','행과 열이 같은 좌표 여덟 곳을 켜면 대각선이 만들어져요.'));
 window.ARD_H={units:['입력 장치와 빛 표현','모터와 출력 장치'],lessons,labs:[
  ['NeoPixel에 메모리의 색을 실제로 전송할 메서드 이름을 채우세요.','pixels.setPixelColor(0, pixels.Color(0, 80, 0));\npixels.___();','show','show를 호출하면 준비한 색 데이터가 LED에 전달돼요.'],
  ['LedControl에서 첫 번째 매트릭스의 모든 점을 지우는 메서드 이름을 채우세요.','grid.___(0); // 첫 장치의 표시 내용 지우기','clearDisplay','clearDisplay에 장치 번호 0을 전달하면 첫 번째 화면을 지워요.']
 ]};
})();
