# Pocket Arcade

<p>
  <img width="24%" src="dist/covers/neon-paws.jpg" alt="An orange tabby in glowing headphones mixing music above the Tokyo skyline">
  <img width="24%" src="dist/covers/summit-snacks.jpg" alt="A red panda holding up wild strawberries on a mountain trail">
  <img width="24%" src="dist/covers/sundown-keys.jpg" alt="A courier watching an orange coupe cruise past palm trees at sunset">
  <img width="24%" src="dist/covers/puffin-putt.jpg" alt="A puffin in a green cap lining up a putt beside the sea">
</p>

Seventeen browser games and a music maker. [Download all 18 titles](https://github.com/FengyanWong/pocket-arcade/archive/refs/heads/main.zip), extract the archive and open [dist/index.html](dist/index.html). The library, games, fonts, artwork and audio work offline.

Choose a category or press **/** to search. Type **new** to see the four latest games. Click a cover to start. Use the hearts to build a list of favourites, then choose **Surprise me** to play a random title from the current selection. Select **Collection** or the game’s header logo to get back.

## Browse the projects

Each project has a separate repository and test suite. Follow a project name for its source, controls and tests.

| Category | Project | What to try |
| --- | --- | --- |
| Music | [Neon Paws](https://github.com/FengyanWong/neon-paws) | Join a rooftop cat DJ and tap four lanes to three original synth tracks. Learn the beats in practice mode, then build a combo. |
| Music | [Echo Aviary](https://github.com/FengyanWong/echo-aviary) | Repeat an eight-round birdsong from memory, or improvise in free play. |
| Music | [Loop Garden](https://github.com/FengyanWong/loop-garden) | Plant a melody, layer percussion and export a seamless WAV file. |
| Strategy | [Summit Snacks](https://github.com/FengyanWong/summit-snacks) | Guide a red panda up three alpine trails. Assign dice to hike, forage and take shelter. Reach the summit in seven days. |
| Strategy | [Pearl Drift](https://github.com/FengyanWong/pearl-drift) | Go deeper for double treasure or surface before the same creature appears twice. You get one sonar scan on each of three dives. |
| Strategy | [Honeycomb Hills](https://github.com/FengyanWong/honeycomb-hills) | Place flowers and hives to make the most honey in sixteen turns. |
| Strategy | [Last Train Home](https://github.com/FengyanWong/last-train-home) | Hold or dispatch trains, then rewind to see who made their connection. |
| Arcade | [Sundown Keys](https://github.com/FengyanWong/sundown-keys) | Tune in to the radio and use the map to find eight hidden cassette tapes as you walk or drive around a coastal city. Requires WebGL. |
| Arcade | [Puffin Putt](https://github.com/FengyanWong/puffin-putt) | Play nine coastal mini-golf holes. Bank the ball off the rails to collect golden feathers and beat par. |
| Arcade | [Bento Bay](https://github.com/FengyanWong/bento-bay) | Match the pictures to pack eight bento orders for animal commuters. Play at your own pace or try the timed daily ferry rush. |
| Arcade | [Switchback Run](https://github.com/FengyanWong/switchback-run) | Race through three slalom courses at different times of day. |
| Arcade | [Orbit Post](https://github.com/FengyanWong/orbit-post) | Send interplanetary mail and collect a star on each of 12 routes. |
| Puzzles | [Glowcap Grove](https://github.com/FengyanWong/glowcap-grove) | Guide a firefly over each mushroom exactly once and finish at the moonflower. Try 18 trails and a daily puzzle. |
| Puzzles | [Pocket Press](https://github.com/FengyanWong/pocket-press) | Swap the misplaced letters in a newspaper crossword. Try the daily edition. |
| Puzzles | [Shadow Cabinet](https://github.com/FengyanWong/shadow-cabinet) | Assemble wooden shapes to match two silhouettes at once. |
| Puzzles | [Tideglass](https://github.com/FengyanWong/tideglass) | Route a beam through mirrors and prisms to light every lighthouse. |
| Mystery | [The Thirteenth Room](https://github.com/FengyanWong/the-thirteenth-room) | Compare guest reports to find a ghost at the Hôtel Belle Lune. |
| Mystery | [Alibi Bureau](https://github.com/FengyanWong/alibi-bureau) | Use witness interviews and records from a radio station to prove an accusation. |

## Find them on GitHub

Search for [`user:FengyanWong topic:fengyanwong-arcade`](https://github.com/search?q=user%3AFengyanWong+topic%3Afengyanwong-arcade&type=repositories) for the whole collection. Add [`topic:puzzle-game`](https://github.com/search?q=user%3AFengyanWong+topic%3Afengyanwong-arcade+topic%3Apuzzle-game&type=repositories) for just the puzzle games.

## Local use

Progress and favourites stay in the current browser when local storage is available. Saves from other domains are separate. To run the library on a local server, use the following command at the repository root and visit [the library](http://127.0.0.1:8000/).

```sh
python3 -m http.server 8000 --bind 127.0.0.1 --directory dist
```

The launcher ships with playable snapshots in [dist/games](dist/games). Each bundled page has a return link to the library. [releases.json](releases.json) records the source repositories, exact commits and SHA-256 hashes of the bundled files. The originals remain independently playable.

Run `node verify.cjs` with Node.js 18 or newer to verify the catalogue, artwork, local references, scripts and bundled files. No package installation is required.

The launcher uses [DM Sans](dist/dm-sans-license.txt). The fifteen illustrations in [dist/covers](dist/covers) were made with ImageGen. The other covers come from their respective games.
