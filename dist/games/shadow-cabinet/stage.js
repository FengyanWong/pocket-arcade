(function(root) {
  'use strict';

  const WIDTH = 900;
  const HEIGHT = 465;

  function seeded(seed) {
    let value = seed;
    return () => {
      value = (Math.imul(value, 1664525) + 1013904223) >>> 0;
      return value / 4294967296;
    };
  }

  function path(ctx, points) {
    ctx.beginPath();
    points.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y));
    ctx.closePath();
  }

  function polygon(ctx, points, color, edge, width = 1) {
    path(ctx, points);
    if (color) {
      ctx.fillStyle = color;
      ctx.fill();
    }
    if (edge) {
      ctx.strokeStyle = edge;
      ctx.lineWidth = width;
      ctx.stroke();
    }
  }

  function line(ctx, a, b, color, thickness) {
    ctx.beginPath();
    ctx.moveTo(...a);
    ctx.lineTo(...b);
    ctx.lineWidth = thickness;
    ctx.strokeStyle = color;
    ctx.stroke();
  }

  function gradient(ctx, x, y, xx, yy, colors) {
    const g = ctx.createLinearGradient(x, y, xx, yy);
    colors.forEach(([t, color]) => g.addColorStop(t, color));
    return g;
  }

  function spot(ctx, x, y, rx, ry, center, edge) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(rx, ry);
    const g = ctx.createRadialGradient(0, 0, 0, 0, 0, 1);
    g.addColorStop(0, center);
    g.addColorStop(1, edge);
    ctx.fillStyle = g;
    ctx.fillRect(-1, -1, 2, 2);
    ctx.restore();
  }

  function oval(ctx, x, y, rx, ry, color, border) {
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
    ctx.fillStyle = color;
    ctx.fill();
    if (border) {
      ctx.strokeStyle = border;
      ctx.lineWidth = .75;
      ctx.stroke();
    }
  }

  function tint(hex, gain, add = 0) {
    let str = String(hex || '#a6784b').replace('#', '');
    if (str.length === 3) str = str.split('').map(v => v + v).join('');
    const n = parseInt(str, 16);
    const channels = [n >> 16, (n >> 8) & 255, n & 255].map(c =>
      Math.round(Math.max(0, Math.min(255, c * gain + add))));
    return 'rgb(' + channels.join(',') + ')';
  }

  // The pencil-thin fibers are sampled in local face coordinates. Grain therefore
  // stays on the material when a piece slides across the table.
  function woodTexture(seed) {
    const tile = document.createElement('canvas');
    tile.width = 320;
    tile.height = 192;
    const g = tile.getContext('2d'),
      rand = seeded(seed);
    for (let i = 0; i < 1550; i++) {
      const x = rand() * 320,
        y = rand() * 192,
        length = rand() ** 2 * 80 + 2;
      const drift = (rand() - .5) * 2.5;
      g.beginPath();
      g.moveTo(x, y);
      g.bezierCurveTo(x + length * .27, y - 1.3, x + length * .7, y + drift, x + length, y + drift);
      g.lineWidth = .25 + rand() * .8;
      g.strokeStyle = rand() < .62 ? 'rgba(42,22,12,' + (.14 + rand() * .38) + ')' :
        'rgba(255,230,178,' + (.13 + rand() * .35) + ')';
      g.stroke();
    }
    for (let i = 0; i < 35; i++) {
      const y = rand() * 192,
        x = rand() * 320,
        length = 25 + rand() * 200;
      g.beginPath();
      g.moveTo(x, y);
      g.bezierCurveTo(x + length * .3, y - 2, x + length * .6, y - 3, x + length, y + 1.2);
      g.strokeStyle = 'rgba(49,26,12,.23)';
      g.lineWidth = .7;
      g.stroke();
    }
    return tile;
  }

  function woodOn(ctx, points, tile, u, v, width, height, opacity) {
    const [a, b, , d] = points;
    ctx.save();
    ctx.transform(b[0] - a[0], b[1] - a[1], d[0] - a[0], d[1] - a[1], a[0], a[1]);
    ctx.globalAlpha = opacity;
    const sx = ((u % (320 - width)) + 320 - width) % (320 - width);
    const sy = ((v % (192 - height)) + 192 - height) % (192 - height);
    ctx.drawImage(tile, sx, sy, width, height, 0, 0, 1, 1);
    ctx.restore();
  }

  function geometry(n, h) {
    const ax = 328 / n,
      ay = 87 / n,
      az = 159 / h;
    const p = (x, y, z = 0) => [122 + (x + y) * ax, 312 + (-x + y) * ay - z * az];
    const wall = (side, u, z) => side === 'front' ? p(u, -.5, z) : p(n + .5, u, z);
    return {
      n,
      h,
      ax,
      ay,
      az,
      p,
      wall
    };
  }

  function drawWall(ctx, geo, side, textures) {
    const {
      n,
      h,
      wall
    } = geo;
    const panel = (a, b, bot, top) => [wall(side, a, top), wall(side, b, top),
      wall(side, b, bot), wall(side, a, bot)
    ];
    const lo = -.29,
      hi = n + .29,
      bottom = -.1,
      top = h + .84;
    const frame = panel(lo, hi, bottom, top);
    const dark = side === 'front';
    ctx.save();
    ctx.shadowColor = '#11100a';
    ctx.shadowBlur = 13;
    ctx.shadowOffsetY = 5;
    polygon(ctx, frame, '#3b2d22', null);
    ctx.restore();
    polygon(ctx, frame, gradient(ctx, 80, 90, 800, 345,
      [
        [0, '#846344'],
        [.3, '#9d7850'],
        [.5, '#5d4630'],
        [.75, '#8c6d4d'],
        [1, '#5a4431']
      ]), '#221f19', 1.4);
    woodOn(ctx, frame, textures[3], 0, 0, 276, 160, .73);
    const inner = panel(lo + .12, hi - .12, bottom + .17, top - .17);
    polygon(ctx, inner, '#362d23', '#bb956641', 1);
    const paper = panel(lo + .2, hi - .2, bottom + .26, top - .26);
    const [a, b, c, d] = paper;
    const glow = gradient(ctx, a[0], a[1], c[0], c[1],
      [
        [0, dark ? '#ab8e64' : '#bba47a'],
        [.38, dark ? '#dac298' : '#ebd3a8'],
        [.67, dark ? '#dfc69a' : '#e5c798'],
        [1, dark ? '#ae8d61' : '#b79769']
      ]);
    polygon(ctx, paper, glow);
    ctx.save();
    path(ctx, paper);
    ctx.clip();
    const midX = (a[0] + c[0]) / 2,
      midY = (a[1] + c[1]) / 2;
    spot(ctx, midX + (dark ? -16 : 18), midY + 10, 183, 111, '#fff1c843', '#fff1c800');
    const rand = seeded(dark ? 1217 : 4560);
    for (let i = 0; i < 5500; i++) {
      const x = Math.min(a[0], b[0]) + rand() * Math.abs(a[0] - b[0]);
      const y = Math.min(a[1], b[1]) + rand() * (Math.max(c[1], d[1]) - Math.min(a[1], b[1]));
      ctx.fillStyle = i % 2 ? '#603e2224' : '#fff3d536';
      ctx.fillRect(x, y, .7 + rand() * .5, .65);
    }
    // Fine warp threads suggest a cloth projection surface.
    for (let u = 0; u < n; u += .082) {
      line(ctx, wall(side, u, bottom), wall(side, u, top), '#5b432016', .35);
    }
    ctx.restore();
    line(ctx, a, b, '#f5dcb99e', 1);
    line(ctx, d, c, '#584b33bd', 1.6);
    // A small flush letter is etched in the top margin of each screen.
    const label = wall(side, .3, h + .18);
    ctx.save();
    ctx.translate(...label);
    ctx.transform(1, dark ? -geo.ay / geo.ax : geo.ay / geo.ax, 0, 1, 0, 0);
    ctx.font = '600 10px monospace';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#594935bd';
    ctx.fillText(dark ? 'A' : 'B', 0, 0);
    ctx.restore();
  }

  function backdrop(geo, textures) {
    const buffer = document.createElement('canvas'),
      scale = 1.6;
    buffer.width = WIDTH * scale;
    buffer.height = HEIGHT * scale;
    const ctx = buffer.getContext('2d');
    ctx.scale(scale, scale);
    ctx.fillStyle = gradient(ctx, 0, 0, 0, HEIGHT, [
      [0, '#262820'],
      [.49, '#37372c'],
      [1, '#302d23']
    ]);
    ctx.fillRect(0, 0, WIDTH, HEIGHT);
    spot(ctx, 445, 160, 465, 274, '#69634780', '#59563e00');
    spot(ctx, 449, 421, 360, 36, '#14140ff2', '#14140f00');
    const rand = seeded(5481);
    for (let i = 0; i < 11900; i++) {
      ctx.fillStyle = i % 2 ? '#0e120c22' : '#f7e8ba12';
      ctx.fillRect(rand() * WIDTH, rand() * HEIGHT, .7, .7);
    }
    for (let i = 0; i < 340; i++) {
      const x = rand() * WIDTH,
        y = 313 + rand() * 152;
      line(ctx, [x, y], [x + rand() * 72, y + rand() * .55], '#90806315', .55);
    }
    drawWall(ctx, geo, 'front', textures);
    drawWall(ctx, geo, 'side', textures);
    return buffer;
  }

  function shadow(ctx, geo, side, mask, guides) {
    const {
      h,
      wall
    } = geo, w = (u, z) => wall(side, u, z + .33);
    const inside = (rows, x, r) => rows[r]?.[x] === '1';
    // All cells share one fill operation to eliminate cracks in the shadow.
    const boundary = new Path2D(),
      fill = new Path2D();

    function trace(rows, target) {
      rows.forEach((row, r) => {
        for (let x = 0; x < row.length; x++) {
          if (!inside(rows, x, r)) continue;
          const z = h - 1 - r;
          const v = [w(x, z + 1), w(x + 1, z + 1), w(x + 1, z), w(x, z)];
          if (!target) {
            fill.moveTo(...v[0]);
            v.slice(1).forEach(q => fill.lineTo(...q));
            fill.closePath();
          }
          if (!target) continue;
          const tests = [
            [x, r - 1],
            [x + 1, r],
            [x, r + 1],
            [x - 1, r]
          ];
          tests.forEach(([c, k], edge) => {
            if (inside(rows, c, k)) return;
            boundary.moveTo(...v[edge]);
            boundary.lineTo(...v[(edge + 1) % 4]);
          });
        }
      });
    }
    trace(mask, false);
    ctx.save();
    ctx.fillStyle = '#453b30';
    ctx.shadowColor = '#51412bc4';
    ctx.shadowBlur = 3.2;
    ctx.shadowOffsetX = side === 'front' ? -.6 : .6;
    ctx.shadowOffsetY = .65;
    ctx.fill(fill);
    ctx.restore();
    if (guides) {
      trace(guides, true);
      ctx.save();
      ctx.lineJoin = 'round';
      ctx.strokeStyle = '#fff1c7b5';
      ctx.lineWidth = 2.7;
      ctx.stroke(boundary);
      ctx.strokeStyle = '#734729';
      ctx.lineWidth = 1.1;
      ctx.setLineDash([4, 3]);
      ctx.stroke(boundary);
      ctx.restore();
    }
  }

  function drawTable(ctx, geo, textures) {
    const {
      n,
      p
    } = geo;
    const l = -.18,
      r = n + .18;
    const rim = [p(l, l), p(r, l), p(r, r), p(l, r)];
    const depth = 13,
      base = rim.map(([x, y]) => [x, y + depth]);
    [0, 2, 3].forEach(i => {
      const [x, y] = base[i];
      oval(ctx, x, y + 3, 6.4, 2.8, '#241e16');
    });
    [
      [0, 3],
      [3, 2]
    ].forEach(([a, b], i) => {
      const face = [rim[a], rim[b], base[b], base[a]];
      polygon(ctx, face, i ? '#735035' : '#5c412d', '#29271e', 1);
      woodOn(ctx, face, textures[0], 0, 0, 287, 24, .85);
      line(ctx, [rim[a][0], rim[a][1] + 3], [rim[b][0], rim[b][1] + 3], '#c6a07170', 1);
      line(ctx, base[a], base[b], '#d0aa751f', 1.2);
    });
    polygon(ctx, rim, gradient(ctx, 140, 250, 720, 398, [
      [0, '#9f805c'],
      [.51, '#b4946d'],
      [1, '#987c58']
    ]), '#d4bc8d', 1.15);
    const board = [p(0, 0), p(n, 0), p(n, n), p(0, n)];
    polygon(ctx, board, null, '#403329', 1.5);
    for (let y = 0; y < n; y++) {
      const face = [p(0, y), p(n, y), p(n, y + 1), p(0, y + 1)];
      polygon(ctx, face, tint('#af8d62', 1 + (y % 3 - 1) * .025), '#795d3a38', .6);
      woodOn(ctx, face, textures[y % 4], y * 31, 17 * y, 280, 28, .68);
    }
    for (let i = 0; i <= n; i++) {
      line(ctx, p(i, 0), p(i, n), '#513f2b8c', .9);
      line(ctx, p(0, i), p(n, i), '#5741298c', .9);
    }
    for (let x = 0; x <= n; x++)
      for (let y = 0; y <= n; y++) {
        const at = p(x, y);
        oval(ctx, ...at, .94, .48, '#382e2196');
      }
    // Side lighting creates a soft pool across the warm surface.
    ctx.save();
    path(ctx, board);
    ctx.clip();
    spot(ctx, 349, 341, 225, 62, '#ffdd8d14', '#ffdd8d00');
    ctx.restore();
  }

  function lamp(ctx, x, y, flip) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(flip, 1);
    spot(ctx, 0, 12, 44, 10, '#151410c9', '#14141100');
    // An insulated lead and a shaded, lathed brass base.
    ctx.beginPath();
    ctx.moveTo(-8, 6);
    ctx.bezierCurveTo(-42, 20, -54, 3, -68, 24);
    ctx.strokeStyle = '#171912';
    ctx.lineWidth = 2.6;
    ctx.stroke();
    oval(ctx, -1, 7, 20.5, 6.4, '#282720');
    oval(ctx, -1, 4.8, 20.4, 6, '#6a5537', '#29261d');
    oval(ctx, -1, 3, 19, 5.3, gradient(ctx, -18, 0, 20, 7, [
      [0, '#5d4e36'],
      [.35, '#b49763'],
      [.65, '#927548'],
      [1, '#50442f']
    ]));
    oval(ctx, -1, 2.1, 13.2, 3.6, '#77603f', '#bfa173');
    line(ctx, [0, 0], [-4, -26], '#382f24', 7);
    line(ctx, [-1, -2], [-5, -25], '#b19561', 4);
    line(ctx, [-1.8, -2], [-5.8, -25], '#d8b879', .9);
    oval(ctx, -4.8, -24.5, 4.6, 4.6, '#776244', '#d5b77c');
    line(ctx, [-7, -25], [-13, -31], '#7b6849', 6);
    // The conical shade points inward. Its elliptical lip and warm lens give
    // it depth even at small mobile sizes.
    ctx.save();
    ctx.translate(-5, -32);
    ctx.rotate(-.43);
    ctx.beginPath();
    ctx.moveTo(-14, -5);
    ctx.lineTo(11, -14);
    ctx.bezierCurveTo(15, -9, 15, 9, 11, 14);
    ctx.lineTo(-14, 5);
    ctx.closePath();
    ctx.fillStyle = gradient(ctx, 0, -13, 0, 13, [
      [0, '#e1c188'],
      [.22, '#be9b65'],
      [.66, '#85693f'],
      [1, '#55472e']
    ]);
    ctx.fill();
    ctx.strokeStyle = '#463b28';
    ctx.lineWidth = 1;
    ctx.stroke();
    oval(ctx, 11, 0, 4.4, 14.3, '#dabb7a', '#544329');
    oval(ctx, 11.7, 0, 2.7, 12, '#fae1a2');
    oval(ctx, -14.2, 0, 2.9, 5.1, '#69583e', '#b69969');
    line(ctx, [-11, -3], [8, -10], '#e4c58a8a', .8);
    ctx.restore();
    ctx.restore();
  }

  const key = (x, y, z) => [x, y, z].join(',');

  function hitPolygon(x, y, poly) {
    let inside = false;
    for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
      const [xi, yi] = poly[i], [xj, yj] = poly[j];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
    }
    return inside;
  }

  function drawPieces(ctx, geo, puzzle, state, selected, textures) {
    const objects = [],
      occupied = new Map(),
      hits = [],
      {
        p
      } = geo;
    puzzle.pieces.forEach((piece, index) => {
      root.ShadowEngine.cells(puzzle, state, piece.id).forEach(([x, y, z]) => {
        const v = {
          x,
          y,
          z,
          piece,
          index
        };
        occupied.set(key(x, y, z), piece.id);
        objects.push(v);
        if (z === 0) {
          const [sx, sy] = p(x + .46, y + .62);
          spot(ctx, sx, sy + 1, geo.ax * 1.08, geo.ay * 1.52, '#2d211abf', '#261b1600');
        }
      });
    });
    objects.sort((a, b) => (-a.x + a.y + a.z) - (-b.x + b.y + b.z));
    for (const {
        x,
        y,
        z,
        piece,
        index
      }
      of objects) {
      const q = (dx, dy, dz) => p(x + dx, y + dy, z + dz);
      const faces = [{
        normal: [-1, 0, 0],
        points: [q(0, 0, 1), q(0, 1, 1), q(0, 1, 0), q(0, 0, 0)],
        edges: [
          [0, 0, 1],
          [0, 1, 0],
          [0, 0, -1],
          [0, -1, 0]
        ],
        light: .82,
        u: y,
        v: z
      }, {
        normal: [0, 1, 0],
        points: [q(0, 1, 1), q(1, 1, 1), q(1, 1, 0), q(0, 1, 0)],
        edges: [
          [0, 0, 1],
          [1, 0, 0],
          [0, 0, -1],
          [-1, 0, 0]
        ],
        light: .66,
        u: x,
        v: z
      }, {
        normal: [0, 0, 1],
        points: [q(0, 0, 1), q(1, 0, 1), q(1, 1, 1), q(0, 1, 1)],
        edges: [
          [0, -1, 0],
          [1, 0, 0],
          [0, 1, 0],
          [-1, 0, 0]
        ],
        light: 1.15,
        u: x,
        v: y
      }];
      for (const face of faces) {
        const [nx, ny, nz] = face.normal;
        if (occupied.has(key(x + nx, y + ny, z + nz))) continue;
        const color = tint(piece.color, face.light, face.light > 1 ? 8 : 6);
        polygon(ctx, face.points, color, color, .65);
        woodOn(ctx, face.points, textures[index % 4], face.u * 44 + 13 * index, face.v * 29 + 3 * index, 49, 34,
          .77);
        face.edges.forEach(([dx, dy, dz], edge) => {
          if (occupied.get(key(x + dx, y + dy, z + dz)) === piece.id &&
            !occupied.has(key(x + dx + nx, y + dy + ny, z + dz + nz))) return;
          const a = face.points[edge],
            b = face.points[(edge + 1) % 4];
          line(ctx, a, b, '#4e342264', 1.55);
          const bright = piece.id === selected ? '#ffe2a2e6' : edge === 0 || edge === 3 ? '#ffdeb477' :
            '#c4a17c50';
          line(ctx, [a[0], a[1] + .25], [b[0], b[1] + .25], bright, piece.id === selected ? 1.4 : .83);
        });
        hits.push({
          id: piece.id,
          points: face.points
        });
      }
    }
    return hits;
  }

  function mount(host, callbacks = {}) {
    const canvas = document.createElement('canvas');
    canvas.setAttribute('role', 'img');
    canvas.setAttribute('aria-label',
      'Isometric workbench showing wooden pieces and their two projected shadows. Select a piece using the tray or drag it along the grid.'
      );
    host.classList.add('shadow-stage');
    host.replaceChildren(canvas);
    const ctx = canvas.getContext('2d'),
      textures = [36, 93, 129, 181].map(woodTexture);
    let puzzle = null,
      state = null,
      selected = null,
      options = {},
      geo = null,
      base = null,
      hits = [];
    let scale = 1,
      offsetX = 0,
      offsetY = 0,
      drag = null,
      observer = null;

    function render() {
      if (!puzzle || !state || !geo) return;
      const bounds = host.getBoundingClientRect(),
        width = bounds.width,
        height = bounds.height;
      if (!width || !height) return;
      const dpr = Math.min(2.5, Math.max(1, window.devicePixelRatio || 1));
      const pixelWidth = Math.round(width * dpr),
        pixelHeight = Math.round(height * dpr);
      if (canvas.width !== pixelWidth || canvas.height !== pixelHeight) {
        canvas.width = pixelWidth;
        canvas.height = pixelHeight;
      }
      ctx.setTransform(pixelWidth / width, 0, 0, pixelHeight / height, 0, 0);
      ctx.fillStyle = '#282921';
      ctx.fillRect(0, 0, width, height);
      // A little outer breathing room may be cropped at narrow sizes; all the
      // game geometry, lamps and both screens stay inside the visible area.
      const safeWidth = width < 460 ? 845 : 900;
      scale = Math.min(width / safeWidth, height / (HEIGHT - 12));
      offsetX = (width - WIDTH * scale) * .5;
      offsetY = (height - HEIGHT * scale) * .5;
      ctx.translate(offsetX, offsetY);
      ctx.scale(scale, scale);
      ctx.drawImage(base, 0, 0, WIDTH, HEIGHT);
      const shadows = root.ShadowEngine.project(puzzle, state);
      const guided = options.targets || options.guides;
      shadow(ctx, geo, 'front', shadows.front, guided ? puzzle.target.front : null);
      shadow(ctx, geo, 'side', shadows.side, guided ? puzzle.target.side : null);
      drawTable(ctx, geo, textures);
      hits = drawPieces(ctx, geo, puzzle, state, selected, textures);
      lamp(ctx, 72, 344, 1);
      lamp(ctx, 828, 344, -1);
    }

    function update(nextPuzzle, nextState, nextSelected, nextOptions = {}) {
      if (!geo || geo.n !== nextPuzzle.size || geo.h !== nextPuzzle.height) {
        geo = geometry(nextPuzzle.size, nextPuzzle.height);
        base = backdrop(geo, textures);
      }
      puzzle = nextPuzzle;
      state = nextState;
      selected = nextSelected;
      options = nextOptions;
      render();
    }

    function pointer(event) {
      const box = canvas.getBoundingClientRect();
      return [(event.clientX - box.left - offsetX) / scale, (event.clientY - box.top - offsetY) / scale];
    }

    function pick(point) {
      for (let i = hits.length - 1; i >= 0; i--)
        if (hitPolygon(point[0], point[1], hits[i].points)) return hits[i].id;
      return null;
    }

    function onDown(event) {
      if (!event.isPrimary || event.button !== 0 || !geo) return;
      const [x, y] = pointer(event), id = pick([x, y]);
      if (!id) return;
      drag = {
        id,
        pointerId: event.pointerId,
        x,
        y,
        axis: null
      };
      canvas.dataset.dragging = 'true';
      canvas.setPointerCapture(event.pointerId);
      callbacks.onSelect?.(id);
      event.preventDefault();
    }

    function onMove(event) {
      if (!geo) return;
      const pos = pointer(event);
      if (!drag) {
        canvas.dataset.hover = pick(pos) ? 'piece' : '';
        return;
      }
      if (drag.pointerId !== event.pointerId) return;
      const dx = (pos[0] - drag.x) / geo.ax,
        dy = (pos[1] - drag.y) / geo.ay;
      const u = (dx - dy) * .5,
        v = (dx + dy) * .5;
      if (!drag.axis) {
        if (Math.max(Math.abs(u), Math.abs(v)) < .62) return;
        drag.axis = Math.abs(u) >= Math.abs(v) ? 'x' : 'y';
      }
      const amount = drag.axis === 'x' ? u : v;
      const steps = Math.min(geo.n, Math.floor(Math.abs(amount) + .38));
      if (!steps) return;
      const sign = amount > 0 ? 1 : -1,
        action = drag.axis + (sign > 0 ? '+' : '-');
      let accepted = 0;
      while (accepted < steps) {
        if (!root.ShadowEngine.move(puzzle, state, drag.id, action)) {
          // Report a blocked movement only once per grid interval.
          callbacks.onMove?.(drag.id, action);
          break;
        }
        const previous = state;
        callbacks.onMove?.(drag.id, action);
        accepted++;
        if (state === previous) break;
      }
      // Advance the pointer origin even when a neighbor obstructs the path.
      // The player can reverse direction immediately with the same gesture.
      drag.x += geo.ax * steps * sign;
      drag.y += (drag.axis === 'x' ? -geo.ay : geo.ay) * steps * sign;
      event.preventDefault();
    }

    function onUp(event) {
      if (!drag || drag.pointerId !== event.pointerId) return;
      drag = null;
      delete canvas.dataset.dragging;
      if (canvas.hasPointerCapture(event.pointerId)) canvas.releasePointerCapture(event.pointerId);
    }

    function onLeave() {
      if (!drag) delete canvas.dataset.hover;
    }
    canvas.addEventListener('pointerdown', onDown);
    canvas.addEventListener('pointermove', onMove);
    canvas.addEventListener('pointerup', onUp);
    canvas.addEventListener('pointercancel', onUp);
    canvas.addEventListener('lostpointercapture', onUp);
    canvas.addEventListener('pointerleave', onLeave);
    if ('ResizeObserver' in window) {
      observer = new ResizeObserver(render);
      observer.observe(host);
    } else window.addEventListener('resize', render);
    return {
      update,
      destroy() {
        observer?.disconnect();
        window.removeEventListener('resize', render);
        canvas.removeEventListener('pointerdown', onDown);
        canvas.removeEventListener('pointermove', onMove);
        canvas.removeEventListener('pointerup', onUp);
        canvas.removeEventListener('pointercancel', onUp);
        canvas.removeEventListener('lostpointercapture', onUp);
        canvas.removeEventListener('pointerleave', onLeave);
        host.replaceChildren();
        host.classList.remove('shadow-stage');
        drag = null;
      }
    };
  }
  root.ShadowStage = {
    mount
  };
})(globalThis);
