// These records also supply the categories and links for the offline catalogue.
const collection = [
  {
    id: 'orbit-post', title: 'Orbit Post', category: 'Arcade', kind: 'Physics',
    description: 'Send a letter through the pull of nearby planets.',
    tags: 'space gravity stars mail delivery flight aim launch trajectory',
    cover: 'covers/orbit-post.jpg', recent: true
  },
  {
    id: 'pocket-press', title: 'Pocket Press', category: 'Puzzles', kind: 'Word puzzle',
    description: 'Swap letters to fix a scrambled morning crossword.',
    tags: 'words letters newspaper crossword type clues daily seed',
    cover: 'covers/pocket-press.jpg', recent: true
  },
  {
    id: 'loop-garden', title: 'Loop Garden', category: 'Music', kind: 'Music maker',
    description: 'Plant a flower for every note and grow a looping tune.',
    tags: 'plants rhythm beats melody song sequencer creative instrument audio sound',
    cover: 'covers/loop-garden.jpg', recent: true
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
