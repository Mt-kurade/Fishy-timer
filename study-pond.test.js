const assert = require('node:assert/strict');
const fs = require('node:fs');
const test = require('node:test');
const vm = require('node:vm');

const context = vm.createContext({createFishColorCycle:()=>()=>'#abcdef'});
vm.runInContext(fs.readFileSync('study-pond.js','utf8'), context);
const {pondEarnedFood, pondTaskOutcome, rollStudyPond, newStudyPond, buyPondFish, pondSpendableSeconds} = context;

test('pond taps target the closest fish under the pointer', () => {
  const fish = (left,width) => ({getBoundingClientRect:()=>({left,right:left+width,top:0,bottom:30,width,height:30})});
  const first=fish(3,30), second=fish(20,30);
  const school={children:[first,second]};
  assert.equal(context.pondFishAtPoint(school,30,12),second);
  assert.equal(context.pondFishAtPoint(school,8,12),first);
  assert.equal(context.pondFishAtPoint(school,60,12),undefined);
});

test('study and completed tasks earn food while the pond starts with exactly two fish', () => {
  const activity={seconds:3600,completed:3,onTime:2};
  assert.equal(pondEarnedFood(activity),5);
  const pond=newStudyPond('2026-11-28');
  assert.equal(pond.fish.join(', '),'Koi, Rainbow trout');
  assert.equal(buyPondFish(pond,activity,'Bluegill'),pond);
});

test('the shop deducts study credits at the two, three, and five hour prices', () => {
  const start=newStudyPond('2026-11-28');
  const fiveHours={seconds:18000};
  const common=buyPondFish(start,fiveHours,'Zebra danio');
  assert.equal(common.fish.at(-1),'Zebra danio');
  assert.equal(pondSpendableSeconds(common,fiveHours),10800);
  const special=buyPondFish(common,fiveHours,'Hillstream loach');
  assert.equal(special.fish.at(-1),'Hillstream loach');
  assert.equal(pondSpendableSeconds(special,fiveHours),0);
  assert.equal(buyPondFish(special,fiveHours,'Cherry shrimp'),special);
  const shrimp=buyPondFish(start,fiveHours,'Cherry shrimp');
  assert.equal(shrimp.fish.at(-1),'Cherry shrimp');
  assert.equal(buyPondFish(shrimp,fiveHours,'Cherry shrimp'),shrimp);
  const pair=buyPondFish(shrimp,{seconds:36000},'Cherry shrimp');
  assert.equal(pair.spent,36000);
  assert.equal(pair.fish.filter(name=>name==='Cherry shrimp').length,2);
  const extra=buyPondFish(start,fiveHours,'Koi');
  assert.equal(extra.spent,7200);
  assert.equal(extra.fish.filter(name=>name==='Koi').length,2);
});

test('duplicate decorations retain individual positions and charges through midnight',()=>{
  const activity={seconds:18000};
  const original=buyPondFish(newStudyPond('2026-11-28'),activity,'Clam');
  original.positions.Clam={x:25,y:73};
  const pair=buyPondFish(original,activity,'Clam');
  assert.equal(context.pondCopyKey('Clam',1),'Clam');
  const second=context.pondCopyKey('Clam',2);
  assert.notEqual(second,'Clam');
  pair.positions[second]={x:70,y:80};
  const next=rollStudyPond(JSON.parse(JSON.stringify(pair)),'2026-11-29',()=>activity);
  assert.equal(next.fish.filter(name=>name==='Clam').length,2);
  assert.equal(next.bank,3600);
  assert.equal(next.positions.Clam.x,25);
  assert.equal(next.positions[second].x,70);
});

test('the shop catalogue covers every species with sprite artwork', () => {
  const catalogue = vm.createContext({});
  vm.runInContext(fs.readFileSync('fish-colors.js','utf8')+'\n'+fs.readFileSync('study-pond.js','utf8')+
    '\nthis.listed = Object.keys(POND_PRICE_HOURS); this.drawn = fishSpriteShapes.map(sprite=>sprite.name);',catalogue);
  assert.equal(catalogue.listed.length,31);
  assert.deepEqual([...catalogue.listed].sort(),[...catalogue.drawn].sort());
});

