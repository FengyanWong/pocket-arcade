// Sundown Keys — the public beach and fishing pier.
window.buildBeach = function (scene, api) {
  'use strict';
  const { box, solid, sign } = api;
  const white = 0xfff7dc, coral = 0xff5349, mango = 0xffba2b, mint = 0x1bd6c5;
  const navy = 0x14455d, wood = 0xbb704c, sunwood = 0xe5a469, pink = 0xff5488;
  const { PI, sin, cos } = Math;

  // One vertex-coloured mesh for all the shapes that aren't boxes.
  const xyz = [], rgb = [], tint = new THREE.Color();
  function tri(a, b, c, color) {
    xyz.push(...a, ...b, ...c);
    tint.setHex(color);
    for (let i = 0; i < 3; i++) rgb.push(tint.r, tint.g, tint.b);
  }
  function quad(a, b, c, d, color) {
    tri(a, b, c, color);
    tri(a, c, d, color);
  }

  function parasol(x, z, color, angle) {
    box(x, 1.18, z, .085, 2.36, .085, wood);
    box(x, 2.44, z, .12, .18, .12, white);
    solid(x, z, .18, .18, 2.4);
    const pt = (i, r, y) => [x + r * cos(angle + i * PI / 6), y, z + r * sin(angle + i * PI / 6)];
    for (let i = 0; i < 12; i++) {
      const cloth = i % 2 ? white : color;
      const a = pt(i, 1.12, 2.15), b = pt(i + 1, 1.12, 2.15);
      const c = pt(i, 1.66, 1.9), d = pt(i + 1, 1.66, 1.9);
      tri([x, 2.43, z], b, a, cloth);
      quad(a, b, d, c, cloth);
      tri(c, d, pt(i + .5, 1.6, 1.71), cloth);
    }
    // A beach blanket with contrast bands and a rolled headrest.
    const tx = x + 1.15, tz = z + 1.35;
    box(tx, .016, tz, 1.04, .028, 2.12, white, angle);
    for (let i = -3; i <= 3; i++) {
      box(tx + sin(angle) * i * .28, .035, tz + cos(angle) * i * .28, 1.04, .012, .137, color, angle);
    }
    box(tx - sin(angle) * .87, .102, tz - cos(angle) * .87, .82, .15, .21, white, angle);
  }
  [
    [107, -94, mint], [121, -90, coral], [114, -84, mango],
    [123, -73, pink], [108, -65, coral], [120, -60, mint],
    [112, -53, pink], [123, -49, mango], [108, -30, mango],
    [119, -26, pink], [106.8, -12, mint], [123, 5, coral],
    [109, 7, pink], [123, 15, mint], [122, 32, mango],
    [108, 39, coral], [117, 43, mint], [123, 51, pink],
    [107, 62, mango], [121, 69, mint], [111, 74, pink],
    [122, 82, coral], [108, 89, mint], [116, 94, mango]
  ].forEach(([x, z, color], i) => parasol(x, z, color, (i * 1.97) % PI - PI / 2));

  // Rescue rings in the vertical XY plane.
  function ring(x, y, z, r) {
    const p = (i, f) => [x + r * f * cos(i * PI / 8), y + r * f * sin(i * PI / 8), z];
    for (let i = 0; i < 16; i++) {
      quad(p(i, 1), p(i + 1, 1), p(i + 1, .56), p(i, .56), i % 4 === 0 ? white : coral);
    }
  }
  function station(x, z, wall, trim, number) {
    const part = (dx, y, dz, w, h, d, c, ...angles) => box(x + dx, y, z + dz, w, h, d, c, ...angles);
    solid(x, z, 5.95, 5.3, 5.2);
    for (const side of [-1, 1]) {
      for (const end of [-1, 1]) part(2.28 * side, 1, 1.93 * end, .25, 2, .25, trim);
      part(0, .99, 1.93 * side, 4.75, .18, .17, wood, 0, 0, side * .34);
      part(2.28 * side, 1, 0, .16, .18, 4, wood, 0, side * .39);
    }
    part(0, 1.94, 0, 6, .24, 5.34, white);
    part(0, 2.1, 0, 6.12, .14, 5.47, trim);
    part(0, 2.86, -.3, 4.28, 1.4, 3.28, wall);
    part(0, 3.52, -.3, 4.55, .16, 3.52, white);
    part(0, 4.14, -.3, 4.14, 1.1, 3.17, navy);
    for (const s of [-1, 1]) {
      for (let i = -1; i <= 1; i++) {
        part(s * 2.085, 4.14, -.3 + i * 1.5, .1, 1.18, .1, white);
        part(i * 2.055, 4.14, -.3 + s * 1.59, .1, 1.18, .1, white);
      }
      if (s < 0) part(-2.85, 3.04, 0, .09, .1, 5.2, white);
      else for (const end of [-1, 1]) part(2.85, 3.04, end * 1.9, .09, .1, 1.39, white);
      for (let i = -2; i <= 2; i++) {
        if (i || s < 0) part(2.85 * s, 2.6, i * 1.27, .086, .86, .086, white);
      }
      part(0, 3.04, 2.54 * s, 5.8, .1, .09, white);
      part(0, 2.61, 2.54 * s, .09, .9, .09, white);
      ring(-1.62 + x, 2.68, 2.61 * s + z, .48);
    }
    part(0, 4.79, -.3, 5.55, .2, 4.45, white);
    part(0, 4.98, -.3, 5.7, .22, 4.65, trim);
    part(0, 5.18, -.3, 5.12, .21, 4.05, wall);
    part(1.5, 6.24, -.3, .065, 2.2, .065, white);
    tri([x + 1.5, 7.3, z - .3], [x + 1.5, 6.46, z - .3], [x + 1.71, 6.9, z + 1.5], mango);
    sign(x - 2.17, 2.85, z - .3, 2.95, .78, -PI / 2, 'OCEAN RESCUE', '#fff9de', '#ce344e');
    sign(x, 2.85, z + 1.36, 2.6, .79, 0, 'BEACH ' + number, '#143856', '#ffda57');
    // Steps on the back side, with a matching pair of sloped handrails.
    solid(x + 3.9, z + 1.8, 2, 4.6, 2);
    for (let i = 0; i < 10; i++) part(3.9, 2.06 - .21 * i, -.45 + .44 * i, 1.72, .16, .47, sunwood);
    for (const s of [-1, 1]) part(3.9 + s * .8, 2.04, 1.55, .08, .09, 4.78, white, 0, .445);
  }
  station(114, 23, coral, mint, '05');
  station(112, -76, mint, pink, '09');

  // Beach volleyball. Flush tapes leave both halves traversable.
  for (const s of [-1, 1]) {
    box(116 + 4 * s, .018, -8, .095, .027, 16, coral);
    box(116, .018, -8 + 8 * s, 8.1, .027, .095, coral);
    box(116 + 4.6 * s, 1.33, -8, .16, 2.66, .16, white);
    box(116 + 4.6 * s, .76, -8, .31, 1.52, .31, mango);
  }
  solid(116, -8, 9.5, .29, 2.55);
  for (let i = 0; i <= 5; i++) box(116, 1.42 + i * .2, -8, 9.2, i % 5 ? .023 : .09, .03, i % 5 ? navy : white);
  for (let i = -22; i <= 22; i++) box(116 + i * .2, 1.92, -8, .021, .97, .02, navy);
  const ball = new THREE.SphereGeometry(.15, 10, 6).toNonIndexed().getAttribute('position');
  for (let i = 0; i < ball.count; i += 3) {
    const p = j => [113.7 + ball.getX(j), .15 + ball.getY(j), -4 + ball.getZ(j)];
    tri(p(i), p(i + 1), p(i + 2), [white, mango, mint][Math.floor(i / 6) % 3]);
  }

  // Planks meet the beach flush. A continuous route leads to the outer deck.
  box(145, -.2, -40, 38, .28, 6, wood);
  for (let i = 0; i < 76; i++) box(126.25 + .5 * i, -.052, -40, .488, .12, 6,
    [sunwood, 0xf3bb81, 0xebae70, 0xf4bf87, 0xe7aa72][i % 5]);
  for (const side of [-1, 1]) {
    const z = -40 + 2.89 * side;
    solid(145, z, 38, .24, 1.05);
    for (const y of [.53, 1.03]) box(145, y, z, 38, .105, .14, white);
    for (let i = 0; i <= 19; i++) {
      const x = 126.1 + i * 1.99;
      box(x, 0, z, .19, 2.33, .21, wood);
      if (i % 4 === 0 || i === 19) {
        box(x, 1.31, z, .32, .32, .32, 0xffec92);
        box(x, 1.51, z, .39, .09, .39, navy);
      }
      if (i === 3 || i === 14) ring(x, .7, z - .14 * side, .38);
    }
  }
  box(163.89, 1.03, -40, .14, .1, 5.8, white);
  solid(163.89, -40, .2, 6, 1.05);
  box(125, 1.22, -44.2, .14, 2.44, .14, wood);
  sign(124.89, 2.07, -44.2, 2.4, .77, -PI / 2, 'PELICAN PIER', '#ffefbc', '#116077');

  function sailboat(x, z, size, color, yaw) {
    const p = (a, b, c) => [x + (a * cos(yaw) + c * sin(yaw)) * size, -.55 + b * size,
      z + (c * cos(yaw) - a * sin(yaw)) * size];
    const part = (a, b, c, w, h, d, ink) => box(...p(a, b, c), w * size, h * size, d * size, ink, yaw);
    part(0, .17, -.37, 1.76, .53, 5.05, white);
    part(0, .42, -.37, 1.8, .18, 5.15, color);
    part(0, .78, -.95, 1.21, .58, 1.9, white);
    part(0, .88, -.95, 1.24, .22, 1.68, navy);
    part(0, 4, .25, .078, 7.12, .078, navy);
    for (const side of [-1, 1]) {
      quad(p(.9 * side, 0, 2.1), p(.9 * side, .5, 2.1), p(0, .67, 3.55), p(0, .08, 3.55), white);
      const a = p(.06, 7.32, .25 + side * .08);
      const b = p(.06, 1.42, .25 + side * .08);
      const c = p(.48, 1.47, .25 + side * 3.08);
      const mix = (u, t) => u.map((v, i) => a[i] + t * (v - a[i]));
      tri(a, mix(b, .38), mix(c, .38), color);
      for (const [low, high, ink] of [[.38, .52, white], [.52, .62, color], [.62, 1, white]]) {
        quad(mix(b, low), mix(b, high), mix(c, high), mix(c, low), ink);
      }
    }
  }
  sailboat(150, -76, 1.33, pink, .38);
  sailboat(182, -54, 1.7, mango, -.5);
  sailboat(153, -14, 1.05, coral, -.35);
  sailboat(194, 19, 1.58, mint, .22);
  sailboat(146, 46, 1.25, mango, .58);
  sailboat(163, 85, 1.4, pink, -.6);

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(xyz, 3));
  geometry.setAttribute('color', new THREE.Float32BufferAttribute(rgb, 3));
  geometry.computeVertexNormals();
  const details = new THREE.Mesh(geometry, new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }));
  details.name = 'Beach canvas and rescue gear';
  details.castShadow = true;
  scene.add(details);
};
