(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const music = window.Garden;
  const storageKey = 'loop-garden.song.v1';
  const paths = {
    play: 'M6 3L21 12L6 21Z',
    pause: 'M5 4H10V20H5ZM14 4H19V20H14Z',
    help: 'M22 12A10 10 0 1 0 2 12A10 10 0 1 0 22 12M9 9A3 3 0 1 1 13 11.8Q12 12.3 12 14M12 17V17.1',
    down: 'M6 9L12 15L18 9',
    download: 'M12 2V16M6 10L12 16L18 10M4 16V21H20V16',
    sprout: 'M12 21V13Q12 6 21 4Q21 13 12 13Q11 7 3 7Q3 15 12 15M6 21Q12 19 18 21',
    rewind: 'M5 4V20M19 5L8 12L19 19Z',
    bud: 'M12 21V12M12 19Q19 18 20 13Q14 13 12 19M12 18Q8 13 4 13Q6 18 12 18M12 12Q5 12 6 4Q9 4 10 6L12 2L14 6Q15 4 18 4Q19 12 12 12',
    undo: 'M8 4L2 10L8 16M2 10H14Q21 10 21 18',
    clear: 'M3 6H21M6 6L7 21H17L18 6M9 6V3H15V6M10 10V17M14 10V17',
    close: 'M5 5L19 19M19 5L5 19'
  };
  const icon = name => '<svg aria-hidden="true" class="glyph" viewBox="0 0 24 24" fill="' +
    (['play','pause'].includes(name) ? 'currentColor' : 'none') +
    '" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.9"><path d="' + paths[name] + '"/></svg>';
  document.querySelectorAll('[data-icon]').forEach(el => el.innerHTML = icon(el.dataset.icon));
  $('collection').hidden = !location.pathname.includes('/games/loop-garden/');

  let song = music.garden(1);
  try {
    const local = JSON.parse(localStorage.getItem(storageKey));
    if (music.valid(local)) song = local;
  } catch { /* Playback and export also work without storage. */ }
  const history = [];
  let alertTimer;
  function announce(message) {
    clearTimeout(alertTimer);
    $('status').textContent = message;
    alertTimer = setTimeout(() => $('status').textContent = '', 3400);
  }
  function save() {
    try { localStorage.setItem(storageKey, JSON.stringify(song)); }
    catch { announce('Browser storage is unavailable. Export WAV to keep the music.'); }
  }

  // A complete rendered loop keeps the rhythm steady during browser throttling.
  // Replace it at the same musical phase with a short crossfade after an edit.
  let context, track, startTime = 0, phase = 0, timer, active = -1;
  function audio() {
    try {
      if (!context) context = new AudioContext();
      if (context.state === 'suspended') context.resume();
      return context;
    } catch { announce('Sound is unavailable. You can still export a WAV file.'); }
  }
  function buffer(samples) {
    const content = context.createBuffer(1, samples.length, music.rate);
    content.copyToChannel(samples, 0);
    return content;
  }
  function audition(row) {
    if (!audio()) return;
    const tone = context.createBufferSource();
    tone.buffer = buffer(music.voice(row));
    tone.connect(context.destination);
    tone.start();
  }
  function progress(time) {
    return track ? ((time - startTime) / track.tone.buffer.duration + 1) % 1 : phase;
  }
  function fade(time) {
    if (!track) return;
    track.gain.gain.cancelScheduledValues(time);
    track.gain.gain.setTargetAtTime(0, time, .004);
    track.tone.stop(time + .03);
    track = null;
  }
  function play(restart = false) {
    if (!audio()) return;
    const tone = context.createBufferSource();
    const gain = context.createGain();
    tone.buffer = buffer(music.render(song));
    tone.loop = true;
    tone.connect(gain).connect(context.destination);
    const time = context.currentTime;
    phase = restart ? 0 : progress(time);
    fade(time);
    gain.gain.setValueAtTime(0, time);
    gain.gain.setTargetAtTime(1, time, .004);
    startTime = time - phase * tone.buffer.duration;
    tone.start(time, phase * tone.buffer.duration);
    track = {tone, gain};
    $('play').innerHTML = icon('pause') + 'Pause';
    cancelAnimationFrame(timer);
    frame();
  }
  function pause() {
    phase = progress(context.currentTime);
    fade(context.currentTime);
    cancelAnimationFrame(timer);
    $('play').innerHTML = icon('play') + 'Play';
    highlight(-1);
  }
  $('play').onclick = () => track ? pause() : play();
  $('rewind').onclick = () => {
    phase = 0;
    if (track) play(true);
    else { showPage(0); announce('Back to the first beat.'); }
  };
  function frame() {
    if (!track) return;
    const step = Math.floor(progress(context.currentTime) * music.steps);
    if (step !== active) highlight(step);
    timer = requestAnimationFrame(frame);
  }

  const grid = $('grid');
  const pages = [...document.querySelectorAll('[data-bar]')];
  const columns = Array.from({length:music.steps}, () => []);
  const keys = [];
  let page = 0;
  let focused = 0;
  const narrow = matchMedia('(max-width:720px)');
  function highlight(step) {
    if (active >= 0) columns[active].forEach(key => key.classList.remove('current'));
    active = step;
    if (step >= 0) columns[step].forEach(key => key.classList.add('current'));
    pages.forEach((button, i) => button.classList.toggle('playing', Math.floor(active / 8) === i));
  }
  function showPage(next) {
    page = next;
    pages.forEach((btn, i) => btn.setAttribute('aria-pressed', String(i === next)));
    columns.forEach((items, step) => items.forEach(item => {
      item.classList.toggle('offpage', Math.floor(step / 8) !== page);
    }));
    if (narrow.matches && Math.floor((focused % music.steps) / 8) !== page) {
      const row = Math.floor(focused / music.steps);
      select(row * music.steps + page * 8);
    }
  }
  function select(index) {
    keys[focused].tabIndex = -1;
    focused = index;
    keys[index].tabIndex = 0;
  }
  pages.forEach((btn, i) => btn.onclick = () => showPage(i));
  narrow.addEventListener('change', () => showPage(Math.floor((focused % music.steps) / 8)));
  grid.append(document.createElement('span'));
  columns.forEach((items, i) => {
    const label = document.createElement('span');
    label.className = 'step' + (i % 4 === 0 ? ' beat' : '');
    label.textContent = i + 1;
    grid.append(label);
    items.push(label);
  });
  music.voices.forEach((voice, row) => {
    const note = document.createElement('button');
    note.className = 'voice';
    note.textContent = voice;
    note.title = 'Preview ' + voice;
    note.setAttribute('aria-label', note.title);
    note.onclick = () => audition(row);
    grid.append(note);
    columns.forEach((items, step) => {
      const index = row * music.steps + step;
      const key = document.createElement('button');
      key.setAttribute('aria-label', voice + ', step ' + (step + 1));
      key.className = 'cell' + (row >= 6 ? ' drum' : '') + (row === 6 ? ' drumborder' : '') +
        (step % 4 === 0 ? ' beat' : '');
      key.tabIndex = index ? -1 : 0;
      key.onfocus = () => select(index);
      key.onclick = () => {
        select(index);
        change(music.toggle(song, row, step));
        if (song.rows[row] & (1 << step)) {
          key.classList.add('new');
          if (!track) audition(row);
        }
      };
      key.onanimationend = () => key.classList.remove('new');
      key.onkeydown = e => {
        const delta = {ArrowUp:[-1,0],ArrowDown:[1,0],ArrowLeft:[0,-1],ArrowRight:[0,1]}[e.key];
        if (!delta) return;
        e.preventDefault();
        const nextRow = Math.max(0, Math.min(7, row + delta[0]));
        const nextCol = Math.max(0, Math.min(15, step + delta[1]));
        if (narrow.matches && page !== Math.floor(nextCol / 8)) showPage(Math.floor(nextCol / 8));
        keys[nextRow * music.steps + nextCol].focus();
      };
      grid.append(key);
      items.push(key);
      keys.push(key);
    });
  });
  function paint() {
    $('seed').textContent = 'Seed ' + String(song.seed).padStart(4, '0');
    $('name').textContent = music.title(song.seed);
    $('speed').value = $('tempo').value = song.bpm;
    $('undo').disabled = !history.length;
    $('clear').disabled = !song.rows.some(Boolean);
    $('export').disabled = $('clear').disabled;
    keys.forEach((key, index) => {
      const row = Math.floor(index / music.steps);
      const step = index % music.steps;
      const planted = !!(song.rows[row] & (1 << step));
      if (key.getAttribute('aria-pressed') === String(planted)) return;
      key.setAttribute('aria-pressed', String(planted));
      key.innerHTML = planted ? Flowers.sprite(row) : '';
    });
  }
  function change(next, remember = true, restart = false) {
    if (remember) {
      history.push(song);
      if (history.length > 100) history.shift();
    }
    song = next;
    if (restart) { phase = 0; showPage(0); }
    paint();
    save();
    if (track) play(restart);
  }
  $('clear').onclick = () => {
    if (track) pause();
    change({...song, rows:Array(8).fill(0)}, true, true);
    announce('Cleared. Undo restores your notes.');
  };
  $('undo').onclick = () => {
    if (history.length) change(history.pop(), false);
  };
  $('tempo').oninput = () => $('speed').value = $('tempo').value;
  $('tempo').onchange = () => {
    const bpm = Number($('tempo').value);
    if (bpm !== song.bpm) change({...song, bpm});
  };
  function replace(seed) {
    if ($('dialog').open) $('dialog').close();
    change(music.garden(seed), true, true);
    announce('Grew ' + music.title(seed) + '.');
  }
  $('grow').onclick = () => {
    const next = Math.floor(Math.random() * 9995) + 5;
    replace(next === song.seed ? (next === 9999 ? 5 : next + 1) : next);
  };
  $('seed-form').onsubmit = e => {
    e.preventDefault();
    replace(Number($('number').value));
  };
  music.presets.forEach(([name, bpm], i) => {
    const button = document.createElement('button');
    button.className = 'example';
    button.innerHTML = Flowers.sprite([2, 5, 1, 3][i]) + '<strong>' + name + '</strong><small>' + bpm + ' BPM</small>';
    button.onclick = () => replace(i + 1);
    $('examples').append(button);
  });
  function dialog(guide) {
    $('heading').textContent = guide ? 'How to play' : 'Choose a garden';
    $('library').hidden = guide;
    $('guide').hidden = !guide;
    $('number').value = song.seed;
    $('dialog').showModal();
  }
  $('choose').onclick = () => dialog(false);
  $('help').onclick = () => dialog(true);
  $('close').onclick = () => $('dialog').close();
  $('export').onclick = () => {
    const wav = new Blob([music.wav(song)], {type:'audio/wav'});
    const url = URL.createObjectURL(wav);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'Loop Garden - ' + music.title(song.seed) + ' - ' + song.bpm + ' bpm.wav';
    document.body.append(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 30000);
    announce('WAV ready · 2 bars at ' + song.bpm + ' BPM');
  };
  document.addEventListener('keydown', e => {
    if (e.ctrlKey || e.metaKey || e.altKey || e.repeat || $('dialog').open) return;
    if (e.key.toLowerCase() === 'p') $('play').click();
    if (e.key.toLowerCase() === 'z') $('undo').click();
  });
  window.addEventListener('pagehide', () => { if (track) pause(); });
  showPage(0);
  paint();
})();