test('the shared aquarium assigns surface, diving, and bed habitats', () => {
  const aquarium = vm.createContext({});
  vm.runInContext(fs.readFileSync('fish-colors.js','utf8')+'\n'+fs.readFileSync('pond-scenery.js','utf8')+
    '\nthis.habitats = Object.fromEntries(fishSpriteShapes.map(sprite=>[sprite.name,pondHabitat(sprite)]));',aquarium);
  assert.equal(Object.keys(aquarium.habitats).length,31);
  assert.equal(aquarium.habitats['Cherry shrimp'],'surface');
  assert.equal(aquarium.habitats.Nudibranch,'surface');
  assert.equal(aquarium.habitats.Octopus,'diver');
  assert.equal(aquarium.habitats.Clam,'shell');
  assert.equal(aquarium.habitats.Barnacles,'shell');
  assert.equal(aquarium.habitats.Lobster,'bed');
  assert.equal(aquarium.habitats.Koi,'open');
});

test('the supplied creatures are purchased individually, with shellfish priced below lobster and octopus', () => {
  const start=newStudyPond('2026-11-29');
  assert.equal(buyPondFish(start,{seconds:3600},'Barnacles').spent,3600);
  assert.equal(buyPondFish(start,{seconds:7200},'Clam').spent,7200);
  assert.equal(buyPondFish(start,{seconds:7200},'Lobster'),start);
  assert.equal(buyPondFish(start,{seconds:18000},'Lobster').spent,18000);
  assert.equal(buyPondFish(start,{seconds:18000},'Octopus'),start);
  assert.equal(buyPondFish(start,{seconds:21600},'Octopus').spent,21600);
});

test('a late completion earns food but no fish, and an unfinished task earns neither', () => {
  const day = '2026-11-28';
  const task = {date:day,planned_start:'14:00',planned_end:'15:00',status:'completed'};
  task.actual_finish = new Date(2026,10,28,15,1).toISOString();
  assert.equal(pondTaskOutcome(task,day).completed,1);
  assert.equal(pondTaskOutcome(task,day).onTime,0);
  task.actual_finish = new Date(2026,10,28,15,0,12).toISOString();
  assert.equal(pondTaskOutcome(task,day).onTime,1);
  assert.equal(pondTaskOutcome({...task,status:'partially-completed'},day).completed,0);
});

test('a closed day carries the school forward only when study reaches three hours', () => {
  const activity = {seconds:10800,completed:3};
  const saved = buyPondFish(newStudyPond('2026-11-28'),activity,'Fantail goldfish');
  const success = rollStudyPond(saved,'2026-11-29',()=>activity);
  assert.equal(success.fish,saved.fish);
  assert.equal(success.spent,0);
  assert.equal(success.fed,0);
  const missed = rollStudyPond(saved,'2026-11-30',day =>
    day === saved.day ? {...activity,seconds:10799} : {seconds:0,completed:0,onTime:0});
  assert.equal(missed.fish.join(', '),'Koi, Rainbow trout');
  assert.equal(missed.loss,saved.fish);
  assert.equal(missed.spent,0);
});

test('a below-target study total has no effect on the school until the date changes', () => {
  const saved = newStudyPond('2026-11-28');
  const sameDay = rollStudyPond(saved,saved.day,()=>assert.fail('The day is still in progress'));
  assert.equal(sameDay,saved);
});

test('three study hours protect the collection even with unfinished tasks', () => {
  const saved=buyPondFish(newStudyPond('2026-11-28'),{seconds:18000},'Cherry shrimp');
  const tomorrow=rollStudyPond(saved,'2026-11-29',()=>({seconds:10800,unfinished:3,overdue:['task']}));
  assert.equal(tomorrow.abandoned,false);
  assert.equal(tomorrow.fish,saved.fish);
  assert.equal(tomorrow.loss.length,0);
});

test('an abandoned pond reopens immediately at three study hours despite overdue tasks', () => {
  const saved=buyPondFish(newStudyPond('2026-11-28'),{seconds:18000},'Cherry shrimp');
  const abandoned=rollStudyPond(saved,'2026-11-29',()=>({seconds:10799,completed:12}));
  assert.equal(abandoned.abandoned,true);
  assert.equal(abandoned.loss.join(','),saved.fish.join(','));
  assert.equal(abandoned.failure,'under 3 hours studied');
  assert.equal(buyPondFish(abandoned,{seconds:18000},'Cherry shrimp'),abandoned);
  assert.equal(context.recoverStudyPond(abandoned,{seconds:10799,completed:12}),abandoned);
  const activity={seconds:10800,unfinished:1,overdue:['task']};
  const restored=context.recoverStudyPond(abandoned,activity);
  assert.equal(restored.abandoned,false);
  assert.equal(restored.fish.length,2);
  assert.equal(buyPondFish(restored,activity,'Bluegill').fish.at(-1),'Bluegill');
});

