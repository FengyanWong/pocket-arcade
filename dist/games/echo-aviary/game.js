(() => {
  'use strict';
  const C = window.Chorus;
  const $ = id => document.getElementById(id);
  const keys = [...document.querySelectorAll('.singer')];
  const dialog = document.querySelector('dialog');
  $('collection').hidden = !location.pathname.includes('/games/echo-aviary/');
  const memory = new Map();
  function load(key) {
    if (memory.has(key)) return memory.get(key);
    try { return JSON.parse(localStorage.getItem('echo-aviary-v1-' + key)); }
    catch { return null; }
  }
  function save(key, value) {
    memory.set(key, value);
    try { localStorage.setItem('echo-aviary-v1-' + key, JSON.stringify(value)); } catch {}
  }
  const today = () => new Date().toISOString().slice(0,10);
  const randomSeed = () => String(1 + Math.floor(Math.random() * 99999)).padStart(5,'0');
  const modes = ['song','daily','free'];
  let audio, sound = load('sound') !== false, slow = load('slow') === true;
  let mode, state, sequence = 0, sounding = -1;
  const fades = [];
  const bestKey = () => mode === 'daily' ? 'daily-' + state.seed : 'high';

  function choose(next, reset = false) {
    silence();
    mode = next;
    const seed = next === 'daily' ? today() : reset ? randomSeed() : load('song') || '03014';
    if (mode === 'song') save('song', seed);
    state = C.create(seed);
    if (mode === 'free') state.phase = 'free';
    else {
      const best = load(bestKey());
      if (Number.isInteger(best) && best >= 0 && best <= C.rounds) state.best = best;
      const resume = load('progress-' + mode);
      if (!reset && resume?.seed === seed && Number.isInteger(resume.round) &&
          resume.round >= 1 && resume.round <= C.rounds) {
        state.round = resume.round;
        state.misses = Number(resume.misses) || 0;
        state.replays = Number(resume.replays) || 0;
        if (resume.done) state.phase = 'won';
      }
    }
    draw();
  }
  function checkpoint() {
    save(bestKey(), state.best);
    save('progress-' + mode, {
      seed: state.seed, round: state.round + (state.phase === 'passed' ? 1 : 0),
      misses: state.misses, replays: state.replays, done: state.phase === 'won'
    });
  }

  function enableAudio() {
    if (sound && window.AudioContext) {
      try {
        audio ??= new AudioContext();
        if (audio.state === 'suspended') audio.resume();
      } catch { sound = false; }
    }
  }

  // Two soft partials and a small pitch flourish give each bird its own call.
  function call(id) {
    if (sound && audio) {
      const {hz, pitch} = C.birds[id];
      const t = audio.currentTime;
      for (let harmonic = 1; harmonic <= 2; harmonic++) {
        const osc = audio.createOscillator();
        const gain = audio.createGain();
        pitch.forEach((n, i) => osc.frequency.linearRampToValueAtTime(
          hz * harmonic * 2 ** (n / 55), t + [0,.052,.13,.24][i]));
        gain.gain.setValueAtTime(.0001,t);
        gain.gain.exponentialRampToValueAtTime(harmonic === 1 ? .11 : .019,t+.019);
        gain.gain.exponentialRampToValueAtTime(.0001,t+.37);
        osc.connect(gain).connect(audio.destination);
        osc.start(t);
        osc.stop(t+.4);
      }
    }
    keys.forEach((el,i) => el.classList.toggle('active',id === i));
    clearTimeout(fades[id]);
    fades[id] = setTimeout(() => keys[id].classList.remove('active'), slow ? 540 : 385);
  }
  function silence() {
    sequence++;
    sounding = -1;
    keys.forEach(el => el.classList.remove('active'));
  }
  function sing() {
    enableAudio();
    const notes = C.start(state);
    if (!notes) return;
    checkpoint();
    const token = ++sequence;
    draw();
    const pulse = i => {
      if (sequence !== token) return;
      if (i === notes.length) {
        sounding = -1;
        state.phase = 'answer';
        draw();
        return;
      }
      sounding = i;
      call(notes[i]);
      progress();
      $('title').textContent = 'Listen · ' + (notes[i]+1) + ' ' + C.birds[notes[i]].name;
      setTimeout(() => pulse(i+1), slow ? 980 : 650);
    };
    setTimeout(() => pulse(0), 370);
  }
  function press(i) {
    if (dialog.open || (state.phase !== 'answer' && state.phase !== 'free' && state.phase !== 'ready')) return;
    enableAudio();
    call(i);
    if (state.phase === 'answer') {
      C.play(state, i);
      checkpoint();
      draw();
    } else if (state.phase === 'free') {
      state.heard = state.heard.slice(-9).concat(i);
      $('title').textContent = C.birds[i].name + ' · ' + C.birds[i].note;
      progress();
    }
  }

  function progress() {
    const {phase, heard, round} = state;
    const length = phase === 'free' ? 10 : round+2;
    const cells = [];
    for (let i=0; i<length; i++) {
      const cell = document.createElement('span');
      if (phase === 'listen' && i === sounding) {
        cell.textContent = state.notes[i]+1;
        cell.className = 'hit';
      } else if (phase !== 'listen' && (i < heard.length || phase === 'won')) {
        cell.textContent = (heard[i] ?? state.notes[i])+1;
        cell.className = phase === 'missed' && i === state.progress ? 'bad' : 'hit';
      } else cell.textContent = '·';
      cells.push(cell);
    }
    $('notes').replaceChildren(...cells);
  }
  function switches() {
    $('slow').setAttribute('aria-pressed', slow);
    $('sound').setAttribute('aria-pressed', sound);
    $('sound').title = sound ? 'Mute' : 'Enable sound';
    $('sound').innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2"><path d="M3 9h4l5-4v14l-5-4H3Z ' +
      (sound ? 'M16 8q4 4 0 8m3-11q6 7 0 14' : 'M16 10l5 5m0-5-5 5') + '"/></svg>';
  }
  function draw() {
    const {phase, round, progress: count, misses, replays} = state;
    const daily = mode === 'daily';
    const prompts = {
      ready: [round>1 ? 'Welcome back' : daily ? 'Daily chorus' : 'Dawn chorus',
        'Watch and listen, then repeat the birds’ song in order.', round>1 ? 'Resume chorus' : 'Start chorus'],
      listen: ['Listen closely', 'Remember the order of the ' + (round+2) + ' calls.', 'Listening…'],
      answer: ['Your turn', 'Repeat the song from the first call. Any tempo works.', 'Replay song'],
      missed: ['Try that again', 'Call ' + (count+1) + ' was the ' + C.birds[state.notes[count]]?.name.toLowerCase() + '. Listen once more.', 'Try again'],
      passed: ['In harmony!', 'The next round adds one more call to the song.', 'Next round'],
      won: ['A perfect chorus!', 'All eight rounds complete. Retries ' + misses + ' · Replays ' + replays + '.', 'Play again'],
      free: ['Free play', 'Make your own tune with the five birds.', 'Clear notes']
    };
    const [title, hint, label] = prompts[phase];
    $('title').textContent = title;
    $('instruction').textContent = hint;
    $('action').textContent = label;
    $('action').disabled = phase === 'listen';
    $('slow').disabled = phase === 'listen';
    $('slow').hidden = mode === 'free';
    $('fresh').hidden = mode !== 'song';
    $('foot').textContent = (daily ? state.seed + ' · ' : '') + 'Tap a bird or press a key from 1 to 5.';
    $('round').innerHTML = 'Round <b>' + round + ' / ' + C.rounds + '</b>';
    $('best').innerHTML = 'Best <b>' + state.best + ' / ' + C.rounds + '</b>';
    $('round').parentElement.hidden = mode === 'free';
    modes.forEach(name => $(name).setAttribute('aria-pressed',name === mode));
    switches();
    progress();
  }

  function pause() {
    if (state.phase !== 'listen') return;
    silence();
    state.phase = 'ready';
    draw();
  }
  function show(title, message, confirm) {
    pause();
    $('dialog-title').textContent = title;
    $('explain').textContent = message;
    $('confirm').textContent = confirm ? 'New song' : 'Got it';
    $('cancel').hidden = !confirm;
    $('confirm').onclick = () => { dialog.close(); if (confirm) choose('song', true); };
    dialog.showModal();
  }
  $('cancel').onclick = () => dialog.close();
  $('help').onclick = () => show('How to play',
    'Start a chorus and follow the glowing birds. When it’s your turn, tap the same birds in order or press keys 1–5. You can preview a bird before starting.\n\nEach round adds one note. If you miss, try that round again. You can replay the song or choose Slow tempo at any time between performances.\n\nDaily changes at midnight UTC. Free play lets you improvise.');
  $('fresh').onclick = () => {
    if (state.phase === 'won' || (state.phase === 'ready' && state.round === 1)) choose('song', true);
    else show('Start a new song?', 'This replaces the current chorus. Your best round and daily challenge will be kept.', true);
  };
  $('action').onclick = () => {
    if (state.phase === 'won') choose(mode, true);
    else if (state.phase === 'free') { state.heard = []; draw(); }
    else sing();
  };
  $('sound').onclick = () => {
    sound = !sound;
    save('sound', sound);
    switches();
    if (sound) enableAudio();
  };
  $('slow').onclick = () => { slow = !slow; save('slow', slow); switches(); };
  modes.forEach(name => $(name).onclick = () => {
    if (mode !== name || (name === 'daily' && state.seed !== today())) choose(name);
  });
  keys.forEach((el,i) => el.onclick = () => press(i));
  document.addEventListener('keydown', event => {
    if (event.repeat || event.altKey || event.ctrlKey || event.metaKey || dialog.open) return;
    if (/^[1-5]$/.test(event.key)) press(Number(event.key)-1);
  });
  document.addEventListener('visibilitychange', () => { if (document.hidden) pause(); });
  choose('song');
})();
