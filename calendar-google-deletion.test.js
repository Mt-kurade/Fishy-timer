const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');

const source = fs.readFileSync('index.html', 'utf8');

function functionSource(name) {
  const start = source.indexOf(`function ${name}(`);
  assert.notEqual(start, -1, `${name} must exist in index.html`);
  const open = source.indexOf('{', start);
  let depth = 0;
  for (let i = open; i < source.length; i++) {
    if (source[i] === '{') depth++;
    if (source[i] === '}' && --depth === 0) return source.slice(start, i + 1);
  }
  throw new Error(`Could not extract ${name}`);
}

test('calendar deletion waits for sync and removes every imported task locally', () => {
  const remove = functionSource('deleteImport');
  assert.match(remove, /googleSync\.deleting=true/);
  assert.match(remove, /waitForGoogleSyncIdle\(\)/);
  assert.match(remove, /state\.tasks\.filter\(t=>taskBelongsToImport\(t,imp\)\)/);
  assert.match(remove, /queueGoogleImportDeletion\(imp,tasks\)/);
  assert.match(remove, /del\('tasks',t\.id\)/);
  assert.match(remove, /del\('imports',id\)/);
  assert.match(remove, /rebuildPastScores/);
  assert.match(remove, /renderCurrent\(\)/);
});

test('Google deletion is queued by Fishyy task ID even without a saved event ID', () => {
  const queue = functionSource('queueGoogleDeletion');
  assert.match(queue, /task_id:taskId/);
  assert.match(queue, /event_id:eventId\|\|null/);
  assert.doesNotMatch(queue, /if\(!eventId\)return/);
});

test('queued deletions find orphaned Google events by Fishyy task ID', () => {
  const flush = functionSource('flushGoogleDeletions');
  assert.match(flush, /fishyTaskId===item\.task_id/);
  assert.match(flush, /fishyImportId===item\.import_id/);
  assert.match(flush, /method:'DELETE'/);
  assert.match(flush, /remaining\.push\(item\)/);
  assert.match(flush, /setSetting\('google_pending_deletes',remaining\)/);
});

test('imported tasks and Google events carry an explicit calendar owner', () => {
  const confirm = functionSource('confirmImport');
  const googleEvent = functionSource('taskToGoogleEvent');
  assert.match(confirm, /source_calendar_id:importId/);
  assert.match(googleEvent, /fishyImportId:t\.import_id/);
});

test('connected calendar deletion flushes Google removals immediately', () => {
  const remove = functionSource('deleteImport');
  assert.match(remove, /googleConnected\(\)/);
  assert.match(remove, /await flushGoogleDeletions\(\)/);
  assert.match(remove, /deleted from Fishyy and Google Calendar/);
});

test('tasks left behind by an already deleted calendar are cleaned on startup', () => {
  const cleanup = functionSource('cleanupOrphanedImportedTasks');
  assert.match(cleanup, /t\.import_id\?!importIds\.has\(t\.import_id\)/);
  assert.match(cleanup, /queueGoogleDeletion\(t\)/);
  assert.match(cleanup, /del\('tasks',t\.id\)/);
  assert.match(cleanup, /rebuildPastScores/);
  assert.match(source, /const cleaned=await cleanupOrphanedImportedTasks\(\)/);
});

test('local edits start sync immediately and queue a follow-up during an active sync', () => {
  const googleSync = {busy:false, deleting:false, pending:false, retryAt:0};
  let passes = 0;
  const context = vm.createContext({
    googleSync, googleConnected:()=>true, setting:()=>true,
    syncGoogleCalendar:()=>{ passes++; googleSync.busy=true; googleSync.pending=false; }
  });
  vm.runInContext(functionSource('queueGoogleSync'), context);
  context.queueGoogleSync();
  assert.equal(passes, 1);
  context.queueGoogleSync();
  assert.equal(passes, 1);
  assert.equal(googleSync.pending, true);
});

test('automatic Google checks run every five seconds while the tab is visible', () => {
  const document = {hidden:false};
  let tick, delay, checks = 0;
  const context = vm.createContext({
    document, googleSync:{busy:false}, googleConnected:()=>true,
    clearInterval:()=>{}, setInterval:(fn, ms)=>{tick=fn;delay=ms;},
    queueGoogleSync:()=>checks++
  });
  const interval = source.match(/const GOOGLE_POLL_MS = \d+;/)[0];
  vm.runInContext(interval + functionSource('startGoogleAutoSync'), context);
  context.startGoogleAutoSync();
  assert.equal(delay, 5000);
  tick();
  document.hidden = true;
  tick();
  assert.equal(checks, 1);
});

test('a queued edit starts another sync as soon as the active request finishes', async () => {
  const googleSync = {busy:false, deleting:false, pending:false, retryAt:0};
  let finishListing;
  let checks = 0;
  const context = vm.createContext({
    googleSync, googleConnected:()=>true, flushGoogleDeletions:async()=>{},
    listFishyGoogleEvents:()=>{
      checks++;
      return checks===1 ? new Promise(resolve=>{finishListing=resolve;}) : Promise.resolve([]);
    },
    all:async()=>[], setSetting:async()=>{}, nowISO:()=>'', document:{getElementById:()=>null}
  });
  vm.runInContext('async ' + functionSource('syncGoogleCalendar'), context);
  const active = context.syncGoogleCalendar(false);
  await new Promise(setImmediate);
  await context.syncGoogleCalendar(false);
  assert.equal(checks, 1);
  finishListing([]);
  await active;
  await new Promise(setImmediate);
  assert.equal(checks, 2);
});

test('a Google response cannot overwrite an edit made during sync or restore a deleted task', async () => {
  let current = {id:'task', updated_at:'new', current_topic:'new local title'};
  const context = vm.createContext({
    db:{transaction:()=>{
      const read = {result:current};
      const tx = {objectStore:()=>({get:()=>read, put:task=>{current=task;}})};
      queueMicrotask(()=>{read.onsuccess();tx.oncomplete();});
      return tx;
    }}
  });
  vm.runInContext(functionSource('saveSyncedTask'), context);
  const old = {id:'task', updated_at:'old', current_topic:'old title', google_sync:{local_updated:'old'}};
  await context.saveSyncedTask(old, 'old', true);
  assert.equal(current.current_topic, 'new local title');
  assert.equal(current.google_sync.local_updated, 'old');
  current = undefined;
  await context.saveSyncedTask(old, 'old', true);
  assert.equal(current, undefined);
});

