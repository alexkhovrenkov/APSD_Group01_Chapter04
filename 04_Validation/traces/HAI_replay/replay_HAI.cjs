'use strict';
// Run with Node >=22: node replay_HAI.cjs /path/to/ladderlab-main /path/to/HAI.json /path/to/Frozen_Test_Suite.csv /path/to/output
const fs=require('fs'),path=require('path'),assert=require('node:assert/strict'),crypto=require('crypto');
const [src,pfile,suitefile,dir]=process.argv.slice(2);
if(!dir)throw Error('Arguments: ladderlab source directory, native project JSON, frozen suite CSV, output directory');
const PLC=require(path.join(path.resolve(src),'tests/load.js'));
const pbytes=fs.readFileSync(pfile),suitebytes=fs.readFileSync(suitefile);
const project=PLC.project.parse(pbytes.toString()),compiled=PLC.compiler.compileProject(project);
assert.equal(project.scene,'trainer');assert.equal(project.scanTime,10);assert.equal(project.pous.length,1);assert.equal(project.pous[0].rungs.length,104);assert.equal(compiled.ok,true,JSON.stringify(compiled.diagnostics));
const expectedIds=['T01','T02','T03','T04','T05','T06','T07','T08a','T08b','T09','T10','T11','T12','T13','T14a','T14b','T15','T16a','T16b','T16c','T16d','T16e','T16f'];
const frozenIds=suitebytes.toString().split(/\r?\n/).map(x=>x.match(/^(T\d{2}[a-f]?),/)?.[1]).filter(Boolean);assert.deepEqual(frozenIds,expectedIds);
const sti=['S0','S1','S2','S3','S4','S5','S6','S7','SF'];
const ins=['PermitOK','BasePresent','LatheReady','SteppeReady','ClampFB','LatheSeated','SteppeSeated','HomeClear','StartPB','StopPB','ResetPB','PassPB','FailPB','ExitPB'];
const outs=['FeedBase','ClampCmd','InsertLathe','InsertSteppe','InspectCmd','GoodRoute','RejectRoute','Alarm','ReadyLamp','BusyLamp'];
const cnt=['GoodCount','RejectCount','AbortCount'];
const timers=['WatchLoad','WatchClamp','WatchLathe','WatchSteppe','WatchInspect','WatchRelease','WatchRoute','DwellLathe','DwellSteppe'];
const mem=['LatheSeenNow','SteppeSeenNow','ExitSeenNow','MemClear','ReqS2','ReqS3','ReqS4','ReqS6','ReqS7','FaultLatched','FaultRequest','LatheSeen','SteppeSeen','ExitSeen','ValidPass','ValidFail','CompleteGood','CompleteReject','AbortEvent','FirstScan'];
const traces=[],events=[],results=[];
const bool=v=>v?1:0;
const csv=(r)=>r.map(v=>'"'+String(v??'').replaceAll('"','""')+'"').join(',');
const checksum=b=>crypto.createHash('sha256').update(b).digest('hex');
function runTest(id,fn,expectedFinal,expectedDelta){
 const rt=new PLC.Runtime();rt.scanTime=10;rt.load(compiled);assert(rt.run());
 // all test input changes occur on physical I/O, no writes to internal states or outputs
 const set=(obj)=>{for(const[n,v]of Object.entries(obj)){const ix=ins.indexOf(n);assert(ix>=0,n);rt.phys.I[ix]=!!v;}};
 const get=n=>!!rt.read(n);
 const state=()=>sti.filter(get).join('+');
 const active=()=>outs.filter((x,i)=>rt.phys.Q[i]);
 const counts=()=>cnt.map(n=>rt.read(n).CV);
 const deviations=[],timings=[],pathTaken=[],checkpoints=[];let lastState='',entry=0,oldCounts=[0,0,0],violations=0;
 function check(c,msg){if(!c){violations++;throw Error('scan '+rt.scanCount+': '+msg);}}
 function scan(n=1,label=''){
  for(let i=0;i<n;i++){
   rt.scan();
   check(rt.state==='RUN','runtime fault: '+JSON.stringify(rt.fault));
   const s=state(),q=active(),qf=x=>q.includes(x),inV=x=>!!rt.phys.I[ins.indexOf(x)];
   const nc=counts();const clear=inV('HomeClear')&&!inV('BasePresent')&&!inV('ClampFB')&&!inV('LatheSeated')&&!inV('SteppeSeated');
   check(sti.includes(s),'I8 one-hot state');
   check(!(qf('GoodRoute')&&qf('RejectRoute')),'I1 both routes');
   check(!qf('GoodRoute')||(get('ValidPass')&&!get('ValidFail')),'I2');
   check(!qf('RejectRoute')||(get('ValidFail')&&!get('ValidPass')),'I3');
   check(!(get('FaultLatched')||inV('StopPB')||!inV('PermitOK'))||!outs.slice(0,7).some(qf),'I4 process output with fault/stop/no permit');
   check(!(qf('InsertLathe')&&qf('InsertSteppe')),'I5');
   check(!qf('InspectCmd')||['BasePresent','ClampFB','LatheSeated','SteppeSeated'].every(inV),'I6');
   check(!qf('FeedBase')||(s==='S1'&&!inV('BasePresent')),'I7');
   check(!(get('CompleteGood')&&get('CompleteReject')),'I9');
   check(nc.every((v,k)=>v-oldCounts[k]===bool(get(['CompleteGood','CompleteReject','AbortEvent'][k]))),'counter transition not exactly event-driven');
   // The frozen output table, checked at each completed scan.
   const byState={
    S0:[],S1:['FeedBase'],S2:['ClampCmd'],S3:['ClampCmd','InsertLathe'],
    S4:['ClampCmd','InsertSteppe'],S5:['ClampCmd','InspectCmd'],S6:[],
    S7:[get('ValidPass')?'GoodRoute':'RejectRoute'],SF:['Alarm']};
   const eo=byState[s].slice();
   if(/^S[1-7]$/.test(s))eo.push('BusyLamp');
   if(s==='S0'&&clear&&inV('PermitOK')&&!inV('StopPB')&&!get('FaultLatched')&&inV('LatheReady')&&inV('SteppeReady'))eo.push('ReadyLamp');
   check(q.length===eo.length&&eo.every(qf),'output table '+s+': '+q.join('+')+' expected '+eo.join('+'));
   const record=[id,rt.scanCount,rt.time,s,q.join(';'),...ins.map(inV).map(bool),...outs.map(qf).map(bool),...nc,...mem.map(get).map(bool),...timers.flatMap(t=>[rt.read(t).ET,bool(rt.read(t).Q)])];
   traces.push(record);
   if(s!==lastState){
    if(lastState){const dt=(rt.scanCount-entry)*10;timings.push({state:lastState,duration_ms:dt,next:s});}
    pathTaken.push(s);entry=rt.scanCount;lastState=s;
    events.push({test:id,scan:rt.scanCount,time_ms:rt.time,state:s,outputs:q,counters:nc,kind:'state_change'});
   }
   if((get('CompleteGood')||get('CompleteReject')||get('AbortEvent'))&&(get('ExitSeen')||get('LatheSeen')||get('SteppeSeen'))){
    deviations.push({scan:rt.scanCount,state:s,ExitSeen:get('ExitSeen'),LatheSeen:get('LatheSeen'),SteppeSeen:get('SteppeSeen')});
   }
   oldCounts=nc;
  }
  if(label){const point={test:id,scan:rt.scanCount,time_ms:rt.time,state:state(),outputs:active(),counters:counts(),kind:label};checkpoints.push(point);events.push(point);}
 }
 const ensure=(s,msg)=>check(state()===s,msg+' expected '+s+' got '+state());
 function waitState(s,max=2000,label=''){let i=0;while(state()!==s&&i++<max)scan();ensure(s,label||'wait state');if(label){const point={test:id,scan:rt.scanCount,time_ms:rt.time,state:state(),outputs:active(),counters:counts(),kind:label};checkpoints.push(point);events.push(point);}}
 function pulse(n,label=''){set({[n]:true});scan(1,label||n+' pressed');set({[n]:false});scan();}
 function start(hold=false){set({StartPB:true});scan(1,'Start sampled');ensure('S1','start accepted');if(!hold){set({StartPB:false});scan();}}
 function base(){set({HomeClear:false,BasePresent:true});scan(1,'base feedback');ensure('S2','loading complete');}
 function clamp(){set({ClampFB:true});scan(1,'clamp feedback');ensure('S3','clamped');}
 function lathe(){set({LatheSeated:true});scan(1,'lathe seat sampled');waitState('S4',1000,'minimum lathe dwell complete');}
 function steppe(){set({SteppeSeated:true});scan(1,'steppe seat sampled');waitState('S5',1000,'minimum steppe dwell complete');}
 function decision(pass=true){pulse(pass?'PassPB':'FailPB','fresh inspection decision');ensure('S6','inspection accepted');}
 function release(){set({ClampFB:false});scan(1,'clamp open');ensure('S7','route selected');}
 function clear(){set({BasePresent:false,LatheSeated:false,SteppeSeated:false,HomeClear:true});scan(1,'clear fixture feedback');}
 function finish(hold=false){set({ExitPB:true});scan(1,'fresh Exit completion');ensure('S0','completed');if(!hold){set({ExitPB:false});scan();}}
 function reach(s){start();if(s==='S1')return;base();if(s==='S2')return;clamp();if(s==='S3')return;lathe();if(s==='S4')return;steppe();if(s==='S5')return;decision();if(s==='S6')return;release();ensure(s,'reach');}
 function fault(watch,nominal){waitState('SF',nominal/10+5,'watchdog fault');check(rt.read(watch).Q,'timeout Q must be true at first fault scan');const d=timings.at(-1).duration_ms;return {watchdog:watch,preset_ms:nominal,state_elapsed_ms:d,delta_ms:d-nominal,first_Q_ET_ms:rt.read(watch).ET,scan:rt.scanCount,entry_scan:rt.scanCount-d/10};}
 let verdict='PASS',err='',extra={};
 try{
  set({PermitOK:true,LatheReady:true,SteppeReady:true,HomeClear:true});
  scan(1,'standard initial condition');ensure('S0','initial');check(counts().every(v=>v===0),'first-session counts zero');
  extra=fn({rt,set,scan,ensure,waitState,pulse,start,base,clamp,lathe,steppe,decision,release,clear,finish,reach,fault,state,active,counts,get,check,timings})||{};
  ensure(expectedFinal,'final');check(counts().every((v,k)=>v===expectedDelta[k]),'final counters expected '+expectedDelta+' actual '+counts());
 }catch(e){verdict='FAIL';err=e.message;}
 const final=counts(),finalState=state(),finalOutputs=active(),watchdog=extra.watchdog?extra:null;
 results.push({test_id:id,verdict,method:'LadderLab official runtime replay',initial:'0/0/0',final:final.join('/'),delta:final.join('/'),state:finalState,outputs:finalOutputs.join('; '),path:pathTaken.join(' → '),scans:rt.scanCount,elapsed_ms:rt.time,watchdog,extra,observed_timing:timings,checkpoints,deviations,interlock_or_assertion_failures:violations,error:err});
 console.log(id,verdict,finalState,final.join('/'),watchdog?JSON.stringify(watchdog):'',err);
}
const tests={
 T01:[t=>{t.reach('S5');t.decision();t.release();t.clear();t.finish();},'S0',[1,0,0]],
 T02:[t=>{t.reach('S5');t.decision(false);t.release();t.clear();t.finish();},'S0',[0,1,0]],
 T03:[t=>{t.set({LatheReady:false});t.scan();t.pulse('StartPB');t.scan(100,'one second unavailable');t.ensure('S0','refused');t.set({LatheReady:true});t.scan(100,'restored readiness, no new press');t.ensure('S0','no restart');t.start();},'S1',[0,0,0]],
 T04:[t=>{t.reach('S1');t.set({HomeClear:false});t.scan();return t.fault('WatchLoad',10000);},'SF',[0,0,1]],
 T05:[t=>{t.reach('S2');return t.fault('WatchClamp',5000);},'SF',[0,0,1]],
 T06:[t=>{t.reach('S3');return t.fault('WatchLathe',8000);},'SF',[0,0,1]],
 T07:[t=>{t.reach('S4');return t.fault('WatchSteppe',8000);},'SF',[0,0,1]],
 T08a:[t=>{t.reach('S4');t.set({PassPB:true});t.scan(1,'PASS held before inspection');t.steppe();t.check(!t.get('ValidPass'),'early PASS accepted');return t.fault('WatchInspect',15000);},'SF',[0,0,1]],
 T08b:[t=>{t.reach('S4');t.set({PassPB:true});t.scan();t.steppe();t.check(!t.get('ValidPass'),'held PASS accepted');t.set({PassPB:false});t.scan(1,'PASS released one scan');t.decision();},'S6',[0,0,0]],
 T09:[t=>{t.reach('S5');t.set({PassPB:true,FailPB:true});t.scan(1,'simultaneous conflicting inputs');t.ensure('SF','conflict wins');t.set({PassPB:false,FailPB:false});t.scan();},'SF',[0,0,1]],
 T10:[t=>{t.reach('S3');t.set({StopPB:true});t.scan(1,'first output update after Stop');t.ensure('SF','immediate fault');t.set({StopPB:false});t.scan(1,'Stop released');t.ensure('SF','fault retained');},'SF',[0,0,1]],
 T11:[t=>{t.reach('S5');t.set({PermitOK:false});t.scan(1,'first output update after permit loss');t.ensure('SF','immediate fault');t.set({PermitOK:true});t.scan(1,'permit restored');t.ensure('SF','fault retained');},'SF',[0,0,1]],
 T12:[t=>{t.reach('S2');t.pulse('StopPB');t.ensure('SF','fault occupied');t.pulse('ResetPB');t.ensure('SF','reset denied');t.check(t.counts()[2]===1,'abort count should be retained');t.set({BasePresent:false,ClampFB:false,LatheSeated:false,SteppeSeated:false,HomeClear:true});t.scan();t.pulse('ResetPB','valid clear reset');t.ensure('S0','valid reset');t.scan(100,'no fresh Start');},'S0',[0,0,1]],
 T13:[t=>{t.reach('S6');return t.fault('WatchRelease',5000);},'SF',[0,0,1]],
 T14a:[t=>{t.reach('S6');t.set({ExitPB:true});t.scan(1,'Exit held before S7');t.release();t.clear();t.scan(100,'held Exit after clearing, observe one second');t.ensure('S7','no false completion');},'S7',[0,0,0]],
 T14b:[t=>{t.reach('S7');return t.fault('WatchRoute',10000);},'SF',[0,0,1]],
 T15:[t=>{t.start(true);t.base();t.clamp();t.lathe();t.steppe();t.decision();t.release();t.clear();t.finish(true);t.scan(100,'held Start and Exit after completion');t.ensure('S0','no duplicate cycle');t.check(t.counts()[0]===1,'duplicate count');t.set({StartPB:false});t.scan();t.start();t.base();t.clamp();t.lathe();t.steppe();t.decision(false);t.release();t.clear();t.scan(100,'held old Exit no completion');t.ensure('S7','old Exit ignored');t.set({ExitPB:false});t.scan();t.finish();},'S0',[1,1,0]],
 T16a:[t=>{t.reach('S3');t.set({ClampFB:false});t.scan(1,'lost clamp in S3');},'SF',[0,0,1]],
 T16b:[t=>{t.reach('S4');t.set({ClampFB:false});t.scan(1,'lost clamp in S4');},'SF',[0,0,1]],
 T16c:[t=>{t.reach('S5');t.set({ClampFB:false});t.scan(1,'lost clamp in S5');},'SF',[0,0,1]],
 T16d:[t=>{t.reach('S4');t.set({LatheSeated:false});t.scan(1,'lost lathe seating in S4');},'SF',[0,0,1]],
 T16e:[t=>{t.reach('S5');t.set({LatheSeated:false});t.scan(1,'lost lathe seating in S5');},'SF',[0,0,1]],
 T16f:[t=>{t.reach('S5');t.set({SteppeSeated:false});t.scan(1,'lost steppe seating in S5');},'SF',[0,0,1]],
};
for(const id of expectedIds)runTest(id,...tests[id]);
const frozenResults=results.slice();
const regressions={
 'RC-F02a':[t=>{t.reach('S3');const entry=t.rt.scanCount;t.set({LatheSeated:true});t.scan(1,'seated, before abort');t.check(t.get('LatheSeen'),'LatheSeen is not true before abort');t.set({StopPB:true});t.scan(1,'first output update after Stop');t.ensure('SF','aborted');t.check(!t.get('LatheSeen'),'LatheSeen still true on event scan');return {entry_scan:entry,event_scan:t.rt.scanCount,elapsed_ms:(t.rt.scanCount-entry)*10,observed:'LatheSeen FALSE on abort; LatheSeenNow '+t.get('LatheSeenNow')};},'SF',[0,0,1]],
 'RC-F02b':[t=>{t.reach('S7');const entry=t.rt.scanCount;t.clear();t.finish(true);t.check(!t.get('ExitSeen'),'ExitSeen still true on completion scan');t.check(t.get('ExitSeenNow'),'fresh Exit not observed');return {entry_scan:entry,event_scan:t.rt.scanCount,elapsed_ms:(t.rt.scanCount-entry)*10,observed:'ExitSeen FALSE on completion; ExitSeenNow '+t.get('ExitSeenNow')};},'S0',[1,0,0]],
 'RC-F02c':[t=>{t.reach('S4');const entry=t.rt.scanCount;t.set({SteppeSeated:true});t.scan(1,'seated, before abort');t.check(t.get('SteppeSeen'),'SteppeSeen is not true before abort');t.set({StopPB:true});t.scan(1,'first output update after Stop');t.ensure('SF','aborted');t.check(!t.get('SteppeSeen'),'SteppeSeen still true on event scan');return {entry_scan:entry,event_scan:t.rt.scanCount,elapsed_ms:(t.rt.scanCount-entry)*10,observed:'SteppeSeen FALSE on abort; SteppeSeenNow '+t.get('SteppeSeenNow')};},'SF',[0,0,1]],
 'RC-F03a':[t=>{t.reach('S2');const entry=t.rt.scanCount;t.scan(499,'deadline minus one scan');t.ensure('S2','last scan before deadline');t.check(t.rt.read('WatchClamp').ET===4990,'unexpected ET');t.scan(1,'nominal deadline, no feedback');t.ensure('SF','fault at deadline');t.check(t.rt.read('WatchClamp').Q,'Q not true at deadline');return {entry_scan:entry,event_scan:t.rt.scanCount,elapsed_ms:(t.rt.scanCount-entry)*10,observed:'WatchClamp.ET='+t.rt.read('WatchClamp').ET+'; Q='+t.rt.read('WatchClamp').Q+'; Alarm only'};},'SF',[0,0,1]],
 'RC-F03b':[t=>{t.reach('S2');const entry=t.rt.scanCount;t.scan(499,'deadline minus one scan');t.ensure('S2','last scan before deadline');t.set({ClampFB:true});t.scan(1,'feedback sampled at nominal deadline');t.ensure('SF','timeout must beat feedback');t.check(t.rt.read('WatchClamp').Q,'Q not true at deadline');t.check(!t.active().includes('InsertLathe'),'InsertLathe turned on');return {entry_scan:entry,event_scan:t.rt.scanCount,elapsed_ms:(t.rt.scanCount-entry)*10,observed:'ClampFB TRUE; WatchClamp.ET='+t.rt.read('WatchClamp').ET+'; Q='+t.rt.read('WatchClamp').Q+'; Alarm only; InsertLathe OFF'};},'SF',[0,0,1]],
 'RC-F03c':[t=>{t.reach('S2');const entry=t.rt.scanCount;t.scan(498,'deadline minus two scans');t.ensure('S2','before deadline');t.set({ClampFB:true});t.scan(1,'feedback one scan before deadline');t.ensure('S3','feedback just before deadline accepted');t.check(!t.rt.read('WatchClamp').Q,'early timeout');t.check(t.active().includes('InsertLathe'),'no insertion command');return {entry_scan:entry,event_scan:t.rt.scanCount,elapsed_ms:(t.rt.scanCount-entry)*10,observed:'ClampFB TRUE; WatchClamp.ET='+t.rt.read('WatchClamp').ET+'; Q='+t.rt.read('WatchClamp').Q+'; InsertLathe ON'};},'S3',[0,0,0]]
};
for(const [id,args] of Object.entries(regressions))runTest(id,...args);
const regressionResults=results.slice(frozenResults.length);

