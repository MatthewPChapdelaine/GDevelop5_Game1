'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const test = require('node:test');
const vm = require('node:vm');
const core = require('../src/core.js');
const pathData = require('../data/paths_data.json');
const roster = require('../data/11-cast-and-zones-roster.json');
const clueLookups = require('../data/14-dialogue-lookups.json');
const coreSource = fs.readFileSync(require.resolve('../src/core.js'), 'utf8');

const clueValues = {
  'phantom_spouse.pet_name.n2': 'psPetBiscuit',
  'phantom_spouse.pet_name.n6': 'psPetMarmalade',
  'phantom_spouse.honeymoon_city.n6': 'psCityParis',
  'phantom_spouse.honeymoon_city.n9': 'psCityVenice',
  'poisoned_credit.dispatch_timestamp.n3': 'pcDispatchTimestamp',
  'instability_frame.concern_source.n2': 'ifConcernSourceHallway',
  'instability_frame.concern_source.n3': 'ifConcernSourceVance',
  'instability_frame.concern_timing.n3': 'ifConcernTimingBefore',
  'instability_frame.concern_timing.n6': 'ifConcernTimingAfter',
};

function copy(value) {
  return JSON.parse(JSON.stringify(value));
}

function createState(overrides) {
  return core.createGameState({
    paths: copy(pathData.paths),
    cast: copy(roster.cast),
    clueText: copy(clueLookups.clues),
    ...overrides,
  });
}

function addPathClues(state, pathId) {
  const path = state.paths.find(candidate => candidate.pathId === pathId);
  for (const rule of path.contradictionRules) {
    for (const sourceNpc of rule.sources) {
      const valueId = clueValues[`${pathId}.${rule.claimKey}.${sourceNpc}`] || 'bpCanaryPhrase';
      state = core.recordClue(state, pathId, sourceNpc, rule.claimKey, valueId);
    }
  }
  return state;
}

test('core can be loaded as a browser script without Node globals', () => {
  const browserContext = {};
  vm.runInNewContext(coreSource, browserContext);
  assert.equal(typeof browserContext.CounterplotCore.advanceBeat, 'function');
});

test('a queued path advances only once in a beat', () => {
  const paths = [{
    pathId: 'queued_path',
    active: true,
    state: 'corroborate',
    beatTimer: 0,
    contradictionRules: [],
    penalty: {},
  }];
  const state = createState({
    paths,
    directorQueue: ['queued_path'],
    beatsLeft: 5,
  });

  const advanced = core.advanceBeat(state);
  const path = advanced.paths.find(candidate => candidate.pathId === 'queued_path');
  assert.equal(path.state, 'bait');
  assert.equal(path.beatTimer, 2);
  assert.deepEqual(advanced.directorQueue, []);
});

test('detonation and toast penalties are each applied at most once', () => {
  const paths = copy(pathData.paths);
  paths.find(path => path.pathId === 'phantom_spouse').busted = true;
  const credit = paths.find(path => path.pathId === 'poisoned_credit');
  credit.state = 'bait';
  credit.beatTimer = 1;
  const instability = paths.find(path => path.pathId === 'instability_frame');
  instability.beatTimer = 99;

  const state = createState({ paths, beatsLeft: 1 });
  const atToast = core.advanceBeat(state);
  const repeatedResolution = core.evaluateEnding(atToast);

  assert.equal(atToast.beatsLeft, 0);
  assert.equal(atToast.heroStats.credibility, 70);
  assert.equal(atToast.heroStats.composure, 80);
  assert.equal(atToast.paths.find(path => path.pathId === 'poisoned_credit').penaltyApplied, true);
  assert.equal(atToast.paths.find(path => path.pathId === 'instability_frame').penaltyApplied, true);
  assert.equal(repeatedResolution.heroStats.credibility, 70);
  assert.equal(repeatedResolution.heroStats.composure, 80);
});

test('a repeated clue from the same NPC and key is ignored', () => {
  const state = createState();
  const first = core.recordClue(
    state,
    'poisoned_credit',
    'n3',
    'dispatch_timestamp',
    'pcDispatchTimestamp'
  );
  const repeated = core.recordClue(
    first,
    'poisoned_credit',
    'n3',
    'dispatch_timestamp',
    'psPetBiscuit'
  );

  assert.equal(first.clues.length, 1);
  assert.equal(repeated.clues.length, 1);
  assert.equal(repeated.clues[0].valueId, 'pcDispatchTimestamp');
  assert.equal(repeated.paths.find(path => path.pathId === 'poisoned_credit').contradictionsFound, 1);
});

