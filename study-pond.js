const POND_GOAL_SECONDS = 3 * 3600;
const POND_PELLET_SECONDS = 30 * 60;
const POND_STORAGE_KEY = (globalThis.FishyyAccount?.prefix||'')+'fishyy_study_pond_v2';
const POND_STARTERS = ['Koi','Rainbow trout'];
const POND_PRICE_HOURS = {
  'Bluegill':2,
  'Zebra danio':2,
  'Bronze corydoras':2,
  'Fantail goldfish':3,
  'Kuhli loach':3,
  'Discus':3,
  'Freshwater angelfish':3,
  'Hillstream loach':3,
  'Bristlenose pleco':3,
  'Cherry shrimp':5,
  'Barnacles':1,
  'Clam':2,
  'Hermit crab':3,
  'Nudibranch':3,
  'Cuttlefish':4,
  'Lobster':5,
  'Octopus':6,
  'Neon tetra':2,
  'Pea puffer':3,
  'Betta':4,
  'Seahorse':5,
  'Longnose gar':5
};

function pondLocalDay(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  return `${year}-${month}-${String(date.getDate()).padStart(2, '0')}`;
}

function pondNextDay(day) {
  const [year, month, date] = day.split('-').map(Number);
  return pondLocalDay(new Date(year, month - 1, date + 1));
}

function pondEarnedFood(activity) {
  return activity.completed + Math.floor(activity.seconds/POND_PELLET_SECONDS);
}

function newStudyPond(day) {
  return {day,fish:[...POND_STARTERS],spent:0,fed:0,loss:[],abandoned:false};
}

function pondFailure(activity, pond) {
  if (pond?.excusedDay && pond.excusedDay === pond.day) return '';
  return activity.seconds < POND_GOAL_SECONDS ? 'under 3 hours studied' : '';
}

function excusePondToday(pond, activity) {
  if (!pondFailure(activity,pond)) return pond;
  const fish = pond.abandoned && pond.loss.length ? pond.loss : pond.fish;
  return {...pond, fish, excusedDay:pond.day, abandoned:false, loss:[], failedDay:undefined, failure:undefined};
}

function recoverStudyPond(pond, activity) {
  if (!pond.abandoned || pondFailure(activity)) return pond;
  return {...pond, abandoned:false};
}

function pondSpendableSeconds(pond, activity) {
  return Math.max(0,activity.seconds-pond.spent);
}

function buyPondFish(pond, activity, species) {
  if (pond.abandoned || !Object.hasOwn(POND_PRICE_HOURS,species) || pond.fish.includes(species)) return pond;
  const price = POND_PRICE_HOURS[species]*3600;
  if (pondSpendableSeconds(pond,activity) < price) return pond;
  return {...pond,fish:[...pond.fish,species],spent:pond.spent+price};
}

function rollStudyPond(saved, today, readActivity) {
  let pond = saved || newStudyPond(today);
  // Older saves can be abandoned solely because a task was unfinished.
  if (pond.abandoned && /^\d+ unfinished tasks?$/.test(pond.failure)) {
    pond = {...pond, fish:pond.loss.length ? pond.loss : pond.fish, loss:[], abandoned:false,
      failure:undefined, failedDay:undefined};
  }
  let loss = [];
  while (pond.day < today) {
    const activity = readActivity(pond.day);
    const failure = pondFailure(activity,pond);
    loss = failure ? (loss.length ? loss : pond.abandoned ? [] : pond.fish) : [];
    const next = newStudyPond(pondNextDay(pond.day));
    pond = failure ? {...next,loss,abandoned:true,failure,failedDay:pond.day} : {...next,fish:pond.fish};
  }
  return pond;
}

function pondTaskUnfinished(task, day) {
  if (task.date !== day) return false;
  if (task.status !== 'completed') return true;
  const finished = new Date(task.actual_finish || task.timer?.finished_at || '');
  // Older completed records may not have a completion timestamp.
  return Number.isFinite(finished.getTime()) && pondLocalDay(finished) > day;
}

