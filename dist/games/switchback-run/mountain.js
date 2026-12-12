/* Depth is measured in metres in front of the skier. The snow plane, flags,
   fence posts, pines and tracks all share one perspective transform. */
(() => {
  'use strict';
  const palettes = [
    ['#167ac0', '#bdeefd', '#ffdc71', '#81afce', '#437ca7', '#20587e', '#d8effc', '#f8fdff', '#a8cced',
      '#154a57', '#28706e', '#fbfcf9'
    ],
    ['#70539a', '#ffb08c', '#fff5bb', '#cd8395', '#945a83', '#643866', '#ffe4d9', '#fff9ea', '#d6b7d2',
      '#362f54', '#665077', '#ffddd8'
    ],
    ['#101b49', '#5482c6', '#fffde3', '#4269a1', '#2a4784', '#1e2e69', '#93b8e8', '#d2e6ff', '#6a91ca',
      '#131937', '#222e56', '#8eade1'
    ]
  ];

  function brush(c) {
    const line = (p, color, thickness, stroke) => {
      c.beginPath();
      c.moveTo(p[0], p[1]);
      for (let i = 2; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]);
      if (stroke) {
        c.strokeStyle = color;
        c.lineWidth = thickness;
        c.stroke();
      } else {
        c.closePath();
        c.fillStyle = color;
        c.fill();
      }
    };
    const circle = (x, y, r, color) => {
      c.fillStyle = color;
      c.beginPath();
      c.arc(x, y, r, 0, Math.PI * 2);
      c.fill();
    };
    const gradient = (y1, y2, ...values) => {
      const g = c.createLinearGradient(0, y1, 0, y2);
      values.forEach((v, i) => g.addColorStop(i / (values.length - 1), v));
      return g;
    };
    const rect = (x, y, w, h, color) => {
      c.fillStyle = color;
      c.fillRect(x, y, w, h);
    };
    return {
      poly: line,
      stroke: (p, color, thickness) => line(p, color, thickness, true),
      circle,
      gradient,
      rect
    };
  }

  function landscape(canvas, w, h, id) {
    const c = canvas.getContext('2d');
    const {
      poly,
      circle,
      gradient,
      rect
    } = brush(c);
    const [sky, haze, sun, far, mid, near, snow, light, shadow, , , cap] = palettes[id];
    let n = 23917;
    const rnd = () => ((n = n * 16807 % 2147483647) / 2147483647);
    const top = h * .38;
    rect(0, 0, w, top + 2, gradient(0, top, sky, haze));
    const sx = w * (id === 1 ? .62 : .69),
      sy = top * (id === 1 ? .58 : .32);
    const radius = Math.min(w * .055, h * .063);
    if (id === 2)
      for (let i = 0; i < 100; i++) circle(w * rnd(), rnd() * top, rnd() * 1.25 + .3, '#f9ffffa6');
    const glow = c.createRadialGradient(sx, sy, 0, sx, sy, radius * 2.7);
    glow.addColorStop(0, sun + 'bf');
    glow.addColorStop(1, sun + '00');
    circle(sx, sy, radius * 2.7, glow);
    circle(sx, sy, radius, sun);
    for (let i = 0; i < 13; i++) {
      const x = w * rnd(),
        y = top * (rnd() * .61 + .07),
        r = w * (.05 + rnd() * .19);
      poly([x - r, y, x - r * .43, y - 2, x - r * .23, y - 6, x + r * .1, y - 4, x + r, y + 1, x, y + 2],
        id === 2 ? '#738ed038' : '#fff6dd58');
    }

    function peak(x, y, baseWidth, shade, capColor, rock) {
      const b = baseWidth,
        a = top - y;
      c.save();
      c.translate(x, y);
      c.scale(b, a);
      poly([-1, .99, -.72, .76, -.69, .68, -.55, .6, -.4, .35, -.33, .41, -.21, .26, -.15, .23, 0, 0, .19,
        .21, .22, .19, .52, .56, .6, .58, .81, .8, 1, .92, 1, 1.1, -1, 1.1
      ], shade);
      poly([0, 0, .19, .21, .22, .19, .52, .56, .6, .58, .81, .8, .62, .72, .75, .91, .45, .62, .52, .81,
        .2, .53, .33, .84, .08, .42, .05, .66, -.04, .19
      ], capColor);
      poly([-.4, .35, -.33, .41, -.21, .26, -.15, .23, 0, 0, -.11, .32, -.24, .55, -.19, .3, -.36, .5, -.37,
        .43, -.56, .63
      ], capColor);
      poly([-.21, .43, -.31, .76, -.44, .94, -.21, .77, -.08, .45, -.085, .62, .03, .31, 0, .85, .34, 1.07,
        -.78, 1.07, -.5, .89
      ], rock);
      poly([.13, .16, .29, .39, .2, .34, .37, .57, .18, .39], shade);
      c.restore();
    }
    for (let i = 0; i < 13; i++) peak(i * w / 12, top * (.42 + rnd() * .27), w * .165, far, shadow, far);
    peak(w * .85, top * .27, w * .22, mid, cap, near);
    peak(w * .32, top * .105, w * .235, mid, light, near);
    peak(w * .14, top * .42, w * .2, near, shadow, near);
    peak(w * .96, top * .53, w * .2, near, shadow, near);
    poly([0, top * .62, w * .3, top * .77, w * .58, top * .98, w, top * .64, w, top + 1, 0, top + 1], mid);
    for (let x = 0; x <= w; x += 2.5) {
      const y = top * (.97 - Math.abs(x / w - .52) * .5 + .022 * Math.sin(x * .025));
      poly([x - 4, top + 1, x - 2, y, x, y - 1 - rnd() * 10, x + 3, y, x + 4, top + 1], near);
    }
    rect(0, top - 29, w, 30, gradient(top - 29, top, snow + '00', snow + 'cc'));
    rect(0, top, w, h - top, gradient(top, h, snow, light, snow));
  }

  function build(canvas) {
    const c = canvas.getContext('2d');
    const {
      poly,
      stroke,
      circle,
      rect
    } = brush(c);
    let w, h, ratio, art, previousId;
    const horizon = .38,
      foot = .82,
      depth = 16;
    let scale, cam, palette;
    const {
      clamp
    } = SkiRun;
    const project = (x, z) => {
      const d = depth / (depth + z);
      return [w * .5 + (x - cam) * scale * d, h * (horizon + (foot - horizon) * d), scale * d];
    };

    function resize(id) {
      const bounds = canvas.getBoundingClientRect();
      ratio = Math.min(2, window.devicePixelRatio || 1);
      w = bounds.width;
      h = bounds.height;
      if (!w || !h) return;
      canvas.width = Math.round(w * ratio);
      canvas.height = Math.round(h * ratio);
      c.setTransform(ratio, 0, 0, ratio, 0, 0);
      art = document.createElement('canvas');
      art.width = canvas.width;
      art.height = canvas.height;
      art.getContext('2d').scale(ratio, ratio);
      landscape(art, w, h, id);
      previousId = id;
      palette = palettes[id];
      scale = Math.min(w * .071, h * .093);
    }

    function pine(x, y, s) {
      if (x + s * 1.5 < 0 || x - s * 1.5 > w) return;
      const [, , , , , , , , shadow, dark, green, cap] = palette;
      c.save();
      c.translate(x, y);
      c.scale(s, s);
      poly([-.5, 0, 2, .15, 3.8, .15, .5, -.06], shadow);
      rect(-.12, -1.5, .24, 1.55, dark);
      for (let j = 0; j < 4; j++) {
        const top = -2.6 - j * .89,
          l = -.45 - j * .91,
          r = 1.4 - j * .25;
        poly([0, top, -r * .89, l - .28, -r, l, -.31, l - .07, 0, l + .12, r * .53, l - .02, r, l], dark);
        poly([0, top, r, l, r * .46, l - .33, r * .24, l - .18, 0, l - .44], green);
        poly([0, top - .15, -r * .82, l - .48, -r * .36, l - .76, -r * .42, l - .53, 0, l - .95, r * .39,
          l - .62, r * .33, l - .86, r * .8, l - .51
        ], cap);
      }
      c.restore();
    }

    function lift(time) {
      const z = Math.min(1.1, h / 550, w / 650);
      const x0 = w * .02,
        y0 = h * .039,
        x1 = w * .28,
        y1 = h * .29;
      stroke([0, h * .02, x1, y1], '#1c3759', 1.6);
      stroke([x1 - 3, y1, x1 - 6, h * .37, x1 + 6, h * .37, x1 + 1, y1], '#1c3759', 2.2);
      stroke([x1 - 9, y1 - 1, x1 + 8, y1 - 1], '#1c3759', 3);
      const p = .52 + Math.sin(time * .21) * .29;
      c.save();
      c.translate(x0 + (x1 - x0) * p, y0 + (y1 - y0) * p);
      c.scale(z, z);
      stroke([0, -1, 0, 13], '#1a3754', 2.7);
      poly([-15, 11, 14, 11, 16, 21, 13, 34, -12, 34, -16, 22], '#ac2634');
      rect(-12, 13, 24, 18, '#f14d3e');
      rect(-12, 14, 24, 10, '#203550');
      rect(-10, 14, 7, 8, '#6494af');
      rect(1, 14, 8, 8, '#6494af');
      rect(-12, 26, 24, 2, '#fff7db');
      rect(-16, 9, 32, 4, '#142a43');
      c.restore();
    }

    function pole(x, y, r, dir, color) {
      c.save();
      c.translate(x, y);
      c.scale(r * dir, r);
      stroke([0, 0, 0, -3.3], '#173047', .106);
      stroke([0, -.21, 0, -3.24], color, .068);
      poly([0, -3.15, 1.2, -3.07, 1.58, -3.16, 1.47, -2.02, .48, -1.92, 0, -2.05], color);
      poly([.79, -3.09, 1.2, -3.07, 1.58, -3.16, 1.47, -2.02, .84, -1.95], '#12204226');
      rect(.22, -3.13, .18, 1.13, '#fffbea');
      circle(0, -3.3, .095, color);
      c.restore();
    }

    function gate(s, g, i) {
      const z = g.distance - s.distance;
      if (z < -5 || z > 166) return;
      const [x, y, r] = project(g.x, z);
      const color = i % 2 ? '#1956b7' : '#e73a29',
        gap = s.course.radius * r;
      poly([x - gap, y, x + gap, y, x + gap + r * .09, y + r * .115, x - gap - r * .09, y + r * .115],
        color + '88');
      for (const sign of [-1, 1]) {
        const a = x + sign * gap;
        poly([a - .13 * r, y, a + .13 * r, y, a + 1.9 * r, y + r * .16, a + 1.3 * r, y + r * .17], palette[
          8]);
        pole(a, y, r, sign, color);
      }
      if (i === s.passed && r > 10) {
        const size = Math.max(10, Math.min(16, r * .8));
        c.font = 'bold ' + size + 'px Arial, sans-serif';
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        const label = y - 2.96 * r;
        circle(x, label, size * .87, '#ffffff');
        circle(x, label, size * .74, color);
        c.fillStyle = '#fff';
        c.fillText(i + 1, x, label + 1);
      }
    }

    function finish(s) {
      const z = s.course.length - s.distance;
      if (z > 130) return;
      const [x, y, r] = project(0, z);
      c.save();
      c.translate(x, y);
      c.scale(r, r);
      rect(-10, -4.7, 20, 1.55, '#233448');
      rect(-10, -4.7, .29, 4.7, '#233448');
      rect(9.71, -4.7, .29, 4.7, '#233448');
      for (let i = 0; i < 40; i++) {
        rect(i * .5 - 10, -4.7 + (i % 2) * .5, .5, .5, 'white');
        rect(i * .5 - 10, -3.7 - (i % 2) * .5, .5, .5, 'white');
      }
      rect(-3, -4.7, 6, 1.55, '#e73a29');
      c.textBaseline = 'middle';
      c.textAlign = 'center';
      c.fillStyle = '#fff';
      c.font = 'bold 1.1px sans-serif';
      c.fillText('FINISH', 0, -3.9);
      c.restore();
    }

    function skier(s, time, tracks) {
      const [x, y] = project(s.x, 0), a = Math.min(h * .00213, w * .00237);
      const navy = '#14293f',
        teal = '#24476a',
        red = '#df3226',
        coral = '#ff5942',
        ivory = '#fff3d4';
      const lean = s.lean,
        tuck = s.tuck;
      c.lineJoin = 'round';
      c.lineCap = 'round';
      for (const sign of [-1, 1]) {
        const path = [x + sign * 15 * a, y];
        for (let i = tracks.length - 1; i >= 0; i--) {
          const t = tracks[i],
            p = project(t.x, t.distance - s.distance);
          path.push(p[0] + sign * 15 * a * p[2] / scale, p[1]);
        }
        if (path.length === 2) path.push(path[0], h);
        stroke(path, palette[8], 4 * a);
        stroke(path, palette[7], 1.4 * a);
      }
      c.save();
      c.translate(x, y);
      c.scale(a, a);
      poly([-26, 4, 14, -5, 115, 20, 107, 24, 42, 18], palette[8]);
      for (const sign of [-1, 1]) {
        c.save();
        c.translate(sign * 15, 0);
        c.rotate(.25 * lean - sign * .04);
        stroke([0, 23, 0, -24], navy, 8);
        stroke([0, 21, 0, -23], coral, 5);
        stroke([0, 17, 0, 20], ivory, 5);
        c.restore();
      }
      const hip = lean * 12,
        body = lean * 27;
      for (const sign of [-1, 1]) {
        const leg = [sign * 16, 0, sign * 13 + lean * 6, -18, hip + sign * 8, -34 + tuck * 8];
        stroke(leg, navy, 15);
        stroke(leg, teal, 10);
        stroke([sign * 16, -2, sign * 16, -8], navy, 13);
        stroke([sign * 16, -4, sign * 16, -5], ivory, 9);
        const hand = body + sign * (31 - 9 * tuck);
        stroke([hand, -32, hand + sign * 13 - lean * 14, 10], navy, 2.4);
        stroke([hand + sign * 10 - lean * 13, 7, hand + sign * 16 - lean * 13, 7], navy, 3);
        const arm = [body + sign * 11, -56 + tuck * 12, body + sign * 22, -48 + tuck * 9, hand, -34 + tuck *
          4
        ];
        stroke(arm, navy, 12);
        stroke(arm, red, 9);
        circle(hand, -32 + tuck * 4, 6.3, navy);
      }
      c.translate(hip, -30 + tuck * 8);
      c.rotate(lean * .36);
      c.scale(1, 1 - tuck * .18);
      poly([-16, 0, -18, -28, -10, -37, 9, -37, 18, -28, 16, 0, 5, 4, -5, 4], navy);
      poly([-15, -2, -16, -27, -9, -35, 9, -35, 16, -27, 15, -2, 5, 1, -5, 1], red);
      poly([-10, -4, -15, -29, 6, -34, 11, -5], coral);
      poly([-16, -28, 0, -21, 16, -28, 16, -21, 0, -14, -16, -21], ivory);
      circle(0, -40, 14.5, navy);
      circle(0, -43, 13.5, ivory);
      poly([-13, -46, -8, -54, 0, -56, 6, -54, -4, -52], '#fff');
      rect(-14, -45, 28, 6, teal);
      rect(-4, -45, 8, 6, navy);
      rect(-2, -44, 4, 3, '#66acc8');
      c.restore();
      if (s.speed > 1) {
        const p = clamp(s.speed / 18, 0, 1);
        for (let i = 0; i < 48; i++) {
          const f = (time * 3 + i * .671) % 1;
          const dx = (i % 2 ? 1 : -1) * (15 + f * (7 + i * .65)) - lean * f * 54;
          const dy = f * 34 - Math.sin(f * Math.PI) * (i % 13 + Math.abs(lean) * 15);
          circle(x + dx * a, y + dy * a, (1.8 - f) * p * a, '#ffffffef');
        }
      }
    }

    function draw(s, time, tracks) {
      if (!art || previousId !== s.course.id) resize(s.course.id);
      if (!w || !h) return;
      cam = s.x * clamp(1 - w / scale * .023, .48, .83);
      c.drawImage(art, 0, 0, w, h);
      lift(time);
      const top = h * horizon;
      for (const sign of [-1, 1]) {
        const edge = project(sign * 10, -5);
        poly([w * .5, top, edge[0], edge[1], sign < 0 ? 0 : w, h, sign < 0 ? 0 : w, top], palette[8]);
        poly([w * .5, top, edge[0], edge[1], edge[0] + sign * 30, h], palette[7]);
        for (let i = 1; i <= 9; i++) {
          const tip = project(sign * (2 + i * 1.4), -5);
          stroke([w * .5, top, tip[0], tip[1]], palette[8] + '55', 1);
        }
      }
      const first = Math.ceil((s.distance - 5) / 4);
      for (let i = first + 57; i >= first; i--) {
        const z = i * 4 - s.distance;
        for (const sign of [-1, 1]) {
          const n = Math.sin(i * 76.43 + sign * 2.83);
          const [x, y, r] = project(sign * (12.2 + n * 1.6), z);
          pine(x, y, r * (.98 + n * .33));
          const p = project(sign * (17.4 - n * 2.4), z);
          pine(p[0], p[1], p[2] * (1.2 - n * .45));
          if (i % 2 === 0) {
            const f = project(sign * 9.72, z),
              f2 = project(sign * 9.72, z + 8);
            stroke([f[0], f[1] - f[2] * .71, f2[0], f2[1] - f2[2] * .71], '#ef8046', Math.max(1, f[2] *
              .045));
            rect(f[0], f[1] - f[2], Math.max(1.2, f[2] * .09), f[2], '#ca5538');
          }
          if (z < 70) {
            const p = project(sign * (4.7 + 4.4 * Math.sin(i * 13.67 + sign)), z);
            poly([p[0], p[1], p[0] + .27 * r, p[1], p[0] - .23 * r, p[1] + .06 * r], palette[8] + 'cd');
          }
        }
      }
      finish(s);
      for (let i = s.course.gates.length - 1; i >= 0; i--) gate(s, s.course.gates[i], i);
      skier(s, time, tracks);
    }
    return {
      draw,
      resize
    };
  }
  window.Mountain = {
    build
  };
})();
