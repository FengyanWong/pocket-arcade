(function(root) {
  'use strict';

  const size = 9;
  const height = 6;
  const actions = ['x-', 'x+', 'y-', 'y+', 'cw', 'ccw'];
  const inverse = {
    'x-': 'x+',
    'x+': 'x-',
    'y-': 'y+',
    'y+': 'y-',
    cw: 'ccw',
    ccw: 'cw'
  };
  const woods = [
    ['Cherry', '#b66545'],
    ['Beech', '#d5a469'],
    ['Walnut', '#805039'],
    ['Oak', '#bc8752'],
    ['Maple', '#dfba82']
  ];
  // Profiles are drawn from the top down. Each has a continuous column (spine)
  // where a real, grounded front section can meet a perpendicular side section.
  const profiles = {
    cup: ['Teacup', 4, ['.#######.', '.#####.#.', '.#####.#.', '..######.', '...###...', '.#######.']],
    boat: ['Sailboat', 4, ['....#....', '...##.#..', '..###.##.', '.####.###', '.########', '..######.']],
    arch: ['Archway', 2, ['..#####..', '.#######.', '.###.###.', '.##...##.', '.##...##.', '.##...##.']],
    steps: ['Staircase', 7, ['.......#.', '......##.', '.....###.', '....####.', '..######.', '.#######.']],
    castle: ['Castle', 2, ['.##.#.##.', '.#######.', '..#####..', '..#####..', '..##.##..', '.###.###.']],
    pine: ['Pine', 4, ['....#....', '...###...', '..#####..', '...###...', '.#######.', '....#....']],
    boot: ['Boot', 3, ['..###....', '..###....', '..###....', '..#####..', '..######.', '.#######.']],
    chair: ['Chair', 2, ['.##......', '.##......', '.##......', '.######..', '.##..##..', '.##..##..']],
    tower: ['Lighthouse', 4, ['...###...', '..#####..', '...###...', '...###...', '..#####..',
      '.#######.']],
    glass: ['Hourglass', 4, ['.#######.', '..#####..', '....#....', '....#....', '..#####..', '.#######.']],
    fork: ['Fork', 4, ['..#.#.#..', '..#.#.#..', '..#.#.#..', '..#####..', '....#....', '....#....']],
    kettle: ['Kettle', 5, ['..####...', '..#..#...', '..######.', '.#######.', '.######..', '..####...']]
  };
  const studies = [
    ['teacup', 'cup', 'boat'],
    ['archway', 'arch', 'steps'],
    ['castle', 'castle', 'pine'],
    ['boot', 'boot', 'chair'],
    ['lighthouse', 'tower', 'glass'],
    ['fork', 'fork', 'kettle']
  ];
  const asInfo = ([id, first, second]) => ({
    id,
    frontName: profiles[first][0],
    sideName: profiles[second][0],
    title: profiles[first][0] + ' & ' + profiles[second][0]
  });
  const catalog = studies.map(asInfo);
  const key = (x, y, z) => x + ',' + y + ',' + z;

  function at(profile, column, z) {
    return profiles[profile][2][height - 1 - z][column] === '#';
  }

  function randomOf(seed) {
    let h = 2166136261;
    for (const c of seed) h = Math.imul(h ^ c.codePointAt(0), 16777619);
    return () => {
      h = (h + 0x6D2B79F5) | 0;
      let v = Math.imul(h ^ h >>> 15, 1 | h);
      v ^= v + Math.imul(v ^ v >>> 7, 61 | v);
      return ((v ^ v >>> 14) >>> 0) / 4294967296;
    };
  }

  function shuffle(values, random) {
    const out = [...values];
    for (let i = out.length - 1; i > 0; i--) {
      const j = Math.floor(random() * (i + 1));
      [out[i], out[j]] = [out[j], out[i]];
    }
    return out;
  }

  function rotate(x, y, r) {
    return [
      [x, y],
      [-y, x],
      [-x, -y],
      [y, -x]
    ][r];
  }

  function cells(puzzle, state, id) {
    const piece = puzzle.pieces.find(p => p.id === id);
    if (!piece || !state[id]) return [];
    const pose = state[id];
    return piece.cells.map(([x, y, z]) => {
      const [dx, dy] = rotate(x, y, pose.r);
      return [pose.x + dx, pose.y + dy, z];
    });
  }

  function validState(puzzle, state) {
    if (!state || typeof state !== 'object') return false;
    const occupied = new Set();
    for (const piece of puzzle.pieces) {
      const pose = state[piece.id];
      if (!pose || !Number.isInteger(pose.x) || !Number.isInteger(pose.y) || !Number.isInteger(pose.r) || pose
        .r < 0 || pose.r > 3) return false;
      for (const [x, y, z] of cells(puzzle, state, piece.id)) {
        const k = key(x, y, z);
        if (x < 0 || y < 0 || z < 0 || x >= puzzle.size || y >= puzzle.size || z >= puzzle.height || occupied
          .has(k)) return false;
        occupied.add(k);
      }
    }
    return true;
  }

  function stateKey(puzzle, state) {
    return puzzle.pieces.map(({
      id
    }) => [state[id].x, state[id].y, state[id].r].join(',')).join(';');
  }

  function move(puzzle, state, id, action) {
    if (!puzzle.pieces.some(p => p.id === id) || !actions.includes(action)) return null;
    const old = state[id];
    if (!old) return null;
    const pose = {
      ...old
    };
    if (action === 'cw') pose.r = (pose.r + 1) % 4;
    else if (action === 'ccw') pose.r = (pose.r + 3) % 4;
    else pose[action[0]] += action[1] === '+' ? 1 : -1;
    const next = {
      ...state,
      [id]: pose
    };
    if (!validState(puzzle, next)) return null;
    // A quarter turn that leaves the occupied cells identical is not a move.
    if (action === 'cw' || action === 'ccw') {
      const original = new Set(cells(puzzle, state, id).map(c => key(...c)));
      if (cells(puzzle, next, id).every(c => original.has(key(...c)))) return null;
    }
    return next;
  }
  const legal = (puzzle, state, id) => actions.filter(a => move(puzzle, state, id, a));

  function project(puzzle, state) {
    const create = () => Array.from({
      length: puzzle.height
    }, () => Array(puzzle.size).fill('0'));
    const front = create(),
      side = create();
    for (const {
        id
      }
      of puzzle.pieces)
      for (const [x, y, z] of cells(puzzle, state, id)) {
        front[puzzle.height - 1 - z][x] = '1';
        side[puzzle.height - 1 - z][y] = '1';
      }
    return {
      front: front.map(row => row.join('')),
      side: side.map(row => row.join(''))
    };
  }

  function compare(a, b) {
    let same = 0,
      union = 0;
    for (let i = 0; i < a.length; i++)
      for (let j = 0; j < a[i].length; j++) {
        if (a[i][j] === '1' || b[i][j] === '1') union++;
        if (a[i][j] === '1' && b[i][j] === '1') same++;
      }
    return same === union ? 100 : Math.min(99, Math.round(same / union * 100));
  }

  function match(puzzle, state) {
    const s = project(puzzle, state);
    const front = compare(s.front, puzzle.target.front),
      side = compare(s.side, puzzle.target.side);
    return {
      front,
      side,
      solved: front === 100 && side === 100
    };
  }

  // The opening sculpture uses five explicitly carved parts. The handle and
  // left bowl share the mast's depth; the two stepped sails meet the bowl edge-on.
  function cupParts() {
    const groups = [
      [],
      [],
      [],
      [],
      []
    ];
    const add = (i, x, y, z) => groups[i].push([x, y, z]);
    for (let z = 0; z < height; z++) {
      for (let x = 0; x < size; x++)
        if (at('cup', x, z)) add(x <= 3 ? 0 : x === 4 ? 2 : 1, x, 4, z);
      for (let y = 0; y < size; y++)
        if (y !== 4 && at('boat', y, z)) add(y < 4 ? 3 : 4, y < 4 ? 3 : 5, y, z);
    }
    return groups;
  }
  const neighbors = [
    [1, 0, 0],
    [-1, 0, 0],
    [0, 1, 0],
    [0, -1, 0],
    [0, 0, 1],
    [0, 0, -1]
  ];

  function sculpture(first, second, mirrorX, mirrorY, random) {
    const xa = profiles[first][1],
      ya = profiles[second][1];
    const voxels = [];
    for (let z = 0; z < height; z++)
      for (let y = 0; y < size; y++)
        for (let x = 0; x < size; x++) {
          if (!at(first, x, z) || !at(second, y, z)) continue;
          // Slightly thicken both panels where the two profiles allow it.
          if (x === xa || y === ya || x === xa + 1 || y === ya + 1) voxels.push([mirrorX ? size - 1 - x : x,
            mirrorY ? size - 1 - y : y, z
          ]);
        }
    const ground = shuffle(voxels.filter(c => c[2] === 0), random);
    const roots = [ground[0]];
    while (roots.length < Math.min(5, ground.length)) {
      let best = null,
        score = -1;
      for (const c of ground) {
        const dist = Math.min(...roots.map(p => (p[0] - c[0]) ** 2 + (p[1] - c[1]) ** 2));
        if (dist > score) {
          score = dist;
          best = c;
        }
      }
      roots.push(best);
    }
    const all = new Set(voxels.map(c => key(...c))),
      used = new Set(roots.map(c => key(...c)));
    const groups = roots.map(c => [c]),
      queue = roots.map((c, i) => [c, i]);
    // Multi-source flood fill gives each carving a base and a connected body.
    for (let i = 0; i < queue.length; i++) {
      const [c, owner] = queue[i];
      for (const d of neighbors) {
        const n = c.map((v, k) => v + d[k]),
          nk = key(...n);
        if (!all.has(nk) || used.has(nk)) continue;
        used.add(nk);
        groups[owner].push(n);
        queue.push([n, owner]);
      }
    }
    if (used.size !== all.size) throw new Error('Profile produced disconnected timber.');
    return groups;
  }

  function encode(groups, first) {
    const solution = {};
    const names = first ? ['Bowl', 'Handle', 'Mast', 'Mainsail', 'Jib'] : ['Heel', 'Shoulder', 'Spine',
      'Wing', 'Cap'
    ];
    const pieces = groups.map((group, i) => {
      const [wood, color] = woods[i], id = 'p' + (i + 1);
      const cx = group.reduce((sum, p) => sum + p[0], 0) / group.length,
        cy = group.reduce((sum, p) => sum + p[1], 0) / group.length;
      const base = group.filter(c => c[2] === 0).sort((a, b) => (a[0] - cx) ** 2 + (a[1] - cy) ** 2 - ((b[
        0] - cx) ** 2 + (b[1] - cy) ** 2))[0];
      const [x, y] = base;
      solution[id] = {
        x,
        y,
        r: 0
      };
      return {
        id,
        name: names[i],
        wood,
        color,
        cells: group.map(c => [c[0] - x, c[1] - y, c[2]])
      };
    });
    return {
      pieces,
      solution
    };
  }

  function scramble(puzzle, n, random) {
    let state = puzzle.solution,
      path = [];
    const seen = new Set([stateKey(puzzle, state)]);
    for (let i = 0; i < n; i++) {
      const candidates = shuffle(puzzle.pieces.flatMap(({
        id
      }) => actions.map(action => ({
        id,
        action
      }))), random);
      let found = false;
      for (const step of candidates) {
        const next = move(puzzle, state, step.id, step.action);
        if (!next) continue;
        const k = stateKey(puzzle, next);
        if (seen.has(k) || match(puzzle, next).solved) continue;
        seen.add(k);
        state = next;
        path.push(step);
        found = true;
        break;
      }
      if (!found) break;
    }
    if (!path.length) throw new Error('Could not loosen sculpture.');
    return {
      state,
      path
    };
  }

  function makePuzzle(id = 'teacup', value) {
    const generated = id === 'generated';
    const seed = String(value ?? (generated ? 'workshop' : 'first-edition')).normalize('NFC').trim() ||
      'workshop';
    const random = randomOf(id + '|' + seed);
    let study = studies.find(s => s[0] === id);
    if (generated) {
      const [a, ...choices] = shuffle(Object.keys(profiles), random);
      // A one-cell trunk on both faces leaves room for only one grounded block.
      const footWidth = name => profiles[name][2][height - 1].split('#').length - 1;
      const b = choices.find(name => footWidth(a) + footWidth(name) - 1 >= 4);
      study = ['generated', a, b];
    }
    if (!study) throw new Error('Unknown study.');
    const first = id === 'teacup',
      info = asInfo(study);
    const groups = first ? cupParts() : sculpture(study[1], study[2], generated && random() < .5, generated &&
      random() < .5, random);
    const puzzle = {
      ...info,
      seed,
      size,
      height,
      ...encode(groups, first)
    };
    puzzle.target = project(puzzle, puzzle.solution);
    let loose;
    if (first && seed === 'first-edition') {
      const path = [{
        id: 'p2',
        action: 'y-'
      }, {
        id: 'p2',
        action: 'y-'
      }, {
        id: 'p1',
        action: 'x-'
      }, {
        id: 'p3',
        action: 'y+'
      }];
      let state = puzzle.solution;
      for (const step of path) {
        state = move(puzzle, state, step.id, step.action);
        if (!state) throw new Error('Invalid opening arrangement.');
      }
      loose = {
        state,
        path
      };
    } else {
      const level = generated ? 9 : 5 + studies.indexOf(study);
      loose = scramble(puzzle, level + Math.floor(random() * 4), random);
    }
    puzzle.start = loose.state;
    puzzle.certificate = [...loose.path].reverse().map(s => ({
      id: s.id,
      action: inverse[s.action]
    }));
    return puzzle;
  }

  function hint(puzzle, state, history = []) {
    if (match(puzzle, state).solved) return null;
    // Trace a walk from the known solution, then remove loops and take the
    // shortest legal one-step connection back to any earlier point on it.
    const walk = [...puzzle.certificate].reverse().map(s => ({
      id: s.id,
      action: inverse[s.action]
    })).concat(history);
    let board = puzzle.solution;
    const order = new Map([
        [stateKey(puzzle, board), 0]
      ]),
      keys = [stateKey(puzzle, board)];
    for (const step of walk) {
      const next = move(puzzle, board, step.id, step.action);
      if (!next) break;
      board = next;
      const k = stateKey(puzzle, board);
      if (match(puzzle, board).solved) {
        order.clear();
        keys.length = 0;
      }
      if (order.has(k)) {
        while (keys.length > order.get(k) + 1) order.delete(keys.pop());
      } else {
        order.set(k, keys.length);
        keys.push(k);
      }
    }
    let best = null,
      score = order.get(stateKey(puzzle, state)) ?? Infinity;
    for (const {
        id
      }
      of puzzle.pieces)
      for (const action of actions) {
        const next = move(puzzle, state, id, action);
        if (!next) continue;
        if (match(puzzle, next).solved) return {
          id,
          action
        };
        const distance = order.get(stateKey(puzzle, next));
        if (distance !== undefined && distance < score) {
          score = distance;
          best = {
            id,
            action
          };
        }
      }
    return best;
  }
  const api = {
    catalog,
    actions,
    makePuzzle,
    cells,
    project,
    move,
    legal,
    match,
    hint,
    validState,
    stateKey
  };
  root.ShadowEngine = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(globalThis);