test('old task-only losses automatically restore the saved collection', () => {
  const day='2026-11-29';
  const old={...newStudyPond(day),abandoned:true,failure:'1 unfinished task',failedDay:'2026-11-28',
    loss:['Koi','Rainbow trout','Cherry shrimp']};
  const restored=rollStudyPond(old,day,()=>assert.fail('The day is still in progress'));
  assert.equal(restored.abandoned,false);
  assert.equal(restored.fish,old.loss);
  assert.equal(restored.loss.length,0);
  assert.equal(restored.failedDay,undefined);
});

test('missed deadlines can be detected without locking the shop', () => {
  const day='2026-11-28';
  const task={date:day,status:'in-progress',planned_start:'13:00',planned_end:'14:00'};
  assert.equal(context.pondTaskMissed(task,day,new Date(2026,10,28,13,59)),false);
  assert.equal(context.pondTaskMissed(task,day,new Date(2026,10,28,14,1)),true);
  assert.equal(context.pondTaskMissed({...task,status:'skipped'},day,new Date(2026,10,28,13)),true);
  assert.equal(context.pondTaskUnfinished({...task,status:'completed',actual_finish:new Date(2026,10,29,0,1).toISOString()},day),true);
  assert.equal(context.pondTaskUnfinished({...task,status:'completed',actual_finish:new Date(2026,10,28,23,59).toISOString()},day),false);
  const pond=newStudyPond(day);
  assert.equal(buyPondFish(pond,{seconds:18000,overdue:['task']},'Cherry shrimp').fish.at(-1),'Cherry shrimp');
  assert.equal(pond.fish.length,2);
});

test('alerts escalate in the evening and catch up without repeating older reminders', () => {
  const day='2026-11-28', pond=newStudyPond(day);
  const activity={seconds:7200,unfinished:1,overdue:['task']};
  const sent=new Set();
  const missed=context.pondReminder(pond,activity,new Date(2026,10,28,15),sent);
  assert.equal(missed.title,'Task deadline missed');
  missed.keys.forEach(key=>sent.add(key));
  assert.equal(context.pondReminder(pond,activity,new Date(2026,10,28,15),sent),null);
  const warning=context.pondReminder(pond,activity,new Date(2026,10,28,23),sent);
  assert.equal(warning.title,'Final pond reminder');
  warning.keys.forEach(key=>sent.add(key));
  assert.equal(context.pondReminder(pond,activity,new Date(2026,10,28,23,30),sent),null);
  assert.equal(context.pondReminder(pond,{...activity,seconds:10800},new Date(2026,10,28,23),new Set(missed.keys)),null);
  const failed=rollStudyPond(pond,'2026-11-29',()=>activity);
  assert.equal(context.pondReminder(failed,activity,new Date(2026,10,29,0),sent).title,'Pond abandoned');
});

test('pixel fish use aligned pixels, distinct silhouettes, and distinct expressions', () => {
  const sprites = vm.createContext({});
  vm.runInContext(fs.readFileSync('fish-colors.js','utf8')+'\nthis.species = fishSpriteShapes;',sprites);
  function render(index, mood) {
    const pixels = new Map();
    const ctx = {
      fillRect(x,y,w,h) {
        assert.ok(Number.isInteger(x) && x >= 0 && x < 29);
        assert.ok(Number.isInteger(y) && y >= 0 && y < 20);
        assert.equal(w,1);
        assert.equal(h,1);
        pixels.set(`${x},${y}`,this.fillStyle);
      }
    };
    sprites.drawPixelFish({getContext:()=>ctx},index,'#d65c89',mood);
    return pixels;
  }
  const names = sprites.species.filter(species=>species.rows).map(species=>species.name);
  assert.equal(names.length,sprites.species.length);
  assert.equal(new Set(names).size,names.length);
  const silhouettes = names.map((_,index) => [...render(index,'calm').keys()].sort().join('|'));
  assert.equal(new Set(silhouettes).size,names.length);
  for (let index=0; index<names.length; index++) {
    const frames = ['calm','happy','sad','lost'].map(mood => JSON.stringify([...render(index,mood)]));
    assert.equal(new Set(frames).size,4);
  }
});

