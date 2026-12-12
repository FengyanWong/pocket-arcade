(function (root) {
  'use strict';

  const birds = [
    { name: 'Robin', note: 'C', hz: 523.25, pitch: [0, 4, -1, 0] },
    { name: 'Blue tit', note: 'D', hz: 587.33, pitch: [0, -3, 2, 0] },
    { name: 'Goldfinch', note: 'E', hz: 659.25, pitch: [0, 2, 4, 0] },
    { name: 'Jay', note: 'G', hz: 783.99, pitch: [0, 2, -2, 0] },
    { name: 'Wren', note: 'A', hz: 880, pitch: [0, -2, -4, 0] }
  ];

  // A chorus grows one note at a time. No consecutive unisons, so every
  // note is visually distinct even with sound and motion turned off.
  const rounds = 8;
  function song(seed) {
    let n = 2166136261;
    for (const ch of String(seed)) n = Math.imul(n ^ ch.charCodeAt(0), 16777619);
    function next(limit) {
      n = Math.imul(n, 1664525) + 1013904223;
      return Math.floor((n >>> 0) / 4294967296 * limit);
    }
    const order = [];
    for (let i = 0; i < rounds + 2; i++) {
      const pool = birds.map((_, id) => id).filter(id =>
        id !== order[i - 1] && (i > 2 || !order.includes(id)));
      order.push(pool[next(pool.length)]);
    }
    return order;
  }

  function create(seed, best = 0) {
    return { seed, best, notes: song(seed), round: 1, progress: 0, misses: 0,
      replays: 0, phase: 'ready', heard: [] };
  }
  function start(state) {
    if (state.phase === 'won' || state.phase === 'free') return;
    if (state.phase === 'answer') state.replays++;
    if (state.phase === 'passed') state.round++;
    state.progress = 0;
    state.heard = [];
    state.phase = 'listen';
    return state.notes.slice(0, state.round + 2);
  }
  function play(state, key) {
    if (state.phase !== 'answer' || !Number.isInteger(key) || !birds[key]) return;
    state.heard.push(key);
    if (state.notes[state.progress] !== key) {
      state.misses++;
      state.phase = 'missed';
      return;
    }
    state.progress++;
    if (state.progress === state.round + 2) {
      state.best = Math.max(state.best, state.round);
      state.phase = state.round === rounds ? 'won' : 'passed';
    }
  }
  const api = { birds, rounds, song, create, start, play };
  root.Chorus = api;
  if (typeof module !== 'undefined') module.exports = api;
})(globalThis);
