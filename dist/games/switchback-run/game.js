(() => {
  'use strict';
  const {
    courses,
    DT,
    score,
    create,
    step,
    clamp,
    LIMIT,
    PENALTY
  } = SkiRun;
  const $ = id => document.getElementById(id);
  const canvas = $('slope');
  const scene = Mountain.build(canvas);
  const dialog = document.querySelector('dialog');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const storage = 'switchback-run.v1';
  const medals = [null, null, null];
  try {
    const saved = JSON.parse(localStorage.getItem(storage));
    medals.forEach((v, i) => {
      if (Number.isFinite(saved?.[i]) && saved[i] > 0) medals[i] = saved[i];
    });
  } catch {}
  let run, mode, tracks, elapsed = 0,
    previous = 0,
    leftover = 0,
    ambient = 0;
  let drag = null,
    feedbackUntil = 0;
  const keys = new Set();
  const pressed = new Map();
  const digits = value => String(value).padStart(2, '0');

  function clock(seconds) {
    const t = Math.round(seconds * 100);
    return Math.floor(t / 6000) + ':' + digits(Math.floor(t / 100) % 60) + '.' + digits(t % 100);
  }

  function best(course) {
    return medals[course.id] ? clock(medals[course.id]) : '—';
  }

  function text(id, value) {
    if ($(id).textContent !== value) $(id).textContent = value;
  }

  function update() {
    text('gates', run.cleared + ' / ' + run.course.gates.length);
    text('speed', String(Math.round(run.speed * 3.6)));
    text('timer', clock(score(run)));
    $('distance').style.width = (100 * run.distance / run.course.length) + '%';
  }

  function release() {
    keys.clear();
    pressed.clear();
    drag = null;
    document.querySelectorAll('.down').forEach(b => b.classList.remove('down'));
  }

  function status(next) {
    mode = next;
    release();
    const running = mode === 'run';
    const again = mode === 'done';
    document.querySelector('.instructions').hidden = running;
    document.querySelector('.touch').hidden = !running;
    text('action', running ? 'Pause' : again ? 'Race again' : mode === 'paused' ? 'Resume' : 'Start run');
    if (!running) $('notice').hidden = true;
  }

  function prepare(id) {
    const course = courses[id];
    run = create(course);
    text('title', course.title);
    text('grade', course.grade);
    $('grade').dataset.id = id;
    text('best', best(course));
    text('goal', 'Ski between each pair of flags.');
    text('target', 'Target ' + clock(course.target) + ' · A miss adds ' + PENALTY + ' seconds.');
    tracks = [];
    leftover = elapsed = feedbackUntil = 0;
    status('ready');
    update();
    scene.draw(run, ambient, tracks);
  }

  function modal(label, title, content) {
    $('body').innerHTML = '<div class="eyebrow">' + label + '</div><h2 id="dialog-title">' + title +
      '</h2>' + content;
    if (!dialog.open) dialog.showModal();
  }

  function button(id, label, primary) {
    return '<button data-action="' + id + '" class="' + (primary ? 'primary' : '') + '">' + label +
      '</button>';
  }
  const actions = (...items) => '<div class="actions">' + items.join('') + '</div>';

  function start() {
    if (mode === 'done') prepare(run.course.id);
    if (dialog.open) dialog.close();
    status('run');
    previous = performance.now();
  }

  function pause(show = true) {
    if (mode !== 'run') return;
    status('paused');
    if (show) modal(run.course.title, 'Run paused',
      '<p>Time frozen at ' + clock(score(run)) + '.</p>' +
      actions(button('resume', 'Resume', true), button('restart', 'Restart'), button('routes', 'Courses'))
      );
  }

  function act() {
    if (mode === 'run') pause();
    else start();
  }

  function showCourses() {
    pause(false);
    modal('Trail map', 'Choose a course',
      courses.map(c => '<button class="choice' + (run.course === c ? ' active' : '') + '" data-action="' +
        c.id + '">' +
        '<span><strong>' + c.title + '</strong><small>' + c.grade + ' · ' + c.length + ' m · ' + c.gates
        .length +
        ' gates</small></span><small>Best ' + best(c) + '</small></button>').join('') +
      (mode === 'paused' ? '<p>Picking a course starts a fresh run.</p>' : ''));
  }

  function help() {
    pause(false);
    modal('Ski school', 'How to ski',
      '<p>Pass between the two poles of every numbered gate. The gate counts when your boots cross the line. Each miss adds two seconds.</p>' +
      '<p>Steer with A and D or the left and right arrow keys. On touchscreens use the buttons or drag across the snow.</p>' +
      '<p>Hold W, the up arrow or Tuck to accelerate. Release to slow down for a tight turn. Beat the course target for gold.</p>' +
      '<p>Press Space to start or pause. P also pauses the clock.</p>' +
      actions(button('close', 'Got it', true)));
  }

  function finish() {
    const course = run.course,
      time = score(run);
    const pb = !medals[course.id] || time < medals[course.id];
    if (pb) {
      medals[course.id] = time;
      try {
        localStorage.setItem(storage, JSON.stringify(medals));
      } catch {}
    }
    status('done');
    text('best', best(course));
    text('goal', time <= course.target ? 'Gold run!' : 'Run complete');
    text('target', clock(time) + ' · ' + run.cleared + ' of ' + run.passed + ' gates cleared');
    modal(course.title, time <= course.target ? 'Gold run!' : 'Across the line!',
      '<p><strong>' + clock(time) + (pb ? ' · Personal best' : '') + '</strong></p>' +
      '<p>' + run.cleared + ' of ' + run.passed + ' gates cleared.<br>' + clock(run.seconds) +
      ' on the snow + ' + PENALTY * (run.passed - run.cleared) + ' s in penalties.</p>' +
      '<p>Gold target ' + clock(course.target) + '</p>' +
      actions(button('restart', 'Race again', true), button('next', 'Next course'), button('routes',
        'Courses')));
  }

  $('action').onclick = act;
  $('guide').onclick = help;
  $('courses').onclick = showCourses;
  $('close').onclick = () => dialog.close();
  dialog.onclick = e => {
    if (e.target === dialog) dialog.close();
    const code = e.target.closest('[data-action]')?.dataset.action;
    if (code === undefined) return;
    if (code === 'routes') return showCourses();
    dialog.close();
    if (code === 'restart') {
      prepare(run.course.id);
      start();
    } else if (code === 'resume') start();
    else if (code === 'next') prepare((run.course.id + 1) % courses.length);
    else if (code !== 'close') prepare(Number(code));
    $('action').focus({
      preventScroll: true
    });
  };
  if (location.pathname.includes('/games/switchback-run/')) $('collection').hidden = false;
  const controls = ['left', 'right', 'tuck'];
  for (const id of controls) {
    const control = $(id);
    control.addEventListener('pointerdown', e => {
      if (mode !== 'run') return;
      control.setPointerCapture(e.pointerId);
      pressed.set(e.pointerId, id);
      control.classList.add('down');
    });
    control.addEventListener('lostpointercapture', e => {
      pressed.delete(e.pointerId);
      if (![...pressed.values()].includes(id)) control.classList.remove('down');
    });
    control.oncontextmenu = e => e.preventDefault();
  }
  canvas.onpointerdown = e => {
    if (mode !== 'run') return;
    canvas.setPointerCapture(e.pointerId);
    drag = {
      id: e.pointerId,
      anchor: e.clientX,
      x: run.x,
      target: run.x
    };
  };
  canvas.onpointermove = e => {
    if (drag?.id === e.pointerId) drag.target = clamp(drag.x + (e.clientX - drag.anchor) * 27 / canvas
      .clientWidth, -LIMIT, LIMIT);
  };
  canvas.onlostpointercapture = e => {
    if (drag?.id === e.pointerId) drag = null;
  };
  window.addEventListener('keydown', e => {
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    if (dialog.open) {
      if (mode === 'paused' && e.key.toLowerCase() === 'p' && !e.repeat) start();
      return;
    }
    const key = e.key.toLowerCase();
    if (key === ' ' && ['courses', 'guide', 'collection'].includes(e.target.id)) return;
    if (key === ' ' || key === 'p' || key === 'escape') {
      e.preventDefault();
      if (!e.repeat && (mode !== 'ready' || key === ' ') && (mode !== 'done' || key === ' ')) act();
      return;
    }
    if (['a', 'd', 'w', 'arrowleft', 'arrowright', 'arrowup'].includes(key)) {
      e.preventDefault();
      keys.add(key);
    }
  });
  window.addEventListener('keyup', e => keys.delete(e.key.toLowerCase()));
  window.addEventListener('blur', () => pause());
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) pause();
  });

  function tick() {
    const controls = new Set(pressed.values());
    const right = keys.has('d') || keys.has('arrowright') || controls.has('right');
    const left = keys.has('a') || keys.has('arrowleft') || controls.has('left');
    const steer = drag ? clamp((drag.target - run.x) * .88, -1, 1) : Number(right) - Number(left);
    const tuck = keys.has('w') || keys.has('arrowup') || controls.has('tuck');
    const last = run.passed,
      cleared = run.cleared;
    step(run, steer, tuck);
    if (!tracks.length || run.distance - tracks.at(-1).distance > .23) tracks.push({
      distance: run.distance,
      x: run.x
    });
    if (tracks.length > 24) tracks.shift();
    if (last !== run.passed) {
      const miss = cleared === run.cleared;
      text('notice', miss ? 'Missed · +2 s' : 'Gate ' + run.passed + ' cleared');
      $('notice').classList.toggle('miss', miss);
      $('notice').hidden = false;
      feedbackUntil = run.seconds + .8;
    }
    if (run.seconds >= feedbackUntil) $('notice').hidden = true;
  }

  function animate(now) {
    const delta = clamp((now - previous) / 1000, 0, .15);
    previous = now;
    if (mode === 'run') {
      leftover += delta;
      while (leftover >= DT && !run.done) {
        tick();
        leftover -= DT;
      }
      ambient += delta;
      update();
      scene.draw(run, ambient, tracks);
      if (run.done) finish();
    } else if (mode === 'ready' && !reduced.matches && !dialog.open) {
      elapsed += delta;
      if (elapsed > .05) {
        ambient += elapsed;
        elapsed = 0;
        scene.draw(run, ambient, tracks);
      }
    }
    requestAnimationFrame(animate);
  }
  prepare(0);
  new ResizeObserver(() => {
    scene.resize(run.course.id);
    scene.draw(run, ambient, tracks);
  }).observe(canvas);
  requestAnimationFrame(animate);
})();
