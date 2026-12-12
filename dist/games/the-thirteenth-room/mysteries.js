(function(root) {
  'use strict';
  const colours = ['rose', 'blue', 'green', 'violet'];
  const objects = ['cat', 'palm', 'harp', 'gramophone'];
  const nights = [
    ['The first whisper', 'A key turned by itself at midnight. Then a small voice asked for a wake-up call.'],
    ['A waltz in the walls', 'The orchestra went home an hour ago. Someone is still keeping time.'],
    ['The midnight toast', 'A champagne flute floated through the ballroom and clinked against the chandelier.'],
    ['The runaway trolley', 'A silver trolley rolled uphill. One slice of lemon cake is missing.'],
    ['A bouquet of keys', 'All the keys at reception have sprouted little white flowers.'],
    ['The empty lift', 'The lift has been humming a tune between floors. It left a calling card.'],
    ['Tea for no one', 'A teacup spun three times on its saucer and rose into the air.'],
    ['The invisible guest', 'There is a new signature in the ledger, written in vanishing ink.'],
    ['Paper moon', 'Every napkin in the dining room has folded itself into a crescent moon.'],
    ['A very late arrival', 'A tiny suitcase arrived at the desk. There is a cloud of stars inside.'],
    ['The missing hour', 'Every clock in the hotel skipped an hour. Only the ghost knows where it went.'],
    ['One last bell', 'The little ghost has packed its trunks. Find it before the morning train departs.']
  ];
  const bit = n => 1 << (n - 1);
  const all = (1 << 13) - 1;
  const count = bits => {
    let total = 0;
    for (; bits; bits &= bits - 1) total++;
    return total;
  };
  const two = x => String(x).padStart(2, '0');

  // A stable integer stream so that a night can be replayed from its label.
  function randomFor(name) {
    let state = 2166136261;
    for (const ch of name) state = Math.imul(state ^ ch.charCodeAt(0), 16777619);
    return n => {
      state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
      return Math.floor((state / 4294967296) * n);
    };
  }

  function shuffle(list, rand) {
    const arr = list.slice();
    for (let i = arr.length - 1; i; i--) {
      const j = rand(i + 1);
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  }

  function buildDeck(rooms, difficulty) {
    const deck = new Map();

    function add(text, kind, values, predicate, advanced = false) {
      if (!difficulty && advanced) return;
      const mask = rooms.reduce((bits, r) => predicate(r) ? bits | bit(r.n) : bits, 0);
      const hits = count(mask);
      if (hits < 4 || hits > 11 || deck.has(mask)) return;
      deck.set(mask, {
        text,
        kind,
        values,
        mask,
        advanced
      });
    }
    add('The room number is even.', 'even', [], r => !(r.n % 2));
    add('The room number is odd.', 'odd', [], r => r.n % 2);
    add('The ghost is on one of the two lower floors.', 'low', [], r => r.floor <= 2);
    add('The ghost is on the third floor or in the penthouse.', 'high', [], r => r.floor >= 3);
    add('The room is in an outer column below the penthouse.', 'edge', [], r => r.col === 0 || r.col === 3, true);
    add('The room is in the middle two columns, or the penthouse.', 'inner', [], r => r.col > 0 && r.col < 3, true);
    for (let i = 1; i <= 3; i++) {
      add('The ghost is not on floor ' + i + '.', 'notFloor', [i], r => r.floor !== i);
    }
    for (let i = 0; i < 4; i++) {
      const obj = objects[i],
        colour = colours[i];
      add('The curtains are not ' + colour + '.', 'notColour', [i], r => r.c !== i);
      add('There is no ' + obj + ' in the room.', 'notObject', [i], r => r.o !== i);
      for (let j = i + 1; j < 4; j++) {
        add('The curtains are ' + colour + ' or ' + colours[j] + '.', 'colour', [i, j], r => r.c === i || r.c === j);
        add('The room has a ' + obj + ' or a ' + objects[j] + '.', 'object', [i, j], r => r.o === i || r.o === j);
      }
      for (const key of ['c', 'o']) {
        const match = key === 'c' ? colour + ' curtains' : 'a ' + obj;
        const neighbours = rooms.filter(r => r[key] === i);
        const nextTo = r => neighbours.some(a => a.floor === r.floor && Math.abs(a.col - r.col) === 1);
        const sameFloor = r => neighbours.some(a => a.floor === r.floor);
        add('A room immediately beside it has ' + match + '.', 'beside', [key, i], nextTo, true);
        add('No room immediately beside it has ' + match + '.', 'away', [key, i], r => !nextTo(r), true);
        add('At least one room on its floor has ' + match + '.', 'floor', [key, i], sameFloor, true);
        add('There is no room with ' + match + ' on its floor.', 'absent', [key, i], r => !sameFloor(r), true);
      }
      for (let j = 0; j < 4; j++) {
        add('It has ' + colour + ' curtains, a ' + objects[j] + ', or both.', 'either', [i, j],
          r => r.c === i || r.o === j, true);
      }
    }
    return [...deck.values()];
  }

  function remaining(clues) {
    return clues.reduce((bits, clue) => bits & clue.mask, all);
  }

  // Prefer a short proof that cannot lose even one clue. Every chosen witness
  // must eliminate a different alternative to the intended hiding place.
  function pick(deck, target, size, advanced, rand) {
    const options = deck.filter(c => c.mask & bit(target));
    for (let attempt = 0; attempt < 240; attempt++) {
      const clues = [];
      let current = all;
      for (const clue of shuffle(options, rand)) {
        const next = current & clue.mask;
        const left = size - clues.length - 1;
        if (next === current || count(next) <= left || (!left && count(next) !== 1)) continue;
        const trial = clues.concat(clue);
        if (!clues.every(c => remaining(trial.filter(k => k !== c)) !== next)) continue;
        clues.push(clue);
        current = next;
        if (clues.length === size) break;
      }
      if (clues.length === size && (!advanced || clues.some(c => c.advanced))) return clues;
    }
    return null;
  }

  function mystery(code) {
    const opening = /^night-\d+$/.test(code);
    const number = opening ? Number(code.slice(6)) : 0;
    const difficulty = !opening ? 2 : number <= 3 ? 0 : number <= 8 ? 1 : 2;
    const size = !opening ? 4 : number <= 5 ? 3 : number <= 10 ? 4 : 5;
    const rand = randomFor('hotel-lune-1/' + code);
    const title = opening ? nights[number - 1][0] : code.startsWith('daily-') ? 'Midnight special' : 'After hours';
    const intro = opening ? nights[number - 1][1] : nights[rand(nights.length)][1];
    for (let pass = 0; pass < 16; pass++) {
      const combos = shuffle(Array.from({
        length: 16
      }, (_, i) => i), rand).slice(0, 13);
      const rooms = combos.map((info, i) => ({
        n: i + 1,
        floor: 1 + Math.floor(i / 4),
        col: i === 12 ? 1.5 : i % 4,
        c: Math.floor(info / 4),
        o: info % 4
      }));
      const deck = buildDeck(rooms, difficulty);
      // Vary the hiding place across the campaign, including the penthouse.
      const choices = shuffle(rooms.map(r => r.n), rand);
      const target = opening ? [7, 2, 11, 5, 1, 13, 9, 8, 3, 10, 12, 4][number - 1] : choices[0];
      const clues = pick(deck, target, size, difficulty > 0, rand);
      if (clues) return {
        code,
        number,
        title,
        intro,
        rooms,
        clues,
        target
      };
    }
    // Bounded generation for any custom seed. The first night is certified.
    if (opening) throw new Error('Invalid night ' + code);
    return {
      ...mystery('night-8'),
      code,
      number,
      title,
      intro
    };
  }
  const api = {
    colours,
    objects,
    nights,
    two,
    bit,
    all,
    count,
    mystery,
    remaining
  };
  if (typeof module !== 'undefined') module.exports = api;
  else root.Hotel = api;
})(globalThis);
