(() => {
 const lessons=[];
 const add=(title,tip,...rows)=>{
  const questions=rows.map(([prompt,code,options,why],k)=>{
   const choices=options.split('~'),answer=(lessons.length+[2,0,3,1][k])%4;
   [choices[0],choices[answer]]=[choices[answer],choices[0]];
   return {prompt,code,choices,answer,why};
  });
  lessons.push({title,tip,questions});
 };
 const fill=(code,options,why)=>['빈칸에 들어갈 코드를 고르세요.',code,options,why];
 const print=(code,options,why)=>['시리얼 모니터에 어떤 값이 출력될까요?',code,options,why];
 const ask=(prompt,options,why)=>[prompt,'',options,why];
 add('핀과 기준값에 이름 붙이기','핀 번호와 임계값을 상수로 선언하면 같은 숫자라도 용도를 구별할 수 있어요. 배선을 바꿀 때는 선언 한 곳을 수정하세요.',
  fill('___ int lampPin = 9; // 선언 뒤 변경 금지','const~void~unsigned~static','const로 선언한 변수에는 새 값을 대입할 수 없어요.'),
  ['LED 모듈을 D9에서 D10으로 옮기면 무엇을 수정해야 하나요?','const int lamp = 9;\nvoid setup() { pinMode(lamp, OUTPUT); }\nvoid loop() { analogWrite(lamp, 90); }','lamp의 초깃값을 10으로~90을 10으로~OUTPUT을 INPUT으로~loop 이름을 변경','핀 번호는 lamp만 정하고, 90은 밝기를 지정해요.'],
  ['컴파일이 되지 않는 줄은 어디인가요?','const int limit = 400; // 1\nint x = 200;           // 2\nx = limit;             // 3\nlimit = 300;           // 4','4~1~2~3','함수 안에 있는 이 코드에서 limit의 값을 읽을 수는 있지만 다시 쓸 수는 없어요.'],
  ask('버튼 핀과 반복 횟수가 우연히 둘 다 3이에요. 따로 바뀔 수 있다면?','각각 다른 이름으로 선언~둘 다 buttonPin 사용~둘 다 count 사용~모든 3을 동시에 변경','물리적인 핀 번호와 반복 횟수는 별개의 설정이에요.'));
 add('작은 함수로 나누기','센서 판정은 값을 돌려주는 함수로 만들고, 핀을 바꾸는 동작은 별도 함수로 분리해 보세요. 하드웨어 없이도 판정만 시험할 수 있어요.',
  fill('___ isDark(int raw) {\n  return raw < 350;\n} // 참과 거짓을 반환하는 타입','bool~void~String~float','bool은 참과 거짓 두 상태를 나타내요.'),
  print('int scaleDown(int x) { return x / 4; }\n// loop 안에서\nSerial.println(scaleDown(19));','4~4.75~5~19','정수끼리 나눠 소수점 아래가 사라져요.'),
  fill('bool needsLight(int v) { return v < 360; }\n// loop 안에서\nint sample = analogRead(A1);\nbool on = needsLight(___); // 방금 읽은 값','sample~A1~OUTPUT~needsLight','A1은 핀 번호예요. 측정값은 sample에 담겨 있어요.'),
  ask('센서가 없어도 경계값 판정을 시험하기 좋은 함수는요?','bool dark(int x) { return x < 400; }~void readPin() { analogRead(A1); }~void wait() { delay(400); }~void light() { digitalWrite(9, HIGH); }','입력을 인자로 받는 함수는 399, 400 같은 값을 직접 넣어 볼 수 있어요.'));
 add('배열로 출력 패턴 만들기','밝기 목록을 배열로 두고 순서대로 읽어 보세요. 크기가 N이면 유효한 인덱스는 0부터 N−1까지예요.',
  print('int level[] = {0, 80, 160, 255};\nSerial.println(level[2]);','160~80~255~0','첫 번째 값의 인덱스는 0이므로 2는 세 번째 값이에요.'),
  fill('int seq[] = {0, 100, 200};\nfor (int i = 0; ___; ++i)\n  analogWrite(9, seq[i]); // 세 값만 순서대로','i < 3~i <= 3~i < 2~i > 0','i가 3이 되면 유효한 범위를 벗어나므로 반복을 멈춰요.'),
  print('int x[] = {20, 50, 80};\nSerial.println(sizeof(x) / sizeof(x[0]));','3~2~6~80','이 위치에서 x는 배열이에요. 전체 바이트 수를 원소 하나의 크기로 나눠요.'),
  fill('int i = 3;\ni = (i + 1) ___ 4; // 0, 1, 2, 3 순환','%~/~+~*','4를 4로 나눈 나머지는 0이에요. 마지막 단계에서 처음으로 돌아가요.'));
 add('시리얼 로그로 원인 좁히기','의심되는 입력과 계산 결과에 이름을 붙여 한 줄에 기록하세요. 기대한 값과 처음 달라지는 지점이 원인을 찾을 단서예요.',
  print('int raw = 800;\nSerial.print("raw=");\nSerial.print(raw);\nSerial.print(", pwm=");\nSerial.println(raw / 4);','raw=800, pwm=200~800200~raw=200, pwm=800~raw=800, pwm=800','print는 줄을 유지하고 마지막 println에서 한 줄을 끝내요.'),
  ['원하는 밝기는 200인데 LED가 꺼졌어요. 우선 어디를 확인할까요?','로그: raw=800, pwm=200\nanalogWrite(10, pwm);\nLED 모듈의 신호선: D9','코드의 핀과 배선 불일치~800을 4로 나눈 계산~시리얼 통신 속도~문자열 길이','계산은 맞지만 코드가 D10에 쓰고 모듈은 D9에 연결돼 있어요.'],
  ask('시리얼 로그가 너무 빨리 흘러가요. 버튼 검사는 계속하면서 로그만 줄이려면요?','값이 바뀔 때만 출력~loop 시작마다 5초 대기~통신 속도를 임의로 변경~버튼 읽기를 삭제','조건을 출력문에만 적용하면 다른 동작은 계속할 수 있어요.'),
  ask('수정한 코드가 실제로 실행되는지 가장 쉽게 확인하는 방법은요?','setup에서 버전 문자열 한 번 출력~모든 로그를 삭제~핀을 전부 INPUT으로 변경~변수 이름만 바꾸기','실행할 버전의 이름을 확인하면 다른 버전을 보고 있는지 알 수 있어요.'));
 add('고장 찾기 연습','입력, 계산, 출력을 분리해 한 번에 한 가지씩 검사하세요. 비교 연산자와 대입 연산자를 혼동하기 쉬워요.',
  ['아래 조건문에서 on의 값은 어떻게 되나요?','int raw = 10;\nbool on = false;\nif (raw = 500) on = true;','true~false~항상 컴파일 오류~정해지지 않음','대입식은 500을 저장하고 그 값을 조건으로 사용해요. 0이 아니므로 참이에요.'],
  fill('if (raw ___ 500) {\n  Serial.println("exact");\n} // 정확히 같은 값만','==~=~>=~!=' ,'같은지 판단할 때는 ==, 저장할 때는 =를 사용해요.'),
  print('int raw = 500;\nint pwm = raw / 1023 * 255;\nSerial.println(pwm);','0~124~125~255','정수 나눗셈이 먼저 실행돼 500 / 1023의 결과는 0이에요.'),
  ask('우노 R3에서 0~1023을 0~255로 바꿔요. 16비트 int의 곱셈 범위를 넘지 않게 하려면요?','raw * 255L / 1023~raw / 1023 * 255~raw * 255 / 1023~raw + 255','raw가 int일 때 255L을 곱하면 중간 계산을 long으로 수행해요.'));
 add('다이얼 밝기 조절기','가변저항을 끝까지 돌리지 않아도 편리하게 쓰도록 실제 측정 범위를 정하고, 그 밖의 값은 먼저 제한하세요.',
  ['센서의 실제 범위가 120~900이에요. x가 90이면 보정된 값은요?','int v = constrain(x, 120, 900);','120~90~900~0','최솟값보다 작으면 최솟값으로 올려요.'],
  print('long v = map(510, 120, 900, 0, 255);\nSerial.println(v);','127~128~130~255','510은 두 끝의 중간이에요. 정수 계산에서는 127.5가 127이 돼요.'),
  fill('int v = constrain(analogRead(A0), 120, 900);\nint duty = map(v, 120, 900, 0, 255);\n___(9, duty); // 가변 밝기','analogWrite~digitalWrite~analogRead~pinMode','PWM 출력 함수에 밝기를 전달해요.'),
  ['밝기 방향만 반대로 하고 싶어요. 어떤 범위를 바꿀까요?','map(v, 120, 900, 0, 255)','출력 끝값을 255, 0으로~출력 끝값을 0, 0으로~입력 끝값을 120, 120으로~핀 번호를 0으로','센서 범위는 유지하고 출력 구간을 뒤집으면 역방향으로 조절돼요.']);
 add('어두울 때만 켜지는 감지등','움직임 센서의 감지 결과와 조도 센서의 판정을 조합해요. 어둡고 동시에 움직임을 감지한 경우에만 불을 켜요.',
  fill('bool motion = digitalRead(3) == HIGH;\nbool dark = analogRead(A1) < 300;\nbool lamp = motion ___ dark;','&&~||~!=~==','논리곱은 두 조건이 모두 참일 때만 참이에요.'),
  ['센서가 움직임을 감지했어요. LED가 꺼지는 첫 밝기 값은요?','bool lamp = motion && light < 300;\n// light는 0부터 1씩 증가','300~299~301~0','300은 300 미만에 포함되지 않아요.'],
  ask('조도는 100이고 움직임은 없어요. 기대하는 상태는요?','꺼짐~완전히 켜짐~반만 켜짐~항상 깜빡임','어두워도 움직임 조건이 거짓이므로 꺼져야 해요.'),
  ask('두 입력이 참과 거짓을 독립적으로 가질 때 모든 조합은 몇 개인가요?','4~2~3~8','각각 두 경우이므로 2 × 2 = 4개예요.'));
 add('서보 각도 제한하기','서보 예제에서는 가변저항 값을 30~150도로 바꿔요. Servo 객체를 핀에 연결한 뒤 각도를 지정하세요.',
  fill('Servo arm;\nvoid setup() {\n  arm.___(5); // 제어 핀 D5\n}','attach~write~read~detach','attach는 서보 객체에 제어 핀을 연결해요.'),
  print('int angle = map(0, 0, 1023, 30, 150);\nSerial.println(angle);','30~0~90~150','입력 시작값은 출력 시작값에 대응해요.'),
  fill('int angle = map(analogRead(A0), 0, 1023, 30, 150);\narm.___(angle); // 각도 지정','write~read~attach~detach','write는 여기서 도 단위의 목표 각도를 받아요.'),
  ['180도를 요청할 때 실제로 전달하는 값은요?','int target = 180;\narm.write(constrain(target, 30, 150));','150~180~30~0','최대 각도를 150도로 제한했어요.']);
 add('온습도 표시기','DHT22의 두 측정값을 읽고 단위와 함께 표시해요. 읽기에 실패해 NaN이 나온 경우 정상 측정값처럼 사용하지 않도록 분기하세요.',
  fill('float t = dht.___(); // 섭씨 온도','readTemperature~readHumidity~begin~available','readTemperature()는 기본 설정에서 섭씨 온도를 읽어요.'),
  fill('float h = dht.readHumidity();\nif (___(h)) {\n  Serial.println("read error");\n  return;\n}','isnan~millis~delay~analogRead','isnan은 숫자가 아님을 나타내는 NaN을 판별해요.'),
  print('float t = 23.25;\nSerial.print(t, 2);\nSerial.println(" C");','23.25 C~23 C~23.25%~2 C','실수를 출력할 때 두 번째 인자는 소수점 아래 자릿수예요.'),
  ask('두 값을 나중에 표로 가져가려고 해요. 한 행에 두 필드를 구분하기 좋은 형태는요?','24.0,58.0~24.058.0~2458~24580','쉼표를 넣어 어디까지가 온도이고 어디부터가 습도인지 구분해요.'));
 add('거리 표시와 소리 피드백','예제에서 초음파 왕복 시간을 58로 나눠 대략적인 거리(cm)를 구해요. 응답이 없으면 먼저 별도 처리해요.',
  ['센서에서 1160마이크로초를 측정했어요. 근삿값은요?','unsigned long cm = 1160UL / 58;','20 cm~10 cm~58 cm~1160 cm','1160을 58로 나누면 20이에요.'],
  ask('pulseIn이 제한 시간 내에 완전한 펄스를 읽지 못해 0을 반환했어요. 어떻게 표시할까요?','측정 실패로 표시~0cm로 확정~최대 거리로 확정~직전 값을 새 측정값으로 표시','응답 없음과 거리가 0인 경우는 구분해야 해요.'),
  fill('if (us > 0 && us / 58 < 15) {\n  ___(6, 440);\n} // D6에서 440Hz 재생','tone~noTone~pulseIn~analogRead','tone에 출력 핀과 주파수를 지정해요.'),
  fill('if (us == 0 || us / 58 >= 15) {\n  ___(6); // 소리 끄기\n}','noTone~tone~digitalRead~delay','측정 실패나 거리 조건 해제 시 noTone으로 소리를 멈춰요.'));
 window.ARD_C={units:['스케치 설계와 디버깅','미니 프로젝트'],lessons,labs:[
  ['아래 함수가 조도 판정 결과를 호출한 곳으로 돌려주도록 키워드를 입력하세요.','bool isDark(int raw) {\n  ___ raw < 350;\n}','return','return 뒤의 비교식이 참 또는 거짓으로 평가돼요.'],
  ['가변저항으로 제어하는 서보의 각도를 30도부터 150도 사이로 제한하는 함수 이름을 입력하세요.','int value = analogRead(A0);\nint angle = map(value, 0, 1023, 0, 180);\narm.write(___(angle, 30, 150));','constrain','constrain은 두 경계 안의 값을 유지하고 경계를 벗어난 값을 가장 가까운 끝값으로 바꿔요.']
 ]};
})();
