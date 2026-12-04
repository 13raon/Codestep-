// Breadboard parts. All graphics share the same 100 × 76 local coordinate system.
(()=>{
 const silver='#b1c2cb',steel='#718896',dark='#182936',light='#f5fbff',gold='#edb345';
 const rect=(x,y,w,h,c,r=1.5,attr='')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}" ${attr}/>`;
 const circ=(x,y,r,c,attr='')=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" ${attr}/>`;
 const path=(d,c,attr='')=>`<path d="${d}" fill="${c}" ${attr}/>`;
 const line=(d,c,w=1,attr='')=>path(d,'none',`stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${attr}`);
 const text=(x,y,t,size=6,c=light)=>`<text x="${x}" y="${y}" fill="${c}" text-anchor="middle" font-family="Arial,sans-serif" font-weight="bold" font-size="${size}">${t}</text>`;
 const n=(count,fn)=>Array.from({length:count},(_,i)=>fn(i)).join('');
 const turn=(a,x,y,part)=>`<g transform="rotate(${a} ${x} ${y})">${part}</g>`;
 const hole=(x,y,r=3.3)=>circ(x,y,r+1,'#123342')+circ(x,y,r,silver)+circ(x,y,r*.6,'#36505a');
 const chip=(x,y,w=9,h=4,c='#263b47')=>rect(x,y+.7,w,h,'#183847',.5)+rect(x,y,w,h,silver,.5)+rect(x+1.6,y,w-3.2,h,c,.4);
 const board=(x,y,w,h,color,edge)=>rect(x,y+3,w,h,edge,5)+rect(x,y,w,h,color,5)+line(`M${x+5} ${y+1.1}h${w-10}`,'#ffffff',1.1,'opacity=".34"');
 const pcb=(s=0)=>board(18+s,4,64-2*s,65,'#167491','#104a63')+hole(25+s,11)+hole(75-s,11);
 const shadow=(x,y,r)=>circ(x,y+2,r,'#0f2b3d','opacity=".36"');
 const button=()=>{
  const tabs=n(4,i=>turn(i*90,50,37,rect(35,5,9,11,steel,1)+rect(36,5,7,9,silver,.7)+rect(56,5,9,11,steel,1)+rect(57,5,7,9,silver,.7)));
  return tabs+rect(22,12,56,56,'#263a45',6)+rect(22,9,56,55,'#435665',6)+rect(25,11,50,50,silver,5)+
   path('M26 16q0-4 4-4h40q4 0 4 4v4L26 54Z','#d9e5e9')+
   n(4,i=>turn(i*90,50,36,circ(31.5,17.5,3.2,dark)+circ(31.5,16.8,2.1,'#5e727c')))+
   circ(50,36,20.5,steel)+circ(50,36,18.8,dark)+circ(50,37,16.2,'#b72c37')+
   circ(50,33.8,15.6,'#f44f53','class="bb-button"')+line('M39 29Q43 20 54 22','#ff9494',2.4)+line('M57 23l1 .5','#ff9494',2.4);
 };
 const dial=()=>pcb()+rect(27,15,46,44,'#184253',5)+rect(28,13,44,44,'#96b7c6',5)+rect(29,13,42,41,'#e5edf0',5)+
  n(11,i=>turn(-135+i*27,50,34,rect(49,14.5,2,3.2,'#667985',.8)))+
  shadow(50,34,17)+circ(50,34,16.5,'#162c3a')+n(20,i=>turn(i*18,50,34,rect(48.7,17,2.6,5,'#415360',1)))+
  circ(50,34,13.5,'#314654')+circ(50,34,11.7,'#435968')+line('M42 28Q47 22 54 24','#657c89',1.2)+
  '<g class="bb-knob">'+line('M50 32V20','#f8f9ec',3)+'</g>'+text(50,66,'B10K',7.5);
 const lamp=()=>board(23,5,54,63,'#1c7c66','#135a4a')+hole(30,12)+hole(70,12)+
  line('M43 42v9H33v8h11m13-17v9h10v8H56','#75b094',1.8)+
  shadow(50,29,18)+rect(30.5,36,39,8,'#822d36',4)+circ(50,28,17.5,'#ac343b')+
  circ(50,27,15.4,'#db4248')+circ(50,27,14.2,'#ff6658','class="bb-lamp" opacity=".3"')+
  path('M38 29a12 12 0 0 1 14-13q-10 5-14 13','#ffd4bd','opacity=".64"')+
  circ(44,20,2.8,'#fff6ef','opacity=".85"')+line('M42 58H58',silver,2.6)+
  rect(36,53,28,10,'#d5984f',4)+rect(36,52,28,9,'#ffdc9b',4)+
  [40,45,50,58].map((x,i)=>rect(x,52,2.7,9,['#c8332c','#c8332c','#744529','#d2a438'][i],.4)).join('');
 const photo=()=>pcb()+line('M34 40v11h8v10m24-21v11h-8v10','#76b6c9',1.7)+
  shadow(50,28,19)+circ(50,27,19,'#9f7646')+circ(50,26,18,'#fff4c3')+circ(50,26,15.3,'#df964f')+
  line('M39 16v15q0 4 3 4t3-4V19q0-4 3-4t3 4v14q0 4 3 4t3-4V21q0-4 3-4t3 4v10','#a44a33',3)+
  line('M39 16v15q0 4 3 4t3-4V19q0-4 3-4t3 4v14q0 4 3 4t3-4V21q0-4 3-4t3 4v10','#ffeab4',1.3)+
  chip(25,57,10,5)+chip(65,57,10,5,'#ebb972')+text(50,63,'LDR',8);
 const pir=()=>board(13,8,74,59,'#168466','#16614c')+hole(20,15)+hole(80,15)+
  n(3,i=>chip(16,24+i*9,8,4,i%2?'#dfb070':dark)+chip(76,24+i*9,8,4,i%2?dark:'#dfb070'))+
  rect(19,54,13,12,'#ef8721',2)+rect(68,54,13,12,'#ef8721',2)+
  n(2,i=>circ(25.5+49*i,59,4,'#ffc263')+line(`M${23+49*i} 59h5`,'#b5521d',1.6))+
  shadow(50,34,26)+circ(50,34,25.5,'#acbec3')+circ(50,32,25,'#e5eef1')+
  n(12,i=>turn(30*i,50,32,path('M50 8L56 10 54 16 46 16 44 10Z',i%2?'#f6fafb':'#d3e2e8','stroke="#c3d4dc" stroke-width=".6"')))+
  n(8,i=>turn(45*i,50,32,path('M44 16H56L54 24H46Z',i%3?'#f6fafa':'#e2edf2','stroke="#cddce2" stroke-width=".8"')))+
  circ(50,32,8,'#ffffff','stroke="#d4dfe4" stroke-width="1"')+text(50,65,'PIR',6);
 const ultrasonic=()=>{
  const can=x=>shadow(x,34,21)+circ(x,33,21,'#788c99')+circ(x,31,20.5,'#e0e7ea')+
   circ(x,31,17.8,'#a2b5c0')+circ(x,31,15.6,'#14252d')+circ(x,31,13.5,'#273e49')+
   n(9,i=>{const h=(i-4)*2.8,d=Math.sqrt(13.5**2-h*h);return line(`M${x-d} ${31+h}h${2*d}M${x+h} ${31-d}v${2*d}`,'#76909c',.7)})+
   line(`M${x-16} 24q5-12 18-11`,'#fff',1.7);
  return board(1,6,98,60,'#1465a2','#10497a')+hole(7,12,2.5)+hole(93,12,2.5)+can(26)+can(74)+
   chip(8,57,10,4)+chip(82,57,10,4)+text(50,63,'HC-SR04',8.5);
 };
 const motor=()=>rect(3,27,94,23,'#075891',3)+rect(3,25,94,22,'#319adf',3)+hole(9,36,3.5)+hole(91,36,3.5)+
  rect(15,14,70,53,'#075080',5)+rect(15,10,70,53,'#117ccb',5)+rect(18,12,64,47,'#2e9fea',4)+
  n(2,i=>rect(22,15+39*i,56,2.5,'#197ac3',1))+
  n(4,i=>circ(22+(i%2)*56,19+Math.floor(i/2)*31,2.2,'#125891'))+
  circ(50,38,17,'#1166a9')+circ(50,38,14,'#b0c0cf')+
  '<g class="bb-arm">'+path('M44 38L46 11Q46 6 50 6T54 11L56 38Z','#bccbd1')+
  path('M44 36L46 9Q46 5 50 5T54 9L56 36Z','#fcffff')+
  n(4,i=>circ(50,10+i*5.6,1.45,'#557683'))+circ(50,38,10,light)+circ(50,38,4.8,silver)+
  line('M47 38h6m-3-3v6','#526972',1.4)+'</g>';
 const buzzer=()=>board(18,6,64,61,'#17658d','#104263')+hole(25,13)+hole(75,13)+chip(23,57,9,4)+chip(68,57,9,4)+
  shadow(50,36,26)+circ(50,35.5,26,'#11202a')+circ(50,32.5,25,'#293d49')+circ(50,32.5,22.5,'#1c2c37')+
  line('M30 27q4-15 20-15','#52636c',1.6)+circ(50,32,8,'#384c56')+circ(50,32,6.5,'#0a1822')+
  line('M61 21h6m-3-3v6','#eef7f5',1.7)+text(50,51,'PIEZO',6.5,'#9db0ba');
 const dht=()=>board(21,5,58,64,'#2081a2','#146079')+rect(27,5,46,59,'#849eab',4)+
  rect(27,2,46,58,'#dee9ec',4)+rect(28,2,44,55,'#fafdfd',3)+
  n(5,r=>n(4,c=>rect(32+c*9.5,9+r*7.4,7,5.4,'#b3c8cd',.9)+rect(32+c*9.5,10+r*7.4,7,4.1,'#465e66',.9)))+
  text(50,53,'DHT22',8,'#667b82')+chip(44,62,12,4);
 const shapes=[button,dial,lamp,photo,pir,ultrasonic,motor,buzzer,dht].map(fn=>fn());
 window.partArt=i=>shapes[i]||'';
})();
