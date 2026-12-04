// A sample is a single simulator frame. Keep simulation time separate from browser time.
const Scope38=(()=>{
 const LIMIT=4096;
 const toggle=(name,off='꺼짐',on='켜짐')=>({name,min:0,max:1,states:[off,on]});
 const scale=(name,min,max,unit='')=>({name,min,max,unit});
 const inputs={button:toggle('버튼','떼짐','눌림'),motion:toggle('움직임','대기','감지')};
 const servo=scale('서보 각도',0,180,'°');
 const channels={
  arduino:{
   pot:scale('가변저항',0,1023),light:scale('조도',0,1023),distance:scale('거리',2,400,' cm'),
   temp:scale('온도',-20,60,' °C'),humidity:scale('습도',0,100,' %'),...inputs,
   pwm:scale('PWM LED',0,255),servo,hz:scale('부저 주파수',0,1000,' Hz'),led:toggle('내장 LED · D13')
  },
  pi:{...inputs,red:toggle('빨강 LED · 17'),green:toggle('초록 LED · 27'),pwm:scale('PWM LED · 18',0,100,' %'),buzzer:toggle('부저 · 23'),servo}
 };
 const editable=new Set(['pot','light','distance','temp','humidity','button','motion']);
 const seconds=ms=>(ms/1000).toFixed(2)+' s';
 const value=(d,v)=>Number.isFinite(v)?(d.states?d.states[Number(!!v)]:Number(v.toFixed(2))+d.unit):'신호 없음';
 const normalize=v=>typeof v==='boolean'?Number(v):Number.isFinite(v)?v:null;
 function mount(host,kind,api={}){
  const defs=channels[kind],all=Object.keys(defs),isPi=kind==='pi';
  let samples=[],frozen=null,position=0,windowMs=15000,selected=[],keys=[],root=null,frame=0,dead=false;
  const query=s=>root.querySelector(s);
  const live=()=>!dead&&root?.isConnected&&modal.open;
  const button=document.createElement('button');button.type='button';button.className='scope38-open';
  button.innerHTML='<svg width="18" height="18" viewBox="0 0 20 20" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" d="M2 3v14h16M4 12l4-5 4 4 5-7"/></svg>센서 그래프';
  host.append(button);button.onclick=open;
  function reset(){
   samples=[];frozen=null;position=0;
   if(live())render()
  }
  function dispose(){
   if(live())modal.close();
   dead=true;cancelAnimationFrame(frame);button.remove();root=null;samples=[];frozen=null
  }
  function push(ms,values){
   if(dead||!Number.isFinite(ms)||ms<0||!values)return;
   const tail=samples[samples.length-1];
   if(tail&&ms<tail.ms)reset();
   const item={ms,data:{}};
   for(const k of all)item.data[k]=normalize(values[k]);
   samples.push(item);
   if(samples.length>LIMIT)samples.shift();
   if(live()&&!frozen&&!frame)frame=requestAnimationFrame(()=>{frame=0;if(live()&&!frozen)render()})
  }
  function pause(at){
   if(!samples.length)return;
   if(!frozen)frozen=samples.slice();
   position=Math.max(0,Math.min(frozen.length-1,at??frozen.length-1));render()
  }
  function open(){
   if(dead)return;
   frozen=null;
   const available=api.available?.()||all;
   keys=all.filter(k=>available.includes(k));
   const outputs=keys.filter(k=>!editable.has(k));
   const first=keys.includes(selected[0])?selected[0]:keys[0];
   const second=keys.includes(selected[1])&&selected[1]!==first?selected[1]:outputs.find(k=>k!==first)||keys.find(k=>k!==first);
   selected=[first,second].filter(Boolean);
   const options=keys.map(k=>'<option value="'+k+'">'+defs[k].name+'</option>').join('');
   const cards=selected.map((k,i)=>'<section class="scope38-stat"><div><label><span>'+(i?'B':'A')+'</span><select aria-label="채널 '+(i?'B':'A')+'">'+options+'</select></label><strong></strong></div><small></small></section>').join('');
   popup('센서 그래프',`<div class="scope38">
    <div class="scope38-bar"><div><b>${isPi?'라즈베리파이':'아두이노'}</b><small data-clock></small></div>
    <div><select aria-label="그래프 시간 범위" data-window><option value="5000">5초</option><option value="15000">15초</option><option value="60000">60초</option></select>
    <button type="button" data-pause>화면 정지</button><button type="button" data-clear>기록 지우기</button></div></div>
    <div class="scope38-cards">${cards}</div>
    <div class="scope38-plot"><svg role="img" aria-label="시뮬레이션 시간별 신호" viewBox="0 0 760 236"></svg><div class="scope38-empty"></div></div>
    <div class="scope38-track"><span>기록 탐색</span><input type="range" min="0" step="1" aria-label="기록 탐색"><output></output></div>
    <div class="scope38-help"></div><div class="scope38-inputs"></div>
    <div class="scope38-note">시뮬레이션 시간 기준 · 최근 4,096개 표본을 보관합니다. 새로 실행하거나 회로를 바꾸면 그래프 기록이 초기화됩니다.</div>
   </div>`);
   root=modal.querySelector('.scope38');
   root.querySelectorAll('.scope38-stat select').forEach((s,i)=>{
    s.value=selected[i];s.onchange=()=>{
     const other=1-i;if(selected[other]===s.value){
      selected[other]=selected[i];root.querySelectorAll('.scope38-stat select')[other].value=selected[i]
     }
     selected[i]=s.value;render()
    }
   });
   query('[data-window]').value=windowMs;
   query('[data-window]').onchange=e=>{windowMs=+e.target.value;render()};
   query('[data-pause]').onclick=()=>{if(frozen){frozen=null;render()}else pause()};
   query('[data-clear]').onclick=reset;
   query('.scope38-track input').oninput=e=>pause(+e.target.value);
   query('.scope38-plot svg').onclick=event=>{
    const svg=event.currentTarget,point=svg.createSVGPoint();
    point.x=event.clientX;point.y=event.clientY;
    const x=point.matrixTransform(svg.getScreenCTM().inverse()).x;
    const data=frozen||samples;if(!data.length||x<65||x>742)return;
    const target=range(data).start+(x-65)*windowMs/677;
    let best=0;
    for(let i=1;i<data.length;i++)if(Math.abs(data[i].ms-target)<=Math.abs(data[best].ms-target))best=i;
    pause(best)
   };
   if(api.set&&api.read){
    for(const k of keys.filter(k=>editable.has(k))){
     const d=defs[k],v=normalize(api.read()[k]);if(v==null)continue;
     const row=document.createElement('label');row.className='scope38-input';
     const tag=d.name+(isPi?' · '+(k==='motion'?24:22):'');
     if(d.states){
      row.innerHTML='<span>'+tag+'</span><button type="button" aria-label="'+tag+'"></button>';
      const b=row.querySelector('button');
      const update=n=>{b.textContent=value(d,n);b.setAttribute('aria-pressed',String(!!n))};
      update(v);b.onclick=()=>{const next=Number(!api.read()[k]);api.set(k,next);update(next)}
     }else{
      row.innerHTML='<span>'+tag+'</span><input aria-label="'+tag+'" type="range" min="'+d.min+'" max="'+d.max+'" value="'+v+'"><output>'+value(d,v)+'</output>';
      row.querySelector('input').oninput=e=>{const n=+e.target.value;api.set(k,n);row.querySelector('output').textContent=value(d,n)}
     }
     query('.scope38-inputs').append(row)
    }
   }
   render()
  }
  function range(data){
   const last=data[data.length-1].ms;
   const end=frozen?Math.min(last,data[position].ms+windowMs/2):last;
   const start=Math.max(0,end-windowMs);return {start,stop:start+windowMs}
  }
  function render(){
   const data=frozen||samples,n=data.length,at=frozen?position:n-1,row=data[at],has=!!row;
   query('[data-clock]').textContent=(frozen?'탐색 중':'최신 표본')+' · '+n.toLocaleString()+'개';
   query('[data-pause]').disabled=!n;query('[data-clear]').disabled=!n;
   query('[data-pause]').textContent=frozen?'최신으로':'화면 정지';
   const slider=query('.scope38-track input');slider.disabled=n<2;slider.max=Math.max(0,n-1);slider.value=at;
   query('.scope38-track output').textContent=has?seconds(row.ms):'—';
   query('.scope38-help').textContent=frozen?'그래프 표시만 멈췄어요. 입력 변경은 실행 중인 회로에 반영됩니다.':'그래프를 클릭하거나 탐색 막대를 움직여 이전 값을 확인하세요.';
   const empty=query('.scope38-empty');
   empty.hidden=has&&keys.length>0;
   if(!empty.hidden)empty.textContent=!keys.length?'연결된 신호가 없어요. 배선을 확인하세요.':'실행 중인 회로에서 표본을 기다립니다. 실행 전이라면 창을 닫고 ▶ 실행을 눌러 주세요.';
   const {start,stop}=has?range(data):{start:0,stop:windowMs};
   const visible=data.filter(d=>d.ms>=start&&d.ms<=stop);
   const X=t=>65+677*(t-start)/windowMs;
   const grid=[],lines=[];
   for(let i=0;i<=5;i++){
    const t=start+i*windowMs/5,x=X(t);
    grid.push('<path d="M'+x+' 12 V207"/><text x="'+x+'" y="227" text-anchor="'+(i===5?'end':i===0?'start':'middle')+'">'+seconds(t)+'</text>')
   }
   const cards=root.querySelectorAll('.scope38-stat');
   selected.forEach((k,i)=>{
    const d=defs[k],card=cards[i],numbers=visible.map(s=>s.data[k]).filter(Number.isFinite);
    const min=Math.min(...numbers),max=Math.max(...numbers),upper=k==='hz'&&numbers.length?Math.max(d.max,Math.ceil(max/500)*500):d.max;
    card.querySelector('strong').textContent=has?value(d,row.data[k]):'—';
    card.querySelector('small').textContent=(editable.has(k)?'입력':'출력')+(numbers.length?'　최소 '+value(d,min)+'　최대 '+value(d,max):has?'　신호 없음':'　측정 대기');
    const height=selected.length===1?191:82,top=14+(109*i);
    function Y(v){return top+height*(1-(v-d.min)/(upper-d.min))}
    for(const v of [d.min,upper]){
     const y=Y(v);grid.push('<path d="M65 '+y+' H742"/><text x="50" y="'+(y+4)+'" text-anchor="end">'+v+'</text>')
    }
    grid.push('<path class="scope38-mid" d="M65 '+Y((upper+d.min)/2)+' H742"/>');
    let path='',previous=false;
    for(const s of visible){
     const v=s.data[k];if(v==null){previous=false;continue}
     const x=X(s.ms).toFixed(1),y=Y(v).toFixed(1);
     path+=previous?'H'+x+'V'+y:'M'+x+' '+y+'h0.1';previous=true
    }
    lines.push('<g class="scope38-series'+i+'"><text x="10" y="'+(top+height/2+5)+'">'+(i?'B':'A')+'</text><path d="'+path+'"/>');
    if(has&&row.data[k]!=null)lines.push('<circle cx="'+X(row.ms)+'" cy="'+Y(row.data[k])+'" r="4.5"/>');
    lines.push('</g>')
   });
   if(has)grid.push('<path class="scope38-cursor" d="M'+X(row.ms)+' 10 V207"/>');
   const svg=query('.scope38-plot svg');svg.innerHTML='<g class="scope38-grid">'+grid.join('')+'</g>'+lines.join('');
   svg.setAttribute('aria-label',has?seconds(row.ms)+' '+selected.map(k=>defs[k].name+' '+value(defs[k],row.data[k])).join(', '):'센서 표본 대기 중')
  }
  return {push,reset,open,dispose}
 }
 return {mount}
})();
