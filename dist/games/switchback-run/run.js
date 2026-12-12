(() => {
  'use strict';

  const courses = [
    ['Pine Valley', 'Easy', 34, 2.72, 22, [0, -4, -3, 3, 4, -2, -4, 1, 4, 0, -4, 1]],
    ['Copper Ridge', 'Intermediate', 31, 2.33, 27,
      [0, 4, 0, -5, 2, 5, 0, -4, -1, 5, 2, -5, -4, 3, 5, -2, 0]
    ],
    ['Midnight Pass', 'Expert', 28, 2.0, 32,
      [0, -5, 2, 5, -3, 1, -5, 3, 4, -4, 2, 6, -1, -6, 3, 0, -6, 1, 5, -4, 4, -1, 0]
    ]
  ].map(([title, grade, spacing, radius, target, paths], id) => {
    const gates = paths.map((x, i) => ({
      x,
      distance: 26 + spacing * i
    }));
    return {
      id,
      title,
      grade,
      radius,
      target,
      gates,
      length: gates.at(-1).distance + 24
    };
  });

  const DT = 1 / 120;
  const LIMIT = 8;
  const PENALTY = 2;
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const create = course => ({
    course,
    x: 0,
    vx: 0,
    distance: 0,
    speed: 0,
    seconds: 0,
    cleared: 0,
    passed: 0,
    done: false,
    tuck: 0,
    lean: 0
  });
  const score = s => s.seconds + (s.passed - s.cleared) * PENALTY;

  function step(s, steer, tuck) {
    if (s.done) return;
    const c = s.course;
    const cruise = 17 + c.id;
    const goal = cruise + (tuck ? 6 : 0);
    s.speed += (goal - s.speed) * (1 - Math.exp(-DT * (s.speed < 14 ? 1.65 : 1.1)));
    const dt = Math.min(DT, (c.length - s.distance) / s.speed);
    const oldX = s.x,
      oldDistance = s.distance;
    const input = clamp(steer, -1, 1);
    s.tuck += ((tuck ? 1 : 0) - s.tuck) * dt * 7;
    const maxTurn = (6.5 + s.speed * .20) * (1 - .08 * s.tuck);
    s.vx += (input * maxTurn - s.vx) * (1 - Math.exp(-dt * (input ? 9 : 13)));
    s.x = clamp(s.x + s.vx * dt, -LIMIT, LIMIT);
    if (Math.abs(s.x) === LIMIT) s.vx = 0;
    s.lean += (s.vx / maxTurn - s.lean) * dt * 11;
    s.distance += s.speed * dt;
    s.seconds += dt;
    const gate = c.gates[s.passed];
    if (gate && s.distance >= gate.distance) {
      // Use the crossing position even if the ski passed the gate between ticks.
      const t = (gate.distance - oldDistance) / (s.distance - oldDistance);
      const x = oldX + (s.x - oldX) * t;
      s.passed++;
      if (Math.abs(x - gate.x) <= c.radius) s.cleared++;
    }
    if (s.distance >= c.length - 1e-8) {
      s.distance = c.length;
      s.done = true;
    }
  }
  const api = {
    courses,
    create,
    step,
    score,
    DT,
    PENALTY,
    LIMIT,
    clamp
  };
  if (typeof module !== 'undefined') module.exports = api;
  else window.SkiRun = api;
})();