function pondTaskMissed(task, day, now = new Date()) {
  if (!pondTaskUnfinished(task,day)) return false;
  if (['skipped','partially-completed'].includes(task.status)) return true;
  if (!task.planned_end) return false;
  const [year,month,date] = day.split('-').map(Number);
  const [hour,minute] = task.planned_end.split(':').map(Number);
  const overnight = task.planned_start && task.planned_end <= task.planned_start;
  return now > new Date(year,month-1,date+(overnight?1:0),hour,minute,59,999);
}

function pondReminder(pond, activity, now, sent) {
  const day = pondLocalDay(now);
  if (pond.abandoned && pond.failedDay && !sent.has(`failure:${pond.failedDay}`)) {
    return {keys:[`failure:${pond.failedDay}`],title:'Pond abandoned',body:'Yesterday ended below 3 hours of study. Study for 3 hours today to reopen the pond.'};
  }
  const missed = (activity.overdue || []).map(id=>`missed:${day}:${id}`).filter(key=>!sent.has(key));
  if (missed.length) {
    return {keys:missed,title:'Task deadline missed',body:`${missed.length} missed task${missed.length===1?'':'s'}. Check Today to review your schedule.`};
  }
  const stage = [23,21,18].find(hour=>now.getHours()>=hour);
  const failure = pondFailure(activity,pond);
  if (!stage || !failure) return null;
  const keys = [18,21,23].filter(hour=>hour<=stage).map(hour=>`warning:${day}:${hour}`);
  if (sent.has(keys.at(-1))) return null;
  return {keys,title:stage===23?'Final pond reminder':'Pond study reminder',body:'Reach 3 hours of study by midnight to keep your pond.'};
}

function pondTaskOutcome(task, day) {
  if (task.status !== 'completed') return {completed:0,onTime:0};
  const finished = new Date(task.actual_finish || task.timer?.finished_at || '');
  if (!Number.isFinite(finished.getTime()) || pondLocalDay(finished) !== day) return {completed:0,onTime:0};
  const end = task.planned_end;
  let onTime = day <= task.date;
  if (end) {
    const [year, month, date] = task.date.split('-').map(Number);
    const [hour, minute] = end.split(':').map(Number);
    const overnight = task.planned_start && end <= task.planned_start;
    const deadline = new Date(year, month - 1, date + (overnight ? 1 : 0), hour, minute, 59, 999);
    onTime = finished <= deadline;
  }
  return {completed:1,onTime:Number(onTime)};
}

function pondFishAtPoint(school, x, y) {
  let closest;
  let distance = Infinity;
  for (const fish of school.children) {
    const box = fish.getBoundingClientRect();
    if (box.width <= 0 || box.height <= 0 || x < box.left || x > box.right || y < box.top || y > box.bottom) continue;
    const offset = Math.hypot(x-(box.left+box.width/2),y-(box.top+box.height/2));
    if (offset >= distance) continue;
    closest = fish;
    distance = offset;
  }
  return closest;
}

