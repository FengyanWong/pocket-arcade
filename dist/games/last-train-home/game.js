(() => {
  'use strict';

  const E = window.RailEngine;
  const records = window.RailRecords;
  const $ = selector => document.querySelector(selector);
  const sheet = $('#sheet');
  const colors = {
    local: '#79d9b8',
    branch: '#ffc96c',
    coast: '#adadff',
    ferry: '#7abbd5'
  };
  const paths = {
    logo: '<rect x="5" y="2.5" width="14" height="16" rx="3"/><path d="M5 10h14M12 3v7M7.5 15h1.5m6 0h1.5m-9 4-3 4m12-4 3 4m-13-2h12"/>',
    mute: '<path d="M3 9h4l5-4v14l-5-4H3zM16 9l5 6m0-6-5 6"/>',
    sound: '<path d="M3 9h4l5-4v14l-5-4H3zM15 8a6 6 0 0 1 0 8m3-11a10 10 0 0 1 0 14"/>',
    help: '<circle cx="12" cy="12" r="9"/><path d="M9 9a3 3 0 0 1 6 .4c0 2-3 2.4-3 4.4M12 17h.01"/>',
    moon: '<path d="M19 14a8 8 0 0 1-9-10 8.7 8.7 0 1 0 9 10z"/><path d="M17 3v4m-2-2h4"/>',
    rewind: '<path d="m12 6-8 6 8 6zM21 6l-8 6 8 6z"/>',
    play: '<path d="m7 4 13 8-13 8z" fill="currentColor" stroke-width="0"/>',
    pause: '<path d="M7 5h3v14H7zM14 5h3v14h-3z" fill="currentColor" stroke-width="0"/>',
    home: '<path d="m2 11 10-8 10 8M5 10v11h14V10M9 21v-7h6v7"/>',
    network: '<circle cx="5" cy="16" r="2.4"/><circle cx="13" cy="7" r="2.4"/><circle cx="20" cy="14" r="2.4"/><path d="m6.5 14 5-5m4 .1 3 3"/>',
    radio: '<circle cx="12" cy="12" r="2"/><path d="M7.5 7.5a6.3 6.3 0 0 0 0 9m9-9a6.3 6.3 0 0 1 0 9M4.4 4.5a10.6 10.6 0 0 0 0 15m15.2-15a10.6 10.6 0 0 1 0 15"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 6v6l4 2"/>',
    people: '<circle cx="9" cy="8" r="3"/><path d="M3 20v-2a6 6 0 0 1 12 0v2M16 5a3 3 0 0 1 0 6m1 3a5 5 0 0 1 4 5"/>',
    board: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 9h18M7 13h3m3 0h4M7 16h3m3 0h4"/>',
    log: '<path d="M5 3h14v18H5zM8 8h8m-8 4h8m-8 4h5"/>',
    close: '<path d="m6 6 12 12M18 6 6 18"/>',
    check: '<path d="m4 12 5 5L20 6"/>'
  };

  function icon(name) {
    return '<svg class="ico" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">' +
      (paths[name] || '') + '</svg>';
  }
  const safe = value => String(value ?? '').replace(/[&<>"']/g, c => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
  } [c]));
  const button = (action, label, primary = false, id = '') => '<button type="button" class="btn' + (primary ?
      ' primary' : '') + '" data-action="' + action + '" data-id="' + safe(id) + '">' + safe(label) +
    '</button>';
  const chip = id => '<span class="svc-chip" style="--service:' + colors[id] + '">' + E.services[id].code +
    '</span>';
  const storageKey = 'nightline.westhaven.dispatch.v1';
  let saved = {};
  try {
    saved = JSON.parse(localStorage.getItem(storageKey)) || {};
  } catch {}
  const holds = {};
  for (const decision of E.decisions) {
    holds[decision.id] = decision.options.includes(saved.holds?.[decision.id]) ? saved.holds[decision.id] : 0;
  }
  let run = E.simulate(holds);
  let minute = Number.isFinite(saved.minute) ? Math.max(0, Math.min(60, Math.floor(saved.minute))) : 42;
  let speed = [1, 2, 4].includes(saved.speed) ? saved.speed : 1;
  let sound = saved.sound === true;
  let currentStation = 'central',
    currentService = null,
    recordTab = 'timetable';
  let playing = false,
    timer = null,
    lastTick = 0,
    lastDrawn = -1,
    draft = 0,
    decisionId = null;
  let snap = E.snapshot(run, minute),
    analysis = null,
    audio = null;
  let previousPlan = saved.previousPlan && typeof saved.previousPlan === 'object' ? saved.previousPlan : null;
  let lastFocus = null,
    history = [];
  const map = RailMap.mount($('#rail-map'), {
    onStation: id => inspect('station', id),
    onService: id => inspect('service', id)
  });

  function persist() {
    try {
      localStorage.setItem(storageKey, JSON.stringify({
        minute: Math.floor(minute),
        holds,
        previousPlan,
        sound,
        speed
      }));
    } catch {}
  }

  function announce(message) {
    $('#announce').textContent = message;
  }

  function ping(finish = false) {
    if (!sound) return;
    try {
      const AudioEngine = window.AudioContext || window.webkitAudioContext;
      if (!AudioEngine) return;
      audio ??= new AudioEngine();
      if (audio.state === 'suspended') audio.resume().catch(() => {});
      const start = audio.currentTime;
      (finish ? [523.25, 659.25, 783.99] : [659.25, 523.25]).forEach((hz, i) => {
        const osc = audio.createOscillator(),
          envelope = audio.createGain(),
          t = start + i * .14;
        osc.type = 'sine';
        osc.frequency.value = hz;
        envelope.gain.setValueAtTime(.0001, t);
        envelope.gain.exponentialRampToValueAtTime(.052, t + .015);
        envelope.gain.exponentialRampToValueAtTime(.0001, t + .23);
        osc.connect(envelope);
        envelope.connect(audio.destination);
        osc.start(t);
        osc.stop(t + .24);
      });
    } catch {}
  }

  function renderSound() {
    const el = $('#sound');
    el.innerHTML = icon(sound ? 'sound' : 'mute') + '<span>Sound ' + (sound ? 'on' : 'off') + '</span>';
    el.setAttribute('aria-pressed', String(sound));
  }

  function renderTransport() {
    const m = Math.floor(minute);
    $('#clock').textContent = E.clock(m);
    $('#home-count').textContent = snap.home;
    $('#rider-count').textContent = run.total;
    const range = $('#time-range');
    range.value = String(m);
    range.style.setProperty('--fill', (minute / 60 * 100) + '%');
    range.setAttribute('aria-valuetext', E.clock(m));
    const decision = currentDecision();
    const stateButton = $('#play-state');
    stateButton.textContent = minute >= 60 ? 'Shift complete' : playing ? 'Running' : decision ? 'Decision due' : 'Paused';
    stateButton.title = 'Jump to the dispatch desk';
    stateButton.classList.toggle('decision-due', Boolean(decision));
    $('#play-state').classList.toggle('running', playing);
    $('#speed').textContent = speed + '×';
    $('#speed').setAttribute('aria-label', 'Playback speed, ' + speed + ' times. Change speed.');
    const play = $('#play');
    play.innerHTML = icon(playing ? 'pause' : 'play');
    play.title = playing ? 'Pause shift' : minute >= 60 ? 'Open shift report' : decision
      ? 'Dispatch the selected hold and play' : 'Play shift';
    play.setAttribute('aria-label', play.title);
  }

  function renderTabs() {
    const specs = [
      ['timetable', 'board', 'Service board'],
      ['passengers', 'people', 'Passengers'],
      ['log', 'log', 'Dispatch log']
    ];
    $('#record-tabs').innerHTML = specs.map(([id, symbol, label]) =>
      '<button class="record-tab" data-action="record-tab" data-id="' + id + '" aria-pressed="' + (id ===
        recordTab) + '">' + icon(symbol) + label + '</button>').join('');
  }

  function renderRecords() {
    // An active search is allowed to finish while the timetable advances.
    if (playing && $('#record-panel').contains(document.activeElement) && document.activeElement.matches(
        'input,select')) return;
    $('#record-panel').innerHTML = records.panel(recordTab, run, snap, minute);
  }

  function staticParts() {
    document.querySelectorAll('[data-icon]').forEach(el => el.innerHTML = icon(el.dataset.icon));
    $('#timeline-marks').innerHTML = E.decisions.map(d => '<i style="left:' + d.minute / 60 * 100 + '%"></i>')
      .join('');
    $('#legend').innerHTML = ['local', 'branch', 'coast', 'ferry'].map(id =>
      '<button data-action="service" data-id="' + id + '" title="Inspect ' + E.services[id].name +
      '"><i aria-hidden="true" class="line-sample ' + id + '" style="--service:' + colors[id] + '"></i>' + E
      .services[id].name + '</button>').join('');
    renderTabs();
    renderSound();
  }

  function currentDecision() {
    return !playing ? E.decisions.find(d => Math.abs(minute - d.minute) < .005) : null;
  }
  const holdLabel = amount => amount === 0 ? 'on time' : '+' + amount + ' min';

  function futureArrival(d) {
    const service = run.timetable[d.id],
      end = service[service.length - 1];
    return E.stationName(end.station) + ' arrival ' + E.clock(end.arrive - holds[d.id] + draft);
  }

  function renderDesk() {
    const desk = $('#decision'),
      d = currentDecision();
    if (d) {
      if (d.id !== decisionId) {
        decisionId = d.id;
        draft = holds[d.id];
      }
      const desc = E.getDecision(run, d.id);
      const requests = desc.requests.map(r => '<div class="request-row"><span class="request-count">' + r
          .count + '</span><p><strong>' + safe(r.label) + '</strong><br>' + safe(r.detail) + '</p></div>')
        .join('');
      desk.innerHTML = '<div class="desk-kicker">' + icon('radio') + 'Dispatch decision</div><h2>' + safe(d
          .title) + '</h2><p class="request-meta">' + chip(d.id) + ' ' + safe(E.services[d.id].name) +
        ' <span class="sep">/</span> ' + safe(E.stationName(d.station)) + ' · ' + E.clock(d.minute) +
        '</p><div class="request-list">' + requests +
        '</div><fieldset class="hold-field"><legend>Departure hold</legend><div class="hold-options">' + d
        .options.map(n => '<button class="hold-option" data-action="hold" data-id="' + n +
          '" aria-pressed="' + (n === draft) + '">' + (n ? '+' + n + ' min' : 'On time') + '</button>').join(
          '') + '</div></fieldset><p class="arrival-preview">' + safe(futureArrival(d)) +
        '</p><button class="btn primary dispatch-commit" data-action="dispatch">' + icon('logo') +
        'Dispatch at ' + E.clock(d.minute + draft) + '</button>';
      return;
    }
    decisionId = null;
    if (minute >= 60) {
      const score = analyze(),
        best = score.bestSingle;
      desk.innerHTML = '<div class="desk-kicker">' + icon('check') +
        'Shift complete</div><h2>The last train is in.</h2><div class="status-summary"><div><b>' + run.home +
        ' / ' + run.total + '</b><small>Passengers home</small></div><div><b>' + score.optimal.home +
        '</b><small>Best possible</small></div></div><p class="desk-paragraph">' + (best ?
          'One timetable change could bring ' + best.gain + ' more ' + (best.gain === 1 ? 'person' :
          'people') + ' home.' : run.home === score.optimal.home ?
          'Your timetable matches the best possible score.' :
          'Bringing more riders home takes a change to multiple departures.') +
        '</p><div class="desk-actions">' + button('report', 'Review your shift', true) + button('rewind',
          'Rewind') + '</div>';
      return;
    }
    const next = E.decisions.find(x => x.minute > minute);
    const recent = snap.events[snap.events.length - 1];
    const heading = next ? 'Next dispatch decision' : 'Last services running';
    const body = next ? 'Decide how long to hold ' + E.services[next.id].name + ' at ' + E.stationName(next
        .station) + '.' :
      'The remaining trains and ferry are on their way. Select a service on the map to follow its riders.';
    desk.innerHTML = '<div class="desk-kicker">' + icon('radio') + 'Dispatch desk</div><h2>' + heading +
      '</h2>' + (next ? '<p class="request-meta">' + chip(next.id) + ' ' + E.clock(next.minute) + ' · ' + E
        .stationName(next.station) + '</p>' : '') + '<p class="desk-paragraph">' + safe(body) + '</p>' + (
        recent ? '<div class="last-call"><span class="micro">Latest movement</span><p><time>' + E.clock(recent
          .minute) + '</time> ' + safe(recent.text) + '</p></div>' : '') + '<div class="desk-actions">' + (
        next ? button('to-decision', 'Go to ' + E.clock(next.minute), true, next.id) : button('finish',
          'Finish shift', true)) + button('rewind', 'Rewind') + '</div>';
  }

  function render(force = false) {
    snap = E.snapshot(run, minute);
    map.update({
      positions: snap.positions,
      selectedStation: currentStation,
      selectedService: currentService
    });
    if (!force && lastDrawn === Math.floor(minute)) return;
    lastDrawn = Math.floor(minute);
    renderTransport();
    renderDesk();
    renderRecords();
    persist();
  }

  function stop() {
    playing = false;
    if (timer !== null) {
      cancelAnimationFrame(timer);
      timer = null;
    }
  }

  function park(at) {
    stop();
    minute = Math.max(0, Math.min(60, at));
    decisionId = null;
    announce('');
    const d = currentDecision();
    if (d) {
      currentStation = d.station;
      currentService = null;
    }
    render(true);
  }

  function rewind() {
    const previous = [...E.decisions].reverse().find(d => d.minute < minute - .005);
    park(previous?.minute || 0);
    announce('Rewound to ' + E.clock(Math.floor(minute)));
  }

  function tick(now) {
    if (!playing) return;
    const nextTime = Math.min(60, minute + Math.min(300, now - lastTick) / 1000 * speed);
    if (now - lastTick < 60) {
      timer = requestAnimationFrame(tick);
      return;
    }
    lastTick = now;
    const next = E.decisions.find(d => d.minute > minute + .000001 && d.minute <= nextTime);
    if (next) {
      park(next.minute);
      ping();
      announce('Dispatch decision at ' + E.stationName(next.station));
      return;
    }
    if (nextTime >= 60) {
      endShift();
      return;
    }
    minute = nextTime;
    render();
    timer = requestAnimationFrame(tick);
  }

  function play() {
    if (playing) {
      stop();
      render(true);
      return;
    }
    if (minute >= 60) {
      showReport();
      return;
    }
    const d = currentDecision();
    if (d) {
      // The transport control also dispatches the currently selected hold.
      dispatch(d);
      return;
    }
    start();
  }

  function start() {
    playing = true;
    lastTick = performance.now();
    render(true);
    timer = requestAnimationFrame(tick);
  }

  function dispatch(d) {
    if (holds[d.id] !== draft) previousPlan = {...holds};
    holds[d.id] = draft;
    run = E.simulate(holds);
    analysis = null;
    currentStation = d.station;
    currentService = d.id;
    ping();
    announce(E.services[d.id].name + ' cleared for ' + E.clock(d.minute + draft));
    start();
  }

  function endShift() {
    park(60);
    ping(true);
    announce('Shift complete. ' + run.home + ' of ' + run.total + ' passengers home.');
    showReport();
  }

  function inspect(kind, id) {
    if (playing) {
      stop();
      render(true);
    }
    if (kind === 'station') {
      currentStation = id;
      currentService = null;
    }
    if (kind === 'service') {
      currentService = id;
      currentStation = null;
    }
    map.update({
      positions: snap.positions,
      selectedStation: currentStation,
      selectedService: currentService
    });
    const info = records.detail(kind, id, run, snap, minute);
    openSheet(info.kicker, info.title, info.html, () => inspect(kind, id));
  }

  function openSheet(kicker, title, body, reopen) {
    if (!sheet.open) {
      lastFocus = document.activeElement;
      history = [];
    }
    const back = history.length ? '<button class="btn sheet-back" data-action="back">Back</button>' : '';
    history.push(reopen);
    $('#sheet-content').innerHTML = '<div class="sheet-top"><span class="micro">' + safe(kicker) +
      '</span><button class="small-close" data-action="close" aria-label="Close dialog">' + icon('close') +
      '</button></div><h2 class="sheet-title" id="sheet-title" tabindex="-1">' + safe(title) + '</h2>' +
      body + (back ? '<div class="sheet-actions">' + back + '</div>' : '');
    if (!sheet.open) {
      sheet.showModal();
      document.body.classList.add('sheet-open');
    }
    sheet.scrollTop = 0;
    $('#sheet-title').focus({
      preventScroll: true
    });
  }

  function closeSheet() {
    if (!sheet.open) return;
    sheet.close();
    document.body.classList.remove('sheet-open');
    history = [];
    if (lastFocus?.isConnected) lastFocus.focus({
      preventScroll: true
    });
  }

  function back() {
    if (history.length < 2) {
      closeSheet();
      return;
    }
    history.pop();
    const target = history.pop();
    target?.();
  }

  function help() {
    if (playing) {
      stop();
      render(true);
    }
    openSheet('Dispatcher’s handbook', 'How to play',
      '<p class="sheet-copy">Your shift runs from 23:00 to midnight. Each of the 96 riders has a destination. Every person who gets there earns one point.</p><ol class="how-list"><li><strong>Take the desk at 23:42.</strong> The earlier services have run on time. Read the two connection requests and use the service board to check train and ferry times.</li><li><strong>Choose a departure.</strong> Send the train on time or hold it up to three minutes. Select Dispatch to run the clock. Playback pauses at each decision.</li><li><strong>Follow your riders.</strong> Select a station, train, or passenger to see where people are. Searching the manifest for a name, stop, or group narrows the list.</li><li><strong>Try a different night on the same tracks.</strong> Rewind to the previous decision or drag the clock. Editing a hold recalculates every affected connection.</li></ol><p class="sheet-copy">At midnight, the shift report compares your decisions with all 64 timetables and shows which single change helps most.</p><div class="sheet-actions">' +
      button('close', 'Return to dispatch', true) + '</div>', help);
  }

  function analyze() {
    return analysis ??= E.analyze(holds);
  }

  function lastEdit() {
    if (!previousPlan) return null;
    const before = E.simulate(previousPlan);
    const d = E.decisions.find(d => before.holds[d.id] !== holds[d.id]);
    if (!d) return null;
    const previouslyHome = new Set(before.passengers.filter(p => p.home).map(p => p.id));
    return {
      label: E.services[d.id].name+' from '+holdLabel(before.holds[d.id])+' to '+holdLabel(holds[d.id]),
      gained: run.passengers.filter(p => p.home && !previouslyHome.has(p.id)).map(p=>p.id),
      lost: run.passengers.filter(p => !p.home && previouslyHome.has(p.id)).map(p=>p.id)
    };
  }

  function showReport() {
    if (minute < 60) return;
    const stats = analyze(),
      best = stats.bestSingle,
      optimal = stats.optimal;
    let change = '',
      groupLinks = '';
    if (best) {
      const name = E.services[best.decisionId].name,
        d = E.decisions.find(x => x.id === best.decisionId);
      change = 'At ' + E.stationName(d.station) + ', change ' + name + ' from ' + holdLabel(best.from) +
        ' to ' + holdLabel(best.to) + '. ' + best.gained.length + ' more riders make it and ' + best.lost
        .length + ' lose their connection. That brings ' + best.gain + ' more people home overall.';
      groupLinks = '<div class="sheet-actions">' + button('try-change', 'Rewind to this decision', true) +
        button('compare-riders', 'See affected riders') + '</div>';
    } else {
      change = run.home === optimal.home ?
        'You matched the optimizer. Every other timetable gets the same number or fewer passengers home.' :
        'Every one-departure adjustment scores the same or lower. Reaching the optimum requires coordinating at least two holds.';
    }
    const list = E.decisions.map(d => '<li>' + E.clock(d.minute) + ' · ' + safe(E.services[d.id].name) +
      ' · ' + holdLabel(optimal.holds[d.id]) + '</li>').join('');
    const edit = lastEdit();
    const editSummary = edit ? '<h3 class="sheet-subtitle">Your last change</h3><p class="sheet-copy">'+
      safe(edit.label)+'. '+edit.gained.length+' gained a ride home, '+edit.lost.length+' lost one.</p>'+
      button('last-riders','Compare your two timetables') : '';
    const report = '<div class="status-summary"><div><b>' + run.home + ' / ' + run.total +
      '</b><small>Passengers home</small></div><div><b>' + optimal.home + ' / ' + run.total +
      '</b><small>Optimizer score</small></div></div><h3 class="sheet-subtitle">Best single change</h3><p class="sheet-copy">' +
      safe(change) + '</p>' + groupLinks + editSummary +
      '<h3 class="sheet-subtitle">Best timetable</h3><p class="sheet-copy">The optimizer ran all ' + stats
      .trials + ' combinations with the same riders. This timetable gets ' + optimal.home +
      ' home.</p><ul class="report-itinerary">' + list + '</ul><div class="sheet-actions">' + button(
        'start-over', 'Replay from 23:00') + button('close', 'Back to the map') + '</div>';
    openSheet('Westhaven · End of service', 'Shift report', report, showReport);
  }

  function compareRiders(actual = false) {
    const best = actual ? lastEdit() : analyze().bestSingle;
    if (!best) return;
    const group = (ids, label) => '<h3 class="sheet-subtitle">' + label + ' (' + ids.length +
      ')</h3><div class="rider-links">' + (ids.length ? ids.map(id => button('passenger', run.passengers.find(
        p => p.id === id).name, false, id)).join('') : '<p>None</p>') + '</div>';
    const intro=actual?'Changing '+best.label+' altered these journeys. Select a rider to see the outcome on your current timetable.':
      'These outcomes change if you apply the recommended departure hold. Select a rider to inspect their journey on your current timetable.';
    openSheet('Shift report', actual?'Your timetable comparison':'Affected riders',
      '<p class="sheet-copy">'+safe(intro)+'</p>'+
      group(best.gained, actual?'Now home':'Would make it home')+
      group(best.lost, actual?'Now stranded':'Would miss a connection'),()=>compareRiders(actual));
  }

  document.addEventListener('click', event => {
    const target = event.target.closest('button[data-action]');
    if (!target) return;
    const action = target.dataset.action,
      id = target.dataset.id;
    switch (action) {
      case 'sound':
        sound = !sound;
        renderSound();
        if (sound) ping();
        persist();
        break;
      case 'help':
        help();
        break;
      case 'play':
        play();
        break;
      case 'jump-desk':
        $('#decision').focus();
        $('#decision').scrollIntoView({block:'center'});
        break;
      case 'speed':
        speed = ({
          1: 2,
          2: 4,
          4: 1
        })[speed];
        renderTransport();
        persist();
        break;
      case 'rewind':
        rewind();
        break;
      case 'hold': {
        const d = currentDecision();
        if (!d?.options.includes(Number(id))) return;
        draft = Number(id);
        renderDesk();
        $('#decision [data-action="hold"][data-id="' + id + '"]').focus({
          preventScroll: true
        });
        break;
      }
      case 'dispatch': {
        const d = currentDecision();
        if (d) dispatch(d);
        break;
      }
      case 'to-decision': {
        const d = E.decisions.find(x => x.id === id);
        if (d) park(d.minute);
        break;
      }
      case 'finish':
        endShift();
        break;
      case 'record-tab':
        recordTab = id;
        renderTabs();
        renderRecords();
        $('#record-tabs [data-id="' + id + '"]').focus({
          preventScroll: true
        });
        break;
      case 'station':
      case 'service':
      case 'passenger':
        inspect(action, id);
        break;
      case 'report':
        showReport();
        break;
      case 'last-riders':
        compareRiders(true);
        break;
      case 'compare-riders':
        compareRiders();
        break;
      case 'try-change': {
        const change = analyze().bestSingle;
        if (!change) break;
        const d = E.decisions.find(x => x.id === change.decisionId);
        closeSheet();
        park(d.minute);
        draft = change.to;
        renderDesk();
        $('#decision [data-action="dispatch"]').focus();
        break;
      }
      case 'start-over':
        closeSheet();
        park(0);
        $('#play').focus();
        break;
      case 'close':
        closeSheet();
        break;
      case 'back':
        back();
        break;
    }
  });
  $('#time-range').addEventListener('input', e => park(Number(e.target.value)));
  sheet.addEventListener('cancel', event => {
    event.preventDefault();
    closeSheet();
  });
  sheet.addEventListener('click', event => {
    if (event.target !== sheet) return;
    const r = sheet.getBoundingClientRect();
    if (event.clientX < r.left || event.clientX > r.right || event.clientY < r.top || event.clientY > r
      .bottom) closeSheet();
  });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && playing) {
      stop();
      render(true);
    }
  });
  staticParts();
  park(minute);
})();
