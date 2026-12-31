# Dino Island: design and build contract

**Why.** Asher (6, 1st grade) loves Pokemon, Minecraft, Zelda, Donkey Kong. Eric asked for a creative, highly interactive dinosaur module, like a modern game, built on real dinosaur learning material. Reading stays in it (this is a phonics game), but the hands are always busy.

**The loop.** Pick a real dig site -> **Dig** up 5 bones -> read each bone's tag -> **Lab**: snap the skeleton together, paint the dinosaur -> it comes ALIVE with a roar -> **Run** as that dinosaur with its own power -> it lives on **the Island** (feed, pet, play) and in the **Field guide** (real facts, how big, when, Fact or Fib).

12 real dinosaurs, 3 real dig sites (`app/content/dinos.js`). First site: Bone Creek with T. rex and Triceratops, so the first ten minutes give him a T. rex. A site opens when two dinosaurs of the one before are built.

## Rules for all code
- Offline, no libraries, no network. Older iPad Safari: no `.at()`, `structuredClone`, top-level await, `:has()`, no `ctx.roundRect`, no `ctx.filter`, no OffscreenCanvas, no lookbehind regex. Touch first (tap targets 56 px or more), keyboard too (arrows/WASD, space). Works at 1024x768 and 768x1024, not broken at 390x844.
- 60 fps on an old iPad: cache static layers in an offscreen `document.createElement("canvas")`, no shadowBlur in a frame loop, no per-frame allocation storms, cap particles.
- Kind always: a wrong tap never takes anything away, no dying, no game over, no timers that punish. A bump = a wobble and "Oops!" and he goes on.
- Few words on screen, big. Instructions are SHOWN (a moving hand/ghost, arrows) and spoken, first time only (`DinoS().tut.<screen>`).
- Sentences he is asked to READ must pass `Decode` at about level 3-6 (short vowels, sh/ch/th/ck, blends, silent e, ar/or/er). Sentences only SPOKEN to him can be richer.
- Every fixed spoken line goes through `DinoKit.say("...")` as a plain string from `WCV.dinos.lines`/`facts` or a literal in your module's exported `voiceLines()` array (we render a recorded clip for each). No spoken strings built from pieces; if a name is needed, have one full line per dinosaur. Keep lines short.
- Real science only. No people with dinosaurs in "facts"; T. rex eats meat; etc. Where scientists aren't sure (colour, sound), say so.
- `prefers-reduced-motion` (DinoKit.calm()): no screen shake or flashes.
- Each file is one classic script: a header comment in the house style, then ONE top-level `const DinoX=(()=>{...})();` (plus `Dino.screens.x={...}` registration). Nothing at load time may touch globals other than `WCV`, `Dino`, `DinoKit`, `DinoS`, `document`, `window` (the main game script loads AFTER these files; `Sound`, `Rest`, `Modes`, `state`, `Read`, `saverOn` exist at call time). It will later be pasted into `app/index.html`, so: no `</script`, no name clashes (prefix everything `Dino`), CSS class prefix `dn`.
- CSS: put your screen's CSS in `app/dino/<you>.css.txt`? No: export it as a string `css` on your object; DinoCSS is gathered in map.js. i.e. `return{css:"...", voiceLines:[...], ...}`.
- Clean up in unmount: loops, timers, listeners, music.
- Compact house style (dense lines are fine), comments say why.

## What exists: read `app/dino/kit.js`, `app/dino/hub.js`, `app/content/dinos.js` first
`Dino.go(screen,args)`, `Dino.screens`, `DinoS()` (save), `DinoKit.loop/ptr/parts/ask/say/sayWord/pay/readOne/calm/rnd/clamp/lerp/pick/ease`.

