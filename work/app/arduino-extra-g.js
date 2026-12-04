// Code-reading lessons. Library API references are kept with their respective examples.
(() => {
 const lessons=[];
 const order=[0,2,3,1,3,1,0,2,1,3,2,0,2,0,1,3];
 let index=0;
 const q=(prompt,code,s,why)=>{
  const choices=s.split('~'),answer=order[index++%16];
  [choices[answer],choices[0]]=[choices[0],choices[answer]];
  return {prompt,code,choices,answer,why};
 };
 const ask=(prompt,choices,why)=>q(prompt,'',choices,why);
 const add=(title,tip,...questions)=>lessons.push({title,tip:'코드 읽기 · '+tip,questions});
 // https://github.com/adafruit/Adafruit_BMP280_Library/blob/master/examples/bmp280test/bmp280test.ino
 add('BMP280으로 기압 읽기','I²C 방식의 BMP280과 Adafruit BMP280 라이브러리를 사용해요. SDA와 SCL을 보드의 같은 이름 핀에 연결하고 모듈 전압과 주소를 확인하세요. 기압은 Pa 단위예요.',
  q('이 예제에서 0x76은 무엇을 지정할까요?','#include <Adafruit_BMP280.h>\nAdafruit_BMP280 baro;\n// setup 안에서\nbool ready = baro.begin(0x76);','센서의 I²C 주소~기압 기준값~배선할 핀 번호~초당 측정 횟수','begin에 연결한 모듈의 실제 주소를 넘겨요. 모듈 설정에 따라 주소가 달라질 수 있어요.'),
  q('센서가 100850 Pa를 반환했어요. 계산한 값은 몇 hPa인가요?','float hPa = baro.readPressure() / 100.0f;','1008.5~10085~100.85~100850','1hPa는 100Pa이므로 100으로 나눠요.'),
  q('기압의 변화량을 계산했어요. 화면의 -2.5는 무슨 뜻일까요?','float first = 1012.0f;\nfloat later = 1009.5f;\nSerial.println(later - first, 1);','기압이 2.5hPa 낮아졌어요~기압이 2.5hPa 높아졌어요~온도가 2.5도 낮아졌어요~현재 기압이 음수예요','뒤의 기압에서 첫 기압을 뺀 결과예요. 음수는 측정값이 내려갔다는 뜻이에요.'),
  ask('begin(0x76)이 실패했는데 I²C 검색에서 이 모듈이 0x77로 나타나요. 무엇을 먼저 바꿀까요?','실제 주소인 0x77로 초기화~나눗수를 77로 변경~온도 단위를 변경~센서 출력을 PWM으로 전환','주소가 일치해야 라이브러리가 올바른 장치와 통신해요.'));
 // https://github.com/claws/BH1750/blob/master/examples/BH1750test/BH1750test.ino
 add('BH1750으로 조도 비교하기','BH1750은 I²C로 조도 값을 보내요. 이 예제는 Christopher Laws의 BH1750 라이브러리를 써요. Wire.begin()으로 버스를 준비한 뒤 센서를 시작하세요.',
  q('센서 초기화 전에 빠진 호출은 무엇일까요?','#include <Wire.h>\n#include <BH1750.h>\nBH1750 meter;\nvoid setup() {\n  ___;\n  meter.begin();\n}','Wire.begin()~Wire.end()~analogRead(A0)~meter.readLightLevel()','이 라이브러리는 I²C 버스를 자동으로 시작하지 않으므로 먼저 Wire.begin을 호출해요.'),
  q('이 값의 단위는 무엇인가요?','float light = meter.readLightLevel();','럭스(lx)~파스칼(Pa)~밀리미터(mm)~헤르츠(Hz)','readLightLevel은 밝기를 조도 단위인 럭스로 환산해 반환해요.'),
  q('책상 위가 450lx이고 가림막을 놓은 뒤 150lx예요. 처음 조도는 나중의 몇 배인가요?','float ratio = 450.0f / 150.0f;','3배~300배~0.33배~600배','처음 값을 나중 값으로 나누면 3이에요. 나누기 전 분모가 0인지 확인하세요.'),
  q('읽기 실패를 나타내는 음수가 들어왔어요. 이를 어두움으로 오인하지 않게 하려면요?','float lx = meter.readLightLevel();\nif (lx < 0) return;\nbool dim = lx < 80;','먼저 오류 표본을 건너뛰기~무조건 절댓값 구하기~모든 음수를 0lx로 저장~밝기 단위를 지우기','0lx는 실제로 어두울 수 있지만 이 라이브러리가 반환하는 음수는 유효한 조도가 아니에요.'));
 // https://github.com/milesburton/Arduino-Temperature-Control-Library/blob/master/examples/Simple/Simple.ino
 add('DS18B20으로 온도 기록하기','OneWire와 DallasTemperature 라이브러리를 함께 써요. 예제의 데이터선은 D4이고 적절한 풀업이 있는 구성을 가정해요. 장치를 검색한 뒤 새 변환을 요청하고 결과를 읽으세요.',
  q('센서 데이터선이 연결되는 곳은요?','#include <OneWire.h>\n#include <DallasTemperature.h>\nOneWire bus(4);\nDallasTemperature probes(&bus);','D4~A4~D0~SCL','OneWire 생성자에 데이터선의 디지털 핀 번호를 전달해요.'),
  q('새 온도 측정을 요청하려면 어떤 메서드를 쓸까요?','// setup에서 probes.begin() 실행\nprobes.___();\nfloat t = probes.getTempCByIndex(0);','requestTemperatures~readPressure~getEvent~endTransmission','기본 대기 설정에서 requestTemperatures가 변환 완료를 기다린 뒤 다음 줄에서 결과를 읽어요.'),
  q('케이블이 빠져 DEVICE_DISCONNECTED_C가 반환됐어요. 기록은 어떻게 할까요?','float t = probes.getTempCByIndex(0);\nif (t != DEVICE_DISCONNECTED_C) {\n  Serial.println(t);\n}','이 표본은 기록하지 않아요~0도로 기록해요~반드시 영하 127도로 기록해요~섭씨를 화씨로 바꿔요','이 상수는 정상 온도가 아닌 오류 표시예요. 데이터선과 전원, 풀업을 확인하세요.'),
  ask('같은 버스에 여러 온도계가 있어요. 검색 순서가 바뀌어도 특정 위치의 센서를 알아보려면요?','센서의 고유 주소와 위치를 함께 저장~항상 첫 번째 인덱스만 사용~가장 높은 온도를 센서 이름으로 사용~모든 측정값에 4 더하기','센서마다 고유한 1-Wire 주소가 있어요. 주소로 읽으면 순서에 의존하지 않아요.'));
 // https://wiki.dfrobot.com/sen0193
 add('정전식 토양 수분 센서 보정하기','아날로그 출력형 토양 수분 센서의 신호를 A2에서 읽어요. 흙의 종류와 센서에 따라 숫자가 달라지므로 같은 환경의 건조·습윤 표본을 기준으로 비교하세요.',
  q('흙이 마를수록 값이 커진다는 사실을 어떻게 알 수 있을까요?','// 건조 표본: 780, 790, 785\n// 습윤 표본: 355, 360, 365','건조 표본의 값이 일관되게 더 커요~습윤 표본의 값이 더 커요~모든 센서에서 0은 건조예요~A2이므로 항상 반대예요','이 표본에서는 두 범위가 뚜렷이 갈려요. 다른 센서에도 같은 방향을 무조건 적용하지 마세요.'),
  q('건조 800, 습윤 400으로 정했어요. raw가 500일 때 지수는요?','int raw = analogRead(A2);\nlong score = map(raw, 800, 400, 0, 100);','75~25~50~125','건조점에서 습윤점까지 400 중 300만큼 이동해 75예요. 이 값은 보정한 상대 지수예요.'),
  q('예상보다 더 젖어 raw가 360이면 화면에는 얼마가 표시될까요?','long score = map(360, 800, 400, 0, 100);\nSerial.println(constrain(score, 0L, 100L));','100~110~0~360','map의 결과는 110이지만 constrain이 표시 범위를 100까지로 제한해요.'),
  ask('다른 화분에서 지수가 비슷하게 나오지 않아요. 무엇을 먼저 맞출까요?','토양 종류와 삽입 깊이, 보정 기준~시리얼 글꼴~측정 변수 이름~USB 케이블의 색','토양과 설치 조건에 따라 측정값의 의미가 달라져요. 보정 지수를 절대 수분 함량으로 해석하지 마세요.'));
 // https://wiki.seeedstudio.com/Grove-Water_Sensor/
 add('물 감지 센서로 수위 구간 나누기','물이 닿으면 LOW가 되는 디지털 물 감지 센서 두 개를 서로 다른 높이에 둔 예제예요. 낮은 쪽은 D2, 높은 쪽은 D3이며 감지부만 물에 닿는 구성이에요.',
  q('아래쪽 센서만 물에 닿았어요. 두 변수의 값은요?','// 두 핀은 INPUT으로 설정됨\nbool lower = digitalRead(2) == LOW;\nbool upper = digitalRead(3) == LOW;','lower는 참, upper는 거짓~둘 다 참~둘 다 거짓~lower는 거짓, upper는 참','물이 닿은 낮은 센서만 LOW를 내보내므로 lower만 참이에요.'),
  q('두 감지부 모두 물에 닿았을 때 level은요?','// upper와 lower는 감지 시 true\nint level = upper ? 2 : (lower ? 1 : 0);','2~1~0~3','높은 쪽까지 물에 닿았으므로 첫 조건에서 2를 선택해요.'),
  q('잔잔한 물에서 위쪽만 젖고 아래쪽은 말랐다고 나와요. 어떤 조건으로 이 조합을 찾을까요?','if (___) Serial.println("CHECK");','upper && !lower~lower && !upper~lower && upper~!upper && !lower','위치와 핀 순서를 바꿔 연결했거나 감지부에 물방울이 남았을 수 있어요.'),
  ask('이 두 센서의 참·거짓 정보로 수면 높이를 정확히 1mm 단위로 알 수 있을까요?','아니요, 두 기준 높이에 따른 구간만 알아요~네, 값에 1000을 곱하면 돼요~네, D2와 D3를 더하면 돼요~시리얼 속도만 올리면 돼요','각 센서는 자기 위치의 젖음 여부만 알려 줘요. 센서 사이의 정확한 높이는 측정하지 않아요.'));
 // https://github.com/adafruit/Adafruit_MPU6050/blob/master/examples/basic_readings/basic_readings.ino
 add('MPU6050의 가속도와 회전 구분하기','Adafruit MPU6050 라이브러리에서 mpu.begin()의 성공을 확인한 뒤 getEvent로 가속도, 각속도, 온도를 읽어요. 모듈에 표시된 축 방향을 기준으로 움직여 보세요.',
  q('x축 가속도는 어느 필드에 담길까요?','sensors_event_t a, g, t;\nmpu.getEvent(&a, &g, &t);','a.acceleration.x~g.gyro.x~t.temperature~a.acceleration.z','첫 번째 인자는 가속도 이벤트예요. x, y, z 중 관심 있는 축을 선택해요.'),
  q('이 센서가 정지해 있는데 z축 가속도가 약 9.8m/s²예요. 가능한 이유는요?','Serial.println(a.acceleration.z);','z축이 중력 방향과 나란해요~지금 반드시 빠르게 회전해요~센서가 9.8도를 나타내요~무조건 통신 오류예요','정지한 가속도계에도 중력에 대응하는 값이 나타나요. 축의 방향에 따라 부호가 달라져요.'),
  q('이 변수에 들어가는 값의 단위는요?','float spin = g.gyro.z;','rad/s~m/s²~도(°)~mm','Adafruit 센서 이벤트의 자이로 값은 각속도이며 회전 각도 자체가 아니에요.'),
  ask('가만히 놓았는데 자이로 값이 일정하게 조금 치우쳐요. 먼저 어떻게 보정할까요?','정지 상태의 여러 값을 평균 내고 그 편차를 빼요~무조건 모든 음수를 버려요~가속도에 100을 곱해요~항상 첫 표본만 정답으로 써요','기준 자세에서 정지한 자이로의 편향을 먼저 추정하면 작은 회전 변화를 구분하기 쉬워요.'));
 // https://github.com/adafruit/Adafruit_VL53L0X/blob/master/examples/vl53l0x/vl53l0x.ino
 add('VL53L0X로 거리와 상태 읽기','Adafruit VL53L0X 라이브러리와 I²C를 쓰는 광학 거리 센서예요. lox.begin()을 확인하고 매 측정의 상태와 거리 값을 함께 읽으세요.',
  q('측정 결과를 채우기 위해 전달하는 것은요?','VL53L0X_RangingMeasurementData_t sample;\nlox.rangingTest(&sample, false);','sample의 주소~센서의 온도~측정 거리의 최댓값~초음파 TRIG 핀','라이브러리가 sample 구조체에 상태와 거리 정보를 기록해요.'),
  q('정상 측정값이 435mm일 때 cm 값은요?','float cm = sample.RangeMilliMeter / 10.0f;','43.5~4.35~4350~43','10.0f로 나누면 소수 부분을 유지해 센티미터로 변환해요.'),
  q('이 예제는 정상 상태 0에서만 값을 받아들여요. RangeStatus가 4라면요?','if (sample.RangeStatus == 0) {\n  Serial.println(sample.RangeMilliMeter);\n} else {\n  Serial.println("RETRY");\n}','RETRY를 출력해요~무조건 4mm로 기록해요~직전 거리를 두 배로 써요~0mm로 저장해요','상태 코드는 거리가 아니에요. 실패한 표본은 평균에 넣지 않고 다시 측정하세요.'),
  ask('초기화는 성공했지만 특정 위치에서 계속 측정에 실패해요. 무엇을 시험할까요?','측정창을 가리지 않고 평평한 표적을 가까이 두기~거리 필드에 0을 대입하기~I²C 대신 pulseIn을 무조건 쓰기~측정 실패를 항상 1mm로 바꾸기','창의 가림, 표적 반사 특성, 거리 범위를 한 가지씩 바꿔 원인을 좁히세요.'));
 // https://github.com/PaulStoffregen/Encoder/blob/master/examples/Basic/Basic.ino
 add('로터리 인코더로 메뉴 이동하기','두 채널 A와 B를 Uno의 D2와 D3에 연결한 증분형 인코더를 가정해요. Paul Stoffregen의 Encoder 라이브러리로 누적 카운트를 읽고, 직접 확인한 한 칸당 카운트를 적용하세요.',
  q('다음에서 두 숫자는 무엇을 뜻하나요?','#include <Encoder.h>\nEncoder knob(2, 3);','두 신호 채널의 핀 번호~움직인 방향과 속도~메뉴의 최솟값과 최댓값~회전 각도와 지름','두 채널의 변화 순서로 회전 방향을 구분해요.'),
  q('이전 카운트가 12이고 이번 값이 8이에요. delta는요?','long before = 12;\nlong now = knob.read();\nlong delta = now - before;','-4~4~20~8','누적값의 차이가 음수면 이전보다 카운트가 줄어든 방향으로 이동했어요.'),
  q('한 칸에 4카운트인 인코더예요. 기준점에서 12카운트 증가했다면요?','long steps = 12 / 4;','3칸~4칸~12칸~48칸','직접 확인한 한 칸당 4카운트로 나눠요. 모든 인코더가 같은 배율을 쓰지는 않아요.'),
  ask('메뉴가 원하는 방향과 반대로 움직여요. 배선을 그대로 두고 방향만 바꾸려면요?','카운트 변화량의 부호를 반대로 적용~항상 절댓값 적용~변화량을 0으로 고정~한 채널을 읽지 않기','변화량에 -1을 곱하면 두 방향을 유지하면서 증가와 감소를 맞바꿀 수 있어요.'));
 // https://docs.arduino.cc/built-in-examples/digital/InputPullupSerial/
 add('리드 스위치로 문 상태 표시하기','자석이 가까우면 닫히는 무전압 리드 스위치를 D7과 GND 사이에 연결한 예제예요. 문이 닫혔을 때 자석이 가까워지며 핀은 INPUT_PULLUP으로 설정해요.',
  q('문을 닫아 접점이 이어지면 D7의 값은요?','pinMode(7, INPUT_PULLUP);\nint raw = digitalRead(7);','LOW~HIGH~7~항상 1023','접점이 닫히면서 입력이 GND와 이어져요. 문이 열려 자석이 멀어지면 내부 풀업이 HIGH를 만들어요.'),
  q('표시 문구가 실제 문 상태와 일치하려면요?','bool closed = digitalRead(7) == LOW;\nSerial.println(closed ? "CLOSED" : ___);','"OPEN"~"CLOSED"~"LOW"~"7"','조건이 거짓이면 문이 열린 상태이므로 OPEN을 선택해요.'),
  q('문이 닫혔다가 열리는 순간을 한 번만 기록하려면요?','// 접점 튐을 제거한 후의 논리값\nif (___) ++opens;\nwasClosed = closed;','wasClosed && !closed~!wasClosed && closed~closed && wasClosed~!closed && !wasClosed','이전에는 닫힘, 지금은 열림인 변화만 세면 문이 열린 동안 계속 더하지 않아요.'),
  ask('문을 닫아도 OPEN만 나와요. 원인을 분리하는 첫 시험은요?','자석을 스위치에 가까이 대고 원시 입력 확인~문구를 항상 CLOSED로 고정~입력 핀을 출력으로 변경~매번 카운터를 0으로 만들기','자석 위치를 바꿔도 반응하지 않으면 접점 종류와 핀 연결을 확인해요. 케이블 단선도 열린 접점처럼 보일 수 있어요.'));
 // https://docs.arduino.cc/language-reference/en/functions/analog-io/analogRead/
 add('아날로그 조이스틱의 중심 잡기','두 가변저항이 있는 조이스틱의 VRx를 A0, VRy를 A1에 연결한 Uno 예제예요. 스틱을 놓았을 때의 중심을 각 축에서 따로 측정하고 작은 흔들림은 무시하세요.',
  q('스틱을 좌우로 움직일 때 주로 바뀌는 변수를 찾으려면요?','int x = analogRead(A0);\nint y = analogRead(A1);','두 값을 함께 출력해 비교해요~한 축을 항상 0으로 써요~두 축을 같은 핀에 연결해요~항상 x와 y를 곱해요','실제 장착 방향과 축 배치를 확인하려면 한 축씩 움직여 두 값을 비교하세요.'),
  q('중심이 506이고 현재 가로축 값은 650이에요. 중심에서 벗어난 양은요?','int dx = 650 - 506;','144~156~506~1156','보정값을 빼면 스틱의 가운데를 기준으로 한 부호 있는 이동량을 얻어요.'),
  q('중심 주변의 흔들림을 무시해요. dx가 -12라면 처리 후 값은요?','if (abs(dx) < 25) dx = 0;','0~-12~12~-25','-12의 절댓값은 12예요. 25보다 작아 데드존 안에서 0으로 처리돼요.'),
  ask('손을 놓았을 때 가로축은 506, 세로축은 524 근처예요. 정지 상태의 이동을 줄이려면요?','각 축의 중심을 따로 빼고 데드존 적용~두 축 모두 0을 중심으로 삼기~항상 가로축 값을 두 번 읽기~이동량에 1023 곱하기','두 가변저항의 중심값은 조금 다를 수 있어요. 축별 보정 뒤 작은 흔들림을 걸러요.'));
 const labs=[
  ['Adafruit BMP280에서 Pa 단위의 기압을 읽는 메서드 이름을 입력하세요.','float pressurePa = baro.___();\nfloat hPa = pressurePa / 100.0f;','readPressure','readPressure로 압력을 읽고 100으로 나눠 hPa로 바꿔요.'],
  ['부호가 있는 조이스틱 이동량의 크기를 구하는 아두이노 함수 이름을 입력하세요.','int dx = analogRead(A0) - 506;\nif (___(dx) < 25) dx = 0;','abs','양쪽 방향의 작은 흔들림을 모두 무시하려면 절댓값을 기준으로 비교해요.']
 ];
 window.ARD_G={units:['환경 센서 활용','움직임과 위치 측정'],lessons,labs};
})();
