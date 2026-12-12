(() => {
  'use strict';
  const E = window.ShadowEngine;
  const P = window.ShadowPrints;
  const $ = s => document.querySelector(s);
  const dialog = $('#sheet');
  const icons = {
    library: '<rect x="3" y="4" width="4" height="16" rx=".7"/><path d="M10 4h3v16h-3zM15.5 5l3-1 4 15-3 1z"/>',
    help: '<circle cx="12" cy="12" r="9"/><path d="M9.3 9.2a2.8 2.8 0 0 1 5.5.6c0 1.9-2.8 2.1-2.8 4M12 17h.01"/>',
    cube: '<path d="m12 2 9 5v10l-9 5-9-5V7zM3 7l9 5 9-5M12 12v10"/>',
    guides: '<path d="M3 9V4h5m8 0h5v5m0 6v5h-5m-8 0H3v-5"/><path d="M7 12h10m-5-5v10" stroke-dasharray="2 2"/>',
    undo: '<path d="m8 4-5 5 5 5M4 9h10a6 6 0 0 1 0 12h-3"/>',
    reset: '<path d="M4 11a8 8 0 1 1 1.6 6M4 4v7h7"/>',
    panels: '<path d="M2 5h9v14H2zM14 5h8v14h-8zM5 15l2-3 2 3m7 0h4"/>',
    hand: '<path d="M7.5 13V7a1.5 1.5 0 0 1 3 0v4-7a1.5 1.5 0 0 1 3 0v7-6a1.5 1.5 0 0 1 3 0v6-4a1.5 1.5 0 0 1 3 0v6c0 4-2 8-6.5 8-3 0-4.7-1-6.5-3.3l-3.4-4.3a1.6 1.6 0 0 1 2.4-2z"/>',
    pieces: '<path d="m7 4 5 3-5 3-5-3zm0 6v6m-5-9v6l5 3 5-3V7m4 2 6 3-6 3-6-3m6 3v6m-6-9v6l6 3 6-3v-6"/>',
    hint: '<path d="M8 16c0-3-3-4-3-8a7 7 0 0 1 14 0c0 4-3 5-3 8zM9 19h6m-5 3h4"/>',
    close: '<path d="m6 6 12 12M18 6 6 18"/>',
    nw: '<path d="M18 18 6 6m0 8V6h8"/>',
    ne: '<path d="M6 18 18 6m-8 0h8v8"/>',
    sw: '<path d="M18 6 6 18m8 0H6v-8"/>',
    se: '<path d="m6 6 12 12m0-8v8h-8"/>',
    cw: '<path d="M20 10a8 8 0 1 0-1.5 8M20 3v7h-7"/>',
    ccw: '<path d="M4 10a8 8 0 1 1 1.5 8M4 3v7h7"/>',
    check: '<path d="m4 12 5 5L20 6"/>',
    shuffle: '<path d="M3 6h4c4 0 7 12 11 12h3M3 18h4c2 0 4-4 5-6m2-4c1-2 3-2 5-2h2"/>'
  };

  function icon(name) {
    return '<svg class="ico" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">' +
      (icons[name] || '') + '</svg>';
  }
  const directions = {
    'x-': {
      icon: 'sw',
      label: 'Slide down-left',
      key: 'A'
    },
    'x+': {
      icon: 'ne',
      label: 'Slide up-right',
      key: 'D'
    },
    'y-': {
      icon: 'nw',
      label: 'Slide up-left',
      key: 'W'
    },
    'y+': {
      icon: 'se',
      label: 'Slide down-right',
      key: 'S'
    },
    ccw: {
      icon: 'ccw',
      label: 'Turn counterclockwise',
      key: 'Q'
    },
    cw: {
      icon: 'cw',
      label: 'Turn clockwise',
      key: 'R'
    }
  };
  const shortcuts = {
    a: 'x-',
    d: 'x+',
    w: 'y-',
    s: 'y+',
    q: 'ccw',
    r: 'cw',
    arrowleft: 'x-',
    arrowright: 'x+',
    arrowup: 'y-',
    arrowdown: 'y+'
  };
  const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
  } [c]));
  const actButton = (action, label, primary = false) => '<button class="btn' + (primary ? ' primary' :
    '') + '" data-act="' + action + '">' + esc(label) + '</button>';
  const storageRoot = 'shadow-cabinet.v1.';
  const load = (key, fallback) => {
    try {
      return JSON.parse(localStorage.getItem(storageRoot + key)) ?? fallback;
    } catch {
      return fallback;
    }
  };
  const save = (key, value) => {
    try {
      localStorage.setItem(storageRoot + key, JSON.stringify(value));
    } catch {}
  };
  let puzzle, state, history = [],
    previousStates = [],
    selected, hintStep = null,
    blockedMessage = '';
  let matched = {
      front: 0,
      side: 0,
      solved: false
    },
    mode = 'overlay',
    guides = load('guides', false) === true,
    lastFocus = null;
  let seedNonce = 0;
  const stage = ShadowStage.mount($('#stage'), {
    onSelect: selectPiece,
    onMove: move
  });
  const index = () => E.catalog.findIndex(s => s.id === puzzle.id);
  const titleNumber = n => String(n + 1).padStart(2, '0');
  const storageId = () => puzzle.id + (puzzle.id === 'generated' ? '|' + puzzle.seed : '');
  const selectedPiece = () => puzzle.pieces.find(p => p.id === selected);

  function randomSeed() {
    if (window.crypto?.getRandomValues) {
      const v = new Uint32Array(2);
      crypto.getRandomValues(v);
      return v[0].toString(36) + '-' + v[1].toString(36).slice(0, 3);
    }
    return Date.now().toString(36) + '-' + (++seedNonce).toString(36);
  }

  function persistedData() {
    save('board.' + storageId(), {
      steps: history,
      selected
    });
  }

  function recordCompletion() {
    const key = 'best.' + storageId(),
      old = load(key, null);
    if (!Number.isInteger(old) || history.length < old) save(key, history.length);
  }

  function loadStudy(id, seed = '', navigate = false) {
    const isGenerated = id === 'generated';
    if (!isGenerated && !E.catalog.some(s => s.id === id)) id = 'teacup';
    puzzle = E.makePuzzle(id, isGenerated ? (String(seed).trim().slice(0, 64) || randomSeed()) :
      undefined);
    state = puzzle.start;
    history = [];
    previousStates = [];
    blockedMessage = '';
    hintStep = null;
    const data = load('board.' + storageId(), {});
    if (Array.isArray(data?.steps)) {
      for (const step of data.steps) {
        if (!step || !E.actions.includes(step.action)) break;
        const next = E.move(puzzle, state, step.id, step.action);
        if (!next) break;
        previousStates.push(state);
        history.push({
          id: step.id,
          action: step.action
        });
        state = next;
      }
    }
    selected = puzzle.pieces.some(p => p.id === data?.selected) ? data.selected : puzzle.pieces[0].id;
    if (navigate) {
      const url = new URL(location.href);
      url.searchParams.set('study', puzzle.id);
      if (isGenerated) url.searchParams.set('seed', puzzle.seed);
      else url.searchParams.delete('seed');
      try {
        window.history.pushState({}, '', url);
      } catch {}
    }
    closeModal(false);
    $('#status').textContent = '';
    renderAll();
    document.title = puzzle.title + ' · Shadow Cabinet';
    if (navigate) {
      window.scrollTo(0, 0);
      $('#puzzle-title').focus({
        preventScroll: true
      });
    }
  }

  function updateFromUrl() {
    const url = new URL(location.href);
    loadStudy(url.searchParams.get('study') || 'teacup', url.searchParams.get('seed') || 'workshop');
  }

  function renderInfo() {
    const idx = index();
    $('#study-label').textContent = idx >= 0 ? 'Shadow study ' + titleNumber(idx) : 'Seed study · ' +
      puzzle.seed;
    $('#puzzle-title').innerHTML = esc(puzzle.frontName) + ' <em>&amp;</em> ' + esc(puzzle.sideName);
    $('#move-count').textContent = history.length;
    $('#move-count').nextElementSibling.textContent = history.length === 1 ? 'move' : 'moves';
    $('#state-indicator').classList.toggle('complete', matched.solved);
    $('#state-indicator').innerHTML = '<i></i> ' + (matched.solved ? 'Matched' : 'In progress');
    $('#guide').setAttribute('aria-pressed', String(guides));
    $('#undo').disabled = !history.length;
    $('#reset-study').disabled = !history.length;
  }

  function renderPrints() {
    const projection = E.project(puzzle, state);
    $('#modes').innerHTML = [
      ['overlay', 'Compare'],
      ['target', 'Targets'],
      ['live', 'Cast']
    ].map(([id, name]) => '<button data-act="mode" data-id="' + id + '" aria-pressed="' + (mode ===
      id) + '">' + name + '</button>').join('');
    $('#projections').innerHTML = [
      ['front', 'A', 'Front wall', puzzle.frontName],
      ['side', 'B', 'Side wall', puzzle.sideName]
    ].map(([side, letter, wall, name]) => {
      const percent = matched[side];
      return '<article class="projection ' + (percent === 100 ? 'perfect' : '') +
        '"><div class="print-thumb">' + P.mask(puzzle.target[side], projection[side], {
          mode,
          label: name + ' ' + mode + ' projection'
        }) + '</div><div class="projection-info"><span class="sheet-axis"><span class="letter">' +
        letter + '</span>' + wall + '</span><h3>' + esc(name) + '</h3><div class="match-info"><b>' +
        percent +
        '%</b><span class="match-word"> match</span></div><div class="match-bar" aria-hidden="true"><span style="width:' +
        percent + '%"></span></div></div></article>';
    }).join('');
    $('#print-key').innerHTML = mode === 'overlay' ?
      '<span><i class="swatch ink"></i>Matched</span><span><i class="swatch miss"></i>Missing</span><span><i class="swatch extra"></i>Extra</span>' :
      mode === 'target' ? 'Target silhouettes on both walls.' :
      'Shadows cast by the current arrangement.';
  }

  function renderHint() {
    if (matched.solved) {
      $('#hint-area').innerHTML = '<button class="btn full primary" data-act="complete">' + icon(
        'check') + 'View finished study</button>';
      return;
    }
    if (hintStep) {
      const p = puzzle.pieces.find(p => p.id === hintStep.id);
      $('#hint-area').innerHTML = '<p class="hint-copy"><b>' + esc(p.name) + '.</b> ' + directions[
          hintStep.action].label + ' one ' + (hintStep.action.includes('cw') ? 'quarter turn.' :
          'square.') + '</p><div class="hint-options">' + actButton('apply-hint', 'Apply this move',
        true) + actButton('hide-hint', 'Dismiss') + '</div>';
    } else {
      $('#hint-area').innerHTML = '<button class="btn hint-btn full" data-act="hint">' + icon('hint') +
        'Take a hint</button>';
    }
  }

  function renderPieces() {
    $('#piece-count').textContent = puzzle.pieces.length + ' pieces';
    $('#pieces').innerHTML = puzzle.pieces.map((p, i) =>
      '<button class="piece-btn" data-act="select" data-id="' + p.id + '" aria-pressed="' + (p.id ===
        selected) + '" aria-label="Select ' + esc(p.name) + ', ' + esc(p.wood) + '" title="' + (i + 1) +
      ' · ' + esc(p.wood) + '">' + P.piece(puzzle, state, p.id) + '<span class="piece-name">' + esc(p
        .name) + '</span></button>').join('');
    const p = selectedPiece(),
      legal = E.legal(puzzle, state, selected);
    const control = action => '<button class="step-btn" data-act="move" data-id="' + action +
      '" aria-label="' + directions[action].label + '" title="' + directions[action].label + ' (' +
      directions[action].key + ')" ' + (!legal.includes(action) || matched.solved ? 'disabled' : '') +
      '>' + icon(directions[action].icon) + '</button>';
    $('#manipulator').innerHTML = '<span class="tray-label">Selected piece</span><h3>' + esc(p.name) +
      ' <span class="wood-type">/ ' + esc(p.wood) +
      '</span></h3><div class="piece-controls"><div class="step-group">' + ['x-', 'y-', 'x+', 'y+'].map(
        control).join('') + '</div><div class="turn-group">' + ['ccw', 'cw'].map(control).join('') +
      '</div></div><p class="control-info' + (blockedMessage ? ' blocked' : '') + '">' + (blockedMessage ?
        esc(blockedMessage) : 'Slide with WASD · Turn with Q / R') + '</p>';
  }

  function announce(text) {
    $('#status').textContent = text;
  }

  function renderAll() {
    matched = E.match(puzzle, state);
    renderInfo();
    renderPrints();
    renderHint();
    renderPieces();
    stage.update(puzzle, state, selected, {
      targets: guides
    });
  }

  function selectPiece(id) {
    if (!puzzle?.pieces.some(p => p.id === id)) return;
    selected = id;
    blockedMessage = '';
    if (hintStep && hintStep.id !== id) {
      hintStep = null;
      renderHint();
    }
    renderPieces();
    stage.update(puzzle, state, selected, {
      targets: guides
    });
    persistedData();
  }

  function move(id, action) {
    if (dialog.open || matched.solved || !puzzle.pieces.some(p => p.id === id) || !E.actions.includes(
        action)) return false;
    const next = E.move(puzzle, state, id, action);
    if (!next) {
      blockedMessage = 'That move is blocked. Try another direction.';
      renderPieces();
      announce(blockedMessage);
      return false;
    }
    previousStates.push(state);
    history.push({
      id,
      action
    });
    state = next;
    selected = id;
    hintStep = null;
    blockedMessage = '';
    renderAll();
    persistedData();
    if (matched.solved) {
      recordCompletion();
      showComplete();
    } else announce(selectedPiece().name + '. Front ' + matched.front + '%, side ' + matched.side + '%.');
    return true;
  }

  function undo() {
    if (!history.length) return;
    const step = history.pop();
    state = previousStates.pop();
    selected = step.id;
    blockedMessage = '';
    hintStep = null;
    renderAll();
    persistedData();
    announce('Last move undone.');
  }

  function hint() {
    if (matched.solved) return;
    hintStep = E.hint(puzzle, state, history);
    if (!hintStep) {
      announce('Use Undo to return to the previous position.');
      return;
    }
    selectPiece(hintStep.id);
    renderHint();
    announce('Hint for ' + selectedPiece().name + '. ' + directions[hintStep.action].label + '.');
    $('#hint-area [data-act="apply-hint"]')?.focus({
      preventScroll: true
    });
  }

  function modal(kicker, title, body) {
    if (!dialog.open) lastFocus = document.activeElement;
    $('#dialog-body').innerHTML = '<div class="modal-top"><span class="modal-kicker">' + esc(kicker) +
      '</span><button class="close" data-act="close" aria-label="Close dialog">' + icon('close') +
      '</button></div><h2 id="sheet-title" class="dialog-title" tabindex="-1">' + esc(title) + '</h2>' +
      body;
    if (!dialog.open) {
      dialog.showModal();
      document.body.classList.add('modal-open');
    }
    dialog.scrollTop = 0;
    $('#sheet-title').focus({
      preventScroll: true
    });
  }

  function closeModal(restore = true) {
    if (!dialog.open) return;
    dialog.close();
    document.body.classList.remove('modal-open');
    if (restore && lastFocus?.isConnected) lastFocus.focus({
      preventScroll: true
    });
  }

  function showComplete() {
    const prints = [
      ['front', puzzle.frontName],
      ['side', puzzle.sideName]
    ].map(([side, name]) => '<figure>' + P.mask(puzzle.target[side], puzzle.target[side], {
      mode: 'live',
      label: name + ' silhouette'
    }) + '<figcaption>' + esc(name) + '</figcaption></figure>').join('');
    modal('Study complete', 'Both shadows match.', '<p class="dialog-copy">Your ' + puzzle.pieces.length +
      ' wooden pieces cast both silhouettes in ' + history.length + ' ' + (history.length === 1 ?
        'move' : 'moves') + '.</p><div class="complete-prints">' + prints +
      '</div><div class="dialog-actions">' + actButton('next', 'Next study', true) + actButton('close',
        'View workbench') + '</div>');
  }

  function collection() {
    const rows = E.catalog.map((s, i) => {
      const best = load('best.' + s.id, null);
      const label = Number.isInteger(best) ? 'Solved · ' + best + ' moves' : s.id === puzzle.id ?
        'On workbench' : '';
      return '<button class="study-row" data-act="study" data-id="' + s.id +
        '"><span class="study-index">' + titleNumber(i) + '</span><span><strong>' + esc(s.title) +
        '</strong></span><span class="study-state">' + label + '</span></button>';
    }).join('');
    modal('Shadow Cabinet', 'Study collection', '<div class="studies-list">' + rows +
      '</div><h3 class="modal-sub">Generate a study</h3><p class="dialog-copy">Start with a new pair of shadows or enter a seed to replay the same arrangement.</p><form class="seed-form" id="seed-form"><label class="sr-only" for="seed-input">Study seed</label><input id="seed-input" maxlength="64" placeholder="Enter a seed" autocomplete="off" required><button class="btn" type="submit">Open seed</button></form><div class="dialog-actions">' +
      actButton('random', 'Generate new study', true) + '</div>');
  }

  function howTo() {
    modal('Workshop notes', 'How to play',
      '<p class="dialog-copy">Two lamps shine across the same arrangement from different directions. Lamp A casts the front shadow. Lamp B casts the side shadow.</p><ol class="how"><li><b>Read the sheets.</b> Choose Targets to see each finished silhouette. Compare shows the matched, missing, and extra parts of your cast.</li><li><b>Pick a piece.</b> Select a carving on the workbench or in the piece tray. Drag along a grid line to slide it. The four diagonal buttons let you move it one square at a time.</li><li><b>Try a turn.</b> Rotate the selected piece a quarter turn. Pieces stay on the table and cannot occupy the same space. Turn on Guides to trace the targets on the walls.</li><li><b>Match both shadows.</b> The study is complete when both walls reach 100%. Undo a move or take a hint at any time.</li></ol><div class="key-reference"><b>1–5</b> select a piece · <b>WASD</b> slide · <b>Q / R</b> rotate · <b>Z</b> undo</div><div class="dialog-actions">' +
      actButton('close', 'Back to the workbench', true) + '</div>');
  }

  function reset() {
    if (!history.length) {
      announce('The study is already at its starting position.');
      return;
    }
    modal('Workbench', 'Reset this study?',
      '<p class="dialog-copy">The pieces will return to their starting positions and the move counter will reset. Your completed-study record is kept.</p><div class="dialog-actions">' +
      actButton('close', 'Keep playing', true) + actButton('confirm-reset', 'Reset study') + '</div>');
  }

  function newSeed() {
    loadStudy('generated', randomSeed(), true);
  }

  function focusAction(action, id) {
    const buttons = [...document.querySelectorAll('button[data-act]')];
    buttons.find(b => b.dataset.act === action && b.dataset.id === id && !b.disabled)?.focus({
      preventScroll: true
    });
  }
  document.addEventListener('click', e => {
    const b = e.target.closest('button[data-act]');
    if (!b) return;
    const action = b.dataset.act,
      id = b.dataset.id;
    switch (action) {
      case 'select':
        selectPiece(id);
        focusAction('select', id);
        break;
      case 'move':
        if (move(selected, id) && !dialog.open) focusAction('move', id);
        break;
      case 'guides':
        guides = !guides;
        save('guides', guides);
        renderInfo();
        stage.update(puzzle, state, selected, {
          targets: guides
        });
        break;
      case 'mode':
        if (['overlay', 'target', 'live'].includes(id)) {
          mode = id;
          renderPrints();
          focusAction('mode', id);
        }
        break;
      case 'undo':
        undo();
        break;
      case 'reset':
        reset();
        break;
      case 'confirm-reset':
        closeModal();
        history = [];
        previousStates = [];
        state = puzzle.start;
        hintStep = null;
        blockedMessage = '';
        renderAll();
        persistedData();
        announce('Study reset.');
        break;
      case 'hint':
        hint();
        break;
      case 'hide-hint':
        hintStep = null;
        renderHint();
        $('#hint-area button')?.focus();
        break;
      case 'apply-hint':
        if (hintStep) {
          move(hintStep.id, hintStep.action);
          if (!dialog.open) $('#hint-area button')?.focus({
            preventScroll: true
          });
        }
        break;
      case 'collection':
        collection();
        break;
      case 'help':
        howTo();
        break;
      case 'complete':
        showComplete();
        break;
      case 'next': {
        const i = index();
        if (i >= 0 && i < E.catalog.length - 1) loadStudy(E.catalog[i + 1].id, '', true);
        else newSeed();
        break;
      }
      case 'study':
        loadStudy(id, '', true);
        break;
      case 'random':
        newSeed();
        break;
      case 'close':
        closeModal();
        break;
    }
  });
  document.addEventListener('submit', e => {
    if (e.target.id !== 'seed-form') return;
    e.preventDefault();
    const seed = $('#seed-input').value.trim();
    if (seed) loadStudy('generated', seed, true);
    else $('#seed-input').focus();
  });
  document.addEventListener('keydown', e => {
    if (dialog.open || e.ctrlKey || e.metaKey || e.altKey || e.target.matches(
        'input,textarea,select,[contenteditable=true]')) return;
    const key = e.key.toLowerCase();
    if (shortcuts[key]) {
      e.preventDefault();
      move(selected, shortcuts[key]);
    } else if (key === 'z') {
      e.preventDefault();
      undo();
    } else if (/^[1-9]$/.test(key)) {
      const p = puzzle.pieces[Number(key) - 1];
      if (p) {
        e.preventDefault();
        selectPiece(p.id);
        announce(p.name + ' selected.');
      }
    }
  });
  dialog.addEventListener('cancel', e => {
    e.preventDefault();
    closeModal();
  });
  dialog.addEventListener('click', e => {
    if (e.target !== dialog) return;
    const r = dialog.getBoundingClientRect();
    if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom)
      closeModal();
  });
  window.addEventListener('popstate', updateFromUrl);
  document.querySelectorAll('[data-icon]').forEach(el => el.innerHTML = icon(el.dataset.icon));
  updateFromUrl();
})();
