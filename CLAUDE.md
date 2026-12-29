# Wordcraft Valley

A phonics game for Asher (6). He loves Pokémon, Minecraft, Zelda and Donkey Kong. It runs on the home iPad as a home-screen app, served from the Synology NAS on the home network.

## Layout

| Path | What |
|---|---|
| `app/index.html` | **The game's code. This is the source of truth.** CSS, HTML and all the JS inline (~1.1 MB, ~16k lines). Its data comes from `app/art/` and `app/content/`, loaded by `<script src>` tags just before the game script. |
| `app/art/` | Picture data: `openmoji.js` (`WCV.openmoji`: `OM`, `OMV`, `OMW`, `OMX`, `OMY`, `OMN`, `OMB`; OpenMoji, CC BY-SA) and `fluent.js` (`WCV.fluent`, the `FLU` map; Fluent Emoji, MIT). ~1.2 MB of long lines: don't read them whole. |
| `app/content/` | Reading data: `words.js` (`WCV.words`: `WORDS` with the tricky-word checklist, `WORD_ART`, and `LOOKS`, the words whose pictures could be mistaken for each other), `books.js` (`WCV.books`: `BOOKS`, format described at the top), `sentences.js` (`WCV.sentences`: `SIGNS`, `QUEST_POOL`), `fluency.js` (`WCV.fluency`: the one-minute reading check's stories and the Hasbrouck & Tindal 2017 norms), `radio.js` (`WCV.radio`: the reports of Ranger Radio, one for each island), `wordwork.js` (`WCV.wordwork`: compound words, contractions, prefixes and suffixes, endings and homophones for the island word games). |
| `app/dino/` | **Dino Island's code**, the one game kept outside `index.html`: `kit.js` (`DinoKit`: canvas loop, `say`, `ask`), `hub.js` (`DinoS()` the save, `Dino.go(screen,args)`), `art.js` (`DinoArt`: dinosaurs, skeletons), `bugs.js` (`DinoBugs`: the animals with no bones, drawn through `DinoArt`), `scene.js` (`DinoScene`: places, props), `sfx.js` (`DinoSfx`), and a file per screen: `map dig lab run park book track nest beach trek night swim hall games clue name diner line deep safari race radio isle tar river net canyon`. Classic scripts loaded before the game script; its data is `app/content/dinos.js` (`WCV.dinos`). Design and contract: `docs/superpowers/specs/2026-12-24-dino-island-design.md`. |
| `app/sw.js` | Service worker for offline play. The shell cache (`SHELL`, keyed by `VERSION`) holds the page and every file in `art/`, `content/` and `dino/`, cache-only and replaced whole by each new version, fetched past the browser's HTTP cache (UPDATE in `index.html` checks for one and refreshes the page on Home; tested by `tests/update_e2e.js`); the voice clips use a separate persistent cache, `wcv-voice-2`. |
| `app/voice/` | Pre-rendered game voice: Kokoro "af_heart", MP3, 24 kHz mono. `index.json` maps normalized text to a file. |
| `app/manifest.webmanifest`, `app/icons/` | Files that make it installable as a home-screen app. |
| `desktop/` | **The Steam version**: an Electron app around the same `app/` folder, for any child, with nothing online. `main.js` (window, `app://game/`), `saves.js` (answers `/api/*` with files Steam Cloud can sync), `build.js` (Windows, Mac, Linux), `README.md`. The page sees it as `DESKTOP` (null everywhere else): text or behaviour that is only right for Asher, the iPad or the NAS needs a `DESKTOP` branch. Its own `package.json`; its tests are `desktop/test/` and `tests/desktop_e2e.js`. |
| `server/` | Node home server with no dependencies. It serves `app/` and handles backups (`/api/*`). Environment variables: `PORT DATA APP TOKEN KEEP`. |
| `tests/` | jsdom and Playwright tests. `npm test` runs them all, 4 at a time (`-j N` to change; two suites with the same fixed port never run together; a failed suite is retried once, alone, at the end; `tests/wip/` holds suites not yet green, which it skips) and starts the server itself for the sync, multi and voice tests. `tests/page.js` gives the jsdom suites the page with its data inlined (`html()`) and the suites with their own server `serveApp()`; `tests/lib.js` is the helper for new Playwright suites. |
| `tools/release.js` | Bumps `sw.js` VERSION. |
| `tools/progress.js` | Prints his progress from the home server's newest backup (`WCV_SERVER`, default `http://192.168.1.91:8088`; `--file` for a snapshot; `--json` for the state minus recordings). Use it to answer "how is he doing" before changing the game. |
| `tools/voice/` | Voice generator (`gen.py`, then `index.py`; `check.py` listens to the clips for a vowel in front of a word). `clips.py` holds what they share, with `REV`, which is part of every clip's file name. Its model files are not committed (see below). |
| `src/modules/` | Readable copies of the modules as they were inserted up to v9. **Reference only**: `app/index.html` may have moved on. |
| `src/history/` | The one-time Python patch scripts that built the file. They have hard-coded old paths and are **not re-runnable**; kept for history. |
| `docs/design.md` | Design doc covering every version (v1 → v9) and the "Still on the list" backlog. |

## Working in `app/index.html`
- The file is ~1.1 MB of code. **Don't read it whole.** Grep for a section banner, then read that range. (The long art lines are in `app/art/*.js`: don't read those whole either.) Main sections, in order:
  1. ART
  2. OPENMOJI CREATURE ART
  3. CONTENT
  4. STORAGE
  5. AUDIO / PHONICS / GAME VOICE
  6. STATE
  7. WORLD
  8. VEHICLES
  9. CRATE LOOP
  10. SIGNATURE MOVES
  11. GEM MINE
  12. SOUND SKILLS
  13. STORYBOOKS
  14. VALLEY ADVENTURE
  15. WORD WILDS
  16. DECODE
  17. SHARED READING CHALLENGES
  18. MY OWN BOOK
  19. WRITE IT
  20. ANIMAL CARE
  21. RACES
  22. HOME-SERVER BACKUP
  23. 7c–7p extras
  24. LEVELS, UPGRADES
  25. PARENT MODE
  26. BOOT
