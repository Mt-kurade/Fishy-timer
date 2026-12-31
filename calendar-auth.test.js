const test=require('node:test');
const assert=require('node:assert/strict');
const vm=require('node:vm');
const fs=require('node:fs');
const html=fs.readFileSync('index.html','utf8');
const auth=html.slice(html.indexOf('  let googleGeneration'),html.indexOf('  function parseCSV'));
function fixture(){
  const saved={token:'temporary',expiresAt:Date.now()+3600000};
  const calls=[];
  const context=vm.createContext({
    saved,calls,googleSync:{retryAt:0},navigator:{onLine:true},
    setting:key=>key==='google_client_id'?'client':true,
    renderSettings(){},toast(){},queueGoogleSync(){calls.push('sync');},
    CalendarSession:{
      read:async()=>saved,clear:async()=>calls.push('clear'),
      save:async(id,value)=>calls.push(value.token),
      relay:async()=>({access_token:'new',expires_in:3600,ticket:'renewable'})
    }
  });
  vm.runInContext(html.match(/function googleConnected\(\).*$/m)[0]+'\n'+auth,context);
  return context;
}

test('opening Fishyy resumes a remembered connection without an OAuth popup',async()=>{
  const app=fixture();
  await app.restoreGoogle();
  assert.deepEqual(app.calls,['sync']);
  assert.equal(app.googleSync.token,'temporary');
});

test('expired access renews once and a revoked session is forgotten',async()=>{
  const app=fixture();
  Object.assign(app.saved,{ticket:'renewable',expiresAt:0});
  await app.restoreGoogle();
  assert.deepEqual(app.calls,['new','sync']);
  app.CalendarSession.relay=async()=>{throw Object.assign(new Error('Revoked'),{status:401});};
  await app.renewGoogle();
  assert.equal(app.googleSync.ticket,null);
  assert.equal(app.googleSync.token,null);
  assert.equal(app.calls.at(-1),'clear');
});

test('a delayed refresh cannot restore access after disconnect',async()=>{
  const app=fixture();
  let resolve;
  app.googleSync.ticket='session';
  app.CalendarSession.relay=()=>new Promise(done=>resolve=done);
  const pending=app.renewGoogle();
  await app.forgetGoogle();
  resolve({access_token:'late',expires_in:3600});
  await pending;
  assert.deepEqual(app.calls,['clear']);
  assert.equal(app.googleSync.token,null);
});

test('relay binds tickets to the configured app and keeps Google refresh tokens private',async t=>{
  const worker=(await import('./calendar-worker.mjs')).default;
  const env={APP_ORIGIN:'https://example.org',CLIENT_ID:'client',CLIENT_SECRET:'secret',
    SESSION_KEY:Buffer.from(crypto.getRandomValues(new Uint8Array(32))).toString('base64')};
  const invoke=(body,origin=env.APP_ORIGIN)=>worker.fetch(new Request('https://relay.example.org',{
    method:'POST',headers:{Origin:origin,'Content-Type':'application/json','X-Fishyy':'calendar'},
    body:JSON.stringify({clientId:'client',...body})
  }),env);
  t.mock.method(globalThis,'fetch',async(url,{body})=>{
    if(body.has('code'))assert.equal(body.get('redirect_uri'),env.APP_ORIGIN);
    else assert.equal(body.get('refresh_token')||body.get('token'),'privateGoogleToken');
    return Response.json({access_token:'short',expires_in:3600,
      scope:'https://www.googleapis.com/auth/calendar.events',
      refresh_token:body.has('code')?'privateGoogleToken':undefined});
  });
  assert.equal((await invoke({code:'sample'},'https://other.example')).status,403);
  const session=await (await invoke({code:'sample'})).json();
  assert.ok(session.ticket);
  assert.ok(!JSON.stringify(session).includes('privateGoogleToken'));
  assert.equal((await invoke({ticket:session.ticket})).status,200);
  assert.equal((await invoke({ticket:'invalid'})).status,401);
  assert.equal((await invoke({ticket:session.ticket,disconnect:true})).status,200);
});
