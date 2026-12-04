(() => {
 const lessons=[];
 const q=(prompt,code,answers,why)=>{
  const choices=answers.split('~'), answer=(lessons.length*3+prompt.length+code.length)%4;
  choices.splice(answer,0,choices.shift());
  return {prompt,code,choices,answer,why};
 };
 const ask=(prompt,answers,why)=>q(prompt,'',answers,why);
 const fill=(code,answers,why)=>q('빈칸에 들어갈 코드를 고르세요.',code,answers,why);
 const add=(title,tip,...questions)=>lessons.push({title,tip,questions});
 add('조도 센서의 기준 잡기','이 예제에서는 밝을수록 A1 값이 커져요. 밝은 곳과 어두운 곳에서 값을 여러 번 읽고 두 범위를 구분할 기준을 잡으세요.',
  fill('int light = ___(A1); // 밝기를 0~1023으로 읽기','analogRead~digitalRead~analogWrite~pinMode','analogRead는 아날로그 입력을 숫자로 읽어요.'),
  ask('어두울 때 140~180, 밝을 때 760~820이 나왔어요. 두 범위의 중간에 가까운 기준값은요?','470~160~790~1023','어두운 쪽 최댓값 180과 밝은 쪽 최솟값 760의 중간은 470이에요.'),
  q('light가 470일 때 night는 어떤 값인가요?','bool night = light < 470;','false~true~470~정해지지 않음','같은 값은 작다는 조건에 포함되지 않아요.'),
  ask('다른 조도 모듈을 연결했더니 밝을수록 값이 작아졌어요. 가장 먼저 할 일은요?','밝고 어두울 때의 범위를 다시 측정하기~최댓값을 무조건 255로 바꾸기~센서 입력을 출력으로 바꾸기~변수 이름만 바꾸기','모듈 구성에 따라 값이 변하는 방향이 달라질 수 있어요.'));
 add('측정 범위 보정하기','가변저항이 실제로는 120~920 범위만 사용해요. constrain으로 범위를 제한한 다음 map으로 백분율을 구해요.',
  q('측정값이 아래쪽 범위를 벗어나면 결과는요?','int value = constrain(80, 120, 920);','120~80~0~920','최솟값보다 작으면 최솟값으로 제한해요.'),
  q('보정한 값은 몇 퍼센트일까요?','int pct = map(520, 120, 920, 0, 100);','50~52~65~40','최솟값에서 400만큼 올라왔고 전체 폭은 800이에요.'),
  q('입력값이 1000일 때 제한하지 않으면 결과는요?','long pct = map(1000, 120, 920, 0, 100);','110~100~0~오류','map은 입력 범위를 벗어난 값도 같은 비율로 계산해요.'),
  ask('측정한 최솟값과 최댓값이 모두 300이에요. 어떻게 처리할까요?','값이 달라질 때까지 다시 측정하기~그대로 map에 넣기~양쪽에 똑같이 1 더하기~출력 범위만 바꾸기','입력 범위의 폭이 0이면 비율을 계산할 수 없어요.'));
 add('흔들리는 측정값 안정시키기','최근 세 번의 평균을 내면 짧은 변동을 줄일 수 있어요. 켜는 기준과 끄는 기준을 다르게 두면 경계에서 깜빡임도 줄어들어요.',
  q('새 측정값 130이 들어오면 최근 세 값의 평균은요?','// 이전 값: 80, 100, 130\n// 가장 오래된 80을 빼고 새 값을 추가','120~110~130~100','남는 값 100, 130, 130을 합한 뒤 3으로 나눠요.'),
  fill('long sum = 310;\nint oldest = 80, fresh = 130;\nsum = sum ___ oldest + fresh;','-~+~*~%','가장 오래된 값을 먼저 빼야 합계에 최근 세 값만 남아요.'),
  q('light가 390이면 켜져 있던 LED는 어떻게 될까요?','bool on = true;\nif (light < 350) on = true;\nif (light > 450) on = false;','켜진 상태 유지~꺼짐~반복해서 깜빡임~컴파일 오류','두 조건 사이에서는 상태를 바꾸지 않아요.'),
  ask('최근 3회 대신 최근 100회의 평균을 쓰면 일반적으로 어떤 점을 주의해야 할까요?','갑작스러운 변화에 느리게 반응해요~ADC 해상도가 100비트가 돼요~측정 단위가 자동으로 바뀌어요~항상 정확히 0이 돼요','이전 측정값의 영향이 오래 남아 새 변화가 천천히 반영돼요.'));
 add('초음파로 거리 재기','HC-SR04 예제에서 D7은 측정을 요청하는 Trig 출력이고 D8은 응답을 읽는 Echo 입력이에요. 이 모의 센서에서는 왕복 시간 58µs를 1cm로 계산해요.',
  q('Echo를 읽기 위한 핀 모드는요?','pinMode(7, OUTPUT);\npinMode(8, ___);','INPUT~OUTPUT~HIGH만 출력~PWM','Echo는 센서에서 보드로 신호를 보내요.'),
  fill('digitalWrite(7, HIGH);\n___(10); // 10마이크로초 유지\ndigitalWrite(7, LOW);','delayMicroseconds~delay~millis~analogRead','delayMicroseconds는 마이크로초 단위이고 delay는 밀리초 단위예요.'),
  q('응답이 1740µs라면 표시할 거리는요?','unsigned long us = pulseIn(8, HIGH);\nSerial.println(us / 58);','30~58~174~3','1740을 58로 나누면 30cm예요.'),
  q('지정한 시간 안에 완전한 펄스를 받지 못해 us가 0이에요. 무엇을 표시할까요?','unsigned long us = pulseIn(8, HIGH, 30000UL);','측정 실패~정확히 0cm~정확히 30000cm~항상 1cm','시간 초과를 유효한 거리 측정과 구분해요.'));
 add('DHT22로 온습도 읽기','DHT22 모듈의 데이터 핀을 D4에 연결한 예제예요. 실제 센서에서는 측정 사이에 2초 이상 간격을 두고 실패한 값은 건너뛰세요.',
  q('데이터 핀 번호는 무엇인가요?','#include <DHT.h>\nDHT sensor(4, DHT22);','4~22~0~2','첫 인자가 데이터 핀이고 두 번째 인자는 센서 종류예요.'),
  fill('void setup() {\n  sensor.___(); // DHT 센서 초기화\n}','begin~attach~write~print','DHT 라이브러리는 begin으로 초기화해요.'),
  q('상대 습도 값을 담은 변수는요?','float t = sensor.readTemperature();\nfloat h = sensor.readHumidity();','h~t~sensor~DHT22','readHumidity는 상대 습도를 퍼센트로 반환해요.'),
  q('실제 센서에서 t가 NaN이면 어떤 일이 일어날까요?','if (isnan(t)) return;\nSerial.println(t);','이번 호출에서 출력하지 않아요~0을 출력해요~측정값을 1 올려요~프로그램이 영구 종료돼요','return은 현재 함수 호출을 끝내므로 잘못된 값이 출력되지 않아요.'));
 add('서보 모터 연결하기','예제에서는 위치 제어용 서보의 신호선을 D5에 연결해요. Servo 객체를 만들고 setup에서 attach로 제어 핀을 정하세요.',
  fill('#include <___.h>\nServo arm;','Servo~Serial~Wire~DHT','Servo.h는 Servo 객체의 기능을 선언해요.'),
  fill('Servo arm;\nvoid setup() { arm.___(5); }','attach~begin~read~detach','attach의 첫 인자가 신호 핀 번호예요.'),
  q('이 코드에서 요청하는 위치는요?','arm.attach(5);\narm.write(90);','90도~5도~90초~초당 90회전','위치 제어용 서보에서 write(90)은 중앙에 해당하는 각도를 지정해요.'),
  ask('시뮬레이터에서 서보의 신호선을 D10으로 옮겼어요. 무엇을 바꿀까요?','arm.attach(10)~arm.write(10)~delay(10)~Serial.begin(10)','각도가 아니라 신호 핀 설정을 새 연결과 일치시켜요.'));
 add('다이얼을 각도로 바꾸기','A0의 0~1023 값을 0~180도로 변환해 서보에 전달해요. map은 정수 계산을 하므로 소수 부분은 버려져요.',
  fill('int raw = analogRead(A0);\nint angle = map(raw, 0, 1023, 0, ___);','180~1023~255~5','출력 범위의 끝값이 요청할 최대 각도예요.'),
  q('raw가 1023이면 서보에 전달되는 값은요?','arm.write(map(raw, 0, 1023, 0, 180));','180~1023~0~90','입력 범위의 끝이 출력 범위의 끝에 대응해요.'),
  q('raw가 0일 때 반대 방향으로 변환하면요?','int angle = map(raw, 0, 1023, 180, 0);','180~0~90~1023','출력 시작값과 끝값을 뒤집으면 다이얼의 회전 방향이 반대로 적용돼요.'),
  q('서보에 요청하는 최종 각도는요?','int angle = 170;\narm.write(constrain(angle, 20, 150));','150~170~20~180','지정한 상한 150보다 큰 요청은 150으로 제한돼요.'));
 add('서보를 조금씩 움직이기','목표 각도에 도달할 때까지 한 번에 1도씩 명령을 바꿔요. 실제 모터가 도착했는지는 별도의 측정 없이는 알 수 없어요.',
  q('아래 블록을 세 번 실행하면 pos는요?','// 처음에 pos = 30, target = 35\nif (pos < target) ++pos;\narm.write(pos);','33~35~30~32','각 호출에서 pos가 1씩 증가해요.'),
  fill('if (pos > target) {\n  ___pos; // 목표 쪽으로 1도 이동\n}','--~++~!~&','현재 각도가 목표보다 크므로 1 줄여요.'),
  q('처음부터 pos와 target이 같다면요?','if (pos < target) ++pos;\nelse if (pos > target) --pos;','그대로 유지~1 증가~1 감소~0으로 초기화','같을 때는 어느 조건에도 해당하지 않아요.'),
  ask('Servo의 read()에서 얻은 값을 어떻게 해석해야 할까요?','최근 명령에 해당하는 각도~실제 축의 위치 측정값~모터 온도~소비 전류','Servo 객체는 명령 상태를 기억해요. 실제 축 위치를 직접 감지하지는 않아요.'));
 add('부저로 음 높이 바꾸기','D6의 수동 피에조 부저에 tone(핀, 주파수, 길이)을 사용해요. 주파수 단위는 Hz이고 선택적인 길이 인자는 밀리초예요.',
  q('이 소리의 주파수는요?','tone(6, 440, 250);','440Hz~6Hz~250Hz~440초','두 번째 인자가 주파수예요.'),
  q('앞선 440Hz보다 한 옥타브 높이려면요?','tone(6, ___);','880~220~441~660','주파수를 두 배로 늘리면 한 옥타브 올라가요.'),
  fill('tone(6, 440);\n// 나중에 6번 핀의 소리 중단\n___(6);','noTone~tone~stopServo~analogRead','noTone은 지정한 핀에서 재생 중인 음을 멈춰요.'),
  q('시리얼 출력은 언제 실행될까요?','tone(6, 440, 500);\nSerial.println("start");','음 재생을 시작한 직후~500초 후~항상 500ms 대기 후~재생을 수동으로 끈 후','tone은 길이를 지정해도 다음 문장의 실행을 막지 않아요.'));
 add('버튼으로 소리와 표시등 제어하기','D2에 내부 풀업을 사용하면 누른 상태가 LOW예요. 버튼을 놓았을 때는 소리와 LED를 모두 끄도록 두 상태를 나눠 처리해요.',
  fill('pinMode(2, INPUT_PULLUP);\nbool pressed = digitalRead(2) == ___;','LOW~HIGH~OUTPUT~INPUT_PULLUP','풀업 입력이 버튼을 통해 접지에 연결되면 LOW가 읽혀요.'),
  q('pressed가 false일 때 어떤 동작을 하나요?','if (pressed) tone(6, 523);\nelse noTone(6);','부저 소리를 멈춰요~523Hz를 내요~버튼이 전환돼요~LED만 켜요','else는 버튼을 놓은 경우에 실행돼요.'),
  q('내장 LED를 누르는 동안에만 켜려면요?','// 내장 LED 핀은 OUTPUT으로 설정했어요.\ndigitalWrite(LED_BUILTIN, ___);','pressed ? HIGH : LOW~pressed ? LOW : HIGH~HIGH~LOW','pressed가 참일 때만 HIGH를 보내야 해요.'),
  ask('버튼을 놓아도 소리가 계속 나요. 먼저 확인할 코드는요?','놓았을 때 같은 핀에 noTone을 호출하는지~측정값을 1023으로 나누는지~서보 각도를 초기화하는지~시리얼 속도가 높은지','길이 없이 시작한 tone은 중지 명령이 필요해요.'));
 window.ARD_B={units:['센서 측정과 보정','모터와 소리 제어'],lessons,labs:[
  ['측정값을 120부터 920 사이로 제한하는 함수 이름을 입력하세요.','int raw = analogRead(A0);\nint value = ___(raw, 120, 920);','constrain','constrain은 범위 바깥의 값을 가까운 경계값으로 제한해요.'],
  ['버튼을 놓으면 6번 핀의 소리가 멈추도록 함수 이름을 입력하세요.','if (digitalRead(2) == LOW) tone(6, 440);\nelse ___(6);','noTone','tone을 시작한 핀 번호를 noTone에도 전달해요.']
 ]};
})();
