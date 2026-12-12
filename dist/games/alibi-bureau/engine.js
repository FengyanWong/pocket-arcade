(function (root) {
  'use strict';

  const cast = [
    ['vera', 'Vera Shaw'], ['miles', 'Miles Reed'], ['june', 'June Bell'],
    ['frank', 'Frank Ellis'], ['iris', 'Iris Vale']
  ];

  const settings = [
    {
      title: 'The Blue Negative', location: 'Mercer Photo Works',
      item: 'a glass portrait negative', place: 'Drying Room',
      others: ['Front Counter', 'Darkroom', 'Print Studio', 'Packing Room'],
      roles: ['Retoucher', 'Photographer', 'Lab assistant', 'Delivery clerk', 'Archivist'],
      setup: 'Under red light, the glass showed a second face behind the sitter. The family wanted one last print before the plate went into storage.',
      statements: [
        'I can paint a crease out of a coat on a print. That second face was already on the glass.',
        'I remember both people turning towards me. Only one of them was meant to be in the portrait.',
        'We keep the original plates until the customer has signed for the last print.',
        'The order was for a print in a flat envelope. I had no reason to pack any glass.',
        'The name on the envelope was crossed out so heavily I could feel it through the paper.'
      ]
    },
    {
      title: 'The Velvet Interval', location: 'Calder Playhouse',
      item: 'the signed opening-night score', place: 'Music Library',
      others: ['Wardrobe', 'Green Room', 'Scene Shop', 'Ticket Office'],
      roles: ['Conductor', 'Stage manager', 'Understudy', 'Scenic artist', 'Box office clerk'],
      setup: 'Someone had pencilled an extra bar into the final chorus. The composer came back to sign the change in person, turning a working score into a collector’s piece.',
      statements: [
        'That added bar is the only place the singers get to breathe. I know it by heart.',
        'A prop door broke in rehearsal. All afternoon people came to me about the hinges.',
        'I waited fifteen weeks to sing that chorus, and they brought the lead back that morning.',
        'I painted the gilt on the music stand. The score was worth more than the whole set.',
        'A caller offered to buy a programme if I could get the composer to sign it.'
      ]
    },
    {
      title: 'The Unstruck Hour', location: 'Alder Clock Museum',
      item: 'the original escapement drawing', place: 'Map Room',
      others: ['Clock Gallery', 'Repair Shop', 'Visitors’ Desk', 'Bell Tower'],
      roles: ['Curator', 'Clockmaker', 'Gallery guide', 'Custodian', 'Registrar'],
      setup: 'The last clock in the west gallery had missed an hour for forty years. Its maker’s drawing arrived from the family estate in a cracked leather tube.',
      statements: [
        'The estate lent the drawing for a single day. The lender was very particular about that.',
        'Give me the drawing for half an hour and I could tell you where the teeth went wrong.',
        'Visitors love the broken clock. They stand under it and wait for nothing to happen.',
        'I made the wooden rest for that tube. It could not have rolled off on its own.',
        'The insurance form had a blank where the value should go. Nobody wanted to put a figure on it.'
      ]
    },
    {
      title: 'A Line in Silver', location: 'Marwick Printing House',
      item: 'the silver presentation plate', place: 'Proof Room',
      others: ['Bindery', 'Press Hall', 'Type Store', 'Dispatch'],
      roles: ['Proofreader', 'Pressman', 'Compositor', 'Binder', 'Publisher'],
      setup: 'The anniversary run was almost finished. On every copy, a hairline scratch ran through the founder’s signature. The original plate was set aside for inspection.',
      statements: [
        'I marked the scratch in blue pencil. Without a glass you would swear it was a pen stroke.',
        'It took three tries to get an even impression. Silver takes a mark if you look at it wrong.',
        'My father set the type on the first run. They left his name out of the anniversary note.',
        'The binding thread came in the wrong colour. That was what everyone wanted to talk about.',
        'One collector wanted the plate more than the book. He made me an offer on the telephone.'
      ]
    },
    {
      title: 'The Fifth Postmark', location: 'North Quay Postal Museum',
      item: 'the misprinted harbour stamp', place: 'Sorting Room',
      others: ['Reading Room', 'Public Counter', 'Parcel Office', 'Records Room'],
      roles: ['Stamp examiner', 'Courier', 'Desk clerk', 'Postmaster', 'Collector'],
      setup: 'Four impressions of the harbour stamp showed a ship sailing east. On the fifth, it sailed west. The museum was due to display the sheet the next morning.',
      statements: [
        'It was printed from a reversed block. An ordinary forged overprint looks quite different.',
        'My manifest lists a padded envelope. They never tell me what is inside.',
        'Every caller asked about the ship sailing the wrong way. Nobody asked about the other four.',
        'I promised the lender a quiet showing. Then somebody rang the evening paper.',
        'I have four of the ordinary stamps. The fifth is the one no catalogue can price.'
      ]
    },
    {
      title: 'The Copper Meridian', location: 'Halley Observatory',
      item: 'the engraved transit chart', place: 'Chart Room',
      others: ['West Dome', 'Workshop', 'Plate Library', 'Weather Office'],
      roles: ['Astronomer', 'Instrument maker', 'Night assistant', 'Librarian', 'Surveyor'],
      setup: 'An old transit chart put a station marker a fraction too far west. On its copper edge, someone had scratched a correction and a date.',
      statements: [
        'The correction was made before the official sighting. That date would change the credit line.',
        'I made a rubbing of the edge years ago. It is not sharp enough to cut a finger.',
        'People forget that a cloudy night leaves us plenty of work to do indoors.',
        'The loan form came back with a coffee ring over the signature, so I asked for a fresh one.',
        'Move a mark by that much on paper and a whole argument moves with it.'
      ]
    },
    {
      title: 'The Larkspur Letter', location: 'Dunley Botanical Archive',
      item: 'the expedition letter', place: 'Herbarium',
      others: ['Seed Store', 'Reading Room', 'Packing Hall', 'Glasshouse'],
      roles: ['Botanist', 'Illustrator', 'Archivist', 'Gardener', 'Researcher'],
      setup: 'Folded behind a pressed larkspur was a letter dated six years before the published expedition. The archive called everyone back for a formal inventory.',
      statements: [
        'Two people have claimed that discovery. The handwriting could settle it in an afternoon.',
        'The flower in the margin is drawn from life. You can see where the wind bent the stalk.',
        'The page went into a fresh sleeve. Its old fold was beginning to split.',
        'I kept that variety alive here for thirty years. The label has changed three times.',
        'My paper goes to the printer on Monday. One date in that letter would change the first page.'
      ]
    },
    {
      title: 'A Wax Impression', location: 'Vale Sound Archive',
      item: 'the unissued wax cylinder', place: 'Listening Room',
      others: ['Transfer Booth', 'Front Office', 'Record Store', 'Packing Bay'],
      roles: ['Sound archivist', 'Transfer engineer', 'Singer', 'Porter', 'Record dealer'],
      setup: 'There were no credits on the wax cylinder, only a pencilled note about the final verse. Three collectors had already asked to hear it.',
      statements: [
        'Someone had put a question mark after the singer’s name. I wanted to keep it that way.',
        'We could safely play that cylinder just once. I had the softest stylus ready.',
        'My mother sang that last verse differently. I would have known her voice immediately.',
        'The little wooden case was empty when it first came in. We cut fresh felt for it.',
        'A mystery voice fetches an interesting price. An identified voice can fetch an even better one.'
      ]
    }
  ];

  function permutations(values) {
    if (values.length === 0) return [[]];
    return values.flatMap((item, i) =>
      permutations(values.filter((_, j) => i !== j)).map(tail => [item, ...tail]));
  }

  // Each possible world assigns one distinct room to each suspect at the case time.
  const worlds = permutations([0, 1, 2, 3, 4]);

  function list(items, conjunction = 'and') {
    if (items.length < 2) return items[0] || '';
    if (items.length === 2) return items.join(' ' + conjunction + ' ');
    return items.slice(0, -1).join(', ') + ', ' + conjunction + ' ' + items.at(-1);
  }

  function normalizeSeed(value) {
    let seed = String(value ?? '').normalize('NFC').trim();
    if (!seed || /^(last[- ]broadcast|the[- ]last[- ]broadcast)$/i.test(seed)) return '001';
    if (/^\d+$/.test(seed)) {
      seed = seed.replace(/^0+(?=\d)/, '');
      return seed.padStart(3, '0');
    }
    return seed;
  }

  function randomFrom(seed) {
    let state = 2166136261;
    for (const character of seed) {
      state = Math.imul(state ^ character.codePointAt(0), 16777619);
    }
    return () => {
      state = (state + 0x6D2B79F5) | 0;
      let n = Math.imul(state ^ (state >>> 15), 1 | state);
      n ^= n + Math.imul(n ^ (n >>> 7), 61 | n);
      return ((n ^ (n >>> 14)) >>> 0) / 4294967296;
    };
  }

  function pick(random, entries) {
    return entries[Math.floor(random() * entries.length)];
  }

  function shuffle(random, values) {
    const result = values.slice();
    for (let i = result.length - 1; i > 0; i--) {
      const j = Math.floor(random() * (i + 1));
      [result[i], result[j]] = [result[j], result[i]];
    }
    return result;
  }

  function indexOf(entries, value) {
    const index = entries.findIndex(entry => entry.id === value);
    if (index < 0) throw new Error('Unknown public case reference: ' + value);
    return index;
  }

  function predicate(c, fact) {
    const personIndex = id => indexOf(c.suspects, id);
    const roomIndex = id => indexOf(c.rooms, id);
    if (fact.type === 'in' || fact.type === 'out') {
      const person = personIndex(fact.person);
      const rooms = fact.rooms.map(roomIndex);
      return world => rooms.includes(world[person]) === (fact.type === 'in');
    }
    if (fact.type === 'occupant') {
      const room = roomIndex(fact.room);
      const people = fact.people.map(personIndex);
      return world => people.some(person => world[person] === room);
    }
    if (fact.type === 'pair') {
      const [a, b] = fact.people.map(personIndex);
      const [x, y] = fact.rooms.map(roomIndex);
      return world => (world[a] === x && world[b] === y) || (world[a] === y && world[b] === x);
    }
    throw new Error('Unsupported public fact type: ' + fact.type);
  }

  function factText(c, fact) {
    const person = id => c.suspects[indexOf(c.suspects, id)].name;
    const room = id => c.rooms[indexOf(c.rooms, id)].name;
    switch (fact.type) {
      case 'in':
        return person(fact.person) + ' was in ' + list(fact.rooms.map(room), 'or') + '.';
      case 'out':
        return person(fact.person) + ' was absent from ' + list(fact.rooms.map(room)) + '.';
      case 'occupant':
        return 'The occupant of ' + room(fact.room) + ' was ' + list(fact.people.map(person), 'or') + '.';
      case 'pair':
        return list(fact.people.map(person)) + ' occupied ' + list(fact.rooms.map(room)) + ', one in each.';
      default:
        throw new Error('Unsupported public fact type: ' + fact.type);
    }
  }

  // Only indexed people, rooms and the factual statements printed on selected exhibits enter the solver.
  function prepare(c) {
    if (c.suspects.length !== 5 || c.rooms.length !== 5) throw new Error('Five suspects and rooms are required.');
    const crimeIndex = indexOf(c.rooms, c.crimeRoom);
    const evidence = c.clues.map(clue => {
      const predicates = clue.facts.map(fact => predicate(c, fact));
      return {id: clue.id, allows: worlds.map(world => predicates.every(test => test(world)))};
    });
    return {c, crimeIndex, evidence};
  }

  function evaluate(model, ids) {
    const enabled = ids === undefined ? model.evidence : model.evidence.filter(clue => ids.includes(clue.id));
    const possible = worlds.filter((_, i) => enabled.every(clue => clue.allows[i]));
    const candidates = model.c.suspects.filter((_, person) => possible.some(world => world[person] === model.crimeIndex));
    return {possible, candidates: candidates.map(person => person.id), worldCount: possible.length};
  }

  function solve(c, clueIds) {
    const {candidates, worldCount} = evaluate(prepare(c), clueIds);
    return {candidates, worldCount};
  }

  function checkAccusation(c, suspectId, clueIds = []) {
    if (!c.suspects.some(person => person.id === suspectId)) {
      return {correct: false, reason: 'no-suspect', candidates: []};
    }
    const model = prepare(c);
    const cited = evaluate(model, clueIds);
    if (!cited.candidates.includes(suspectId)) {
      return {correct: false, reason: 'wrong-suspect', candidates: cited.candidates};
    }
    if (cited.candidates.length !== 1) {
      return {correct: false, reason: 'incomplete', candidates: cited.candidates};
    }
    // Publishing validation guarantees at least one full solution. For a malformed
    // file with conflicting records, a partial exhibit set cannot prove guilt.
    const full = evaluate(model);
    if (full.worldCount === 0) {
      return {correct: false, reason: 'incomplete', candidates: cited.candidates};
    }
    return {correct: true, reason: 'solved', candidates: cited.candidates};
  }

  // Try exhibit subsets by cardinality. Every accepted proof is sufficient on its own.
  function smallestProof(model, culprit) {
    const clues = model.evidence.map(clue => clue.id);
    function choose(start, count, selection) {
      if (count === 0) {
        const {candidates} = evaluate(model, selection);
        return candidates.length === 1 && candidates[0] === culprit ? selection : null;
      }
      for (let i = start; i <= clues.length - count; i++) {
        const result = choose(i + 1, count - 1, [...selection, clues[i]]);
        if (result) return result;
      }
      return null;
    }
    for (let size = 1; size <= clues.length; size++) {
      const found = choose(0, size, []);
      if (found) return found;
    }
    return [];
  }

  function explain(c) {
    const model = prepare(c);
    const result = evaluate(model);
    if (result.candidates.length !== 1) return {culprit: null, clueIds: [], steps: []};
    const culprit = result.candidates[0];
    const min = smallestProof(model, culprit);
    const chosen = [];
    const steps = [];
    let before = evaluate(model, []);
    while (chosen.length < min.length) {
      const options = min.filter(id => !chosen.includes(id)).map(id => ({id, result: evaluate(model, [...chosen, id])}));
      options.sort((a, b) => a.result.candidates.length - b.result.candidates.length || a.result.worldCount - b.result.worldCount);
      const {id, result: after} = options[0];
      chosen.push(id);
      const clue = c.clues.find(record => record.id === id);
      const statements = clue.facts.map(fact => factText(c, fact));
      const newPlacements = [];
      c.suspects.forEach((person, index) => {
        const roomsBefore = new Set(before.possible.map(world => world[index]));
        const roomsAfter = new Set(after.possible.map(world => world[index]));
        if (roomsAfter.size === 1 && roomsBefore.size > 1) {
          const roomIndex = roomsAfter.values().next().value;
          const room = c.rooms[roomIndex];
          const isDirect = clue.facts.some(f => f.type === 'in' && f.person === person.id && f.rooms.length === 1);
          if (person.id === culprit || isDirect) return;
          const earlierOccupants = c.suspects.filter((_, p) => before.possible.some(world => world[p] === roomIndex));
          if (chosen.length > 1 && earlierOccupants.length === 2) {
            statements.push('The earlier records leave ' + list(earlierOccupants.map(p => p.name), 'or') + ' for ' + room.name + '.');
          } else if (chosen.length > 1 && roomsBefore.size === 2) {
            const earlierRooms = [...roomsBefore].map(i => c.rooms[i].name);
            statements.push('The earlier records put ' + person.name + ' in ' + list(earlierRooms, 'or') + '.');
          }
          newPlacements.push(person.name + ' in ' + room.name);
        }
      });
      if (newPlacements.length) statements.push('That places ' + list(newPlacements) + '.');
      const eliminated = before.candidates.filter(person => !after.candidates.includes(person));
      if (eliminated.length) {
        const names = eliminated.map(id => c.suspects[indexOf(c.suspects, id)].name);
        statements.push(list(names) + (names.length === 1 ? ' is' : ' are') + ' cleared.');
      }
      if (after.candidates.length === 1) {
        statements.push('Only ' + c.suspects[indexOf(c.suspects, culprit)].name + ' can occupy ' + c.rooms[model.crimeIndex].name + '.');
      }
      steps.push({text: statements.join(' '), clueIds: [...chosen]});
      before = after;
    }
    return {culprit, clueIds: chosen, steps};
  }

  const kinds = {
    in: [
      ['Partial photograph', 'Photograph', 'The face is sharp. During comparison, the room fittings in the background matched the locations recorded below.'],
      ['Telephone exchange slip', 'Switchboard log', 'The operator recognised the caller’s voice. The surviving pencil marks narrow down which extension carried the call.'],
      ['The runner’s report', 'Witness statement', 'The runner spoke to the staff member in person. The signed statement identifies the possible room from its fittings.'],
      ['Reflection in the lens', 'Contact print', 'The photographer caught a face reflected in the glass. A comparison of the window frames narrowed the sighting.'],
      ['Faded room docket', 'Signed record', 'A signature survives on the room docket, alongside part of the location field. The archivist matched the remaining letters.'],
      ['Voice on the line', 'Interview', 'The desk operator identified the speaker from a live call. Only the listed extensions fit the entry in the book.']
    ],
    out: [
      ['Doorway contact sheet', 'Photograph', 'The photographer was checking door frames at the case time. The visible occupants let the investigator rule out one member of staff.'],
      ['Inspection rounds', 'Inspection log', 'The inspector checked who was on duty in the listed rooms at the recorded time and signed the exclusions in the margin.'],
      ['Witness correction', 'Witness statement', 'Asked to check a disputed identification, the witness was certain the staff member was absent from the named rooms.'],
      ['Carbon copy of the roll', 'Duty record', 'One column of the carbon copy is clear enough to verify the rooms from which a staff member was absent.'],
      ['Desk inquiry', 'Interview', 'The investigator cross-checked the room witnesses. Their signed answer rules out the room locations listed below.'],
      ['Keeper’s pocketbook', 'Notebook', 'The keeper used a dash for a confirmed absence. The investigator checked the notation against the room register.']
    ],
    pair: [
      ['Two signatures', 'Duty register', 'Two names and two rooms survive on a torn duty sheet. The tear runs through the marks that connected each name to a room.'],
      ['Misfiled envelopes', 'Room receipts', 'Two signed room receipts were found loose inside their envelopes. Their original order could not be recovered.'],
      ['Overlapping frames', 'Contact print', 'The photographer labelled the reverse with two rooms and two names. Neither label identifies which face belongs in which room.'],
      ['Both ends of a call', 'Switchboard log', 'Two staff members spoke over an internal line at the recorded time. The exchange slip identifies both endpoints but omits the caller.'],
      ['Twin counterfoils', 'Signed record', 'The two named staff signed one room counterfoil each. A damp patch lifted both room labels from the slips.'],
      ['Paired duty notes', 'Inspection log', 'A torn page preserved the occupants on one edge and the two rooms on the other. Their order was lost.']
    ],
    occupant: [
      ['Figure in the doorway', 'Witness statement', 'The witness saw the occupant clearly enough to rule out all but the people named in the signed identification.'],
      ['The cropped print', 'Photograph', 'A dated photograph shows a single figure. Comparison with the staff portraits left the listed possible identifications.'],
      ['Extension check', 'Telephone record', 'The operator could place the answering voice at one extension. The record lists every staff member it could have been.'],
      ['Initials in the margin', 'Signed record', 'Part of the entry is smudged. The investigator compared it with the entire staff register to find every possible signer.'],
      ['Office glass plate', 'Contact print', 'The room is identifiable from its door number. Part of the occupant’s face fell beyond the edge of the frame.'],
      ['Revised identification', 'Interview', 'The witness signed off on a complete shortlist for the occupant of the room at the case time.']
    ]
  };

  function draftFacts(c, random) {
    // Privately choose an arrangement only to draft *true* records. Do not return it or use it for validation.
    const placement = shuffle(random, c.rooms.map(room => room.id));
    const others = c.suspects.map(person => person.id);
    const ids = c.rooms.map(room => room.id);
    const trueRoom = id => placement[others.indexOf(id)];
    function fact() {
      const type = pick(random, ['in', 'in', 'out', 'pair', 'occupant', 'occupant']);
      const person = pick(random, others);
      const room = trueRoom(person);
      const wrongRooms = shuffle(random, ids.filter(id => id !== room));
      if (type === 'in') {
        return {type, person, rooms: shuffle(random, [room, ...wrongRooms.slice(0, pick(random, [1, 1, 2]))])};
      }
      if (type === 'out') return {type, person, rooms: wrongRooms.slice(0, pick(random, [1, 2]))};
      if (type === 'pair') {
        const people = shuffle(random, others).slice(0, 2);
        return {type, people, rooms: shuffle(random, people.map(trueRoom))};
      }
      const extra = shuffle(random, others.filter(id => id !== person)).slice(0, pick(random, [1, 1, 2]));
      return {type, room, people: shuffle(random, [person, ...extra])};
    }
    for (let attempt = 0; attempt < 120; attempt++) {
      const facts = Array.from({length: pick(random, [5, 6])}, fact);
      const trial = {...c, clues: facts.map((f, i) => ({id: 'E' + (i + 1), facts: [f]}))};
      const model = prepare(trial);
      const final = evaluate(model);
      if (final.candidates.length !== 1) continue;
      const alone = model.evidence.map(clue => evaluate(model, [clue.id]).candidates);
      // At least one innocent needs a deduction combining multiple records.
      const needsInference = others.some(id => id !== final.candidates[0] && alone.every(candidates => candidates.includes(id)));
      if (!needsInference) continue;
      const proof = smallestProof(model, final.candidates[0]);
      if (proof.length < 3) continue;
      // Keep corroborating sources. Remove any duplicate claim, including one
      // written a different way but accepting the exact same assignments.
      const unique = facts.filter((_, i) =>
        !model.evidence.slice(0, i).some(prior =>
          prior.allows.every((allowed, w) => allowed === model.evidence[i].allows[w])));
      return shuffle(random, unique);
    }
    // This four-record chain always requires combining evidence. Room X is the scene.
    const a = others[placement.indexOf(c.crimeRoom)];
    const [b, d, e, f] = shuffle(random, others.filter(id => id !== a));
    const roomsAway = [trueRoom(e), trueRoom(f)];
    return shuffle(random, [
      {type: 'occupant', room: trueRoom(b), people: shuffle(random, [b, e])},
      {type: 'in', person: e, rooms: shuffle(random, roomsAway)},
      {type: 'occupant', room: trueRoom(d), people: shuffle(random, [d, f])},
      {type: 'in', person: f, rooms: shuffle(random, roomsAway)}
    ]);
  }

  function clock(minutes) {
    const hour = Math.floor(minutes / 60);
    return (hour % 12 || 12) + ':' + String(minutes % 60).padStart(2, '0') + (hour < 12 ? ' AM' : ' PM');
  }

  function generate(seed) {
    const random = randomFrom(seed);
    const setting = pick(random, settings);
    const year = 1971 + Math.floor(random() * 9);
    const date = new Date(Date.UTC(year, Math.floor(random() * 12), 1 + Math.floor(random() * 28)))
      .toLocaleDateString('en-US', {month: 'long', day: 'numeric', year: 'numeric', timeZone: 'UTC'});
    const moment = (14 + Math.floor(random() * 8)) * 60 + 5 * Math.floor(random() * 12);
    const time = clock(moment);
    const rooms = shuffle(random, [setting.place, ...setting.others]).map((name, i) => ({id: 'r' + i, name}));
    const c = {
      seed, title: setting.title, date, location: setting.location, time,
      crimeRoom: rooms.find(room => room.name === setting.place).id,
      rooms,
      brief: setting.setup + ' At ' + time + ', ' + setting.item + ' disappeared from ' + setting.place + '.',
      suspects: cast.map(([id, name], i) => ({id, name, role: setting.roles[i], statement: setting.statements[i]})),
      timeline: [
        {time: clock(moment - 12), title: 'Last inventory', text: 'Two staff initials on the inventory confirm ' + setting.item + ' was still in ' + setting.place + '.'},
        {time, title: 'The recorded instant', text: 'A timed camera looking down at the display caught the item being taken. The frame cuts off above the wrist. The room register puts one person in each room at this instant.'},
        {time: clock(moment + 7), title: 'The alarm is raised', text: 'The empty place was reported. All five members of staff stayed on site to give their statements.'}
      ]
    };
    const facts = draftFacts(c, random);
    const titles = Object.fromEntries(Object.entries(kinds).map(([key, pool]) => [key, shuffle(random, pool)]));
    c.clues = facts.map((fact, i) => {
      const [title, kind, body] = titles[fact.type].pop();
      return {id: 'E' + (i + 1), title, kind, text: body, facts: [fact]};
    });
    return c;
  }

  function getCase(value) {
    const seed = normalizeSeed(value);
    if (seed === '001') {
      const story = root.LastBroadcast || (typeof module !== 'undefined' && module.exports && require('./story.js'));
      if (!story) throw new Error('The Last Broadcast has not loaded.');
      return story;
    }
    return generate(seed);
  }

  const api = {normalizeSeed, getCase, solve, factText, checkAccusation, explain};
  root.CaseEngine = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(globalThis);
