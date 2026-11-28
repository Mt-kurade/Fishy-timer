const POND_GOAL_SECONDS = 3 * 3600;
const POND_STRETCH_SECONDS = 4 * 3600;
const POND_PELLET_SECONDS = 30 * 60;
const POND_CAPACITY = 16;
const POND_STORAGE_KEY = 'fishyy_study_pond_v1';

function pondLocalDay(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  return `${year}-${month}-${String(date.getDate()).padStart(2, '0')}`;
}

function pondNextDay(day) {
  const [year, month, date] = day.split('-').map(Number);
  return pondLocalDay(new Date(year, month - 1, date + 1));
}

function pondRewards(baseFish, activity) {
  const timePellets = Math.floor(activity.seconds / POND_PELLET_SECONDS);
  const starter = baseFish === 0 && timePellets > 0 && activity.onTime === 0 ? 1 : 0;
  return {
    fish: Math.min(POND_CAPACITY, baseFish + activity.onTime + starter),
    food: activity.completed + timePellets
  };
}

function rollStudyPond(saved, today, readActivity) {
  let pond = saved || {day:today, baseFish:3, fed:0, loss:0};
  while (pond.day < today) {
    const activity = readActivity(pond.day);
    const {fish} = pondRewards(pond.baseFish, activity);
    const survived = activity.seconds >= POND_GOAL_SECONDS;
    pond = {
      day:pondNextDay(pond.day),
      baseFish:survived ? fish : 0,
      fed:0,
      loss:survived ? 0 : fish || pond.loss
    };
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

const StudyPond = (() => {
  let saved;
  let panel;
  let scene;
  let schoolSize = -1;
  let moodTimer;
  let notesTimer;
  let openDay;
  let readActivity;
  let sceneryFrame;
  let seenOverdue = new Set();
  const nextColor = createFishColorCycle();
  const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function load() {
    try {
      const value = JSON.parse(localStorage.getItem(POND_STORAGE_KEY));
      if (value && /^\d{4}-\d{2}-\d{2}$/.test(value.day) &&
          Number.isInteger(value.baseFish) && Number.isInteger(value.fed)) return value;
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

  function makeFish(index, lost = false) {
    const fish = document.createElement('span');
    fish.className = lost ? 'pond-fish pond-lost' : 'pond-fish';
    const color = nextColor();
    fish.style.setProperty('--fish-depth', `${16 + (index * 23) % 64}%`);
    fish.style.setProperty('--swim-time', `${13 + (index * 7) % 14}s`);
    fish.style.setProperty('--swim-delay', `${-((index * 17) % 23)}s`);
    fish.style.setProperty('--float-left', `${8 + (index * 19) % 81}%`);
    fish.style.setProperty('--float-delay', `${index * 90}ms`);
    appendPixelFish(fish,index,color,lost);
    return fish;
  }

  function showDive(today, loss) {
    if (openDay === today) return;
    openDay = today;
    seenOverdue = new Set();
    let seen = false;
    try {
      seen = localStorage.getItem('fishyy_pond_dive_day') === today;
      localStorage.setItem('fishyy_pond_dive_day', today);
    } catch {}
    if (!seen && !reducedMotion()) {
      const sky = scene.querySelector('.pond-sky');
      sky.classList.add('pond-dive');
      sky.addEventListener('animationend', () => sky.classList.remove('pond-dive'), {once:true});
    }
    if (!loss || seen) return;
    say('The school floated to the surface after a missed 3-hour goal.');
    const water = scene.querySelector('.pond-water');
    const floating = Array.from({length:loss}, (_, i) => makeFish(i,true));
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
    showDive(today, pond.loss);
    const activity = readActivity(today);
    const rewards = pondRewards(pond.baseFish, activity);
    const available = Math.max(0, rewards.food - pond.fed);
    const minutes = Math.floor(activity.seconds / 60);
    const progress = `${Math.floor(minutes / 60)}h ${minutes % 60}m / 3h`;
    const meter = panel.querySelector('progress');
    meter.value = Math.min(minutes, POND_GOAL_SECONDS / 60);
    panel.querySelector('[data-pond-time]').textContent = progress;
    panel.querySelector('[data-pond-school]').textContent = `${rewards.fish} fish · ${available} food`;
    panel.querySelector('[data-pond-feed]').disabled = !available || !rewards.fish;
    panel.querySelector('[data-pond-goal]').textContent =
      activity.seconds >= POND_STRETCH_SECONDS ? '4-hour stretch goal reached!' :
      activity.seconds >= POND_GOAL_SECONDS ? 'Daily goal reached · 4h stretch goal' :
      !rewards.fish ? 'Welcome a new fish with an on-time task or 30 minutes of study.' :
      'Earn food by finishing tasks or studying for 30 minutes. Reach 3h to keep your fish.';
    const school = scene.querySelector('.pond-school');
    while (school.children.length < rewards.fish) school.append(makeFish(school.children.length));
    while (school.children.length > rewards.fish) school.lastElementChild.remove();
    schoolSize = rewards.fish;
    const newlyOverdue = activity.overdue.some(id => !seenOverdue.has(id));
    activity.overdue.forEach(id => seenOverdue.add(id));
    if (newlyOverdue && rewards.fish && scene.dataset.mood !== 'happy') {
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

  function feed() {
    refresh();
    const pond = load();
    const rewards = pondRewards(pond.baseFish, readActivity(pond.day));
    if (!schoolSize || pond.fed >= rewards.food) return;
    save({...pond, fed:pond.fed + 1});
    playPondFeeding(scene);
    refresh();
    react('happy', 'Snack time!');
  }

  function resizeScenery() {
    const width = Math.min(1600,Math.max(528,Math.round(scene.clientWidth*.86)));
    const height = Math.min(1000,Math.max(204,Math.round(scene.clientHeight*.86)));
    const canvases = scene.querySelectorAll('canvas.pond-under-art,canvas.pond-surface-art');
    if ([...canvases].every(canvas=>canvas.width===width&&canvas.height===height)) return;
    for (const canvas of canvases) {
      canvas.width = width;
      canvas.height = height;
    }
    drawPondScenery(scene);
  }

  function mount(controlsVisible, activity) {
    readActivity = activity;
    if (!panel) {
      panel = document.getElementById('study-pond');
      scene = document.getElementById('pond-background');
      resizeScenery();
      window.addEventListener('resize', () => {
        cancelAnimationFrame(sceneryFrame);
        sceneryFrame = requestAnimationFrame(resizeScenery);
      });
      panel.querySelector('[data-pond-feed]').addEventListener('click', feed);
      window.addEventListener('storage', event => {
        if (event.key === POND_STORAGE_KEY) refresh();
      });
      setInterval(() => {
        if (!document.hidden) refresh();
      }, 5000);
    }
    panel.hidden = !controlsVisible;
    document.body.classList.toggle('pond-controls-visible', controlsVisible);
    refresh();
  }

  return {mount, refresh, react};
})();