## File ownership (edit ONLY your own files)
| File | What | Exports |
|---|---|---|
| `content/dinos.js` | facts, foods, fibs, lines (content agent) | see below |
| `dino/art.js` | dinosaurs and their bones (art agent) | `DinoArt` |
| `dino/bugs.js` | the animals with no bones; it wraps `DinoArt`, so the screens need not know | `DinoBugs` |
| `dino/scene.js` | backgrounds, plants, props, food, eggs, tools (scene agent) | `DinoScene` |
| `dino/sfx.js` | roars, steps, tools, music (sound agent) | `DinoSfx` |
| `dino/dig.js` | screen `dig` | `DinoDig` |
| `dino/lab.js` | screen `lab` | `DinoLab` |
| `dino/run.js` | screen `run` | `DinoRun` |
| `dino/park.js` | screen `park` | `DinoPark` |
| `dino/book.js` | screens `book`, `fib` | `DinoBook` |
| `dino/map.js`, `kit.js`, `hub.js` | map screen, CSS, glue (lead) | `DinoMap` |
| `dino/track.js` | screen `track`, Track Detective (v10.22) | `DinoTrack` |
| `dino/nest.js` | screen `nest`, the nests of Egg Mountain (v10.36): save `DinoS().nest` | `DinoNest` |
| `dino/trek.js` | screen `trek`, the mammoth herd (v10.38): save `DinoS().trek` `{n, c}` | `DinoTrek` |
| `dino/night.js` | screen `night`, the lamp in the polar night (v10.39): save `DinoS().night` `{n, c}` | `DinoNight` |
| `dino/kit.js` spelling | `ask({kind:"tag"})` is spelled from sound tiles since v10.42; save `DinoS().spell` `{b, mix, done, last}`: the bone words' streaks and five of his valley words that change out | `DinoKit.wordFor`, `spelled`, `spellSave` |
| `dino/games.js` | screen `games`, the games hut (v10.43): `DinoGames.add({id,name,icon,sub,order,open,screen})`; a screen with `up:"games"` goes back to it | `DinoGames` |
| `dino/clue.js` | screen `clue`, Who is it? (v10.43): riddles made from the data; save `DinoS().clue` `{n, c}`. At level 8 and up (`DinoKit.hard()`) this game, beach, trek, night and swim use longer cards (v10.52) | `DinoClue` |
| `dino/name.js` | screen `name`, Say the big name (v10.44): the name's `syl` chunks put in order; save `DinoS().names` `{n, d}` | `DinoName` |
| `dino/diner.js` | screen `diner`, Dino Diner (v10.45): pick the dish that fits the animal's diet, then spell it with `DinoKit.spellWord(host,done,obj,art,line,key)`; save `DinoS().diner` `{n, s, f}` | `DinoDiner` |
| `dino/line.js` | screen `line`, Line them up (v10.46): order by `lengthM` or `mya`, then one question; save `DinoS().line` `{n}` | `DinoLine` |
| `dino/deep.js` | screen `deep` `{site, won}`, Deep Dig (v10.47): the fossils under each island; the digging is `dig` with `{id, deep: 0-2, site}`; save `DinoS().deep` `{<site>: {m, day, bones, finds}}` | `DinoDeep` |
| `dino/safari.js` | screen `safari` `{site, won}` (the album) and `{site, play}` (the camera), Photo Safari (v10.48): he reads which of six animals to snap; save `DinoS().safari` `{<site>: {m, day, pics}}` | `DinoSafari` |
| `dino/race.js` | screen `race` `{site, won}` (the start page) and `{site, id, run}` (the race), Big Race (v10.49): six reading questions, a boost for each right one; save `DinoS().race` `{<site>: {m, day, low}}` | `DinoRace` |
| `dino/radio.js` | screen `radio` `{}` (the reports) and `{site}` (one of them), Ranger Radio (v10.51): a report from `content/radio.js` read aloud three times against his own best time, then a question; save `DinoS().radio` `{r: {<site>: {n, day, best}}, log}` | `DinoRadio` |
| `dino/hall.js` | screen `hall`, his museum (v10.41): save `DinoS().hall` `{on, v}` | `DinoHall` |
| `dino/swim.js` | screen `swim`, the warm sea of the whales (v10.40): save `DinoS().sea` `{n, c}` | `DinoSwim` |
| `dino/beach.js` | screen `beach`, Mary Anning's treasure map (v10.37): save `DinoS().beach` `{n, c}` | `DinoBeach` |
| `dino/isle.js` | `DinoIsle.add({...})`: what the island word games share (screen, next question, help, finds, book, keyboard); the games are `dino/tar.js` (screen `tar`), `river.js` (`river`), `net.js` (`bugs`), `canyon.js` (`ghost`) (v10.54), `dive.js` (`order`), `bite.js` (`bite`), `glide.js` (`abc`), `giant.js` (`mean`) (v10.55), `tale.js`, `odd.js`, `mark.js`, `why.js`, `sort.js`, `spell.js`, `rhyme.js` (screens of the same names) (v10.56). Save `DinoS().isle[id]` | `DinoIsle` |
Tests: each screen has `tests/dino_<screen>_e2e.js` written with `tests/lib.js`.