test('all pond and shop sprites use the original grid without image resampling',()=>{
  const c=vm.createContext({});
  vm.runInContext(fs.readFileSync('fish-colors.js','utf8')+'\nthis.sprites=fishSpriteShapes;',c);
  const doc={createElement(type){
    assert.equal(type,'canvas');
    return {getContext:()=>({fillRect(){}})};
  }};
  for(const [i,sprite] of c.sprites.entries()){
    const canvas=c.createPixelFish(doc,i,sprite.base);
    assert.equal(canvas.width,29);
    assert.equal(canvas.height,20);
    assert.ok(sprite.rows.length<=16 && sprite.rows.every(row=>row.length<=25),sprite.name);
    assert.ok(sprite.rows[sprite.face[1]][sprite.face[0]]?.match(/[dmslha]/),sprite.name);
  }
});

test('feeding gathers the nearest visible fish and releases them after the snack', () => {
  const drawing = vm.createContext({setTimeout:()=>{}});
  vm.runInContext(fs.readFileSync('pond-scenery.js','utf8'),drawing);
  const makeFish = left => {
    const classes = new Set();
    return {
      classList:{add:c=>classes.add(c),remove:c=>classes.delete(c),contains:c=>classes.has(c)},
      style:{setProperty(){},removeProperty(){}},
      getBoundingClientRect:()=>({left,right:left+30,top:16,width:30,height:20}),
      animate(frames) {
        this.frames = frames;
        return {addEventListener:(event,fn)=>{ if (event==='finish') this.release=fn; }};
      }
    };
  };
  const fish = [makeFish(0),makeFish(30),makeFish(45),makeFish(65),makeFish(-50)];
  const water = {
    append(){},
    getBoundingClientRect:()=>({left:0,right:100,width:100,top:0,height:80}),
    querySelectorAll:()=>fish
  };
  const panel = {
    querySelector:()=>water,
    ownerDocument:{createElement:()=>({}),defaultView:{matchMedia:()=>({matches:false})}}
  };
  drawing.playPondFeeding(panel);
  assert.deepEqual(fish.map(item=>Boolean(item.frames)),[false,true,true,true,false]);
  assert.equal(fish[2].frames.at(-1).translate,'0 0');
  assert.equal(fish[2].classList.contains('pond-feeding'),true);
  fish[2].release();
  assert.equal(fish[2].classList.contains('pond-feeding'),false);
});

test('bottom species get distinct resting spots and leave them during a rollover', () => {
  const sprites = vm.createContext({});
  vm.runInContext(fs.readFileSync('fish-colors.js','utf8'),sprites);
  function fishAt(index, lost=false) {
    const classes = new Set();
    const fish = {
      dataset:{}, classList:{add:name=>classes.add(name)},
      ownerDocument:{createElement:()=>({getContext:()=>null})},
      append(){}
    };
    sprites.appendPixelFish(fish,index,'#d65c89',lost);
    return {isBottom:classes.has('pond-bottom'),bed:fish.dataset.bed};
  }
  assert.equal(fishAt(0).isBottom,false);
  assert.deepEqual([1,3,5,13,15].map(index=>fishAt(index).bed),['0','1','2','3','4']);
  assert.equal(fishAt(1,true).isBottom,false);
});