fs.mkdirSync(dir,{recursive:true});
const report={method:'Official LadderLab headless runtime, commit 1d88c77bce4494da445a51b211605dc59d91b60a; not browser UI test',project_sha256:checksum(pbytes),frozen_suite_sha256:checksum(suitebytes),scan_ms:10,rungs:104,tags:118,compile_diagnostics:compiled.diagnostics,test_count:frozenResults.length,passed:frozenResults.filter(x=>x.verdict==='PASS').length,regression_count:regressionResults.length,regression_passed:regressionResults.filter(x=>x.verdict==='PASS').length,total_scan_records:traces.length,results};
fs.writeFileSync(path.join(dir,'HAI_engine_replay.json'),JSON.stringify(report,null,2)+'\n');
fs.writeFileSync(path.join(dir,'HAI_engine_scan_traces.csv'),[['Test ID','Scan','Simulation time ms','Committed state','Active outputs',...ins,...outs,...cnt.map(c=>c+'.CV'),...mem,...timers.flatMap(t=>[t+'.ET_ms',t+'.Q'])]].map(csv).concat(traces.map(csv)).join('\n')+'\n');
fs.writeFileSync(path.join(dir,'HAI_engine_checkpoints.json'),JSON.stringify(events,null,2)+'\n');
const header=['Test ID','Execution status','Observed verdict','Initial counters (Good/Reject/Abort)','Final counters (Good/Reject/Abort)','Delta (Good/Reject/Abort)','Observed final state','Observed final active outputs','Key scan numbers','Observed timing (simulation)','Actual observed behavior','Evidence source'];
const table=frozenResults.map(r=>[r.test_id,'Executed — official runtime replay (not browser UI)',r.verdict==='PASS'?'PASS (official runtime)':'FAIL (replay)',r.initial,r.final,r.delta,r.state,r.outputs,r.checkpoints.map(c=>c.scan+': '+c.kind).join('; '),r.watchdog?JSON.stringify(r.watchdog):r.observed_timing.filter(x=>['S3','S4'].includes(x.state)).map(x=>x.state+' '+x.duration_ms+' ms').join('; '),r.path+(r.error?'; '+r.error:'')+(r.deviations.length?'; F-02 residual memory on event scan(s): '+r.deviations.map(x=>x.scan).join(', '):''),'04_Validation/traces/HAI_replay/HAI_engine_scan_traces.csv; 04_Validation/traces/HAI_replay/HAI_engine_replay.json']);
fs.writeFileSync(path.join(dir,'results_HAI_engine_replay.csv'),[header,...table].map(csv).join('\n')+'\n');
console.log('Summary',report.passed+'/'+report.test_count,report.total_scan_records,'scan records');