test('a multi-beat corridor cost clamps at Toast instead of passing it', () => {
  const paths = copy(pathData.paths);
  const deadline = paths.find(path => path.pathId === 'phantom_deadline');
  deadline.active = true;
  const state = createState({ paths, beatsLeft: 2 });

  const arrived = core.leaveForCorridor(state);

  assert.equal(arrived.currentZone, 'Corridor');
  assert.equal(arrived.beatsLeft, 0);
  assert.equal(arrived.phase, 'toast');
  assert.ok(arrived.outcome);
  assert.equal(arrived.beatsLeft >= 0, true);
});

test('immediate loss takes precedence over a clean-victory condition', () => {
  const paths = copy(pathData.paths);
  paths.find(path => path.pathId === 'phantom_spouse').busted = true;
  const state = createState({
    paths,
    beatsLeft: 0,
    heroStats: { credibility: 0, composure: 100, trust: 70 },
  });

  const ending = core.evaluateEnding(state);

  assert.equal(ending.outcome, 'loss');
  assert.equal(ending.ending, 'credibility');
});

test('every active path can be busted with its reachable contradictions and pivot block', () => {
  let state = createState();
  const activePathIds = state.paths.filter(path => path.active).map(path => path.pathId);

  for (const pathId of activePathIds) {
    state = addPathClues(state, pathId);
    const path = state.paths.find(candidate => candidate.pathId === pathId);
    state = core.blockPivot(state, pathId, path.decoyId);
    if (path.decoyId) assert.equal(state.cast[path.decoyId].flipped, true);
    const exposed = core.exposePath(state, pathId);
    state = exposed.state;
    assert.equal(exposed.result, 'clean_bust', `${pathId} should be cleanly exposed`);
    assert.equal(state.paths.find(path => path.pathId === pathId).busted, true);
    const statsAfterBust = copy(state.heroStats);
    const repeatedExpose = core.exposePath(state, pathId);
    assert.equal(repeatedExpose.result, 'already_busted');
    assert.deepEqual(repeatedExpose.state.heroStats, statsAfterBust);
  }
});

test('a whisper reveal needs an Arbiter in the Villain zone unless the pivot is blocked', () => {
  const supported = addPathClues(createState(), 'phantom_spouse');
  const clean = core.exposePath(supported, 'phantom_spouse');
  assert.equal(clean.result, 'clean_bust');

  const cast = copy(roster.cast);
  cast.j1.zoneId = 'Balcony';
  const unsupported = addPathClues(createState({ cast }), 'phantom_spouse');
  const pivot = core.exposePath(unsupported, 'phantom_spouse');
  assert.equal(pivot.result, 'triggered_pivot');
});

test('Hero stats clamp to the 0–100 range for both rewards and penalties', () => {
  const paths = copy(pathData.paths);
  paths.find(path => path.pathId === 'borrowed_proxy').active = true;
  let state = createState({
    paths,
    heroStats: { credibility: 95, composure: 95, trust: 10 },
  });
  state = addPathClues(state, 'phantom_spouse');
  state = core.blockPivot(state, 'phantom_spouse', 'n4');
  const cleanBust = core.exposePath(state, 'phantom_spouse');
  const afterReward = core.triggerPathPenalty(cleanBust.state, 'borrowed_proxy', 'detonation');

  assert.equal(afterReward.heroStats.credibility, 100);
  assert.equal(afterReward.heroStats.composure, 100);
  assert.equal(afterReward.heroStats.trust, 0);
});

test('a scripted run busting the lead villain and poisoned credit ends in Clean Victory', () => {
  let state = createState({ beatsLeft: 3 });
  for (const pathId of ['phantom_spouse', 'poisoned_credit']) {
    state = addPathClues(state, pathId);
    state = core.blockPivot(state, pathId, state.paths.find(path => path.pathId === pathId).decoyId);
    const exposed = core.exposePath(state, pathId);
    assert.equal(exposed.result, 'clean_bust');
    state = exposed.state;
  }

  const ending = core.advanceBeat(state, 3);
  assert.equal(ending.outcome, 'win');
  assert.equal(ending.ending, 'clean_victory');
});

