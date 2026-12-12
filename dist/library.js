(() => {
  'use strict';

  const $ = id => document.getElementById(id);
  const glyphs = {
    heart: '<path d="M20.8 5.8a5.5 5.5 0 0 0-7.7 0L12 7l-1.1-1.2a5.45 5.45 0 1 0-7.7 7.7L12 22l8.8-8.5a5.5 5.5 0 0 0 0-7.7Z"/>',
    dice: '<g transform="rotate(12 12 12)"><rect x="3" y="3" width="18" height="18" rx="4"/><path stroke-width="3" d="M8 8h.01m7.99 0h.01M12 12h.01M8 16h.01m7.99 0h.01"/></g>',
    search: '<circle cx="10" cy="10" r="7"/><path d="m15.4 15.4 5.8 5.8"/>',
    all: '<rect x="3" y="3" width="7" height="7" rx="2"/><rect x="14" y="3" width="7" height="7" rx="2"/><rect x="14" y="14" width="7" height="7" rx="2"/><rect x="3" y="14" width="7" height="7" rx="2"/>',
    puzzles: '<path d="M3 5h6a3 3 0 1 1 6 0h4v5a3 3 0 1 1 0 6v5h-6c2-5-6-5-4 0H3v-6c5 2 5-6 0-4Z"/>',
    strategy: '<path d="M5 21h15M6 18l-1-6 3-1 2-4-5 1 3-5q10-1 10 10l1 5ZM10 7h.1M6 15h12"/>',
    arcade: '<path d="M4 14h16l2 6H2zM12 14V8M6 10h1M17 10h1"/><circle cx="12" cy="5" r="3"/>',
    mystery: '<path d="M3 12h18M6 12l2-8 4 2 4-2 2 8M4 16h6l-1 4H6zM20 16h-6l1 4h3zM10 17h4"/>',
    music: '<path d="M9 17V5l12-2v12M9 9l12-2"/><ellipse cx="6" cy="18" rx="3" ry="2.6"/><ellipse cx="18" cy="16" rx="3" ry="2.6"/>',
    play: '<path d="M6.5 4.7q0-2.2 2-1L20 11q1.7 1 0 2L8.5 20.3q-2 1.2-2-1Z" fill="currentColor" stroke="none"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5m0-9v.2"/>',
    close: '<path d="m5 5 14 14m0-14L5 19"/>',
    device: '<rect x="2" y="4" width="20" height="13" rx="2"/><path d="M8 21h8m-4-4v4"/>'
  };
  const icon = id => '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" ' +
    'stroke-linejoin="round" stroke-linecap="round" stroke-width="2">' + glyphs[id.toLowerCase()] + '</svg>';
  document.querySelectorAll('[data-icon]').forEach(el => el.innerHTML = icon(el.dataset.icon));

  const categories = ['All', 'Puzzles', 'Strategy', 'Arcade', 'Mystery', 'Music'];
  const savedKey = 'pocket-arcade.favourites.v1';
  const favourites = new Set();
  let category = 'All', savedOnly = false, visible = [];
  try {
    const stored = JSON.parse(localStorage.getItem(savedKey));
    if (Array.isArray(stored)) collection.forEach(({id}) => {
      if (stored.includes(id)) favourites.add(id);
    });
  } catch { /* The shelf remains usable without storage. */ }

  function rememberView() {
    const state = new URLSearchParams();
    if (category !== 'All') state.set('category', category);
    if (savedOnly) state.set('favourites', '1');
    if ($('search').value) state.set('q', $('search').value);
    const hash = state.toString() ? '#' + state : '';
    try {
      history.replaceState(null, '', location.href.split('#')[0] + hash);
      sessionStorage.setItem('pocket-arcade.view', hash);
    } catch { /* Some file browsers block replaceState. */ }
  }

  function card(item) {
    const tile = document.createElement('article');
    tile.className = 'tile ' + item.category.toLowerCase();
    const favourite = favourites.has(item.id);
    tile.innerHTML = '<a href="games/' + item.id + '/index.html" aria-label="Open ' + item.title + '">' +
      '<div class="art"><img src="' + item.cover + '" alt=""' +
      (item.id === 'last-train-home' ? ' style="object-position:75% 50%"' : '') + '></div>' +
      (item.fresh ? '<span class="new-label">New</span>' : '') +
      '<div class="copy"><div class="type">' + icon(item.category) + item.kind + '</div>' +
      '<div class="name"><h2>' + item.title + '</h2><span class="play">' + icon('play') + '</span></div>' +
      '<p>' + item.description + '</p></div></a>' +
      '<button class="save" aria-pressed="' + favourite + '">' + icon('heart') + '</button>';
    const button = tile.querySelector('button');
    const label = () => {
      const action = favourites.has(item.id) ? 'Remove ' + item.title + ' from favourites' :
        'Add ' + item.title + ' to favourites';
      button.title = action;
      button.setAttribute('aria-label', action);
      button.setAttribute('aria-pressed', favourites.has(item.id));
    };
    label();
    button.addEventListener('click', () => {
      if (favourites.has(item.id)) favourites.delete(item.id);
      else favourites.add(item.id);
      try { localStorage.setItem(savedKey, JSON.stringify([...favourites])); } catch {}
      if (savedOnly) {
        const position = visible.indexOf(item);
        draw();
        const remaining = document.querySelectorAll('.tile .save');
        (remaining[position] || remaining[position - 1] || $('saved')).focus({ preventScroll: true });
      } else {
        label();
        updateCount();
      }
    });
    return tile;
  }

  function updateCount() {
    $('saved-count').textContent = favourites.size || '';
    $('total').textContent = visible.length + (visible.length === 1 ? ' title' : ' titles');
    $('random').disabled = visible.length === 0;
  }

  function draw() {
    const query = $('search').value.trim().toLowerCase().split(/\s+/);
    const matches = collection.filter(item => {
      if (savedOnly && !favourites.has(item.id)) return false;
      const text = [item.title, item.description, item.category, item.kind, item.tags].join(' ').toLowerCase();
      return query.every(term => term === 'new' ? item.fresh : text.includes(term));
    });
    visible = matches.filter(item => category === 'All' || item.category === category);
    $('saved').setAttribute('aria-pressed', savedOnly);
    $('heading').textContent = savedOnly ? 'Favourites' : 'Game library';
    for (const el of $('filters').children) {
      el.setAttribute('aria-pressed', category === el.dataset.name);
    }
    updateCount();
    const shelf = $('shelf');
    shelf.replaceChildren();
    // The three newest releases get full-size covers on the unfiltered shelf.
    if (visible.length === collection.length && !savedOnly && category === 'All') {
      for (const recent of [true, false]) {
        const row = document.createElement('div');
        row.className = 'row ' + (recent ? 'latest' : 'archive');
        row.append(...visible.filter(game => Boolean(game.recent) === recent).map(card));
        shelf.append(row);
      }
    } else {
      const row = document.createElement('div');
      row.className = visible.length === 4 ? 'row archive' : 'row results';
      row.append(...visible.map(card));
      shelf.append(row);
    }
    $('empty').hidden = visible.length > 0;
    const first = savedOnly && !favourites.size;
    $('no-title').textContent = first ? 'No favourites yet' : 'No matches';
    $('no-desc').textContent = first ? 'Tap the heart on a game to keep it here.' :
      'Try a different category or a shorter search.';
    rememberView();
  }

  function showAll(only = false) {
    savedOnly = only;
    category = 'All';
    $('search').value = '';
    draw();
  }

  categories.forEach(name => {
    const b = document.createElement('button');
    b.dataset.name = name;
    b.innerHTML = icon(name) + (name === 'All' ? 'All games' : name);
    b.addEventListener('click', () => { category = name; draw(); });
    $('filters').append(b);
  });
  $('saved').onclick = () => showAll(!savedOnly);
  $('clear').onclick = () => { showAll(); $('filters').firstElementChild.focus(); };
  $('random').onclick = () => {
    if (!visible.length) return;
    const choice = visible[Math.floor(Math.random() * visible.length)];
    location.href = 'games/' + choice.id + '/index.html';
  };
  $('search').addEventListener('input', draw);
  const dialog = document.querySelector('dialog');
  $('about').onclick = () => dialog.showModal();
  $('done').onclick = $('close').onclick = () => dialog.close();
  dialog.onclick = event => { if (event.target === dialog) dialog.close(); };
  document.addEventListener('keydown', e => {
    if (dialog.open || e.ctrlKey || e.metaKey || e.altKey || e.key !== '/' || e.target === $('search')) return;
    e.preventDefault();
    $('search').focus();
    $('search').select();
  });

  function loadView() {
    const hash = new URLSearchParams(location.hash.slice(1));
    category = categories.includes(hash.get('category')) ? hash.get('category') : 'All';
    savedOnly = hash.has('favourites');
    $('search').value = hash.get('q') || '';
    draw();
  }
  window.addEventListener('hashchange', loadView);
  loadView();
})();
