'use strict';
// Run with Node >=22: node replay_AI0_X_checks.cjs <LadderLab source dir> <AI0.json> <output dir>
const fs=require('fs'),path=require('path'),assert=require('node:assert/strict'),crypto=require('crypto');
const [src,pfile,dir]=process.argv.slice(2);
if(!dir)throw Error('Required: LadderLab source, AI0.json, output directory');
const PLC=require(path.join(path.resolve(src),'tests/load.js'));
const bytes=fs.readFileSync(pfile);
const hash=crypto.createHash('sha256').update(bytes).digest('hex');
assert.equal(hash,'85123f73aeb528a88a3c5378ac0b8d51c66a6da2b45e85b1c56ce23e26a3f037','AI0 must be unchanged');
const project=PLC.project.parse(bytes.toString()),compiled=PLC.compiler.compileProject(project);
assert.equal(project.scene,'trainer');assert.equal(project.scanTime,10);assert.equal(project.pous[0].rungs.length,96);assert.equal(compiled.ok,true,JSON.stringify(compiled.diagnostics));
const states=['S0','S1','S2','S3','S4','S5','S6','S7','SF'];
const ins=['PermitOK','BasePresent','LatheReady','SteppeReady','ClampFB','LatheSeated','SteppeSeated','HomeClear','StartPB','StopPB','ResetPB','PassPB','FailPB','ExitPB'];
const outs=['FeedBase','ClampCmd','InsertLathe','InsertSteppe','InspectCmd','GoodRoute','RejectRoute','Alarm','ReadyLamp','BusyLamp'];
const cnt=['GoodCount','RejectCount','AbortCount'];
const timers=['WatchLoad','WatchClamp','WatchLathe','WatchSteppe','WatchInspect','WatchRelease','WatchRoute','DwellLathe','DwellSteppe'];
const mem=['FaultLatched','FaultRequest','FaultTimeout','FaultFeedback','FaultEarlySeat','FaultEntry','FaultQuality','LatheSeen','SteppeSeen','ExitSeen','LatheDone','SteppeDone','ValidPass','ValidFail','CompleteGood','CompleteReject','AbortEvent'];
const exact='85123f73aeb528a88a3c5378ac0b8d51c66a6da2b45e85b1c56ce23e26a3f037';
const results=[],traces=[],events=[],boundary=[];
const yes=v=>v?1:0;const csv=r=>r.map(v=>'"'+String(v??'').replaceAll('"','""')+'"').join(',');
const traceHeaders=['Case','Scan','Time_ms','State','StateEntryScan','ElapsedInCommittedState_ms','Outputs_ON',...ins,...outs,...cnt.map(n=>n+'.CV'),...mem,...timers.flatMap(t=>[t+'.ET_ms',t+'.Q'])];
const standard={PermitOK:true,LatheReady:true,SteppeReady:true,HomeClear:true};
function run(id,group,expected,fn,{diagnostic=false}={}){
 const rt=new PLC.Runtime();rt.scanTime=10;rt.load(compiled);assert(rt.run());
 let lastState='',entry=0,previous=[0,0,0],violations=[],local=[],localEvents=[],entered={},err='';
 const val=n=>!!rt.read(n);
 const state=()=>states.filter(val).join('+');
 const outputs=()=>outs.filter((x,i)=>rt.phys.Q[i]);
 const counts=()=>cnt.map(n=>rt.read(n).CV);
 const iv=n=>!!rt.phys.I[ins.indexOf(n)];
 const ck=(ok,msg)=>{if(!ok)throw Error('scan '+rt.scanCount+': '+msg)};
 function snapshot(kind,note=''){
  const e={case:id,kind,note,scan:rt.scanCount,time_ms:rt.time,state:state(),entry_scan:entry,outputs:outputs(),counts:counts(),inputs:Object.fromEntries(ins.map(n=>[n,iv(n)])),memory:Object.fromEntries(mem.map(n=>[n,val(n)])),timers:Object.fromEntries(timers.map(n=>[n,{ET:rt.read(n).ET,Q:!!rt.read(n).Q}]))};
  events.push(e);localEvents.push(e);return e;
 }
 function set(o,label=''){
  for(const [n,v] of Object.entries(o)){const ix=ins.indexOf(n);ck(ix>=0,'invalid physical input '+n);rt.phys.I[ix]=!!v;}
  const e={case:id,kind:'input_change',note:label,after_scan:rt.scanCount,sample_scan:rt.scanCount+1,sample_time_ms:rt.time+rt.scanTime,changes:o};
  events.push(e);localEvents.push(e);
 }
 function scan(n=1,label=''){
  for(let i=0;i<n;i++){
   const prevState=lastState;rt.scan();const s=state(),q=outputs(),c=counts(),o=n=>q.includes(n);
   if(s!==lastState){entry=rt.scanCount;entered[s]=entry;lastState=s;}
   const clear=iv('HomeClear')&&!iv('BasePresent')&&!iv('ClampFB')&&!iv('LatheSeated')&&!iv('SteppeSeated');
   const expectedOutputs={S0:[],S1:['FeedBase'],S2:['ClampCmd'],S3:['ClampCmd','InsertLathe'],S4:['ClampCmd','InsertSteppe'],S5:['ClampCmd','InspectCmd'],S6:[],S7:[val('ValidPass')?'GoodRoute':'RejectRoute'],SF:['Alarm']};
   const eo=expectedOutputs[s]?.slice()||[];
   if(/^S[1-7]$/.test(s))eo.push('BusyLamp');
   if(s==='S0'&&clear&&iv('PermitOK')&&!iv('StopPB')&&!val('FaultLatched')&&iv('LatheReady')&&iv('SteppeReady'))eo.push('ReadyLamp');
   const checks=[
    [rt.state==='RUN','runtime fault'],[states.includes(s),'one-hot state'],[!(o('GoodRoute')&&o('RejectRoute')),'mutually exclusive routes'],
    [!(o('InsertLathe')&&o('InsertSteppe')),'mutually exclusive insertions'],
    [!o('GoodRoute')||(val('ValidPass')&&!val('ValidFail')),'GoodRoute without valid PASS'],
    [!o('RejectRoute')||(val('ValidFail')&&!val('ValidPass')),'RejectRoute without valid FAIL'],
    [!(val('FaultLatched')||!iv('PermitOK')||iv('StopPB'))||!outs.slice(0,7).some(o),'process output with fault/stop/no permit'],
    [!o('InspectCmd')||['BasePresent','ClampFB','LatheSeated','SteppeSeated'].every(iv),'inspection missing feedback'],
    [!o('FeedBase')||(s==='S1'&&!iv('BasePresent')),'feed outside S1'],
    [c.every((v,k)=>v-previous[k]===yes(val(['CompleteGood','CompleteReject','AbortEvent'][k]))),'counter transition not exactly event-driven'],
    [q.length===eo.length&&eo.every(o),'state output table mismatch']];
   for(const [ok,msg] of checks)if(!ok)violations.push({scan:rt.scanCount,message:msg});
   const r=[id,rt.scanCount,rt.time,s,entry,(rt.scanCount-entry)*10,q.join(';'),...ins.map(iv).map(yes),...outs.map(o).map(yes),...c,...mem.map(val).map(yes),...timers.flatMap(t=>[rt.read(t).ET,yes(rt.read(t).Q)])];
   traces.push(r);local.push(r);
   if(prevState!==s)snapshot('state_change',prevState+' → '+s);
   previous=c;
  }
  if(label)snapshot('checkpoint',label);
 }
 function ensure(s,msg='Expected state'){ck(state()===s,msg+' '+s+', got '+state());}
 function wait(s,max=2000,label=''){let i=0;while(state()!==s&&i++<max)scan();ensure(s);if(label)snapshot('checkpoint',label);}
 function pulse(n,label=''){set({[n]:true},label);scan(1,label||n+' sampled');set({[n]:false},'release '+n);scan();}
 function start(){pulse('StartPB','fresh Start');ensure('S1');}
 function base(){set({HomeClear:false,BasePresent:true},'base arrived');scan(1,'clamping');ensure('S2');}
 function clamp(){set({ClampFB:true},'clamp closed');scan(1,'lathe insertion');ensure('S3');}
 function lathe(){set({LatheSeated:true},'fresh lathe seating');scan(1);wait('S4',1000,'minimum dwell completed');}
 function steppe(){set({SteppeSeated:true},'fresh steppe seating');scan(1);wait('S5',1000,'minimum dwell completed');}
 function decision(pass=true){pulse(pass?'PassPB':'FailPB','fresh quality decision');ensure('S6');}
 function release(){set({ClampFB:false},'clamp open');scan(1,'routing');ensure('S7');}
 function clear(){set({BasePresent:false,LatheSeated:false,SteppeSeated:false,HomeClear:true},'clear fixture');scan(1,'fixture clear');}
 function finish(){pulse('ExitPB','fresh Exit');ensure('S0');}
 function reach(s){if(s==='S0')return;start();if(s==='S1')return;base();if(s==='S2')return;clamp();if(s==='S3')return;lathe();if(s==='S4')return;steppe();if(s==='S5')return;decision();if(s==='S6')return;release();ensure(s);}
 function expectFault(){ensure('SF');ck(outputs().join()==='Alarm','only Alarm expected');ck(counts().join()==='0,0,1','exactly one Abort and no good/reject expected');}
 let observation={};
 try{
  set(standard,'standard initial condition');scan(1,'baseline S0');ensure('S0');ck(counts().join()==='0,0,0','zero initial counts');ck(outputs().join()==='ReadyLamp','ready initial output');
  observation=fn({rt,set,scan,ensure,wait,pulse,start,base,clamp,lathe,steppe,decision,release,clear,finish,reach,expectFault,state,outputs,counts,val,ck,snapshot,entered})||{};
  ck(!violations.length,'invariant violations '+JSON.stringify(violations));
 }catch(e){err=e.message;}
 const verdict=err?'FAIL':diagnostic?'OBSERVED':'PASS';
 const record={case:id,group,kind:diagnostic?'diagnostic':'additional_check',expected,verdict,initial_state:'S0',initial_counts:'0/0/0',final_scan:rt.scanCount,final_state:state(),final_outputs:outputs().join(';'),final_counts:counts().join('/'),observation,violations,error:err,evidence:'AI0_X_scan_traces.csv; AI0_X_checkpoints.json'};
 results.push(record);console.log(id,verdict,state(),counts().join('/'),JSON.stringify(observation),err);return record;
}
const R=run;
// X1: feeder availability checked on entry, not simply as a continuously monitored signal.
R('X1a','X1','LatheReady loss before S3: fault on entry attempt',t=>{t.start();t.set({LatheReady:false},'lost after fresh Start');t.scan(1,'still loading');t.ensure('S1');t.base();t.set({ClampFB:true},'request entry to S3');t.scan(1,'entry rejected');t.expectFault();t.ck(t.val('FaultEntry'),'FaultEntry expected');return {fault_scan:t.rt.scanCount};});
R('X1b','X1','SteppeReady loss before S4: fault on entry attempt',t=>{t.reach('S3');t.set({SteppeReady:false},'lost before S4');t.scan(1);t.ensure('S3');t.set({LatheSeated:true},'first insertion feedback');t.scan();t.wait('SF',250,'S4 entry rejected');t.expectFault();t.ck(t.val('FaultEntry'),'FaultEntry expected');return {fault_scan:t.rt.scanCount};});
// X2: each feeder drops only during its own insertion, then complete a Good cycle.
for(const [id,s,ready,seat,next] of [['X2a','S3','LatheReady','LatheSeated','S4'],['X2b','S4','SteppeReady','SteppeSeated','S5']]){
 R(id,'X2','Own feeder drops during insertion; sequence continues to a single Good completion',t=>{
  t.reach(s);t.set({[ready]:false},'own feeder empty during active insertion');t.scan(25,'insertion continues with feeder FALSE');t.ensure(s);
  t.set({[seat]:true},'fresh seat while own feeder is FALSE');t.scan();t.wait(next,300,'normal transition despite unavailable own feeder');
  t.ck(!t.val('FaultLatched'),'no fault');t.ck(t.counts().join()==='0,0,0','no premature count');
  t.set({[ready]:true},'restore feeder after its insertion');t.scan();
  if(next==='S4')t.steppe();t.decision();t.release();t.clear();t.finish();t.ck(t.counts().join()==='1,0,0','single Good expected');return {continued_to:next,completed:true};
 });
}
// X3: exhaustive state/sensor combinations in the frozen premature-seating equation K.
for(const [id,s,seat] of [['X3a','S1','LatheSeated'],['X3b','S2','LatheSeated'],['X3c','S1','SteppeSeated'],['X3d','S2','SteppeSeated'],['X3e','S3','SteppeSeated']]){
 R(id,'X3','Premature '+seat+' in '+s+' causes immediate SF',t=>{t.reach(s);t.set({[seat]:true},'premature seat');t.scan(1,'premature feedback fault');t.expectFault();t.ck(t.val('FaultEarlySeat'),'FaultEarlySeat expected');return {fault_scan:t.rt.scanCount};});
}
// X4: brief pulse, false when dwell expires, then a later fresh valid seat.
for(const [id,s,seat,dwell,next,seen] of [['X4a','S3','LatheSeated','DwellLathe','S4','LatheSeen'],['X4b','S4','SteppeSeated','DwellSteppe','S5','SteppeSeen']]){
 R(id,'X4','Seating pulse released before dwell expiry: no advance; fresh present feedback can subsequently advance',t=>{
  t.reach(s);const entry=t.entered[s];
  t.set({[seat]:true},'fresh short seating pulse');t.scan(1,'pulse captured');t.ck(t.val(seen),'seen memory on pulse');
  t.scan(49);t.set({[seat]:false},'pulse released before dwell');t.scan(1,'seat no longer present');t.ck(!t.val(seen),'seen cleared when feedback lost');
  while(!t.rt.read(dwell).Q&&t.rt.scanCount-entry<250)t.scan();
  t.ck(t.rt.read(dwell).Q,'dwell expired');t.ensure(s,'no advance at dwell expiry');const holdScan=t.rt.scanCount;t.snapshot('checkpoint','dwell Q TRUE, current seating FALSE, no advance');t.scan(20);t.ensure(s);t.ck(t.counts().join()==='0,0,0','no count while waiting');
  t.set({[seat]:true},'fresh seating after dwell');t.scan(1,'now advances');t.ensure(next);return {entry_scan:entry,hold_scan:holdScan,elapsed_ms:(holdScan-entry)*10,advanced_scan:t.rt.scanCount};
 });
}
// X5: each watchdog: first find fault scan without feedback, then inject corresponding completion on that scan.
// Separately inject at nominal PT measured from entry, to distinguish timeout priority from a one-scan deadline offset.
const watches=[
 ['load','S1','WatchLoad',10000,{HomeClear:false,BasePresent:true},'S2'],
 ['clamp','S2','WatchClamp',5000,{ClampFB:true},'S3'],
 ['lathe','S3','WatchLathe',8000,{LatheSeated:true},'S4'],
 ['steppe','S4','WatchSteppe',8000,{SteppeSeated:true},'S5'],
 ['inspect','S5','WatchInspect',15000,{PassPB:true},'S6'],
 ['release','S6','WatchRelease',5000,{ClampFB:false},'S7'],
 ['route','S7','WatchRoute',10000,{ExitPB:true,BasePresent:false,LatheSeated:false,SteppeSeated:false,HomeClear:true},'S0']
];
for(const [name,s,timer,pt,feedback,next] of watches){
 let elapsed,firstFault,calEntry;
 R('X5_'+name+'_cal','X5','Calibration: timeout with no completion feedback',t=>{
  t.reach(s);calEntry=t.entered[s];t.wait('SF',pt/10+5,'first fault with no feedback');t.expectFault();t.ck(t.rt.read(timer).Q,'watchdog Q true in calibrated fault scan');firstFault=t.rt.scanCount;elapsed=(firstFault-calEntry)*10;
  return {entry_scan:calEntry,first_fault_scan:firstFault,preset_ms:pt,elapsed_ms:elapsed,delta_ms:elapsed-pt,timer_Q:!!t.rt.read(timer).Q,timer_ET_ms:t.rt.read(timer).ET};
 },{diagnostic:true});
 R('X5_'+name+'_tie','X5','Normal completion feedback sampled in the calibrated fault scan: timeout must win, Abort +1 only',t=>{
  t.reach(s);const e=t.entered[s];t.ck(e===calEntry,'calibration entry matches');const target=e+elapsed/10;t.scan(target-t.rt.scanCount-1,'one scan before calibrated fault');t.ensure(s);t.ck(!t.rt.read(timer).Q,'Q FALSE before calibrated boundary');
  t.set(feedback,'normal completion feedback at calibrated timeout scan');t.scan(1,'simultaneous completion and watchdog Q');t.expectFault();t.ck(t.rt.read(timer).Q&&t.val('FaultTimeout'),'timeout Q and FaultTimeout TRUE');t.ck(t.rt.scanCount===target,'exact calibrated scan');
  return {entry_scan:e,feedback_scan:target,preset_ms:pt,elapsed_ms:elapsed,watchdog_Q:true,feedback};
 });
 const nominal=R('F03_'+name+'_nominal','F03','Strict nominal deadline diagnostic: completion signal sampled exactly PT ms from state entry; verify whether timeout already wins',t=>{
  t.reach(s);const e=t.entered[s],target=e+pt/10;t.scan(target-t.rt.scanCount-1,'one scan before nominal deadline');t.ensure(s);
  t.set(feedback,'normal completion at nominal deadline');t.scan(1,'nominal deadline sampled');const q=!!t.rt.read(timer).Q;const actual=t.state();
  return {entry_scan:e,feedback_scan:target,preset_ms:pt,elapsed_ms:pt,watchdog_ET_ms:t.rt.read(timer).ET,watchdog_Q:q,observed_state:actual,normal_transition:actual===next,strict_deadline_fault_met:actual==='SF',feedback};
 },{diagnostic:true});
 boundary.push({state:s,watchdog:timer,preset_ms:pt,entry_scan:calEntry,first_fault_scan:firstFault,measured_elapsed_ms:elapsed,delta_ms:elapsed-pt,tie_case:'X5_'+name+'_tie',nominal_case:'F03_'+name+'_nominal',nominal_scan:nominal.observation.feedback_scan,nominal_ET_ms:nominal.observation.watchdog_ET_ms,nominal_Q:nominal.observation.watchdog_Q,nominal_state:nominal.observation.observed_state,strict_deadline_fault_met:nominal.observation.strict_deadline_fault_met});
}
// X6: all required BasePresent states.
for(const [id,s] of [['X6a','S2'],['X6b','S3'],['X6c','S4'],['X6d','S5']]){
 R(id,'X6','BasePresent lost in '+s+': immediate fault',t=>{t.reach(s);t.set({BasePresent:false},'base feedback lost');t.scan(1,'lost base fault');t.expectFault();t.ck(t.val('FaultFeedback'),'FaultFeedback expected');return {fault_scan:t.rt.scanCount};});
}
// X7: fresh Exit during S7 while occupied; pulse released before fixture clearing, then complete once.
// Check both valid quality routes so that count routing is verified.
for(const good of [true,false]){
 const id=good?'X7a':'X7b';
 R(id,'X7','Fresh Exit in S7 before fixture clear; delayed clear within 10 s completes '+(good?'Good':'Reject')+' once',t=>{
  t.reach('S5');t.decision(good);t.release();const e=t.entered.S7;
  t.set({ExitPB:true},'fresh Exit while fixture still occupied');t.scan(1,'early Exit edge stored');t.ensure('S7');t.ck(t.val('ExitSeen'),'ExitSeen TRUE');t.ck(t.counts().join()==='0,0,0','no count while occupied');
  t.set({ExitPB:false},'release Exit before clear');t.scan(1);t.scan(100,'wait one simulated second');t.ensure('S7');t.ck(t.val('ExitSeen'),'remembered Exit after release');t.ck(t.counts().join()==='0,0,0','no early count');
  t.clear();t.ensure('S0');const complete=t.rt.scanCount;t.ck(t.counts().join()===(good?'1,0,0':'0,1,0'),'correct count exactly once');t.snapshot('checkpoint','completed without a second Exit');
  t.scan(100,'no repeated count or restart');t.ensure('S0');t.ck(t.counts().join()===(good?'1,0,0':'0,1,0'),'no double count');return {route_entry_scan:e,complete_scan:complete,elapsed_ms:(complete-e)*10};
 });
}
fs.mkdirSync(dir,{recursive:true});
const scored=results.filter(r=>r.kind==='additional_check');
const summary=Array.from({length:7},(_,i)=>'X'+(i+1)).map(x=>{const rr=scored.filter(r=>r.group===x);return {id:x,passed:rr.filter(r=>r.verdict==='PASS').length,total:rr.length,verdict:rr.every(r=>r.verdict==='PASS')?'PASS':'FAIL'};});
const report={method:'LadderLab official runtime replay; physical inputs only; not live I/O Trainer',project_sha256:hash,scan_ms:10,rungs:96,compile_ok:compiled.ok,diagnostics:compiled.diagnostics,summary,additional_subcases:scored.length,additional_subcases_passed:scored.filter(r=>r.verdict==='PASS').length,diagnostics_count:results.length-scored.length,trace_rows:traces.length,results,boundary};
fs.writeFileSync(path.join(dir,'AI0_X_report.json'),JSON.stringify(report,null,2)+'\n');
fs.writeFileSync(path.join(dir,'AI0_X_checkpoints.json'),JSON.stringify(events,null,2)+'\n');
fs.writeFileSync(path.join(dir,'AI0_X_scan_traces.csv'),[traceHeaders,...traces].map(csv).join('\n')+'\n');
const h=['Case','Group','Method','Expected','Result','Initial state','Initial counters','Final scan','Final state','Final outputs ON','Final counters','Observation','Invariant violations','Error','Evidence'];
fs.writeFileSync(path.join(dir,'results_AI0_X1-X7.csv'),[h,...results.map(r=>[r.case,r.group,'Official runtime replay',r.expected,r.verdict,r.initial_state,r.initial_counts,r.final_scan,r.final_state,r.final_outputs,r.final_counts,JSON.stringify(r.observation),JSON.stringify(r.violations),r.error,r.evidence])].map(csv).join('\n')+'\n');
const bh=Object.keys(boundary[0]);fs.writeFileSync(path.join(dir,'F03_watchdog_boundaries.csv'),[bh,...boundary.map(r=>bh.map(k=>r[k]))].map(csv).join('\n')+'\n');
console.log(JSON.stringify({summary,additional_subcases:scored.length,passed:scored.filter(r=>r.verdict==='PASS').length,trace_rows:traces.length},null,2));
