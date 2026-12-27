'use strict';

const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..');

function readJson(relativePath) {
  return JSON.parse(fs.readFileSync(path.join(root, relativePath), 'utf8'));
}

const data = {
  paths: readJson('data/paths_data.json').paths,
  roster: readJson('data/11-cast-and-zones-roster.json'),
  dialogue: readJson('data/12-counterplot-dialogue-starter.json'),
  designTokens: readJson('data/13-design-tokens.tokens.json'),
  lookups: readJson('data/14-dialogue-lookups.json'),
};
const output = `(function (root) {
  const data = ${JSON.stringify(data, null, 2)};
  if (typeof module === 'object' && module.exports) module.exports = data;
  root.CounterplotData = data;
})(globalThis);
`;

fs.writeFileSync(path.join(root, 'src/data.js'), output);
