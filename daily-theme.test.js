const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');

const source = fs.readFileSync(new URL('./index.html', `file://${__filename.replace(/\\/g, '/')}`), 'utf8');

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

function loadThemeHelpers() {
  const paletteStart = source.indexOf('const DAILY_PALETTES =');
  const paletteEnd = source.indexOf('\n];', paletteStart) + 3;
  const functions = ['dailyPaletteIndex', 'activeDailyPalette', 'hexToRgb', 'rgba'];
  const sandbox = vm.createContext({Date});
  vm.runInContext(`${source.slice(paletteStart, paletteEnd)}\n${functions.map(functionSource).join('\n')}\nthis.api={DAILY_PALETTES,${functions.join(',')}};`, sandbox);
  return sandbox.api;
}

test('uses a different coordinated palette on every consecutive day', () => {
  const {activeDailyPalette} = loadThemeHelpers();
  const names = Array.from({length:14}, (_, day) => activeDailyPalette(new Date(2026, 10, 1 + day)).name);
  assert.equal(new Set(names).size, 14);
});

test('daily palette selection is deterministic for the same local date', () => {
  const {activeDailyPalette} = loadThemeHelpers();
  const morning = activeDailyPalette(new Date(2026, 10, 26, 8));
  const evening = activeDailyPalette(new Date(2026, 10, 26, 23, 59));
  assert.deepEqual(morning, evening);
});

test('all palettes define the complete visual colour contract', () => {
  const {DAILY_PALETTES} = loadThemeHelpers();
  const required = ['name','bg','surface','text','dim','muted','accent','accent2','danger'];
  for (const palette of DAILY_PALETTES) {
    assert.deepEqual(Object.keys(palette), required);
    for (const key of required.slice(1)) assert.match(palette[key], /^#[0-9a-f]{6}$/i);
  }
});
