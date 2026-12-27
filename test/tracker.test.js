'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const vm = require('node:vm');

const root = path.resolve(__dirname, '..');
const trackerHtml = fs.readFileSync(
  path.join(root, 'counterplot-interactive-architecture-sprint-tracker.html'),
  'utf8'
);
const browserData = require('../src/data.js');
const core = require('../src/core.js');
const inlineScript = Array.from(trackerHtml.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/g))
  .find(match => !/\bsrc\s*=/.test(match[1]))?.[2];

assert.ok(inlineScript, 'tracker should include its application script');

function createTrackerContext(storage) {
  const downloads = [];
  const objectUrls = new Map();
  const elements = new Map();
  const document = {
    addEventListener() {},
    getElementById(id) {
      if (!elements.has(id)) {
        elements.set(id, {
          style: {},
          classList: { add() {}, remove() {} },
          options: [],
          appendChild() {},
          click() {},
          remove() {},
        });
      }
      return elements.get(id);
    },
    createElement() {
      return {
        style: {},
        click() {
          this.blob = objectUrls.get(this.href);
          downloads.push(this);
        },
        remove() {},
      };
    },
    body: { appendChild() {} },
  };
  const context = {
    Blob,
    CounterplotCore: core,
    CounterplotData: browserData,
    Date,
    Map,
    Object,
    URL: {
      createObjectURL(blob) {
        const url = `blob:test-${downloads.length}-${blob.size}`;
        objectUrls.set(url, blob);
        return url;
      },
      revokeObjectURL(url) { objectUrls.delete(url); },
    },
    document,
    localStorage: storage,
    setTimeout(callback) { callback(); },
  };
  context.window = context;
  vm.runInNewContext(inlineScript, context, { filename: 'tracker-inline.js' });
  return { context, downloads, elements };
}

function createStorage() {
  const values = new Map();
  return {
    getItem(key) { return values.has(key) ? values.get(key) : null; },
    setItem(key, value) { values.set(key, String(value)); },
  };
}

function assertDtcgColors(value) {
  if (Array.isArray(value)) {
    value.forEach(assertDtcgColors);
    return;
  }
  if (!value || typeof value !== 'object') return;

  if (value.$type === 'color') {
    if (typeof value.$value === 'string') {
      assert.match(value.$value, /^\{.+\}$/);
    } else {
      assert.equal(value.$value.colorSpace, 'srgb');
      assert.equal(value.$value.components.length, 3);
      assert.match(value.$value.hex, /^#[0-9a-f]{6}$/i);
      const channels = value.$value.hex.slice(1).match(/.{2}/g).map(byte => parseInt(byte, 16) / 255);
      value.$value.components.forEach((component, index) => {
        assert.ok(component >= 0 && component <= 1);
        assert.ok(Math.abs(component - channels[index]) < 1e-12);
      });
    }
  }

  Object.values(value).forEach(assertDtcgColors);
}

test('tracker loads local scripts and generated data matches source JSON', () => {
  assert.match(trackerHtml, /<script src="src\/data\.js"><\/script>/);
  assert.match(trackerHtml, /<script src="src\/core\.js"><\/script>/);
  assert.deepEqual(browserData.paths, JSON.parse(
    fs.readFileSync(path.join(root, 'data/paths_data.json'), 'utf8')
  ).paths);
  assert.deepEqual(browserData.roster, JSON.parse(
    fs.readFileSync(path.join(root, 'data/11-cast-and-zones-roster.json'), 'utf8')
  ));
  assert.deepEqual(browserData.dialogue, JSON.parse(
    fs.readFileSync(path.join(root, 'data/12-counterplot-dialogue-starter.json'), 'utf8')
  ));
  assert.deepEqual(browserData.designTokens, JSON.parse(
    fs.readFileSync(path.join(root, 'data/13-design-tokens.tokens.json'), 'utf8')
  ));
  assert.deepEqual(browserData.lookups, JSON.parse(
    fs.readFileSync(path.join(root, 'data/14-dialogue-lookups.json'), 'utf8')
  ));
  assertDtcgColors(browserData.designTokens);
  assert.doesNotMatch(trackerHtml, /notebookAppApi|fetch\s*\(/);
});

test('simulator records real clues and resolves exposes through the shared core', () => {
  const { context, elements } = createTrackerContext(createStorage());
  context.simFindContradiction('poisoned_credit');
  assert.match(elements.get('sim-paths-container').innerHTML, /Contradictions: 1\/1/);

  context.simExposePath('poisoned_credit');
  assert.match(elements.get('sim-paths-container').innerHTML, /BUSTED/);
  assert.equal(elements.get('sim-cred').textContent, 100);
});

test('local task progress survives a reload and both exports create downloads', async () => {
  const storage = createStorage();
  const first = createTrackerContext(storage);
  first.context.toggleSprintTask(1, 's1-t1');

  const second = createTrackerContext(storage);
  second.context.loadSavedState();
  second.context.exportWorkspacePlan();
  second.context.exportDtcgTokens();

  assert.equal(second.downloads.length, 2);
  assert.equal(second.downloads[0].download, 'counterplot-architecture-sprint-plan.json');
  assert.equal(second.downloads[1].download, 'counterplot-gala-evening.tokens.json');

  const plan = JSON.parse(await second.downloads[0].blob.text());
  assert.equal(plan.sprints[0].tasks[0].done, true);
  const tokens = await second.downloads[1].blob.text();
  assert.doesNotThrow(() => JSON.parse(tokens));
  assert.equal(second.downloads[1].href.startsWith('blob:test-'), true);
});

test('localStorage failures are shown in the tracker status', () => {
  const storage = {
    getItem() { throw new Error('read blocked'); },
    setItem() { throw new Error('quota exceeded'); },
  };
  const { context, elements } = createTrackerContext(storage);

  context.loadSavedState();
  assert.match(elements.get('persistence-status-text').textContent, /State restore failed: read blocked/);
  context.persistState();
  assert.match(elements.get('persistence-status-text').textContent, /State save failed: quota exceeded/);
});
