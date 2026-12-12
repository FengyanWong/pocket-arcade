(function() {
  'use strict';

  const stationNames = {
    west: 'West End',
    mill: 'Old Mill',
    north: 'Northgate',
    central: 'Central',
    quay: 'Ferry Quay',
    east: 'Eastbank',
    island: 'Island landing'
  };
  const serviceNames = {
    local: ['Mill Local', 'L1'],
    branch: ['Harbour Branch', 'B2'],
    coast: ['Coast Line', 'C3'],
    ferry: ['Island Ferry', 'F']
  };
  const stationOrder = ['west', 'mill', 'north', 'central', 'quay', 'east'];
  const serviceOrder = ['local', 'coast', 'branch', 'ferry'];

  // Each segment starts and ends at the same geographical station as the simulation.
  // The two parallel approaches to Central have separate track geometry.
  const wide = {
    width: 820,
    height: 310,
    nodes: {
      west: [78, 140],
      mill: [231, 184],
      north: [312, 55],
      central: [432, 147],
      quay: [641, 90],
      east: [682, 235],
      island: [803, 60]
    },
    labels: {
      west: [78, 116, 'middle'],
      mill: [225, 218, 'middle'],
      north: [307, 34, 'middle'],
      central: [443, 123, 'start'],
      quay: [634, 66, 'middle'],
      east: [683, 269, 'middle']
    },
    tracks: {
      local: [
        ['west', 'mill', [
          [135, 140],
          [179, 184]
        ]],
        ['mill', 'central', [
          [295, 184],
          [332, 147]
        ]]
      ],
      branch: [
        ['north', 'central', [
          [340, 55]
        ]],
        ['central', 'quay', [
          [500, 147],
          [557, 90]
        ]]
      ],
      coast: [
        ['mill', 'central', [
          [241, 194],
          [301, 194],
          [338, 157],
          [422, 157]
        ]],
        ['central', 'east', [
          [447, 162],
          [485, 162],
          [558, 235]
        ]]
      ],
      ferry: [
        ['quay', 'island', [
          [664, 90],
          [694, 60]
        ]]
      ]
    }
  };
  const narrow = {
    width: 392,
    height: 267,
    nodes: {
      west: [43, 108],
      mill: [90, 178],
      north: [122, 54],
      central: [199, 138],
      quay: [307, 83],
      east: [321, 213],
      island: [381, 42]
    },
    labels: {
      west: [17, 85, 'start'],
      mill: [65, 210, 'start'],
      north: [100, 29, 'start'],
      central: [204, 113, 'start'],
      quay: [274, 58, 'start'],
      east: [321, 245, 'middle']
    },
    tracks: {
      local: [
        ['west', 'mill', [
          [43, 131]
        ]],
        ['mill', 'central', [
          [123, 178],
          [163, 138]
        ]]
      ],
      branch: [
        ['north', 'central', [
          [122, 62],
          [186, 126],
          [187, 126]
        ]],
        ['central', 'quay', [
          [231, 138],
          [286, 83]
        ]]
      ],
      coast: [
        ['mill', 'central', [
          [98, 186],
          [127, 186],
          [167, 146],
          [191, 146]
        ]],
        ['central', 'east', [
          [210, 149],
          [234, 149],
          [298, 213]
        ]]
      ],
      ferry: [
        ['quay', 'island', [
          [326, 83],
          [367, 42]
        ]]
      ]
    }
  };
  let serial = 0;

  function segmentPoints(layout, segment) {
    return [layout.nodes[segment[0]], ...segment[2], layout.nodes[segment[1]]];
  }

  function pathData(points) {
    return 'M' + points.map(pair => pair.join(' ')).join('L');
  }

  function along(points, progress) {
    const lengths = points.slice(1).map(([x, y], i) => Math.hypot(x - points[i][0], y - points[i][1]));
    const total = lengths.reduce((a, b) => a + b, 0);
    let remaining = Math.max(0, Math.min(1, progress || 0)) * total;
    for (let i = 0; i < lengths.length; i++) {
      if (remaining <= lengths[i] && lengths[i] > 0) {
        const t = remaining / lengths[i];
        return [points[i][0] + (points[i + 1][0] - points[i][0]) * t, points[i][1] + (points[i + 1][1] -
          points[i][1]) * t];
      }
      remaining -= lengths[i];
    }
    return points[points.length - 1];
  }

  function location(layout, service, position) {
    const {
      from,
      to,
      progress
    } = position;
    if (from === to || !to) return layout.nodes[from];
    const forward = layout.tracks[service].find(segment => segment[0] === from && segment[1] === to);
    if (forward) return along(segmentPoints(layout, forward), progress);
    const reverse = layout.tracks[service].find(segment => segment[1] === from && segment[0] === to);
    if (reverse) return along(segmentPoints(layout, reverse), 1 - (progress || 0));
    return layout.nodes[from];
  }

  // Small groups of city blocks leave the shoreline and the open country uncluttered.
  function district(x, y, rows, columns, angle, seed) {
    let blocks = '';
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < columns; c++) {
        const n = (seed + c * 17 + r * 53) % 13;
        if (n === 0 || n === 3 || n === 8) continue;
        const bx = c * 22 + (r % 2) * 3,
          by = r * 12;
        blocks += '<rect x="' + bx + '" y="' + by + '" width="' + (13 + n % 7) + '" height="' + (5 + n % 4) +
          '" rx="1"/>';
      }
    }
    return '<g class="rail-city-blocks" transform="translate(' + x + ' ' + y + ') rotate(' + angle + ')">' +
      blocks + '</g>';
  }

  function baseMap(layout, id) {
    const shore =
      'M803 -15 Q777 25 740 30 Q699 31 690 59 Q688 69 669 73 L650 77 Q639 79 635 85 L631 92 Q632 98 657 98 Q688 98 700 118 Q709 135 736 147 Q765 161 760 185 Q755 204 774 225 Q786 239 767 264 Q754 280 766 318';
    const water = shore + ' L846 330 L846 -15 Z';
    const city = district(91, 17, 6, 5, -16, 3) + district(248, 2, 5, 10, 8, 9) +
      district(315, 101, 6, 6, -12, 0) + district(476, 19, 7, 9, -18, 6) +
      district(28, 163, 7, 7, 22, 8) + district(249, 233, 8, 11, -15, 9) +
      district(525, 183, 8, 12, 14, 3);
    const roads = [
      'M-14 76C72 58 113 95 211 70S400 22 495 43 660 9 721 13',
      'M-8 236C77 228 123 195 181 220S297 257 380 222 488 183 556 198 686 229 776 194',
      'M136 -8L172 46 214 80 230 134 296 175 298 205 365 289 350 325',
      'M465 -12L447 48 478 96 471 144 494 217 482 259 507 324',
      'M581 -12L562 26 595 66 598 133 628 174 656 231 663 323',
      'M-9 127L83 178 159 159 224 106 302 113 352 101 405 117 456 105 531 122 606 102'
    ].map(d => '<path d="' + d + '"/>').join('');
    // Shoreline art scales with the schematic. Keep the terminal at the water in both layouts.
    const sx = layout.width / wide.width,
      sy = layout.height / wide.height;
    return '<defs><pattern id="' + id +
      '-grid" width="24" height="24" patternUnits="userSpaceOnUse"><path d="M24 0H0V24" fill="none" stroke="#7899b4" stroke-width=".55" opacity=".16"/></pattern>' +
      '<pattern id="' + id +
      '-sea" width="13" height="13" patternUnits="userSpaceOnUse" patternTransform="rotate(38)"><path d="M0 0V13" stroke="#6ca8c7" stroke-width=".8" opacity=".11"/></pattern></defs>' +
      '<g class="rail-geography" transform="scale(' + sx + ' ' + sy + ')" aria-hidden="true">' +
      '<rect width="820" height="310" fill="#101e2c"/>' + city + '<g class="rail-road">' + roads + '</g>' +
      '<g class="rail-contour"><path d="M-10 10Q54 -7 90 10T166 12"/><path d="M-12 18Q50 0 89 18T166 20"/><path d="M-9 26Q51 7 89 26T160 29"/><path d="M-4 34Q55 14 87 33T156 38"/><path d="M33 294Q65 257 103 278T163 278 222 290"/><path d="M24 302Q64 249 103 269T161 268 225 283"/><path d="M43 301Q73 269 107 287T165 287 220 297"/></g>' +
      '<path d="' + water + '" fill="#122f41"/><path d="' + water + '" fill="url(#' + id + '-sea)"/>' +
      '<g class="rail-shore"><path d="' + shore + '"/><path d="' + shore +
      '" transform="translate(7 2)" opacity=".44"/><path d="' + shore +
      '" transform="translate(14 4)" opacity=".23"/></g>' +
      '<g class="rail-docks"><path d="M640 80l16-4 3 3-17 6zm6 17 19 4-1 3-19-3zm17 0 18 8-1 3-19-8z"/></g></g>' +
      '<rect width="' + layout.width + '" height="' + layout.height + '" fill="url(#' + id +
      '-grid)" aria-hidden="true"/>';
  }

  function stationMarkup(layout, station) {
    const [x, y] = layout.nodes[station], [lx, ly, anchor] = layout.labels[station];
    const hub = station === 'central' || station === 'mill' || station === 'quay';
    const r = station === 'central' ? 7.3 : hub ? 6.6 : 5.6;
    return '<g data-station="' + station + '" tabindex="0" role="button" aria-label="' + stationNames[
      station] + ', station" aria-pressed="false" class="rail-station">' +
      '<circle class="rail-target" cx="' + x + '" cy="' + y + '" r="16"/>' +
      '<circle class="rail-station-halo" cx="' + x + '" cy="' + y + '" r="14"/>' +
      '<circle class="rail-station-ring" cx="' + x + '" cy="' + y + '" r="' + r + '"/>' +
      (hub ? '<circle class="rail-hub-centre" cx="' + x + '" cy="' + y + '" r="2.7"/>' : '') +
      '<text class="rail-station-name" x="' + lx + '" y="' + ly + '" text-anchor="' + anchor + '">' +
      stationNames[station] + '</text></g>';
  }

  function vehicleMarkup(service) {
    const [name, code] = serviceNames[service];
    const ferry = service === 'ferry';
    const symbol = ferry ? '<path d="M-9 -2h7v2l2 1-2 3h-7l-2-3 2-1zm2-3h3v3h-3z"/>' :
      '<rect x="-11" y="-4.5" rx="1.4" width="7" height="7.5"/><path d="M-10 -1h5m-4 4-1 2m4-2 1 2"/>';
    return '<g data-service="' + service + '" class="rail-vehicle rail-' + service +
      '" role="button" tabindex="0" aria-label="' + name +
      ', service" aria-pressed="false" visibility="hidden">' +
      '<path class="rail-leader" fill="none"/><g class="rail-vehicle-badge"><rect class="rail-vehicle-target" x="-19" y="-12" width="38" height="24" rx="5"/>' +
      '<rect class="rail-badge-shell" x="-16" y="-8" width="32" height="16" rx="4"/>' +
      '<g class="rail-vehicle-glyph">' + symbol + '</g><text x="5.2" y=".4" class="rail-code">' + code +
      '</text></g></g>';
  }

  function tracksMarkup(layout) {
    const edges = serviceOrder.flatMap(s => layout.tracks[s].map(seg => [s, pathData(segmentPoints(layout,
      seg))]));
    const shadows = edges.filter(([s]) => s !== 'ferry').map(([, d]) => '<path class="rail-sleeper" d="' + d +
      '"/>').join('');
    const lines = edges.map(([s, d]) => '<path class="rail-line rail-' + s + '" d="' + d + '"/>').join('');
    return '<g aria-hidden="true">' + shadows + lines + '</g>';
  }

  function mount(element, callbacks = {}) {
    const prefix = 'rail-map-' + (++serial);
    element.classList.add('railmap-host');
    let layout, observer, destroyed = false;
    let state = {
      positions: {},
      selectedStation: 'central',
      selectedService: null
    };

    function draw() {
      const width = element.clientWidth;
      const target = width > 0 && width < 530 ? narrow : wide;
      if (target === layout) return;
      const focused = element.contains(document.activeElement) ? document.activeElement : null;
      const focusStation = focused?.dataset.station,
        focusService = focused?.dataset.service;
      layout = target;
      element.dataset.mapSize = layout === wide ? 'wide' : 'narrow';
      element.innerHTML = '<svg class="railmap-svg" viewBox="0 0 ' + layout.width + ' ' + layout.height +
        '" xmlns="http://www.w3.org/2000/svg" role="group" aria-labelledby="' + prefix + '-title">' +
        '<title id="' + prefix + '-title">Live railway network. Select a station or service.</title>' +
        baseMap(layout, prefix) + tracksMarkup(layout) + stationOrder.map(s => stationMarkup(layout, s)).join(
          '') +
        serviceOrder.map(vehicleMarkup).join('') + '</svg>';
      // The text and stop mark form one button, including the space between them.
      // Measure native text metrics to keep neighboring stations' targets separate.
      for (const station of element.querySelectorAll('[data-station]')) {
        const box = station.getBBox();
        const hit = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
        hit.setAttribute('class', 'rail-target');
        for (const key of ['x', 'y', 'width', 'height']) hit.setAttribute(key, box[key]);
        station.prepend(hit);
      }
      paint();
      if (focusStation || focusService) {
        element.querySelector(focusStation ? '[data-station="' + focusStation + '"]' : '[data-service="' +
          focusService + '"]')?.focus();
      }
    }

    function paint() {
      if (destroyed || !layout) return;
      for (const group of element.querySelectorAll('[data-station]')) {
        group.setAttribute('aria-pressed', String(group.dataset.station === state.selectedStation));
      }
      for (const group of element.querySelectorAll('[data-service]')) {
        const service = group.dataset.service,
          pos = state.positions[service];
        const point = pos && location(layout, service, pos);
        if (!point) {
          group.setAttribute('visibility', 'hidden');
          group.setAttribute('tabindex', '-1');
          continue;
        }
        let dx = 0,
          dy = 0;
        const stopped = pos.from === pos.to || !pos.to;
        if (stopped) {
          // Label leaders separate services sharing a platform from the station button.
          [dx, dy] = dockOffset(layout, service, pos.from);
        }
        group.setAttribute('visibility', 'visible');
        group.setAttribute('tabindex', '0');
        group.setAttribute('aria-pressed', String(service === state.selectedService));
        group.setAttribute('transform', 'translate(' + point[0] + ' ' + point[1] + ')');
        group.querySelector('.rail-vehicle-badge').setAttribute('transform', 'translate(' + dx + ' ' + dy +
          ')');
        group.querySelector('.rail-leader').setAttribute('d', stopped ? 'M0 0L' + dx + ' ' + dy : '');
        const status = stopped ? 'at ' + stationNames[pos.from] : 'from ' + stationNames[pos.from] + ' to ' +
          stationNames[pos.to];
        group.setAttribute('aria-label', serviceNames[service][0] + ', ' + status);
      }
    }

    function activate(target) {
      const track = target.closest('[data-station],[data-service]');
      if (!track || !element.contains(track)) return;
      if (track.dataset.station) callbacks.onStation?.(track.dataset.station);
      if (track.dataset.service) callbacks.onService?.(track.dataset.service);
    }

    function click(event) {
      activate(event.target);
    }

    function keydown(event) {
      if ((event.key === 'Enter' || event.key === ' ') && event.target.closest(
          '[data-station],[data-service]')) {
        event.preventDefault();
        activate(event.target);
      }
    }
    element.addEventListener('click', click);
    element.addEventListener('keydown', keydown);
    draw();
    if (typeof ResizeObserver !== 'undefined') {
      observer = new ResizeObserver(draw);
      observer.observe(element);
    } else {
      window.addEventListener('resize', draw);
    }

    return {
      update(next = {}) {
        if (destroyed) return;
        state = {
          ...state,
          ...next
        };
        if (Array.isArray(next.vehicles)) {
          state.positions = Object.fromEntries(next.vehicles.map(v => [v.id, v]));
        }
        paint();
      },
      destroy() {
        destroyed = true;
        observer?.disconnect();
        window.removeEventListener('resize', draw);
        element.removeEventListener('click', click);
        element.removeEventListener('keydown', keydown);
        element.replaceChildren();
      }
    };
  }

  function dockOffset(layout, service, station) {
    if (station === 'island') return layout === narrow ? [-7, 20] : [-11, 18];
    if (station === 'central') return {
      local: [-35, 0],
      branch: [layout === narrow ? 45 : 52, 0],
      coast: [0, 23]
    } [service] || [0, 20];
    if (station === 'mill') return service === 'coast' ? [35, 17] : [-26, -9];
    if (station === 'quay') return service === 'ferry' ? [24, 15] : [-27, 0];
    if (station === 'north') return [24, 6];
    if (station === 'west') return layout === narrow ? [1, 19] : [25, 0];
    return [-27, 0];
  }

  window.RailMap = {
    mount
  };
})();
