(function (root) {
  'use strict';

  const filters = { query: '', status: '' };
  const serviceOrder = ['local', 'branch', 'coast', 'ferry'];
  const escape = value => String(value ?? '').replace(/[&<>"']/g, char => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[char]));
  const station = id => root.RailEngine.stationName(id);
  const service = id => root.RailEngine.services[id];
  const clock = minute => root.RailEngine.clock(minute);
  const stateKey = state => state.status === 'travelling' ? 'onboard' : state.status;
  const stateLabels = { waiting: 'Waiting', onboard: 'On board', home: 'Home', stranded: 'Stranded' };
  const stateLabel = state => state.phase === 'approaching' ? 'Approaching' : stateLabels[stateKey(state)];
  const badge = state => '<span class="rec-badge" data-state="' + escape(stateKey(state)) + '">' + escape(stateLabel(state)) + '</span>';
  const key = id => '<span class="rec-service-key" aria-hidden="true" data-id="' + escape(id) + '">' + escape(service(id).code) + '</span>';
  const open = (kind, id, label) => '<button type="button" class="rec-small-btn" data-action="' + kind + '" data-id="' + escape(id) + '">' + escape(label) + '</button>';
  const between = (from, to) => station(from) + ' to ' + station(to);
  const head = (title, right = '') => '<div class="rec-head"><h3>' + escape(title) + '</h3>' + right + '</div>';
  const section = (title, content) => '<section class="rec-section"><h3>' + escape(title) + '</h3>' + content + '</section>';
  const empty = message => '<p class="rec-empty">' + escape(message) + '</p>';
  const shell = content => '<div class="rec-panel">' + content + '</div>';
  const detailShell = content => '<div class="rec-detail">' + content + '</div>';
  const countText = (n, word) => n + ' ' + word + (n === 1 ? '' : 's');

  function riderSearchText(rider) {
    return [rider.name, rider.group, station(rider.origin), station(rider.destination),
      ...rider.legs.map(leg => service(leg.service).name)].join(' ').toLowerCase();
  }

  function normalizeQuery(query) {
    return query.toLowerCase().trim();
  }

  function matches(search, status, query, filterState) {
    return (!filterState || filterState === status) && search.includes(normalizeQuery(query));
  }

  function manifestRow(person, state, searchable) {
    const search = searchable ? riderSearchText(person) : '';
    const hidden = searchable && !matches(search, stateKey(state), filters.query, filters.status);
    const rowAttrs = searchable
      ? ' data-rec-row data-search="' + escape(search) + '" data-status="' + escape(stateKey(state)) + '"' + (hidden ? ' hidden' : '')
      : '';
    return '<button class="rec-row" type="button" data-action="passenger" data-id="' + escape(person.id) + '"' + rowAttrs + '>' +
      '<span class="rec-line-name">' + escape(person.name) + '</span>' +
      '<span class="rec-route">' + escape(between(person.origin, person.destination)) + '</span>' +
      badge(state) + '</button>';
  }

  function passengerPanel(run, snap) {
    const options = [['', 'All statuses'], ['waiting', 'Waiting / approaching'], ['onboard', 'On board'],
      ['home', 'Home'], ['stranded', 'Stranded']].map(([value, label]) =>
      '<option value="' + value + '"' + (value === filters.status ? ' selected' : '') + '>' + label + '</option>').join('');
    const visibleCount = run.passengers.filter(p =>
      matches(riderSearchText(p), stateKey(snap.passengers[p.id]), filters.query, filters.status)).length;
    const body = run.passengers.map(person => manifestRow(person, snap.passengers[person.id], true)).join('');
    return '<div class="rec-panel" data-rec-manifest>' +
      head('Passenger manifest', '<span class="rec-count" data-rec-count aria-live="polite">' + countText(visibleCount, 'rider') + '</span>') +
      '<div class="rec-controls"><label class="rec-visuallyhidden" for="rec-search">Search passengers</label>' +
      '<input id="rec-search" class="rec-control" type="search" data-rec-query placeholder="Search name, station or service" value="' + escape(filters.query) + '">' +
      '<label class="rec-visuallyhidden" for="rec-status">Passenger status</label><select id="rec-status" class="rec-control rec-select" data-rec-status>' + options + '</select></div>' +
      '<div class="rec-scroll">' + body + '</div>' +
      '<p class="rec-empty" data-rec-empty' + (visibleCount ? ' hidden' : '') + '>No riders match your search.</p></div>';
  }

  function filter(element, query = '', status = '') {
    const manifest = element?.matches('[data-rec-manifest]') ? element : element?.querySelector('[data-rec-manifest]');
    if (!manifest) return;
    filters.query = query;
    filters.status = status;
    let count = 0;
    for (const row of manifest.querySelectorAll('[data-rec-row]')) {
      row.hidden = !matches(row.dataset.search, row.dataset.status, query, status);
      if (!row.hidden) count++;
    }
    manifest.querySelector('[data-rec-count]').textContent = countText(count, 'rider');
    manifest.querySelector('[data-rec-empty]').hidden = Boolean(count);
  }

  function applyFilter(event) {
    if (!event.target.matches('[data-rec-query],[data-rec-status]')) return;
    const manifest = event.target.closest('[data-rec-manifest]');
    if (manifest) filter(manifest, manifest.querySelector('[data-rec-query]').value, manifest.querySelector('[data-rec-status]').value);
  }

  function timetablePanel(run) {
    const rows = serviceOrder.map(id => {
      const info = service(id), stops = run.timetable[id];
      return '<button class="rec-timetable-row" type="button" data-action="service" data-id="' + id + '">' +
        key(id) + '<span class="rec-line-name">' + escape(info.name) + '</span>' +
        '<span class="rec-route">' + escape(between(stops[0].station, stops.at(-1).station)) + '</span>' +
        '<span class="rec-time">' + clock(stops[0].depart) + '–' + clock(stops.at(-1).arrive) + '</span></button>';
    }).join('');
    return shell(head('Service timetable', '<span class="rec-count">3 trains · 1 ferry</span>') + rows);
  }

  function logPanel(snap) {
    const events = [...snap.events].reverse();
    return shell(head('Dispatch log', '<span class="rec-count">Through ' + clock(snap.minute) + '</span>') +
      '<div class="rec-scroll">' + events.map(e =>
        '<div class="rec-time-row"><time class="rec-time">' + clock(e.minute) + '</time><p>' + escape(e.text) + '</p></div>'
      ).join('') + '</div>');
  }

  function timesAt(stops, index) {
    const s = stops[index], times = [];
    if (index > 0) times.push('Arr ' + clock(s.arrive));
    if (index < stops.length - 1) times.push('Dep ' + clock(s.depart));
    return times.join(' · ');
  }

  function liveServiceState(pos) {
    if (pos.status === 'moving') return 'Between ' + station(pos.from) + ' and ' + station(pos.to);
    if (pos.status === 'finished') return 'Service ended at ' + station(pos.station);
    return 'At ' + station(pos.station);
  }

  function smallPassengerList(people, snap, emptyText) {
    if (!people.length) return empty(emptyText);
    return '<div class="rec-scroll">' + people.map(p =>
      '<button type="button" class="rec-minirow" data-action="passenger" data-id="' + escape(p.id) + '">' +
      '<span>' + escape(p.name) + '</span>' + badge(snap.passengers[p.id]) + '</button>').join('') + '</div>';
  }

  function nearestServiceEvent(run, minute, stationId, serviceId) {
    const stops = run.timetable[serviceId];
    const index = stops.findIndex(s => s.station === stationId);
    if (index === -1) return '';
    const s = stops[index];
    const isHere = s.arrive <= minute && (minute <= s.depart || index === stops.length - 1);
    const label = isHere ? (index === stops.length - 1 ? 'Service ended' : 'At platform') : '';
    return '<button type="button" class="rec-minirow" data-action="service" data-id="' + escape(serviceId) + '">' +
      key(serviceId) + '<span>' + escape(service(serviceId).name) + (label ? '<br><small class="rec-secondary">' + label + '</small>' : '') + '</span>' +
      '<span class="rec-secondary">' + timesAt(stops, index) + '</span></button>';
  }

  function stationDetail(id, run, snap, minute) {
    const occupants = new Set(snap.stations[id]?.passengerIds || []);
    const people = run.passengers.filter(p => occupants.has(p.id));
    const onPlatform = people.filter(p => snap.passengers[p.id].phase === 'platform').length;
    const approaching = people.filter(p => snap.passengers[p.id].phase === 'approaching').length;
    const stranded = people.filter(p => snap.passengers[p.id].status === 'stranded').length;
    const home = people.filter(p => snap.passengers[p.id].status === 'home').length;
    const counts = [onPlatform + ' waiting', approaching + ' approaching'];
    if (stranded) counts.push(stranded + ' stranded');
    if (home) counts.push(home + ' home');
    const calling = serviceOrder.map(serviceId => nearestServiceEvent(run, minute, id, serviceId)).join('');
    return { kicker: 'Station · ' + clock(minute), title: station(id), html: detailShell(
      '<p class="rec-secondary">' + counts.join(' · ') + '</p>' + section('Services calling here', calling) +
      section('Riders here or approaching', smallPassengerList(people, snap, 'No riders here or approaching at this time.'))
    ) };
  }

  function serviceDetail(id, run, snap, minute) {
    const info = service(id), pos = snap.positions[id], stops = run.timetable[id];
    const riders = run.passengers.filter(p =>
      snap.passengers[p.id].status === 'travelling' && snap.passengers[p.id].service === id);
    const route = stops.map((s, i) => '<button class="rec-minirow" type="button" data-action="station" data-id="' +
      escape(s.station) + '"><span>' + escape(station(s.station)) + '</span><span class="rec-secondary">' +
      timesAt(stops, i) + '</span></button>').join('');
    return { kicker: info.code + ' · ' + clock(minute), title: info.name, html: detailShell(
      '<p>' + escape(liveServiceState(pos)) + '</p>' + section('Scheduled calls', route) +
      section('On board · ' + riders.length, smallPassengerList(riders, snap, 'No riders on board at this time.'))
    ) };
  }

  function passengerDetail(id, run, snap, minute) {
    const p = run.passengers.find(person => person.id === id);
    const state = snap.passengers[id];
    let where;
    if (state.status === 'travelling') {
      where = 'Aboard ' + open('service', state.service, service(state.service).name);
    } else if (state.status === 'waiting') {
      where = (state.phase === 'approaching' ? 'Approaching ' : 'Waiting at ') + open('station', state.station, station(state.station));
    } else {
      where = (state.status === 'home' ? 'Home at ' : 'Stranded at ') + open('station', state.station, station(state.station));
    }
    const itinerary = p.legs.map(leg =>
      '<div class="rec-minirow rec-itinerary-leg">' + key(leg.service) + '<span>' +
      open('service', leg.service, service(leg.service).name) + '<br><small class="rec-secondary">' +
      escape(between(leg.from, leg.to)) + '</small></span><span class="rec-secondary">' +
      clock(leg.depart) + '–' + clock(leg.arrive) + '</span></div>').join('');

    const milestones = [];
    for (const leg of p.legs) {
      if (leg.ready !== null && leg.ready <= minute && (leg.boarded || leg.ready < p.endMinute)) {
        milestones.push({ time: leg.ready, text: 'Reached the platform at ' + station(leg.from) + '.' });
      }
      if (!leg.boarded) break;
      if (leg.depart <= minute) milestones.push({ time: leg.depart, text: 'Boarded ' + service(leg.service).name + ' at ' + station(leg.from) + '.' });
      if (leg.arrive <= minute) milestones.push({ time: leg.arrive, text: 'Arrived at ' + station(leg.to) + '.' });
    }
    if (state.status === 'stranded') {
      const leg = p.legs.find(l => !l.boarded);
      const cause = leg.transfer
        ? 'Earliest boarding time was ' + clock(leg.ready) + ' after a ' + leg.transfer + '-minute transfer.'
        : 'Earliest boarding time was ' + clock(leg.ready) + '.';
      milestones.push({ time: p.endMinute, text: 'Missed ' + service(leg.service).name + ' at ' + station(leg.from) +
        '. It left at ' + clock(leg.depart) + '. ' + cause });
    }
    milestones.sort((a, b) => a.time - b.time);
    const progress = milestones.length ? milestones.map(e =>
      '<div class="rec-time-row"><time class="rec-time">' + clock(e.time) + '</time><p>' + escape(e.text) + '</p></div>'
    ).join('') : empty('The rider is on the way to the first platform.');
    return { kicker: 'Passenger ' + p.id.slice(1) + ' · ' + clock(minute), title: p.name, html: detailShell(
      '<div class="rec-head"><span>' + where + '</span>' + badge(state) + '</div><p class="rec-secondary">' +
      escape(p.group) + '</p>' + section('Ticketed itinerary', itinerary) + section('Journey so far', progress)
    ) };
  }

  function panel(tab, run, snap) {
    if (tab === 'passengers') return passengerPanel(run, snap);
    if (tab === 'timetable') return timetablePanel(run);
    if (tab === 'log') return logPanel(snap);
    return '';
  }

  function detail(kind, id, run, snap, minute = snap.minute) {
    if (kind === 'station' && snap.stations[id]) return stationDetail(id, run, snap, minute);
    if (kind === 'service' && snap.positions[id]) return serviceDetail(id, run, snap, minute);
    if (kind === 'passenger' && snap.passengers[id]) return passengerDetail(id, run, snap, minute);
    return { kicker: '', title: 'Record unavailable', html: '' };
  }

  if (typeof document !== 'undefined') {
    document.addEventListener('input', applyFilter);
    document.addEventListener('change', applyFilter);
  }
  root.RailRecords = { panel, detail, filter };
})(globalThis);
