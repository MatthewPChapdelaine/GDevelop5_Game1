#!/usr/bin/env node
'use strict';

const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const dataDir = path.join(root, 'data');
const dialogueErrors = [];
const dataErrors = [];

function readJson(fileName, errors) {
  const filePath = path.join(dataDir, fileName);
  try {
    return JSON.parse(fs.readFileSync(filePath, 'utf8'));
  } catch (error) {
    errors.push(`${path.relative(root, filePath)}: ${error.message}`);
    return null;
  }
}

function tokenizeCommand(command) {
  const tokens = command.match(/"[^"]*"|'[^']*'|\S+/g) || [];
  return tokens.map(token => token.replace(/^["']|["']$/g, ''));
}

const pathData = readJson('paths_data.json', dataErrors);
const roster = readJson('11-cast-and-zones-roster.json', dataErrors);
const dialogue = readJson('12-counterplot-dialogue-starter.json', dataErrors);
const tokenData = readJson('13-design-tokens.tokens.json', dataErrors);
const dialogueLookups = readJson('14-dialogue-lookups.json', dataErrors);

if (pathData && (!Array.isArray(pathData.paths) || pathData.paths.length === 0)) {
  dataErrors.push('data/paths_data.json: expected a non-empty paths array');
}
if (roster && (!roster.cast || typeof roster.cast !== 'object' || !Array.isArray(roster.zones))) {
  dataErrors.push('data/11-cast-and-zones-roster.json: expected cast map and zones array');
}
if (dialogue && !Array.isArray(dialogue)) {
  dataErrors.push('data/12-counterplot-dialogue-starter.json: expected a dialogue node array');
}
if (tokenData && (typeof tokenData !== 'object' || Array.isArray(tokenData))) {
  dataErrors.push('data/13-design-tokens.tokens.json: expected a token object');
}
if (dialogueLookups &&
    (!dialogueLookups.clues || typeof dialogueLookups.clues !== 'object' || Array.isArray(dialogueLookups.clues))) {
  dataErrors.push('data/14-dialogue-lookups.json: expected a clue text lookup map');
}

const paths = pathData && Array.isArray(pathData.paths) ? pathData.paths : [];
const cast = roster && roster.cast && typeof roster.cast === 'object' ? roster.cast : {};
const zones = new Set((roster && Array.isArray(roster.zones) ? roster.zones : []).map(zone => zone.zoneId));
const pathIds = new Set();
const npcIds = new Set(Object.keys(cast));
const clueValueIds = new Set(
  dialogueLookups && dialogueLookups.clues && typeof dialogueLookups.clues === 'object'
    ? Object.keys(dialogueLookups.clues)
    : []
);

for (const pathEntry of paths) {
  if (!pathEntry || typeof pathEntry.pathId !== 'string' || !pathEntry.pathId) {
    dataErrors.push('data/paths_data.json: every path must have a pathId');
    continue;
  }
  if (pathIds.has(pathEntry.pathId)) dataErrors.push(`data/paths_data.json: duplicate pathId ${pathEntry.pathId}`);
  pathIds.add(pathEntry.pathId);

  const referencedNpcs = [
    pathEntry.villainId,
    pathEntry.decoyId,
    ...(Array.isArray(pathEntry.accomplices) ? pathEntry.accomplices : []),
  ];
  for (const npcId of referencedNpcs) {
    if (npcId && !npcIds.has(npcId)) {
      dataErrors.push(`data/paths_data.json: ${pathEntry.pathId} references unknown NPC ${npcId}`);
    }
  }

  if (!Array.isArray(pathEntry.contradictionRules) ||
      !pathEntry.penalty || typeof pathEntry.penalty !== 'object' || Array.isArray(pathEntry.penalty)) {
    dataErrors.push(`data/paths_data.json: ${pathEntry.pathId} needs contradictionRules and penalty`);
    continue;
  }
  for (const rule of pathEntry.contradictionRules) {
    if (!rule || typeof rule.claimKey !== 'string' ||
        !['mismatch', 'proof'].includes(rule.type) || !Array.isArray(rule.sources)) {
      dataErrors.push(`data/paths_data.json: invalid contradiction rule in ${pathEntry.pathId}`);
      continue;
    }
    for (const npcId of rule.sources) {
      if (!npcIds.has(npcId)) {
        dataErrors.push(`data/paths_data.json: ${pathEntry.pathId} rule ${rule.claimKey} references unknown NPC ${npcId}`);
      }
    }
  }
}

for (const [npcId, npc] of Object.entries(cast)) {
  if (!npc || typeof npc !== 'object' || !zones.has(npc.zoneId)) {
    dataErrors.push(`data/11-cast-and-zones-roster.json: ${npcId} has an unknown zone`);
  }
  if (!npc || typeof npc.dialogueBranch !== 'string') {
    dataErrors.push(`data/11-cast-and-zones-roster.json: ${npcId} needs a dialogueBranch`);
  }
}

const nodes = Array.isArray(dialogue) ? dialogue : [];
const nodeByTitle = new Map();
for (const node of nodes) {
  if (!node || typeof node.title !== 'string' || !/^[A-Za-z0-9]+$/.test(node.title)) {
    dialogueErrors.push(`Dialogue node has invalid title: ${node && node.title}`);
    continue;
  }
  if (nodeByTitle.has(node.title)) dialogueErrors.push(`Duplicate dialogue node title ${node.title}`);
  nodeByTitle.set(node.title, node);
}

const commandArities = new Map([
  ['setSpeaker', 1],
  ['markQuestioned', 1],
  ['recordClue', 4],
  ['blockPivot', 1],
  ['exposePath', 1],
  ['applyInstability', 1],
  ['advanceBeat', 1],
  ['endConversation', 0],
]);
const standardCommands = new Set(['if', 'else', 'elseif', 'endif', 'set', 'declare']);
const cluesByNode = new Map();

for (const node of nodes) {
  if (!node || typeof node.body !== 'string') continue;
  const title = node.title || '<invalid title>';
  const commandPattern = /<<\s*([^<>]*?)\s*>>/g;
  for (const match of node.body.matchAll(commandPattern)) {
    const rawCommand = match[1].trim();
    const tokens = tokenizeCommand(rawCommand);
    if (tokens.length === 0) continue;
    const [name, ...args] = tokens;
    if (standardCommands.has(name)) continue;
    if (!commandArities.has(name)) {
      dialogueErrors.push(`${title}: unknown dialogue command ${name}`);
      continue;
    }
    const rawArgs = rawCommand.slice(name.length).trim();
    if (/["']/.test(rawArgs)) {
      dialogueErrors.push(`${title}: ${name} uses quoted arguments; command values must be space-free IDs`);
    }
    if (args.length !== commandArities.get(name)) {
      dialogueErrors.push(`${title}: ${name} expects ${commandArities.get(name)} argument(s), got ${args.length}`);
    }

    if (name === 'setSpeaker' || name === 'markQuestioned') {
      if (args[0] && !npcIds.has(args[0])) dialogueErrors.push(`${title}: ${name} references unknown NPC ${args[0]}`);
    } else if (name === 'recordClue') {
      const [pathId, npcId, claimKey, valueId] = args;
      if (pathId && !pathIds.has(pathId)) dialogueErrors.push(`${title}: recordClue references unknown path ${pathId}`);
      if (npcId && !npcIds.has(npcId)) dialogueErrors.push(`${title}: recordClue references unknown NPC ${npcId}`);
      if (npcId && !new RegExp(`<<if\\s+\\$${npcId}Questioned\\s+is\\s+false>>`).test(node.body)) {
        dialogueErrors.push(`${title}: recordClue must be guarded by ${npcId}Questioned`);
      }
      if (npcId && !node.body.includes(`<<markQuestioned ${npcId}>>`)) {
        dialogueErrors.push(`${title}: recordClue must call markQuestioned for ${npcId}`);
      }
      if (valueId && !clueValueIds.has(valueId)) {
        dialogueErrors.push(`${title}: recordClue references unknown clue text ID ${valueId}`);
      }
      if (args.length === 4) {
        if (!cluesByNode.has(title)) cluesByNode.set(title, []);
        cluesByNode.get(title).push({ pathId, npcId, claimKey, valueId });
      }
    } else if (name === 'blockPivot' || name === 'exposePath') {
      if (args[0] && !pathIds.has(args[0])) dialogueErrors.push(`${title}: ${name} references unknown path ${args[0]}`);
    }
  }

  for (const link of node.body.matchAll(/\[\[([^\]|]+)\|([^\]]+)\]\]/g)) {
    const target = link[2].trim();
    if (!nodeByTitle.has(target)) dialogueErrors.push(`${title}: choice links to missing node ${target}`);
  }
}

const reachable = new Set();
const pending = [];
for (const [npcId, npc] of Object.entries(cast)) {
  if (!npc || typeof npc.dialogueBranch !== 'string') continue;
  if (!nodeByTitle.has(npc.dialogueBranch)) {
    dialogueErrors.push(`${npcId}: missing dialogue root ${npc.dialogueBranch}`);
  } else {
    pending.push(npc.dialogueBranch);
  }
}
while (pending.length > 0) {
  const title = pending.pop();
  if (reachable.has(title)) continue;
  reachable.add(title);
  const node = nodeByTitle.get(title);
  if (!node || typeof node.body !== 'string') continue;
  for (const link of node.body.matchAll(/\[\[([^\]|]+)\|([^\]]+)\]\]/g)) {
    const target = link[2].trim();
    if (nodeByTitle.has(target)) pending.push(target);
  }
}

