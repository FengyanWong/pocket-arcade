(() => {
  'use strict';

  const H = window.Hills;
  const $ = id => document.getElementById(id);
  const dialog = document.querySelector('dialog');
  const today = () => new Date().toISOString().slice(0, 10);
  const fieldName = () => seed.includes('-') ?
    'Daily · ' + new Date(seed).toLocaleDateString('en-GB', {
      day: 'numeric',
      month: 'short',
      timeZone: 'UTC'
    }) :
    'Meadow ' + String(seed).padStart(4, '0');
  const storage = new Map();

  function load(key) {
    try {
      return JSON.parse(localStorage.getItem('honeycomb-hills:1:' + key)) || storage.get(key);
    } catch {
      return storage.get(key);
    }
  }

  function save(key, value) {
    storage.set(key, value);
    try {
      localStorage.setItem('honeycomb-hills:1:' + key, JSON.stringify(value));
    } catch {}
  }
  const grid = H.cells.map(({
    x,
    y,
    label
  }, i) => {
    const button = document.createElement('button');
    button.className = 'cell';
    button.style.left = (43 + x * 7.75) + '%';
    button.style.top = (43.3333 + y * 62 / 6) + '%';
    button.onclick = () => put(i);
    button.onkeydown = e => {
      const d = {
        ArrowLeft: [-1, 0],
        ArrowRight: [1, 0],
        ArrowUp: [0, -1],
        ArrowDown: [0, 1]
      } [e.key];
      if (!d) return;
      e.preventDefault();
      let best = Infinity;
      H.cells.forEach((p, j) => {
        if (state.board[j]) return;
        const dx = p.x - x,
          dy = p.y - y;
        const f = dx * d[0] + dy * d[1];
        const distance = Math.hypot(dx, dy) + 2 * Math.abs(dx * d[1] - dy * d[0]);
        if (f > 0.01 && distance < best) {
          best = distance;
          grid[j].focus({
            preventScroll: true
          });
        }
      });
    };
    $('field').append(button);
    return button;
  });
  let seed, state, moves, selected, best, score, timer, gainTimer;
  const medals = ['Bronze', 'Silver', 'Gold'];

  function draw(just = -1) {
    score = H.score(state.board);
    if (!state.bag.length) best = Math.max(score.total, best);
    save(seed, {
      moves,
      best
    });
    $('name').textContent = fieldName();
    $('count').textContent = moves.length + '/' + H.rounds;
    $('best').textContent = best || '–';
    $('score').textContent = score.total;
    const target = H.goals.findIndex(n => score.total < n);
    $('goal').textContent = target < 0 ? 'Gold earned' : medals[target] + ' at ' + H.goals[target];
    $('fill').style.width = Math.min(100, 100 * score.total / H.goals[2]) + '%';
    $('undo').disabled = $('restart').disabled = !moves.length;
    const choices = H.hand(state);
    if (!choices.includes(selected)) selected = choices[0];
    $('tray').replaceChildren();
    $('choose').textContent = choices.length ? 'Pick a tile' : 'Harvest complete';
    $('tip').textContent = choices.length ? 'Then place it on the grass.' : 'Your best score is saved here.';
    choices.forEach((t, n) => {
      const b = document.createElement('button');
      b.className = 'tile';
      b.title = H.names[t] + ' (' + (n + 1) + ')';
      b.setAttribute('aria-pressed', selected === t);
      b.innerHTML = tileArt(t) + H.names[t];
      b.onclick = () => {
        const k = b.matches(':focus-visible');
        selected = t;
        draw();
        if (k) $('tray').children[n].focus({
          preventScroll: true
        });
      };
      $('tray').append(b);
    });
    if (!choices.length) {
      $('tray').innerHTML =
        '<div class="finished"><button class="primary" id="results">Results</button><button class="secondary" id="another">New meadow</button></div>';
      $('results').onclick = finish;
      $('another').onclick = random;
    }
    state.board.forEach((type, i) => {
      const b = grid[i],
        complete = score.full.includes(i);
      const points = type ? 0 : H.score(H.place(state, selected, i).board).total - score.total;
      b.disabled = !!type;
      b.classList.toggle('just', i === just);
      const label = H.cells[i].label + ', ' + (type ? H.names[type] : 'Place ' + H.names[selected] +
        ', earn ' + points + ' honey');
      b.setAttribute('aria-label', label);
      b.title = label;
      const sig = [type, complete, points, $('show').checked].join(',');
      if (b.dataset.art === sig) return;
      b.dataset.art = sig;
      let art = tileArt(type, complete);
      if (!type) art += points && $('show').checked ?
        '<span class="value positive">+' + points + '</span>' : '<span class="value">+</span>';
      if (type === 4) art += '<img class="bee" src="bee.svg" alt="">';
      b.innerHTML = art;
    });
    $('message').textContent = moves.length + ' placed. ' + score.total + ' honey.';
  }

  function put(i) {
    if (state.board[i]) return;
    const keyboard = grid[i].matches(':focus-visible');
    const before = score;
    state = H.place(state, selected, i);
    moves.push([selected, i]);
    draw(i);
    const delta = score.total - before.total;
    const bonuses = score.full.length - before.full.length;
    const notice = bonuses ? (bonuses === 1 ? 'Full hive! ' : bonuses + ' full hives! ') : '';
    const gain = $('gain');
    gain.classList.remove('pop');
    gain.textContent = notice + '+' + delta + ' honey';
    $('message').textContent += ' ' + gain.textContent;
    gain.style.left = (50 + H.cells[i].x * 7.75) + '%';
    gain.style.top = (49 + H.cells[i].y * 62 / 6) + '%';
    void gain.offsetWidth;
    gain.classList.add('pop');
    clearTimeout(gainTimer);
    gainTimer = setTimeout(() => gain.classList.remove('pop'), 1450);
    if (!state.bag.length) timer = setTimeout(finish, 800);
    else if (keyboard) {
      const next = grid.find((b, j) => !b.disabled && j > i) || grid.find(b => !b.disabled);
      next.focus({
        preventScroll: true
      });
    }
  }

  function open(value, reset = false) {
    clearTimeout(timer);
    dialog.close();
    $('gain').classList.remove('pop');
    seed = value;
    const past = load(value);
    best = Number.isSafeInteger(past?.best) ? past.best : 0;
    moves = reset ? [] : past?.moves || [];
    try {
      state = H.replay(value, moves);
    } catch {
      moves = [];
      state = H.start(value);
    }
    selected = null;
    draw();
    save('last', value.includes('-') ? 'daily' : value);
  }

  function undo() {
    if (!moves.length) return;
    clearTimeout(timer);
    $('gain').classList.remove('pop');
    selected = moves.pop()[0];
    state = H.replay(seed, moves);
    draw();
  }

  function modal(title, html) {
    clearTimeout(timer);
    $('heading').textContent = title;
    $('content').innerHTML = html;
    if (!dialog.open) dialog.showModal();
    $('heading').focus();
  }

  function finish() {
    const rank = H.goals.filter(n => n <= score.total).length;
    modal(rank ? medals[rank - 1] + ' harvest' : 'Harvest complete',
      '<strong>' + score.total + ' honey</strong><p>' + fieldName() + ' · Best ' + best + '</p>' +
      '<p>' + score.pairs + ' matching pairs · ' + score.pairs + ' honey<br>' +
      score.visits + ' hive and flower pairs · ' + score.visits * 2 + ' honey<br>' +
      score.full.length + ' full hives · ' + score.full.length * 5 + ' honey</p>' +
      '<div class="actions"><button class="primary" id="next">New meadow</button><button class="secondary" id="again">Replay</button></div>'
      );
    $('again').onclick = () => open(seed, true);
    $('next').onclick = random;
  }

  function random() {
    let value = String(1 + Math.floor(Math.random() * 9999));
    for (let i = 0; i < 9999 && (value === seed || load(value)?.moves?.length); i++) value = String(Number(
      value) % 9999 + 1);
    open(value);
  }

  $('select').onclick = () => {
    modal('Meadows', '<p>Everyone gets the same daily meadow. A new one starts at midnight UTC.</p>' +
      '<button id="daily" class="primary">Daily meadow</button>' +
      '<form id="form"><label for="number">Play a meadow from 1 to 9999</label>' +
      '<div class="entry"><input type="number" required min="1" max="9999" id="number" value="' +
      (seed.includes('-') ? 1 : seed) + '"><button class="secondary">Open</button></div></form>' +
      '<button id="shuffle" class="secondary">Random meadow</button>');
    $('form').onsubmit = e => {
      e.preventDefault();
      open(String($('number').valueAsNumber));
    };
    $('daily').onclick = () => open(today());
    $('shuffle').onclick = random;
  };
  $('restart').onclick = () => {
    modal('Restart this meadow?',
      '<p>Clear your placements and keep your best harvest.</p><button id="yes" class="primary">Restart meadow</button>'
      );
    $('yes').onclick = () => open(seed, true);
  };
  $('help').onclick = () => {
    modal('How to play',
      '<p>Pick a tile, then tap any patch of grass. Place all 16 tiles to finish. The small numbers show how much honey your selected tile will earn.</p>' +
      '<p>Each matching flower pair earns 1 honey. Each flower beside a hive earns 2. A hive with poppies, daisies and lavender beside it earns 5 extra, once.</p>' +
      '<p>Your bag includes three hives. Try to leave space around them. Earn bronze at 35 honey, silver at 50 and gold at 65.</p>' +
      '<p>Press 1, 2 or 3 to choose a tile, use the arrow keys and Enter to place it, and Z to undo.</p><button id="done" class="primary">Got it</button>'
      );
    $('done').onclick = () => dialog.close();
  };
  $('undo').onclick = undo;
  $('show').onchange = () => draw();
  $('close').onclick = () => dialog.close();
  dialog.onclick = e => {
    if (e.target === dialog) dialog.close();
  };
  document.addEventListener('keydown', e => {
    if (dialog.open || e.ctrlKey || e.altKey || e.metaKey || e.repeat) return;
    if (e.key.toLowerCase() === 'z') undo();
    if (/^[123]$/.test(e.key) && state.bag.length) {
      const t = H.hand(state)[Number(e.key) - 1];
      if (t) {
        selected = t;
        draw();
        if (!grid.includes(document.activeElement)) grid.find(b => !b.disabled).focus({
          preventScroll: true
        });
      }
    }
  });
  $('collection').hidden = !location.pathname.includes('/games/honeycomb-hills/');
  const last = load('last');
  open(/^[1-9]\d{0,3}$/.test(last) ? String(last) : today());
})();
