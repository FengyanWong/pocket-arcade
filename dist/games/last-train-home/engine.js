(function (root) {
  'use strict';

  const stations = {
    west: { id: 'west', name: 'West End' },
    mill: { id: 'mill', name: 'Old Mill' },
    north: { id: 'north', name: 'Northgate' },
    central: { id: 'central', name: 'Central' },
    east: { id: 'east', name: 'Eastbank' },
    quay: { id: 'quay', name: 'Ferry Quay' }
  };

  const services = {
    local: { id: 'local', code: 'L1', name: 'Mill Local', stations: ['west', 'mill', 'central'] },
    coast: { id: 'coast', code: 'C3', name: 'Coast Line', stations: ['mill', 'central', 'east'] },
    branch: { id: 'branch', code: 'B2', name: 'Harbour Branch', stations: ['north', 'central', 'quay'] },
    ferry: { id: 'ferry', code: 'F', name: 'Island Ferry', stations: ['quay', 'island'] }
  };

  const decisions = [
    { id: 'local', service: 'local', minute: 20, station: 'west', title: 'The late shift',
      brief: 'Factory workers are walking to West End. A longer hold cuts into the change at Old Mill.',
      options: [0, 1, 2, 3] },
    { id: 'coast', service: 'coast', minute: 33, station: 'mill', title: 'A tight interchange',
      brief: 'Coast Line connects two platforms at Old Mill and Central. A hold here changes which connections are possible at both.',
      options: [0, 1, 2, 3] },
    { id: 'branch', service: 'branch', minute: 42, station: 'central', title: 'The last connection',
      brief: 'An incoming local is racing the last branch train. Eighteen riders already aboard have a ferry to catch.',
      options: [0, 1, 2, 3] }
  ];

  // Each rider's journey is a ticketed itinerary. A missed last service ends that journey.
  // Leg four is the minimum interchange time; first-leg readiness comes from the cohort.
  const groups = [
    { id: 'islanders', name: 'Island commuters', count: 18, ready: 25,
      legs: [['branch', 'north', 'quay'], ['ferry', 'quay', 'island', 2]] },
    { id: 'quay-shift', name: 'Quayside neighbours', count: 9, ready: 19,
      legs: [['local', 'west', 'central'], ['branch', 'central', 'quay', 1]] },
    { id: 'mill-transfer', name: 'Old Mill interchange', count: 10, ready: 18,
      legs: [['local', 'west', 'mill'], ['coast', 'mill', 'east', 2]] },
    { id: 'press-room', name: 'Press-room crew', count: 6, ready: 22,
      legs: [['local', 'west', 'central']] },
    { id: 'closing-crew', name: 'Factory closing crew', count: 4, ready: 23,
      legs: [['local', 'west', 'central']] },
    { id: 'mill-quay', name: 'Canal district riders', count: 6, ready: 32,
      legs: [['coast', 'mill', 'central'], ['branch', 'central', 'quay', 2]] },
    { id: 'bakery', name: 'Night bakers', count: 5, ready: 35,
      legs: [['coast', 'mill', 'east']] },
    { id: 'west-central', name: 'Central neighbours', count: 8, ready: 16,
      legs: [['local', 'west', 'central']] },
    { id: 'north-quay', name: 'Harbour residents', count: 7, ready: 26,
      legs: [['branch', 'north', 'quay']] },
    { id: 'cinema', name: 'Cinema closing crew', count: 5, ready: 42,
      legs: [['coast', 'central', 'east']] },
    { id: 'mill-east', name: 'Eastbank neighbours', count: 4, ready: 30,
      legs: [['coast', 'mill', 'east']] },
    { id: 'north-central', name: 'Northgate staff', count: 8, ready: 24,
      legs: [['branch', 'north', 'central']] },
    { id: 'west-mill', name: 'Old Mill neighbours', count: 6, ready: 19,
      legs: [['local', 'west', 'mill']] }
  ];

  const firstNames = ['Mina', 'Theo', 'Cora', 'Sam', 'Iris', 'Noah', 'Aya', 'Leon', 'Tess', 'Rui',
    'Nia', 'Owen', 'June', 'Eli', 'Mae', 'Idris', 'Fern', 'Luca', 'Rosa', 'Kit', 'Anya', 'Finn',
    'Zara', 'Emil', 'Nora', 'Jules', 'Bea', 'Rafi', 'Ada', 'Ash', 'Ines', 'Tom'];
  const surnames = ['Park', 'Ellis', 'Chen', 'Bell', 'Shah', 'Moreau', 'Bennett', 'Cruz', 'Reid',
    'Baker', 'Kim', 'Ward', 'Rossi', 'Gray', 'Wong', 'Singh', 'Flores', 'Quinn', 'Hall',
    'Rahman', 'Alves', 'Brooks', 'Stone', 'Patel', 'Cole', 'Reyes', 'Blake', 'Knight', 'Grant'];

  function stationName(id) {
    return id === 'island' ? 'Harbour Island' : stations[id]?.name || id;
  }

  function clock(value) {
    const minutes = (23 * 60 + Math.floor(value) + 1440) % 1440;
    return String(Math.floor(minutes / 60)).padStart(2, '0') + ':' + String(minutes % 60).padStart(2, '0');
  }

  function normalizedHolds(holds = {}) {
    const result = {};
    for (const d of decisions) {
      const hold = Number(holds?.[d.id]);
      result[d.id] = d.options.includes(hold) ? hold : 0;
    }
    return result;
  }

  function stop(station, arrive, depart = arrive) {
    return { station, arrive, depart };
  }

  function buildTimetable(h) {
    return {
      local: [stop('west', 0, 20 + h.local), stop('mill', 31 + h.local, 32 + h.local),
        stop('central', 43 + h.local)],
      coast: [stop('mill', 0, 33 + h.coast), stop('central', 40 + h.coast, 41 + h.coast),
        stop('east', 50 + h.coast)],
      branch: [stop('north', 0, 27), stop('central', 39, 42 + h.branch), stop('quay', 53 + h.branch)],
      ferry: [stop('quay', 0, 55), stop('island', 60)]
    };
  }

  function journey(group, timetable) {
    let ready = group.ready;
    let missed = null;
    const legs = group.legs.map(([service, from, to, transfer]) => {
      const depart = timetable[service].find(s => s.station === from).depart;
      const arrive = timetable[service].find(s => s.station === to).arrive;
      const readyAt = missed ? null : ready + (transfer || 0);
      const boarded = readyAt !== null && readyAt <= depart;
      const leg = { service, from, to, depart, arrive, ready: readyAt, transfer: transfer || 0, boarded };
      if (!boarded && !missed) missed = leg;
      ready = arrive;
      return leg;
    });
    const last = legs[legs.length - 1];
    const previous = missed && legs[legs.indexOf(missed) - 1];
    // A rider still on an inbound train is stranded only once they reach the interchange.
    const endMinute = missed ? Math.max(missed.depart, previous?.arrive ?? group.ready) : last.arrive;
    const endStation = missed ? missed.from : last.to;
    const reason = missed
      ? 'Ready at ' + stationName(missed.from) + ' at ' + clock(missed.ready) + '. ' +
        services[missed.service].name + ' left at ' + clock(missed.depart) + '.'
      : 'Reached ' + stationName(last.to) + ' at ' + clock(last.arrive) + '.';
    return { origin: legs[0].from, destination: last.to, legs, home: !missed, endMinute, endStation, reason };
  }

  function makePassengers(timetable) {
    const passengers = [];
    for (const g of groups) {
      const trip = journey(g, timetable);
      for (let member = 0; member < g.count; member++) {
        const i = passengers.length;
        const name = firstNames[i % firstNames.length] + ' ' + surnames[(7 * i) % surnames.length];
        passengers.push({ id: 'p' + String(i + 1).padStart(2, '0'), name, group: g.name, groupId: g.id, ...trip });
      }
    }
    return passengers;
  }

  function eventsFor(holds, timetable, people) {
    const events = [];
    function add(minute, text, service, station, kind) {
      events.push({ minute, text, service, station, kind });
    }
    add(0, 'The last hour of service begins.', null, null, 'shift');
    for (const d of decisions) {
      if (holds[d.id]) {
        add(d.minute, services[d.id].name + ' held at ' + stationName(d.station) + ' for ' + holds[d.id] +
          (holds[d.id] === 1 ? ' minute.' : ' minutes.'), d.id, d.station, 'hold');
      }
    }
    for (const [id, stops] of Object.entries(timetable)) {
      stops.forEach((s, i) => {
        if (i > 0) add(s.arrive, services[id].name + ' arrives at ' + stationName(s.station) + '.', id, s.station, 'arrive');
        if (i < stops.length - 1) {
          add(s.depart, services[id].name + ' departs ' + stationName(s.station) + '.', id, s.station, 'depart');
        }
      });
    }
    for (const g of groups) {
      const p = people.find(person => person.groupId === g.id);
      const missed = p.legs.find(leg => !leg.boarded);
      add(p.endMinute, g.name + ' · ' + g.count + (p.home ? ' home at ' + stationName(p.endStation) + '.'
        : ' missed ' + services[missed.service].name + ' at ' + stationName(p.endStation) + '.'),
        p.home ? p.legs.at(-1).service : missed.service, p.endStation, p.home ? 'home' : 'stranded');
    }
    return events.sort((a, b) => a.minute - b.minute);
  }

  function simulate(input = {}) {
    const holds = normalizedHolds(input);
    const timetable = buildTimetable(holds);
    const passengers = makePassengers(timetable);
    const home = passengers.filter(p => p.home).length;
    return { holds, timetable, passengers, home, stranded: passengers.length - home, total: passengers.length,
      events: eventsFor(holds, timetable, passengers) };
  }

  function positionAt(stops, time, id) {
    for (let i = 0; i < stops.length; i++) {
      const here = stops[i];
      // Keep the train at the platform at the exact dispatch instant.
      if (time <= here.depart || i === stops.length - 1) {
        const finished = i === stops.length - 1 && time >= here.arrive;
        return { id, from: here.station, to: here.station, station: here.station, progress: 0,
          status: finished ? 'finished' : 'stopped' };
      }
      const next = stops[i + 1];
      if (time < next.arrive) {
        return { id, from: here.station, to: next.station, station: null,
          progress: (time - here.depart) / (next.arrive - here.depart), status: 'moving' };
      }
    }
  }

  function riderAt(p, time) {
    if (time >= p.endMinute) {
      return { status: p.home ? 'home' : 'stranded', station: p.endStation, service: null };
    }
    for (const leg of p.legs) {
      if (!leg.boarded || time < leg.depart) {
        const phase = time < leg.ready ? 'approaching' : 'platform';
        return { status: 'waiting', phase, station: leg.from, service: leg.service };
      }
      if (time < leg.arrive) return { status: 'travelling', station: null, service: leg.service };
    }
  }

  function snapshot(run, value) {
    const time = Math.max(0, Math.min(60, Number(value) || 0));
    const snapshot = { minute: time, total: run.total, home: 0, stranded: 0, travelling: 0, waiting: 0,
      stations: {}, passengers: {}, positions: {}, events: run.events.filter(e => e.minute <= time) };
    for (const station of [...Object.keys(stations), 'island']) {
      snapshot.stations[station] = { waiting: 0, home: 0, stranded: 0, passengerIds: [] };
    }
    for (const [id, stops] of Object.entries(run.timetable)) snapshot.positions[id] = positionAt(stops, time, id);
    for (const p of run.passengers) {
      const status = riderAt(p, time);
      snapshot.passengers[p.id] = status;
      snapshot[status.status]++;
      if (status.station) {
        const station = snapshot.stations[status.station];
        station[status.status]++;
        station.passengerIds.push(p.id);
      }
    }
    return snapshot;
  }

  function getDecision(run, id) {
    const d = decisions.find(d => d.id === id);
    if (!d) return null;
    let requests;
    if (id === 'local') {
      requests = [
        { count: 10, label: 'Factory shift', detail: 'Six workers reach West End at 23:22. Four more arrive at 23:23.' },
        { count: 10, label: 'Old Mill transfer', detail: 'Ten riders need two minutes to change to Coast Line, currently leaving at ' +
          clock(run.timetable.coast[0].depart) + '.' }
      ];
    } else if (id === 'coast') {
      requests = [
        { count: 10, label: 'Local connection', detail: 'Ten Mill Local riders reach the Old Mill platform at ' +
          clock(run.timetable.local[1].arrive + 2) + '. Five bakers arrive separately at 23:35.' },
        { count: 6, label: 'Branch connection', detail: 'Six riders need two minutes to change at Central. Harbour Branch is booked for ' +
          clock(run.timetable.branch[1].depart) + '.' }
      ];
    } else {
      requests = [
        { count: 9, label: 'Incoming transfer', detail: 'Mill Local riders reach the Central platform at ' +
          clock(run.timetable.local[2].arrive + 1) + '.' },
        { count: 18, label: 'Ferry connection', detail: 'Island Ferry leaves Ferry Quay at 23:55. The pier is a two-minute walk.' }
      ];
    }
    return { ...d, requests };
  }

  function compare(current, other) {
    const prior = new Map(current.passengers.map(p => [p.id, p.home]));
    const gained = [], lost = [];
    for (const person of other.passengers) {
      if (person.home && !prior.get(person.id)) gained.push(person.id);
      if (!person.home && prior.get(person.id)) lost.push(person.id);
    }
    return { gained, lost };
  }

  function totalHold(h) {
    return decisions.reduce((sum, d) => sum + h[d.id], 0);
  }

  function analyze(input = {}) {
    const current = simulate(input);
    let bestSingle = null;
    let optimal = { holds: { ...current.holds }, home: current.home, gain: 0 };
    let trials = 0;
    for (const local of decisions[0].options) {
      for (const coast of decisions[1].options) {
        for (const branch of decisions[2].options) {
          const holds = { local, coast, branch };
          const run = simulate(holds);
          trials++;
          const gain = run.home - current.home;
          if (run.home > optimal.home || (run.home === optimal.home && totalHold(holds) < totalHold(optimal.holds))) {
            optimal = { holds, home: run.home, gain };
          }
          const changed = decisions.filter(d => holds[d.id] !== current.holds[d.id]);
          if (gain <= 0 || changed.length !== 1) continue;
          const id = changed[0].id;
          const from = current.holds[id], to = holds[id];
          if (!bestSingle || gain > bestSingle.gain ||
            (gain === bestSingle.gain && Math.abs(to - from) < Math.abs(bestSingle.to - bestSingle.from))) {
            bestSingle = { decisionId: id, from, to, gain, home: run.home, ...compare(current, run) };
          }
        }
      }
    }
    return { current: current.home, bestSingle, optimal, trials };
  }

  const api = { stations, services, decisions, groups, clock, stationName, simulate, snapshot, getDecision, analyze };
  root.RailEngine = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(globalThis);
