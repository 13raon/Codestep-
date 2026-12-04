(() => {
 const lessons=[];
 const order=[2,0,3,1,1,3,0,2,3,2,1,0,0,1,2,3];
 let ix=0;
 const q=(prompt,code,answers,why)=>{
  const choices=answers.split('~'),answer=order[ix++%order.length];
  [choices[answer],choices[0]]=[choices[0],choices[answer]];
  return {prompt,code,choices,answer,why};
 };
 const ask=(p,a,w)=>q(p,'',a,w);
 const add=(title,tip,...questions)=>lessons.push({title,tip,questions});
 const sketch=(setup,loop,head='')=>head+'void setup() {\n  '+setup.replaceAll('\n','\n  ')+'\n}\n\nvoid loop() {\n  '+loop.replaceAll('\n','\n  ')+'\n}';
 const serial='Serial.begin(9600);';
 add('푸시 버튼으로 눌림 확인하기','빈 스케치에 푸시 버튼을 끌어오세요. SIG를 a5, D2를 e5에 연결하고, 버튼 GND는 보드 GND와 이어요. 아래 예제로 실행한 뒤 버튼을 눌렀다 떼며 시리얼 모니터를 확인하세요.',
  ask('버튼 SIG가 a5에 있어요. D2를 어디에 연결해야 같은 금속 클립을 쓸까요?','e5~f5~a6~j5','a5에서 e5까지 이어진 클립을 통해 SIG가 D2에 닿아요. GND는 이 클립과 분리하세요.'),
  q('버튼을 누른 상태에서 반복해서 표시되는 숫자는요?',sketch('pinMode(2, INPUT_PULLUP);\n'+serial,'Serial.println(digitalRead(2));\ndelay(100);'),'0~1~2~100','누르면 SIG가 GND와 이어져 LOW, 즉 0이 돼요. 손을 떼면 내부 풀업이 1로 돌려놓아요.'),
  q('눌렀을 때 화면에 1을 표시하려면 어떤 비교를 넣을까요?','bool down = digitalRead(2) == ___;\nSerial.println(down ? 1 : 0);','LOW~HIGH~OUTPUT~INPUT_PULLUP','전기 신호 LOW를 눌림이라는 의미의 참으로 바꿔요.'),
  ask('배선 검사에 버튼의 GND 연결이 필요하다고 떠요. 검은 선이 위쪽 − 레일까지만 가 있어요. 무엇을 더 연결할까요?','같은 위쪽 − 레일과 보드 GND~아래쪽 − 레일과 D2~위쪽 − 레일과 보드 5V~SIG와 위쪽 − 레일','레일의 − 기호만으로는 접지가 생기지 않아요. 보드 GND까지 경로를 완성하세요.'));
 add('가변저항으로 숫자 조절하기','가변저항을 배치하고 5V와 GND를 보드의 같은 이름 단자에 각각 연결하세요. SIG는 A0에 이어요. 실행 중 가변저항 슬라이더를 양 끝으로 움직여 입력 범위를 확인하세요.',
  ask('가변저항에서 손으로 조절한 값이 전달되는 단자는요?','SIG~5V~GND~보드의 RESET','5V와 GND는 기준 양 끝이고 SIG가 위치에 따라 변하는 신호예요.'),
  q('슬라이더를 최댓값으로 옮기면 시리얼 모니터에 어떤 줄이 나타날까요?',sketch(serial,'Serial.print("dial=");\nSerial.println(analogRead(A0));\ndelay(100);'),'dial=1023~dial=255~dial=5~dial=100','가상 다이얼은 0~1023 범위예요. print 뒤의 println이 같은 줄에 숫자를 붙여요.'),
  q('SIG 선을 A2로 옮겼고 배선 검사에도 A2가 보여요. 코드는 어떻게 맞출까요?','int dial = analogRead(___);','A2~A0~2번 디지털 출력~LED_BUILTIN','신호가 도착한 아날로그 입력 이름을 써요. 전원선은 그대로 둬요.'),
  ask('슬라이더를 움직여도 값이 그대로예요. 배선 검사는 정상이고 SIG는 A0에 있어요. 코드를 보니 analogRead(A0)가 setup에만 있어요. 어떻게 고칠까요?','loop 안에서 매번 새로 읽기~delay만 없애기~A0를 OUTPUT으로 바꾸기~전원 레일을 하나로 합치기','setup에서 한 번 저장한 값은 자동으로 갱신되지 않아요.'));
 add('저항이 달린 PWM LED 밝히기','시뮬레이터의 PWM LED는 저항이 포함된 모듈이에요. SIG를 D9, GND를 보드 GND에 연결하고 실행하세요. 밝기 값을 0, 64, 255로 바꿔 가며 매번 다시 실행해 보세요.',
  ask('PWM LED 모듈을 배치했어요. 두 단자를 예제와 맞게 연결한 쌍은요?','SIG → D9, GND → 보드 GND~SIG → D9, GND → A0~SIG → GND, GND → D9~SIG → D2, GND → D9','D9가 밝기 신호를 보내고 GND가 기준이 돼요. 이 가상 모듈에는 별도 5V 단자가 없어요.'),
  q('실행 직후 외부 LED의 밝기 표시가 어떻게 될까요?',sketch('pinMode(9, OUTPUT);','analogWrite(9, 64);'),'64 / 255~9 / 255~255 / 255~0 / 255','PWM 출력값 64가 적용돼요. 보드의 내장 D13 LED는 별개예요.'),
  q('외부 LED를 가장 밝게 켜려면 두 번째 인자에 무엇을 넣을까요?','analogWrite(9, ___);','255~HIGH~9~0','analogWrite는 0부터 255까지 받아요. HIGH의 숫자값 1은 밝기 1에 해당해요.'),
  ask('내장 LED만 켜지고 D9의 외부 LED는 꺼져 있어요. 코드에 digitalWrite(LED_BUILTIN, HIGH)만 있다면요?','D9에도 analogWrite로 출력하기~D9 신호선을 5V 레일로 옮기기~시리얼 속도를 높이기~가상 버튼 누르기','LED_BUILTIN은 D13을 제어해요. 외부 모듈은 연결한 D9를 따로 제어하세요.'));
 add('조도 센서로 야간등 연결하기','조도 센서의 5V와 GND를 전원과 접지에, SIG를 A1에 이으세요. PWM LED는 SIG를 D9, GND를 공통 접지에 연결하세요. 조도 센서 야간등 예제를 실행하고 빛을 조절해 보세요.',
  ask('조도 센서 SIG와 LED SIG를 같은 클립에 꽂았어요. 독립적인 입력과 출력으로 쓰려면요?','클립을 나눠 각각 A1과 D9로 연결~둘 다 A1에 연결~둘 다 D9에 연결~두 선의 색만 바꾸기','센서가 값을 보내는 경로와 LED로 나가는 경로를 분리해요. 접지는 공유할 수 있어요.'),
  q('조도 슬라이더를 최솟값 0에 두면 LED 밝기는요?',sketch('pinMode(9, OUTPUT);','int light = analogRead(A1);\nint duty = map(light, 0, 1023, 255, 0);\nanalogWrite(9, duty);'),'255~0~1023~9','입력 최솟값 0을 출력 최댓값 255에 대응시켜 어두울수록 밝게 켜요.'),
  q('센서가 정상인지 LED와 따로 확인하려면 어떤 값을 출력할까요?','// setup에서 Serial.begin(9600) 실행\nint light = analogRead(A1);\nSerial.println(___);','light~HIGH~LED_BUILTIN~9600','원래의 센서 값이 슬라이더를 따라 움직이는지 먼저 확인해요.'),
  ask('밝을수록 LED도 더 밝아지는 효과로 바꾸려면 map의 마지막 두 인자를 어떻게 쓸까요?','0, 255~255, 0~255, 255~0, 0','출력 범위를 오름차순으로 바꾸면 조도와 LED 밝기가 같은 방향으로 변해요.'));
 add('PIR 센서로 움직임 표시하기','PIR 움직임 센서의 5V와 GND를 보드의 전원과 접지에 연결한 뒤 SIG를 D3에 이으세요. 움직임 감지등 예제를 실행하고 감지 상태를 바꿔 내장 D13 LED를 살펴보세요.',
  ask('외부 LED를 추가하지 않은 상태에서 감지 결과를 바로 확인할 곳은요?','보드의 D13 내장 LED~보드 전원 표시등~USB 커넥터~전원 레일의 + 기호','이 예제는 센서 입력을 내장 LED로 전달해요. 전원 표시등은 감지 결과가 아니에요.'),
  q('움직임을 감지하도록 전환하면 어떤 결과가 나타날까요?',sketch('pinMode(3, INPUT);\npinMode(LED_BUILTIN, OUTPUT);','digitalWrite(LED_BUILTIN, digitalRead(3));'),'내장 LED가 켜져요~내장 LED가 꺼져요~부저가 울려요~서보가 돌아요','가상 PIR은 감지 시 HIGH를 보내요. 이를 그대로 D13에 써요.'),
  q('움직임이 없을 때만 내장 LED를 켜려면요?','bool idle = digitalRead(3) == ___;\ndigitalWrite(LED_BUILTIN, idle);','LOW~HIGH~OUTPUT~INPUT_PULLUP','PIR에서 감지가 없으면 LOW예요. 이때만 idle이 참이 돼요.'),
  ask('시뮬레이터에서 감지 상태를 직접 바꾸는 이유는 무엇일까요?','주변 움직임 대신 입력 신호를 모의하려고~PC 카메라를 켜려고~실제 센서를 자동 보정하려고~보드 전압을 측정하려고','가상 PIR은 지정한 논리 입력으로 동작해요. 실제 주변 환경을 감지하지 않아요.'));
 add('HC-SR04의 두 신호선 구분하기','초음파 센서의 5V와 GND를 각각 연결하세요. TRIG는 D7, ECHO는 D8에 이어요. 초음파 거리 측정 예제를 실행하고 거리 슬라이더를 움직여 시리얼 모니터의 cm 값을 확인하세요.',
  ask('배선하기 전에 네 단자의 역할을 구분해 보세요. 보드에서 측정을 요청하는 단자는요?','TRIG~ECHO~5V~GND','TRIG로 출력 신호를 보내고 ECHO로 응답 시간을 읽어요.'),
  q('초음파 거리를 28cm로 설정했어요. 아래 코드는 시리얼에 어떤 값을 쓸까요?',sketch('pinMode(7, OUTPUT);\npinMode(8, INPUT);\n'+serial,'digitalWrite(7, LOW);\ndelayMicroseconds(2);\ndigitalWrite(7, HIGH);\ndelayMicroseconds(10);\ndigitalWrite(7, LOW);\nSerial.println(pulseIn(8, HIGH) / 58);\ndelay(150);'),'28~58~1624~0','모의 응답은 28 × 58인 1624µs예요. 58로 나눠 거리 값 28을 얻어요.'),
  q('TRIG를 D7에 그대로 두고 ECHO만 D10으로 옮겼어요. 새 입력을 읽으려면요?','pinMode(10, INPUT);\nunsigned long us = pulseIn(___, HIGH);','10~7~8~58','pulseIn에는 응답선이 실제로 연결된 핀 번호를 써요.'),
  ask('배선 검사에서 TRIG와 ECHO가 같은 핀으로 연결됐어요. 어떻게 수정할까요?','두 선을 분리해 TRIG는 D7, ECHO는 D8로 연결~두 단자를 D7에 함께 연결~TRIG만 GND로 옮기기~시리얼 속도만 바꾸기','보드가 요청을 보내는 출력과 응답을 받는 입력은 서로 다른 경로를 사용해요.'));
 add('서보 모터의 회전 확인하기','가상 서보 모터의 5V와 GND를 전원과 접지에 연결하고 SIG를 D5에 이어요. 먼저 고정 각도를 보내 그림과 각도 표시를 확인하세요. 실제 모터의 전원 요구량은 이 모의 실습에서 계산하지 않아요.',
  ask('서보 SIG를 D5에 연결했어요. 코드에서 해당 신호 핀을 정하는 문장은요?','arm.attach(5);~arm.write(5);~arm.read();~delay(5);','attach에 제어 핀을 지정하고 write에 목표 각도를 전달해요.'),
  q('실행 후 서보 모듈에 표시될 각도는요?',sketch('arm.attach(5);','arm.write(135);\ndelay(20);','#include <Servo.h>\nServo arm;\n'),'135°~5°~20°~180°','가상 서보는 write에 전달한 목표 각도를 보여 줘요.'),
  q('정지한 뒤 코드를 바꿔 정중앙을 가리키게 하려면요?','arm.write(___);','90~0~180~5','이 모의 서보에서 회전 범위 0~180도의 중앙은 90도예요.'),
  ask('다이얼로 서보 제어 예제를 실행했는데 각도가 계속 0도예요. 다이얼 쪽에서 확인할 세 연결은요?','5V, SIG → A0, GND~5V, SIG → D5, GND~TRIG, ECHO, GND~D5, D6, D7','예제에서 다이얼은 A0로 값을 보내요. D5는 서보를 제어하는 별도 출력이에요.'));
 add('피에조 부저를 눌러 울리기','버튼의 SIG는 D2, 부저의 SIG는 D6에 연결하고 두 GND는 보드 GND에 이어요. 버튼으로 부저 울리기 예제를 실행하세요. 먼저 Hz 표시를 보고 필요하면 소리를 켜세요.',
  ask('버튼과 부저를 같은 접지 레일에 연결했어요. 신호선은 어떻게 연결할까요?','버튼은 D2, 부저는 D6에 각각 연결~버튼과 부저를 D2에 함께 연결~두 SIG를 접지 레일에 연결~부저 SIG를 버튼 GND에 연결','버튼 신호는 입력으로 들어오고 부저 신호는 출력으로 나가요.'),
  q('버튼을 누른 상태에서 부저의 표시값은요?',sketch('pinMode(2, INPUT_PULLUP);\npinMode(6, OUTPUT);','if (digitalRead(2) == LOW) {\n  tone(6, 440);\n} else {\n  noTone(6);\n}'),'440 Hz~6 Hz~2 Hz~0 Hz','버튼이 LOW이면 D6에 440Hz가 설정돼요.'),
  q('버튼을 떼면 소리가 멈추도록 어떤 함수를 넣을까요?','if (digitalRead(2) == HIGH) ___(6);','noTone~tone~analogRead~millis','noTone에 현재 소리를 내는 핀 번호를 전달해요.'),
  ask('440 Hz가 표시되지만 소리는 들리지 않아요. 시뮬레이터에서 가장 먼저 확인할 설정은요?','부저의 소리 체크박스~센서의 온도~시리얼 속도~가변저항의 방향','소리 재생은 별도로 켜야 해요. 꺼져 있어도 주파수 표시는 확인할 수 있어요.'));
 add('DHT22의 두 측정값 구별하기','가상 온습도 모듈은 5V, SIG, GND 세 단자를 사용해요. SIG를 D4에 연결하고 5V와 GND도 각각 이으세요. 온도와 습도 읽기 예제에서 두 슬라이더를 하나씩 바꾸세요.',
  ask('온도와 습도를 모두 얻기 위해 데이터 신호선은 몇 개가 필요할까요?','1개~2개~3개~0개','DHT22는 한 개의 SIG 선으로 두 종류의 측정값을 전달해요.'),
  q('온도 24°C, 습도 65%로 설정했어요. 첫 번째로 출력되는 값은 무엇을 나타낼까요?',sketch(serial+'\nsensor.begin();','Serial.print(sensor.readTemperature());\nSerial.print(" C, ");\nSerial.print(sensor.readHumidity());\nSerial.println(" %");\ndelay(2000);','#include <DHT.h>\nDHT sensor(4, DHT22);\n'),'온도 24°C~습도 65%~핀 번호 4~대기 시간 2000ms','먼저 readTemperature를 호출하고 그 뒤에 readHumidity를 호출해요.'),
  q('온도는 그대로 두고 습도만 65%에서 72%로 바꿨어요. 어느 호출의 결과가 달라질까요?','float t = sensor.readTemperature();\nfloat h = sensor.readHumidity();','readHumidity()~readTemperature()~두 함수 모두~둘 다 그대로','두 슬라이더는 각각 다른 측정값을 바꿔요. 다음 측정에서 h가 72가 돼요.'),
  ask('SIG를 D4에 연결했는데 선언은 DHT sensor(3, DHT22)예요. 배선을 유지하려면요?','첫 번째 인자를 4로 변경~두 번째 인자를 4로 변경~delay를 4로 변경~시리얼 속도를 4로 변경','생성자의 첫 번째 인자가 데이터 핀이고 두 번째 인자가 센서 종류예요.'));
 add('버튼으로 다이얼 값 적용하기','가변저항 SIG는 A0, 버튼 SIG는 D2, PWM LED SIG는 D9로 연결하세요. 가변저항에는 5V도 연결하고 세 모듈의 GND는 공통 접지로 모아요. 버튼을 누른 동안만 다이얼로 밝기를 조절해 보세요.',
  ask('세 모듈을 배치했어요. 유일하게 보드 5V 단자로 가는 별도 전원선이 필요한 모듈은요?','가변저항~푸시 버튼~저항 내장 PWM LED~세 모듈 모두','이 실습의 버튼과 PWM LED에는 SIG와 GND만 있어요. 가변저항에는 5V 단자가 하나 더 있어요.'),
  q('버튼을 누르고 다이얼을 1023으로 맞추면 외부 LED의 밝기 값은요?',sketch('pinMode(2, INPUT_PULLUP);\npinMode(9, OUTPUT);','bool down = digitalRead(2) == LOW;\nint value = analogRead(A0);\nint duty = map(value, 0, 1023, 0, 255);\nanalogWrite(9, down ? duty : 0);'),'255~0~1023~2','버튼이 눌렸으므로 duty를 출력하고, 다이얼 최댓값은 밝기 255로 변환돼요.'),
  q('버튼을 놓았어요. duty가 180이어도 실제로 기록되는 값은요?','bool down = false;\nint duty = 180;\nanalogWrite(9, down ? duty : 0);','0~180~255~9','조건이 거짓일 때는 콜론 뒤의 0을 출력해 LED를 꺼요.'),
  ask('버튼을 눌러도 LED가 계속 꺼져 있어요. D9 출력 경로만 따로 시험할 코드는요?','analogWrite(9, 255);~analogRead(A0);~digitalRead(2);~Serial.begin(9600);','loop에서 조건문 대신 D9에 최댓값을 직접 보내 보세요. 켜진다면 다음으로 버튼과 다이얼 입력을 점검할 수 있어요.'));
 window.ARD_D={units:['모듈 연결 실습','모듈 조합 실습'],lessons,labs:[
  ['PWM LED의 SIG를 D9로 연결했어요. 밝기를 128로 출력할 함수 이름을 쓰세요.','void setup() { pinMode(9, OUTPUT); }\nvoid loop() { ___(9, 128); }','analogWrite','analogWrite는 PWM 핀에 0부터 255까지의 밝기 값을 지정해요.'],
  ['DHT22 모듈의 SIG를 D4에 연결했어요. 생성자에 들어갈 핀 번호를 숫자로 쓰세요.','#include <DHT.h>\nDHT sensor(___, DHT22);\nvoid setup() { sensor.begin(); }\nvoid loop() { }','4','4번 핀에서 하나의 SIG 선을 통해 온도와 습도 데이터를 읽어요.']
 ]};
})();
