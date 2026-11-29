const POND_GOAL_SECONDS = 3 * 3600;
const POND_PELLET_SECONDS = 30 * 60;
const POND_STORAGE_KEY = 'fishyy_study_pond_v2';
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
  return {day,fish:[...POND_STARTERS],spent:0,fed:0,loss:[]};
}

function pondSpendableSeconds(pond, activity) {
  return Math.max(0,activity.seconds-pond.spent);
}

function buyPondFish(pond, activity, species) {
  if (!Object.hasOwn(POND_PRICE_HOURS,species) || pond.fish.includes(species)) return pond;
  const price = POND_PRICE_HOURS[species]*3600;
  if (pondSpendableSeconds(pond,activity) < price) return pond;
  return {...pond,fish:[...pond.fish,species],spent:pond.spent+price};
}

function rollStudyPond(saved, today, readActivity) {
  let pond = saved || newStudyPond(today);
  let loss = [];
  while (pond.day < today) {
    const activity = readActivity(pond.day);
    const survived = activity.seconds >= POND_GOAL_SECONDS;
    loss = survived ? [] : loss.length ? loss : pond.fish;
    const next = newStudyPond(pondNextDay(pond.day));
    pond = survived ? {...next,fish:pond.fish} : {...next,loss};
  }
  return pond;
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
    try { localStorage.setItem(POND_STORAGE_KEY, JSON.stringify(value)); } catch {}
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
    const color = nextColor();
    fish.style.setProperty('--fish-depth', `${16 + (index * 23) % 64}%`);
    fish.style.setProperty('--swim-time', `${13 + (index * 7) % 14}s`);
    fish.style.setProperty('--swim-delay', `${-((index * 17) % 23)}s`);
    fish.style.setProperty('--float-left', `${8 + (index * 19) % 81}%`);
    fish.style.setProperty('--float-delay', `${index * 90}ms`);
    appendPixelFish(fish,index,color,lost,species);
    return fish;
  }

  function showDailyLoss(today, loss) {
    if (openDay === today) return;
    openDay = today;
    seenOverdue = new Set();
    let seen = false;
    try {
      seen = localStorage.getItem('fishyy_pond_dive_day') === today;
      localStorage.setItem('fishyy_pond_dive_day', today);
    } catch {}
    if (!loss.length || seen) return;
    say('A day ended below 3 hours. The old school floated up, and two starter fish joined.');
    const water = scene.querySelector('.pond-water');
    const floating = loss.map((species,i) => makeFish(species,i,true));
    water.append(...floating);
    setTimeout(() => floating.forEach(fish => fish.remove()), 7500);
  }

  function refresh() {
    if (!panel || !readActivity) return;
    const today = pondLocalDay();
    const previous = load();
    const pond = rollStudyPond(previous, today, readActivity);
    if (pond !== previous) {
      save(pond);
      scene.dataset.mood = 'calm';
    }
    showDailyLoss(today, pond.loss);
    const activity = readActivity(today);
    const available = Math.max(0,pondEarnedFood(activity)-pond.fed);
    const minutes = Math.floor(activity.seconds / 60);
    panel.querySelector('[data-pond-time]').textContent = `${Math.floor(minutes / 60)}h ${minutes % 60}m studied today`;
    panel.querySelector('[data-pond-school]').textContent = `${pond.fish.length} fish · ${available} food`;
    panel.querySelector('[data-pond-feed]').disabled = !available || !pond.fish.length;
    panel.querySelector('[data-pond-goal]').textContent =
      activity.seconds >= POND_GOAL_SECONDS ? 'You’ve studied enough to keep your fish overnight.' :
      'Your fish need 3 hours of study in total by midnight.';
    const signature=pond.fish.join('|');
    if (schoolSignature!==signature) {
      scene.querySelector('.pond-school').replaceChildren(...pond.fish.map((species,i)=>makeFish(species,i)));
      schoolSignature=signature;
    }
    const balance = pondSpendableSeconds(pond,activity);
    shop.querySelector('[data-pond-balance]').textContent = `${Math.floor(balance/3600)}h ${Math.floor(balance/60)%60}m to spend`;
    for (const {button,species,hours} of shopEntries) {
      const owned = pond.fish.includes(species);
      button.textContent = owned ? 'Owned' : hours ? `Buy · ${hours}h` : 'Starter fish';
      button.setAttribute('aria-label',owned ? `${species}, owned` : `Buy ${species} for ${hours} study hours`);
      button.disabled = owned || !hours || balance < hours*3600;
    }
    const newlyOverdue = activity.overdue.some(id => !seenOverdue.has(id));
    activity.overdue.forEach(id => seenOverdue.add(id));
    if (newlyOverdue && pond.fish.length && scene.dataset.mood !== 'happy') {
      react('sad', 'A task ran past its end time. The fish are rooting for your next one.');
    }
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

  function feed() {
    refresh();
    const pond = load();
    if (!pond.fish.length || pond.fed >= pondEarnedFood(readActivity(pond.day))) return;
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
      resizeScenery();
      window.addEventListener('resize', () => {
        cancelAnimationFrame(sceneryFrame);
        sceneryFrame = requestAnimationFrame(resizeScenery);
      });
      panel.querySelector('[data-pond-feed]').addEventListener('click', feed);
      renderShopCatalogue();
      document.addEventListener('click',pokeFish);
      window.addEventListener('storage', event => {
        if (event.key === POND_STORAGE_KEY) refresh();
      });
      setInterval(() => {
        if (!document.hidden) refresh();
      }, 5000);
    }
    dock.hidden = !controlsVisible;
    document.body.classList.toggle('pond-controls-visible', controlsVisible);
    refresh();
  }

  return {mount, refresh, react};
})();