const StudyPond = (() => {
  let saved;
  let panel;
  let dock;
  let shop;
  const shopEntries = [];
  let scene;
  let schoolSignature;
  let moodTimer;
  let notesTimer;
  let openDay;
  let readActivity;
  let sceneryFrame;
  let seenOverdue = new Set();
  let sendingAlert = false;
  let nextAlertAttempt = 0;
  let alertRegistration;
  const sentAlerts = new Set();
  const nextColor = createFishColorCycle();
  const pokeTimers = new WeakMap();

  function load() {
    try {
      const value = JSON.parse(localStorage.getItem(POND_STORAGE_KEY));
      if (value && /^\d{4}-\d{2}-\d{2}$/.test(value.day) && Array.isArray(value.fish) &&
          Array.isArray(value.loss) && Number.isInteger(value.spent) && Number.isInteger(value.fed)) return value;
    } catch {}
    return saved;
  }

  function save(value) {
    saved = value;
    try { localStorage.setItem(POND_STORAGE_KEY, JSON.stringify(value)); return true; } catch { return false; }
  }

  function say(text) {
    const note = panel.querySelector('[data-pond-note]');
    note.textContent = text;
    clearTimeout(notesTimer);
    notesTimer = setTimeout(() => { note.textContent = ''; }, 6000);
  }

  function makeFish(species,index,lost = false) {
    const fish = document.createElement('span');
    fish.className = lost ? 'pond-fish pond-lost' : 'pond-fish';
    fish.dataset.species = species;
    const color = nextColor();
    fish.style.setProperty('--fish-depth', `${16 + (index * 23) % 64}%`);
    fish.style.setProperty('--swim-time', `${13 + (index * 7) % 14}s`);
    fish.style.setProperty('--swim-delay', `${-((index * 17) % 23)}s`);
    fish.style.setProperty('--float-left', `${8 + (index * 19) % 81}%`);
    fish.style.setProperty('--float-delay', `${index * 90}ms`);
    appendPixelFish(fish,index,color,lost,species);
    if (!lost && typeof givePondFishLife === 'function') {
      const sprite = fishSpriteShapes.find(sprite=>sprite.name===species);
      if (sprite) givePondFishLife(fish,sprite,index);
    }
    return fish;
  }

  function showDailyLoss(today, pond) {
    if (openDay === today) return;
    openDay = today;
    seenOverdue = new Set();
    let seen = false;
    try {
      seen = localStorage.getItem('fishyy_pond_dive_day') === today;
      localStorage.setItem('fishyy_pond_dive_day', today);
    } catch {}
    if (!pond.loss.length || seen) return;
    say(`Collection lost at midnight. ${pond.failure || 'Daily goal missed'}.`);
    const water = scene.querySelector('.pond-water');
    const floating = pond.loss.map((species,i) => makeFish(species,i,true));
    water.append(...floating);
    setTimeout(() => floating.forEach(fish => fish.remove()), 7500);
  }

  async function notify(pond, activity, now) {
    const button = panel.querySelector('[data-pond-alerts]');
    if (!button) return;
    const supported = typeof Notification !== 'undefined';
    const permission = supported ? Notification.permission : 'unsupported';
    button.textContent = {granted:'Alerts on',default:'Enable alerts',denied:'Alerts blocked',unsupported:'Alerts unavailable'}[permission];
    button.disabled = permission !== 'default';
    if (permission !== 'granted' || sendingAlert || Date.now()<nextAlertAttempt) return;
    const storageKey = 'fishyy_pond_alerts_v1';
    try {
      for (const key of JSON.parse(localStorage.getItem(storageKey)||'[]')) sentAlerts.add(key);
    } catch {}
    const reminder = pondReminder(pond,activity,now,sentAlerts);
    if (!reminder) return;
    sendingAlert = true;
    try {
      if (navigator.serviceWorker && !alertRegistration) {
        alertRegistration = await navigator.serviceWorker.register('pond-notifications-sw.js').catch(()=>null);
      }
      const options = {body:reminder.body,tag:`fishy-${reminder.keys.at(-1)}`};
      if (alertRegistration?.active) await alertRegistration.showNotification(reminder.title,options);
      else {
        const alert = new Notification(reminder.title,options);
        alert.onclick = () => { window.focus(); location.hash='today'; alert.close(); };
      }
      reminder.keys.forEach(key=>sentAlerts.add(key));
      // Only recent days are needed for deduplication.
      const cutoff = pondLocalDay(new Date(now.getFullYear(),now.getMonth(),now.getDate()-7));
      for (const key of sentAlerts) if (key.split(':')[1]<cutoff && key!==`failure:${pond.failedDay}`) sentAlerts.delete(key);
      try { localStorage.setItem(storageKey,JSON.stringify([...sentAlerts])); } catch {}
    } catch {
      nextAlertAttempt = Date.now()+30000;
    } finally { sendingAlert = false; }
  }

  function refresh() {
    if (!panel || !readActivity) return;
    const now = new Date();
    const today = pondLocalDay(now);
    const previous = load();
    const activity = readActivity(today);
    const rolled = rollStudyPond(previous, today, readActivity);
    const pond = recoverStudyPond(rolled,activity);
    if (pond !== previous) {
      save(pond);
      scene.dataset.mood = 'calm';
    }
    showDailyLoss(today, pond);
    if ((previous?.abandoned || rolled.abandoned) && !pond.abandoned) say('Pond access restored.');
    const locked = pond.abandoned;
    const failure = pondFailure(activity,pond);
    const condition = locked ? 'abandoned' : failure && now.getHours()>=18 ? 'warning' : 'healthy';
    scene.dataset.condition = condition;
    document.body.dataset.pondCondition = condition;
    const liveFish = pond.abandoned ? [] : pond.fish;
    const available = Math.max(0,pondEarnedFood(activity)-pond.fed);
    const minutes = Math.floor(activity.seconds / 60);
    panel.querySelector('[data-pond-time]').textContent = `${Math.floor(minutes / 60)}h ${minutes % 60}m studied today`;
    panel.querySelector('[data-pond-school]').textContent = `${liveFish.length} creatures · ${available} food`;
    panel.querySelector('[data-pond-feed]').disabled = locked || !available || !liveFish.length;
    const pass = panel.querySelector('[data-pond-pass]');
    pass.hidden = !failure;
    panel.querySelector('[data-pond-goal]').textContent = pond.excusedDay === today ?
      'Excuse pass active. Your pond is safe until midnight.' : pond.abandoned ?
      'Pond abandoned. Study for 3 hours today to reopen it.' : failure ?
      'Study for 3 hours total by midnight to keep your pond.' :
      'Daily study goal met. Your pond is safe for today.';
    const signature=liveFish.join('|');
    if (schoolSignature!==signature) {
      const school = scene.querySelector('.pond-school');
      const existing = new Map([...school.children].map(fish=>[fish.dataset.species,fish]));
      for (const [species,fish] of existing) if (!liveFish.includes(species)) fish.remove();
      liveFish.forEach((species,index)=>{
        if (!existing.has(species)) school.append(makeFish(species,index));
      });
      schoolSignature=signature;
    }
    const balance = pondSpendableSeconds(pond,activity);
    shop.querySelector('[data-pond-balance]').textContent = locked?'Locked':`${Math.floor(balance/3600)}h ${Math.floor(balance/60)%60}m to spend`;
    for (const {button,species,hours} of shopEntries) {
      const owned = liveFish.includes(species);
      button.textContent = owned ? 'Owned' : locked ? (hours?`${hours}h · Locked`:'Locked') : hours ? `Buy · ${hours}h` : 'Starter fish';
      button.setAttribute('aria-label',owned ? `${species}, owned` : `Buy ${species} for ${hours} study hours`);
      button.disabled = locked || owned || !hours || balance < hours*3600;
    }
    const newlyOverdue = activity.overdue.some(id => !seenOverdue.has(id));
    activity.overdue.forEach(id => seenOverdue.add(id));
    if (newlyOverdue && liveFish.length) {
      react('sad', 'A task deadline passed. Check Today when you’re ready.');
    }
    notify(pond,activity,now);
  }

  function react(mood, message) {
    if (!panel) return;
    scene.dataset.mood = mood;
    if (message) say(message);
    clearTimeout(moodTimer);
    moodTimer = setTimeout(() => { scene.dataset.mood = 'calm'; }, 6000);
  }

  function pokeFish(event) {
    if (event.defaultPrevented || event.button !== 0 || document.documentElement.classList.contains('pond-descending')) return;
    if (event.target.closest?.('button,a,input,select,textarea,summary,label,#pond-dock,.app-nav,.side,.timer-content,.plan-view,.panel,.stat-card,.ovl,.plan-modal')) return;
    const school = scene.querySelector('.pond-school');
    const fish = pondFishAtPoint(school,event.clientX,event.clientY);
    if (!fish) return;

    const sleeping = !fish.classList.contains('pond-woken') && Number(getComputedStyle(fish,'::after').opacity) > .05;
    clearTimeout(pokeTimers.get(fish));
    fish.classList.remove('pond-poked');
    void fish.offsetWidth;
    fish.classList.add('pond-poked');
    pokeTimers.set(fish,setTimeout(() => fish.classList.remove('pond-poked'),650));
    if (sleeping) {
      fish.classList.add('pond-woken');
      setTimeout(() => fish.classList.remove('pond-woken'),3000);
    }
  }

  function useExcusePass() {
    const day = pondLocalDay();
    if (!confirm('Use an excuse pass for today? Your pond will stay open until midnight. Study time, food and shop credit won’t change.')) return;
    refresh();
    const pond = load();
    if (pond.day !== day || day !== pondLocalDay()) return;
    const next = excusePondToday(pond,readActivity(day));
    if (next === pond) return;
    const stored = save(next);
    refresh();
    if (!stored) say('Could not save the pass. Check browser storage.');
    else react('happy','Excuse pass applied for today.');
  }

  function feed() {
    refresh();
    const pond = load();
    const activity = readActivity(pond.day);
    if (pond.abandoned || !pond.fish.length || pond.fed >= pondEarnedFood(activity)) return;
    save({...pond, fed:pond.fed + 1});
    playPondFeeding(scene);
    refresh();
    react('happy', 'Snack time!');
  }

  function buy(species) {
    refresh();
    const pond = load();
    const next = buyPondFish(pond,readActivity(pond.day),species);
    if (next === pond) return;
    save(next);
    refresh();
    react('happy', `${species} joined the pond!`);
  }

  function renderShopCatalogue() {
    const catalogue = shop.querySelector('[data-pond-catalogue]');
    for (const species of [...POND_STARTERS,...Object.keys(POND_PRICE_HOURS)]) {
      const spriteIndex = fishSpriteShapes.findIndex(sprite=>sprite.name===species);
      const sprite = createPixelFish(document,spriteIndex,fishSpriteShapes[spriteIndex].base);
      sprite.setAttribute('aria-hidden','true');
      const name = document.createElement('span');
      name.textContent = species;
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'pond-feed';
      button.addEventListener('click',()=>buy(species));
      const tile = document.createElement('li');
      tile.append(sprite,name,button);
      catalogue.append(tile);
      shopEntries.push({button,species,hours:POND_PRICE_HOURS[species]||0});
    }
  }

  function resizeScenery() {
    const width = Math.min(1600,Math.max(528,Math.round(scene.clientWidth*.86)));
    const height = Math.min(1000,Math.max(204,Math.round(scene.clientHeight*.86)));
    const canvas = scene.querySelector('.pond-under-art');
    if (canvas.width===width&&canvas.height===height) return;
    canvas.width = width;
    canvas.height = height;
    drawPondScenery(scene);
  }

  function mount(controlsVisible, activity) {
    readActivity = activity;
    if (!panel) {
      panel = document.getElementById('study-pond');
      dock = document.getElementById('pond-dock');
      shop = document.getElementById('pond-shop');
      scene = document.getElementById('pond-background');
      const water = scene.querySelector('.pond-water');
      water.classList.add('pond-habitat');
      if (typeof watchPondLife === 'function') watchPondLife(water);
      resizeScenery();
      window.addEventListener('resize', () => {
        cancelAnimationFrame(sceneryFrame);
        sceneryFrame = requestAnimationFrame(resizeScenery);
      });
      panel.querySelector('[data-pond-feed]').addEventListener('click', feed);
      panel.querySelector('[data-pond-pass]').addEventListener('click', useExcusePass);
      panel.querySelector('[data-pond-alerts]')?.addEventListener('click', async () => {
        try { await Notification.requestPermission(); } catch {}
        refresh();
      });
      renderShopCatalogue();
      document.addEventListener('click',pokeFish);
      window.addEventListener('storage', event => {
        if (event.key === POND_STORAGE_KEY) refresh();
      });
      document.addEventListener('visibilitychange', () => { if (!document.hidden) refresh(); });
      window.addEventListener('focus',refresh);
      setInterval(refresh, 5000);
    }
    dock.hidden = !controlsVisible;
    document.body.classList.toggle('pond-controls-visible', controlsVisible);
    refresh();
  }

  return {mount, refresh, react};
})();
