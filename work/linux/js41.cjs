'use strict';
// Launch the entry after enabling the debugger. The isolated inspector Worker can
// process commands even with the main isolate paused. No inspection port opens.
const {Worker, isMainThread, workerData, parentPort} = require('node:worker_threads');
const fs = require('node:fs');
const path = require('node:path');
const {pathToFileURL} = require('node:url');
const {SourceMap} = require('node:module');
const readCommand = () => {
  const cmd = JSON.parse(fs.readFileSync('.cs41-command','utf8'));
  fs.unlinkSync('.cs41-command');
  return cmd;
};
const publish = info => {
  fs.writeFileSync('.cs41-temp',JSON.stringify(info));
  fs.renameSync('.cs41-temp','.cs41-paused');
};
if (isMainThread) {
  const inspector = new Worker(__filename,{workerData:readCommand(),execArgv:[]});
  inspector.once('message',()=>{
    inspector.unref();
    process.argv.splice(1,1);
    process.argv[1]=path.resolve(process.argv[1]);
    require('node:module').runMain();
  });
} else {
  parentPort.ref();
  main(workerData).catch(fail);
}
function fail(error) {
  publish({error:'Node 디버거를 실행하지 못했어요. '+String(error.message || error).slice(0,500)});
}
function mapping(file) {
  const ts=file.endsWith('.ts'),generated=ts?file.slice(0,-3)+'.js':file;
  const url=pathToFileURL(path.resolve(generated)).href;
  if (!ts) return {file,url,toSource:(line)=>line+1,toJS:line=>line-1};
  const map=new SourceMap(JSON.parse(fs.readFileSync(generated+'.map','utf8')));
  const rows=fs.readFileSync(generated,'utf8').split('\n');
  const lines=new Map();
  const toSource=(line,col)=>{
    const item=map.findEntry(line,col);
    return item.generatedLine===line && Number.isInteger(item.originalLine)?item.originalLine+1:null;
  };
  for (let i=0;i<rows.length;i++) {
    const col=rows[i].search(/\S/);
    if(col<0)continue;
    const source=toSource(i,col) ?? toSource(i,rows[i].length);
    if(source!=null&&!lines.has(source))lines.set(source,i);
  }
  const sorted=[...lines.keys()].sort((a,b)=>a-b);
  return {file,url,toSource,toJS:line=>lines.get(line)??lines.get(sorted.find(n=>n>=line))};
}
function preview(v) {
  if(!v)return '—';
  if('value' in v)return JSON.stringify(v.value).slice(0,200);
  const desc=(v.unserializableValue || v.description || v.type).slice(0,100);
  const props=v.preview?.properties;
  if(!props||!props.length)return desc;
  const array=v.subtype==='array';
  const values=props.slice(0,6).map(p=>(array?'':p.name+': ')+(p.type==='string'?JSON.stringify(p.value):p.value??p.type));
  if(props.length>6||v.preview.overflow)values.push('…');
  return ((array?'[':'{')+values.join(', ')+(array?']':'}')).slice(0,200);
}
async function main(initial) {
  const session = new (require('node:inspector').Session)();
  session.connectToMainThread();
  const post=(method,params={})=>new Promise((resolve,reject)=>session.post(method,params,(err,res)=>err?reject(err):resolve(res)));
  const sources=initial.names.map(mapping), ids=new Map();
  const byURL=new Map(sources.map(s=>[s.url,s]));
  session.on('Debugger.scriptParsed',({params:p})=>{if(byURL.has(p.url))ids.set(p.scriptId,byURL.get(p.url))});
  await post('Debugger.enable');
  const escaped=s=>s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
  await post('Debugger.setBlackboxPatterns',{patterns:['^(?!(?:'+sources.map(s=>escaped(s.url)).join('|')+')$)']});
  const installed=new Map();
  async function update(points,first=false) {
    const next=new Map();
    for(const s of sources) {
      for(const line of points[s.file] || []) {
        const lineNumber=s.toJS(line);
        if(lineNumber!=null)next.set(s.url+':'+lineNumber,{url:s.url,lineNumber});
      }
    }
    if(first&&!next.size) {
      const s=sources.find(s=>s.file===initial.entry);
      next.set('first',{url:s.url,lineNumber:s.toJS(1)??0});
    }
    for(const [key,breakpointId] of installed) {
      if(!next.has(key)){await post('Debugger.removeBreakpoint',{breakpointId});installed.delete(key)}
    }
    for(const [key,location] of next) {
      if(!installed.has(key))installed.set(key,(await post('Debugger.setBreakpointByUrl',location)).breakpointId);
    }
  }
  function place(frame) {
    const {scriptId,lineNumber,columnNumber}=frame.location;
    const s=ids.get(scriptId);
    if(!s)return null;
    const line=s.toSource(lineNumber,columnNumber);
    return line ? {file:s.file,line}:null;
  }
  async function variables(frame) {
    const out=Object.create(null);
    for(const scope of frame.scopeChain) {
      if(!['local','closure','block','catch','script','module'].includes(scope.type))continue;
      const {result}=await post('Runtime.getProperties',{objectId:scope.object.objectId,ownProperties:true,generatePreview:true});
      for(const item of result) {
        if(!item.value||item.value.type==='function'||['exports','module','require','__filename','__dirname'].includes(item.name)||item.name in out)continue;
        out[item.name.slice(0,80)]=preview(item.value);
        if(Object.keys(out).length===32)return out;
      }
    }
    return out;
  }
  let previous, stepping=false;
  async function pause({callFrames,hitBreakpoints}) {
    const frame=callFrames[0],here=place(frame);
    if(!here) return post(stepping?'Debugger.stepInto':'Debugger.resume');
    const key=here.file+':'+here.line+':'+callFrames.length;
    if(stepping && !hitBreakpoints?.length && previous===key)return post('Debugger.stepInto');
    previous=key;
    const stack=[];
    for(const f of callFrames) {
      const at=place(f);
      if(at)stack.push((f.functionName||'(익명)').slice(0,90)+' · '+at.file+' · '+at.line+'행');
      if(stack.length===20)break;
    }
    const locals=await variables(frame);
    publish({...here,locals,stack});
    while(!fs.existsSync('.cs41-command'))await new Promise(resolve=>setTimeout(resolve,30));
    const msg=readCommand();
    await update(msg.breakpoints);
    stepping=msg.cmd==='step';
    await post(stepping?'Debugger.stepInto':'Debugger.resume');
  }
  session.on('Debugger.paused',({params})=>pause(params).catch(fail));
  await update(initial.breakpoints,true);
  parentPort.postMessage('ready');
}
