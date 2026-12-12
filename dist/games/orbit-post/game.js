(() => {
  'use strict';
  const {
    run,
    routes,
    dt,
    distance,
    start,
    pickup
  } = OrbitPost;
  const ui = id => document.getElementById(id);
  const starIcon =
    '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 1 15.5 8 23 9 17.5 14.5 19 22 12 18.5 5 22 6.5 14.5 1 9 8.5 8Z"/></svg>';
  const dialog = ui('dialog');
  const angle = ui('angle');
  const speed = ui('speed');
  const aim = ui('flight');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const pad = n => String(n).padStart(2, '0');
  const key = 'orbit-post:v1';
  const guide = 'Drag across space to aim for the red mailbox. Collect the star on the way.';
  let route, path, flight, stamp, dragging, finishTimer;
  let hint = false,
    attempts = 0,
    captured = false;
  let progress = routes.map(() => 0);
  try {
    const saved = JSON.parse(localStorage.getItem(key));
    if (Array.isArray(saved) && saved.length === routes.length &&
      saved.every(value => [0, 1, 2].includes(value))) progress = saved;
  } catch {
    /* Continue without persistence. */ }
  const total = () => progress.filter(v => v === 2).length;
  const sent = () => progress.filter(Boolean).length;
  if (location.pathname.includes('/games/orbit-post/')) ui('collection').hidden = false;

  function updateStars() {
    ui('stars').innerHTML = starIcon + total() + ' / ' + routes.length;
    ui('stars').setAttribute('aria-label', total() + ' of ' + routes.length + ' route stars');
  }

  function update() {
    for (const el of [angle, speed]) {
      const percentage = 100 * (Number(el.value) - Number(el.min)) / (Number(el.max) - Number(el.min));
      el.style.setProperty('--pct', percentage + '%');
    }
    ui('tilt').textContent = angle.value + '°';
    ui('power').innerHTML = speed.value + ' <small>km/s</small>';
    angle.setAttribute('aria-valuetext', angle.value + ' degrees');
    speed.setAttribute('aria-valuetext', speed.value + ' kilometres per second');
    path = run(route, +angle.value, +speed.value);
    ui('toast').textContent = '';
    ui('hint').querySelector('span').textContent = hint ? 'Set course' : 'Hint';
    ui('tip').textContent = hint ?
      'Try ' + route.course[0] + '° at ' + route.course[1] + ' km/s to collect the star and deliver.' : guide;
    if (reduce.matches) draw(performance.now());
  }

  function setDials(a, s) {
    angle.value = Math.round(a);
    speed.value = Math.round(s);
    update();
  }

  function flightMode(on) {
    for (const el of [angle, speed, ui('hint')]) el.disabled = on;
    ui('send').querySelector('span').textContent = on ? 'Recall' : 'Send mail';
    aim.style.cursor = on ? 'default' : 'crosshair';
  }

  function reset() {
    clearTimeout(finishTimer);
    flight = stamp = dragging = null;
    hint = captured = false;
    attempts = 0;
    flightMode(false);
    setDials(...route.start);
    ui('announce').textContent = 'Ready to send.';
  }

  function select(index) {
    if (dialog.open) dialog.close();
    route = routes[index];
    document.title = 'Orbit Post · ' + route.name;
    ui('title').textContent = route.name;
    ui('counter').textContent = 'Route ' + pad(index + 1) + ' / ' + pad(routes.length);
    updateStars();
    OrbitArt.prepare(route);
    reset();
  }

  function send() {
    if (flight) {
      clearTimeout(finishTimer);
      flight = null;
      flightMode(false);
      captured = false;
      update();
      return;
    }
    dragging = null;
    flightMode(true);
    attempts++;
    flight = {
      time: performance.now(),
      end: false,
      index: 0
    };
    captured = false;
    ui('toast').textContent = '';
    ui('announce').textContent = 'Letter in flight.';
    if (reduce.matches) requestAnimationFrame(tick);
  }

  function finish() {
    if (path.result === 'delivered') {
      progress[route.id] = Math.max(progress[route.id], captured ? 2 : 1);
      try {
        localStorage.setItem(key, JSON.stringify(progress));
      } catch {
        /* Optional. */ }
      updateStars();
      ui('toast').textContent = captured ? 'Delivered with a star!' : 'Delivered!';
      finishTimer = setTimeout(delivered, 420);
    } else {
      stamp = path.points;
      const message = {
        lost: 'Out of bounds. Adjust the angle and try again.',
        landed: 'Landed on a planet. Try a different arc.',
        timeout: 'Stuck in orbit. Add a little more speed.'
      } [path.result];
      ui('toast').textContent = message;
      ui('tip').textContent = 'The faint line shows your last flight. Gravity bends your path near planets.';
      flight = null;
      captured = false;
      flightMode(false);
    }
  }

  function draw(now) {
    OrbitArt.draw(path, flight?.index ?? null, captured, hint, stamp, reduce.matches ? 0 : now / 1000);
  }

  function tick(now) {
    if (flight && !flight.end) {
      const last = path.points.length - 1;
      const duration = reduce.matches ? 340 : Math.min(3200, last * dt * 690);
      const next = Math.min(last, Math.max(0, Math.floor(last * (now - flight.time) / duration)));
      for (let i = flight.index; i <= next && !captured; i++) {
        if (distance(path.points[i], route.star) <= pickup) captured = true;
      }
      flight.index = next;
      if (next === last) {
        flight.end = true;
        finish();
      }
    }
    draw(now);
    if (flight && !flight.end || !reduce.matches) requestAnimationFrame(tick);
  }
  reduce.addEventListener('change', () => {
    if (!reduce.matches && !flight) requestAnimationFrame(tick);
  });

  function modal(label, title, body) {
    ui('paper').innerHTML = '<button class="close" aria-label="Close" data-do="close">×</button>' +
      '<div class="mono">' + label + '</div><h2 id="dialog-title" tabindex="-1">' + title + '</h2>' + body;
    dialog.showModal();
    ui('dialog-title').focus();
    dialog.scrollTop = 0;
  }

  function routeBook() {
    const cards = routes.map(r => {
      const done = progress[r.id];
      const css = (done ? ' done' : '') + (route === r ? ' current' : '');
      const status = done === 2 ? 'Star collected' : done ? 'Delivered' : 'Undelivered';
      return '<button class="ticket' + css + '" data-route="' + r.id + '" title="' + status +
        '" aria-label="' +
        r.name + ', ' + status + '"><span>' + (done ? '✓' : pad(r.id + 1)) + '</span>' + r.name +
        (done === 2 ? starIcon : '') + '</button>';
    });
    modal('Dispatch desk', 'Routes', '<p>' + sent() + ' of ' + routes.length + ' delivered · ' + total() +
      ' stars collected</p><div class="route-list">' + cards.join('') + '</div>');
  }

  function help() {
    modal('Postal handbook', 'How to play',
      '<p>Guide the letter from the little blue moon to the red mailbox. Fly through the gold star for a bonus.</p>' +
      '<p><strong>Drag from the letter</strong> toward the sky. Drag farther for more speed. The dots predict the first part of your flight.</p>' +
      '<p>Every striped planet pulls the letter toward it. Too close and you’ll land early. More speed makes a straighter path.</p>' +
      '<p>Use ← and → for angle, ↓ and ↑ for speed, and Space to send or recall. You can also use the two sliders.</p>' +
      '<p>Choose <strong>Hint</strong> for a winning course. Your delivered routes and stars stay saved when browser storage is available.</p>' +
      '<button class="primary" data-do="close">Got it</button>');
  }

  function delivered() {
    if (!flight?.end) return;
    flight = stamp = null;
    flightMode(false);
    const next = route.id + 1;
    const complete = sent() === routes.length;
    const notes = complete ? 'All twelve mailboxes have a letter. You collected ' + total() + ' of 12 stars.' :
      captured ? 'You picked up the star on the way.' :
      'The star is still out there. Replay this route to collect it.';
    modal(route.name, complete ? 'Mail run complete!' : 'Delivered!',
      '<p>Your letter arrived in ' + attempts + ' ' + (attempts === 1 ? 'attempt.' : 'attempts.') + ' ' +
      notes + '</p>' +
      (next < routes.length && !complete ?
        '<button class="primary" data-route="' + next + '">Next route</button>' :
        '<button class="primary" data-do="routes">All routes</button>') +
      '<button class="quiet replay" data-do="replay">Replay route</button>');
    captured = hint = false;
    update();
  }

  function suggest() {
    if (hint) {
      hint = false;
      setDials(...route.course);
      ui('toast').textContent = 'Course set. Ready to send!';
    } else {
      hint = true;
      update();
      ui('announce').textContent = ui('tip').textContent;
    }
  }
  const commands = {
    reset,
    send,
    help,
    routes: routeBook,
    hint: suggest,
    close: () => dialog.close(),
    replay: () => select(route.id)
  };
  document.addEventListener('click', e => {
    const b = e.target.closest('button');
    if (!b || b.disabled) return;
    if (b.dataset.route !== undefined) {
      select(Number(b.dataset.route));
      return;
    }
    if (!b.dataset.do) return;
    if (dialog.open) dialog.close();
    if (flight && ['routes', 'help'].includes(b.dataset.do)) send();
    commands[b.dataset.do]();
  });
  dialog.addEventListener('click', e => {
    if (e.target === dialog) dialog.close();
  });
  for (const el of [angle, speed]) el.addEventListener('input', update);

  function point(e) {
    const {
      x,
      y
    } = OrbitArt.coords(e);
    const dx = Math.max(1, x - start.x),
      dy = start.y - y;
    if (Math.hypot(dx, dy) < 15) return;
    setDials(Math.atan2(dy, dx) * 180 / Math.PI, Math.hypot(dx, dy) / 17);
  }
  aim.addEventListener('pointerdown', e => {
    if (flight || !e.isPrimary || e.button !== 0) return;
    aim.setPointerCapture(e.pointerId);
    dragging = e.pointerId;
    point(e);
  });
  aim.addEventListener('pointermove', e => {
    if (dragging === e.pointerId) point(e);
  });
  aim.addEventListener('lostpointercapture', () => {
    dragging = null;
  });
  document.addEventListener('keydown', e => {
    if (dialog.open || e.altKey || e.metaKey || e.ctrlKey) return;
    if (e.key === ' ' && !e.target.closest('a,button')) {
      e.preventDefault();
      if (!e.repeat) send();
      return;
    }
    if (flight || e.target.matches('input') || !e.key.startsWith('Arrow')) return;
    e.preventDefault();
    const n = e.shiftKey ? 5 : 1;
    setDials(+angle.value + (e.key === 'ArrowRight' ? n : e.key === 'ArrowLeft' ? -n : 0),
      +speed.value + (e.key === 'ArrowUp' ? n : e.key === 'ArrowDown' ? -n : 0));
  });
  select(Math.max(0, progress.indexOf(0)));
  new ResizeObserver(() => {
    OrbitArt.prepare(route);
    draw(performance.now());
  }).observe(ui('space'));
  requestAnimationFrame(tick);
})();
