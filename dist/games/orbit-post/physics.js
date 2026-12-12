// Positions are in chart pixels. The speed dial is marked in tens of pixels per second.
const OrbitPost = (() => {
  'use strict';
  const width = 1000,
    height = 480;
  const dt = 1 / 120;
  const start = {
    x: 128,
    y: 340
  };
  const home = {
    x: 78,
    y: 449,
    radius: 87
  };
  const dock = 38;
  const pickup = 22;
  // Planet tuples give the centre, radius and colour family.
  const routes = [
    ['Apricot Skies', 220, [
      [487, 335, 102, 0]
    ]],
    ['Blueberry Bay', 282, [
      [504, 136, 85, 1]
    ]],
    ['Peppermint Peak', 148, [
      [409, 329, 91, 2],
      [685, 389, 48, 3]
    ]],
    ['Lilac Loop', 272, [
      [357, 202, 70, 3],
      [663, 287, 71, 0]
    ]],
    ['Tangerine Bend', 164, [
      [367, 357, 64, 0],
      [653, 116, 73, 2]
    ]],
    ['Plum Crossing', 287, [
      [308, 320, 58, 1],
      [557, 208, 102, 3]
    ]],
    ['Ice Cream Drift', 242, [
      [395, 147, 69, 2],
      [641, 341, 91, 0]
    ]],
    ['Cobalt Cliffs', 176, [
      [394, 289, 79, 1],
      [604, 365, 69, 3],
      [774, 353, 41, 0]
    ]],
    ['Lemon Lagoon', 293, [
      [327, 331, 69, 4],
      [525, 103, 61, 1],
      [720, 348, 75, 2]
    ]],
    ['The Rose Belt', 220, [
      [352, 155, 64, 3],
      [504, 330, 84, 0],
      [687, 100, 48, 4]
    ]],
    ['Vanilla Eclipse', 135, [
      [342, 351, 80, 1],
      [532, 143, 62, 4],
      [698, 340, 81, 3]
    ]],
    ['Jubilee Station', 246, [
      [303, 291, 54, 2],
      [474, 136, 59, 0],
      [609, 341, 79, 1],
      [754, 130, 43, 4]
    ]]
  ].map(([name, y, bodies], id) => ({
    id,
    name,
    box: {
      x: 870,
      y
    },
    moon: {
      x: 914,
      y: y + 116,
      radius: 82
    },
    planets: bodies.map(([x, y, radius, colour]) => ({
      x,
      y,
      radius,
      colour,
      mu: 430 * radius ** 2
    }))
  }));

  const distance = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);

  function run(route, degrees, power) {
    const angle = degrees * Math.PI / 180;
    let vx = power * 10 * Math.cos(angle);
    let vy = -power * 10 * Math.sin(angle);
    const points = [{
      ...start
    }];
    let x = start.x,
      y = start.y,
      star = false;
    let result = 'timeout';
    // Semi-implicit Euler. Playback and prediction sample the same fixed-step path.
    for (let i = 0; i < 1200; i++) {
      for (const p of route.planets) {
        const dx = p.x - x,
          dy = p.y - y;
        const a = p.mu * dt / Math.pow(dx * dx + dy * dy, 1.5);
        vx += dx * a;
        vy += dy * a;
      }
      x += vx * dt;
      y += vy * dt;
      const pt = {
        x,
        y
      };
      points.push(pt);
      if (route.star && distance(route.star, pt) <= pickup) star = true;
      if (distance(route.box, pt) <= dock) {
        result = 'delivered';
        break;
      }
      if (route.planets.some(p => distance(pt, p) < p.radius + 6) ||
        distance(pt, route.moon) < route.moon.radius + 5 ||
        distance(pt, home) < home.radius + 5) {
        result = 'landed';
        break;
      }
      if (x < 0 || x > width || y < 0 || y > height) {
        result = 'lost';
        break;
      }
    }
    return {
      points,
      result,
      star
    };
  }

  // Angle, speed, star position along the successful flight, then starting dials.
  const courses = [
    [40, 20, .57, 34, 20],
    [-3, 31, .5, -10, 31],
    [42, 24, .6, 34, 24],
    [59, 18, .57, 49, 18],
    [22, 29, .55, 30, 29],
    [58, 20, .38, 46, 23],
    [8, 20, .41, 19, 25],
    [54, 19, .62, 34, 29],
    [35, 22, .56, 29, 28],
    [15, 25, .69, 28, 25],
    [57, 23, .42, 49, 25],
    [-14, 19, .46, 10, 26]
  ];
  for (const route of routes) {
    const [angle, speed, part, a, s] = courses[route.id];
    route.start = [a, s];
    route.course = [angle, speed];
    const {
      points
    } = run(route, angle, speed);
    route.star = points[Math.floor(points.length * part)];
  }
  return {
    routes,
    run,
    dt,
    start,
    home,
    distance,
    width,
    height,
    dock,
    pickup
  };
})();
if (typeof module !== 'undefined') module.exports = OrbitPost;
