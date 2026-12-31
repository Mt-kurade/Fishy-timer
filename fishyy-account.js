// Optional public web client ID for all devices. Never put a client secret here.
const FISHYY_CLIENT_ID = '956422872225-kmvpdura6uhvle31rcscijfunh0bmao0.apps.googleusercontent.com';

globalThis.FishyyAccount=(()=>{
  const activeKey='fishyy.active.v1';
  const profileKey=id=>'fishyy.profile.'+id;
  const ownerKey=sub=>'fishyy.owner.'+sub;
  const stores=['tasks','imports','dailyScores','exams','settings'];
  const keys=['study_s','fishy_cal','study_goal_min','study_autosave','fishyy_study_pond_v2'];
  const filename='fishyy-profile-v1.json';
  const scope='https://www.googleapis.com/auth/drive.appdata';
  const drive='https://www.googleapis.com/drive/v3/files';
  const upload='https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart&fields=id';
  let active;
  try{active=JSON.parse(localStorage.getItem(profileKey(sessionStorage.getItem(activeKey))));}catch{}
  const prefix=active?'fishyy.'+active.id+'.':'';
  const database=id=>'fishy_study_plan.account.'+id;
  const credentials=id=>credentialStore('fishyy.login.'+id);
  let app,auth,busy=false,status='',blocked=false;

  function validate(data){
    if(data?.format!=='fishy-study-plan-backup'||data.version!==1||!data.legacy||
       !stores.every(s=>Array.isArray(data.studyPlan?.[s])))throw Error('Incomplete Fishyy data. The current profile has not been replaced.');
    for(const key of keys){
      const value=data.legacy[key];
      if(value==null)continue;
      if(typeof value!=='string')throw Error('Invalid timer data.');
      if(key!=='study_goal_min')JSON.parse(value);
    }
    return data;
  }

  // Read all plan stores from one transaction. Calendar authorizations and
  // pending remote operations are device-specific and never migrate.
  async function snapshot(){
    app.autosave();
    const tx=app.db.transaction(stores,'readonly');
    const studyPlan={};
    await Promise.all(stores.map(s=>new Promise((resolve,reject)=>{
      const request=tx.objectStore(s).getAll();
      request.onsuccess=()=>{studyPlan[s]=request.result;resolve();};
      request.onerror=()=>reject(request.error);
    })));
    if(app.running()||studyPlan.tasks.some(t=>t.timer?.state==='running')){
      throw Error('Pause the running timer before switching devices or saving to your account.');
    }
    studyPlan.settings=studyPlan.settings.filter(x=>!x.key.startsWith('google_'));
    const legacy=Object.fromEntries(keys.map(k=>[k,localStorage.getItem(prefix+k)]));
    if(legacy.study_autosave){
      const timer=JSON.parse(legacy.study_autosave);
      // A paused timer's periodic autosaves should not create new Drive files.
      if(!timer.wasRunning)delete timer.savedAtWall;
      legacy.study_autosave=JSON.stringify(timer);
    }
    return validate({format:'fishy-study-plan-backup',version:1,studyPlan,legacy});
  }
  async function digest(data){
    const bytes=new TextEncoder().encode(JSON.stringify(data));
    return Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes))).join('.');
  }

  // Stage downloads in an unused namespace. Never clear the guest stores or
  // replace a previous account database, even on failure halfway through.
  async function stage(data,id){
    validate(data);
    const db=await app.openDB(database(id));
    try{
      await new Promise((resolve,reject)=>{
        const tx=db.transaction(stores,'readwrite');
        tx.oncomplete=resolve;
        tx.onabort=()=>reject(tx.error||Error('Could not save this profile.'));
        try{
          for(const store of stores){
            for(const row of data.studyPlan[store]){
              if(store==='settings'&&row.key.startsWith('google_'))continue;
              tx.objectStore(store).add(row);
            }
          }
          tx.objectStore('settings').add({key:'google_client_id',value:auth.clientId});
        }catch(error){tx.abort();reject(error);}
      });
    }finally{db.close();}
    const target='fishyy.'+id+'.';
    try{
      for(const key of keys)if(data.legacy[key]!=null)localStorage.setItem(target+key,data.legacy[key]);
    }catch(error){
      for(const key of keys)localStorage.removeItem(target+key);
      throw Error('Browser storage is full. Your original profile is unchanged.');
    }
  }

  async function request(url,options={}){
    if(!auth||Date.now()>=auth.expiresAt-30000)throw Error('Sign in again to resume account saves. Changes are stored on this device.');
    const response=await fetch(url,{...options,headers:{Authorization:'Bearer '+auth.token,...options.headers},
      cache:'no-store',redirect:'error',signal:AbortSignal.timeout(30000)});
    if(!response.ok){
      if(response.status===401)auth=null;
      throw Error(response.status===403?'Check Google Drive API access and available storage.':response.status===401?
        'Sign in again to resume account saves.':'Account unavailable. Your local data is unchanged. Try again later.');
    }
    return response.json();
  }
  async function versions(){
    const params=new URLSearchParams({spaces:'appDataFolder',q:"trashed = false and name = '"+filename+"'",
      orderBy:'createdTime desc',fields:'files(id,createdTime),nextPageToken,incompleteSearch',pageSize:'30'});
    const result=await request(drive+'?'+params);
    if(result.incompleteSearch||!Array.isArray(result.files)||(!result.files.length&&result.nextPageToken)){
      throw Error('Google Drive returned an incomplete list. Try again.');
    }
    return result.files;
  }
  async function readVersion(id){
    const data=await request(drive+'/'+encodeURIComponent(id)+'?alt=media');
    return validate(data);
  }
  async function createVersion(data){
    const boundary='fishyy-'+crypto.randomUUID();
    const metadata={name:filename,parents:['appDataFolder'],mimeType:'application/json'};
    const body=[metadata,validate(data)].map(item=>'--'+boundary+'\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n'+JSON.stringify(item)+'\r\n').join('')+'--'+boundary+'--\r\n';
    if(new Blob([body]).size>5000000)throw Error('This profile exceeds the 5 MB account limit. Export a local backup to keep your changes.');
    const result=await request(upload,{method:'POST',headers:{'Content-Type':'multipart/related; boundary='+boundary},body});
    if(!result.id)throw Error('Google Drive did not confirm the save.');
    return result.id;
  }

  function note(message){
    status=message;
    const el=document.getElementById('account-status');
    if(el)el.textContent=message;
  }
  async function operate(action){
    if(busy)return;
    busy=true;
    try{await action();}
    catch(error){note(error.message||'Account action failed. Your device data is still here.');}
    finally{busy=false;}
  }
  function persist(profile){
    localStorage.setItem(profileKey(profile.id),JSON.stringify(profile));
    localStorage.setItem(ownerKey(profile.sub),profile.id);
  }
  async function activate(profile){
    await credentials(profile.id).save(profile.clientId,auth);
    profile.openedAt=Date.now();
    persist(profile);
    sessionStorage.setItem(activeKey,profile.id);
    location.reload();
  }
  async function loadCopy(identity,file,data){
    const id=crypto.randomUUID();
    await stage(data,id);
    await activate({...identity,id,base:file,hash:await digest(data)});
  }

  async function signedIn(response,clientId,copyDevice){
    if(!response.access_token||!Number(response.expires_in))throw Error('Google sign-in was cancelled.');
    const previous=auth;
    auth={token:response.access_token,expiresAt:Date.now()+Number(response.expires_in)*1000,clientId};
    try{
      const user=await request('https://openidconnect.googleapis.com/v1/userinfo');
      if(!user.sub||!user.email||user.email_verified!==true)throw Error('Google could not verify this account.');
      const identity={sub:user.sub,email:user.email,clientId};
      if(active&&active.sub!==user.sub)throw Error('Sign out before switching to another Google account.');
      const latest=(await versions())[0];
      if(active){
        await credentials(active.id).save(clientId,auth);
        if(latest?.id!==active.base){
          blocked=true;
          note('Another device saved changes. Choose Account versions to open them or save a separate version.');
        }else note('Signed in. Account saves resumed.');
        return;
      }
      const last=localStorage.getItem(ownerKey(user.sub));
      const cached=last&&JSON.parse(localStorage.getItem(profileKey(last)));
      if(!copyDevice&&cached&&cached.sub===user.sub&&cached.clientId===clientId){
        if(latest?.id===cached.base)return await activate(cached);
        if(!latest||!confirm('There is a different version in Drive for '+user.email+'. Open the latest cloud version? Cancel opens the cached device copy.')){
          return await activate(cached);
        }
      }
      if(latest&&!copyDevice){
        const data=await readVersion(latest.id);
        await loadCopy(identity,latest.id,data);
      }else{
        const data=await snapshot();
        const count=data.studyPlan.tasks.length;
        const prompt=latest?'Save this device as the newest version for '+user.email+'? Earlier versions will remain separate. This does not merge histories.':'Set up '+user.email+' in private Google Drive storage?';
        if(!confirm(prompt+' Copy '+count+' tasks, timer history, plans and pond. The original stays on this device. Cancel to stay local.')){
          auth=previous;
          note('No data was uploaded. You are using this device only.');
          return;
        }
        const id=crypto.randomUUID();
        await stage(data,id);
        if((await versions())[0]?.id!==latest?.id)throw Error('Another device just saved. Sign in again to review it.');
        const file=await createVersion(data);
        await activate({...identity,id,base:file,hash:await digest(data)});
      }
    }catch(error){auth=previous;throw error;}
  }
  function login(copyDevice=false){
    if(busy)return;
    const clientId=active?.clientId||FISHYY_CLIENT_ID||document.getElementById('google-client-id')?.value.trim();
    if(!clientId)return note('Enter the site’s Google web client ID in the Calendar section below, then sign in here.');
    if(!window.google?.accounts?.oauth2)return note('Google sign-in is unavailable. Check your connection and content blockers.');
    if(app.running())return note('Pause your timer before switching profiles.');
    note('Waiting for Google sign-in…');
    try{
      google.accounts.oauth2.initTokenClient({
        client_id:clientId,scope:'openid email '+scope,include_granted_scopes:false,
        login_hint:active?.email,
        callback:response=>operate(()=>signedIn(response,clientId,copyDevice)),
        error_callback:()=>note('Sign-in was cancelled or blocked. Your device data is unchanged.')
      }).requestAccessToken({prompt:active?'':'select_account'});
    }catch(error){note(error.message);}
  }
  async function save(manual){
    if(!active||(!manual&&blocked))return;
    const data=await snapshot();
    const hash=await digest(data);
    if(hash===active.hash&&!manual)return;
    if(JSON.parse(localStorage.getItem(profileKey(active.id)))?.base!==active.base||
       localStorage.getItem(ownerKey(active.sub))!==active.id){
      blocked=true;
      throw Error('A different tab switched profiles or saved changes. Reopen the account before saving.');
    }
    const latest=(await versions())[0];
    if(latest?.id!==active.base){
      blocked=true;
      if(!manual||!confirm('Drive has a different version. Save this device as a new latest version? Both versions will be kept.')){
        note('Cloud changes detected. Open Account versions to compare dates before saving.');
        return;
      }
    }else if(hash===active.hash){note('Account is up to date.');return;}
    const base=await createVersion(data);
    Object.assign(active,{base,hash});
    persist(active);
    blocked=false;
    note('Saved to your account at '+new Date().toLocaleTimeString()+'.');
  }
  async function history(){
    const files=await versions();
    const list=document.getElementById('account-versions');
    list.replaceChildren();
    for(const file of files){
      const button=document.createElement('button');
      button.className='pbtn';
      button.textContent=new Date(file.createdTime).toLocaleString()+(file.id===active.base?' · current':'');
      button.onclick=()=>operate(async()=>{
        if(app.running())throw Error('Pause the timer before switching versions.');
        if(!confirm('Open this saved version in a separate profile? Unsaved changes will stay in the previous device copy.'))return;
        const data=await readVersion(file.id);
        await loadCopy({sub:active.sub,email:active.email,clientId:active.clientId},file.id,data);
      });
      list.append(button);
    }
    for(let i=0;i<localStorage.length;i++){
      const key=localStorage.key(i);
      if(!key?.startsWith('fishyy.profile.'))continue;
      const cached=JSON.parse(localStorage.getItem(key));
      if(cached.sub!==active.sub||cached.clientId!==active.clientId||cached.id===active.id)continue;
      const button=document.createElement('button');
      button.className='pbtn';
      button.textContent='Device copy · '+new Date(cached.openedAt).toLocaleString();
      button.onclick=()=>operate(async()=>{
        if(app.running())throw Error('Pause the timer before switching versions.');
        if(confirm('Open the earlier device copy? The current copy will remain available here.'))await activate(cached);
      });
      list.append(button);
    }
    note('Choose a saved version to open. Showing the latest 30 Drive saves and previous copies on this device.');
  }
  async function logout(){
    if(app.running())throw Error('Pause your timer before signing out.');
    try{await save(false);}
    catch(error){if(!confirm(error.message+' Sign out and keep the unsynced copy on this device?'))return;}
    await credentials(active.id).clear();
    auth=null;
    sessionStorage.removeItem(activeKey);
    location.reload();
  }

  function render(){
    const panel=document.getElementById('fishyy-account');
    if(!panel)return;
    panel.innerHTML=`<h2>Fishyy account</h2><p class="plan-sub" id="account-name"></p>
      <p class="privacy-note">${active?
        'Changes save to private Google Drive storage every minute while Fishyy is open and timers are paused. Save before changing devices. Sign out to return to your original local data.':
        'Sign in with Google to open your study data on another device. Start on the device with your history. Your original profile stays separate. Copies stay on this browser after sign-out, so use a trusted device. Calendar access is optional.'}</p>
      <div class="plan-actions">
      <button class="pbtn primary" id="account-login">${active?'Renew sign-in':'Sign in with Google'}</button>
      ${active?'<button class="pbtn" id="account-save">Save to account</button><button class="pbtn" id="account-history">Account versions</button><button class="pbtn" id="account-logout">Sign out</button>':'<button class="pbtn" id="account-copy">Copy this device to an existing account</button>'}
      </div><p class="plan-sub" role="status" id="account-status"></p><div class="plan-actions" id="account-versions"></div>`;
    document.getElementById('account-name').textContent=active?.email||'This device only';
    document.getElementById('account-login').onclick=()=>login();
    if(!active)document.getElementById('account-copy').onclick=()=>login(true);
    if(active){
      document.getElementById('account-save').onclick=()=>operate(()=>save(true));
      document.getElementById('account-history').onclick=()=>operate(history);
      document.getElementById('account-logout').onclick=()=>operate(logout);
    }
    note(status);
  }
  async function init(api){
    app=api;
    if(!active)return;
    try{auth=await credentials(active.id).read(active.clientId);}
    catch{auth=null;}
    if(!auth)note('Renew sign-in to save changes from this device.');
    setInterval(()=>{
      if(!document.hidden&&!app.running()&&!busy&&auth)void operate(()=>save(false));
    },60000);
  }
  return {prefix,dbName:active?database(active.id):'fishy_study_plan',init,render};
})();
