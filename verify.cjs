'use strict';

const assert = require('node:assert/strict');
const crypto = require('node:crypto');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const games = require('./dist/collection.js');
const releases = require('./releases.json');
const root = path.join(__dirname, 'dist');

function checkLocal(file) {
  assert(file.startsWith(root + path.sep), 'Outside the library: ' + file);
  const info = fs.lstatSync(file);
  assert(info.isFile() && info.size > 0, 'Missing or empty: ' + file);
}

function walk(dir) {
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  return entries.flatMap(entry => {
    const file = path.join(dir, entry.name);
    if (entry.isDirectory()) return walk(file);
    checkLocal(file);
    return [file];
  });
}

assert.equal(games.length, 17);
assert.equal(games[0].id, 'summit-snacks');
assert.deepEqual(games.filter(game => game.fresh), games.slice(0, 4));
assert.equal(games.filter(game => game.kind === 'Music maker').length, 1);
assert.equal(games.filter(game => game.cover.startsWith('covers/')).length, 14);
const readme = fs.readFileSync(path.join(__dirname, 'README.md'), 'utf8');
assert(readme.includes('Download all ' + games.length + ' titles'));
assert.deepEqual(Array.from(readme.matchAll(/<img [^>]*src="dist\/([^"]+)"/g), match => match[1]),
  games.filter(game => game.fresh).map(game => game.cover), 'README covers should match the latest releases');
assert.equal(new Set(games.map(g => g.title)).size, games.length);
assert.deepEqual(games.map(g => g.id).sort(), Object.keys(releases).sort());
assert.deepEqual([...new Set(games.map(g => g.category))].sort(),
  ['Arcade', 'Music', 'Mystery', 'Puzzles', 'Strategy']);

let bundled = 0;
for (const game of games) {
  const { id, title, kind, cover, description } = game;
  assert.match(id, /^[a-z-]+$/);
  assert(title && kind && description);
  checkLocal(path.join(root, cover));
  const dir = path.join(root, 'games', id);
  const release = releases[id];
  assert.equal(release.repository, 'https://github.com/FengyanWong/' + id);
  assert(readme.includes('| ' + game.category + ' | [' + title + '](' + release.repository + ') |'),
    'Check README category and link for ' + title);
  assert.match(release.commit, /^[0-9a-f]{40}$/);
  const html = fs.readFileSync(path.join(dir, 'index.html'), 'utf8');
  assert(html.includes('href="../../index.html"') && html.includes('src="../../return.js"'));
  const hashes = {};
  for (const file of walk(dir)) {
    const key = path.relative(dir, file).split(path.sep).join('/');
    hashes[key] = crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex');
    bundled++;
  }
  assert.deepEqual(hashes, release.bundledFiles, id + ' differs from the recorded release');
}

const files = walk(root);
for (const file of files) {
  if (file.endsWith('.js')) new vm.Script(fs.readFileSync(file, 'utf8'), {filename: file});
  if (!file.endsWith('.html') && !file.endsWith('.css')) continue;
  const source = fs.readFileSync(file, 'utf8');
  const attributes = file.endsWith('.css') ?
    /url\(\s*(?:"([^"]*)"|'([^']*)'|([^)]*))\s*\)/g : /(?:href|src)="([^"]+)"/g;
  for (const match of source.matchAll(attributes)) {
    const ref = (match[1] ?? match[2] ?? match[3]).trim();
    if (/^(https?:|data:|#)/.test(ref)) continue;
    checkLocal(path.resolve(path.dirname(file), ref.split(/[?#]/)[0]));
  }
}
console.log('Verified', games.length, 'titles,', bundled, 'bundled game files, and all local references.');
