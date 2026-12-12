(function (root) {
  'use strict';

  const NS = 'http://www.w3.org/2000/svg';
  const cellSize = 20;
  let serial = 0;

  function escape(value) {
    return String(value).replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
  }

  function accessibility(label) {
    return label ? 'role="img" aria-label="' + escape(label) + '"' : 'aria-hidden="true"';
  }

  function gridPath(width, height, includes) {
    // One horizontal strip per contiguous run. This keeps occupied cells seamless.
    const path = [];
    for (let y = 0; y < height; y++) {
      let start = -1;
      for (let x = 0; x <= width; x++) {
        if (x < width && includes(x, y)) {
          if (start < 0) start = x;
        } else if (start >= 0) {
          const span = (x - start) * cellSize;
          path.push('M' + start * cellSize + ' ' + y * cellSize + 'h' + span + 'v' + cellSize + 'h-' + span + 'z');
          start = -1;
        }
      }
    }
    return path.join('');
  }

  function outlinePath(width, height, includes) {
    const path = [];
    const s = cellSize;
    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        if (!includes(x, y)) continue;
        const px = x * s, py = y * s;
        if (!includes(x, y - 1)) path.push('M' + px + ' ' + py + 'h' + s);
        if (!includes(x, y + 1)) path.push('M' + px + ' ' + (py + s) + 'h' + s);
        if (!includes(x - 1, y)) path.push('M' + px + ' ' + py + 'v' + s);
        if (!includes(x + 1, y)) path.push('M' + (px + s) + ' ' + py + 'v' + s);
      }
    }
    return path.join('');
  }

  function filled(rows, x, y) {
    return rows?.[y]?.[x] === '1' || rows?.[y]?.[x] === 1 || rows?.[y]?.[x] === true;
  }

  function mask(targetRows, liveRows, options = {}) {
    const id = 'shadow-paper-' + (++serial);
    const mode = options.mode || 'overlay';
    const w = Math.max(1, targetRows?.[0]?.length || 0, liveRows?.[0]?.length || 0);
    const h = Math.max(1, targetRows?.length || 0, liveRows?.length || 0);
    const width = w * cellSize, height = h * cellSize;
    const pad = 5;
    const target = (x, y) => filled(targetRows, x, y);
    const live = (x, y) => filled(liveRows, x, y);
    const missing = (x, y) => target(x, y) && !live(x, y);
    const excess = (x, y) => live(x, y) && !target(x, y);
    const foreground = mode === 'target' ? target : mode === 'live' ? live : (x, y) => target(x, y) && live(x, y);
    const defs = '<defs>' +
      '<radialGradient id="' + id + '-tone" cx="38%" cy="26%" r="100%">' +
      '<stop stop-color="#f5ebd1"/><stop offset=".68" stop-color="#e6d7b4"/><stop offset="1" stop-color="#cdbb96"/></radialGradient>' +
      '<pattern id="' + id + '-grid" width="20" height="20" patternUnits="userSpaceOnUse"><path d="M0 20V0H20" fill="none" stroke="#776648" stroke-opacity=".25" stroke-width=".75"/></pattern>' +
      '<pattern id="' + id + '-hatch" width="7" height="7" patternUnits="userSpaceOnUse"><path d="M-2 2L2-2M0 7l7-7m-2 9 4-4" fill="none" stroke="#f6d7af" stroke-width="1.8"/></pattern>' +
      '</defs>';
    const missPath = mode === 'overlay' ? gridPath(w, h, missing) : '';
    const extraPath = mode === 'overlay' ? gridPath(w, h, excess) : '';
    const miss = missPath ? '<path d="' + missPath + '" fill="#c7ad7a" shape-rendering="crispEdges"/>' : '';
    const extra = extraPath ? '<path d="' + extraPath + '" fill="#96583d" shape-rendering="crispEdges"/><path d="' + extraPath + '" fill="url(#' + id + '-hatch)"/>' : '';
    const missingOutline = missPath ? '<path d="' + outlinePath(w, h, missing) + '" fill="none" stroke="#715a39" stroke-width="1.25" stroke-dasharray="3 2"/>' : '';
    const board = 'x="' + -pad + '" y="' + -pad + '" width="' + (width + 2 * pad) + '" height="' + (height + 2 * pad) + '"';
    return '<svg class="sc-print" xmlns="' + NS + '" viewBox="' + [-pad, -pad, width + 2 * pad, height + 2 * pad].join(' ') +
      '" preserveAspectRatio="xMidYMid meet" ' + accessibility(options.label) + ' focusable="false">' + defs +
      '<rect ' + board + ' fill="url(#' + id + '-tone)"/><rect width="' + width + '" height="' + height + '" fill="url(#' + id + '-grid)"/>' +
      miss + extra + '<path d="' + gridPath(w, h, foreground) + '" fill="#38332d" shape-rendering="crispEdges"/>' + missingOutline + '</svg>';
  }

  // World and screen axes follow the workbench. +X goes up-right, +Y down-right.
  function point(x, y, z) {
    return [11 * (x + y), 6 * (y - x) - 12 * z];
  }

  function tint(color, rgb, amount) {
    const match = /^#([\da-f]{3}|[\da-f]{6})$/i.exec(color || '');
    let hex = match ? match[1] : 'b38353';
    if (hex.length === 3) hex = hex.split('').map(c => c + c).join('');
    return '#' + rgb.map((end, i) => {
      const start = parseInt(hex.slice(i * 2, i * 2 + 2), 16);
      return Math.round(start + (end - start) * amount).toString(16).padStart(2, '0');
    }).join('');
  }

  const faces = [
    {key: 'left', normal: [-1, 0, 0], corners: [[0, 0, 1], [0, 1, 1], [0, 1, 0], [0, 0, 0]],
      outside: [[0, 0, 1], [0, 1, 0], [0, 0, -1], [0, -1, 0]]},
    {key: 'right', normal: [0, 1, 0], corners: [[0, 1, 1], [1, 1, 1], [1, 1, 0], [0, 1, 0]],
      outside: [[0, 0, 1], [1, 0, 0], [0, 0, -1], [-1, 0, 0]]},
    {key: 'top', normal: [0, 0, 1], corners: [[0, 0, 1], [1, 0, 1], [1, 1, 1], [0, 1, 1]],
      outside: [[0, -1, 0], [1, 0, 0], [0, 1, 0], [-1, 0, 0]]}
  ];

  function piece(puzzle, state, id, options = {}) {
    const item = puzzle.pieces.find(p => p.id === id);
    if (!item) return '';
    const engine = root.ShadowEngine;
    const cells = engine.cells(puzzle, state, id);
    if (!cells.length) return '';
    const min = [0, 1, 2].map(i => Math.min(...cells.map(p => p[i])));
    const normalized = cells.map(p => p.map((n, i) => n - min[i]));
    const occupied = new Set(normalized.map(p => p.join(',')));
    const view = normalized.slice().sort((a, b) => (-a[0] + a[1] + a[2]) - (-b[0] + b[1] + b[2]));
    const blocks = [];
    const points = [];
    const uid = 'shadow-wood-' + (++serial);
    const base = item.color || '#b38353';
    const inks = { top: tint(base, [255, 236, 192], .42), left: tint(base, [245, 212, 160], .1), right: tint(base, [55, 35, 26], .30) };
    const dark = tint(base, [37, 25, 22], .6);
    const grain = '<defs><pattern id="' + uid + '-grain" width="27" height="15" patternUnits="userSpaceOnUse" patternTransform="rotate(-27)"><path d="M0 3Q9 4 15 3T27 3m-27 7q5-1 12-.5t15 .5M6 6q3-.7 8-.2" stroke="#502e16" stroke-width=".57" fill="none" opacity=".22"/></pattern></defs>';
    for (const cell of view) {
      const has = (offset, additional = [0, 0, 0]) => occupied.has(cell.map((n, i) => n + offset[i] + additional[i]).join(','));
      for (const face of faces) {
        if (has(face.normal)) continue;
        const corners = face.corners.map(v => point(cell[0] + v[0], cell[1] + v[1], cell[2] + v[2]));
        points.push(...corners);
        const coords = corners.map(p => p.join(',')).join(' ');
        blocks.push('<polygon points="' + coords + '" fill="' + inks[face.key] + '"/><polygon points="' + coords + '" fill="url(#' + uid + '-grain)"/>');
        const edges = [];
        face.outside.forEach((offset, i) => {
          if (has(offset) && !has(offset, face.normal)) return;
          const a = corners[i], b = corners[(i + 1) % 4];
          edges.push('M' + a.join(' ') + 'L' + b.join(' '));
        });
        blocks.push('<path d="' + edges.join('') + '" stroke="' + dark + '" stroke-width=".65" stroke-linecap="round" stroke-linejoin="round" fill="none"/>');
      }
    }
    const xs = points.map(p => p[0]), ys = points.map(p => p[1]);
    const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
    const pad = 2.0;
    return '<svg xmlns="' + NS + '" class="sc-piece" viewBox="' + [x0 - pad, y0 - pad, x1 - x0 + pad * 2, y1 - y0 + pad * 2].join(' ') +
      '" preserveAspectRatio="xMidYMid meet" ' + accessibility(options.label) + ' focusable="false">' + grain + blocks.join('') + '</svg>';
  }

  const api = { mask, piece };
  root.ShadowPrints = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(globalThis);
