/* One deterministic synth and mixer are shared by the browser and WAV export. */
(function (root) {
  'use strict';
  const rate = 44100;
  const steps = 16;
  const voices = ['C5', 'A4', 'G4', 'E4', 'D4', 'C4', 'Tick', 'Kick'];
  const presets = [
    ['Marigold walk', 104, ['.......x......x.', '.....x...x......', '...x......x.x...', '.x..x......x....', '..x.....x....x..', 'x.....x........x', '..x...x...x...x.', 'x...x..xx...x...']],
    ['Morning dew', 82, ['...x.....x.....x', '..x...x....x....', '.x......x....x..', 'x....x....x...x.', '....x.......x...', 'x.......x.......', '...x...x...x...x', 'x.....x.x.....x.']],
    ['Honeycomb', 124, ['......x......x..', '...x....x.....x.', '.x..x......x....', '..x...x..x...x..', '.....x....x....x', 'x...x...x...x...', '..xx..x...xx..x.', 'x..xx...x..xx...']],
    ['Quiet pond', 72, ['.............x..', '..........x.....', '....x.......x...', '..x.....x.......', '......x........x', 'x.......x.......', '......x.......x.', 'x.......x.......']]
  ];
  function random(seed) {
    let state = seed >>> 0;
    return () => {
      state = (Math.imul(1664525, state) + 1013904223) >>> 0;
      return state / 4294967296;
    };
  }
  function valid(song) {
    return !!song && Number.isInteger(song.seed) && song.seed > 0 && song.seed <= 9999 &&
      Number.isInteger(song.bpm) && song.bpm >= 60 && song.bpm <= 144 &&
      Array.isArray(song.rows) && song.rows.length === voices.length &&
      song.rows.every(n => Number.isInteger(n) && n >= 0 && n <= 65535);
  }
  function garden(seed) {
    if (!Number.isInteger(seed) || seed < 1 || seed > 9999) throw RangeError('Unknown seed');
    if (seed <= presets.length) {
      const [, bpm, grid] = presets[seed - 1];
      const rows = grid.map(line => Array.from(line).reduce((mask, cell, i) =>
        cell === 'x' ? mask | (1 << i) : mask, 0));
      return { seed, bpm, rows };
    }
    const rnd = random(seed * 997);
    const rows = Array(8).fill(0);
    const bpm = 76 + Math.floor(rnd() * 55);
    const note = (row, i) => rows[row] |= 1 << i;
    let pitch = 3;
    const phrase = [];
    for (let i = 0; i < 8; i++) {
      pitch += Math.floor(rnd() * 5) - 2;
      pitch = Math.min(5, Math.max(0, pitch));
      phrase.push(i && rnd() < 0.18 ? -1 : pitch);
    }
    for (let i = 0; i < steps; i++) {
      let row = phrase[i % 8];
      if (i >= 8 && rnd() < 0.5) row = Math.max(0, Math.min(5, row + (rnd() > 0.5 ? 1 : -1)));
      if (row >= 0 && i !== 15) note(i === 14 ? 3 : row, i);
      if (!(i % 4)) note(i === 4 ? 4 : 5, i);
      if (i % 4 === 2 || (i % 2 && rnd() < 0.24)) note(6, i);
      if (!(i % 8) || (i % 4 === 0 && rnd() < 0.65) || (i % 4 === 3 && rnd() < 0.2)) note(7, i);
    }
    return { seed, bpm, rows };
  }
  function title(seed) {
    const adjectives = ['Blushing', 'Velvet', 'Misty', 'Dancing', 'Mellow', 'Golden', 'Drowsy', 'Summer', 'Wild', 'Autumn'];
    const flowers = ['cosmos', 'lupin', 'daisy', 'poppy', 'violet', 'aster', 'iris', 'lily', 'clover', 'freesia'];
    return presets[seed - 1]?.[0] || adjectives[Math.floor(seed / 10) % 10] + ' ' + flowers[seed % 10];
  }
  function toggle(song, row, step) {
    const rows = song.rows.slice();
    rows[row] ^= 1 << step;
    return { ...song, rows };
  }

  const tau = 2 * Math.PI;
  const synth = [];
  function voice(row) {
    if (synth[row]) return synth[row];
    const length = row === 6 ? .13 : row === 7 ? .43 : .92;
    const samples = new Float32Array(Math.round(rate * length));
    const hz = [523.251, 440, 392, 329.628, 293.665, 261.626][row];
    const noise = random(22);
    let last = 0;
    for (let i = 0; i < samples.length; i++) {
      const t = i / rate;
      let sample;
      if (row === 7) {
        const phase = 56 * t + 2.8 * (1 - Math.exp(-42 * t));
        sample = .49 * Math.sin(tau * phase) * Math.exp(-13 * t);
      } else if (row === 6) {
        const white = noise() * 2 - 1;
        sample = (.093 * (white - last) + .08 * Math.sin(tau * 1700 * t)) * Math.exp(-44 * t);
        last = white;
      } else {
        const p = tau * hz * t;
        // Muted wooden attack, warm fundamental and a soft bell partial.
        sample = .24 * Math.sin(p) * Math.exp(-5.8 * t) +
          .07 * Math.sin(p * 2.002) * Math.exp(-10 * t) +
          .05 * Math.sin(p * 3.98) * Math.exp(-22 * t) +
          .029 * Math.sin(p * .5) * Math.exp(-4.5 * t);
      }
      samples[i] = sample * Math.min(1, t * 340, (length - t) * 45);
    }
    synth[row] = samples;
    return samples;
  }

  function render(song) {
    if (!valid(song)) throw TypeError('Invalid garden');
    const size = Math.round(steps * rate * 30 / song.bpm);
    const mix = new Float32Array(size);
    // Wrap tails and the dotted echo back to the start for a seamless loop.
    function put(samples, offset, gain) {
      let j = Math.round(offset * size / steps) % size;
      for (let i = 0; i < samples.length; i++) {
        mix[j] += gain * samples[i];
        if (++j === size) j = 0;
      }
    }
    song.rows.forEach((mask, row) => {
      const samples = voice(row);
      for (let step = 0; step < steps; step++) {
        if (!(mask & (1 << step))) continue;
        const pos = step + (step % 2 ? .045 : 0);
        put(samples, pos, step % 4 === 0 ? 1 : .87);
        if (row < 6) put(samples, pos + 1.5, .12);
      }
    });
    for (let i = 0; i < size; i++) mix[i] = Math.tanh(mix[i] * 1.15);
    return mix;
  }

  function wav(song) {
    const samples = render(song);
    const data = new DataView(new ArrayBuffer(44 + samples.length * 2));
    function chars(at, word) {
      for (let i = 0; i < word.length; i++) data.setUint8(at + i, word.charCodeAt(i));
    }
    const int = (i, n) => data.setUint32(i, n, true);
    const short = (i, n) => data.setInt16(i, n, true);
    chars(0, 'RIFF');
    int(4, data.byteLength - 8);
    chars(8, 'WAVEfmt ');
    int(16, 16);
    short(20, 1);
    short(22, 1);
    int(24, rate);
    int(28, rate * 2);
    short(32, 2);
    short(34, 16);
    chars(36, 'data');
    int(40, samples.length * 2);
    samples.forEach((sample, i) => short(44 + 2 * i, Math.round(sample * 32767)));
    return data.buffer;
  }
  const api = { voices, steps, rate, presets, garden, title, toggle, valid, render, voice, wav };
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.Garden = api;
})(globalThis);
