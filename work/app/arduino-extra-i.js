// Reference sketches from the maintainers of RTClib, SD, SparkFun External EEPROM,
// Adafruit INA219/BME280, bogde HX711, SoftwareSerial, TinyGPSPlus and DFRobotDFPlayerMini.
// Each lesson is an independent example. The hardware libraries are not simulator drivers.
(() => {
 const lessons=[];
 const add=(title,tip,...rows)=>{
  const questions=rows.map(([prompt,code,options,why],i)=>{
   const choices=options.split('~'),answer=(lessons.length*3+[1,3,2,0][i])%4;
   [choices[0],choices[answer]]=[choices[answer],choices[0]];
   return {prompt,code,choices,answer,why};
  });
  lessons.push({title,tip,questions});
 };
 const fill=(code,options,why)=>['빈칸에 들어갈 코드를 고르세요.',code,options,why];
 const ask=(prompt,options,why)=>[prompt,'',options,why];
 add('DS3231로 측정 시각 붙이기','각 레슨은 독립된 실제 모듈 예제예요. 우노 R3에서 I²C의 SDA는 A4, SCL은 A5예요. Adafruit RTClib의 RTC_DS3231 객체로 시계를 확인하고 센서값과 함께 시각을 기록해요.',
  fill('#include <RTClib.h>\nRTC_DS3231 rtc;\nvoid setup() {\n  if (!rtc.___()) { for (;;) {} }\n}','begin~now~adjust~lostPower','begin으로 장치를 찾고 통신할 수 있는지 확인해요.'),
  ['백업 전원까지 끊긴 뒤 시각을 다시 맞춰야 하는지 확인하는 메서드는요?','RTC_DS3231 rtc; // begin 성공 후','rtc.lostPower()~rtc.now()~rtc.getTemperature()~millis()','lostPower는 발진기가 멈췄다는 표시를 확인해요. 시각이 유효한지 점검하고 필요하면 다시 맞춰요.'],
  fill('DateTime stamp = rtc.___();\nSerial.println(stamp.hour()); // 현재 시각의 시','now~begin~adjust~reset','now로 읽은 한 시점의 시·분·초를 함께 사용하면 초가 바뀌는 순간에도 값이 섞이지 않아요.'),
  ['다시 부팅할 때마다 시각이 과거로 돌아가요. 가장 적절한 수정은요?','void setup() {\n  rtc.begin();\n  rtc.adjust(DateTime(2026, 1, 1, 0, 0, 0));\n}','시각 설정이 필요할 때만 adjust 호출~loop마다 adjust 실행~now를 두 번 호출~초를 분으로 바꾸기','고정된 날짜를 매번 설정하면 시계가 계속 초기화돼요. 먼저 begin의 성공 여부도 확인하세요.']);
 add('microSD에 CSV 누적하기','Arduino SD 라이브러리와 SPI 방식의 microSD 모듈을 써요. 여기서는 CS를 D10에 연결했어요. 모듈의 전원과 신호 전압이 보드와 맞는지 확인하세요.',
  ['다음 숫자 10은 무엇을 뜻하나요?','#include <SD.h>\nvoid setup() {\n  if (!SD.begin(10)) { for (;;) {} }\n}','카드를 선택할 CS 핀~파일 개수~초당 기록 횟수~한 줄의 길이','SD.begin에 전달한 핀 번호는 SPI 장치를 선택할 때 사용해요.'],
  fill('File f = SD.open("DATA.CSV", ___); // 파일 끝에 추가','FILE_WRITE~FILE_READ~INPUT~OUTPUT','Arduino SD의 FILE_WRITE는 파일을 쓰기용으로 열고 기존 파일 끝에 데이터를 추가해요.'),
  ['기록에 성공했을 때 파일의 새 한 줄은요?','if (f) {\n  f.print(15); f.print(",");\n  f.println(620); f.close();\n}','15,620~15620~620,15~15.620','두 수 사이에 쉼표를 쓰고 두 번째 수 뒤에서 줄을 끝내요.'],
  ask('SD.begin은 성공했는데 SD.open이 유효하지 않은 File을 반환했어요. 다음 동작은요?','기록을 건너뛰고 파일명과 카드 상태 점검~무조건 println 호출~입력 핀을 모두 반전~파일을 열지 않고 close만 반복','카드 초기화와 특정 파일 열기는 서로 다른 단계예요. 파일이 열렸는지 확인한 뒤 기록하세요.'));
 add('외장 EEPROM에 설정 저장하기','SparkFun External EEPROM 라이브러리로 24xx512 계열 I²C 메모리를 다뤄요. Wire.begin() 후 mem.setMemoryType(512)와 mem.begin()으로 준비하세요. 아래 숫자 주소는 메모리 내부 위치예요.',
  fill('#include <SparkFun_External_EEPROM.h>\nExternalEEPROM mem;\n// 초기화 후, 12번 위치에 한 바이트 저장\nmem.___(12, byte(75));','write~read~begin~length','write의 첫 번째 인수는 저장할 위치, 두 번째 인수는 값이에요.'),
  ['쓰기와 읽기가 성공했다면 출력은요?','mem.write(2, byte(17));\nmem.write(3, byte(42));\nSerial.println(mem.read(2));','17~42~2~59','3번 위치를 바꿔도 2번 위치의 값은 남아 있어요.'],
  fill('uint16_t limit = 720;\nmem.put(20, limit);\nuint16_t saved = 0;\nmem.___(20, saved); // 같은 타입으로 복원','get~put~write~setMemoryType','get은 지정한 변수의 자료형 크기만큼 읽어 값을 복원해요.'),
  ask('밝기 설정을 저장하려고 해요. 불필요한 쓰기를 줄이는 방법은요?','설정이 바뀌어 확정될 때 저장~매 loop마다 같은 값 기록~하나의 값을 모든 주소에 기록~매번 메모리를 지우고 시작','EEPROM의 쓰기 수명은 유한해요. 자주 변하는 중간값은 RAM에 두고 확정된 값만 저장해요.'));
 add('INA219로 소비 전력 읽기','저전압 학습 회로에서 Adafruit INA219 라이브러리를 사용해 전압, 전류, 전력을 읽어요. begin() 성공 여부와 측정 범위를 확인하고 변수 이름에 단위를 적어 두세요.',
  fill('Adafruit_INA219 meter;\n// meter.begin() 성공 후\nfloat current_mA = meter.___();','getCurrent_mA~getBusVoltage_V~getPower_mW~getShuntVoltage_mV','getCurrent_mA는 밀리암페어 단위의 전류예요.'),
  ['bus_V가 5, current_mA가 30이라면 power_mW 값은요?','float power_mW = bus_V * current_mA;','150~0.15~35~150000','V와 mA를 곱하면 mW가 돼요. 150mW는 0.15W예요.'],
  fill('float power_W = meter.getPower_mW() / ___; // 와트로 변환','1000.0~100.0~10.0~0.001','밀리와트 수치를 1000으로 나누면 와트 수치가 돼요.'),
  ['전압과 전류를 서로 바꿔 기록하는 실수를 찾았어요. 무엇을 고쳐야 하나요?','float volts = meter.getCurrent_mA();\nfloat mA = meter.getBusVoltage_V();','두 메서드의 대입 대상을 교환~두 수를 모두 1000으로 나누기~통신 속도만 변경~두 변수의 형식을 int로 변경','단위 변환 전에 올바른 물리량을 담고 있는지 확인하세요.']);
 add('HX711로 저울 보정하기','로드셀과 HX711을 연결한 저울 예제예요. bogde의 HX711 라이브러리에서 scale.begin(4, 5)는 데이터 D4, 클록 D5를 뜻해요. 저울마다 기준 추를 이용해 보정 계수를 구하세요.',
  fill('HX711 scale;\n// scale.begin(4, 5) 이후\nif (scale.___()) {\n  Serial.println(scale.read());\n}','is_ready~tare~set_scale~begin','is_ready로 새 변환값을 읽을 수 있는지 확인해요.'),
  ask('빈 그릇의 무게를 제외하려면 어느 시점에 tare()를 부를까요?','빈 그릇만 올리고 값이 안정됐을 때~물건을 모두 올린 뒤 매번~아무것도 연결하지 않았을 때~모든 측정 직후','tare는 현재 하중을 영점으로 잡아요. 물건까지 올려놓으면 물건 무게도 빠져요.'),
  ['숫자 5는 무엇을 뜻하나요?','scale.set_scale(factor);\nfloat mass = scale.get_units(5);','평균을 낼 측정 횟수~5그램 고정 출력~핀 번호~보정 계수','get_units(5)는 다섯 번 측정해 평균과 영점, 보정 계수를 반영해요.'],
  ask('영점을 뺀 측정값이 100g 추에서 20,000이에요. g 단위로 쓰려면 계수는 얼마인가요?','200~100~20000~2000000','측정값을 알려진 질량으로 나누면 1g당 측정값은 200이에요. 별도의 추로 결과도 확인하세요.'));
 add('블루투스 직렬 메시지 읽기','UART 방식의 블루투스 모듈로 내 기기에서 보낸 한 글자를 읽어요. SoftwareSerial의 인수는 보드 쪽 RX, TX 순서예요. 모듈의 데이터 모드 통신 속도와 신호 전압을 먼저 확인하세요.',
  ['모듈 TX에서 오는 데이터를 우노의 어느 핀에서 읽나요?','#include <SoftwareSerial.h>\nSoftwareSerial bt(10, 11);','D10~D11~D0~D1','첫 번째 인수가 소프트웨어 수신 핀이에요. 모듈의 TX 신호를 보드 RX에서 읽어요.'],
  fill('// 이 모듈의 데이터 모드는 9600bps예요.\nvoid setup() {\n  Serial.begin(115200);\n  bt.begin(___);\n}','9600~115200~10~11','USB 시리얼 모니터와 모듈 통신은 별도 포트예요. 각 상대 장치에 맞춰요.'),
  fill('if (bt.available() > 0) {\n  int c = bt.___(); // 수신 바이트 하나 꺼내기\n  Serial.write(c);\n}','read~available~println~begin','available은 대기 중인 바이트 수이고 read는 실제 바이트를 꺼내요.'),
  ['휴대폰에서 문자 1을 보냈어요. 어느 비교가 맞나요?','int c = bt.read();',"c == '1'~c == 1~c = 1~c == '0'",'문자 1의 코드와 정수 1은 달라요. 텍스트 명령은 문자 리터럴과 비교해요.']);
 add('GPS 수신 데이터 점검하기','TinyGPSPlus를 사용해 GPS 수신기의 NMEA 문장을 처리해요. 모듈이 보낸 문자를 빠짐없이 gps.encode()에 전달하고, 수신 여부와 위치의 유효성 및 갱신 시간을 구분하세요.',
  fill('TinyGPSPlus gps;\nwhile (port.available() > 0) {\n  gps.___(port.read());\n}','encode~read~available~begin','port에서 꺼낸 문자를 한 바이트씩 파서에 전달해 문장을 완성해요.'),
  fill('if (gps.location.___()) {\n  Serial.println(gps.location.lat(), 6);\n} // 유효한 위치인지 확인','isValid~age~lat~lng','isValid는 위치 데이터가 유효한지 알려 줘요. 최신 정보인지는 age로 별도 확인해요.'),
  ['마지막 위치 갱신 후 3200ms가 지났어요. fresh의 값은요?','bool fresh = gps.location.isValid()\n          && gps.location.age() < 2000;','false~true~3200~2000','유효한 위치라도 2초 이상 지난 값은 이 조건에서 제외돼요.'],
  ask('실행 후 충분히 기다려도 charsProcessed()가 0이에요. 먼저 무엇을 점검할까요?','수신 핀과 통신 속도, encode 호출 여부~위도 출력 소수 자릿수~지도의 확대 비율~온도 센서 설정','위성 위치를 얻기 전에도 수신기가 문장을 보낼 수 있어요. 문자 전달 경로부터 확인하세요.'));
 add('BME280으로 날씨 기록하기','Adafruit BME280 라이브러리로 작은 기상 기록기를 만들어요. I²C 주소를 확인해 bme.begin(주소)를 호출하고 온도, 상대 습도, 기압에 각각 단위를 붙여요.',
  fill('// 이 모듈은 주소 0x76으로 확인했어요.\nAdafruit_BME280 bme;\nvoid setup() {\n  if (!bme.begin(___)) { for (;;) {} }\n}','0x76~0x77~9600~A4','같은 센서라도 주소 설정이 다를 수 있으므로 확인한 값을 사용해요.'),
  ['Pa 단위 측정값이 100800일 때 hPa 값은요?','float hPa = bme.readPressure() / 100.0f;','1008~100800~100.8~10.08','1hPa는 100Pa이므로 100으로 나눠요.'],
  fill('float tC = bme.readTemperature();\nfloat rh = bme.___(); // 상대 습도(%)','readHumidity~readPressure~readTemperature~begin','BME280은 온도와 기압 외에 상대 습도도 측정해요.'),
  ['이 출력 순서와 일치하는 CSV 제목은요?','Serial.print(bme.readTemperature());\nSerial.print(",");\nSerial.println(bme.readPressure() / 100.0f);','temp_C,pressure_hPa~pressure_hPa,temp_C~temp_C,humidity_pct~humidity_pct,pressure_Pa','첫 번째 열은 섭씨 온도이고 두 번째 열은 hPa로 바꾼 기압이에요.']);
 add('DFPlayer Mini 소리 안내','DFRobotDFPlayerMini 라이브러리로 메모리 카드에 준비한 안내음을 재생해요. 모듈용 직렬 포트를 9600bps로 열고 player.begin(port)의 결과를 확인하세요. 예제에서는 트랙 번호가 확인된 카드를 사용해요.',
  fill('DFRobotDFPlayerMini player;\n// port.begin(9600) 이후\nif (!player.___(port)) {\n  Serial.println("Check player");\n}','begin~play~next~volume','begin에 모듈과 연결된 직렬 포트 객체를 전달해요.'),
  ['볼륨은 몇으로 설정되나요?','player.volume(8);\nplayer.play(2);','8~2~10~30','volume은 0부터 30 사이의 음량을 정하고 play는 트랙을 지정해요.'],
  fill('// 현재 곡 다음 트랙 재생\nplayer.___();','next~volume~available~begin','next는 다음 트랙 재생을 요청해요.'),
  ask('버튼을 오래 누르자 안내음이 계속 처음부터 재생돼요. 어떻게 고칠까요?','눌림이 시작될 때 한 번만 play 호출~loop마다 play를 두 번 호출~매번 메모리 카드 초기화~볼륨을 최대로 설정','버튼의 이전 상태와 현재 상태를 비교해 한 번 누를 때 한 번만 명령을 보내세요.'));
 add('TCA9548A로 같은 주소 나누기','센서 두 개의 I²C 주소를 모두 바꿀 수 없다면 TCA9548A의 서로 다른 채널에 연결해요. 기본 주소 0x70인 이 예제에서는 Wire.begin() 후 한 번에 한 채널만 열어요.',
  ['아래 0x70이 가리키는 장치는요?','Wire.beginTransmission(0x70);\nWire.write(1 << 2);\nWire.endTransmission();','멀티플렉서~채널 2의 센서 자체~우노의 D2~시리얼 모니터','멀티플렉서에 채널 선택 명령을 보낸 뒤 센서 고유 주소로 통신해요.'],
  ['0부터 세는 채널 3만 선택할 때 보낼 십진수는요?','byte mask = 1 << 3;','8~3~4~16','1을 왼쪽으로 세 칸 옮긴 0b00001000은 십진수 8이에요.'],
  fill('Wire.beginTransmission(0x70);\nWire.write(1 << channel);\nbyte status = Wire.___(); // 전송 완료와 상태 확인','endTransmission~begin~available~read','endTransmission은 대기한 바이트를 보내고 전송 결과를 반환해요.'),
  ask('동일한 주소의 센서가 채널 0과 1에 하나씩 있어요. 두 값을 구분해서 읽는 방법은요?','0만 열어 읽은 뒤 1만 열어 읽기~두 채널을 동시에 열고 같은 주소로 읽기~두 센서에 같은 변수 이름만 붙이기~항상 채널 0만 열기','선택한 센서만 보이도록 채널을 바꾸면 주소 충돌을 피할 수 있어요.'));
 window.ARD_I={units:['시간과 데이터 기록','무선 통신과 주변 장치'],lessons,labs:[
  ['기록을 마친 뒤 파일을 닫는 메서드 이름을 입력하세요.','File logFile = SD.open("LOG.CSV", FILE_WRITE);\nif (logFile) {\n  logFile.println("12:30,42");\n  logFile.___();\n}','close','close는 남은 데이터를 저장하고 열린 파일을 닫아요.'],
  ['한 채널만 선택할 때 1을 채널 번호만큼 왼쪽으로 이동시키는 연산자를 쓰세요.','byte channel = 5;\nWire.beginTransmission(0x70);\nWire.write(1 ___ channel);\nWire.endTransmission();','<<','채널 5에 해당하는 비트 하나만 켜면 값은 32예요.']
 ]};
})();
