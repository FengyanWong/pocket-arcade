(() => {
  'use strict';
  const paths = {
    archive: '<rect x="3" y="3" width="18" height="5" rx="1"/><path d="M5 8v12h14V8M9 12h6"/>',
    folder: '<path d="M3 7V5h6l2 2h10v12H3z"/><path d="M3 10h18"/>',
    help: '<circle cx="12" cy="12" r="9"/><path d="M9.5 9a2.5 2.5 0 0 1 5 .3c0 1.7-2.5 2.1-2.5 3.9M12 16h.01"/>',
    pin: '<path d="M19 10c0 5-7 11-7 11s-7-6-7-11a7 7 0 1 1 14 0Z"/><circle cx="12" cy="10" r="2.2"/>',
    calendar: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7 3v5m10-5v5M3 11h18"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    camera: '<path d="M3 7h4l2-3h6l2 3h4v13H3z"/><circle cx="12" cy="13" r="3.4"/>',
    people: '<circle cx="9" cy="8" r="3"/><path d="M3 20v-2a6 6 0 0 1 12 0v2M16 5a3 3 0 0 1 0 6m1 3a5 5 0 0 1 4 5"/>',
    file: '<path d="M5 3h9l5 5v13H5zM14 3v5h5M8 12h8m-8 4h6"/>',
    book: '<path d="M5 3h14v18H5zM8 3v18m3-14h5m-5 3h4M3 6h3M3 11h3M3 16h3"/>',
    pencil: '<path d="m4 16-1 5 5-1L20 8l-4-4zM14 6l4 4"/>',
    gavel: '<path d="m8 5 3-3 7 7-3 3zM7 8l5 5M5 10l3-3 6 6-3 3zM14 11l7 7-2 2-7-7M3 21h10"/>',
    check: '<path d="m4 12 5 5L20 6"/>',
    close: '<path d="m6 6 12 12M18 6 6 18"/>',
    clip: '<path d="m8 12 7-7a3.5 3.5 0 0 1 5 5L10 20a5 5 0 0 1-7-7l10-10M6 15l9-9a1.3 1.3 0 0 1 2 2l-8 8"/>',
    grid: '<rect x="3" y="3" width="18" height="18" rx="1"/><path d="M3 9h18M3 15h18M9 3v18m6-18v18"/>',
    search: '<circle cx="10" cy="10" r="6"/><path d="m15 15 6 6"/>',
    shuffle: '<path d="M3 5h3c5 0 7 14 12 14h3M3 19h3c2 0 3-3 5-6m2-4c2-3 3-4 6-4h2"/>',
    stamp: '<path d="M4 16h16v4H4zM7 16c0-3 3-3 3-5S8 8 8 6a4 4 0 0 1 8 0c0 2-2 3-2 5s3 2 3 5"/>',
    fingerprint: '<path d="M3 13C2.5 1 19-1 21 10M2 10C3 5 6 2 10 1m4 0c4 .6 7 3.5 8 7M4 17c2-4-1-12 7-13 6-1 10 4 9 10M5 21c5-7 0-13 6-14 5-1 7 3 6 8M8 23c4-6 0-13 4-13 4 0 1 6 3 10m-4 3c2-3 1.5-7 1.5-9M18 17c0 2 1 3 2 4m-5-1 2 3"/>'
  };

  function icon(name) {
    const stroke = name === 'fingerprint' ? 1.08 : 1.65;
    return '<svg aria-hidden="true" class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="' +
      stroke + '" stroke-linecap="round" stroke-linejoin="round">' + (paths[name] || '') + '</svg>';
  }
  const esc = (value) => String(value ?? '').replace(/[&<>"']/g, char => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
  } [char]));
  const $ = (selector) => document.querySelector(selector);
  const dataKey = (seed) => 'alibi-bureau.case.v1.' + seed;
  let caseData, state, activeTab, archivePage, dialogView, activeDetail, gridSource;
  let accusePerson = '',
    accuseClues = [],
    lastTrigger = null;
  const dialog = $('#dialog');
  const displaySeed = seed => /^\d+$/.test(String(seed)) ? String(seed).padStart(3, '0') : String(seed);
  const caseNumber = () => displaySeed(caseData.seed);
  const isFirst = () => String(caseData.seed).replace(/^0+/, '') === '1';
  const nameOf = id => caseData.suspects.find(person => person.id === id)?.name || id;
  const roomOf = id => caseData.rooms.find(room => room.id === id)?.name || id;
  const sceneRoom = () => {
    const room = roomOf(caseData.crimeRoom);
    return /^the |^Studio /i.test(room) ? room : 'the ' + room;
  };
  const scopeRule = () => 'At ' + caseData.time +
    ', each of the five rooms held exactly one suspect. The person in ' + sceneRoom() +
    ' took the missing item.';

  function loadState() {
    let saved = {};
    try {
      saved = JSON.parse(localStorage.getItem(dataKey(caseData.seed))) || {};
    } catch {}
    const ids = items => Array.isArray(items) ? [...new Set(items.filter(x => typeof x === 'string'))] : [];
    const clueIds = caseData.clues.map(c => c.id);
    return {
      notes: typeof saved.notes === 'string' ? saved.notes : '',
      read: ids(saved.read).filter(id => clueIds.includes(id)),
      interviewed: ids(saved.interviewed).filter(id => caseData.suspects.some(p => p.id === id)),
      pinned: ids(saved.pinned).filter(id => clueIds.includes(id)),
      guessed: saved.guessed === true,
      done: ['solved', 'revealed'].includes(saved.done) ? saved.done : '',
      marks: saved.marks && typeof saved.marks === 'object' ? saved.marks : {}
    };
  }

  function save() {
    try {
      localStorage.setItem(dataKey(caseData.seed), JSON.stringify(state));
      return true;
    } catch {
      return false;
    }
  }

  function say(text) {
    $('#announce').textContent = text;
  }

  function openCase(seed, updateLocation = false) {
    caseData = CaseEngine.getCase(String(seed || '1').trim());
    state = loadState();
    activeTab = 'suspects';
    accusePerson = '';
    accuseClues = [];
    gridSource = null;
    say('');
    document.title = caseData.title + ' — Alibi Bureau';
    if (updateLocation) {
      const url = new URL(location.href);
      url.searchParams.set('seed', String(caseData.seed));
      try {
        history.pushState({}, '', url);
      } catch {}
    }
    closeDialog(false);
    renderHero();
    renderCase();
    renderNotebook();
    if (updateLocation) {
      window.scrollTo(0, 0);
      $('#case-title').focus({
        preventScroll: true
      });
    }
  }

  function renderHero() {
    const first = isFirst();
    const headline = first ? 'The Last <em>Broadcast</em>' : esc(caseData.title);
    const blurb = first ?
      'A master tape vanishes during a late-night broadcast. Five people were inside Wren Radio. Who walked away with the reel?' :
      (caseData.lead || caseData.brief.split(/(?<=[.!?])\s+/).at(-1));
    const shot = first ?
      '<img class="scene-photo" src="assets/studio.webp" alt="A reel-to-reel deck and a microphone in the dimly lit Wren Radio control room">' :
      '<div class="scene-strip">' + caseData.suspects.slice(0, 3).map(p => '<img alt="" src="assets/' + esc(p
        .id) + '.webp">').join('') + '</div>';
    $('#hero').innerHTML = '<div class="hero-copy"><div class="docket"><span class="eyebrow">' + icon(
        'folder') + ' Case file ' + esc(caseNumber()) +
      '</span><span class="stroke"></span><span class="case-state ' + (state.done ? 'done' : '') +
      '"><i></i>' + (state.done === 'revealed' ? 'Solution read' : state.done ? 'Case closed' : 'Open case') +
      '</span></div><h1 id="case-title" tabindex="-1">' + headline + '</h1><p class="hero-blurb">' + esc(
        blurb) + '</p><div class="meta"><span>' + icon('pin') + esc(caseData.location) + '</span><span>' +
      icon('calendar') + esc(caseData.date) + '</span></div></div><figure class="scene">' + shot +
      '<figcaption>' + icon('camera') + (first ? 'Wren Radio · Control room' :
        'Personnel photographs · Case ' + esc(caseNumber())) + '</figcaption></figure>';
  }

  function renderCase() {
    const tabs = [
      ['suspects', 'people', 'Suspects', caseData.suspects.length],
      ['evidence', 'folder', 'Evidence', caseData.clues.length],
      ['timeline', 'clock', 'Timeline', '']
    ];
    $('#tabs').innerHTML = tabs.map(([id, ico, label, count]) => '<button class="tab ' + (id === activeTab ?
        'active' : '') + '" data-do="tab" data-id="' + id + '" aria-pressed="' + (id === activeTab) + '">' +
      icon(ico) + label + (count ? '<span class="count">' + count + '</span>' : '') + '</button>').join('');
    if (activeTab === 'suspects') {
      const cards = caseData.suspects.map(p => '<button class="suspect-card" data-do="suspect" data-id="' +
        esc(p.id) + '" aria-label="Read ' + esc(p.name) +
        '’s statement"><span class="portrait-wrap"><img src="assets/' + esc(p.id) + '.webp" alt="">' + (
          state.interviewed.includes(p.id) ? '<span class="interviewed">' + icon('check') + '</span>' : ''
          ) + '</span><span class="suspect-name">' + esc(p.name) + '</span><span class="suspect-role">' +
        esc(p.role) + '</span></button>').join('');
      $('#panel').innerHTML =
        '<h2>Persons of interest</h2><p class="instruction">Open a dossier to read the suspect’s statement.</p><div class="suspects">' +
        cards + '</div><section class="brief"><h3 class="small-title">' + icon('file') +
        'Incident report</h3><p>' + esc(caseData.brief) + '</p>' + (!isFirst() ? '<p>' + esc(scopeRule()) +
          '</p>' : '') +
        '<button class="link-btn" data-do="tab" data-id="evidence">Inspect the evidence</button></section>';
    } else if (activeTab === 'evidence') {
      $('#panel').innerHTML =
        '<h2>Evidence locker</h2><p class="instruction">Inspect a record and pin the clues that support your theory.</p><div class="evidence-list">' +
        caseData.clues.map(c => '<button class="evidence-row" data-do="clue" data-id="' + esc(c.id) +
          '"><span class="tile">' + icon('file') + '</span><span class="row-copy"><strong>' + esc(c.title) +
          '</strong><small>' + esc(c.id) + ' · ' + esc(c.kind) + '</small></span><span class="row-end">' + (
            state.pinned.includes(c.id) ? icon('clip') + '<span class="unread">Pinned</span>' : state.read
            .includes(c.id) ? icon('check') + '<span class="unread">Read</span>' : icon('search')) +
          '</span></button>').join('') + '</div>';
    } else {
      $('#panel').innerHTML =
        '<h2>Incident timeline</h2><p class="instruction">Follow the events around the disappearance.</p><ol class="timeline">' +
        caseData.timeline.map(t => '<li><time>' + esc(t.time) + '</time><div class="event"><b>' + esc(t
          .title) + '</b><p>' + esc(t.text) + '</p></div></li>').join('') +
        '</ol><button class="link-btn" data-do="tab" data-id="evidence">Inspect the evidence</button>';
    }
  }

  function renderNotebook() {
    const progress = (label, n, total) => '<div class="progress-head"><span>' + label + '</span><strong>' +
      n + ' / ' + total + '</strong></div><div class="progress-track" aria-hidden="true">' + Array.from({
        length: total
      }, (_, i) => '<i class="' + (i < n ? 'filled' : '') + '"></i>').join('') + '</div>';
    $('#notebook').innerHTML = '<div class="book-label">' + icon('book') +
      'Field notes</div><h2>Detective’s notebook</h2>' + progress('Statements read', state.interviewed.length,
        caseData.suspects.length) + progress('Evidence examined', state.read.length, caseData.clues.length) +
      '<button class="link-btn" data-do="grid">' + icon('grid') +
      'Deduction grid</button><div class="notes-label"><label for="notes">Your notes</label><span id="saved" class="save-indicator"></span></div><textarea id="notes" placeholder="Write down a hunch…" spellcheck="true"></textarea><div class="book-actions"><button class="btn primary wide" data-do="' +
      (state.done ? 'proof' : 'accuse') + '">' + icon(state.done ? 'file' : 'stamp') + (state.done ?
        'Read the deduction' : 'Make an accusation') + '</button>' + (state.done ?
        '<button class="link-btn" data-do="archive">Open another case</button><button class="replay-link" data-do="replay">Replay this case</button>' :
        state.guessed ? '<button class="link-btn" data-do="reveal">How could I have known?</button>' : '') +
      '</div>';
    $('#notes').value = state.notes;
  }

  function show(view, kicker, title, body) {
    if (!dialog.open && document.activeElement !== document.body) {
      lastTrigger = document.activeElement;
    }
    dialogView = view;
    $('#paper').innerHTML = '<div class="dialog-top"><span class="eyebrow">' + icon('folder') + esc(kicker) +
      '</span><button type="button" class="icon-btn" aria-label="Close dialog" data-do="close">' + icon(
        'close') + '</button></div>' + title + body;
    if (!dialog.open) {
      dialog.showModal();
      document.body.classList.add('dialog-open');
    }
    dialog.scrollTop = 0;
    $('#dialog-title')?.focus({
      preventScroll: true
    });
  }

  function closeDialog(restore = true) {
    if (!dialog.open) return;
    dialog.close();
    document.body.classList.remove('dialog-open');
    dialogView = '';
    if (restore && (!lastTrigger?.isConnected || !document.contains(lastTrigger))) {
      const candidates = [...document.querySelectorAll('main [data-do]')];
      const next = candidates.find(b => b.dataset.do === lastTrigger?.dataset.do && b.dataset.id ===
        lastTrigger?.dataset.id);
      if (next) next.focus();
    }
  }

  function hed(s) {
    return '<h2 tabindex="-1" class="dialog-hed" id="dialog-title">' + esc(s) + '</h2>';
  }
  const action = (verb, label, primary = false, ico = '') => '<button type="button" class="btn' + (primary ?
    ' primary' : '') + '" data-do="' + verb + '">' + (ico ? icon(ico) : '') + esc(label) + '</button>';

  function showSuspect(id) {
    const p = caseData.suspects.find(p => p.id === id);
    if (!p) return;
    activeDetail = id;
    if (!state.interviewed.includes(id)) {
      state.interviewed.push(id);
      save();
      renderCase();
      renderNotebook();
    }
    const index = caseData.suspects.indexOf(p);
    show('suspect', 'Personnel dossier · ' + (index + 1) + ' of ' + caseData.suspects.length,
      '<div class="profile"><img alt="" src="assets/' + esc(p.id) + '.webp"><div>' + hed(p.name) + '<p>' +
      esc(p.role) + '</p></div></div>', '<h3 class="field-title">Interview statement</h3><blockquote>“' +
      esc(p.statement.replace(/^[“"]|[”"]$/g, '')) + '”</blockquote><div class="dialog-actions">' + action(
        'close', 'Back to desk') + action('next-suspect', index === caseData.suspects.length - 1 ?
        'First suspect' : 'Next suspect', true) + '</div>');
  }

  function showClue(id) {
    const c = caseData.clues.find(c => c.id === id);
    if (!c) return;
    activeDetail = id;
    if (!state.read.includes(id)) {
      state.read.push(id);
      save();
      renderCase();
      renderNotebook();
    }
    const index = caseData.clues.indexOf(c),
      pinned = state.pinned.includes(id);
    show('clue', c.id + ' · ' + c.kind, hed(c.title), '<p class="overlay-copy">' + esc(c.text) +
      '</p><div class="facts"><h3>What the record establishes</h3><ul>' + c.facts.map(f => '<li>' + esc(
        CaseEngine.factText(caseData, f)) + '</li>').join('') + '</ul></div><div class="dialog-actions">' +
      action('pin-clue', pinned ? 'Unpin evidence' : 'Pin evidence', false, 'clip') + action('next-clue',
        index === caseData.clues.length - 1 ? 'First record' : 'Next record', true) +
      '</div><button class="link-btn grid-shortcut" data-do="clue-grid">' + icon('grid') +
      'Mark your deduction grid</button>');
  }

  function showHelp() {
    show('help', 'Bureau handbook', hed('How to play'),
      '<ol class="how-list"><li><b>Read the file.</b> Meet the five suspects and check the timeline for the moment of the theft.</li><li><b>Test their stories.</b> Use the verified evidence to place people in rooms. Pin records and mark possibilities in your deduction grid.</li><li><b>Make an accusation.</b> Name the person in the room where the item vanished. Cite enough evidence to rule out every other suspect.</li></ol><div class="rules"><h3>The rules of this case</h3><p>' +
      esc(scopeRule()) +
      ' Statements give context. Verified records are the facts you can cite.</p></div><div class="dialog-actions">' +
      action('close', 'Return to the case', true) + '</div>');
  }

  function showGrid(focusCell) {
    show('grid', 'Detective’s notebook', hed('Deduction grid'), '<p class="dialog-sub">' + esc(scopeRule()) +
      '</p>' + DeductionGrid.render(caseData, state.marks) + '<div class="dialog-actions">' + (gridSource ?
        action('back-clue', 'Back to evidence', true) : action('close', 'Back to desk', true)) + '</div>');
    if (focusCell) {
      const button = [...dialog.querySelectorAll('[data-do="grid-cell"]')].find(b => b.dataset.person ===
        focusCell[0] && b.dataset.room === focusCell[1]);
      button?.focus({
        preventScroll: true
      });
    }
  }

  function openArchive(page) {
    archivePage = Math.max(0, Math.min(166, page || 0));
    const start = archivePage * 6 + 1,
      end = Math.min(start + 5, 1001);
    const rows = [];
    for (let i = start; i <= end; i++) {
      const c = CaseEngine.getCase(String(i));
      rows.push('<button class="archive-row" data-do="open-seed" data-id="' + i +
        '"><span class="small-code">' + displaySeed(i) + '</span><span class="row-copy"><strong>' + esc(c
          .title) + '</strong><small>' + esc(c.location) + ' · ' + esc(c.date) + '</small></span>' + (
          String(c.seed) === String(caseData.seed) ? '<span class="case-choice">Current</span>' : '') +
        '</button>');
    }
    show('archive', 'Bureau records', hed('Case archive'),
      '<p class="dialog-sub">Open the original investigation or one of 1,000 verified seeded cases. Your notes stay with each file.</p><form id="seed-form"><label class="field-title" for="seed-input">Replay a seed</label><div class="seed-form"><input id="seed-input" name="seed" maxlength="80" required placeholder="e.g. 042" autocomplete="off"><button class="btn primary" type="submit">Open file</button></div></form>' +
      action('random', 'Random case', false, 'shuffle') + '<div class="archive-rows">' + rows.join('') +
      '</div><div class="pager"><button class="btn" data-do="prev-page" ' + (start === 1 ? 'disabled' :
      '') + '>Previous</button><small>' + start + '–' + end +
      ' of 1,001</small><button class="btn" data-do="next-page" ' + (end === 1001 ? 'disabled' : '') +
      '>Next</button></div>');
  }

  function showAccusation() {
    if (state.done) {
      showProof();
      return;
    }
    const people = caseData.suspects.map(p =>
      '<label class="option"><input type="radio" name="person" value="' + esc(p.id) + '" ' + (
        accusePerson === p.id ? 'checked' : '') + ' required>' + esc(p.name) + '</label>').join('');
    const clues = caseData.clues.map(c => '<label class="option"><input type="checkbox" name="cite" value="' +
      esc(c.id) + '" ' + (accuseClues.includes(c.id) ? 'checked' : '') + '><span><small>' + esc(c.id) +
      '</small> ' + esc(c.title) + '</span></label>').join('');
    show('accuse', 'Case ' + caseNumber() + ' · Finding', hed('Make an accusation'),
      '<p class="dialog-sub">Place one suspect at the scene and cite the records that rule out the other four.</p><form id="accuse-form"><fieldset><legend class="field-title">Who took it?</legend><div class="check-list">' +
      people +
      '</div></fieldset><fieldset><legend class="field-title">Supporting evidence</legend><div class="check-list">' +
      clues +
      '</div></fieldset><p id="form-feedback" class="form-feedback" role="alert"></p><button class="btn primary" type="submit">' +
      icon('stamp') + 'File accusation</button></form>');
  }

  function submitAccusation(form) {
    const data = new FormData(form);
    accusePerson = data.get('person') || '';
    accuseClues = data.getAll('cite');
    if (!accuseClues.length) {
      $('#form-feedback').textContent = 'Cite at least one record to support your accusation.';
      return;
    }
    const result = CaseEngine.checkAccusation(caseData, accusePerson, accuseClues);
    state.guessed = true;
    if (result.correct) state.done = 'solved';
    save();
    renderHero();
    renderNotebook();
    const won = result.correct;
    const title = won ? 'Case closed.' : result.reason === 'incomplete' ?
      'The evidence leaves room for doubt.' : 'That accusation doesn’t hold.';
    const msg = won ? 'You proved that ' + nameOf(accusePerson) + ' was in ' + sceneRoom() +
      '. Your cited records rule out every other suspect.' : result.reason === 'incomplete' ?
      'More than one suspect still fits the records you cited. Revisit the evidence and look for a clue that separates them.' :
      'The records you cited rule out ' + nameOf(accusePerson) +
      '. Recheck which room each person could have occupied.';
    show('result', 'Bureau finding', hed(title), '<p class="overlay-copy">' + esc(msg) +
      '</p><div class="dialog-actions">' + action(won ? 'proof' : 'close', won ? 'How could I have known?' :
        'Continue investigating', true) + action(won ? 'archive' : 'reveal', won ? 'Another case' :
        'How could I have known?') + '</div>');
  }

  function showReveal() {
    if (state.done) {
      showProof();
      return;
    }
    show('reveal', 'Solution', hed('Read the deduction?'),
      '<p class="overlay-copy">This reveals the culprit and the proof. The case will be marked “Solution read” in your notebook.</p><div class="dialog-actions">' +
      action('close', 'Keep investigating', true) + action('confirm-reveal', 'Show the solution') + '</div>'
      );
  }

  function showProof() {
    if (!state.done) return;
    const proof = CaseEngine.explain(caseData);
    const list = proof.steps.map(s => '<li>' + esc(s.text) + (s.clueIds?.length ?
      '<span class="proof-source">' + esc(s.clueIds.join(' · ')) + '</span>' : '') + '</li>').join('');
    show('proof', 'Case ' + caseNumber() + ' · Deduction', hed('How could I have known?'),
      '<p class="overlay-copy"><strong>' + esc(nameOf(proof.culprit)) +
      '</strong> took the missing item. Here is how the records place them at the scene.</p><ol class="proof-list">' +
      list + '</ol><div class="dialog-actions">' + action('archive', 'Open another case', true) + action(
        'close', 'Back to desk') + '</div>');
  }
  document.addEventListener('click', event => {
    const button = event.target.closest('button[data-do]');
    if (!button) return;
    const id = button.dataset.id,
      verb = button.dataset.do;
    if (!dialog.open) lastTrigger = button;
    switch (verb) {
      case 'tab':
        activeTab = id;
        renderCase();
        $('#tabs [data-id="' + id + '"]')?.focus({
          preventScroll: true
        });
        break;
      case 'suspect':
        showSuspect(id);
        break;
      case 'clue':
        showClue(id);
        break;
      case 'archive':
        openArchive(0);
        break;
      case 'next-page':
        openArchive(archivePage + 1);
        break;
      case 'prev-page':
        openArchive(archivePage - 1);
        break;
      case 'open-seed':
        openCase(id, true);
        break;
      case 'random': {
        let seed = String(2 + Math.floor(Math.random() * 1000));
        if (Number(seed) === Number(caseData.seed)) seed = String(2 + ((Number(seed) - 1) % 1000));
        openCase(seed, true);
        break;
      }
      case 'grid':
        gridSource = null;
        showGrid();
        break;
      case 'clue-grid':
        gridSource = activeDetail;
        showGrid();
        break;
      case 'back-clue':
        showClue(gridSource);
        gridSource = null;
        break;
      case 'replay':
        show('replay', 'Case ' + caseNumber(), hed('Start this case again?'),
          '<p class="overlay-copy">Start a fresh investigation of this seed. This clears this case’s notes, grid marks, and verdict on this device.</p><div class="dialog-actions">' +
          action('close', 'Keep my file', true) + action('confirm-replay', 'Replay case') + '</div>');
        break;
      case 'confirm-replay':
        state = {
          notes: '',
          read: [],
          interviewed: [],
          pinned: [],
          guessed: false,
          done: '',
          marks: {}
        };
        save();
        closeDialog(false);
        activeTab = 'suspects';
        accusePerson = '';
        accuseClues = [];
        renderHero();
        renderCase();
        renderNotebook();
        $('#case-title').focus();
        break;
      case 'grid-cell': {
        const {
          person,
          room
        } = button.dataset;
        DeductionGrid.cycle(state.marks, person, room);
        save();
        showGrid([person, room]);
        break;
      }
      case 'next-suspect':
      case 'next-clue': {
        const people = verb === 'next-suspect';
        const items = people ? caseData.suspects : caseData.clues;
        const next = items[(items.findIndex(item => item.id === activeDetail) + 1) % items.length].id;
        if (people) showSuspect(next);
        else showClue(next);
        break;
      }
      case 'pin-clue': {
        const pinned = state.pinned.includes(activeDetail);
        state.pinned = pinned ? state.pinned.filter(id => id !== activeDetail) : [...state.pinned,
          activeDetail
        ];
        save();
        renderCase();
        showClue(activeDetail);
        dialog.querySelector('[data-do="pin-clue"]')?.focus();
        say(pinned ? 'Evidence unpinned' : 'Evidence pinned');
        break;
      }
      case 'accuse':
        accuseClues = [...new Set([...accuseClues, ...state.pinned])];
        showAccusation();
        break;
      case 'help':
        showHelp();
        break;
      case 'reveal':
        showReveal();
        break;
      case 'confirm-reveal':
        state.done = 'revealed';
        save();
        renderHero();
        renderNotebook();
        showProof();
        break;
      case 'proof':
        showProof();
        break;
      case 'close':
        closeDialog();
        break;
    }
  });
  document.addEventListener('submit', event => {
    if (event.target.id === 'seed-form') {
      event.preventDefault();
      const value = $('#seed-input').value.trim();
      if (value) openCase(value, true);
      else $('#seed-input').focus();
    }
    if (event.target.id === 'accuse-form') {
      event.preventDefault();
      submitAccusation(event.target);
    }
  });
  document.addEventListener('input', event => {
    if (event.target.id === 'notes') {
      state.notes = event.target.value;
      $('#saved').textContent = save() ? 'Saved' : 'Session only';
    }
  });
  dialog.addEventListener('cancel', event => {
    event.preventDefault();
    closeDialog();
  });
  dialog.addEventListener('click', event => {
    if (event.target === dialog) {
      const b = dialog.getBoundingClientRect();
      if (event.clientX < b.left || event.clientX > b.right || event.clientY < b.top || event.clientY > b
        .bottom) closeDialog();
    }
  });
  window.addEventListener('popstate', () => openCase(new URL(location.href).searchParams.get('seed') || '1'));
  document.querySelectorAll('[data-icon]').forEach(el => el.innerHTML = icon(el.dataset.icon));
  openCase(new URL(location.href).searchParams.get('seed') || '1');
})();
