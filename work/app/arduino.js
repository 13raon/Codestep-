// Classic Arduino Uno R3 (ATmega328P), Arduino AVR core.
// Reference: https://docs.arduino.cc/hardware/uno-rev3/
// https://github.com/arduino/ArduinoCore-avr/tree/master/variants/standard
// https://github.com/arduino/ArduinoCore-avr/tree/master/cores/arduino
// https://github.com/arduino/ArduinoCore-avr/tree/master/libraries/Wire
(() => {
 const basic = window.COURSES.arduino = [];
 const advanced = window.ADVANCED.arduino = {
  units:['멈추지 않는 상태 머신','인터럽트와 I²C 통신'], lessons:[], labs:[]
 };
 let list = basic, seq=0;
 function q(prompt,code,options,why){
  const choices=options.split('~');
  const answer=[1,3,0,2,3,1,2,0,0,2,3,1,2,0,1,3][seq++%16];
  [choices[0],choices[answer]]=[choices[answer],choices[0]];
  return {prompt,code,choices,answer,why};
 }
 const ask=(prompt,options,why)=>q(prompt,'',options,why);
 const blank=(code,options,why)=>q('빈칸에 들어갈 코드를 고르세요.',code,options,why);
 const add=(title,tip,...questions)=>list.push({title,tip,questions});
 // 1. 첫 스케치와 LED
 add('우노 R3와 첫 스케치','아두이노 프로그램을 스케치라고 불러요. 이 과정은 고전형 Uno R3 기준이에요. 예제에서는 필요한 코드 일부만 보여 줘요.',
  ask('스케치를 보드에 올린 뒤 명령을 실행하는 부품은 무엇일까요?','마이크로컨트롤러~USB 케이블~리셋 버튼~전원 표시등','우노 R3에서는 ATmega328P가 저장된 프로그램을 실행해요.'),
  ask('아두이노 스케치의 기본 파일 확장자는요?','.ino~.png~.csv~.html','아두이노 IDE는 보통 .ino 파일에 스케치를 저장해요.'),
  ask('코드를 보드로 보내지 않고 문법 오류를 먼저 찾으려면 IDE에서 무엇을 할까요?','검증 및 컴파일~시리얼 모니터 열기~들여쓰기 변경~보드 리셋','검증은 코드를 컴파일해 오류를 알려 줘요.'),
  ask('새로 만든 스케치를 실제 보드에 저장하려면 어떤 동작이 필요할까요?','올바른 보드와 포트를 선택한 뒤 업로드~파일 이름 변경~시리얼 창 닫기~자동 정렬','업로드가 성공하면 보드에서 새 스케치를 실행할 수 있어요.'));
 add('한 번 설정하고 계속 반복하기','전원을 켜거나 리셋하면 setup()이 한 번 실행되고, 이후 loop()가 반복 호출돼요.',
  blank('void ___() { /* 시작 시 한 번 */ }','setup~loop~startLoop~repeat','초기 설정은 setup에 두세요.'),
  blank('void ___() { /* 계속 반복 */ }','loop~setup~reboot~again','loop가 끝나면 다시 loop가 호출돼요.'),
  q('loop가 세 번 끝났을 때 n은 얼마일까요?','int n = 0;\nvoid setup() { n = 5; }\nvoid loop() { ++n; }','8~5~3~6','전역 변수 n은 setup에서 5가 되고 매번 1씩 커져요.'),
  ask('실행 중 리셋 버튼을 누르면 어떤 일이 일어날까요?','초기화 후 setup부터 다시 실행~loop만 한 번 실행~스케치 영구 삭제~전원이 영구 차단','리셋하면 프로그램이 처음부터 다시 시작돼요.'));
 add('출력 핀 준비하기','pinMode(핀, OUTPUT)으로 핀을 출력용으로 설정해요. 우노 R3의 내장 LED는 LED_BUILTIN, 즉 디지털 13번이에요.',
  blank('pinMode(LED_BUILTIN, ___); // 출력','OUTPUT~INPUT~INPUT_PULLUP~READ','OUTPUT은 보드가 핀의 논리 상태를 정하는 모드예요.'),
  ask('우노 R3의 내장 LED가 연결된 디지털 핀 번호는요?','13~0~5~9','우노 R3에서 LED_BUILTIN은 13으로 정의돼요.'),
  q('핀 번호로 전달되는 값은 얼마일까요?','const int led = 9;\npinMode(led, OUTPUT);','9~13~0~1','led는 숫자 9에 붙인 이름이에요.'),
  ask('전원을 켠 뒤 한 번만 출력 모드를 지정하려면 어디에 적을까요?','setup() 안~loop() 마지막~주석 안~문자열 안','고정된 핀의 초기 모드는 setup에서 한 번 정하면 돼요.'));
 add('내장 LED 켜고 끄기','핀을 출력으로 설정한 뒤 digitalWrite(LED_BUILTIN, HIGH)로 내장 LED를 켜고 LOW로 꺼요.',
  blank('___(LED_BUILTIN, HIGH); // 내장 LED 켜기','digitalWrite~digitalRead~analogRead~pinMode','digitalWrite는 디지털 핀의 논리 상태를 설정해요.'),
  blank('digitalWrite(LED_BUILTIN, ___); // 끄기','LOW~HIGH~INPUT_PULLUP~255','우노 R3의 내장 LED는 LOW에서 꺼져요.'),
  q('출력으로 설정한 내장 LED의 최종 상태는요?','digitalWrite(LED_BUILTIN, LOW);\ndigitalWrite(LED_BUILTIN, HIGH);','켜짐~꺼짐~자동 점멸~절반 밝기','다음 출력 명령이 올 때까지 마지막 HIGH가 유지돼요.'),
  q('내장 LED를 출력으로 설정한 상태예요. 아래 코드를 실행하면요?','bool on = false;\ndigitalWrite(LED_BUILTIN, on ? HIGH : LOW);','꺼짐~켜짐~1초마다 점멸~코드가 컴파일되지 않음','조건이 거짓이므로 콜론 뒤의 LOW가 선택돼요.'));
 add('깜빡임의 주기','delay는 밀리초 단위로 다음 코드의 진행을 늦춰요. 한 번의 점멸 주기는 켜진 시간과 꺼진 시간을 더한 값이에요.',
  q('다음 대기 시간은 몇 초일까요?','delay(1500);','1.5초~15초~150초~0.15초','1초는 1,000밀리초예요.'),
  blank('delay(___); // 0.25초 대기','250~25~2500~4','0.25초에 1,000을 곱하면 250밀리초예요.'),
  q('실행 오차를 무시할 때 한 주기는 얼마일까요?','digitalWrite(13, HIGH); delay(200);\ndigitalWrite(13, LOW);  delay(800);','1초~0.2초~0.8초~2초','켜진 200ms와 꺼진 800ms를 더해요.'),
  q('한 주기 중 LED가 켜진 비율은요?','digitalWrite(13, HIGH); delay(100);\ndigitalWrite(13, LOW);  delay(300);','25%~50%~75%~100%','전체 400ms 중 100ms가 켜진 상태예요.'));
 // 2. 버튼과 디지털 입력
 add('입력 핀 읽기','digitalRead(핀)은 HIGH 또는 LOW를 돌려줘요. 입력은 외부 신호를 읽을 때 사용해요.',
  blank('pinMode(2, ___); // 내부 풀업 없이 입력','INPUT~OUTPUT~INPUT_PULLUP~PWM','일반 입력 모드는 INPUT이에요.'),
  blank('int state = ___(2); // 디지털 입력 읽기','digitalRead~digitalWrite~pinMode~delay','digitalRead 한 번으로 현재 논리 상태를 읽어요.'),
  q('2번 핀이 HIGH라면 on은 어떤 값일까요?','bool on = digitalRead(2) == HIGH;','true~false~2~13','입력이 HIGH이므로 비교 결과가 참이에요.'),
  ask('아무 신호도 연결하지 않은 일반 입력 핀의 문제는요?','읽는 값이 불안정할 수 있음~항상 HIGH~항상 LOW~보드 리셋이 필수','입력이 떠 있으면 주변 잡음의 영향을 받아요.'));
 add('내부 풀업과 버튼','버튼을 2번 핀과 GND 사이에 연결하고 INPUT_PULLUP을 사용하면 손을 뗐을 때 HIGH, 눌렀을 때 LOW예요.',
  blank('pinMode(2, ___); // 내부 풀업 켜기','INPUT_PULLUP~INPUT~OUTPUT~PULLDOWN','INPUT_PULLUP은 내부 풀업 저항을 활성화해요.'),
  ask('내부 풀업을 켜고 GND 쪽 버튼을 놓으면 어떤 입력을 읽을까요?','HIGH~LOW~항상 512~항상 -1','버튼이 열리면 풀업이 입력을 HIGH로 유지해요.'),
  ask('같은 구성에서 버튼을 눌러 핀과 GND가 연결되면요?','LOW~HIGH~항상 1023~핀 번호 2','입력이 접지에 연결되므로 LOW를 읽어요.'),
  blank('pinMode(2, INPUT_PULLUP);\nbool pressed = digitalRead(2) == ___; // 누르면 참','LOW~HIGH~2~255','버튼을 GND에 연결한 풀업 입력은 LOW가 눌림이에요.'));
 add('버튼으로 LED 제어하기','눌림을 bool로 바꿔 두면 회로의 논리와 LED 동작을 나눠서 생각할 수 있어요.',
  q('pressed가 true일 때 출력은요?','digitalWrite(13, pressed ? HIGH : LOW);','HIGH~LOW~입력 모드~아무 변화도 보장할 수 없음','삼항 연산자는 참이면 물음표 다음 값을 선택해요.'),
  q('버튼을 놓아 pressed가 false예요. 내장 LED는 어떻게 될까요?','if (pressed) digitalWrite(13, LOW);\nelse digitalWrite(13, HIGH);','켜짐~꺼짐~반복 점멸~자동 리셋','else가 실행되어 HIGH를 출력해요.'),
  q('한 번 켜진 출력이 버튼을 놓아도 계속 켜져 있는 이유는요?','if (pressed) digitalWrite(13, HIGH);','놓았을 때 LOW를 쓰는 코드가 없음~if는 한 번만 실행됨~HIGH가 전원을 끔~버튼은 값을 저장함','조건이 거짓이면 기존 출력이 유지돼요.'),
  blank('bool pressed = true;\nbool released = ___pressed; // 반대 상태','!~&~+~++','논리 부정 연산자 !는 참과 거짓을 뒤집어요.'));
 add('누른 순간 찾기','현재 상태와 이전 상태를 비교하면 버튼을 길게 눌러도 처음 누른 순간을 구분할 수 있어요. 여기서는 접점 튐이 없다고 가정해요.',
  q('언제 count가 증가하나요?','if (pressed && !prev) ++count;','놓았다가 누른 순간~계속 누르는 동안 매번~눌렀다가 놓은 순간~계속 놓은 동안 매번','현재는 눌림, 직전은 놓임이어야 해요.'),
  q('초기 prev가 false예요. 아래 입력에서 눌림 시작은 몇 번일까요?','false → true → true → false → true','2번~1번~3번~5번','false에서 true로 바뀌는 순간이 두 번이에요.'),
  q('다음 반복에서 비교할 수 있도록 마지막에 무엇을 저장하나요?','if (pressed && !prev) ++count;\n___;','prev = pressed~pressed = prev~prev = false~count = 0','비교를 끝낸 뒤 현재 값을 다음 반복의 이전 값으로 보관해요.'),
  q('이 코드가 놓는 순간을 감지하는 이유는요?','if (!pressed && prev) ++releases;','직전은 눌림이고 지금은 놓임~직전과 지금 모두 눌림~지금은 반드시 눌림~두 값이 모두 거짓','이전 true에서 현재 false로 바뀌는 조건이에요.'));
 add('누를 때마다 반전하기','LED 상태를 반복 사이에 보관하고, 눌림 시작을 감지했을 때만 상태를 반전하세요.',
  blank('if (justPressed) on = ___on; // 반전','!~+~&~++','!on을 대입하면 true와 false가 번갈아 나와요.'),
  q('처음 꺼진 LED를 서로 다른 세 번의 눌림마다 반전하면요?','bool on = false;\nfor (int i = 0; i < 3; ++i) on = !on;','켜짐~꺼짐~일정하게 점멸~결과를 정할 수 없음','홀수 번 반전하면 처음과 반대예요.'),
  q('매번 함수에 들어올 때 초기화되지 않도록 빈칸을 채우세요.','void loop() {\n  ___ bool on = false;\n  if (justPressed()) on = !on;\n}','static~const~unsigned~return','지역 static 변수는 함수 호출이 끝나도 값을 유지해요.'),
  ask('한 번 눌렀는데 접점이 여러 번 붙고 떨어져요. 필요한 처리는요?','디바운싱~PWM 해상도 변경~포트 이름 변경~매번 보드 리셋','짧은 흔들림이 가라앉은 뒤 안정된 상태만 반영해요.'));
 // 3. 센서와 PWM
 add('아날로그 입력과 ADC','우노 R3의 10비트 ADC는 입력 전압을 0부터 1023 사이의 정수로 바꿔요. 기준 전압은 측정 범위를 결정해요.',
  blank('int raw = ___(A0); // 아날로그 입력','analogRead~digitalRead~analogWrite~digitalWrite','analogRead는 ADC로 측정한 값을 반환해요.'),
  ask('우노 R3의 10비트 ADC가 구분하는 값은 모두 몇 개인가요?','1024개~1023개~256개~10개','2의 10제곱은 1024예요. 0도 한 단계로 세요.'),
  ask('우노 R3에서 analogRead가 반환할 수 있는 가장 큰 값은요?','1023~1024~255~4095','10비트 부호 없는 범위의 최댓값은 1023이에요.'),
  q('다음 식으로 추정한 전압은 약 몇 V일까요?','int raw = 512;\nfloat volts = raw * 5.0 / 1023.0;','2.50 V~5.00 V~0.50 V~512 V','기준 전압을 5V로 가정한 근삿값이에요. 512는 전체 범위의 약 절반이에요.'));
 add('경계값 판단하기','센서의 숫자를 기준값과 비교해 상태로 바꿔요. 기준값과 정확히 같은 경우를 꼭 확인하세요.',
  q('raw가 600일 때 high는 어떤 값일까요?','bool high = raw > 600;','false~true~600~601','>는 같은 값을 포함하지 않아요.'),
  blank('bool high = raw ___ 600; // 600 이상','>=~>~<=~!=','>=는 경계값을 포함해요.'),
  q('측정값 430은 어느 구간일까요?','if (raw < 200) low();\nelse if (raw < 500) mid();\nelse high();','mid~low~high~아무 곳도 아님','430은 200 이상이고 500 미만이에요.'),
  ask('값이 499와 501을 오가며 LED가 떨려요. 켜고 끄는 기준을 어떻게 나눌까요?','520 이상에서 켜고 480 이하에서 끄기~500 이상에서 켜고 500 미만에서 끄기~읽을 때마다 반전~모든 값을 0으로 저장','두 경계 사이에서는 이전 상태를 유지해 불필요한 반전을 줄여요.'));
 add('PWM으로 밝기 바꾸기','우노 R3의 PWM 핀은 3, 5, 6, 9, 10, 11번이에요. analogWrite의 0부터 255는 출력이 HIGH인 시간의 비율을 정해요.',
  ask('다음 중 우노 R3에서 하드웨어 PWM을 지원하는 핀은요?','9번~2번~4번~13번','9번은 우노 R3의 PWM 출력 핀이에요.'),
  blank('___(9, 128); // PWM 출력','analogWrite~analogRead~digitalRead~delay','analogWrite로 PWM 출력 비율을 바꿔요.'),
  q('이때 9번 출력이 HIGH인 시간의 비율은 대략 얼마일까요?','analogWrite(9, 128);','50%~0%~100%~128%','128은 0에서 255까지의 설정 범위에서 거의 중간이에요.'),
  q('9번 핀에서 항상 HIGH가 나오도록 하려면요?','analogWrite(9, ___);','255~0~127~1','255는 최대 출력이고 0은 꺼진 상태예요.'));
 add('센서 범위 변환하기','map(값, 입력 최솟값, 입력 최댓값, 출력 시작, 출력 끝)은 정수 범위를 바꿔요. 범위를 벗어난 입력은 자동으로 제한하지 않아요.',
  q('입력 범위의 마지막 값은 어디로 변환될까요?','map(1023, 0, 1023, 0, 255)','255~1023~0~256','1023은 입력의 끝이므로 출력의 끝인 255가 돼요.'),
  q('입력값이 증가할수록 출력은 어떻게 되나요?','map(raw, 0, 1023, 255, 0)','감소하거나 같은 값 유지~항상 증가~항상 255~항상 오류','출력 구간을 거꾸로 주면 큰 입력이 더 작은 출력으로 변환돼요.'),
  q('계산 결과는 얼마일까요?','map(50, 0, 100, 0, 255)','127~127.5~128~50','정수 연산에서 소수 부분이 버려져요.'),
  q('범위를 제한한 결과는 얼마일까요?','constrain(310, 0, 255)','255~310~0~55','constrain은 상한보다 큰 값을 상한으로 바꿔요.'));
 add('센서값 평균 내기','여러 측정값을 합한 뒤 개수로 나누면 순간적인 흔들림을 줄일 수 있어요. 누적 합은 충분히 큰 자료형에 보관하세요.',
  q('세 측정값의 산술평균은요?','(100 + 130 + 100) / 3','110~100~130~330','합계 330을 3으로 나눠요.'),
  q('analogRead를 몇 회 호출할까요?','long total = 0;\nfor (int i = 0; i < 8; ++i)\n  total += analogRead(A0);','8회~7회~9회~1회','i가 0부터 7까지 변해요.'),
  ask('우노 R3에서 ADC 값 100개의 합이 최대 102300이에요. 다음 중 안전한 누적 자료형은요?','long~int~byte~bool','우노 R3의 int는 16비트, long은 32비트예요.'),
  q('소수점까지 평균을 구하는 식을 고르세요.','long total = 11; // 측정 4회','total / 4.0~total / 4~(int)(total / 4)~total % 4','4.0으로 나누면 실수 연산으로 2.75가 돼요.'));
 // 4. 시리얼 통신과 시간
 add('시리얼 모니터 시작하기','setup에서 Serial.begin으로 통신 속도를 정하고, 우노 R3에 연결한 시리얼 모니터에서도 같은 속도를 선택해요.',
  blank('Serial.___(9600); // 통신 시작','begin~read~println~available','begin은 시리얼 통신을 초기화해요.'),
  q('시리얼 모니터에서 선택할 속도는요?','Serial.begin(115200);','115200~9600~1152~57600','송신과 수신 속도가 일치해야 문자가 올바르게 표시돼요.'),
  ask('속도를 정하는 초기화 코드를 한 번만 실행하려면 어디에 둘까요?','setup()~loop()의 매 반복~센서의 반환값~주석','일반적으로 초기화는 setup에 두고 송수신은 loop에서 처리해요.'),
  ask('우노 R3에서 기본 하드웨어 시리얼의 RX와 TX에 쓰이는 디지털 핀은요?','0번과 1번~2번과 3번~9번과 10번~12번과 13번','0번은 RX, 1번은 TX라 시리얼 통신 중 다른 용도로 쓰면 충돌할 수 있어요.'));
 add('측정값 출력하기','Serial.print는 같은 줄에 이어 쓰고 Serial.println은 출력 끝에 줄바꿈을 추가해요.',
  q('첫 줄에 어떤 내용이 보일까요?','Serial.print("A=");\nSerial.println(17);','A=17~A= 17~17A=~A=','print는 자동으로 공백이나 줄바꿈을 넣지 않아요.'),
  blank('Serial.___(raw); // 숫자 출력 뒤 줄바꿈','println~print~read~begin','println은 출력 후 다음 줄로 넘어가요.'),
  q('첫 줄에 표시되는 문자열은요?','int raw = 240;\nSerial.println("raw");','raw~240~raw240~0','따옴표 안의 단어는 변수 대신 글자로 출력돼요.'),
  q('시리얼 모니터에 출력되는 수는요?','int raw = 240;\nSerial.println(raw / 2);','120~240~2~480','괄호 안의 식을 먼저 계산한 뒤 결과를 출력해요.'));
 add('문자 명령 읽기','Serial.available()로 수신 버퍼의 바이트 수를 확인하세요. Serial.read()는 한 바이트를 꺼내며 데이터가 없으면 -1을 돌려줘요.',
  blank('if (Serial.___() > 0) {\n  int c = Serial.read();\n}','available~begin~println~clear','available은 대기 중인 바이트 수를 반환해요.'),
  q('수신 버퍼에 아무것도 없을 때 반환값은요?','int c = Serial.read();','-1~0~1~255','int로 받으면 데이터 없음과 정상적인 바이트 값을 구별할 수 있어요.'),
  q('문자 1을 보냈을 때 참이 되는 비교는요?','int c = Serial.read();',"c == '1'~c == 1~c == 0~c == -1",'문자 1의 ASCII 코드는 49로 정수 1과 달라요.'),
  q('추가 수신이 없으면 남은 바이트 수는요?','// 버퍼에 ASCII 문자 A, B, C가 있음\nSerial.read();\nSerial.read();\nSerial.println(Serial.available());','1~0~2~3','두 바이트를 꺼냈으므로 C 한 바이트가 남아요.'));
 add('경과 시간 재기','millis()는 프로그램이 시작된 이후의 밀리초를 unsigned long으로 돌려줘요. 현재 시각에서 이전 시각을 빼면 경과 시간을 구할 수 있어요.',
  blank('unsigned long now = ___(); // 시작 후 밀리초','millis~micros~delay~loop','millis는 밀리초, micros는 마이크로초 단위예요.'),
  q('경과 시간은 몇 밀리초일까요?','unsigned long last = 950;\nunsigned long now = 1200;\nSerial.println(now - last);','250~2150~950~1200','현재 1200에서 이전 950을 빼요.'),
  ask('우노 R3에서 millis의 반환값을 그대로 담기에 알맞은 자료형은요?','unsigned long~int~byte~bool','millis는 32비트 부호 없는 정수를 반환해요.'),
  q('조건이 처음 참이 될 수 있는 now는요?','unsigned long last = 100;\nif (now - last >= 500UL) sample();\n// now는 100부터 증가해요.','600~500~599~100','100에서 500밀리초가 지나면 600이에요.'));
 add('주기적으로 센서 기록하기','오래 기다리는 대신 loop에서 경과 시간을 확인하면 기록 사이에도 버튼을 읽을 수 있어요. 기록할 때 기준 시각도 갱신하세요.',
  ask('delay(2000) 중 같은 loop의 다음 버튼 읽기는 언제 진행되나요?','약 2초 대기가 끝난 후~바로 동시에~반드시 2분 뒤~리셋 이후에만','delay를 쓰면 다음 문장으로 넘어가기 전까지 기다려요.'),
  blank('if (now - last >= 1000UL) {\n  last = ___; // 지금부터 다시 측정\n  Serial.println(analogRead(A0));\n}','now~0~last~1000','현재 시각을 기록해야 다음 1초를 새로 셀 수 있어요.'),
  q('last가 0이고 now가 240이면 이 블록은 실행될까요?','if (now - last >= 250UL) logData();','아니요~예, 1회~예, 2회~예, 240회','240밀리초만 지났으므로 10밀리초가 더 필요해요.'),
  ask('센서 기록 주기와 무관하게 매 반복마다 버튼을 확인하려면요?','주기 조건문 바깥에서 버튼 읽기~기록할 때만 버튼 읽기~버튼을 setup에서 한 번만 읽기~기록 뒤 10초 대기','주기 조건문은 기록만 제한하고 버튼 검사는 매번 실행되게 해요.'));
 LABS.arduino=[
  ['우노 R3의 내장 LED를 가리키는 표준 상수 이름을 쓰세요.','pinMode(___, OUTPUT);','LED_BUILTIN','보드 정의에 있는 LED_BUILTIN은 우노 R3에서 13번을 뜻해요.'],
  ['2번 핀과 GND 사이의 버튼에 내부 풀업을 사용하도록 입력 모드를 채우세요.','pinMode(2, ___);','INPUT_PULLUP','버튼을 놓으면 HIGH, 누르면 LOW가 돼요.'],
  ['10비트 측정값을 8비트 PWM 범위에 맞추도록 변환 함수 이름을 채우세요.','int duty = ___(analogRead(A0), 0, 1023, 0, 255);\nanalogWrite(9, duty);','map','map은 입력 구간의 위치를 새 출력 구간에 대응시켜요.'],
  ['프로그램 시작 후의 밀리초를 읽는 함수 이름을 입력하세요.','unsigned long now = ___();\nif (now - last >= 500UL) {\n  last = now;\n  Serial.println(analogRead(A0));\n}','millis','millis로 시각만 읽으면 다른 코드를 멈추지 않고 주기를 검사할 수 있어요.']
 ];
 // 5. 멈추지 않는 상태 머신
 list=advanced.lessons;
 add('시간 카운터가 한 바퀴 돌 때','우노 R3에서 millis는 32비트 unsigned long이에요. 최대값 뒤에 0으로 돌아가도 한 바퀴 안의 경과 시간은 부호 없는 뺄셈으로 구할 수 있어요.',
  ask('32비트 unsigned long의 최댓값에서 1을 더하면요?','0~1~-1~최댓값 유지','부호 없는 연산은 2의 32제곱을 기준으로 순환해요.'),
  q('우노 R3에서 이 경과 시간은요?','unsigned long last = 4294967294UL;\nunsigned long now = 3UL;\nSerial.println(now - last);','5~4~3~-5','최댓값 직전부터 0까지 두 번, 0부터 3까지 세 번 증가했어요.'),
  q('시각이 한 바퀴 도는 구간에서 경과 시간을 확인할 식은요?','// now, last는 unsigned long, 간격은 100ms','now - last >= 100UL~now >= last + 100UL~now == 100UL~now > last','먼저 두 시각을 빼면 최댓값에서 0을 넘는 구간도 처리할 수 있어요.'),
  ask('millis만으로 지난 시간을 구할 때 기준 시각을 갱신하지 않고 한 바퀴 이상 기다리면요?','몇 바퀴 돌았는지 알 수 없음~자동으로 64비트로 확장~항상 시간이 두 배로 표시~시계가 멈춤','남은 나머지만으로 전체 순환 횟수를 복원할 수 없어요.'));
 add('주기와 지연 구분하기','last = now는 실행 시점부터 다음 간격을 세고 last += period는 원래 예정 시각을 기준으로 주기를 유지해요.',
  q('처리가 밀려 112ms에 실행됐어요. 다음 기준 시각은요?','unsigned long last = 0, now = 112;\nif (now - last >= 100) last = now;','112~100~12~212','실제로 처리한 시각을 저장해요.'),
  q('다음에 예정된 실행 시각은 몇 ms일까요?','unsigned long last = 0, now = 112;\nif (now - last >= 100) last += 100;\n// 다음에도 100ms 간격','200~212~112~100','last를 100으로 맞췄으므로 다음 기준은 200이에요.'),
  q('처리 중 now가 변하지 않는다면 tick 호출 횟수는요?','unsigned long now = 350, last = 0;\nwhile (now - last >= 100) {\n  last += 100; tick();\n}','3회~1회~4회~무한 반복','기준이 100, 200, 300으로 바뀐 뒤 차이가 50이 돼요.'),
  ask('밀린 작업이 매우 많을 때 버튼 응답도 유지하려면 어떤 설계가 나을까요?','반복 한 번당 따라잡을 횟수에 상한 두기~밀린 작업을 무조건 모두 처리한 뒤 버튼 읽기~시작할 때만 버튼 읽기~주기를 0으로 설정','한 작업이 모든 실행 시간을 쓰지 않도록 처리량을 제한해요.'));
 add('상태와 전이 설계하기','지금 어떤 동작을 하는지 enum으로 나타내고, 이벤트가 발생할 때만 다음 상태로 옮겨요.',
  blank('___ class Mode { Idle, Blink }; // 범위가 있는 열거형','enum~switch~return~while','enum class는 상태 이름을 Mode 안에 묶어 줘요.'),
  q('초기 상태에서 버튼을 한 번 누르면요?','Mode m = Mode::Idle;\nif (pressed) m = Mode::Blink;\n// pressed는 true','Mode::Blink~Mode::Idle~두 상태가 동시에 됨~형식 오류','참인 조건이 새 열거형 값을 대입해요.'),
  q('Idle일 때 Blink로 바꾼 뒤 바로 다음 case로 넘어가지 않도록 하려면요?','switch (m) {\n case Mode::Idle: m = Mode::Blink; ___;\n case Mode::Blink: m = Mode::Idle; break;\n}','break~fallthrough~default~case','break는 switch에서 빠져나오므로 다음 case가 이어서 실행되지 않아요.'),
  ask('Blink 상태로 바뀐 뒤 3초가 지나면 멈추도록 하려면 진입 시 무엇을 보관할까요?','진입한 시각~다음에 읽을 문자~보드 이름~LED 핀의 모드만','진입 시각을 한 번 저장한 후 현재 시각과의 차이를 검사하세요.'));
 add('버튼 접점 튐 걸러내기','원시 입력이 달라질 때마다 바뀐 시각을 저장해요. 같은 입력이 충분히 오래 유지되면 안정된 상태로 인정하세요.',
  q('마지막 변화가 14ms일 때 20ms 동안 안정된 최초 시각은요?','if (now - changedAt >= 20UL) stable = raw;','34ms~20ms~14ms~33ms','마지막 변화 시각 14에 20을 더해요.'),
  q('0ms, 4ms, 9ms에 입력이 바뀌었어요. 25ms일 때 마지막 변화 이후 경과 시간은요?','if (raw != lastRaw) {\n  lastRaw = raw; changedAt = now;\n}','16ms~25ms~21ms~9ms','마지막 변화가 일어난 9ms부터 다시 세요.'),
  q('아래 코드는 왜 안정 시간을 채우지 못할까요?','changedAt = now;\nif (now - changedAt >= 20) stable = raw;','매번 기준을 현재 시각으로 덮어씀~20이 음수라서~millis가 초 단위라서~stable이 항상 참이라서','검사 직전 기준을 갱신하면 차이는 늘 0이에요.'),
  q('안정된 상태가 실제로 바뀔 때만 이벤트를 만들 조건은요?','if (now - changedAt >= 20 && ___) {\n  stable = raw; emitEvent();\n}','raw != stable~raw == stable~now == changedAt~false','시간 조건과 상태 변화 조건을 함께 검사해야 중복 이벤트가 없어요.'));
 add('독립적인 두 작업 돌리기','센서와 화면 갱신 주기가 다르면 각자의 기준 시각을 따로 보관하고, 독립된 if 두 개로 검사하세요.',
  q('now가 1000이고 두 기준이 0일 때 어떤 함수가 실행될까요?','if (now - a >= 100) sample();\nif (now - b >= 500) display();','둘 다 실행~sample만 실행~display만 실행~둘 다 실행 안 함','두 조건은 서로 독립적이며 모두 참이에요.'),
  q('두 조건이 모두 참일 때 여기서 빠지는 작업은요?','if (dueA) sample();\nelse if (dueB) display();','display~sample~둘 다 빠짐~빠지는 작업 없음','첫 조건이 참이면 else if는 검사하지 않아요.'),
  q('주기가 100ms와 250ms이고 0ms부터 시간을 세요. 처음으로 두 작업의 예정 시각이 겹치는 양수 시각은요?','a += 100;  // 센서 주기\nb += 250;  // 화면 주기','500ms~250ms~350ms~1000ms','100과 250의 최소공배수는 500이에요.'),
  ask('센서를 읽는 함수가 300ms 동안 기다리면 독립된 if를 사용해도 왜 화면이 늦어질까요?','함수가 돌아와야 다음 문장을 실행함~if가 새 스레드를 생성함~센서가 자동으로 화면을 끔~두 기준 시각이 자동 합쳐짐','긴 작업도 시작과 완료 확인으로 나눠야 다른 작업에 실행 기회가 생겨요.'));
 // 6. 인터럽트와 I²C 통신
 add('외부 인터럽트 등록하기','우노 R3에서 attachInterrupt에 사용할 수 있는 외부 인터럽트 핀은 2번과 3번이에요. 핀 번호는 digitalPinToInterrupt로 변환해요.',
  ask('우노 R3에서 attachInterrupt를 지원하는 디지털 핀 쌍은요?','2와 3~0과 1~9와 10~12와 13','표준 우노 R3의 외부 인터럽트 두 개는 D2와 D3에 연결돼요.'),
  blank('attachInterrupt(___(2), onEdge, RISING);','digitalPinToInterrupt~digitalRead~analogRead~millis','digitalPinToInterrupt는 보드에 맞는 인터럽트 번호를 반환해요.'),
  q('입력이 HIGH에서 LOW로 변할 때만 호출하려면요?','attachInterrupt(digitalPinToInterrupt(2), onEdge, ___);','FALLING~RISING~CHANGE~LOW','FALLING은 하강 에지예요. LOW는 낮은 레벨이 유지될 때도 동작할 수 있어요.'),
  q('등록하면서 즉시 호출하지 않고 함수를 전달하려면요?','void onEdge() { }\n// setup 안에서\nattachInterrupt(digitalPinToInterrupt(3), ___, CHANGE);','onEdge~onEdge()~void onEdge()~return onEdge','함수 이름을 넘기면 이벤트가 발생할 때 호출돼요.'));
 add('짧은 인터럽트 처리기','인터럽트 처리기에서는 최소한의 정보만 남기고, 출력이나 오래 걸리는 작업은 loop에서 처리하세요.',
  blank('___ bool pending = false; // 처리기와 loop가 공유\nvoid onEdge() { pending = true; }','volatile~const~return~switch','volatile은 코드 흐름 밖에서도 값이 바뀔 수 있음을 컴파일러에 알려요.'),
  ask('인터럽트 처리기에서 적합한 동작은요?','이벤트 플래그 설정~1초간 delay~큰 문장을 계속 시리얼로 출력~버튼을 놓을 때까지 무한 대기','짧게 기록하고 빠르게 돌아와야 다른 처리의 지연을 줄일 수 있어요.'),
  q('loop가 플래그를 읽기 전에 세 번 호출됐다면 플래그만으로 알 수 있는 것은요?','void onEdge() { pending = true; }','최소 한 번 발생함~정확한 발생 횟수~발생한 시각 전부~평균 간격','bool 하나는 여러 이벤트를 한 상태로 합쳐요.'),
  ask('우노 R3 인터럽트 처리기 안에서 millis가 계속 갱신되길 기대하면 안 되는 이유는요?','시간 갱신도 별도 인터럽트에 의존함~밀리초가 실수라서~시리얼 속도가 느려서~핀 2만 타이머라서','일반적인 AVR 처리기 실행 중에는 다른 인터럽트 처리가 지연돼요.'));
 add('공유 값의 일관성 지키기','8비트 AVR에서는 32비트 값을 여러 번에 나눠 읽어요. volatile만으로는 읽는 도중 값이 바뀌는 문제를 막을 수 없어요.',
  q('이 값을 loop에서 읽을 때 주의할 점은요?','volatile unsigned long count = 0;\nvoid onEdge() { ++count; }','여러 바이트를 읽는 도중 갱신될 수 있음~volatile이면 언제나 원자적임~무조건 0으로 읽힘~부동소수점 오차만 발생','32비트 읽기가 단일 명령으로 끝나지 않을 수 있어요.'),
  ask('이전에 인터럽트가 켜져 있었음을 아는 loop에서 짧은 복사 구간을 보호할 순서는요?','noInterrupts → 복사 → interrupts~복사 → noInterrupts → interrupts~interrupts → 복사 → interrupts~복사 → delay → 복사','복사하는 동안 이벤트 처리기가 값을 바꾸지 않게 해요.'),
  q('보호 구간을 줄이려면 어느 동작을 밖으로 옮길까요?','noInterrupts();\ncopy = count;\nSerial.println(copy);\ninterrupts();','Serial.println(copy)~copy = count~noInterrupts만 삭제~interrupts만 삭제','지역 복사본을 확보했다면 출력은 인터럽트 복구 후에 해요.'),
  ask('진입 전 인터럽트 상태가 불확실할 때 AVR의 ATOMIC_BLOCK에서 이전 상태를 복원하는 옵션은요?','ATOMIC_RESTORESTATE~ATOMIC_FORCEON~INPUT_PULLUP~CHANGE','util/atomic.h의 ATOMIC_RESTORESTATE는 진입 직전 상태를 복원해요.'));
 add('I²C 버스 이해하기','Wire 라이브러리로 I²C 장치와 통신해요. 우노 R3에서 SDA는 A4, SCL은 A5와 같은 신호선이에요.',
  ask('I²C의 데이터 신호와 클록 신호를 순서대로 고르면요?','SDA, SCL~SCL, SDA~RX, TX~MOSI, SS','SDA는 데이터, SCL은 클록을 전달해요.'),
  ask('우노 R3에서 SDA와 SCL에 해당하는 아날로그 핀은 순서대로 무엇인가요?','A4, A5~A0, A1~A5, A4~A2, A3','우노 R3의 별도 SDA와 SCL 단자도 각각 A4와 A5에 연결돼요.'),
  blank('#include <___.h>\nvoid setup() { Wire.begin(); }','Wire~SPI~Servo~EEPROM','Wire.h가 I²C 통신용 인터페이스를 제공해요.'),
  ask('같은 I²C 버스에서 보통 각 장치를 무엇으로 구별할까요?','장치 주소~장치 색상~USB 포트 이름~loop 호출 횟수','서로 다른 주소를 사용하면 신호선을 공유하면서도 원하는 장치를 선택할 수 있어요.'));
 add('장치 응답과 수신 길이 확인하기','Wire에서 보내기를 마친 뒤 상태 코드를 확인하고, 읽기 요청 뒤에는 실제로 받은 바이트 수를 확인해요.',
  q('다음 코드에서 0x3C의 역할은요?','Wire.beginTransmission(0x3C);\nWire.write(7);\nint status = Wire.endTransmission();','통신할 장치 주소~전송한 데이터 길이~클록 핀 번호~지연 시간','beginTransmission에 목적지의 7비트 주소를 전달해요.'),
  q('전송 성공을 뜻하는 반환값은요?','int status = Wire.endTransmission();','0~1~2~255','0은 성공이며 0이 아닌 값은 전송 문제의 종류를 나타내요.'),
  q('요청한 두 바이트가 모두 왔는지 확인하는 조건은요?','int n = Wire.requestFrom(0x3C, 2);\nif (___) { /* 읽기 */ }','n == 2~n == 0~n < 2~n == 1','requestFrom은 실제로 받은 바이트 수를 반환해요.'),
  q('두 바이트를 요청했지만 하나만 왔다면 어떻게 처리할까요?','// 한 측정값에 두 바이트가 필요함','불완전한 측정값을 버리고 오류 처리~남은 한 바이트를 무조건 0으로 가정~첫 바이트를 두 번 사용~즉시 정상으로 기록','일부 데이터만으로는 완전한 측정값을 복원할 수 없어요.'));
 advanced.labs=[
  ['한 바퀴 안의 경과 시간을 검사하도록 now와 last 사이에 연산자 하나를 쓰세요.','unsigned long now = millis();\nif (now ___ last >= 250UL) {\n  last = now; sample();\n}','-','부호 없는 시각끼리 빼면 0을 지나는 구간에서도 경과 시간을 구할 수 있어요.'],
  ['2번 핀의 입력이 HIGH에서 LOW로 바뀌는 순간에만 인터럽트를 받도록 모드 이름을 쓰세요.','attachInterrupt(digitalPinToInterrupt(2), onEdge, ___);','FALLING','FALLING은 하강 에지를 뜻해요. 처리기에서는 짧게 이벤트만 기록하세요.']
 ];
})();
