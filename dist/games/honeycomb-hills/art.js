(function() {
  'use strict';
  const hive = [
    '<path d="M-32 28h64v6h-64z" fill="#664126"/>',
    '<path d="M-8-23Q-9-42 0-41 9-42 8-23" fill="none" stroke="#9e561a" stroke-width="5"/>',
    ...[15, 21, 26, 29, 31, 32].map((w, i) => {
      const y = -32 + 10 * i;
      return '<rect x="' + (-w) + '" y="' + y + '" width="' + w * 2 +
        '" height="14" rx="7" fill="#e6981f" stroke="#985523" stroke-width="2"/>' +
        '<path d="M' + (6 - w) + ' ' + (y + 4) + 'h' + (w * 1.66 - 7) +
        '" stroke="#ffce53" stroke-width="4" stroke-linecap="round"/>';
    }),
    '<path d="M-10 30v-13a10 10 0 0 1 20 0v13" fill="#402819" stroke="#d77d13" stroke-width="2"/>'
  ].join('');

  function bloom(t, x, y, s, angle) {
    const poppy = t === 1;
    const petals = Array.from({
        length: poppy ? 5 : 9
      }, (_, i) =>
      '<ellipse rx="' + (poppy ? 10 : 4.5) + '" ry="10" cy="-10" transform="rotate(' + (i * (poppy ? 72 :
        40)) + ')" fill="' +
      (poppy ? (i % 2 ? '#ff7246' : '#ed4e2f') : (i % 2 ? '#fffde1' : '#fff')) + '"/>').join('');
    const spike = Array.from({
        length: 6
      }, (_, i) =>
      '<ellipse cx="' + (i % 2 ? 3 : -3) + '" cy="' + (-5 * i + 9) + '" rx="5" ry="8" transform="rotate(' +
      (i % 2 ? 32 : -32) + ' ' + (i % 2 ? 3 : -3) + ' ' + (-5 * i + 9) + ')" fill="' + ['#6942b4',
        '#8553cb', '#a77be6'
      ][Math.floor(i / 2)] + '"/>').join('');
    return '<g transform="translate(' + x + ' ' + y + ') scale(' + s + ') rotate(' + angle + ')">' +
      '<path d="M0 29Q-13 34-19 19 0 17 0 29Q4 11 15 13 14 28 0 29" fill="#3b7640"/>' +
      '<path d="M0 34V0" stroke="#296440" stroke-width="3"/>' +
      (t === 3 ? spike + '<ellipse rx="5" ry="7" cy="-21" fill="#c9aaf9"/>' :
        petals + '<circle r="7" fill="' + (poppy ? '#5a2727' : '#f2a71d') +
        '"/><circle cx="-2" cy="-2" r="2.6" fill="#ffda50"/>') +
      '</g>';
  }

  const flowers = t => t === 3 ?
    bloom(t, -22, 1, .98, -23) + bloom(t, 22, 1, .98, 23) + bloom(t, 0, -12, 1.1, 0) + bloom(t, 1, 12, .85,
    5) :
    bloom(t, 0, -17, 1.03, -8) + bloom(t, -20, 5, .92, -23) + bloom(t, 20, 5, .92, 22) + bloom(t, 0, 17, .75,
      4);
  const shape =
    'M-4-57Q0-60 4-57L48-32Q52-30 52-25V25Q52 30 48 32L4 57Q0 60-4 57L-48 32Q-52 30-52 25V-25Q-52-30-48-32Z';

  function tile(t, complete = false) {
    const fill = ['#aacc69', '#f5ba6e', '#cee482', '#c8badc', '#ffd96d'][t];
    const side = ['#508141', '#ae6032', '#6b913d', '#7166a2', '#b7721d'][t];
    const art = t === 4 ? hive : t ? flowers(t) :
      '<path d="M-28 14l-3-5m7 5 1-6M19-18l-1-6m4 7 4-5M24 21h5M-8-34h5M-33-12h5M-8 28h5" fill="none" stroke="#699b45" stroke-linecap="round" opacity=".54" stroke-width="3"/>';
    return '<svg aria-hidden="true" viewBox="-56 -62 112 128" xmlns="http://www.w3.org/2000/svg">' +
      '<path d="' + shape + '" transform="translate(0 5)" fill="' + side +
      '" stroke="#365634" stroke-width="2"/>' +
      '<path class="face" d="' + shape + '" fill="' + fill + '" stroke="' + (complete ? '#fffa93' :
      '#f9ebaa') + '" stroke-width="' + (complete ? 5 : 2) + '"/>' +
      '<path d="' + shape +
      '" transform="scale(.926)" fill="none" stroke="#375832" opacity=".22" stroke-dasharray="4 5" stroke-width="1.7"/>' +
      art + (complete ?
        '<path d="M30-32l3 9 9 1-7 6 2 9-7-5-8 5 3-9-8-6 10-1Z" fill="#fff8a0" stroke="#834719" stroke-width="2"/>' :
        '') + '</svg>';
  }
  window.tileArt = tile;
})();
