(function (scope) {
  'use strict';
  const names = [
    'First light', 'Foxglove bend', 'Dewdrop lane', 'Mossy steps', 'Twilight pool', 'Owl hollow',
    'Three bells', 'Starlit stones', 'Fern valley', 'Old willow', 'Honey dusk', 'Briar brook',
    'Whispering wind', 'Bluebell falls', 'Amber arch', 'Night orchard', 'Moth meadow', 'Moonrise'
  ];
  const levels = [
    ["S..."," ...",".. F","...."],
    ["... ",".S. ","... ","...F"],
    [" F..","....","....",".. S"],
    ["..S.","....","... ","...F"],
    ["..S  ","..   ",".. ..","....."," F..."],
    [".....",".. .."," ...S"," ...."," F .."],
    [" F...","  ..3","  ...","..2. ","S..1 "],
    ["  .. ","S.3.."," ....","1.2.F","...  "],
    ["  .S ","1....",".F..3",". 2..","....."],
    ["..S..","1....",". .3.",". ..F","...2 "],
    [".. S.","F....",".3.1.",".2. .","....."],
    ["    S.","F 1...","..... ","...2  ","......","  .3.."],
    [" S    "," .    ",".. ..2","1..U.L","F.. ..",".....3"],
    ["    ..","..FD.2","...3 .","...R1.",".   ..","S   .."],
    [" .1.  ",".. ..S",".D  .."," . ..D",".23...","... F "],
    ["   ...","   .S.",".LL1..","......",".2F 3.","..R.. "],
    [" ..2  "," .S.R."," ...L.","....3.","1 ..U.","....F "],
    ["     S","......","2....D","..F1..",".....L","...R3."]
  ];
  const offsets = {U:[0,-1], D:[0,1], L:[-1,0], R:[1,0]};
  const directions = Object.keys(offsets);

  function parse(rows, title) {
    const n = rows.length, cells = [], dew = [], arrows = {};
    const grid = rows.join('');
    const start = grid.indexOf('S'), end = grid.indexOf('F');
    const edges = {};
    for (let i=0; i<grid.length; i++) {
      const ch = grid[i];
      if (ch === ' ') continue;
      if (directions.includes(ch)) arrows[i] = ch;
      if ('123'.includes(ch)) dew[Number(ch)-1] = i;
      cells.push(i);
      edges[i] = {};
      for (const key of directions) {
        const [dx,dy] = offsets[key];
        const x = i%n + dx, y = Math.floor(i/n)+dy;
        const dest = y*n+x;
        if (x>=0 && x<n && y>=0 && y<n && grid[dest] !== ' ') edges[i][key] = dest;
      }
    }
    return {n,cells,edges,dew,arrows,start,end,title,rows};
  }
  const trail = i => parse(levels[i],names[i]);
  function start(board) { return {board, path:[board.start]}; }
  const won = s => s.path.at(-1) === s.board.end;
  function rule(s, to) {
    const {board:b, path:p} = s, at = p.at(-1);
    if (won(s)) return 'done';
    if (!Number.isInteger(to) || !Object.values(b.edges[at]).includes(to)) return 'far';
    if (to === p.at(-2)) return 'back';
    if (p.includes(to)) return 'lit';
    if (b.arrows[at] && b.edges[at][b.arrows[at]] !== to) return 'wind';
    if (to === b.end && p.length !== b.cells.length-1) return 'early';
    if (b.dew.includes(to) && b.dew.find(id=>!p.includes(id)) !== to) return 'order';
    return 'ok';
  }
  function move(s,to) {
    const why = rule(s,to);
    if (why === 'back') s.path.pop();
    if (why === 'ok') s.path.push(to);
    return why;
  }
  function undo(s) {
    if (s.path.length === 1 || won(s)) return false;
    s.path.pop();
    return true;
  }
  function restore(board,path) {
    if (!Array.isArray(path) || path.length > board.cells.length || path[0] !== board.start) return null;
    const s = start(board);
    for (const cell of path.slice(1)) if (move(s,cell) !== 'ok') return null;
    return s;
  }
  function options(s) {
    return Object.values(s.board.edges[s.path.at(-1)]).filter(cell=>rule(s,cell)==='ok');
  }

  // Reject a partial trail as soon as an unvisited island or forced dead end appears.
  // The flower is the only unvisited cell allowed to have just one remaining edge.
  function solve(s) {
    const {board:b} = s, path = s.path.slice();
    const hidden = new Set(b.cells.filter(i=>!path.includes(i)));
    const near = {};
    for (const i of b.cells) near[i] = Object.values(b.edges[i]);
    function possible(at) {
      if (!hidden.size) return at === b.end;
      for (const cell of hidden) {
        const ways = near[cell].filter(id=>hidden.has(id)||id===at);
        if (ways.length < (cell===b.end ? 1 : 2)) return false;
        if (b.arrows[cell] && !hidden.has(b.edges[cell][b.arrows[cell]])) return false;
      }
      const connected = new Set([b.end]);
      for (const i of connected) for (const j of near[i]) if (hidden.has(j)) connected.add(j);
      return connected.size === hidden.size;
    }
    function extend() {
      const at = path.at(-1);
      if (at === b.end) return hidden.size === 0;
      if (!possible(at)) return false;
      for (const to of near[at]) {
        if (!hidden.has(to) || rule({board:b,path},to) !== 'ok') continue;
        path.push(to);
        hidden.delete(to);
        if (extend()) return true;
        path.pop();
        hidden.add(to);
      }
      return false;
    }
    return extend() ? path : null;
  }
  function hint(state) {
    if (won(state)) return null;
    const path = state.path.slice();
    while (path.length) {
      const solution = solve({board:state.board,path});
      if (solution) {
        const back = state.path.length-path.length;
        return {back, cell:back ? path.at(-1) : solution[path.length]};
      }
      path.pop();
    }
    return null;
  }

  // Lay a continuous winding trail first, then place ordered drops and wind markers
  // along it. Search is bounded so a daily board can always be made offline.
  function generate(seed,n,length,drops,winds) {
    let hash = 2166136261;
    for (const c of String(seed)) hash = Math.imul(hash ^ c.charCodeAt(0),16777619);
    const random = max => {
      hash = (Math.imul(hash,1664525)+1013904223)>>>0;
      return Math.floor(hash/4294967296*max);
    };
    const full = parse(Array(n).fill('.'.repeat(n)),'');
    const path = [];
    let budget = 9000;
    function walk(i) {
      if (--budget < 0) return false;
      path.push(i);
      if (path.length === length) return true;
      const neighbours = Object.values(full.edges[i]).filter(j=>!path.includes(j));
      while (neighbours.length) {
        if (walk(neighbours.splice(random(neighbours.length),1)[0])) return true;
      }
      path.pop();
      return false;
    }
    if (!walk(random(n*n))) {
      for (let j=0; j<length; j++) {
        const y=Math.floor(j/n), x=j%n;
        path.push(y*n + (y%2 ? n-x-1 : x));
      }
    }
    const grid = Array(n*n).fill(' ');
    for (const i of path) grid[i]='.';
    grid[path[0]]='S';
    grid[path.at(-1)]='F';
    for (let d=1; d<=drops; d++) {
      const index = Math.floor(d*(length-1)/(drops+1)) + random(3)-1;
      grid[path[index]]=String(d);
    }
    const possible = [];
    for (let i=2; i<length-2; i++) {
      const cell = path[i];
      if (grid[cell]==='.' && Object.values(full.edges[cell]).filter(x=>path.includes(x)).length>=3) possible.push(i);
    }
    while (possible.length && winds-- > 0) {
      const j = possible.splice(random(possible.length),1)[0];
      const cell = path[j];
      grid[cell] = directions.find(dir=>full.edges[cell][dir]===path[j+1]);
    }
    return Array.from({length:n},(_,j)=>grid.slice(j*n,j*n+n).join(''));
  }
  const daily = date => parse(generate('daily-'+date,6,28,3,2),'Daily glow');
  const api = {names,levels,trail,daily,parse,generate,start,rule,move,undo,won,restore,options,solve,hint};
  scope.Grove = api;
  if (typeof module !== 'undefined') module.exports = api;
})(globalThis);
