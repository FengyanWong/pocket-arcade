/* Small botanical drawings for the keys and the meadow below the score. */
(() => {
  const petals = [
    ['#fff8d4','#e2d3a0','#e79525',10,9,19],
    ['#f98566','#cc4c34','#482f27',5,17,19],
    ['#ffc84e','#ec8a27','#79451e',9,11,19],
    ['#b7a5f6','#7f6ac6','#ffcf69',6,14,19],
    ['#fa9aa9','#d65378','#ffd96e',5,16,18],
    ['#9adeee','#448dab','#f9da86',7,13,19]
  ];
  function flower(index) {
    if (index === 6) return '<path fill="#ffe6bf" d="M44 46Q46 61 37 72Q45 83 61 76Q54 62 58 43Z"/><path fill="#eb7351" d="M14 50C18 39 35 15 51 16Q72 15 87 51Q55 66 14 50Z"/><path fill="#b13e27" d="M14 50Q55 56 87 51Q55 68 14 50"/><g fill="#fff5c9"><circle cx="36" cy="38" r="6"/><circle cx="55" cy="27" r="5"/><circle cx="67" cy="42" r="4"/></g>';
    if (index === 7) return '<g transform="rotate(22 50 50)"><path fill="#d78743" d="M24 44Q21 73 51 86Q78 72 76 44Z"/><path fill="#fdbf5e" d="M26 43Q26 73 51 84Q39 72 40 43Z"/><path fill="#8dc471" d="M46 29Q49 18 66 10L68 15L53 30M19 48Q17 23 50 23Q83 23 81 48Q46 58 19 48"/><path d="M25 43L38 31L50 43L62 31L75 43" stroke="#467d55" stroke-width="4" fill="none"/></g>';
    const [light, shade, center, count, width, length] = petals[index];
    let petalsSVG = '';
    for (let i = 0; i < count; i++) {
      const angle = 360 * i / count + 8;
      petalsSVG += '<g transform="rotate(' + angle + ' 50 48)"><ellipse fill="' + shade + '" cx="50" cy="29" rx="' + width + '" ry="' + length + '"/><ellipse fill="' + light + '" cx="49" cy="27" rx="' + (width - 1) + '" ry="' + (length - 1) + '"/><path d="M47 23L50 45L53 22L50 31Z" fill="' + shade + '" opacity=".72"/></g>';
    }
    return petalsSVG + '<circle cx="50" cy="48" r="13.5" fill="' + center + '"/><path fill="#ffeb99" d="M43 41h5v5h-5zm7 10h4v4h-4zm3-9h4v4h-4z"/>';
  }
  const heads = Array.from({length: 8}, (_, i) => flower(i));
  function sprite(index) {
    return '<svg viewBox="0 0 100 100" aria-hidden="true">' + heads[index] + '</svg>';
  }
  let state = 121;
  const rnd = () => (state = state * 16807 % 2147483647) / 2147483647;
  function draw() {
    const host = document.getElementById('meadow');
    const w = host.clientWidth || 800;
    const h = host.clientHeight || 68;
    state = 121;
    let scene = '<svg viewBox="0 0 ' + w + ' ' + h + '" preserveAspectRatio="none">';
    const colors = ['#386b52','#599063','#2c6045','#76a366','#80a951','#678954'];
    for (let x = -5; x < w + 8; x += 6 + rnd() * 12) {
      const height = Math.ceil(h * (.18 + .57 * rnd()));
      const bend = -12 + rnd() * 24;
      const color = colors[Math.floor(rnd() * colors.length)];
      scene += '<g transform="translate(' + x + ' ' + (h + 2) + ') rotate(' + bend + ')"><path d="M0 3V-' + height + '" stroke="' + color + '" stroke-width="1.6"/>';
      for (let j = 0; j < height - 4; j += 6) {
        scene += '<path d="M0 0Q-11 -4 -10 -14Q0 -11 0 0" fill="' + color + '" transform="translate(0 -' + j + ') scale(' + (j % 12 ? -1 : 1) + ' 1)"/>';
      }
      const roll = rnd();
      if (roll > .7) {
        const size = (.11 + rnd() * .14) * Math.min(1, h / 60);
        scene += '<g transform="translate(0 -' + height + ') scale(' + size + ') translate(-50 -50)">' + heads[Math.floor(rnd() * 6)] + '</g>';
      }
      scene += '</g>';
    }
    host.innerHTML = scene + '</svg>';
  }
  draw();
  if (window.ResizeObserver) new ResizeObserver(draw).observe(document.getElementById('meadow'));
  window.Flowers = { sprite };
})();
