const test=require('node:test');
const assert=require('node:assert/strict');
const vm=require('node:vm');
const fs=require('node:fs');

function storage(){
  const entries=new Map();
  return {
    getItem:key=>entries.get(key)??null,
    setItem:(key,value)=>entries.set(key,value),
    removeItem:key=>entries.delete(key)
  };
}
const source=fs.readFileSync('fishyy-account.js','utf8');
function setup(){
  const localStorage=storage(),sessionStorage=storage();
  const ctx=vm.createContext({localStorage,sessionStorage,crypto,TextEncoder,Blob,AbortSignal,
    document:{getElementById:()=>null},URLSearchParams});
  vm.runInContext(source.replace('return {prefix,dbName:',`return {
    stage,validate,snapshot,save,versions,createVersion,setAuth:a=>auth=a,setActive:a=>active=a,
    prefix,dbName:`),ctx);
  const account=ctx.FishyyAccount;
  account.setAuth({token:'test',clientId:'client',expiresAt:Date.now()+3600000});
  const data={tasks:[{id:'task'}],exams:[],dailyScores:[],imports:[],
    settings:[{key:'google_pending_deletes',value:['old']},{key:'preference',value:true}]};
  const app={autosave(){},running:()=>false,db:{transaction:()=>({
    objectStore:key=>({getAll(){
      const r={result:structuredClone(data[key])};
      queueMicrotask(()=>r.onsuccess());
      return r;
    }})
  })}};
  account.init(app);
  return {account,ctx,localStorage,sessionStorage,data,app};
}

test('a guest snapshot preserves timer history, pond and settings without sending Calendar operations',async()=>{
  const {account,localStorage,data}=setup();
  assert.equal(account.dbName,'fishy_study_plan');
  localStorage.setItem('study_s','[{"name":"old lap"}]');
  localStorage.setItem('fishyy_study_pond_v2','{"fish":["Koi"]}');
  const copy=await account.snapshot();
  assert.equal(copy.legacy.study_s,localStorage.getItem('study_s'));
  assert.equal(copy.legacy.fishyy_study_pond_v2,localStorage.getItem('fishyy_study_pond_v2'));
  assert.deepEqual(copy.studyPlan.settings,[{key:'preference',value:true}]);
  assert.equal(data.settings.length,2);
});

test('incomplete cloud profiles never reach storage',async()=>{
  const {account,app}=setup();
  app.openDB=()=>assert.fail('must not stage corrupt data');
  await assert.rejects(account.stage({version:1},'fresh'),/Incomplete/);
});

test('storage failure cannot replace guest data or switch profiles',async()=>{
  const {account,app,localStorage,sessionStorage}=setup();
  localStorage.setItem('study_goal_min','120');
  const copy=await account.snapshot();
  copy.legacy.study_goal_min='45';
  app.openDB=async name=>{
    assert.equal(name,'fishy_study_plan.account.fresh');
    return {close(){},transaction(){
      const tx={objectStore:()=>({add(){}})};
      queueMicrotask(()=>tx.oncomplete());
      return tx;
    }};
  };
  localStorage.setItem=()=>{throw Error('quota');};
  await assert.rejects(account.stage(copy,'fresh'),/storage is full/);
  assert.equal(localStorage.getItem('study_goal_min'),'120');
  assert.equal(sessionStorage.getItem('fishyy.active.v1'),null);
});

test('a newer cloud version blocks automatic upload from a stale device',async()=>{
  const {account,ctx,localStorage}=setup();
  const active={sub:'owner',id:'device',base:'a',hash:'changed'};
  account.setActive(active);
  localStorage.setItem('fishyy.owner.owner','device');
  localStorage.setItem('fishyy.profile.device',JSON.stringify(active));
  let calls=0;
  ctx.fetch=async(url,options)=>{
    calls++;
    assert.equal(options.method,undefined);
    return Response.json({files:[{id:'b'}]});
  };
  await account.save(false);
  await account.save(false);
  assert.equal(calls,1);
  assert.equal(active.base,'a');
});

test('a running timer and an incomplete Drive listing both prevent migration',async()=>{
  const {account,ctx,data}=setup();
  data.tasks[0].timer={state:'running'};
  await assert.rejects(account.snapshot(),/Pause/);
  ctx.fetch=async()=>Response.json({files:[],incompleteSearch:true});
  await assert.rejects(account.versions(),/incomplete list/);
});
