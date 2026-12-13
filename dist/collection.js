// These records also supply the categories and links for the offline catalogue.
const collection = [
  {
    id: 'neon-paws', title: 'Neon Paws', category: 'Music', kind: 'Rhythm',
    description: 'Tap four lanes to the beat of a rooftop cat DJ.',
    tags: 'synth synthwave three original tracks songs beats dance tabby kitten headphones practice mode timing combos tap 3 4',
    cover: 'covers/neon-paws.jpg', fresh: true
  },
  {
    id: 'summit-snacks', title: 'Summit Snacks', category: 'Strategy', kind: 'Dice strategy',
    description: 'Guide a red panda to the summit in seven days.',
    tags: 'dice roll assign hike hiking forage foraging shelter food mountain climb climbing alpine trails wildlife backpack camping three 3 7',
    cover: 'covers/summit-snacks.jpg', fresh: true
  },
  {
    id: 'sundown-keys', title: 'Sundown Keys', category: 'Arcade', kind: '3D free roam',
    description: 'Walk or drive to find eight hidden tapes. Requires WebGL.',
    tags: 'coastal city exploration open world car driving walking sunset beach pier cassette tapes music radio map collectibles 8',
    cover: 'covers/sundown-keys.jpg', fresh: true
  },
  {
    id: 'puffin-putt', title: 'Puffin Putt', category: 'Arcade', kind: 'Mini golf',
    description: 'Bank shots and collect golden feathers on nine coastal holes.',
    tags: 'golf mini-golf minigolf putting ball par birdie hole-in-one course island coast seaside lighthouse puffin birds sport physics ricochet bank shots 9',
    cover: 'covers/puffin-putt.jpg', fresh: true
  },
  {
    id: 'glowcap-grove', title: 'Glowcap Grove', category: 'Puzzles', kind: 'Path puzzle',
    description: 'Light each mushroom once on the way to the moonflower.',
    tags: 'firefly mushrooms forest glowing trail route draw line grid logic night 18 trails daily',
    cover: 'covers/glowcap-grove.jpg'
  },
  {
    id: 'pearl-drift', title: 'Pearl Drift', category: 'Strategy', kind: 'Push your luck',
    description: 'Dive for treasure. Surface before you meet the same creature twice.',
    tags: 'diving sonar ocean underwater submarine treasure pearls daily sea reef shell crab eel jellyfish risk',
    cover: 'covers/pearl-drift.jpg'
  },
  {
    id: 'bento-bay', title: 'Bento Bay', category: 'Arcade', kind: 'Time management',
    description: 'Pack eight lunches for animal commuters at the ferry pier.',
    tags: 'food cooking kitchen orders lunchbox match pictures seaside ferry rush casual timed daily',
    cover: 'covers/bento-bay.jpg'
  },
  {
    id: 'switchback-run', title: 'Switchback Run', category: 'Arcade', kind: 'Ski racing',
    description: 'Carve through the gates on three alpine courses.',
    tags: 'snow mountain downhill skiing slalom sport speed race time trial',
    cover: 'covers/switchback-run.jpg'
  },
  {
    id: 'the-thirteenth-room', title: 'The Thirteenth Room', category: 'Mystery', kind: 'Deduction',
    description: 'Find the ghost hiding in a grand hotel with thirteen rooms.',
    tags: 'logic clues deduction hotel ghost spooky detective night daily',
    cover: 'covers/the-thirteenth-room.jpg'
  },
  {
    id: 'honeycomb-hills', title: 'Honeycomb Hills', category: 'Strategy', kind: 'Tile strategy',
    description: 'Grow a meadow of flowers and give each hive a feast.',
    tags: 'hex tiles bees flowers daily seed pollination board honey',
    cover: 'covers/honeycomb-hills.jpg'
  },
  {
    id: 'echo-aviary', title: 'Echo Aviary', category: 'Music', kind: 'Musical memory',
    description: 'Listen to the birds and repeat their growing song.',
    tags: 'memory sequence birds forest rhythm listen audio sound daily piano song music',
    cover: 'covers/echo-aviary.jpg'
  },
  {
    id: 'orbit-post', title: 'Orbit Post', category: 'Arcade', kind: 'Physics',
    description: 'Send a letter through the pull of nearby planets.',
    tags: 'space gravity stars mail delivery flight aim launch trajectory',
    cover: 'covers/orbit-post.jpg'
  },
  {
    id: 'pocket-press', title: 'Pocket Press', category: 'Puzzles', kind: 'Word puzzle',
    description: 'Swap letters to fix a scrambled morning crossword.',
    tags: 'words letters newspaper crossword type clues daily seed',
    cover: 'covers/pocket-press.jpg'
  },
  {
    id: 'loop-garden', title: 'Loop Garden', category: 'Music', kind: 'Music maker',
    description: 'Plant a flower for every note and grow a looping tune.',
    tags: 'plants rhythm beats melody song sequencer creative instrument audio sound',
    cover: 'covers/loop-garden.jpg'
  },
  {
    id: 'tideglass', title: 'Tideglass', category: 'Puzzles', kind: 'Logic puzzle',
    description: 'Turn mirrors to light a chain of lighthouses.',
    tags: 'light coastal beam sea prism lantern reflection daily seed',
    cover: 'games/tideglass/assets/harbour.webp'
  },
  {
    id: 'last-train-home', title: 'Last Train Home', category: 'Strategy', kind: 'Simulation',
    description: 'Time the last trains to get more people home.',
    tags: 'trains train rail network simulation passengers timetable schedule ferry dispatch',
    cover: 'games/last-train-home/assets/night-platform.webp'
  },
  {
    id: 'alibi-bureau', title: 'Alibi Bureau', category: 'Mystery', kind: 'Detective',
    description: 'Find a missing tape by testing five alibis.',
    tags: 'detective deduction logic case radio evidence investigation seed',
    cover: 'games/alibi-bureau/assets/studio.webp'
  },
  {
    id: 'shadow-cabinet', title: 'Shadow Cabinet', category: 'Puzzles', kind: 'Spatial puzzle',
    description: 'Arrange wooden pieces to cast two shadows at once.',
    tags: 'wood shape blocks 3d projection silhouette lamp light seed',
    cover: 'covers/shadow-cabinet.jpg'
  }
];
if (typeof module !== 'undefined') module.exports = collection;
