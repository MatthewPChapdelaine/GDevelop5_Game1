(function (root, factory) {
  const core = factory();
  if (typeof module === 'object' && module.exports) module.exports = core;
  root.CounterplotCore = core;
})(globalThis, function () {
  'use strict';

  const STAT_NAMES = ['credibility', 'composure', 'trust'];
  const DEFAULT_STATS = { credibility: 100, composure: 100, trust: 70 };
  const PATH_STATES = ['seed', 'corroborate', 'bait', 'detonate'];

  function clone(value) {
    return JSON.parse(JSON.stringify(value));
  }

  function clamp(value, min, max) {
    return Math.max(min, Math.min(max, value));
  }

  function phaseForBeats(beatsLeft) {
    if (beatsLeft >= 16) return 'arrival';
    if (beatsLeft >= 9) return 'mingling';
    if (beatsLeft >= 3) return 'intermission';
    return 'toast';
  }

  function createGameState(options) {
    const input = options || {};
    if (!Array.isArray(input.paths)) throw new TypeError('paths must be an array');
    if (!input.cast || typeof input.cast !== 'object' || Array.isArray(input.cast)) {
      throw new TypeError('cast must be an NPC map');
    }
    const beatsLeft = input.beatsLeft === undefined ? 20 : input.beatsLeft;
    if (!Number.isInteger(beatsLeft) || beatsLeft < 0) {
      throw new RangeError('beatsLeft must be a non-negative integer');
    }

    const paths = clone(input.paths);
    const state = {
      paths,
      cast: clone(input.cast),
      clueText: clone(input.clueText || {}),
      heroStats: { ...DEFAULT_STATS, ...clone(input.heroStats || {}) },
      beatsLeft,
      initialBeats: beatsLeft,
      phase: phaseForBeats(beatsLeft),
      currentZone: input.currentZone || 'MainFloor',
      dialogueMode: input.dialogueMode || 'whisper',
      directorQueue: clone(input.directorQueue || []),
      clues: clone(input.clues || []),
      runLog: clone(input.runLog || []),
      synergyFlags: {
        obsessedPathIds: [],
        borrowedProxyAllyCorroborated: false,
        ...(clone(input.synergyFlags || {})),
      },
      outcome: null,
      ending: null,
    };

    for (const stat of STAT_NAMES) {
      if (!Number.isFinite(state.heroStats[stat])) throw new TypeError(`heroStats.${stat} must be a number`);
      state.heroStats[stat] = clamp(state.heroStats[stat], 0, 100);
    }
    for (const path of state.paths) {
      if (!path || typeof path.pathId !== 'string') throw new TypeError('every path must have a pathId');
      if (!PATH_STATES.includes(path.state)) throw new TypeError(`${path.pathId} has an invalid state`);
      if (!Number.isFinite(path.beatTimer)) throw new TypeError(`${path.pathId}.beatTimer must be a number`);
      path.contradictionsFound = countSatisfiedRules(state, path);
    }
    return state;
  }

  function findPath(state, pathId) {
    const path = state.paths.find(candidate => candidate.pathId === pathId);
    if (!path) throw new Error(`Unknown path: ${pathId}`);
    return path;
  }

  function findNpc(state, npcId) {
    const npc = state.cast[npcId];
    if (!npc) throw new Error(`Unknown NPC: ${npcId}`);
    return npc;
  }

  function isActive(state, pathId) {
    const path = state.paths.find(candidate => candidate.pathId === pathId);
    return Boolean(path && path.active && !path.busted);
  }

  function hasArbiterInVillainZone(state, path) {
    const villain = state.cast[path.villainId];
    return Boolean(villain && Object.values(state.cast).some(npc =>
      npc.role === 'Arbiter' && npc.zoneId === villain.zoneId
    ));
  }

  function countSatisfiedRules(state, path) {
    const rules = Array.isArray(path.contradictionRules) ? path.contradictionRules : [];
    let count = 0;
    const countedKeys = new Set();
    for (const rule of rules) {
      if (countedKeys.has(rule.claimKey)) continue;
      countedKeys.add(rule.claimKey);
      const clues = state.clues.filter(clue =>
        clue.pathId === path.pathId &&
        clue.claimKey === rule.claimKey &&
        Array.isArray(rule.sources) &&
        rule.sources.includes(clue.sourceNpc)
      );
      const sources = new Set(clues.map(clue => clue.sourceNpc));
      if (rule.type === 'proof' && sources.size > 0) count += 1;
      if (rule.type === 'mismatch' &&
          rule.sources.length >= 2 &&
          rule.sources.every(source => sources.has(source)) &&
          new Set(clues.map(clue => clue.valueId)).size >= 2) {
        count += 1;
      }
    }
    return count;
  }

  function refreshContradictions(state, path) {
    path.contradictionsFound = countSatisfiedRules(state, path);
    return path.contradictionsFound;
  }

  function appendLog(state, eventType, pathId, deltaCred, note, extra) {
    state.runLog.push({
      eventType,
      pathId,
      beat: state.initialBeats - state.beatsLeft,
      deltaCred: deltaCred || 0,
      note,
      ...(extra || {}),
    });
  }

  function applyStatChanges(state, changes) {
    const applied = {};
    for (const stat of STAT_NAMES) {
      const delta = changes[stat] || 0;
      const before = state.heroStats[stat];
      state.heroStats[stat] = clamp(before + delta, 0, 100);
      applied[stat] = state.heroStats[stat] - before;
    }
    return applied;
  }

  function setImmediateLoss(state) {
    if (state.heroStats.credibility <= 0) {
      state.outcome = 'loss';
      state.ending = 'credibility';
      return true;
    }
    if (state.heroStats.composure <= 0) {
      state.outcome = 'loss';
      state.ending = 'composure';
      return true;
    }
    return false;
  }

  function applyPathPenaltyInternal(state, path, trigger) {
    if (!path.active || path.busted || path.penaltyApplied) return;
    const penalty = path.penalty || {};

    if (penalty.trigger === 'heroLeavesCorridor') {
      if (trigger !== 'heroLeavesCorridor') return;
      path.penaltyApplied = true;
      const beats = Number.isInteger(penalty.beats) ? Math.max(0, penalty.beats) : 0;
      const startingBeats = state.beatsLeft;
      for (let i = 0; i < beats && state.beatsLeft > 0 && !state.outcome; i += 1) {
        tickBeatInternal(state);
      }
      const spentBeats = startingBeats - state.beatsLeft;
      appendLog(state, 'path_penalty', path.pathId, 0, `Spent ${spentBeats} beats in the corridor.`);
      return;
    }

    if (penalty.trigger === 'toast') {
      if (trigger !== 'toast') return;
      if (penalty.skipWhenPivotBlocked && path.pivotBlocked) {
        path.penaltyApplied = true;
        return;
      }
    } else if (trigger !== 'detonation' && trigger !== 'toast') {
      return;
    }

    path.penaltyApplied = true;
    const changes = {};
    for (const stat of STAT_NAMES) {
      if (Number.isFinite(penalty[stat])) changes[stat] = -penalty[stat];
    }
    const applied = applyStatChanges(state, changes);
    appendLog(
      state,
      'path_detonated',
      path.pathId,
      applied.credibility,
      `Detonated: ${path.pathId}.`,
      { deltaComposure: applied.composure, deltaTrust: applied.trust }
    );
  }

  function detonatePathInternal(state, path, trigger) {
    if (!path.active || path.busted || path.detonated) return;
    path.state = 'detonate';
    path.beatTimer = 0;
    path.detonated = true;
    applyPathPenaltyInternal(state, path, trigger || 'detonation');
  }

  function enqueueOnce(state, pathId) {
    if (!state.directorQueue.includes(pathId)) state.directorQueue.push(pathId);
  }

  function advancePathInternal(state, path, budget) {
    if (path.state === 'seed') {
      path.state = 'corroborate';
      path.beatTimer = 3;
      return 'advanced';
    }
    if (path.state === 'corroborate') {
      if (budget.baitUsed) return 'queued';
      path.state = 'bait';
      path.beatTimer = 2;
      budget.baitUsed = true;
      return 'advanced';
    }
    if (path.state === 'bait') {
      if (budget.detonateUsed) return 'queued';
      budget.detonateUsed = true;
      detonatePathInternal(state, path, 'detonation');
      return 'advanced';
    }
    throw new Error(`Cannot advance ${path.pathId} from state ${path.state}`);
  }

  function poisonCreditDrainIsDoubled(state) {
    return state.currentZone === 'Corridor' &&
      isActive(state, 'phantom_deadline') &&
      isActive(state, 'poisoned_credit');
  }

  function applyEndOfBeatSynergies(state) {
    const spouse = state.paths.find(path => path.pathId === 'phantom_spouse');
    if (isActive(state, 'borrowed_proxy') &&
        spouse && spouse.active && !spouse.busted &&
        spouse.state === 'bait' &&
        state.heroStats.trust < 30 &&
        !state.synergyFlags.borrowedProxyAllyCorroborated) {
      state.synergyFlags.borrowedProxyAllyCorroborated = true;
      spouse.allyCorroborated = true;
      appendLog(state, 'synergy_triggered', 'phantom_spouse', 0, 'An ally corroborated the spouse story.');
    }
  }

  function resolveEndingInternal(state) {
    if (state.outcome) return state;
    if (setImmediateLoss(state)) return state;
    if (state.beatsLeft > 0) return state;

    state.beatsLeft = 0;
    state.phase = 'toast';
    for (const path of state.paths) {
      if (!path.active || path.busted) continue;
      if (path.pathId === 'instability_frame' && path.pivotBlocked) continue;
      if (!path.detonated) detonatePathInternal(state, path, 'toast');
      else if (path.penalty && path.penalty.trigger === 'toast') {
        applyPathPenaltyInternal(state, path, 'toast');
      }
    }

    if (setImmediateLoss(state)) return state;
    const detonatedCount = state.paths.filter(path => path.active && path.detonated).length;
    if (detonatedCount >= 3) {
      state.outcome = 'loss';
      state.ending = 'collapse';
      return state;
    }
    const leadVillainPath = state.paths.find(path => path.pathId === 'phantom_spouse');
    if ((leadVillainPath && leadVillainPath.busted) || detonatedCount < 2) {
      state.outcome = 'win';
      state.ending = 'clean_victory';
    } else {
      state.outcome = 'win';
      state.ending = 'partial_survival';
    }
    return state;
  }

  function tickBeatInternal(state) {
    if (state.outcome) return state;
    if (state.beatsLeft <= 0) return resolveEndingInternal(state);

    state.beatsLeft = Math.max(0, state.beatsLeft - 1);
    state.phase = phaseForBeats(state.beatsLeft);
    const budget = { baitUsed: false, detonateUsed: false };
    const processed = new Set();

    if (state.directorQueue.length > 0) {
      const queuedPathId = state.directorQueue.shift();
      state.directorQueue = state.directorQueue.filter(id => id !== queuedPathId);
      const queuedPath = state.paths.find(path => path.pathId === queuedPathId);
      if (queuedPath && queuedPath.active && !queuedPath.busted && !queuedPath.detonated) {
        const previousState = queuedPath.state;
        const result = advancePathInternal(state, queuedPath, budget);
        if (result === 'queued') enqueueOnce(state, queuedPathId);
        if (previousState === 'corroborate' && result === 'advanced') budget.baitUsed = true;
        if (previousState === 'bait' && result === 'advanced') budget.detonateUsed = true;
        processed.add(queuedPathId);
      }
    }

    for (const path of state.paths) {
      if (!path.active || path.busted || path.detonated || processed.has(path.pathId)) continue;
      const drain = path.pathId === 'poisoned_credit' && poisonCreditDrainIsDoubled(state) ? 2 : 1;
      path.beatTimer -= drain;
      if (path.beatTimer > 0) continue;

      const result = advancePathInternal(state, path, budget);
      if (result === 'queued') enqueueOnce(state, path.pathId);
      processed.add(path.pathId);
    }

    applyEndOfBeatSynergies(state);
    if (state.beatsLeft <= 0) resolveEndingInternal(state);
    else setImmediateLoss(state);
    return state;
  }

  function advanceBeat(state, count) {
    const beats = count === undefined ? 1 : count;
    if (!Number.isInteger(beats) || beats < 0) throw new RangeError('beat count must be a non-negative integer');
    const next = clone(state);
    resolveEndingInternal(next);
    for (let i = 0; i < beats && next.beatsLeft > 0 && !next.outcome; i += 1) {
      tickBeatInternal(next);
    }
    return next;
  }

  function evaluateEnding(state) {
    const next = clone(state);
    return resolveEndingInternal(next);
  }

  function recordClue(state, pathId, sourceNpc, claimKey, valueId) {
    const next = clone(state);
    const path = findPath(next, pathId);
    findNpc(next, sourceNpc);
    if (typeof claimKey !== 'string' || !claimKey) throw new TypeError('claimKey must be a non-empty string');
    if (typeof valueId !== 'string' || typeof next.clueText[valueId] !== 'string') {
      throw new Error(`Unknown clue text ID: ${valueId}`);
    }
    const exists = next.clues.some(clue =>
      clue.pathId === pathId && clue.sourceNpc === sourceNpc && clue.claimKey === claimKey
    );
    if (exists) return next;

    next.clues.push({
      clueId: `${pathId}:${sourceNpc}:${claimKey}`,
      pathId,
      sourceNpc,
      claimKey,
      valueId,
      text: next.clueText[valueId],
    });
    refreshContradictions(next, path);
    return next;
  }

  function markQuestioned(state, npcId) {
    const next = clone(state);
    const npc = findNpc(next, npcId);
    npc.questionedCount = (Number.isInteger(npc.questionedCount) ? npc.questionedCount : 0) + 1;
    return next;
  }

  function blockPivot(state, pathId, sourceNpcId) {
    const next = clone(state);
    const path = findPath(next, pathId);
    path.pivotBlocked = true;
    if (sourceNpcId === path.decoyId && next.cast[sourceNpcId]) {
      next.cast[sourceNpcId].flipped = true;
    }
    return next;
  }

  function exposePath(state, pathId, options) {
    const next = clone(state);
    const path = findPath(next, pathId);
    const settings = options || {};
    if (!path.active) return { state: next, result: 'inactive' };
    if (path.busted) return { state: next, result: 'already_busted' };
    if (path.detonated) return { state: next, result: 'already_detonated' };

    const contradictionsFound = refreshContradictions(next, path);
    const needed = Number.isInteger(path.contradictionsNeeded) ? path.contradictionsNeeded : 0;
    let result;

    if (contradictionsFound >= needed) {
      const cleanBust = path.pivotBlocked ||
        ((settings.dialogueMode || next.dialogueMode) === 'whisper' && hasArbiterInVillainZone(next, path));
      if (cleanBust) {
        path.busted = true;
        const changes = applyStatChanges(next, { credibility: 10, composure: 15 });
        appendLog(next, 'clean_bust', pathId, changes.credibility, `Cleanly busted ${pathId}.`, {
          deltaComposure: changes.composure,
        });
        result = 'clean_bust';
      } else {
        const changes = applyStatChanges(next, { credibility: -10, composure: -15 });
        if (pathId === 'poisoned_credit' && isActive(next, 'instability_frame')) {
          const instability = next.paths.find(candidate => candidate.pathId === 'instability_frame');
          instability.rumorCounter = (instability.rumorCounter || 0) + 2;
          appendLog(next, 'synergy_triggered', 'instability_frame', 0, 'Poisoned Credit fed the instability rumor.');
        }
        appendLog(next, 'triggered_pivot', pathId, changes.credibility, path.pivotLine || `Triggered pivot on ${pathId}.`, {
          deltaComposure: changes.composure,
        });
        result = 'triggered_pivot';
      }
    } else if ((settings.dialogueMode || next.dialogueMode) === 'public') {
      const doubled = pathId === 'phantom_spouse' &&
        isActive(next, 'instability_frame');
      const composureLoss = doubled ? 20 : 10;
      const changes = applyStatChanges(next, { credibility: -20, composure: -composureLoss });
      if (doubled && !next.synergyFlags.obsessedPathIds.includes(pathId)) {
        next.synergyFlags.obsessedPathIds.push(pathId);
        appendLog(next, 'synergy_triggered', pathId, 0, 'Instability doubled the public accusation drain.');
      }
      appendLog(next, 'unbacked_accusation', pathId, changes.credibility, 'The public accusation was not supported.', {
        deltaComposure: changes.composure,
      });
      result = 'unbacked_accusation';
    } else {
      const changes = applyStatChanges(next, { composure: -5 });
      appendLog(next, 'unbacked_accusation', pathId, 0, 'The private accusation was not supported.', {
        deltaComposure: changes.composure,
      });
      result = 'private_misstep';
    }

    resolveEndingInternal(next);
    return { state: next, result };
  }

  function applyInstability(state, amount, options) {
    if (!Number.isFinite(amount) || amount < 0) throw new RangeError('instability amount must be non-negative');
    const next = clone(state);
    const settings = options || {};
    const doubled = settings.pathId === 'phantom_spouse' &&
      (settings.dialogueMode || next.dialogueMode) === 'public' &&
      isActive(next, 'instability_frame');
    const applied = applyStatChanges(next, { composure: -amount * (doubled ? 2 : 1) });
    appendLog(next, 'instability_hit', settings.pathId || '', 0, 'Composure lost to instability.', {
      deltaComposure: applied.composure,
    });
    if (doubled && !next.synergyFlags.obsessedPathIds.includes('phantom_spouse')) {
      next.synergyFlags.obsessedPathIds.push('phantom_spouse');
      appendLog(next, 'synergy_triggered', 'phantom_spouse', 0, 'Instability doubled the public drain.');
    }
    resolveEndingInternal(next);
    return next;
  }

  function triggerPathPenalty(state, pathId, trigger) {
    const next = clone(state);
    const path = findPath(next, pathId);
    applyPathPenaltyInternal(next, path, trigger);
    resolveEndingInternal(next);
    return next;
  }

  function leaveForCorridor(state) {
    const next = clone(state);
    const enteringCorridor = next.currentZone !== 'Corridor';
    next.currentZone = 'Corridor';
    if (enteringCorridor) {
      const deadline = next.paths.find(path => path.pathId === 'phantom_deadline');
      if (deadline) applyPathPenaltyInternal(next, deadline, 'heroLeavesCorridor');
    }
    resolveEndingInternal(next);
    return next;
  }

  return Object.freeze({
    advanceBeat,
    applyInstability,
    blockPivot,
    createGameState,
    evaluateEnding,
    exposePath,
    leaveForCorridor,
    markQuestioned,
    recordClue,
    triggerPathPenalty,
  });
});