- **The game opens on Home** (HOME, after MODES): an under-the-sea start screen with the buddy's suggestion and a tile per game. **A new game is one `Games.add({id, name, icon, order, show, badge, suggest, open})` call where its code lives** (GAMES); Home draws its tiles from `Games.list()`, so neither Home nor the valley changes. Closing a game returns to Home unless he chose the valley. Tests: pages from the test server start in the valley (`window.WCV_START`); `launch({home:true})` starts on Home; a game's old button id is its Home tile, tapped with `tile(page, "#mineBtn")` from `tests/lib.js`.
- **Data lives in `app/art/` and `app/content/`.** Each file is a classic script (not a module) that sets one property: `"use strict";window.WCV=window.WCV||{};WCV.books=[...];`. In `index.html` each moved constant is one line where it used to be (`const BOOKS=WCV.books;`), so the code uses `BOOKS`, `WORDS`, `WORD_ART`, `SIGNS`, `QUEST_POOL`, `OM`…`OMB` and `FLU` as before. Keep these files plain data and ASCII only (write anything else as a Unicode escape). To add a data file: add its `<script src>` before the game script, add its name to `DATA_SETS` (the "files did not load" guard at the top of the game script), and add it to `SHELL` in `sw.js`. `tests/version_check.js` checks the page and `SHELL` agree.
- Key globals:
  - `state` (the whole save), `save()`, `renderHUD()`, `toast()`, `WCV` (the data sets)
  - `Sound.speak / Sound.sfx / Sound.ctx()`, `VoicePack`
  - `allWords()`, `currentTier()`, `drawWord()`, `drawThing()`, `WORD_ART`
  - `Read.pic / Read.wordPick`
  - `Adv.hookCrit / hookVeh / redraw`, `Quests.hit()`
  - `Games.add / list / open`, `Home.show / valley / home`
- Saves live in IndexedDB `wordcraft-valley` v2 (stores `kv` and `blobs`). **Never break old saves.** Add fields with defaults and don't rename existing ones.
- Tests find answers through `host.dataset.ans` / `dataset.tiles`. Keep those attributes on answer hosts.

