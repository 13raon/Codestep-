window.codeStepHost.listen((name,...args)=>{
 if(name==='toast'){toast(String(args[0]));return}
 if(['restoreProgress','feedbackReply','simReply','acceptRun','kitSaved31','gotTrace31','projectReply37','backupReply39','releaseReply40','portfolioReply42','githubReply44'].includes(name))window[name](...args)
});
