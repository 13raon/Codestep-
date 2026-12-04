const extraModules=[window.ARD_A,window.ARD_B,window.ARD_C,window.ARD_D,window.ARD_E,window.ARD_F,window.ARD_G,window.ARD_H,window.ARD_I].filter(Boolean);
for(const ext of extraModules){
 COURSES.arduino.push(...ext.lessons);
 LABS.arduino.push(...ext.labs);
 units.arduino+='|'+ext.units.join('|')
}
const arduinoOrder=[0,4,1,5,2,3,10,6,7,11,8,14,15,12,13,16,17,18,19,20,21,9].filter(i=>i<LABS.arduino.length);
const demoBase=examples.length;
const demoMasks=[1,2,4,12,16,32,64,129,256,7];
ARD_D.lessons.forEach((l,i)=>examples.push(['실습 · '+l.title,demoMasks[i],l.questions[1].code]));
function openModuleSketch(id){
 const c=simConfig();c.board=0;c.example=demoBase+id-50;save();nav('sim')
}
function inBoard(){return lang()==='arduino'&&!advanced()}
function demoBtn(id){return inBoard()&&id>=50&&id<60?btn('회로 예제 열기','openModuleSketch('+id+')','outline full'):''}
function moduleCatalog(){
 if(!inBoard())return;
 popup('아두이노 모듈 찾기',`<input type="search" class="catalog-query" aria-label="모듈 검색" placeholder="예: 서보, NFC, OLED, Wi-Fi" oninput="findModules(this.value)"><div id="catalog-rows" class="stack"></div>`);
 findModules('');$('.catalog-query').focus()
}
function moduleKit(id){
 const u=Math.floor(id/5);
 if(u===12)return 'NFC · Adafruit PN532 · I²C';
 if(u===13)return '와이파이 · UNO R4 WiFi · WiFiS3';
 if(u===14)return '디스플레이 · UNO R3 · HD44780 LCD · LiquidCrystal';
 if(u===15)return '디스플레이 · UNO R3 · OLED · Adafruit SSD1306 / GFX';
 if(u===10||u===11)return 'UNO R3 · 가상 회로 실습';
 if(u>=16)return '모듈별 코드 읽기 · 가상 회로 미지원';
 return ''
}
function findModules(query){
 const clean=x=>x.trim().toLowerCase().replace(/[·_-]/g,'').replace(/\s+/g,' ').replace(/서보 모터/g,'서보모터').replace(/와이 파이/g,'와이파이').replace(/wi fi/g,'wifi');
 const q=clean(query),cards=[];
 for(const u of unitOrder()){
  const title=unit(u);
  for(let j=0;j<5;j++){
   const id=u*5+j,l=lessons()[id];
   if(!clean([title,l.title,l.tip,moduleKit(id),...l.questions.map(q=>q.code),u===13?'와이파이':u===12?'엔에프씨':u===14?'액정':u===15?'올레드':''].join(' ')).includes(q))continue;
   const sim=id>=50&&id<60;
   cards.push({id,sim,html:`<button class="listbtn" onclick="moduleDetails(${id})"><div><small>유닛 ${unitNumber(u)} · ${safe(title)}</small>${safe(l.title)}</div><small class="${sim?'tag':''}">${sim?'회로 실습':'개념 학습'} ›</small></button>`})
  }
 }
 $('#catalog-rows').innerHTML=cards.sort((a,b)=>Number(b.sim)-Number(a.sim)).map(x=>x.html).join('')||'<p class="soft">일치하는 레슨이 없어요. 다른 이름으로 검색해 보세요.</p>'
}
function moduleDetails(id){
 const l=lessons()[id],u=Math.floor(id/5);
 const kit=moduleKit(id),example=l.questions.find(q=>q.code&&!q.code.includes('___'));
 const preview=example?'<details><summary>예제 코드 보기</summary><pre style="white-space:pre-wrap;overflow-wrap:anywhere">'+safe(example.code)+'</pre></details>':'';
 popup(safe(l.title),(kit?'<small class="soft">'+safe(kit)+'</small>':'')+'<p>'+safe(l.tip)+'</p>'+preview+demoBtn(id)+btn('유닛 '+unitNumber(u)+' 학습 경로 보기','goUnit('+u+')','full')+btn('모듈 목록으로','moduleCatalog()','outline full'))
}
