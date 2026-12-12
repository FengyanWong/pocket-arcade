(function (root) {
  'use strict';

  // Pointy-top hexes in axial coordinates. Cell 9 is the centre.
  const cells = [];
  for (let r = -2; r <= 2; r++) {
    for (let q = -2; q <= 2; q++) {
      if (Math.abs(q + r) > 2) continue;
      const column = q - Math.max(-2, -2 - r) + 1;
      cells.push({
        q, r, x: Math.sqrt(3) * (q + r / 2), y: 1.5 * r,
        label: String.fromCharCode(67 + r) + column
      });
    }
  }
  const adjacent = cells.map(a => cells.flatMap((b, j) => {
    const u = b.q - a.q, v = b.r - a.r;
    return Math.max(Math.abs(u), Math.abs(v), Math.abs(u + v)) === 1 ? [j] : [];
  }));
  const rim = cells.map((c, i) => i).filter(i => adjacent[i].length < 6)
    .sort((i, j) => Math.atan2(cells[i].y, cells[i].x) - Math.atan2(cells[j].y, cells[j].x));
  const names = ['Grass', 'Poppies', 'Daisies', 'Lavender', 'Hive'];
  const rounds = 16;
  const goals = [35, 50, 65];

  function random(seed) {
    let n = 2166136261;
    for (const c of String(seed)) n = Math.imul(n ^ c.charCodeAt(0), 16777619);
    return function (size) {
      n = (n + 0x6D2B79F5) | 0;
      let t = Math.imul(n ^ n >>> 15, 1 | n);
      t ^= t + Math.imul(t ^ t >>> 7, t | 61);
      return Math.floor(((t ^ t >>> 14) >>> 0) / 4294967296 * size);
    };
  }

  function start(seed) {
    const rand = random('Hills:v1:' + seed);
    const bag = [1, 2, 3].flatMap(t => Array(5).fill(t));
    const board = Array(19).fill(0);
    const first = rand(12), second = (first + 4 + rand(5)) % 12;
    board[9] = 4;
    board[rim[first]] = bag.splice(rand(15), 1)[0];
    const different = bag.filter(t => t !== board[rim[first]]);
    const flower = different[rand(different.length)];
    board[rim[second]] = bag.splice(bag.indexOf(flower), 1)[0];
    bag.push(4, 4, 4);
    for (let i = bag.length - 1; i > 0; i--) {
      const j = rand(i + 1);
      [bag[i], bag[j]] = [bag[j], bag[i]];
    }
    return {board, bag};
  }

  // Only show a second copy after its identical predecessor is played.
  const hand = state => Array.from(new Set(state.bag)).slice(0, 3);

  function place(state, tile, at) {
    if (!hand(state).includes(tile) || !Number.isInteger(at) || state.board[at] !== 0) {
      throw new Error('That tile or meadow is unavailable.');
    }
    const board = state.board.slice(), bag = state.bag.slice();
    board[at] = tile;
    bag.splice(bag.indexOf(tile), 1);
    return {board, bag};
  }

  // Visit each shared edge once. A hive can earn its variety bonus only once.
  function score(board) {
    let pairs = 0, visits = 0;
    const full = [];
    board.forEach((type, i) => {
      if (!type) return;
      const flowers = new Set();
      for (const j of adjacent[i]) {
        const other = board[j];
        if (other === 0 || other === 4) continue;
        if (type === 4) {
          visits++;
          flowers.add(other);
        } else if (type === other && i < j) pairs++;
      }
      if (flowers.size === 3) full.push(i);
    });
    return {pairs, visits, full, total: pairs + visits * 2 + full.length * 5};
  }

  const replay = (seed, moves) => moves.reduce((s, m) => place(s, m[0], m[1]), start(seed));
  const api = {start, score, place, hand, replay, cells, adjacent, names, rounds, goals};
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.Hills = api;
})(globalThis);