test('the app mounts the pond scene outside the timer and planner foreground', () => {
  const app=fs.readFileSync('index.html','utf8');
  const styles=fs.readFileSync('study-pond.css','utf8');
  assert.match(app,/<div id="pond-background"[^>]*>[\s\S]*?<nav class="app-nav"/);
  const foreground=app.match(/<section id="study-pond"[\s\S]*?<\/section>/)[0];
  assert.match(foreground,/data-pond-feed/);
  assert.doesNotMatch(foreground,/pond-water|<canvas|<progress/);
  assert.match(app,/<\/nav>\s*<div id="pond-dock" hidden>\s*<details id="pond-shop">[\s\S]*?<section id="study-pond"/);
  assert.match(styles,/#pond-dock\s*\{[^}]*position:\s*fixed;[^}]*left:[^}]*bottom:/);
  assert.match(styles,/#pond-background\s*\{[^}]*position:\s*fixed;[^}]*pointer-events:\s*none;/);
});

test('the pond surface title opens once per local date before the page reveals the task view', () => {
  const app=fs.readFileSync('index.html','utf8');
  const openingStart=app.indexOf('<div id="pond-opening"');
  const backgroundStart=app.indexOf('<div id="pond-background"');
  const openingMarkup=app.slice(openingStart,backgroundStart);
  assert.match(openingMarkup,/<strong>fishy timer<\/strong>\s*<small>developed by mt kurade<\/small>/);
  assert.match(openingMarkup,/<canvas class="pond-opening-art"/);
  assert.doesNotMatch(openingMarkup,/<nav/);
  assert.match(openingMarkup,/<button type="button" id="pond-start-dive" hidden>/);
  assert.match(app,/history\.replaceState\(null,'','#today'\)/);
  const script=openingMarkup.match(/<script>([\s\S]*?)<\/script>/)[1];
  const storage=new Map();
  const art={};
  const opening={hidden:true,querySelector:()=>art,classList:{add(){}},addEventListener(){}};
  let clickDive;
  const button={hidden:true,addEventListener:(_,fn)=>{clickDive=fn;}};
  let dismiss;
  let ready;
  let start;
  const layers=[];
  const rootClasses=new Set();
  const taskView={inert:false};
  const preview=vm.createContext({
    localStorage:{getItem:key=>storage.get(key),setItem:(key,value)=>storage.set(key,value)},
    document:{
      getElementById:id=>id==='pond-start-dive'?button:opening, querySelectorAll:()=>[taskView],
      documentElement:{classList:{add:name=>rootClasses.add(name),remove:(...names)=>names.forEach(name=>rootClasses.delete(name)),contains:name=>rootClasses.has(name)}},
      addEventListener:(_,fn)=>{ready=fn;}
    },
    window:{innerWidth:900,innerHeight:600,addEventListener:(_,fn)=>{start=fn;}},
    location:{search:''},URLSearchParams,
    drawPondArtwork:(canvas,underwater)=>layers.push({canvas,underwater}),
    matchMedia:()=>({matches:false}),
    setTimeout:fn=>{dismiss=fn;}
  });
  vm.runInContext(script,preview);
  assert.equal(opening.hidden,false);
  assert.deepEqual(layers,[{canvas:art,underwater:false}]);
  ready();
  assert.equal(rootClasses.has('pond-descending'),true);
  assert.equal(taskView.inert,true);
  start();
  assert.equal(rootClasses.has('pond-in-motion'),true);
  dismiss();
  assert.equal(rootClasses.has('pond-descending'),false);
  assert.equal(rootClasses.has('pond-in-motion'),false);
  assert.equal(taskView.inert,false);
  vm.runInContext(script,preview);
  assert.equal(opening.hidden,true);
  assert.equal(layers.length,1);
  preview.location.search='?dive=1';
  vm.runInContext(script,preview);
  assert.equal(opening.hidden,false);
  assert.equal(layers.length,2);
  assert.equal(button.hidden,false);
  assert.equal(rootClasses.has('pond-in-motion'),false);
  clickDive();
  assert.equal(button.hidden,true);
  assert.equal(rootClasses.has('pond-in-motion'),true);
});

test('a stale pond script cannot prevent the planner from rendering', () => {
  const app=fs.readFileSync('index.html','utf8');
  assert.match(app,/<script src="study-pond\.js\?v=\d+"><\/script>/);
  const panel={hidden:false};
  const shell=new Set(['pond-controls-visible']);
  let mounts=0;
  const startup=vm.createContext({
    pondAvailable:true,pondActivity:()=>{},
    StudyPond:{mount(){mounts++;throw new TypeError('meter is null');}},
    document:{getElementById:()=>panel,body:{classList:{remove:name=>shell.delete(name)}}},
    console:{warn(){}}
  });
  const start=app.indexOf('function renderPond(');
  vm.runInContext(app.slice(start,app.indexOf('function renderCurrent(',start)),startup);
  assert.doesNotThrow(()=>startup.renderPond(true));
  assert.equal(panel.hidden,true);
  assert.equal(shell.has('pond-controls-visible'),false);
  startup.renderPond(true);
  assert.equal(mounts,1);
});

test('an excuse pass protects the collection only through the selected local day',()=>{
  const activity={seconds:0,completed:0};
  const original={...newStudyPond('2026-11-28'),fish:['Koi','Betta']};
  const safe=context.excusePondToday(original,activity);
  assert.equal(context.excusePondToday(safe,activity),safe);
  assert.equal(pondSpendableSeconds(safe,activity),0);
  assert.equal(pondEarnedFood(activity),0);
  assert.equal(context.pondReminder(safe,activity,new Date(2026,10,28,23),new Set()),null);
  assert.equal(context.pondReminder(safe,{...activity,overdue:['task']},new Date(2026,10,28,23),new Set()).title,'Task deadline missed');
  const next=rollStudyPond(JSON.parse(JSON.stringify(safe)),'2026-11-29',()=>activity);
  assert.deepEqual(next.fish,original.fish);
  assert.equal(next.abandoned,false);
  assert.equal(next.excusedDay,undefined);
  assert.equal(rollStudyPond(safe,'2026-11-30',()=>activity).abandoned,true);
});

test('a locked pond can use a pass to recover the lost fish without earning study time',()=>{
  const activity={seconds:600,completed:0};
  const original={...newStudyPond('2026-11-28'),fish:['Betta','Koi']};
  const locked=rollStudyPond(original,'2026-11-29',()=>activity);
  const restored=context.excusePondToday(locked,activity);
  assert.equal(restored.abandoned,false);
  assert.deepEqual(restored.fish,original.fish);
  assert.equal(restored.loss.length,0);
  assert.equal(pondSpendableSeconds(restored,activity),1200);
  assert.equal(pondSpendableSeconds(restored,activity),pondSpendableSeconds(locked,activity));
  assert.equal(context.excusePondToday(original,{seconds:10800}),original);
});

test('old shop saves roll over once, with purchases deducted and positions retained',()=>{
  const legacy={day:'2026-12-31',fish:['Koi','Clam'],spent:7200,fed:1,loss:[],abandoned:false};
  const day1=rollStudyPond(legacy,'2027-01-01',()=>({seconds:14475}));
  assert.equal(day1.bank,7275);
  assert.equal(day1.spent,0);
  assert.equal(pondSpendableSeconds(day1,{seconds:3600}),10875);
  const bought=buyPondFish(day1,{seconds:3600},'Clownfish');
  assert.equal(pondSpendableSeconds(bought,{seconds:3600}),75);
  bought.positions={Clam:{x:56,y:78}};
  const day3=rollStudyPond(bought,'2027-01-03',date=>({seconds:date===day1.day?3600:900}));
  assert.equal(day3.bank,975);
  assert.deepEqual(day3.positions,bought.positions);
  assert.equal(day3.abandoned,true);
  assert.equal(rollStudyPond(day3,day3.day,()=>assert.fail()).bank,975);
});

test('a large balance cannot satisfy the daily goal or generate food',()=>{
  const saved={...newStudyPond('2026-11-28'),bank:100000};
  const activity={seconds:0,completed:0};
  const day=rollStudyPond(saved,'2026-11-29',()=>activity);
  assert.equal(day.abandoned,true);
  assert.equal(day.bank,100000);
  assert.equal(pondEarnedFood(activity),0);
});

test('the pond current bends tips in sequence and leaves the roots anchored',()=>{
  const c=vm.createContext({});
  vm.runInContext(fs.readFileSync('pond-scenery.js','utf8'),c);
  const sway=c.pondReedOffset;
  assert.equal(sway(15,50,49,null),0);
  const tips=[];
  for(let second=0;second<20;second++){
    assert.equal(sway(15,50,0,second),0);
    assert.ok(Math.abs(sway(15,50,5,second))<.05);
    tips.push(sway(15,50,49,second));
  }
  assert.ok(Math.min(...tips)<-2 && Math.max(...tips)>2);
  assert.notEqual(sway(15,50,49,1),sway(40,50,49,1));
});

test('the moon clears the timer badge and moves continuously through midnight',()=>{
  const c=vm.createContext({});
  vm.runInContext(fs.readFileSync('pond-scenery.js','utf8'),c);
  for(const [width,space] of [[390,89],[1080,315]]){
    const position=hour=>c.pondLightPosition(width,740,new Date(2026,11,31,hour),'timer',space);
    for(const hour of [18,21,0,3,6]){
      const {x,y,r}=position(hour);
      assert.ok(x-r>0&&x+r<space&&y-r>54);
    }
    assert.ok(position(21).x<position(0).x&&position(0).x<position(3).x);
    assert.ok(position(0).y<position(21).y&&position(0).y<position(3).y);
    const before=c.pondLightPosition(width,740,new Date(2026,11,31,23,59),'timer',space);
    assert.ok(Math.abs(before.x-position(0).x)<=1);
  }
});

test('daylight rises toward noon and the water refracts the solar core',()=>{
  const c=vm.createContext({});
  vm.runInContext(fs.readFileSync('pond-scenery.js','utf8'),c);
  const position=hour=>c.pondLightPosition(390,740,new Date(2026,11,31,hour,30),'timer',89,true);
  const morning=position(7), noon=position(12), evening=position(17);
  assert.ok(morning.x<noon.x && noon.x<evening.x && evening.x+evening.r<89);
  assert.ok(morning.y>noon.y && evening.y>noon.y && noon.y-noon.r>54);
  function sample(time){
    const frame={width:21,height:21,data:new Uint8ClampedArray(21*21*4)};
    c.drawSurfaceRipples(frame,null,10,10,10,time);
    const core=[];
    for(let y=6;y<=14;y++)for(let x=6;x<=14;x++){
      const i=4*(y*21+x);
      core.push(Math.min(...frame.data.slice(i,i+4)));
    }
    return core;
  }
  const core=sample(0);
  // Refraction can move the brightest point several pixels off center.
  assert.ok(Math.max(...core)>230);
  assert.notDeepEqual(core,sample(2));
});

test('underwater waves cross the moon, refract its edge and follow it across the pond',()=>{
  const c=vm.createContext({});
  vm.runInContext(fs.readFileSync('pond-scenery.js','utf8'),c);
  const moon={width:21,height:21,data:new Uint8ClampedArray(21*21*4)};
  for(let y=0;y<21;y++)for(let x=0;x<21;x++){
    if((x-10)**2+(y-10)**2<=100)moon.data.set([230,230,230,255],(y*21+x)*4);
  }
  function frame(x,time) {
    const image={width:64,height:44,data:new Uint8ClampedArray(64*44*4)};
    c.drawSurfaceRipples(image,moon,x,22,10,time);
    const inside=[],edge=[];
    for(let j=-13;j<=13;j++)for(let i=-13;i<=13;i++){
      const at=((22+j)*64+x+i)*4;
      if(i*i+j*j<49)inside.push(image.data[at]);
      else edge.push(image.data[at+3]===255);
    }
    return {inside,edge};
  }
  const first=frame(20,0),later=frame(20,2);
  assert.ok(Math.min(...first.inside)>0);
  assert.notDeepEqual(first.inside,later.inside);
  assert.notDeepEqual(first.edge,later.edge);
  assert.deepEqual(frame(44,0),first);
});

test('moonlight follows local time with gradual dusk and dawn',()=>{
  const c=vm.createContext({});
  vm.runInContext(fs.readFileSync('pond-scenery.js','utf8'),c);
  const light=(h,m=0)=>c.pondNightLevel(new Date(2026,11,31,h,m));
  assert.equal(light(12),0);
  assert.equal(light(18,45),.5);
  assert.equal(light(20),1);
  assert.equal(light(0),1);
  assert.equal(light(6,15),.5);
  assert.equal(light(7),0);
});

test('overnight pond credit splits actual runs once and excludes pauses',()=>{
  const app=fs.readFileSync('index.html','utf8');
  const c=vm.createContext({});
  for(const name of ['focusedSeconds','pondTaskSeconds']){
    const start=app.indexOf('  function '+name+'(');
    vm.runInContext(app.slice(start,app.indexOf('\n  }',start)+4),c);
  }
  const midnight=+new Date(2027,0,1);
  const iso=minutes=>new Date(midnight+minutes*60000).toISOString();
  const t={date:'2026-12-31',timer:{state:'running',accumulated_seconds:2700,running_since:iso(30),
    segments:[{started_at:iso(-30),ended_at:iso(15)},{started_at:iso(30)}]}};
  const split=()=>[
    c.pondTaskSeconds(t,t.date,midnight-86400000,midnight,midnight+5400000),
    c.pondTaskSeconds(t,'2027-01-01',midnight,midnight+86400000,midnight+5400000)
  ];
  assert.deepEqual(split(),[1800,4500]);
  t.timer.state='finished';
  t.timer.segments[1].ended_at=iso(90);
  t.timer.accumulated_seconds=6300;
  assert.deepEqual(split(),[1800,4500]);
  t.timer.accumulated_seconds+=600;
  assert.deepEqual(split(),[2400,4500]);
});
