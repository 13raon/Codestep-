// Coordinates are stored in the same logical space as the SVG, independent of zoom.
const BB=(()=>{
 const W=1080,H=780;
 const palette=['#18a05e','#e4434c','#334658','#2086ed','#ee9d12','#9862df'];
 const paintNames=['초록','빨강','검정','파랑','주황','보라'];
 const pinMap=[['D2'],['A0'],['D9'],['A1'],['D3'],['D7','D8'],['D5'],['D6'],['D4']];
 const Y={p:365,n:389,a:430,b:454,c:478,d:502,e:526,f:574,g:598,h:622,i:646,j:670,q:711,r:735};
 const xcol=n=>186+(n-1)*24;
 const pinDX=(i,j)=>50+(j-(partPins[i].length-1)/2)*24;
 let erasing=false;
 let scene,net,positions={},active=null,pending=null,drag=null,history=[],future=[],color=0,zoom=1,ox=0,oy=0,hoverKey='',lastTab='parts';
 const canvas=()=>$('#bb-surface'),copy=x=>JSON.parse(JSON.stringify(x));
 const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
 function boardTransform(){
  const b=simConfig().board;
  return [{x:-110,y:28,s:1.72},{x:-24,y:23,s:1.52},{x:-32,y:31,s:1.44}][b]
 }
 function refreshPoints(){
  positions={};
  for(const [r,y] of Object.entries(Y))for(let j=1;j<=30;j++)positions['h:'+r+':'+j]={x:xcol(j),y,label:({p:'상단 +',n:'상단 −',q:'하단 +',r:'하단 −'}[r]||r.toUpperCase())+' '+j};
  const t=boardTransform();
  for(const p of bbBoardPins(simConfig().board))positions[p.id]={x:t.x+t.s*p.x,y:t.y+t.s*p.y,label:p.label};
  for(const p of scene.parts)partPins[p.i].forEach((name,j)=>positions['m:'+p.i+':'+j]={x:p.x+pinDX(p.i,j),y:p.y+92,label:modules[p.i][0]+' '+name});
 }
 function preset(mask){
  const parts=[],wires=[];scene={parts,wires};
  for(let i=0;i<9;i++)if(mask&(1<<i)){
   const j=parts.length;
   const col=18+5*(j%3),ctr=xcol(col)+(partPins[i].length%2===0?12:0);
   parts.push(j<3?{i,x:ctr-50,y:108}:{i,x:164+(j-3)*138,y:535})
  }
  refreshPoints();
  const add=(a,b,c,bends=[])=>wires.push({a,b,color:palette[c],bends});
  const boardIds=Object.keys(positions);
  const ground=boardIds.filter(id=>/^b:G\d+$/.test(id)).sort((a,b)=>positions[b].y-positions[a].y)[0];
  if(parts.length)add(ground,'h:n:4',2,[[positions[ground].x,340],[xcol(4),340]]);
  if(parts.some(p=>partPins[p.i].includes('5V'))){const a=positions['b:5V'];add('b:5V','h:p:2',1,[[a.x,326],[xcol(2),326]])}
  parts.forEach(({i},idx)=>{
   let k=0;
   partPins[i].forEach((label,j)=>{
    const end='m:'+i+':'+j,pt=positions[end],n=Math.round((pt.x-186)/24)+1;
    if(idx>=3){
     const target=label==='5V'?'b:5V':label==='GND'?ground:'b:'+pinMap[i][k++];
     add(end,target,label==='5V'?1:label==='GND'?2:[0,3,4,5][idx%4]);return
    }
    if(label==='5V'||label==='GND'){
     const r=label==='5V'?'p':'n';add(end,'h:'+r+':'+n,r==='p'?1:2);return
    }
    const start='b:'+pinMap[i][k++],p=positions[start],c=[0,3,4,5][(idx+k-1)%4];
    const row=idx<3?'a':'f',row2=idx<3?['c','e','d'][idx]:'j';
    add(end,'h:'+row+':'+n,c);
    const edge=506+idx*15+k*4,turn=Y[row2]-(k-1)*24;
    if(p.y<165)add(start,'h:'+(k===2?'b':row2)+':'+n,c,[[p.x,12+idx*10+(k-1)*9],[edge+(k-1)*8,12+idx*10+(k-1)*9],[edge+(k-1)*8,turn]]);
    else add(start,'h:'+row2+':'+n,c,[[p.x,turn]])
   })
  });
  return scene
 }
 function setup(){
  scene=sketch().circuit||preset(sketch().mask);sketch().circuit=scene;
  active=pending=drag=null;erasing=false;history=[];future=[];zoom=1;ox=oy=0;lastTab='parts';hoverKey='';
  updateNet();save()
 }
 function updateNet(){
  net=resolveWiring(simConfig().board,scene.parts,scene.wires,true);
  sketch().mask=scene.parts.reduce((m,p)=>m|(1<<p.i),0);refreshPoints();
 }
 function pinName(i){
  if(net.status[i]!=='ok')return net.status[i]||'미연결';
  const n=simConfig().board===2?54:14;
  return net.pins.slice(i+(i>5?1:0),i+(i>5?1:0)+(i===5?2:1)).map(v=>v>=n?'A'+(v-n):'D'+v).join(' · ')
 }
 function panel(){
  return `<div class="bb-area"><div class="bb-tools"><div class="bb-group">
  <button title="실행 취소 (Ctrl+Z)" id="bb-undo" onclick="BB.undo()">↶</button><button title="다시 실행 (Ctrl+Y)" id="bb-redo" onclick="BB.undo(true)">↷</button>
  <button id="bb-delete" title="선택 삭제 (Delete)" onclick="BB.remove()">삭제</button>
  <button id="bb-erase" onclick="BB.erase()" title="전선이나 끝점을 눌러 지우기 (Esc 종료)" aria-pressed="false"><svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><path d="m3 14 11-11a2 2 0 0 1 3 0l4 4a2 2 0 0 1 0 3L11 20H8l-5-5zM8 9l8 8M10 20h12"/></svg>전선 지우개</button></div>
  <div id="bb-colors">${palette.map((c,i)=>`<button title="${paintNames[i]} 전선" aria-label="${paintNames[i]} 전선" style="--wire:${c}" onclick="BB.recolor(${i})"></button>`).join('')}</div>
  <div class="bb-group"><button title="축소" onclick="BB.scale(.8)">−</button><button title="화면 맞춤" id="bb-zoom" onclick="BB.scale(0)">100%</button><button title="확대" onclick="BB.scale(1.25)">＋</button></div></div>
  <div class="bb-stage"><svg id="bb-surface" tabindex="-1" viewBox="0 0 1080 780" aria-label="회로 작업 공간" xmlns="http://www.w3.org/2000/svg"></svg>
  <div id="bb-float"></div></div>
  <div class="bb-strip"><span id="bb-hint"></span><button class="link" id="bb-check" onclick="BB.check()"></button></div></div>`
 }
 function paletteHTML(){
  return '<div class="bb-tray">'+modules.map(([name],i)=>`<button type="button" data-stock="${i}" aria-label="${name}" title="${name} 끌어서 배치"><svg viewBox="0 0 100 76">${partArt(i)}</svg><span>${name}</span></button>`).join('')+'</div>'
 }
 const socket=(id,r)=>{const p=positions[id];return `<circle class="socket" data-socket="${id}" aria-label="${p.label}" cx="${p.x}" cy="${p.y}" r="${r}"/>`};
 function substrate(){
  let s='<rect x="125" y="342" width="818" height="423" rx="16" fill="#c3cdd4"/><rect x="125" y="337" width="818" height="422" rx="16" fill="#fff" stroke="#c8d2da" stroke-width="2"/><rect x="131" y="541" width="806" height="18" rx="4" fill="#d9e2e7"/><path d="M134 556H934" stroke="#eff3f6" stroke-width="5"/>';
  for(const [r,y] of Object.entries(Y)){
   const rail='pnqr'.includes(r),positive='pq'.includes(r),c=rail?(positive?'#ed5460':'#3892d7'):'#8898a5';
   if(rail)s+=`<path d="M169 ${y+(positive?-13:13)}h730" stroke="${c}" stroke-width="3"/>`;
   for(const x of [151,917])s+=`<text x="${x}" y="${y+6}" fill="${c}" font-size="${rail?22:17}">${rail?(positive?'+':'−'):r.toUpperCase()}</text>`;
   for(let j=1;j<=30;j++){
    const x=xcol(j);
    if(r==='a'||r==='j')s+=`<text x="${x}" y="${r==='a'?417:693}" fill="#8393a1" font-size="13">${j}</text>`;
    s+=`<rect x="${x-6.8}" y="${y-6.8}" width="13.6" height="13.6" rx="3.1" fill="#d7dfe5"/><rect x="${x-4.6}" y="${y-4.6}" width="9.2" height="9.2" rx="2" fill="#53616c"/>`
   }
  }
  return '<g class="bb-base" text-anchor="middle">'+s+'</g>'
 }
 const substrateHTML=substrate();
 function moduleSVG(p){
  const i=p.i,t=partPins[i];
  return `<g transform="translate(${p.x} ${p.y})" data-component="${i}" class="bb-device"><rect x="-5" y="-5" width="110" height="87" rx="11" fill="transparent" stroke="${active?.part===i?'#199edd':'transparent'}" stroke-width="3" stroke-dasharray="6 4"/><text x="50" y="-13" text-anchor="middle" font-size="16" fill="#32495e" font-weight="900">${modules[i][0]}</text>${partArt(i)}${t.map((pin,j)=>`<g transform="translate(${pinDX(i,j)} 0)"><path d="M0 72V92" stroke="#917842" stroke-width="5"/><rect x="-11.6" y="72" width="23.2" height="14" rx="2" fill="#274153"/><text x="0" y="82.5" text-anchor="middle" font-size="${pin.length>3?7.7:10}" fill="white">${pin}</text><circle cy="92" r="6.7" fill="${pin==='5V'?'#df3649':pin==='GND'?'#263744':'#df9d24'}" stroke="#fff" stroke-width="1.5"/></g>`).join('')}</g>`
 }
 function pathOf(w,end){
  const a=positions[w.a],b=end||positions[w.b];if(!a||!b)return '';
  return 'M'+a.x+' '+a.y+(w.bends||[]).map(p=>'L'+p.join(' ')).join('')+'L'+b.x+' '+b.y
 }
 function wiresSVG(){
  return scene.wires.map((w,i)=>{
   const d=pathOf(w);if(!d)return '';
   const chosen=active?.wire===i;
   return `<g data-wire="${i}" fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="${d}" stroke="transparent" stroke-width="16" pointer-events="stroke"/><path d="${d}" stroke="${chosen?'#75cffb':'#fff'}" stroke-width="${chosen?12:8}" opacity=".86"/><path d="${d}" stroke="${w.color}" stroke-width="5.4"/>${[w.a,w.b].map(id=>`<circle cx="${positions[id].x}" cy="${positions[id].y}" r="5.5" stroke="${w.color}" stroke-width="3" fill="#fff"/>`).join('')}${chosen?w.bends.map(([x,y],j)=>`<circle cx="${x}" cy="${y}" r="8" fill="white" stroke="#209de3" stroke-width="3" data-bend="${j}"/>`).join(''):''}</g>`
  }).join('')
 }
 function draw(){
  const svg=canvas();if(!svg)return;
  const t=boardTransform(),pic=boardPicture(simConfig().board,0).replace(/^[\s\S]*?<rect [^>]*\/>/,'').replace(/<\/svg>\s*$/,'');
  svg.innerHTML=`<g transform="translate(${t.x} ${t.y}) scale(${t.s})" class="bb-mcu">${pic}</g>`+substrateHTML+scene.parts.map(moduleSVG).join('')+
   '<g id="wire-layer">'+wiresSVG()+'</g><g id="socket-layer">'+Object.keys(positions).map(id=>socket(id,id.startsWith('h:')?9:id.startsWith('b:')?7.2:9.6)).join('')+'</g><g id="bb-overlay" pointer-events="none"></g>';
  view();paintUI();indicate();feedback();showPending()
 }
 function paintUI(){
  $('#bb-erase').setAttribute('aria-pressed',String(erasing));
  canvas().classList.toggle('bb-erasing',erasing);
  const ends=pending&&!pending.bends.length?connected(pending.a):[];
  $('#bb-delete').textContent=pending&&!ends.length?'취소':'삭제';
  $('#bb-undo').disabled=!history.length;$('#bb-redo').disabled=!future.length;$('#bb-delete').disabled=!active&&!pending;
  document.querySelectorAll('#bb-colors button').forEach((x,i)=>x.setAttribute('aria-pressed',i===color));
  document.querySelectorAll('[data-stock]').forEach(el=>{el.classList.toggle('placed',scene.parts.some(p=>p.i===+el.dataset.stock))});
  countIssues();
  $('#bb-hint').textContent=erasing?'지울 전선이나 끝점을 누르세요. Esc로 종료 · Ctrl+Z로 복구':pending?positions[pending.a].label+(ends.length?' → 끝 핀 선택 · Delete로 연결선 삭제 · Esc 취소':' → 끝 핀 선택 · 빈 곳에서 꺾기 · Esc 취소'):active?.wire!=null?'전선 선택됨 · 색 변경 또는 삭제 · 선을 끌어 꺾기':active?.part!=null?modules[active.part][0]+' · '+pinName(active.part):'부품을 끌어 놓고 두 단자를 차례로 선택하세요.'
 }
 function saveScene(){
  updateNet();sketch().circuit=scene;scope38?.reset();save();draw();$('#bb-inputs').innerHTML=simControls()
 }
 function snapshot(){history.push(copy(scene));if(history.length>65)history.shift();future=[]}
 function undo(redo=false){
  if(simRun)return busy();
  const from=redo?future:history,to=redo?history:future;
  if(!from.length)return;to.push(copy(scene));scene=from.pop();active=pending=null;saveScene()
 }
 function connected(id){
  return scene.wires.flatMap((w,i)=>w.a===id||w.b===id?[i]:[])
 }
 function erase(){
  if(simRun)return busy();
  erasing=!erasing;pending=active=null;hover(null);draw();canvas().focus({preventScroll:true})
 }
 function wireList(id){
  if(simRun)return busy();
  const indices=id?connected(id):scene.wires.map((w,i)=>i);
  const rows=indices.map(i=>{
   const w=scene.wires[i];
   return `<div class="bb-wire-row"><i style="background:${w.color}"></i><span>${safe(positions[w.a]?.label||w.a)} ↔ ${safe(positions[w.b]?.label||w.b)}</span><button type="button" onclick="BB.cut(${i})">삭제</button></div>`
  }).join('');
  popup(id?'지울 전선을 선택하세요':'전선 목록 · '+indices.length+'개',`<div class="stack"><div class="bb-wire-scroll">${rows||'<p class="soft">연결된 전선이 없어요.</p>'}</div>${!id&&indices.length?'<button class="bb-delete-all" onclick="modal.close();BB.clearWires()">전선 모두 지우기</button>':''}<p class="soft">삭제 후 Ctrl+Z로 되돌릴 수 있어요.</p></div>`)
 }
 function cut(i){
  if(simRun)return busy();
  if(!scene.wires[i])return;
  if(modal.open)modal.close();
  active={wire:i};pending=drag=null;hover(null);remove()
 }
 function cutEnd(id){
  const indices=connected(id);
  if(indices.length>1){pending=active=null;draw();wireList(id)}
  else if(indices.length)cut(indices[0]);
  else{pending=null;draw()}
 }
 function remove(){
  if(simRun)return busy();
  if(pending){
   if(!pending.bends.length)return cutEnd(pending.a);
   pending=null;draw();return
  }
  if(!active)return;
  snapshot();
  if(active.wire!=null)scene.wires.splice(active.wire,1);
  else{const i=active.part;scene.parts=scene.parts.filter(p=>p.i!==i);scene.wires=scene.wires.filter(w=>![w.a,w.b].some(id=>id.startsWith('m:'+i+':')))}
  active=null;saveScene()
 }
 function recolor(i){erasing=false;color=i;if(pending){pending.color=palette[i];showPending()}if(active?.wire!=null&&!simRun){snapshot();scene.wires[active.wire].color=palette[i];saveScene()}else paintUI()}
 function clearWires(){if(simRun)return busy();if(!scene.wires.length)return;erasing=false;snapshot();scene.wires=[];active=pending=null;saveScene()}
 let cachedNet,cachedSource,diagnostics;
 function report(){
  const source=sketch().source;
  if(net!==cachedNet||source!==cachedSource){
   diagnostics=Wiring38.report(simConfig().board,scene,net,source);
   cachedNet=net;cachedSource=source
  }
  return diagnostics
 }
 function countIssues(){
  const n=report().filter(r=>r.kind!=='ok').length;
  $('#bb-check').textContent=n?'배선 확인 '+n+'건　›':scene.parts.length?'✓ 연결 완료':'배선 검사';
  $('#bb-check').classList.toggle('warn',!!n)
 }
 function check(){countIssues();Wiring38.show(report(),locate)}
 function locate(row){
  if(!canvas())return;
  if(!simRun){active=pending=drag=null;erasing=false;draw()}
  scale(0);
  const tint={ok:'#068172',warn:'#d47b02',error:'#cf2546'}[row.kind];
  const wires=[...new Set(row.groups.flatMap(g=>g.wires))],nodes=[...new Set(row.groups.flatMap(g=>g.nodes))];
  const path=wires.map(i=>'<path d="'+pathOf(scene.wires[i])+'" stroke-width="11" opacity=".55"/>').join('');
  const rings=nodes.filter(id=>positions[id]).map(id=>'<circle cx="'+positions[id].x+'" cy="'+positions[id].y+'" r="11" stroke-width="4"/>').join('');
  $('#bb-overlay').innerHTML='<g id="highlight38" fill="none" stroke="'+tint+'">'+path+rings+'</g>';
  $('#bb-hint').textContent=row.title+' · 표시된 단자와 전선을 확인하세요.';
  canvas().focus({preventScroll:true});canvas().scrollIntoView({block:'nearest'})
 }
 function view(){
  ox=clamp(ox,0,W-W/zoom);oy=clamp(oy,0,H-H/zoom);
  canvas().setAttribute('viewBox',[ox,oy,W/zoom,H/zoom].join(' '));$('#bb-zoom').textContent=Math.round(100*zoom)+'%'
 }
 function scale(k,p){
  p=p||{x:ox+W/zoom/2,y:oy+H/zoom/2};let z=k?clamp(zoom*k,1,3.5):1;
  ox=p.x-(p.x-ox)*zoom/z;oy=p.y-(p.y-oy)*zoom/z;zoom=z;view()
 }
 function xy(e){
  const v=canvas(),p=v.createSVGPoint();p.x=e.clientX;p.y=e.clientY;
  return p.matrixTransform(v.getScreenCTM().inverse())
 }
 function near(p,max=11,onlyHole=false){
  let id=null,best=max;
  for(const [k,q] of Object.entries(positions)){
   if(onlyHole&&!/^h:[a-j]:/.test(k))continue;
   const d=Math.hypot(q.x-p.x,q.y-p.y);if(d<=best){id=k;best=d}
  }return id
 }
 function fit(p){
  const id=near({x:p.x+pinDX(p.i,0),y:p.y+92},12,true);
  p.mount=[];if(!id)return;
  const [,r,col]=id.split(':'),base=+col,n=partPins[p.i].length;
  if(base+n-1>30)return;
  const mount=partPins[p.i].map((_,j)=>'h:'+r+':'+(base+j));
  if(scene.parts.some(other=>other!==p&&other.mount?.some(h=>mount.includes(h))))return;
  p.x=positions[id].x-pinDX(p.i,0);p.y=Y[r]-92;p.mount=mount
 }
 function add(i,p){
  if(simRun)return busy();
  erasing=false;
  const current=scene.parts.find(m=>m.i===i);
  if(current&&!p){active={part:i};pending=null;draw();return}
  snapshot();if(!p){const spots=[[602,93],[741,93],[880,93],[602,226],[741,226],[880,226],[201,494],[432,494],[687,494]];
   const spot=spots.find(([x,y])=>!scene.parts.some(m=>Math.abs(m.x-x)<105&&Math.abs(m.y-y)<105))||[840,238];p={x:spot[0]+50,y:spot[1]+38}}
  const obj=current||{i};if(!current)scene.parts.push(obj);
  obj.x=clamp(p.x-50,8,W-108);obj.y=clamp(p.y-38,28,H-105);fit(obj);
  pending=null;active={part:i};saveScene()
 }
 function connect(id){
  if(simRun)return busy();active=null;
  if(!pending)pending={a:id,bends:[],color:palette[color]};
  else{
   if(pending.a!==id&&!scene.wires.some(w=>[w.a,w.b].includes(id)&&[w.a,w.b].includes(pending.a))){
    snapshot();scene.wires.push({...pending,b:id});pending=null;saveScene();return
   }pending=null
  }draw()
 }
 function showPending(p){
  const g=$('#bb-overlay');if(!g)return;
  g.innerHTML=pending?`<path d="${pathOf(pending,p||positions[pending.a])}" stroke="${pending.color}" fill="none" stroke-linejoin="round" stroke-width="5" stroke-dasharray="10 5"/><circle cx="${positions[pending.a].x}" cy="${positions[pending.a].y}" r="10" fill="none" stroke="#00acf0" stroke-width="4"/>`:''
 }
 function busy(){toast('회로를 바꾸려면 먼저 정지를 누르세요.')}
 function hover(id,e){
  const f=$('#bb-float');
  if(!id){f.hidden=true;canvas().querySelectorAll('.hot').forEach(el=>el.classList.remove('hot'));hoverKey='';return}
  const rect=canvas().getBoundingClientRect();f.hidden=false;f.textContent=positions[id].label;f.style.left=clamp(e.clientX-rect.left,45,rect.width-65)+'px';f.style.top=(e.clientY-rect.top<34?e.clientY-rect.top+29:e.clientY-rect.top-10)+'px';
  if(hoverKey===id)return;hoverKey=id;
  const key=netKey(id);canvas().querySelectorAll('[data-socket]').forEach(el=>el.classList.toggle('hot',netKey(el.dataset.socket)===key))
 }
 // Socket hit areas overlap short wires and wire ends. During erase,
 // check the visible stroke underneath as well as the socket itself.
 function eraseAt(e){
  if(simRun)return busy();
  const id=e.target.dataset.socket;
  if(id&&connected(id).length)return cutEnd(id);
  const hit=document.elementsFromPoint(e.clientX,e.clientY).map(el=>el.closest('[data-wire]')).find(Boolean);
  if(hit)cut(+hit.dataset.wire);
  else toast('전선이나 연결된 끝점을 누르세요.')
 }
 function down(e){
  if(page!=='sim'||modal.open||e.button!==0)return;
  const target=e.target,stock=target.closest('[data-stock]'),v=canvas();if(!v||(!stock&&!v.contains(target)))return;
  e.preventDefault();v.focus({preventScroll:true});
  if(erasing&&!stock){eraseAt(e);return}
  const p=xy(e),start={sx:e.clientX,sy:e.clientY,p,old:copy(scene),moving:false};
  if(stock){if(simRun)return busy();drag={...start,stock:+stock.dataset.stock};return}
  const terminal=target.dataset.socket,dev=target.closest('[data-component]'),wire=target.closest('[data-wire]');
  if(terminal){if(simRun)return busy();drag={...start,terminal};return}
  if(pending){pending.bends.push([p.x,p.y]);paintUI();showPending(p);return}
  if(dev){
   const i=+dev.dataset.component;
   if(simRun){if(i===0){simInput(0,1-sketch().args[0]);$('#bb-inputs').innerHTML=simControls();indicate()}else tab('inputs');return}
   active={part:i};const obj=scene.parts.find(x=>x.i===i);drag={...start,obj,dx:p.x-obj.x,dy:p.y-obj.y};draw();return
  }
  if(wire&&simRun)return busy();
  if(wire&&!simRun){const i=+wire.dataset.wire;active={wire:i};drag={...start,wire:i,bend:target.dataset.bend==null?null:+target.dataset.bend};draw();return}
  active=null;drag={...start,pan:true,ox,oy};if(!simRun)draw()
 }
 function move(e){
  if(page!=='sim'||!canvas()||modal.open)return;
  const v=canvas(),p=xy(e);
  if(!drag){if(v.contains(e.target)){const id=e.target.dataset.socket;hover(id,e);if(pending)showPending(p)}else if(hoverKey)hover(null,e);return}
  const d=drag;const len=Math.hypot(e.clientX-d.sx,e.clientY-d.sy);
  if(!d.moving&&len<4)return;d.moving=true;
  if(d.pan){const z=v.getScreenCTM().a;ox=d.ox-(e.clientX-d.sx)/z;oy=d.oy-(e.clientY-d.sy)/z;view();return}
  if(d.stock!=null){let g=$('#bb-ghost');if(!g){g=document.createElement('div');g.id='bb-ghost';g.innerHTML='<svg viewBox="0 0 100 76">'+partArt(d.stock)+'</svg>';root.appendChild(g)}
   g.style.left=e.clientX+'px';g.style.top=e.clientY+'px';return}
  if(d.terminal){if(!pending)pending={a:d.terminal,color:palette[color],bends:[]};showPending(p);hover(near(p),e);return}
  if(d.obj){const o=d.obj;o.x=clamp(p.x-d.dx,8,W-108);o.y=clamp(p.y-d.dy,27,H-105);o.mount=[];fit(o);
   refreshPoints();const group=v.querySelector('[data-component="'+o.i+'"]');group.setAttribute('transform','translate('+o.x+' '+o.y+')');
   v.querySelector('#socket-layer').style.visibility='hidden';v.querySelector('#wire-layer').innerHTML=wiresSVG();$('#bb-overlay').innerHTML=o.mount.map(id=>`<circle cx="${positions[id].x}" cy="${positions[id].y}" r="10" fill="none" stroke="#34bc74" stroke-width="4"/>`).join('');return}
  if(d.wire!=null){
   const w=scene.wires[d.wire];if(d.bend==null){
    const q=[positions[w.a],...w.bends.map(([x,y])=>({x,y})),positions[w.b]];let best=Infinity;
    for(let j=0;j<q.length-1;j++){const a=q[j],b=q[j+1],dx=b.x-a.x,dy=b.y-a.y,t=clamp(((d.p.x-a.x)*dx+(d.p.y-a.y)*dy)/(dx*dx+dy*dy||1),0,1);const dist=Math.hypot(d.p.x-a.x-t*dx,d.p.y-a.y-t*dy);if(dist<best){best=dist;d.bend=j}}
    w.bends.splice(d.bend,0,[p.x,p.y])
   }w.bends[d.bend]=[clamp(p.x,0,W),clamp(p.y,0,H)];$('#wire-layer').innerHTML=wiresSVG()
  }
 }
 function up(e){
  $('#bb-ghost')?.remove();const d=drag;drag=null;if(!d||page!=='sim'||!canvas())return;
  const p=xy(e);hover(null,e);
  if(d.stock!=null){if(!d.moving)add(d.stock);else if(p.x>=0&&p.x<=W&&p.y>=0&&p.y<=H)add(d.stock,p);return}
  if(d.terminal){if(d.moving){const id=near(p,12);if(id&&id!==pending?.a)connect(id);else{pending=null;draw()}}else connect(d.terminal);return}
  if(d.moving&&!d.pan){history.push(d.old);future=[];saveScene()}
 }
 function key(e){
  if(page!=='sim'||modal.open||['TEXTAREA','INPUT','SELECT'].includes(e.target.tagName))return;
  if(simRun)return;if(e.key==='Escape'){erasing=false;if(drag?.old)scene=drag.old;drag=pending=active=null;$('#bb-ghost')?.remove();updateNet();draw()}
  else if(e.key==='Delete'||e.key==='Backspace'){e.preventDefault();if(drag)return;if(pending?.bends.length){pending.bends.pop();paintUI();showPending()}else remove()}
  else if((e.ctrlKey||e.metaKey)&&['z','y'].includes(e.key.toLowerCase())){e.preventDefault();undo(e.key.toLowerCase()==='y'||e.shiftKey)}
 }
 function indicate(){
  const a=sketch().args;
  $('#bb-surface .bb-knob')?.setAttribute('transform','rotate('+(-135+270*a[1]/1023)+' 50 34)');
  $('#bb-surface .bb-button')?.setAttribute('fill',a[0]?'#f44f53':'#9b2526')
 }
 function feedback(data={pwm:0,servo:90}){
  const led=$('#bb-surface .bb-lamp');if(led){led.setAttribute('opacity',.22+.78*data.pwm/255);led.setAttribute('fill',data.pwm>0?'#fff05a':'#ff6658')}
  $('#bb-surface .bb-arm')?.setAttribute('transform','rotate('+(data.servo-90)+' 50 38)')
 }
 function tab(t){lastTab=t;document.querySelectorAll('[data-tab]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.tab===t));document.querySelectorAll('[data-pane]').forEach(el=>el.hidden=el.dataset.pane!==t)}
 function bind(){
  draw();tab('parts');$('#bb-float').hidden=true;
  canvas().addEventListener('wheel',e=>{e.preventDefault();scale(e.deltaY<0?1.15:1/1.15,xy(e))},{passive:false});
  canvas().addEventListener('contextmenu',e=>{
   e.preventDefault();
   if(simRun)return busy();
   if(pending||erasing){erasing=false;pending=null;draw();return}
   if(e.target.closest('[data-wire]')||e.target.dataset.socket)eraseAt(e)
  })
 }
 function help(){
  popup('회로 만들기','<div class="stack"><p>1. 부품을 끌어다 놓으세요. 단자가 브레드보드 구멍에 가까워지면 그 자리에 꽂혀요. 같은 종류는 한 개씩 배치할 수 있어요.</p><p>2. 전선 색을 고른 다음 시작 핀과 끝 핀을 차례로 누르거나 한쪽에서 다른 쪽으로 끌어 연결하세요. 도중에 빈 곳을 누르면 선을 꺾고 Esc로 취소해요.</p><p>3. 같은 번호의 A~E, F~J는 각각 연결돼요. 위아래 전원 레일은 네 줄이 서로 분리돼 있어요. 전선 교차점은 연결되지 않아요.</p><p>4. 전선 지우개를 켜고 전선이나 끝점을 누르세요. Esc로 종료해요. 전선을 우클릭하거나 부품 탭의 전선 목록에서 골라 삭제할 수도 있어요. 부품이나 전선을 선택한 뒤 Delete로 삭제하고 Ctrl+Z로 복구해요. 마우스 휠로 확대해요. 빈 곳을 끌어 화면을 이동할 수 있어요.</p><p>5. 코드 탭에서 배선과 스케치의 핀 번호를 맞추세요. 실행 후 입출력 탭에서 값을 바꿀 수 있어요. 배선과 코드는 정지한 뒤 편집해요.</p><p class="sideNote">가상 모듈의 논리 연결을 모의합니다. 실제 전류, 저항값, 타이밍이나 물리 회로의 안전성을 검증하지 않아요.</p></div>')
 }
 document.addEventListener('input',e=>{
  if(page==='sim'&&(e.target.id==='sim-source'||e.target.id==='wide-code'))countIssues()
 });
 document.addEventListener('pointerdown',down);document.addEventListener('pointermove',move);document.addEventListener('pointerup',up);document.addEventListener('keydown',key);
 document.addEventListener('pointercancel',()=>{if(drag&&page==='sim')key({key:'Escape',target:document.body})});
 return {setup,panel,paletteHTML,bind,tab,undo,remove,erase,wireList,cut,recolor,check,clearWires,scale,help,feedback,indicate,pinName,resolve:()=>net,mode:()=>lastTab,cancel:()=>{pending=active=drag=null;erasing=false;$('#bb-ghost')?.remove();if(canvas())draw()}}
})();
