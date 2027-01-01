const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const html=fs.readFileSync('index.html','utf8');
const ctx=vm.createContext({STATUS:{PART:'partial',DONE:'completed',SKIP:'skipped'}});
for(const name of ['dateKey','keyDate','addDays','localDateTime','completionOf','taskDeadline','dashboardDate','isSameDayResult','canReopenTask']){
  const start=html.indexOf('  function '+name+'(');
  assert.notEqual(start,-1);
  vm.runInContext(html.slice(start,html.indexOf('\n  function ',start)),ctx);
}
const yesterday='2026-12-31',today='2027-01-01';
const now=new Date(today+'T00:40:00');
const task={date:yesterday,planned_start:'23:30',planned_end:'01:30',timer:{state:'idle'}};

test('a block crossing New Year stays available after midnight and after reload',()=>{
  assert.equal(+ctx.taskDeadline(task),+new Date(today+'T01:30:00'));
  assert.equal(ctx.dashboardDate(now,[task]),yesterday);
  assert.equal(ctx.dashboardDate(now,[{...task,timer:{state:'paused'}}]),yesterday);
  assert.equal(ctx.dashboardDate(now,[task],today),today);
});

test('running tasks can go past the planned end, and the user can switch days',()=>{
  const late=new Date(today+'T02:30:00');
  const running={...task,timer:{state:'running'}};
  assert.equal(ctx.dashboardDate(late,[running]),yesterday);
  assert.equal(ctx.dashboardDate(late,[running],today),today);
  assert.equal(ctx.dashboardDate(late,[task]),today);
  assert.equal(ctx.dashboardDate(late,[task],yesterday),yesterday);
});

test('midnight keeps unfinished work on screen without pinning a completed plan',()=>{
  const ordinary={...task,planned_end:'23:50'};
  assert.equal(ctx.dashboardDate(now,[ordinary],null,yesterday),yesterday);
  assert.equal(ctx.dashboardDate(now,[{...ordinary,completion_percentage:100}],null,yesterday),today);
  assert.equal(ctx.dashboardDate(now,[{...ordinary,status:'skipped'}],null,yesterday),today);
});

test('yesterday’s partial tasks can be resumed without reopening older results',()=>{
  assert.equal(ctx.canReopenTask({...task,status:'partial'},today),true);
  assert.equal(ctx.canReopenTask({...task,status:'completed'},today),false);
  assert.equal(ctx.canReopenTask({...task,status:'partial'},'2027-01-02'),false);
});
