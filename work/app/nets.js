// Connectivity model for one solderless 30-column board. A wire's bends and
// color do not affect connectivity. Only its terminal IDs join two nets.
(() => {
 const labels = window.partPins = [
  ['SIG','GND'], ['5V','SIG','GND'], ['SIG','GND'],
  ['5V','SIG','GND'], ['5V','SIG','GND'], ['5V','TRIG','ECHO','GND'],
  ['5V','SIG','GND'], ['SIG','GND'], ['5V','SIG','GND']
 ];
 const names = ['푸시 버튼','가변저항','PWM LED','조도 센서','PIR 센서','초음파 센서','서보 모터','피에조 부저','온습도 센서'];
 const hole = /^h:([a-jpnqr]):([1-9]|[12][0-9]|30)$/;
 const netKey = window.netKey = id => {
  const match = hole.exec(id);
  if (!match) return id;
  const [,row,col] = match;
  if (row <= 'e') return 'strip:a:'+col;
  if (row <= 'j') return 'strip:f:'+col;
  return 'rail:'+row;
 };
 function boardTerminal(id, board) {
  if (!id.startsWith('b:')) return null;
  const name = id.slice(2).toUpperCase();
  if (/^(G|GND)\d*$/.test(name)) return 'GND';
  if (/^5V(?:[_:-]?\d+)?$/.test(name)) return '5V';
  if (['3V','3V3','3.3V'].includes(name)) return '3V3';
  if (['VIN','V'].includes(name)) return 'VIN';
  if (/^RX0?$/.test(name)) return 0;
  if (/^TX0?$/.test(name)) return 1;
  const pin = /^([DA])(0|[1-9]\d?)$/.exec(name);
  if (!pin) return null;
  const i = Number(pin[2]), first = board===2?54:14;
  if (pin[1]==='D') return i<first?i:null;
  return i<[6,8,16][board] ? first+i : null;
 }
 window.resolveWiring = (boardIndex, parts, wires, inspect=false) => {
  const board = Number(boardIndex), first = board===2?54:14;
  const pinName = n => n<first?'D'+n:'A'+(n-first);
  const pins = Array(10).fill(-1), errors = [], issues = [], status = {};
  let mask = 0;
  const parents = new Map(), terminals = new Map(), active = new Map();
  for (const part of parts) {
   const i = Number(part.i);
   if (Number.isInteger(i) && labels[i]) active.set(i,part);
  }
  const key = id => {
   const terminal = boardTerminal(id,board);
   if (terminal!==null) {
    // All of a controller's ground and supply headers share their source.
    const name='board:'+terminal;
    terminals.set(name,terminal);
    return name;
   }
   return netKey(id);
  };
  function find(k) {
   if (!parents.has(k)) {parents.set(k,k);return k}
   let root=k;
   while (parents.get(root)!==root) root=parents.get(root);
   while (k!==root) {const next=parents.get(k);parents.set(k,root);k=next}
   return root;
  }
  function connect(a,b) {
   if (typeof a!=='string'||typeof b!=='string'||!a||!b) return;
   const ra=find(key(a)), rb=find(key(b));
   if (ra!==rb) parents.set(ra,rb);
  }
  for (const {a,b} of wires) connect(a,b);
  for (const [i,part] of active) {
   labels[i].forEach((_,j)=>{
    const mount=part.mount?.[j];
    if (typeof mount==='string' && hole.test(mount)) connect('m:'+i+':'+j,mount);
   });
  }
  const nets = new Map();
  function net(id) {
   const root=find(id);
   if (!nets.has(root)) nets.set(root,{power:[],io:[],ends:[],conflict:''});
   return nets.get(root);
  }
  for (const [id,pin] of terminals) {
   const n=net(id);
   if (typeof pin==='number') n.io.push(pin);
   else n.power.push(pin);
  }
  const sockets = new Map();
  for (const [i] of active) {
   sockets.set(i,labels[i].map((label,j)=>{
    const n=net('m:'+i+':'+j);
    n.ends.push({i,label});
    return n;
   }));
  }
  for (const n of nets.values()) {
   const power=n.power, io=n.io;
   const signals=n.ends.filter(e=>e.label!=='5V'&&e.label!=='GND');
   const supply=n.ends.some(e=>e.label==='5V');
   const ground=n.ends.some(e=>e.label==='GND');
   const detail=n.ends.map(e=>names[e.i]+' '+e.label).join(', ');
   let message='';
   if (power.length>1) message=power.join(' / ')+' 전원 단자가 서로 연결됐어요.';
   else if (io.length>1) message=io.map(pinName).join(' / ')+' 핀이 한 줄에 연결됐어요. 신호선을 분리하세요.';
   else if ((supply&&ground)||(ground&&power.length&&power[0]!=='GND')||(supply&&power[0]==='GND'))
    message=detail+' 전원과 접지의 연결을 확인하세요.';
   else if (io.length&&power.length) message=pinName(io[0])+' 핀이 '+power[0]+'에 직접 연결됐어요.';
   else if ((supply||ground)&&io.length) message=detail+' 단자를 신호 핀 대신 전원이나 접지에 연결하세요.';
   else if (signals.length&&(power.length||supply||ground)) message=detail+' 신호선과 전원선을 분리하세요.';
   else if (signals.length>1) message=detail+' 신호선은 모의 실행에서 서로 다른 핀을 사용해요.';
   if (message) {n.conflict=message;errors.push(message)}
  }
  for (const [i,ns] of sockets) {
   const conflict=ns.some(n=>n.conflict);
   if (conflict) {status[i]='배선 충돌';continue}
   const missing=[], assigned=[];
   labels[i].forEach((label,j)=>{
    const {power,io}=ns[j];
    if (label==='5V'||label==='GND') {
     if (!power.includes(label)) missing.push(label+' 연결 필요');
     return;
    }
    const signal=io[0];
    if (signal===undefined) {missing.push(label+' 연결 필요');return}
    if ((i===1||i===3) && signal<first) {missing.push('아날로그 입력 핀 필요');return}
    if (board===1 && signal>=20 && i!==1 && i!==3) {missing.push('A6·A7은 아날로그 입력 전용');return}
    assigned.push(signal);
   });
   if (missing.length) {
    status[i]=missing.join(' · ');
    issues.push(names[i]+' · '+status[i]);
    continue;
   }
   mask |= 1<<i;
   status[i]='ok';
   assigned.forEach((pin,j)=>{pins[i+(i>5?1:0)+j]=pin});
  }
  const result={mask,pins,issues,errors,status};
  if(inspect){
   // Keep the exact physical path for each logical net, even across split rails.
   for(const g of nets.values()){g.wires=[];g.nodes=[]}
   wires.forEach(({a,b},i)=>{
    const g=nets.get(find(key(a)));
    if(g){g.wires.push(i);g.nodes.push(a,b)}
   });
   for(const [i,list] of sockets)list.forEach((g,j)=>g.nodes.push('m:'+i+':'+j));
   result.networks=[...nets.values()]
  }
  return result;
 };
})();
