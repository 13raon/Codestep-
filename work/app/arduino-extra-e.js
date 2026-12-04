// Reference APIs (external hardware lessons, no network calls in CodeStep):
// https://github.com/adafruit/Adafruit-PN532/blob/master/Adafruit_PN532.h
// https://github.com/adafruit/Adafruit-PN532/blob/master/examples/readMifare/readMifare.ino
// https://github.com/arduino/ArduinoCore-renesas/blob/main/libraries/WiFiS3/examples/WiFiWebClient/WiFiWebClient.ino
(() => {
 const lessons=[];
 let n=0;
 const q=(prompt,code,items,why)=>{
  const choices=items.split('~'), answer=[1,3,0,2,2,0,3,1,3,2,1,0,0,1,2,3][n++%16];
  [choices[0],choices[answer]]=[choices[answer],choices[0]];
  return {prompt,code,choices,answer,why};
 };
 const ask=(p,a,w)=>q(p,'',a,w);
 const fill=(c,a,w)=>q('빈칸에 들어갈 코드를 고르세요.',c,a,w);
 const add=(title,tip,...questions)=>lessons.push({title,tip,questions});
 add('NFC 리더와 태그의 역할','이 유닛은 실제 Adafruit PN532 모듈과 본인 소유의 ISO 14443A 학습용 태그를 가정해요. CodeStep에서는 코드를 읽고 결과를 예측해요. 가상 보드는 NFC를 지원하지 않아요.',
  ask('이 예제에서 태그를 가까이 대면 신호를 읽는 장치는요?','PN532 리더~조도 센서~서보 모터~피에조 부저','PN532가 가까운 태그와 통신하고 보드는 리더에서 결과를 받아요.'),
  ask('NFC를 처음 시험할 때 어떤 태그를 준비할까요?','호환되는 개인 실습용 태그 한 개~종이 바코드~적외선 리모컨~빈 USB 메모리','이 과정은 ISO 14443A 규격의 실습용 태그 한 개를 사용하는 예제예요.'),
  ask('이 유닛에서 I²C가 담당하는 구간은요?','아두이노와 PN532 사이~태그와 종이 사이~PC와 인터넷 사이~리더와 태그 사이의 무선 구간','보드와 리더는 I²C로 데이터를 주고받고 리더와 태그는 근거리 무선으로 통신해요.'),
  ask('보드와 리더가 없을 때 이 유닛에서 할 수 있는 일은요?','예시 반환값으로 조건문 결과 예측하기~실제 태그를 PC 화면에 대고 읽기~가상 LED로 NFC 신호 받기~보드 그림에서 전파 세기 측정하기','모의 입력으로 코드의 판단 과정을 연습할 수 있어요.'));
 add('I²C 리더 준비하기','Adafruit PN532 라이브러리를 사용해요. 모듈의 I²C 모드와 전압 호환성을 제품 설명서에서 확인하세요. 예제의 IRQ는 D2, RESET은 D3이며 데이터는 SDA, 클록은 SCL을 사용해요.',
  fill('#include <Wire.h>\n#include <___.h>\nAdafruit_PN532 nfc(2, 3);','Adafruit_PN532~WiFiS3~Servo~DHT','Adafruit_PN532.h에 이 예제의 리더 클래스가 선언돼요.'),
  q('두 인자는 무엇을 지정할까요?','Adafruit_PN532 nfc(2, 3);','IRQ 핀과 RESET 핀~SDA 핀과 SCL 핀~주파수와 부저 핀~태그 두 개의 번호','이 I²C 생성자는 IRQ와 RESET 순서로 핀 번호를 받아요.'),
  ask('모듈의 SDA는 보드 어디에 연결할까요?','SDA~SCL~RESET~내장 LED','I²C의 데이터는 SDA끼리, 클록은 SCL끼리 연결해요. 전원과 접지도 제품 사양에 맞춰야 해요.'),
  fill('void setup() {\n  Serial.begin(115200);\n  nfc.___(); // 리더 통신 초기화\n}','begin~print~connect~attach','begin은 리더와 통신할 준비를 해요.'));
 add('리더의 응답 확인하기','태그를 읽기 전에 getFirmwareVersion()으로 리더의 응답을 확인해요. 값이 0이면 초기화 실패로 처리하고, 응답이 있으면 SAMConfig()의 성공 여부를 확인해요.',
  fill('uint32_t version = nfc.___(); // 펌웨어 정보','getFirmwareVersion~readHumidity~localIP~available','펌웨어 정보는 리더가 응답하는지 확인할 때 사용할 수 있어요.'),
  q('version이 0이면 무엇이 출력될까요?','if (!version) Serial.println("no reader");\nelse Serial.println("ready");','no reader~ready~태그 번호~아무것도 출력되지 않음','0은 거짓이므로 !version이 참이에요.'),
  q('리더가 응답하지 않을 때 SAMConfig()도 실행될까요?','bool ready = version != 0 && nfc.SAMConfig();','아니요~항상 실행돼요~두 번 실행돼요~태그를 읽은 뒤 실행돼요','&&의 왼쪽 조건이 거짓이면 오른쪽 호출을 생략해요.'),
  q('setup에서 설정한 ready가 false일 때 loop는 어떻게 되나요?','void loop() {\n  if (!ready) return;\n  checkTag();\n}','이번 호출에서 태그 확인을 건너뜀~보드 영구 종료~태그 감지 성공~자동으로 리더를 교체함','초기화 성공 여부를 저장하고 매번 확인하면 준비되지 않은 리더에 읽기를 요청하지 않아요.'));
 add('태그 감지 결과 읽기','readPassiveTargetID는 감지 성공 여부를 반환해요. 예제에서는 UID가 4바이트 또는 7바이트인 실습용 태그를 사용하며, 식별자 자체는 출력하지 않아요.',
  q('감지에 성공했는지를 담는 변수는요?','uint8_t uid[7] = {};\nuint8_t len = 0;\nbool ok = nfc.readPassiveTargetID(\n  PN532_MIFARE_ISO14443A, uid, &len, 250);','ok~uid~len~250','함수 반환값이 ok에 저장돼요. uid와 len은 결과를 받는 별도 공간이에요.'),
  fill('uint8_t len = 0;\nbool ok = nfc.readPassiveTargetID(\n  PN532_MIFARE_ISO14443A, uid, ___, 250);','&len~len~*len~sizeof(len)','함수가 길이를 기록할 수 있도록 len의 주소를 전달해요.'),
  q('마지막 인자 250의 의미는요?','nfc.readPassiveTargetID(\n  PN532_MIFARE_ISO14443A, uid, &len, 250);','응답 대기 제한 시간 250ms~태그 수 250개~거리 250cm~250번 핀','0을 쓰면 무기한 기다릴 수 있어요. 여기서는 밀리초 단위 제한을 지정했어요.'),
  q('ok가 false이면 어떻게 처리할까요?','if (ok) Serial.println(len);','길이를 출력하지 않아요~이전 길이를 그대로 출력해요~항상 7을 출력해요~자동으로 태그에 기록해요','읽기 성공을 확인한 뒤에만 이번 결과를 사용해요.'));
 add('한 번 대면 한 번 세기','예제에서는 한 번의 미감지를 태그가 사라진 것으로 간주해요. 실물에서는 잠깐 놓치는 경우가 있어 여러 번 연속으로 미감지될 때만 상태를 바꿀 수도 있어요.',
  q('처음 감지된 순간만 참이 되는 식은요?','// seen은 이전 감지 상태, ok는 현재 상태\nbool arrived = ___;','ok && !seen~ok && seen~!ok && seen~!ok && !seen','현재는 감지되고 이전에는 감지되지 않은 순간이에요.'),
  q('초기 seen이 false이고 결과가 참, 참, 거짓, 참이면 몇 번 셀까요?','if (ok && !seen) ++count;\nseen = ok;','2~1~3~4','첫 번째와 네 번째에서 미감지 상태가 감지 상태로 바뀌어요.'),
  ask('호출 사이에 이전 감지 상태를 유지할 선언은요?','loop 안의 static bool seen = false;~loop 안의 일반 지역 변수 bool seen = false;~loop마다 seen = false 실행~매번 새 배열에 false 저장','static 지역 변수는 한 번만 초기화되고 다음 호출에서도 값을 유지해요.'),
  q('seen을 먼저 갱신하면 이 조건은 언제 참일까요?','seen = ok;\nif (ok && !seen) ++count;','항상 거짓~감지할 때마다 참~두 번째만 참~태그를 뗄 때 참','같은 상태가 동시에 참과 거짓일 수 없으므로 비교를 먼저 해야 해요.'));
 add('Wi-Fi 보드와 통신 객체','이 유닛은 WiFiS3를 쓰는 UNO R4 WiFi가 이미 본인의 Wi-Fi에 연결된 상황을 가정해요. UNO R3에는 Wi-Fi가 내장돼 있지 않아요. CodeStep의 가상 보드는 실제 Wi-Fi 요청을 보내지 않아요.',
  ask('이 예제의 보드와 라이브러리 조합은요?','UNO R4 WiFi와 WiFiS3~UNO R3 단독과 Servo~Nano Classic 단독과 Wire~Mega 2560 단독과 DHT','UNO R4 WiFi용 예제를 읽는 과정이에요. 보드마다 지원 라이브러리가 달라요.'),
  fill('#include <___.h>\nWiFiClient client;','WiFiS3~Servo~Wire~Adafruit_PN532','WiFiS3.h에서 네트워크 객체와 클라이언트를 사용할 수 있어요.'),
  q('서버와 TCP 연결을 만들 때 사용할 객체 이름은요?','WiFiClient client;','client~WiFiClient~server~Serial','WiFiClient는 타입이고 client가 만들어진 객체의 이름이에요.'),
  ask('이 앱에서 다음 예제의 전송 결과를 어떻게 연습하나요?','주어진 연결 상태와 응답을 보고 코드 흐름을 예측해요~실제 서버를 자동 실행해요~보드 그림에서 무선 신호를 송신해요~LED를 켜면 인터넷에 연결돼요','여기서는 네트워크를 사용하지 않고 코드를 읽고 판단해요.'));
 add('Wi-Fi 연결 상태 확인하기','WiFi.status()와 WL_CONNECTED를 비교해요. Wi-Fi에 연결되어 있어도 별도로 서버 연결이 성공했는지 확인해야 해요.',
  fill('if (WiFi.status() == ___) {\n  Serial.println("online");\n}','WL_CONNECTED~HIGH~OUTPUT~WL_DISCONNECTED','WL_CONNECTED는 Wi-Fi에 연결된 상태를 뜻해요.'),
  q('연결이 끊긴 경우 sendReading은 실행될까요?','void loop() {\n  if (WiFi.status() != WL_CONNECTED) return;\n  sendReading();\n}','이번 호출에서는 실행되지 않아요~두 번 실행돼요~항상 실행돼요~무조건 업로드돼요','return을 만나면 이번 loop 호출이 끝나요.'),
  q('다음 코드로 확인하는 주소는요?','IPAddress ip = WiFi.localIP();\nSerial.println(ip);','보드에 할당된 로컬 IP~항상 서버의 IP~보드의 핀 번호~서버의 포트 번호','localIP는 네트워크에 연결된 보드 자신의 주소예요.'),
  ask('Wi-Fi 연결은 성공했지만 내 실습 서버가 꺼져 있다면요?','서버 연결은 실패할 수 있어요~요청이 반드시 성공해요~서버가 자동으로 켜져요~측정값이 무조건 0이 돼요','무선 네트워크 연결과 대상 서비스의 실행 여부는 별개예요.'));
 add('서버 주소와 포트 구분하기','본인이 관리하는 로컬 실습 서버가 192.168.1.50의 TCP 8080번 포트에서 요청을 받는다고 가정해요. 주소와 포트 모두 예시예요.',
  q('서버를 나타내는 IP 주소는요?','IPAddress server(192, 168, 1, 50);\nunsigned int port = 8080;','192.168.1.50~8080~192.168.1.8080~50.1.168.192','네 숫자를 순서대로 점으로 구분해요.'),
  q('8080은 무엇을 나타내나요?','client.connect(server, 8080);','서버의 TCP 포트~센서의 아날로그 값~보드의 IP 주소~메시지의 길이','IP가 대상 장치를 지정하고 포트가 그 장치의 통신 서비스를 구분해요.'),
  fill('if (client.___(server, 8080)) {\n  sendRequest();\n}','connect~status~localIP~analogRead','connect의 성공 여부를 확인하고 나서 요청을 보내요.'),
  q('connect가 실패하면 어떤 문자가 출력되나요?','if (client.connect(server, 8080)) Serial.print("A");\nelse Serial.print("B");','B~A~AB~8080','연결 실패는 거짓으로 평가되므로 else가 실행돼요.'));
 add('센서 값을 HTTP 요청에 담기','실습 서버에는 저장하지 않고 값을 확인해 돌려주는 /preview 경로가 있다고 가정해요. 예제는 본인 로컬 환경의 공개 가능한 숫자만 사용해요.',
  q('raw가 530일 때 완성되는 첫 줄은요?','client.print("GET /preview?light=");\nclient.print(raw);\nclient.println(" HTTP/1.1");','GET /preview?light=530 HTTP/1.1~GET /preview?light=raw HTTP/1.1~530 GET HTTP/1.1~GET /preview HTTP/530','print가 보낸 글과 숫자를 이어 붙이고 마지막 println에서 줄을 끝내요.'),
  q('요청의 경로와 쿼리 문자열을 구분하는 기호는요?','GET /preview?light=530 HTTP/1.1','?~=~/~.','물음표 다음에 light라는 이름과 530이라는 값이 와요.'),
  q('서버 주소와 포트에 맞는 Host 헤더는요?','// 192.168.1.50의 8080번 포트에 연결했어요.','Host: 192.168.1.50:8080~Host: 8080~Host: /preview~Host: light=530','기본 포트와 다른 8080을 주소 뒤에 함께 적어요.'),
  q('마지막 빈 줄의 역할은요?','client.println("Host: 192.168.1.50:8080");\nclient.println("Connection: close");\nclient.println();','HTTP 헤더가 끝났음을 알림~보드 초기화~센서 값 한 번 더 전송~Wi-Fi 연결 해제','요청 헤더의 마지막에는 빈 줄을 보내요.'));
 add('응답 읽고 연결 정리하기','서버가 보낸 데이터를 읽고 HTTP 상태를 확인해요. 읽을 수 있는 데이터가 아직 없을 때는 대기 시간 제한도 확인하세요. 처리가 끝나면 client.stop()으로 연결을 정리해요.',
  q('지금 읽을 수 있는 응답 바이트 수를 알려 주는 메서드는요?','if (client.___() > 0) { /* 응답 읽기 */ }','available~connect~stop~localIP','available은 버퍼에 도착한 데이터의 양을 알려 줘요.'),
  fill('while (client.available() > 0) {\n  int ch = client.___(); // 한 바이트 소비\n  Serial.write(ch);\n}','read~peek~stop~flush','read는 읽은 바이트를 버퍼에서 제거해요. peek는 그 바이트를 남겨 둬요.'),
  q('이 응답의 HTTP 상태 코드는요?','HTTP/1.1 200 OK','200~1~8080~530','200은 요청이 성공했음을 나타내는 상태 코드예요.'),
  q('응답 처리를 마친 뒤 아래 호출이 정리하는 대상은요?','client.stop();','현재 클라이언트의 서버 연결~아두이노 전체 전원~모든 Wi-Fi 장치~센서의 핀 번호','현재 TCP 연결을 닫아요. Wi-Fi 자체를 끊는 명령과는 별개예요.'));
 window.ARD_E={units:['NFC 태그 읽기','Wi-Fi로 센서 값 보내기'],lessons,labs:[
  ['감지 결과의 길이를 기록할 수 있도록 len의 주소를 전달하는 연산자 한 글자를 쓰세요.','uint8_t uid[7] = {};\nuint8_t len = 0;\nbool ok = nfc.readPassiveTargetID(\n  PN532_MIFARE_ISO14443A, uid, ___len, 250);','&','세 번째 인자는 읽은 길이를 기록할 변수의 주소예요.'],
  ['Wi-Fi 연결이 확인된 경우에만 전송을 시도하도록 상태 상수 이름을 채우세요.','if (WiFi.status() == ___) {\n  sendReading();\n}','WL_CONNECTED','WiFiS3에서 네트워크 연결 상태를 확인한 다음 서버 연결을 시도해요.']
 ]};
})();
