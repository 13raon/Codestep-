const {ipcRenderer,contextBridge}=require('electron');
contextBridge.exposeInMainWorld('codeStepHost',{
  postMessage:payload=>{if(typeof payload==='string')ipcRenderer.send('codestep:request',payload)},
  listen:fn=>ipcRenderer.on('codestep:reply',(_event,name,args)=>fn(name,...args))
});
