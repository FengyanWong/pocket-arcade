(() => {
  'use strict';

  const firstCase = {
    seed: '001',
    title: 'The Last Broadcast',
    date: '24 November 1978',
    location: 'Wren Radio',
    time: '10:15 PM',
    brief: 'Wren Radio is closing for good. At the first pip of its 10:15 station ident, a library camera caught someone lifting the only master reel of The Midnight Session from its case. Five staff were on duty, one in each room. The person in the tape library took the reel. Who was it?',
    crimeRoom: 'library',
    rooms: [
      { id: 'studio', name: 'Studio A' },
      { id: 'switchboard', name: 'the switchboard' },
      { id: 'booth', name: 'the control booth' },
      { id: 'relay', name: 'the relay room' },
      { id: 'library', name: 'the tape library' }
    ],
    suspects: [
      {
        id: 'vera',
        name: 'Vera Shaw',
        role: 'Night announcer',
        statement: 'I had a farewell written on the back of a shopping list. Never read it. When the light came on I said what I’d said for twenty years. If you need to know whose voices went out, ask for the little grey talkback reel.'
      },
      {
        id: 'miles',
        name: 'Miles Reed',
        role: 'Sound engineer',
        statement: 'Leeds wanted one last circuit check. Fancy that, on a night when half the cables were already coiled. The engineer at their end kept his own book. You’ll find him a better witness than my memory.'
      },
      {
        id: 'june',
        name: 'June Bell',
        role: 'Continuity clerk',
        statement: 'I stamped us all in for the last show. A bird for Programmes, a wheel for Engineering. Frank said the wheel looked like a jam tart. Nothing took that ink off. I was still wearing my bird at breakfast.'
      },
      {
        id: 'frank',
        name: 'Frank Ellis',
        role: 'Transmitter engineer',
        statement: 'That camera club had little shutter wires running everywhere. They wanted a picture of every room at the pip. All those years we spent making a sound, and on the last night everybody wanted to know what it looked like.'
      },
      {
        id: 'iris',
        name: 'Iris Vale',
        role: 'Session producer',
        statement: 'Listen to the end of that session sometime. After the applause, the pianist asks if anybody’s going for chips. That’s what I’d miss if all we kept were the songs. Nobody ever writes that bit on the box.'
      }
    ],
    timeline: [
      {
        time: '9:50 PM',
        title: 'The reel goes on display',
        text: 'The Midnight Session master was set in its open case for a photograph. Its handwritten box label is visible in the first library print.'
      },
      {
        time: '10:08 PM',
        title: 'The doors close',
        text: 'The camera club left its shutters wired to the ident clock. The night porter locked the outside doors. Only the five duty staff remained inside.'
      },
      {
        time: '10:15 PM',
        title: 'The last station ident',
        text: 'At the first pip, all five room-occupancy lights were lit. The library photograph shows the master being lifted out. There was exactly one person in each room at that instant.'
      },
      {
        time: '10:21 PM',
        title: 'An empty tape case',
        text: 'While packing the archive van, the porter found the empty case. He sealed the station and sent the camera club’s film off to be developed.'
      }
    ],
    clues: [
      {
        id: 'E1',
        title: 'The talkback reel',
        kind: 'Audio recording',
        text: 'Two voices talk over the first pip. The archivist identifies them as Vera Shaw and Frank Ellis. Only the Studio A microphone and the switchboard headset fed this recorder. It mixed the two feeds into one track, so the voices can’t be matched to their rooms.',
        facts: [{ type: 'pair', people: ['vera', 'frank'], rooms: ['studio', 'switchboard'] }]
      },
      {
        id: 'E2',
        title: 'The bird on the wrist',
        kind: 'Contact sheet',
        text: 'In the control-booth photograph, a wrist rests on the ident fader. The ink stamp is a little wren. The shift register says Vera Shaw, June Bell and Iris Vale received that stamp at the door. Engineering staff received a wheel.',
        facts: [{ type: 'occupant', room: 'booth', people: ['vera', 'june', 'iris'] }]
      },
      {
        id: 'E3',
        title: 'The Leeds circuit',
        kind: 'Telephone log',
        text: 'The Leeds engineer records a live exchange with Miles Reed across the first pip. His private line had just two handsets at Wren, one in the control booth and one in the relay room. The ordinary switchboard couldn’t connect to it.',
        facts: [{ type: 'in', person: 'miles', rooms: ['booth', 'relay'] }]
      },
      {
        id: 'E4',
        title: 'Two seconds to the pip',
        kind: 'Security still',
        text: 'The landing camera shows Iris Vale beneath its clock at 10:14:58. Four room doors opened onto that landing. The control booth was across a forty-two-yard covered bridge. Two seconds later the ident sounded.',
        facts: [{ type: 'out', person: 'iris', rooms: ['booth'] }]
      },
      {
        id: 'E5',
        title: 'The library print',
        kind: 'Photograph',
        text: 'Enlarged, the library print shows two bare hands lifting the reel by its edges. Miles Reed wore a plaster cast from his left thumb to his wrist. Staff had signed the plaster that evening, and those same signatures were intact when the porter sealed the station.',
        facts: [{ type: 'out', person: 'miles', rooms: ['library'] }]
      }
    ]
  };

  globalThis.FirstCase = firstCase;
  globalThis.LastBroadcast = firstCase;
  if (typeof module !== 'undefined' && module.exports) module.exports = firstCase;
})();
