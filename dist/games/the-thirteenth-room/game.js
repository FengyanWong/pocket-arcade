(() => {
  'use strict';
  const {
    nights,
    bit,
    two,
    mystery,
    objects,
    colours,
    count,
    remaining
  } = Hotel;
  const $ = id => document.getElementById(id);
  const dialog = document.querySelector('dialog');
  const day = () => 'daily-' + new Date().toISOString().slice(0, 10);
  const names = ['The concierge', 'The pianist', 'The porter', 'The florist', 'The night clerk'];
  const eye = '<svg aria-hidden="true" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.7"><path d="M2 12Q12-3 22 12 12 27 2 12Z"/><circle cx="12" cy="12" r="3"/></svg>';
  const memory = new Map();

  function read(id) {
    if (memory.has(id)) return memory.get(id);
    try {
      return JSON.parse(localStorage.getItem('belle-lune.v1.' + id));
    } catch {
      return null;
    }
  }

  function write(id, value) {
    memory.set(id, value);
    try {
      localStorage.setItem('belle-lune.v1.' + id, JSON.stringify(value));
    } catch {}
  }
  let game, run, lit, comment;
  const save = () => write(game.code, run);
  const complete = n => read('night-' + n)?.won;
  const codeOK = id => typeof id === 'string' && /^(night-([1-9]|1[0-2])|extra-[1-9]\d{0,3}|daily-\d{4}-\d{2}-\d{2})$/.test(id);
  const fresh = () => ({
    selected: 0,
    ruled: 0,
    misses: 0,
    hints: 0,
    solved: false,
    won: false
  });

  function openNight(id) {
    if (!codeOK(id)) id = 'night-1';
    dialog.close();
    game = mystery(id);
    write('last', id);
    run = Object.assign(fresh(), read(id));
    if (!Number.isInteger(run.selected) || run.selected < 0 || run.selected > 13) run.selected = 0;
    lit = -1;
    comment = '';
    $('number').textContent = game.number ? 'Night ' + two(game.number) + ' / 12' :
      id.startsWith('daily') ? 'Daily · ' + id.slice(6) : 'Mystery ' + id.slice(6);
    $('title').textContent = game.title;
    $('intro').textContent = game.intro;
    $('hotel').innerHTML = drawHotel(game.rooms);
    $('reports').innerHTML = game.clues.map((clue, i) => '<button class="report" data-index="' + i + '" title="Show matching rooms"><span><small>' + names[i] + '</small>' + clue.text + '</span>' + eye + '</button>').join('');
    $('stops').innerHTML = nights.map(([name], i) => '<button class="stop" data-night="' + (i + 1) + '" title="' + name + '">' + two(i + 1) + '</button>').join('');
    paint();
    window.scrollTo(0, 0);
  }

  function paint() {
    const mask = lit >= 0 ? game.clues[lit].mask : Hotel.all;
    const sel = run.selected;
    const room = game.rooms[sel - 1];
    for (const d of $('hotel').querySelectorAll('button')) {
      const n = Number(d.dataset.door);
      d.classList.toggle('off', !(mask & bit(n)));
      d.classList.toggle('excluded', !!(run.ruled & bit(n)) && !run.solved);
      d.classList.toggle('found', run.solved && n === game.target);
      d.setAttribute('aria-pressed', sel === n);
      d.setAttribute('aria-label', d.title + (run.ruled & bit(n) ? ', ruled out' : '') + (lit >= 0 && mask & bit(n) ? ', matches report' : ''));
    }
    for (const report of $('reports').children) report.setAttribute('aria-pressed', Number(report.dataset.index) === lit);
    const label = room ? 'Room ' + two(sel) : 'Pick a window';
    $('detail').innerHTML = run.solved ? '<b>Ghost found in room ' + two(game.target) + '</b>Night closed.' :
      room ? '<b>' + label + '</b>' + colours[room.c] + ' curtains · ' + objects[room.o] : '<b>' + label + '</b>Which room hides the ghost?';
    $('mark').disabled = !sel && !run.solved;
    $('mark').textContent = run.solved ? 'Review' : sel && (run.ruled & bit(sel)) ? 'Restore' : 'Rule out';
    $('ring').disabled = !run.solved && (!sel || !!(run.ruled & bit(sel)));
    $('ring').textContent = run.solved ? nextText() : sel ? 'Ring room ' + two(sel) : 'Ring bell';
    $('hint').disabled = run.solved;
    $('message').textContent = comment || (lit >= 0 ? count(mask) + ' rooms match this report. Select it again to clear.' :
      'Tap a report to light up matching rooms. Floor 1 is at the bottom.');
    for (const [i, el] of Array.from($('stops').children).entries()) {
      el.classList.toggle('current', game.number === i + 1);
      el.classList.toggle('done', !!complete(i + 1));
      el.setAttribute('aria-label', 'Night ' + (i + 1) + ', ' + nights[i][0] + (complete(i + 1) ? ', solved' : ''));
      el.textContent = complete(i + 1) && game.number !== i + 1 ? '✓' : two(i + 1);
    }
    $('progress').textContent = 'Nights solved · ' + nights.filter((_, i) => complete(i + 1)).length + ' / 12';
  }

  function popup(title, html) {
    $('modalTitle').textContent = title;
    $('modalBody').innerHTML = html;
    if (!dialog.open) dialog.showModal();
    dialog.scrollTop = 0;
  }
  const button = (cmd, label) => '<button class="modal-btn primary" data-action="' + cmd + '">' + label + '</button>';
  const nextText = () => game.number && game.number < 12 ? 'Next night' : 'Another mystery';

  function next() {
    openNight(game.number && game.number < 12 ? 'night-' + (game.number + 1) : 'extra-' + (1 + Math.floor(Math.random() * 9999)));
  }

  function review() {
    const verdict = game.number === 12 && nights.every((_, i) => complete(i + 1)) ? 'All twelve nights solved' : !run.hints && !run.misses ? 'A flawless night' : 'Ghost found';
    const r = game.rooms[game.target - 1];
    popup(verdict, '<p>“Room ' + two(game.target) + ', please! And one hot chocolate.” The little ghost can finally settle down.</p>' +
      '<p>' + colours[r.c] + ' curtains · ' + objects[r.o] + ' · ' + (r.n === 13 ? 'penthouse' : 'floor ' + r.floor) + '</p>' +
      '<p>Wrong calls ' + run.misses + ' · Hints ' + run.hints + '</p>' + button('next', nextText()) + button('close', 'View room') + button('replay', 'Replay'));
  }
  $('hotel').onclick = e => {
    const tile = e.target.closest('[data-door]');
    if (!tile || run.solved) return;
    run.selected = Number(tile.dataset.door);
    comment = '';
    save();
    paint();
  };
  $('hotel').onkeydown = e => {
    const n = Number(e.target.dataset.door);
    if (!n || !e.key.startsWith('Arrow')) return;
    e.preventDefault();
    const dx = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
    let to = dx ? n + dx : e.key === 'ArrowUp' ? Math.min(13, n + 4) : n === 13 ? 10 : n - 4;
    if (game.rooms[to - 1] && (!dx || game.rooms[to - 1].floor === game.rooms[n - 1].floor))
      $('hotel').querySelector('[data-door="' + to + '"]').focus({
        preventScroll: true
      });
  };
  $('reports').onclick = e => {
    const row = e.target.closest('[data-index]');
    if (!row) return;
    const i = Number(row.dataset.index);
    lit = lit === i ? -1 : i;
    run.selected = run.solved ? game.target : 0;
    comment = '';
    save();
    paint();
  };
  $('mark').onclick = () => {
    if (run.solved) return review();
    run.ruled ^= bit(run.selected);
    save();
    paint();
  };
  $('ring').onclick = () => {
    if (run.solved) return next();
    if (!run.selected) return;
    if (run.selected === game.target) {
      run.solved = run.won = true;
      comment = 'Only room ' + two(game.target) + ' matches every report.';
      lit = -1;
      save();
      paint();
      review();
    } else {
      run.misses++;
      run.ruled |= bit(run.selected);
      const i = game.clues.findIndex(c => !(c.mask & bit(run.selected)));
      lit = i;
      comment = 'Room ' + two(run.selected) + ' does not fit this report.';
      save();
      paint();
      popup('No ghost here', '<p>Room ' + two(run.selected) + ' fails one test. ' + names[i] + ' said “' + game.clues[i].text + '”</p>' + button('close', 'Keep looking'));
    }
  };
  $('hint').onclick = () => {
    const applied = Math.min(game.clues.length, ++run.hints);
    const mask = remaining(game.clues.slice(0, applied));
    run.ruled = Hotel.all ^ mask;
    run.selected = count(mask) === 1 ? game.target : 0;
    lit = -1;
    const reports = applied === 1 ? 'the first report' : 'the first ' + applied + ' reports';
    comment = 'Using ' + reports + ' leaves ' + count(mask) + ' possible room' + (count(mask) === 1 ? '' : 's') + '.';
    save();
    paint();
  };

  function book() {
    popup('Night register', '<p>Choose a night or enter an extra mystery number from 1 to 9999.</p>' +
      '<form><input aria-label="Mystery number" type="number" min="1" max="9999" required placeholder="1–9999"><button class="modal-btn primary">Play</button></form>' +
      nights.map(([name], i) => '<button class="phase" data-night="' + (i + 1) + '">' + two(i + 1) + ' · ' + name + '<span>' + (complete(i + 1) ? '✓' : '') + '</span></button>').join(''));
  }
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-night],[data-action]');
    if (!b) return;
    if (b.dataset.night) openNight('night-' + b.dataset.night);
    else if (b.dataset.action === 'next') next();
    else if (b.dataset.action === 'replay') {
      run = {
        ...fresh(),
        won: true
      };
      save();
      openNight(game.code);
    } else dialog.close();
  });
  dialog.onsubmit = e => {
    e.preventDefault();
    openNight('extra-' + Number(dialog.querySelector('input').value));
  };
  $('book').onclick = $('progress').onclick = book;
  $('daily').onclick = () => openNight(day());
  $('help').onclick = () => popup('The night shift', '<p>Find the ghost by combining every report. All reports are true. Tap a window to read its curtain colour and furnishing.</p>' +
    '<p>Rooms 01–04 are on floor 1, 05–08 on floor 2, and 09–12 on floor 3. Room 13 is alone in the penthouse. “Beside” means immediately left or right on the same floor.</p>' +
    '<p>Rule out rooms as you go. Tap a report to highlight its matches. Hint replaces your marks with the results of one more report. Ring the bell to test your answer.</p>' +
    '<p>Use the arrow keys between windows. Press Enter or Space to select one.</p>' + button('close', 'Back to the hotel'));
  $('close').onclick = () => dialog.close();
  dialog.onclick = e => {
    if (e.target === dialog) dialog.close();
  };
  $('collection').hidden = !location.pathname.includes('/games/the-thirteenth-room/');
  openNight(read('last'));
})();
