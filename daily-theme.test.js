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

test('daily backgrounds stay light and palette text stays readable', () => {
  const {DAILY_PALETTES, hexToRgb} = loadThemeHelpers();
  function luminance(hex) {
    const {r, g, b} = hexToRgb(hex);
    const linear = [r, g, b].map(value => {
      const channel = value / 255;
      return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
    });
    return 0.2126 * linear[0] + 0.7152 * linear[1] + 0.0722 * linear[2];
  }
  for (const palette of DAILY_PALETTES) {
    for (const background of ['bg', 'surface']) {
      const light = luminance(palette[background]);
      assert.ok(light >= 0.75, `${palette.name} ${background} should be light`);
      for (const foreground of ['text', 'dim', 'muted', 'accent', 'danger']) {
        const contrast = (light + 0.05) / (luminance(palette[foreground]) + 0.05);
        assert.ok(contrast >= 4.5, `${palette.name} ${foreground} on ${background}: ${contrast.toFixed(2)}:1`);
      }
    }
    const buttonContrast = (luminance(palette.accent2) + 0.05) / (luminance(palette.text) + 0.05);
    assert.ok(buttonContrast >= 4.5, `${palette.name} primary button: ${buttonContrast.toFixed(2)}:1`);
  }
});