## Rules
- **Offline-first and self-contained.** No CDN, no npm runtime dependencies, no network calls except to the home server (`/api/*`) and `voice/`.
- **Older iPad Safari.** Avoid `.at()`, `structuredClone`, top-level await and CSS `:has()`. Test touch as well as keyboard (WASD/arrows and space).
- **Audience is a 6-year-old.** Feedback is always kind; a wrong answer never takes anything away (e.g. "no boost this time"). Sentences in books (`app/content/books.js`) must be decodable at their level: run the decode check in the DECODE section.
- **Voice.** Spoken lines are played from `app/voice/` when the exact text (or a few whole indexed pieces) exists; otherwise the device voice is used. A new fixed line should get a clip:
  1. Run `npm run voice:extract`. It reads the game and adds every missing fixed line to `tools/voice/voice_texts.json`; a line built at run time from a variable has to be added by hand.
  2. In `tools/voice`, run `python gen.py 0 1` and then `python index.py`.
  - Clips are cached for good (the server sends them as immutable), so never re-render a clip under its old name. To change how clips are made, bump `REV` in `tools/voice/clips.py`, re-render them all, run `python check.py`, and move `VOICE` in `app/sw.js` and `VOICE_SINCE` in `app/index.html` on.
- Art: OpenMoji (CC BY-SA) and Fluent Emoji (MIT) are in `app/art/`. Keep the attributions in Parent mode → About.

## Workflow for any change
1. Edit `app/index.html`, `app/art/` or `app/content/` (and `server/` if needed).
2. Run `npm test`. All suites must print PASS. It is one process that ends with one line ("all passed" or "N test file(s) failed"): run it as is, not split into shards.
   - Playwright needs Chromium: run `npx playwright install chromium`, or set `CHROMIUM=/path/to/chromium`.
   - Run one suite with `node tests/run-all.js mine9`.
3. Run `npm run release` to bump the service-worker VERSION whenever anything in `app/` changes. The iPad only updates when this changes.
4. Add a short section to `docs/design.md` for anything a parent would notice.
5. Commit, then push to `main`.

## Run locally
`npm install`, then `npm run serve`, then open http://localhost:8088.

## Deploy (Synology)
The NAS has a clone of this repo at `/volume2/docker/wordcraft`, in the `docker` share beside the Container Manager project's `compose.yaml` (moved there on 20 Oct 2026 from `/volume1/docker_1`, an orphaned folder DSM left after a share-name clash; check the path before quoting one). Container Manager runs `server/docker-compose.yml`, which mounts `../app` read-only and `./data` for backups.

To update: a DSM Task Scheduler job ("wordcraft pull", id 10) pulls `main` every 15 minutes all day (repeat until 23:45) with `/var/packages/Git/target/bin/git -c safe.directory=/volume2/docker/wordcraft -C /volume2/docker/wordcraft pull -q` (the folder's owner is not root, so git needs safe.directory; each run's output is saved in `/volume2/docker/synoscheduler/10/<run>/output.log`, readable over SSH; empty = a good run). After a push, check `curl -s http://192.168.1.91:8088/sw.js | grep VERSION`. SSH: `ssh synologynas` (port 55, user eohansen, no sudo for the agent; the clone is root-only). A container restart isn't needed for `app/` changes. When `server/` changes, say so in the release notes: the project needs Action → Build in Container Manager (the project's compose was pasted with absolute paths; the current one is in `server/README.md`, "The listener").

HTTPS (needed for the home-screen app, offline play and the microphone) comes from `tailscale serve --bg 8088` on the NAS; the iPad runs the game from the `https://<nas>.<tailnet>.ts.net` address and backs up to it. Progress data is readable from this PC with `node tools/progress.js`.

## Voice generator setup (only when adding lines)
```
cd tools/voice && pip install kokoro-onnx soundfile
# download kokoro-v1.0.onnx and voices-v1.0.bin from github.com/thewh1teagle/kokoro-onnx releases into this folder
python gen.py 0 1 && python index.py   # gen.py takes <part> <parts> to split the work across machines; needs ffmpeg on PATH for mp3
```