Since v10.40 there are 80 animals and 20 sites; the four of Shell Bay have `kind:"reptile"` in `list`, the four of the Tar Pits and the four of the Frozen North `kind:"mammal"` and the four of Mud Pond `kind:"early"`, the four of Shark Cove `kind:"fish"`, the four of the Strange Sea `kind:"bug"` (no bones: drawn by `dino/bugs.js`, and `DinoKit.soft(d,line)` swaps a line about bones for one about pieces), and in the Bug Forest three land bugs (`kind:"bug"` without `swim`) and Hylonomus (`kind:"early"`), and in Ghost Ranch three more reptiles beside Coelophysis, and in the Snake Swamp two reptiles (Titanoboa is drawn with `snake:1`, no legs), Kelenken (`kind:"bird"`) and Paraceratherium (`kind:"mammal"`), each with its own age and place (never call any of them dinosaurs; Track Detective leaves them all out; mammals lay no eggs, and `wet` marks the two amphibians, whose soft eggs would have been in the water), a site younger than a million years says its age in words in `ago`, and `swim` (the sea run, the lagoon) or `live` (no egg) where it is so. To add a dinosaur or a site, give it an entry in every table keyed by id (`tests/dino_data.js` and the screen suites catch a missing one): `content/dinos.js`; `S`, `POWER` in art.js; `CALL`, `BODY` in sfx.js; `MOVE` in run.js; `SPLIT` in lab.js; `ME`, `SIZE`, `NAMES`, `BIG` in park.js; `LEN`, `TALL` in book.js; `CLUE`, `KIND`, `SIZE` in track.js. The map shows five sites a page (`PER`, `AT` in map.js; `DECO` and `LAND` are each site's own). A site also needs `WORLD`, `SITE` and the ground tables in scene.js, `PAL`, `FINDS` in dig.js, the colours in run.js, `SPOT`, `SKY` in book.js, and `AT`, `LAND` in map.js.

## Interfaces (fixed; the stubs in other files fill in as their owners work, so guard: if a function isn't there yet draw a plain placeholder)
**DinoArt**
- `DinoArt.draw(ctx,id,{x,y,h,t,pose,dir,paint,mood,alpha,speed})` draws the living dinosaur standing with its feet on (x,y), `h` = height in px of its hip-to-ground-scaled body box (so every species fits a box `h` tall and `DinoArt.aspect(id)*h` wide, centred on x). `t` seconds drives the animation. `pose`: `idle walk run eat roar sleep happy jump duck power hurt`. `dir` 1 faces right, -1 left. `paint` `{c:0-7 colour, p:0-3 pattern}`. 
- `DinoArt.aspect(id)`, `DinoArt.COLORS` (8 `{name,main,belly,dark}`), `DinoArt.PATTERNS` (`plain stripes spots bands`), `DinoArt.mouth(id,o)` -> `{x,y}` of the mouth for the same options (for feeding).
- `DinoArt.skeleton(ctx,id,{x,y,h,t,pose,dir,have:[words],ghost:bool,alpha,joint})` the same animal as bones, in the same pose and place as `draw`; `have` = which bone words are drawn solid; `ghost` draws the missing ones as a dashed outline.
- `DinoArt.bone(ctx,id,word,{x,y,size,rot,alpha,dirt})` one bone alone, centred, fitting in `size`. `DinoArt.bonePos(id,word,{x,y,h,dir})` -> `{x,y,rot,size}` where that bone sits in the skeleton.
- `DinoArt.svgBone(id,word)` / `DinoArt.img(id,{paint,size,skeleton,silhouette})` -> an `<img>`/canvas data URL string of HTML for sheets (cache it). 
- `DinoArt.silhouette(ctx,id,{x,y,h,dir,color})`.
**DinoScene**
- `DinoScene.site(ctx,siteId,W,H,{t,cam,ground})` parallax background of the site TODAY (badlands, red cliffs, foothills) for the dig; `DinoScene.world(ctx,siteId,W,H,{t,cam,ground,time:0-1})` the same place WHEN THE DINOSAURS LIVED (rivers, ferns, conifers, volcano) for run and park. `ground` = y of the ground line. Both cache their layers.
- `DinoScene.prop(ctx,name,{x,y,h,t})` feet at (x,y): `fern cycad conifer ginkgo horsetail log rock boulder egg eggcrack nest meat fish leaf berry flower bush puddle mud volcano bone crate tent jeep flag sign`.
- `DinoScene.tool(ctx,name,{x,y,size,rot})`: `pick brush radar plaster`. `DinoScene.dirt(ctx,W,H,siteId,layer)` fills a rock/sand texture (layer 0 top sand, 1 rock, 2 deep).
- `DinoScene.html(name,size)` -> `<img>` HTML for foods and props.
**DinoSfx**
- `DinoSfx.voice(id,mood)` each species' own call (`roar happy sleepy eat`), low booms and honks, soft and not scary; `DinoSfx.play(name)`: `brush pick ping pingnear bonefound snap plaster step bigstep jump land bonk whoosh munch splash egg spray pop sparkle levelup`; `DinoSfx.music(name)` (`dig lab run park map`, loops) and `DinoSfx.stop()`. Uses `Sound.ctx()`; quiet under the voice; never throws; parks when Rest/hidden.
**content**
- `facts[id]={read:"decodable sentence", tell:"spoken richer fact", more:[3 spoken facts], alive:"spoken line when it comes alive", lengthM, heightM, weightKg, mya, where, name_means, food:[prop names], src:["url"]}`
- `foods=[{w:"fern",art:"fern",kind:"plants",p:[...],t:n,look:[..]}...]`
- `fibs=[{id,say:"statement",ok:true|false,why:"spoken explanation",dino:id|null,src}]` 24+
- `lines={key:"spoken line"}` shared lines.
