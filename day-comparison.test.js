const test = require('node:test');
const assert = require('node:assert/strict');
const html = require('node:fs').readFileSync('index.html','utf8');
const helpers = ['dateKey','keyDate','addDays','localDateTime','diffMinutes','plannedMinutes']
  .map(name=>html.split('\n').find(line=>line.startsWith('  function '+name+'(')));
const code = html.slice(html.indexOf('  function dayBlocks('),html.indexOf('  function renderDayComparison('));
const {dayBlocks,arrangeDayBlocks} = Function(helpers.join('\n')+code+';return {dayBlocks,arrangeDayBlocks}')();
const date='2026-01-12';
const at=time=>Date.parse(date+'T'+time);
const task={date,planned_start:'09:00',planned_end:'10:00',timer:{
  state:'finished',segments:[
    {started_at:at('09:05'),ended_at:at('09:25')},
    {started_at:at('09:40'),ended_at:at('10:05')}
  ]
}};

test('resumed segments form one block with an internal break',()=>{
  const {planned,executed}=dayBlocks([task],date,at('11:00'));
  assert.equal(planned[0].from,at('09:00'));
  assert.deepEqual(executed,[{task,from:at('09:05'),to:at('10:05'),breaks:[[at('09:25'),at('09:40')]]}]);
});

test('a pause ends at the last stop, even when finished much later',()=>{
  const paused={...task,timer:{...task.timer,state:'paused'}};
  const {executed}=dayBlocks([paused],date,at('10:12'));
  assert.equal(executed[0].to,at('10:05'));
  assert.deepEqual(executed[0].breaks,[[at('09:25'),at('09:40')]]);
  paused.timer.state='finished';
  paused.timer.finished_at=at('14:00');
  assert.equal(dayBlocks([paused],date,at('15:00')).executed[0].to,at('10:05'));
  assert.equal(paused.timer.segments.length,2);
});

test('yesterday’s paused tasks never produce all-day break columns',()=>{
  const old=Array.from({length:14},()=>({...task,timer:{...task.timer,state:'paused'}}));
  const tomorrow='2026-01-13',now=Date.parse(tomorrow+'T17:00');
  assert.deepEqual(dayBlocks(old,tomorrow,now).executed,[]);
  old[0].timer.state='running';
  old[0].timer.segments=[...task.timer.segments,{started_at:now-60000}];
  assert.deepEqual(dayBlocks(old,tomorrow,now).executed,[
    {task:old[0],from:now-60000,to:now,breaks:[]}
  ]);
});

test('switching tasks leaves three full-width runs without a false break',()=>{
  const other={timer:{segments:[{started_at:at('09:25'),ended_at:at('09:27')}]}};
  const {executed}=dayBlocks([task,other],date,at('11:00'));
  arrangeDayBlocks(executed);
  assert.deepEqual(executed.map(b=>b.task),[task,other,task]);
  assert.ok(executed.every(b=>b.columns===1&&!b.breaks.length));
});

test('only a running timer previews an open run after five seconds',()=>{
  const timer={state:'running',segments:[{started_at:at('09:00')}]};
  const preview=ms=>dayBlocks([{timer}],date,at('09:00')+ms).executed;
  assert.equal(preview(4999).length,0);
  assert.equal(preview(5000)[0].to,at('09:00')+5000);
  timer.state='paused';
  assert.equal(preview(6000).length,0);
});

test('overnight plans and execution are clipped to the displayed day',()=>{
  const overnight={date,planned_start:'23:45',planned_end:'00:30',actual_start:at('23:50'),actual_finish:'2026-01-13T00:05'};
  const {planned,executed,start}=dayBlocks([overnight],'2026-01-13',Date.now());
  assert.equal(planned[0].to-start,30*60000);
  assert.equal(executed[0].from,start);
  assert.equal(executed[0].to-start,5*60000);
});

test('overlapping tasks share space and later tasks regain full width',()=>{
  const blocks=[[0,60],[15,30],[60,90]].map(([a,b])=>({from:a*60000,to:b*60000}));
  arrangeDayBlocks(blocks);
  assert.deepEqual(blocks.map(b=>[b.column,b.columns]),[[0,2],[1,2],[0,1]]);
});