const reachableClues = [];
for (const [title, clues] of cluesByNode) {
  if (reachable.has(title)) reachableClues.push(...clues);
}
for (const pathEntry of paths) {
  if (!pathEntry || !Array.isArray(pathEntry.contradictionRules)) continue;
  for (const rule of pathEntry.contradictionRules) {
    if (!rule || !Array.isArray(rule.sources)) continue;
    const matchingClues = reachableClues.filter(clue =>
      clue.pathId === pathEntry.pathId && clue.claimKey === rule.claimKey && rule.sources.includes(clue.npcId)
    );
    const reachableSources = new Set(matchingClues.map(clue => clue.npcId));
    const satisfied = rule.type === 'proof'
      ? reachableSources.size >= 1
      : rule.type === 'mismatch' &&
        rule.sources.length >= 2 &&
        rule.sources.every(npcId => reachableSources.has(npcId)) &&
        new Set(matchingClues.map(clue => clue.valueId)).size >= 2;
    if (!satisfied) {
      dialogueErrors.push(`${pathEntry.pathId}: ${rule.type} contradiction ${rule.claimKey} is not reachable from dialogue`);
    }
  }
}

if (dataErrors.length > 0) {
  console.error('Data errors:');
  for (const error of dataErrors) console.error(`- ${error}`);
}
if (dialogueErrors.length > 0) {
  console.error('Dialogue errors (to resolve in Phase 2):');
  for (const error of dialogueErrors) console.error(`- ${error}`);
}
if (dataErrors.length === 0 && dialogueErrors.length === 0) {
  console.log(`Validation passed: ${paths.length} paths, ${npcIds.size} NPCs, ${nodes.length} dialogue nodes.`);
}

if (dataErrors.length > 0 || dialogueErrors.length > 0) process.exitCode = 1;
