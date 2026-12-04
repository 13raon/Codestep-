// Local search hints only. The search screen also sends the learner's original
// phrase to GitHub. No translation service, account or network is used here.
const Ko471=(()=>{
 const words=new Map();
 const normal=s=>s.normalize('NFKC').toLowerCase();
 const add=(s,term,lang='')=>words.set(normal(s),{term,lang});
 // Each line starts with aliases (no spaces), then the GitHub search phrase.
 function load(data,lang=false){
  for(const row of data.trim().split('\n')){
   const [aliases,...phrase]=row.trim().split(/\s+/),value=phrase.join(' ');
   for(const a of aliases.split('|'))add(a,value,lang?value:'');
   if(lang)add(value,value,value)
  }
 }
 load(`
파이썬|파이선|파이썬3|파이썬삼|python3|py Python
자바스크립트|자바스크립|자스|js JavaScript
타입스크립트|타입스크립|ts TypeScript
자바 Java
씨플러스플러스|시플러스플러스|씨쁠쁠|씨뿔뿔|씨플플|시플플|씨피피|cpp|c플러스플러스|c언어++ C++
씨언어|시언어|c언어 C
씨샵|시샵|씨샤프|c샵|c샤프|csharp C#
코틀린 Kotlin
스위프트 Swift
러스트 Rust
고랭|golang|고언어 Go
루비 Ruby
다트 Dart
루아 Lua
스칼라 Scala
줄리아 Julia
엘릭서 Elixir
피에이치피 PHP
에이치티엠엘 HTML
씨에스에스 CSS
셸스크립트|쉘스크립트|배시|bash Shell
펄 Perl
매트랩 MATLAB
`,true);
 load(`
예시|예제|샘플|예제코드|코드예제|샘플코드|예제모음|예제프로젝트|실습예제 examples
튜토리얼|따라하기|강좌|배우기|강의|활용법|사용법|실습 tutorial
입문|초보자|초보|초급|입문자|처음배우는 beginner
기초|기본 basics
심화|고급 advanced
문서|명세서 documentation
가이드|안내서 guide
치트시트 cheatsheet
로드맵 roadmap
템플릿|보일러플레이트|기본틀 template
시작키트|스타터 starter
라이브러리 library
프레임워크 framework
도구|툴 tools
모음집|모음|추천목록 awesome
강의자료 course
연습문제|문제풀이 exercises
알고리즘 algorithms
자료구조 data structures
연결리스트|링크드리스트 linked list
이진트리 binary tree
우선순위큐 priority queue
힙 heap
큐 queue
스택 stack
해시맵 hashmap
정렬 sort
재귀 recursion
이진탐색 binary search
동적계획법|다이나믹프로그래밍 dynamic programming
최단경로 shortest path
길찾기 pathfinding
코딩테스트|코테 competitive programming
백준 baekjoon
프로그래머스 programmers
리트코드 leetcode
포인터 pointer
메모리 memory
스마트포인터 smart pointer
함수 function
반복문 loop
조건문 conditional
변수 variable
문자열 string
배열 array
상속 inheritance
객체지향 oop
클래스 class
비동기 async
멀티스레드|멀티쓰레드 multithreading
병렬처리 parallel
컴파일러 compiler
인터프리터 interpreter
디버깅 debugging
디버거 debugger
단위테스트 unit testing
테스트 testing
자동화 automation
프로그램|응용프로그램|애플리케이션|어플리케이션|앱|어플 app
웹 web
웹앱 web app
홈페이지|웹사이트|웹페이지|사이트 website
프론트엔드|프런트엔드 frontend
백엔드 backend
풀스택 fullstack
반응형 responsive
모바일 mobile
데스크탑|데스크톱 desktop
안드로이드 android
아이폰 ios
아이패드 ipad
윈도우|윈도|윈도우즈 windows
맥|맥북|맥오에스 macos
리눅스 linux
우분투 ubuntu
도커 docker
쿠버네티스 kubernetes
배포 deployment
호스팅 hosting
홈서버 home server
웹서버 web server
서버 server
클라이언트 client
실시간 realtime
네트워크 network
소켓 socket
웹소켓 websocket
데이터베이스|데이타베이스 db
마이시퀄|마이에스큐엘 mysql
포스트그레스|포스트그레SQL postgresql
몽고디비 mongodb
레디스 redis
파이어베이스 firebase
로컬 local
저장소 repository
버전관리 git
깃허브|깃헙 github
깃허브액션|깃허브액션스 github actions
깃 git
플러그인 plugin
확장기능|확장프로그램 extension
크롬 chrome
브라우저 browser
터미널 terminal
명령줄|명령행 cli
관리자페이지 admin dashboard
대시보드 dashboard
차트 chart
그래프 graph
시각화 visualization
데이터분석 data analysis
데이터과학 data science
머신러닝|기계학습 machine learning
딥러닝|심층학습 deep learning
인공지능|에이아이 ai
생성형인공지능|생성형ai generative ai
신경망 neural network
자연어처리 nlp
대규모언어모델|언어모델 llm
추천시스템 recommender
챗지피티|챗gpt chatgpt
챗봇|채팅봇|챗보트 chatbot
채팅|대화 chat
메신저 messenger
봇 bot
디스코드 discord
카카오톡|카톡 kakaotalk
텔레그램 telegram
슬랙 slack
트위치 twitch
유튜브 youtube
스포티파이 spotify
네이버 naver
구글 google
카카오 kakao
지도 map
지도앱 map app
날씨|일기예보|기상정보|기상 weather
미세먼지 air quality
주식 stock
가격 price
환율 exchange rate
쇼핑몰|전자상거래 ecommerce
장바구니 shopping cart
결제 payment
회원가입 signup
로그인 login
로그아웃 logout
사용자인증|인증 authentication
프로필 profile
게시판 board
블로그 blog
포트폴리오 portfolio
이력서 resume
위키 wiki
커뮤니티 community
댓글 comments
검색엔진 search engine
검색기 search
번역기|번역 translator
사전 dictionary
한국어|한글|한글판 korean
영어 english
일본어 japanese
언어 language
학습용|교육용 education
학습|공부 learning
단어장 vocabulary
퀴즈 quiz
플래시카드 flashcards
듀오링고 duolingo
계산기 calculator
공학용계산기 scientific calculator
단위변환기 unit converter
스톱워치 stopwatch
타이머 timer
디지털시계 digital clock
시계 clock
알람 alarm
메모장 notepad
메모|노트 notes
일기장|일기 diary
일정관리|스케줄러 scheduler
달력|캘린더 calendar
알림 notifications
출석|출결 attendance
목록 list
할일|할일목록|할일관리|투두|투두리스트 todo
가계부 expense tracker
습관관리 habit tracker
건강 health
운동 fitness
음식 food
요리|레시피 recipe
도서관리 library management
재고관리 inventory
파일관리자 file manager
파일 file
그림판 paint
편집기|에디터 editor
코드편집기 code editor
마크다운 markdown
문서편집기 text editor
엑셀 excel
스프레드시트 spreadsheet
파일변환기 converter
바코드 barcode
큐알코드|qr코드 qr code
리액트|리엑트 react
리액트네이티브 react native
뷰|뷰js|뷰제이에스 vue
앵귤러 angular
스벨트 svelte
넥스트|넥스트js|넥스트제이에스 nextjs
노드|노드js|노드제이에스 nodejs
익스프레스 express
장고 django
플라스크 flask
패스트api|패스트에이피아이 fastapi
스프링 spring
스프링부트 spring boot
플러터 flutter
부트스트랩 bootstrap
테일윈드 tailwind
판다스 pandas
넘파이 numpy
주피터 jupyter
텐서플로|텐서플로우 tensorflow
파이토치 pytorch
오픈시브이|오픈씨브이|오픈cv opencv
컴퓨터비전 computer vision
얼굴인식 face recognition
손동작인식 gesture recognition
객체탐지|객체인식|사물인식|물체감지 object detection
문자인식|글자인식 ocr
음성인식 speech recognition
음성합성|음성변환 text to speech
음성 voice
이미지|사진|그림 image
이미지처리|영상처리 image processing
이미지생성 image generation
분류 classification
인식 recognition
감지|탐지 detection
웹캠 webcam
카메라 camera
동영상|영상|비디오 video
음악|노래 music
소리|오디오 audio
플레이어|재생기 player
피아노 piano
기타연주 guitar
게임 game
게임엔진 game engine
유니티 unity
언리얼|언리얼엔진 unreal engine
고도엔진|고닷 godot
파이게임 pygame
마인크래프트|마크 minecraft
로블록스 roblox
모드 mod
슈팅게임 shooter
퍼즐 puzzle
보드게임 board game
체스 chess
오목 gomoku
테트리스 tetris
스네이크게임|뱀게임 snake game
벽돌깨기 breakout
지뢰찾기 minesweeper
가위바위보 rock paper scissors
숫자맞추기 number guessing
플랫포머 platformer
리듬게임 rhythm game
경주게임|레이싱게임 racing game
이차원|2차원 2d
삼차원|3차원 3d
그래픽|그래픽스 graphics
애니메이션 animation
시뮬레이터|시뮬레이션 simulator
물리엔진 physics engine
아두이노|아두이노보드|아두이노호환보드|아두이노스케치|arduino arduino
에스피32|이에스피32|이에스피삼십이 esp32
이에스피8266 esp8266
노드엠씨유 nodemcu
레오나르도 leonardo
프로미니 pro mini
네오픽셀|네오픽쎌|네오픽샐|네오픽셀led|네오픽셀엘이디|네오픽셀모듈|네오-픽셀|neopixel|neo-pixel|neopixels neopixel
스트립 strip
네오픽셀led스트립|네오픽셀엘이디스트립 neopixel strip
네오픽셀링 neopixel ring
네오픽셀매트릭스 neopixel matrix
네오픽셀바 neopixel strip
네오픽셀스트립 neopixel strip
에이다프루트|아다프루트 adafruit
패스트엘이디|패스트led|fastled fastled
알지비|알쥐비|rgb rgb
엘이디스트립|led스트립|띠조명 led strip
엘이디매트릭스|led매트릭스|도트매트릭스 led matrix
무지개 rainbow
색상|색깔 color
밝기 brightness
조명 lighting
효과 effects
피에조|피에조부저 piezo
알에프아이디|rfid리더기|rfid센서 rfid
엔에프씨리더기|nfc리더기|nfc모듈 nfc
온도센서 temperature sensor
습도센서 humidity sensor
토양수분센서|토양습도센서 soil moisture
수위센서 water level
기압센서 pressure sensor
미세먼지센서 dust sensor
가스센서 gas sensor
인체감지센서|인체감지|pir센서 pir
자이로|자이로스코프 gyroscope
자기장센서 magnetometer
지피에스 gps
조이스틱 joystick
가변저항 potentiometer
로터리엔코더 rotary encoder
모터드라이버 motor driver
스테핑모터|스텝핑모터 stepper
진동모터 vibration motor
오엘이디|올레드|유기발광다이오드|oled디스플레이 oled
엘씨디|엘시디|lcd디스플레이 lcd
터치스크린 touchscreen
세븐세그먼트|7세그먼트 seven segment
시리얼통신|시리얼 serial
아이투씨|아이투시 i2c
실시간시계 rtc
마이크|마이크로폰 microphone
스피커 speaker
무선 wireless
지피아이오 gpio
피카메라 picamera
카메라모듈 camera
우노 uno
나노 nano
메가 mega
라즈베리파이|라즈베리|라즈베리파이보드|라즈베리pi|라즈베리파이보드용|raspberrypi|rpi raspberry pi
라즈베리파이제로 raspberry pi zero
피코 pico
마이크로비트 microbit
마이크로파이썬 micropython
센서 sensor
초음파|초음파센서 ultrasonic
온도 temperature
습도 humidity
온습도|온습도센서 temperature humidity
조도센서 light sensor
거리측정 distance
적외선 infrared
가속도계|가속도센서 accelerometer
자이로센서 gyroscope
모듈 module
서보|서보모터|서보모타 servo
스테퍼모터|스텝모터 stepper
모터 motor
직류모터|dc모터 dc motor
릴레이 relay
버저|부저 buzzer
버튼 button
스위치 switch
엘이디 led
발광다이오드 led
신호등 traffic light
전광판 led matrix
디스플레이|화면 display
액정 lcd
와이파이|와이파이연결|무선랜 wifi
블루투스 bluetooth
통신 communication
엔에프씨 nfc
스마트홈|홈오토메이션 smart home
홈어시스턴트 home assistant
스마트팜 smart farm
자동급수|자동물주기 plant watering
사물인터넷 iot
로봇 robot
로봇팔 robotic arm
자동차|자동차량 car
알씨카|rc카 rc car
원격제어 remote control
제어 control
연결 connection
연동 integration
회로 circuit
브레드보드 breadboard
점퍼선 jumper wire
깜빡이기|깜빡임|깜박이기 blink
만들기|만들고|만든|만드는|만들어|제작|제작한|제작하기|구현|구현한|구현하기|개발한|개발|작성한|작성된|만들어진|만들어보고싶어|만들어줘|만들어주세요
활용한|활용해서|활용|사용한|사용하는|사용하여|사용해서|사용|이용|이용한|이용해서|이용하는|기반|기반의|관련|관련된|위한|위해|대한|간단한|쉬운|좋은|괜찮은|다양한|유명한|쓸만한
찾아줘|찾아주세요|찾아봐|찾기|추천|추천해줘|추천해주세요|보여줘|보여주세요|알려줘|알려주세요|검색|검색해줘|검색해주세요|하고싶어|할수있는|하고|싶어|싶어요|좀|있는|하는|하는법|해줘|해주세요|주세요|나는|내가|제가|어떻게|방법|어떤|가능한|할만한
프로젝트|오픈소스|공개소스|소스코드|소스|코드|레포|레포지토리|리포지토리
제어하는법|제어하기|제어방법 control
검색했는데|안나와|안나오는데|찾고싶어|검색할래|대해|대해서|관한|관해서|대하여|관해|알아보기|알려줄래|찾아줄래|찾아보고싶어|추천좀|검색해|있을까|있나요|있어|할수있어|궁금해|쓰는|쓸수있는|쓴|된|보여줄래|써서|할때|어떻게해|찾을래
`);
 // Normalize common part numbers even when split into letters and digits.
 const models=new Map();
 for(const name of 'ws2811 ws2812 ws2812b ws2813 ws2815 sk6812 apa102 esp32 esp8266 esp32s3 esp32c3 dht11 dht22 ssd1306 sh1106 mpu6050 bme280 bmp280 ds18b20 ds3231 max7219 pn532 rc522 mfrc522 sg90 mg996r l298n l293d rp2040 rp2350 tcs34725 bh1750 pca9685 tm1637 hx711 lcd1602 ws2812b-eco hc-sr04 hc-sr501 hc-05 hc-06 esp32-cam'.split(' ')){
  models.set(name.replace(/-/g,''),name);
  add(name,name)
 }
 for(const n of ['3','4','5','400','3b','4b','3b+','zero','zero2w']){
  const phrase='raspberry pi '+n;
  for(const prefix of ['라즈베리파이','raspberrypi','rpi'])add(prefix+n,phrase)
 }
 // Strip endings only after a known stem. Unmapped Korean names stay searchable.
 const endings='으로부터|에서는|으로는|으로도|이라고|에서|으로|처럼|까지|부터|하고|이랑|라는|이나|랑|로|과|와|이|가|을|를|의|은|는|도|에|만|용|들|좀'.split('|');
 const prefixes=new Map();
 for(const alias of words.keys()){
  if(!prefixes.has(alias[0]))prefixes.set(alias[0],[]);
  prefixes.get(alias[0]).push(alias)
 }
 for(const list of prefixes.values())list.sort((a,b)=>b.length-a.length);
 function parts(word){
  if(words.has(word))return [words.get(word)];
  if(!/[가-힣]/.test(word))return null;
  // Only expand a compound when all pieces are known, so partial matches
  // do not turn a Korean proper noun into a collection of unrelated topics.
  const memo=new Map();
  function split(s){
   if(!s)return [];
   if(memo.has(s))return memo.get(s);
   for(const stem of prefixes.get(s[0])||[]){
    if(!s.startsWith(stem))continue;
    const tail=s.slice(stem.length);
    for(const suffix of ['',...endings]){
     if(suffix&&!tail.startsWith(suffix))continue;
     const rest=split(tail.slice(suffix.length));
     if(rest)return [words.get(stem),...rest]
    }
   }
   memo.set(s,null);return null
  }
  return split(word)
 }
 function parse(text){
  const raw=String(text??'').trim().slice(0,250);
  const tokens=normal(raw).replace(/([가-힣])하는\s+법(?=\s|$)/g,'$1하는법').replace(/([가-힣])[-_]([가-힣])/g,'$1 $2').match(/[\p{L}\p{N}_+#.-]+/gu)?.map(w=>w.replace(/^[.-]+|[.-]+$/g,'')).filter(Boolean)||[];
  const terms=[],langs=new Set();
  for(let i=0;i<tokens.length;i++){
   let word=tokens[i],found;
   // Model matching is exact, so an unlisted part number survives intact.
   for(let j=Math.min(i+4,tokens.length);j>i;j--){
    const joined=tokens.slice(i,j).join('').replace(/[-_]/g,'');
    const key=joined.replace(/[가-힣]+$/,'');
    if(!key||!models.has(key))continue;
    const tail=joined.slice(key.length);
    if(tail&&!endings.includes(tail)&&!parts(tail))continue;
    found=[{term:models.get(key)},...(tail&&!endings.includes(tail)?parts(tail):[])];
    i=j-1;break
   }
   // Spaced variants such as "라즈베리 파이" and "서보 모터를".
   for(let j=Math.min(i+4,tokens.length);!found&&j>i+1;j--){
    const phrase=tokens.slice(i,j).join('');
    if(!/[가-힣]/.test(phrase)&&!['neopixel','neopixels','fastled','raspberrypi'].includes(phrase))continue;
    const stem=words.has(phrase)?phrase:endings.map(e=>phrase.endsWith(e)?phrase.slice(0,-e.length):'').find(v=>words.has(v));
    if(stem){found=[words.get(stem)];i=j-1;break}
   }
   if(!found)found=parts(word);
   if(!found){
    const mixed=word.match(/^([a-z0-9_.+#-]+)([가-힣]+)$/);
    if(mixed){
     if(endings.includes(mixed[2]))word=mixed[1];
     else if(parts(mixed[2]))found=[{term:mixed[1]},...parts(mixed[2])]
    }
   }
   for(const part of found||[{term:word}]){
    if(part.lang)langs.add(part.lang);
    else if(part.term&&!terms.includes(part.term))terms.push(part.term)
   }
  }
  const language=langs.size===1?[...langs][0]:'';
  if(langs.size>1)terms.unshift(...langs);
  const english=terms.join(' ')||language||(/오픈\s*소스/.test(raw)?'open source':raw);
  return {english,language}
 }
 return {parse}
})();
