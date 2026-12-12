// The sky layer is painted once per resize. Only the envelope, star and trail animate.
const OrbitArt = (() => {
  'use strict';
  const {
    start,
    home,
    width,
    height,
    distance,
    dock,
    pickup
  } = OrbitPost;
  const sky = document.getElementById('sky');
  const flight = document.getElementById('flight');
  const ink = '#171e47',
    cream = '#fff2cf';
  const tau = Math.PI * 2;
  const palettes = [
    ['#ff8f60', '#ef5547', '#ffb875', '#9e3461', '#ffe0ad'],
    ['#6cbff6', '#477fee', '#9ae8f4', '#473584', '#f6f4eb'],
    ['#56d1c1', '#1a998f', '#9cead0', '#186479', '#e2f7d0'],
    ['#b697fc', '#8e66de', '#edafff', '#573998', '#fbd9ed'],
    ['#ffcd62', '#f99c37', '#ffe28a', '#b65b38', '#fff2ba']
  ];
  let c, route, h, zoom, extra;

  function shape(d, fill, stroke, weight = 2) {
    const p = new Path2D(d);
    if (fill) {
      c.fillStyle = fill;
      c.fill(p);
    }
    if (stroke) {
      c.lineWidth = weight;
      c.strokeStyle = stroke;
      c.stroke(p);
    }
  }

  function oval(x, y, rx, ry, fill, stroke, weight = 2) {
    c.beginPath();
    c.ellipse(x, y, rx, ry, 0, 0, tau);
    if (fill) {
      c.fillStyle = fill;
      c.fill();
    }
    if (stroke) {
      c.strokeStyle = stroke;
      c.lineWidth = weight;
      c.stroke();
    }
  }

  function dot(x, y, r, fill, stroke, w) {
    oval(x, y, r, r, fill, stroke, w);
  }

  function place(x, y, size = 1, angle = 0) {
    c.save();
    c.translate(x, y);
    c.rotate(angle);
    c.scale(size, size);
  }

  function diamond(x, y, size, col) {
    place(x, y, size);
    shape('M0 -1Q.13 -.12 .86 0Q.1 .12 0 1Q-.13 .1 -.86 0Q-.12 -.12 0 -1', col);
    c.restore();
  }

  function paintSky() {
    const gradient = c.createLinearGradient(0, -extra, 360, h);
    gradient.addColorStop(0, '#111837');
    gradient.addColorStop(.52, '#202858');
    gradient.addColorStop(1, '#423972');
    c.fillStyle = gradient;
    c.fillRect(0, -extra, width, h);
    const cloud = c.createRadialGradient(842, 268, 20, 842, 268, 510);
    cloud.addColorStop(0, '#cb79a342');
    cloud.addColorStop(1, '#c372b000');
    c.fillStyle = cloud;
    c.fillRect(0, -extra, width, h);
    let state = 7643 + route.id;
    const rand = () => ((state = (1664525 * state + 1013904223) >>> 0) / 4294967296);
    place(0, 0);
    c.globalAlpha = .17;
    shape('M-20 482Q257 455 441 284T1060 -27L1060 54Q783 102 671 218T2 530Z', '#8a73cb');
    c.globalAlpha = .14;
    shape('M-10 454Q186 471 494 269T1020 39L1020 118Q827 88 465 351T-9 536Z', '#ab6fa5');
    c.restore();
    for (let i = 0; i < 275; i++) {
      const x = rand() * width,
        y = rand() * h - extra;
      const faint = (x < 300 && y < 100 - extra) || (x > 830 && y < 75 - extra);
      c.globalAlpha = faint ? .16 : rand() * .6 + .2;
      dot(x, y, rand() * 1.3 + .35, i % 3 ? '#fff5df' : '#99dafa');
    }
    c.globalAlpha = 1;
    for (const [x, y, s] of [
        [225, 178, 7],
        [77, 245, 4],
        [718, 60, 8],
        [386, 82, 5],
        [716, 267, 5],
        [792, 357, 9],
        [292, 433, 8],
        [613, 41, 4],
        [965, 168, 5]
      ]) {
      diamond(x, y, s, '#fff0c8');
    }
    for (const [x, y, size] of [
        [318, 118, 42],
        [765, 131, 25],
        [860, 397, 60],
        [122, 224, 17]
      ]) {
      place(x, y, size, -.48);
      const streak = c.createLinearGradient(0, 0, 1.6, 0);
      streak.addColorStop(0, '#acdaff99');
      streak.addColorStop(1, '#99cdf800');
      shape('M0 -.025 1.6 0 0 .025Z', streak);
      c.restore();
      dot(x, y, 1.65, '#c5e4fc');
    }
    // Fine stippling like a screen-printed travel poster.
    for (let i = 0; i < 22000; i++) {
      c.fillStyle = i % 2 ? '#fffdfa0b' : '#05052513';
      c.fillRect(rand() * width, rand() * h - extra, 1.15, 1.15);
    }
  }

  function planet(p, i) {
    const [base, band, lit, shade, shine] = palettes[p.colour];
    place(p.x, p.y, p.radius / 100, i % 2 ? .33 : -.24);
    const rings = route.id === 0 || (i === 0 && p.radius > 66 && route.id % 3 === 1);
    if (rings) {
      oval(0, 6, 151, 25, null, shade, 17);
      oval(0, 6, 151, 25, null, lit, 11);
      oval(0, 6, 166, 29, null, shine, 1.9);
    }
    const grad = c.createLinearGradient(-48, -100, 42, 96);
    grad.addColorStop(0, lit);
    grad.addColorStop(.55, base);
    grad.addColorStop(1, shade);
    dot(0, 0, 100, grad, ink, 3);
    c.save();
    c.clip();
    shape('M-106 -70Q-51 -47 81 -76L93 -56Q-2 -33 -102 -54Z', band);
    shape('M-104 -55Q-27 -30 96 -56L105 -43Q31 -24 -106 -46Z', shine);
    shape('M-114 -29Q-45 -7 -12 -22T109 -28V-12Q22 -26 0 -5T-113 -11Z', band);
    shape('M-102 20Q-73 33 -12 18T111 28L105 40Q23 24 0 37T-104 39Z', lit);
    shape('M-108 51Q-28 78 116 44L108 78Q-9 101 -96 68Z', band);
    shape('M-108 58Q-8 82 111 56', null, shine, 3);
    oval(-42, -18, 23, 8, lit);
    oval(-44, -17, 10, 4, band);
    oval(37, 59, 12, 3, lit);
    c.globalAlpha = .34;
    shape('M23 -108C89 -67 69 56 4 79Q-43 92 -105 35L-108 118H110V-109Z', '#3a245f');
    c.globalAlpha = .53;
    shape('M-100 12A100 100 0 0 1 34 -95Q-83 -82 -100 12Z', shine);
    c.globalAlpha = .25;
    for (let y = -100; y < 100; y += 5)
      for (let x = -100; x < 100; x += 5) {
        if (x + y < 65) continue;
        dot(x + (y % 10 ? 2 : 0), y, 1.4, ink);
      }
    c.restore();
    if (rings) {
      for (const [a, b, col, w] of [
          [151, 25, shade, 15],
          [151, 25, lit, 11],
          [153, 25, shine, 3],
          [166, 29, shine, 1.9]
        ]) {
        c.beginPath();
        c.ellipse(0, 6, a, b, 0, 0, Math.PI);
        c.strokeStyle = col;
        c.lineWidth = w;
        c.stroke();
      }
    }
    c.restore();
  }

  function moon(p, colour, rot) {
    const [base, band, lit, shade, shine] = palettes[colour];
    place(p.x, p.y, p.radius / 100, rot);
    dot(0, 0, 100, base, ink, 3);
    c.save();
    c.clip();
    shape('M-101 0A100 100 0 0 1 98 -5Q-1 -100 -101 0', lit);
    shape('M-115 -15 Q-49 -41 -7 -9T110 -47V111H-112Z', band);
    shape('M-105 54 Q-23 18 33 36T130 5V108H-106Z', shade);
    for (const [x, y, r] of [
        [-44, -53, 16],
        [4, -26, 11],
        [51, -45, 21],
        [-23, 14, 23],
        [57, 13, 12],
        [-72, -7, 7],
        [-10, -76, 5],
        [9, 53, 8],
        [-68, 42, 9]
      ]) {
      place(x, y, 1, x / 165);
      oval(0, 3, r, r * .57, lit);
      oval(0, 0, r, r * .54, shade);
      oval(-1, 2, r * .82, r * .34, band);
      c.restore();
    }
    shape('M-99 5A100 100 0 0 1 80 -61', null, shine, 4);
    c.restore();
    c.restore();
  }

  function landing() {
    const {
      x,
      y
    } = route.box;
    place(x, y, zoom);
    oval(9, 48, 23, 5, '#69285460');
    shape('M-2 11H10V46H-2Z', '#f39c55', ink, 2.6);
    shape('M4 25H9V43H4Z', '#c56643');
    shape('M-15 -23H20Q39 -23 39 -4V18H-15Z', '#fc493c', ink, 3);
    shape('M-10 -22H18Q34 -22 36 -10H-9Z', '#ff8552');
    shape('M-11 8H38V17H-11Z', '#c72e43');
    shape('M-33 18V-4Q-33 -23 -15 -23Q3 -23 3 -4V18Z', '#f66743', ink, 3);
    shape('M-28 13V-4Q-28 -18 -15 -18Q-2 -18 -2 -4V13Z', '#351f3d', ink, 2);
    shape('M-32 18L-50 31H-17L2 18Z', '#ff7650', ink, 2.6);
    shape('M20 1V-41H44V-28H23V1Z', '#ffcd59', ink, 2.6);
    dot(21, 1, 5, '#ffda73', ink, 2.3);
    diamond(53, -17, 7, '#ffe190');
    c.restore();
  }

  function prepare(r) {
    route = r;
    const w = sky.clientWidth;
    if (!w) return;
    h = sky.clientHeight / w * width;
    extra = (h - height) / 2;
    zoom = w < 540 ? 1.25 : 1;
    for (const layer of [sky, flight]) {
      const d = Math.min(2, Math.max(1, window.devicePixelRatio));
      layer.width = Math.round(w * d);
      layer.height = Math.round(layer.clientHeight * d);
      c = layer.getContext('2d');
      const scale = layer.width / width;
      c.setTransform(scale, 0, 0, scale, 0, extra * scale);
      c.lineCap = 'round';
      c.lineJoin = 'round';
    }
    c = sky.getContext('2d');
    paintSky();
    route.planets.forEach(planet);
    moon(home, 2, .31);
    moon(route.moon, 4, -.36);
    landing();
    place(start.x, start.y, 1);
    shape('M-23 20H-9L-26 49H-43Z', '#def7ee', ink, 3);
    shape('M-19 37H-38L-31 25H-12Z', '#f05439', ink, 1.6);
    dot(-13, 17, 14, '#7db5ce', ink, 3);
    dot(-13, 17, 7, '#fbc36a', ink, 2);
    c.restore();
    c = flight.getContext('2d');
  }

  function star(x, y, t) {
    const glow = c.createRadialGradient(x, y, 1, x, y, 44);
    glow.addColorStop(0, '#ffac38aa');
    glow.addColorStop(1, '#ffac3800');
    dot(x, y, 44, glow);
    place(x, y, zoom * (1 + .06 * Math.sin(t * 3)), Math.sin(t * 1.7) * .09);
    shape('M0 -23 7 -8 23 -6 11 6 14 22 0 14 -14 22 -11 6 -23 -6 -7 -8Z', '#bc6433', ink, 3);
    shape('M0 -23 7 -9 22 -7 10 4 13 19 0 12 -13 19 -10 4 -22 -7 -7 -9Z', '#ffc945', '#fff1a4', 2.6);
    shape('M-13 -5 -4 -7 0 -16 0 -2 -7 5Z', '#fff9c9');
    diamond(-30, -16, 5, cream);
    diamond(25, 19, 3, cream);
    c.restore();
  }

  function letter(x, y, a) {
    place(x, y, zoom, a);
    for (const [y2, x2] of [
        [-8, -43],
        [0, -52],
        [8, -39]
      ]) {
      c.lineWidth = 3;
      c.strokeStyle = '#ffdb8d';
      c.beginPath();
      c.moveTo(-26, y2);
      c.lineTo(x2, y2);
      c.stroke();
    }
    shape('M-25 -17H25V17H-25Z', cream, ink, 3);
    shape('M-24 16L-1 -5L24 16Z', '#ffd194', ink, 2);
    shape('M-24 -16L0 4L24 -16Z', '#fff8dc', ink, 2);
    dot(0, 3, 5, '#fc5138', ink, 1.6);
    c.restore();
  }

  function draw(path, index, captured, hint, stamp, t) {
    if (!c || !route) return;
    c.clearRect(0, -extra, width, h + 2);
    const pts = path.points;
    const active = index !== null;
    const here = active ? index : 0;
    if (stamp) {
      c.globalAlpha = .16;
      c.beginPath();
      c.moveTo(start.x, start.y);
      for (const p of stamp) c.lineTo(p.x, p.y);
      c.strokeStyle = '#ffdbc4';
      c.lineWidth = 2.7;
      c.stroke();
      c.globalAlpha = 1;
    }
    if (!active) {
      let prev = start,
        dist = 0;
      const span = hint ? 1800 : 540;
      for (const p of pts) {
        const dx = distance(prev, p);
        if (dx < 16) continue;
        prev = p;
        dist += dx;
        if (dist > span) break;
        c.globalAlpha = hint ? .95 : Math.min(1, .09 + (span - dist) / 180);
        dot(p.x, p.y, (dist < 100 ? 4.1 : 3.3) * zoom, hint ? '#8df5d5' : '#fff5c8', ink, 1);
      }
      c.globalAlpha = 1;
    } else {
      for (let i = here - 1; i > Math.max(0, here - 60); i -= 3) {
        c.globalAlpha = 1 - (here - i) / 60;
        dot(pts[i].x, pts[i].y, 3.7 * zoom, '#fff3bf');
      }
      c.globalAlpha = 1;
    }
    const box = route.box;
    c.save();
    c.setLineDash([4, 8]);
    dot(box.x, box.y, dock * 1.48 * zoom, null, '#ffeab782', 1.8);
    c.restore();
    if (!captured) star(route.star.x, route.star.y, t);
    else if (active) {
      for (let i = 0; i < 9; i++) {
        const a = i * tau / 9,
          k = 28 + 3 * Math.cos(t * 5 + i);
        diamond(route.star.x + Math.cos(a) * k, route.star.y + Math.sin(a) * k, 5, '#ffd363');
      }
    }
    const j = Math.min(here, pts.length - 2);
    const angle = Math.atan2(pts[j + 1].y - pts[j].y, pts[j + 1].x - pts[j].x);
    letter(pts[here].x, pts[here].y, angle);
  }

  function coords(event) {
    const rect = flight.getBoundingClientRect();
    return {
      x: (event.clientX - rect.left) / rect.width * width,
      y: (event.clientY - rect.top) / rect.height * h - extra
    };
  }
  return {
    draw,
    prepare,
    coords
  };
})();