test('the minimal poisoned-credit slice wins with one clue and a blocked pivot', () => {
  const path = pathData.paths.find(candidate => candidate.pathId === 'poisoned_credit');
  const cast = Object.fromEntries(
    ['v2', 'n3', 'j2'].map(npcId => [npcId, copy(roster.cast[npcId])])
  );
  let state = createState({ paths: [copy(path)], cast });

  state = core.recordClue(
    state,
    'poisoned_credit',
    'n3',
    'dispatch_timestamp',
    'pcDispatchTimestamp'
  );
  state = core.blockPivot(state, 'poisoned_credit');
  const exposed = core.exposePath(state, 'poisoned_credit');

  assert.equal(exposed.result, 'clean_bust');
  assert.equal(exposed.state.clues.length, 1);
  assert.equal(exposed.state.paths.find(candidate =>
    candidate.pathId === 'poisoned_credit'
  ).busted, true);

  const ending = core.advanceBeat(exposed.state, exposed.state.beatsLeft);
  assert.equal(ending.outcome, 'win');
  assert.equal(ending.ending, 'clean_victory');
});

test('doing nothing allows three paths to detonate and causes loss', () => {
  const state = createState({ beatsLeft: 20 });
  const ending = core.advanceBeat(state, 20);

  assert.equal(ending.beatsLeft, 0);
  assert.equal(ending.outcome, 'loss');
  assert.equal(ending.ending, 'collapse');
});

test('poisoned credit drains twice as fast in the corridor with phantom deadline active', () => {
  const paths = copy(pathData.paths);
  paths.find(path => path.pathId === 'phantom_deadline').active = true;
  paths.find(path => path.pathId === 'poisoned_credit').beatTimer = 4;
  const state = createState({ paths, currentZone: 'Corridor', beatsLeft: 10 });

  const advanced = core.advanceBeat(state);

  assert.equal(advanced.paths.find(path => path.pathId === 'poisoned_credit').beatTimer, 2);
});

test('a pivot block spares instability frame from its Toast penalty', () => {
  const paths = copy(pathData.paths);
  paths.find(path => path.pathId === 'phantom_spouse').busted = true;
  paths.find(path => path.pathId === 'poisoned_credit').busted = true;
  const instability = paths.find(path => path.pathId === 'instability_frame');
  instability.pivotBlocked = true;
  const state = createState({ paths, beatsLeft: 1 });

  const ending = core.advanceBeat(state);

  assert.equal(ending.heroStats.composure, 100);
  assert.equal(ending.paths.find(path => path.pathId === 'instability_frame').detonated, false);
  assert.equal(ending.paths.find(path => path.pathId === 'instability_frame').penaltyApplied, undefined);
});

test('an unbacked public spouse accusation doubles its composure drain with instability active', () => {
  const state = createState({ dialogueMode: 'public' });
  const exposed = core.exposePath(state, 'phantom_spouse');

  assert.equal(exposed.result, 'unbacked_accusation');
  assert.equal(exposed.state.heroStats.credibility, 80);
  assert.equal(exposed.state.heroStats.composure, 80);
  assert.deepEqual(exposed.state.synergyFlags.obsessedPathIds, ['phantom_spouse']);
});

test('an unblocked poisoned-credit pivot adds two to the instability rumor counter', () => {
  let state = addPathClues(createState({ dialogueMode: 'public' }), 'poisoned_credit');
  const exposed = core.exposePath(state, 'poisoned_credit');
  state = exposed.state;

  assert.equal(exposed.result, 'triggered_pivot');
  assert.equal(state.paths.find(path => path.pathId === 'instability_frame').rumorCounter, 2);
});

test('low trust with Borrowed Proxy active lets its synergy corroborate a bait spouse path', () => {
  const paths = copy(pathData.paths);
  paths.find(path => path.pathId === 'borrowed_proxy').active = true;
  paths.find(path => path.pathId === 'phantom_spouse').state = 'bait';
  const state = createState({
    paths,
    heroStats: { credibility: 100, composure: 100, trust: 20 },
    beatsLeft: 5,
  });

  const advanced = core.advanceBeat(state);

  assert.equal(advanced.synergyFlags.borrowedProxyAllyCorroborated, true);
  assert.equal(advanced.paths.find(path => path.pathId === 'phantom_spouse').allyCorroborated, true);
});
