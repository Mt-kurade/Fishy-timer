// Optional HTTPS Worker URL. Never accept this value from an imported backup.
const CALENDAR_RELAY = '';

function credentialStore(database){
  const encoder = new TextEncoder();
  let opening;
  function store(){
    if(!opening)opening=new Promise((resolve,reject)=>{
      const request=indexedDB.open(database,1);
      request.onupgradeneeded=()=>request.result.createObjectStore('device');
      request.onsuccess=()=>resolve(request.result);
      request.onerror=()=>reject(request.error);
    });
    return opening;
  }
  async function access(mode,operation){
    const db=await store();
    return new Promise((resolve,reject)=>{
      const tx=db.transaction('device',mode);
      const request=operation(tx.objectStore('device'));
      tx.oncomplete=()=>resolve(request.result);
      tx.onabort=()=>reject(tx.error);
    });
  }
  const clear=()=>access('readwrite',s=>s.clear());
  async function save(clientId,session){
    const key=await crypto.subtle.generateKey({name:'AES-GCM',length:256},false,['encrypt','decrypt']);
    const iv=crypto.getRandomValues(new Uint8Array(12));
    const data=await crypto.subtle.encrypt({name:'AES-GCM',iv},key,
      encoder.encode(JSON.stringify({clientId,relay:CALENDAR_RELAY,...session})));
    await access('readwrite',s=>s.put({key,iv,data},'google'));
  }
  async function read(clientId){
    const record=await access('readonly',s=>s.get('google'));
    if(!record)return null;
    const {key,iv,data}=record;
    const bytes=await crypto.subtle.decrypt({name:'AES-GCM',iv},key,data);
    const session=JSON.parse(new TextDecoder().decode(bytes));
    if(session.clientId!==clientId||session.relay!==CALENDAR_RELAY||
       (!session.ticket&&session.expiresAt<=Date.now()+30000)){
      await clear();
      return null;
    }
    return session;
  }
  async function relay(body){
    if(!CALENDAR_RELAY.startsWith('https://'))throw new Error('Calendar renewal is unavailable.');
    const response=await fetch(CALENDAR_RELAY,{
      method:'POST',redirect:'error',credentials:'omit',cache:'no-store',
      headers:{'Content-Type':'application/json','X-Fishyy':'calendar'},
      body:JSON.stringify(body),signal:AbortSignal.timeout(15000)
    });
    if(!response.ok)throw Object.assign(new Error(response.status===401?
      'Google access expired. Reconnect in Data.':'Calendar renewal unavailable. Try again later.'),{status:response.status});
    return response.json();
  }
  return {save,read,clear,relay};
}
const CalendarSession=credentialStore('fishyy-calendar-session'+(globalThis.FishyyAccount?.prefix||''));
