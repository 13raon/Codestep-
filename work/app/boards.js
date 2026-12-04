// Original vector illustrations. Pin order follows the official Arduino top views
// for A000066, A000005 and A000067. Coordinates are illustrative, not to scale.
(() => {
 const ink='#173447', silver='#cfdee4', white='#f4ffff', gold='#ffce4b';
 const R=(x,y,w,h,c,r=1,extra='')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}" ${extra}/>`;
 const C=(x,y,r,c,extra='')=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" ${extra}/>`;
 const T=(x,y,s,size=8,c=white,w=700)=>`<text x="${x}" y="${y}" font-size="${size}" fill="${c}" font-weight="${w}" text-anchor="middle">${s}</text>`;
 const P=(d,f)=>`<path d="${d}" fill="${f}"/>`;
 const n=(len,fn)=>Array.from({length:len},(_,i)=>fn(i)).join('');
 const hole=(x,y,r=5)=>C(x,y,r,'#89c1b9')+C(x,y,r-1.5,'#dff4ef')+C(x,y-0.7,r-2,'#afd6d1')+C(x,y+0.8,r-2.6,'#eafaf7');
 const cap=(x,y,r=7)=>C(x,y+1,r+1,ink)+C(x,y,r,silver)+C(x,y,r-1,'#eef6f6')+P(`M${x-2} ${y-r+1}a${r-1} ${r-1} 0 0 0 0 ${2*r-2}Z`,'#849eae');
 const smd=(x,y,w=9,c='#d8b580')=>R(x,y,w,4,'#d6e0e3',.6)+R(x+1.7,y,w-3.4,4,c,.2);
 const pads=(x,y,num,step=7)=>n(num,i=>smd(x,y+i*step,10,i%2?'#304d5a':'#edcd96'));
 const rst=(x,y)=>R(x-10,y-9,20,19,'#366272',3)+R(x-9,y-9,18,17,silver,3)+C(x,y,6,'#7a3943')+C(x,y-1,5.5,'#f2545e')+C(x-1.5,y-2,2.5,'#ff8184');
 const usb=(x,y,mini=false)=>`<g transform="translate(${x} ${y}) scale(${mini ? .84 : 1})">`+
   R(3,2,37,36,'#255668',3)+R(0,0,38,35,'#829ba9',3)+R(0,0,37,32,silver,2)+R(3,3,32,26,'#edf5f6',2)+R(4,5,28,22,'#c4d3dc',1)+
   (mini?R(0,2,6,29,ink)+R(0,6,3,21,'#708b9f')+R(14,3,7,4,'#7891a1')+R(14,25,7,4,'#7891a1'):R(0,0,4,34,'#f6fbff')+R(6,4,2,25,'#94acba')+R(16,6,8,4,'#7694a5')+R(16,22,8,4,'#7694a5'))+'</g>';
 const power=(x,y)=>R(x,y,36,28,'#102d3a',3)+R(x+2,y,30,24,'#263f50',3)+R(x,y-1,9,29,'#0d2433',2)+R(x+1,y+2,6,22,'#3a5564')+R(x+11,y+3,18,3,'#506575');
 function qfp(x,y,size=38,count=10,angle=0){
  const d=size/2;
  return `<g transform="translate(${x} ${y}) rotate(${angle})">`+n(4,i=>`<g transform="rotate(${90*i})">`+n(count,j=>R(-d+3+(size-6)/count*(j+.5)-.8,-d-4,1.6,7,silver,.25))+'</g>')+
    R(-d,-d,size,size,'#0e2532',2)+R(-d+2,-d+1,size-4,size-4,'#263d49',2)+C(-d+5,-d+5,1.6,'#7d98a1')+'</g>';
 }
 function isp(x,y){
  return R(x-4,y-4,16,23,ink,2)+n(6,i=>R(x-1.7+(i%2)*7,y-1.7+Math.floor(i/2)*7,3.4,3.4,'#f7d981',.4))
 }
 function lamp(x,y){
  return R(x-8,y-5,16,10,'#164b55',2)+R(x-7,y-4,14,8,silver,1.5)+R(x-5,y-4,10,8,'#918450',1.5,'id="sim-led"')+T(x+20,y+3,'D13',8);
 }
 const on=(x,y)=>R(x-6,y-3.5,12,7,silver)+R(x-4,y-3.5,8,7,'#9cf67a')+T(x+15,y+2.6,'ON',7.2);
 const pinMask={D2:1,A0:2,D9:4,A1:8,D3:16,D7:32,D8:32,D5:64,D6:128,D4:256};
 const down=(a,b)=>Array.from({length:a-b+1},(_,i)=>'D'+(a-i));
 const analog=(a,b)=>Array.from({length:b-a+1},(_,i)=>'A'+(i+a));
 const powerPins=['–','IO','R','3V','5V','G','G','V'];
 const digital=['CL','DA','RF','G',...down(13,8)];
 const silk=(x,y,w,h,r=4)=>R(x,y,w,h,'none',r,'stroke="#d1f9eb" stroke-width="1.2"');
 window.boardPicture=(boardIndex=0,mask=0,terminals=null)=>{
  let groundIndex=0;
  const record=(key,x,y)=>{
   if(!terminals)return;
   const p=key==='G'?'G'+groundIndex++:key==='3V'?'3V3':key==='RX'?'D0':key==='TX'?'D1':key;
   if(!/^(?:D[0-9]+|A[0-9]+|G[0-9]+|5V[0-2]?|3V3)$/.test(p))return;
   const label=p.startsWith('G')?'GND':p.startsWith('5V')?'5V':p==='3V3'?'3.3V':key==='RX'?'D0 · RX':key==='TX'?'D1 · TX':p;
   terminals.push({id:'b:'+p,x,y,label});
  };
  const k=Number(boardIndex),nano=k===1,mega=k===2;
  const title=mega?'Mega 2560':nano?'Nano Classic':'Uno R3';
  const edge=mega?'#065771':nano?'#123e80':'#006879',pcb=mega?'#107f92':nano?'#2265ad':'#038e99';
  const board=(path)=>`<g transform="translate(0 3)">${P(path,edge)}</g>`+P(path,pcb);
  function row(x,y,keys,step,top){
   const rr=nano?5.5:3.3,sz=step>=19?9.5:step>=11?7.8:7.4;
   const base=nano?'':R(x-step/2,y-6,step*keys.length,13,'#0f2a39',2)+R(x-step/2+.5,y-6,step*keys.length-1,2,'#3c5868',1);
   return base+keys.map((key,i)=>{
    const xx=x+i*step,sel=!!(mask&pinMask[key]),yy=y+(top?1:-1)*(nano?16:14);
    record(key,xx,y);
    const txt=key.startsWith('D')&&!nano?key.slice(1):key;
    const label=sel?R(xx-step*.48,yy-5.2,step*.96,10.5,gold,2):'';
    const contact=nano?C(xx,y,rr+1,sel?gold:'#b5ceda')+C(xx,y,rr-1.2,sel?'#a9640a':'#122c47')+R(xx-1.7,y-1.7,3.4,3.4,sel?'#fff7ac':'#e3b85f',.4):
     R(xx-rr,y-rr,rr*2,rr*2,sel?gold:'#496370',1)+R(xx-2.1,y-2.2,4.2,4.4,sel?'#fff4a9':'#071a27',.7);
    return `<g data-pin="${key}" data-active="${sel}"><title>${key}</title>`+contact+label+T(xx,yy+2.7,txt,txt.length>=3&&!nano?6.2:sz,sel?'#563805':white,sel?900:700)+'</g>'
   }).join('')
  }
  function traces(x,y,count,dx,dy){
   return '<g stroke="#b5fcf4" stroke-width=".9" fill="none" opacity=".19">'+n(count,i=>`<path d="M${x+i*4},${y}v${dy}l${dx},${dx}v8"/>`)+'</g>'
  }
  let s=`<svg xmlns="http://www.w3.org/2000/svg" width="100%" viewBox="0 0 440 190" role="img" aria-label="Arduino ${title} 보드" style="display:block;font-family:Arial,sans-serif">`+
   R(0,0,440,190,'#e9f8f5',13);
  if(nano){
   s+=board('M63 28H380Q388 28 388 36V151Q388 159 380 159H63Q55 159 55 151V36Q55 28 63 28Z')+
   traces(132,54,8,21,19)+traces(232,56,9,-16,32)+traces(290,98,6,14,17)+
   row(74,39,[...down(12,2),'G','RST','RX','TX'],21,true)+
   row(74,148,['D13','3V3','REF',...analog(0,7),'5V','RST','G','VIN'],21,false)+
   usb(43,78,true)+pads(85,76,5)+qfp(197,93,37,8,45)+T(197,96,'328P',8,'#bccdd5')+
   rst(127,88)+T(127,109,'RESET',7.5)+pads(149,82,4)+smd(115,119,18)+smd(196,124,13)+
   T(277,86,'NANO',21)+T(277,98,'CLASSIC',8.8,'#b9e1ff')+lamp(252,115)+on(299,115)+
   isp(357,85)+pads(331,77,5)+R(226,73,7,26,silver,3)+R(228,76,3,20,'#f4fbff',2);
   for(const x of [61,382])for(const y of [34,153])s+=hole(x,y,4.5);
  }else{
   const left=mega?54:98;
   s+=board(mega?'M60 10H377L385 18V32L392 39V149L385 156V168L377 176H60Q54 176 54 170V16Q54 10 60 10Z':'M104 10H331L339 18V35L347 43V146L339 154V169L332 176H104Q98 176 98 170V16Q98 10 104 10Z');
   s+=traces(left+79,29,8,18,21)+traces(left+117,34,13,-21,23)+traces(left+162,87,8,18,26)+
    usb(left-12,44)+power(left-6,132)+rst(left+15,25)+hole(left+9,101)+hole(left+36,165)+
    cap(left+45,137,8)+cap(left+63,137,8)+pads(left+35,87,4)+pads(left+51,94,3)+
    qfp(left+53,65,19,5,45)+smd(left+73,54,12)+smd(left+73,62,12,'#3a5062')+
    R(left+72,74,17,6,silver,3)+R(left+74,75,13,4,'#f2ffff',2);
   if(mega){
    s+=row(100,21,digital,10,true)+row(206,21,down(7,0),10,true)+row(291,21,down(21,14).reverse(),10,true)+
     row(120,165,powerPins,10,false)+row(206,165,analog(0,7),10,false)+row(291,165,analog(8,15),10,false)+
     R(367,21,19,144,ink,2)+n(18,i=>n(2,j=>R(369+j*8,23+i*7.93,5.4,5.4,'#4a6573',.8)+R(370.1+j*8,24.1+i*7.93,3.2,3.2,'#081d2b',.4)))+
     T(357,45,'22',7.3)+T(357,144,'52',7.3)+T(342,57,'DIGITAL',7.4)+T(294,144,'ANALOG IN',7.4)+
     qfp(239,92,60,19)+T(239,90,'ATMEGA',9,'#afc6cf')+T(239,102,'2560',10,'#afc6cf')+
     lamp(168,52)+on(168,71)+isp(314,110)+pads(285,101,5)+pads(189,95,4)+pads(339,83,6)+
     silk(283,64,53,22)+T(309.5,79,'MEGA',14)+T(309.5,96,'2560',10)+
     hole(86,26)+hole(340,136)+hole(146,124)+smd(156,105,17)+smd(166,114,13);
    for(let i=0;i<18;i++)for(let j=0;j<2;j++){
     const key=i===0?'5V'+(j+1):i===17?'G':'D'+(20+i*2+j);
     record(key,371.7+j*8,25.7+i*7.93);
    }
   }else{
    s+=row(138,21,digital,11,true)+row(254,21,down(7,0),11,true)+
     row(175,165,powerPins,11,false)+row(276,165,analog(0,5),11,false)+
     T(286,47,'DIGITAL',7.3)+T(303,143,'ANALOG IN',7.2)+T(204,143,'POWER',7.2)+
     hole(331,57)+hole(331,135)+lamp(199,54)+on(296,67)+
     silk(229,57,50,25)+T(254,74,'UNO',16)+T(254,92,'R3',8)+
     pads(189,78,3)+pads(211,78,3)+isp(320,96)+
     n(14,i=>R(190+i*8.25,102,4.6,33,silver,.6))+
     R(183,106,120,25,'#102a38',3)+R(185,107,116,21,'#263c49',2)+
     C(183,118,4,'#076475')+C(192,112,1.5,'#9bafb7')+T(243,121,'ATMEGA328P',8.5,'#acc2cc');
   }
  }
  return s+'</svg>';
 };
 const terminalRows=new Map();
 window.bbBoardPins=(boardIndex=0)=>{
  const k=Number(boardIndex);
  if(!terminalRows.has(k)){
   const pins=[];
   window.boardPicture(k,0,pins);
   terminalRows.set(k,pins);
  }
  return terminalRows.get(k).map(pin=>({...pin}));
 };
})();
