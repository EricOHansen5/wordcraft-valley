# More modes on every island: Deep Dig, Photo Safari, Big Race

**Why.** By 28 Dec 2026 Asher had built all 80 animals and won every star, ran with 69 of them only once, and had finished digging before spelling came to the dig (v10.42). Fifteen of the twenty islands had no game of their own. Eric asked for more modes on each island and approved this plan the same day.

## Goals
- Three new modes on **every** island, made of that island's own animals, place and words.
- Reasons to come back on another day; reading and spelling that follow his level up.

**Not goals:** new animals or sites; a one-off game for each island (later, maybe). **Never:** losing anything, timers that punish, closing something that was open.

## Approaches
1. **Three shared modes on all twenty (chosen).** Every island gains at once, and each mode is one engine to test.
2. A one-off game for each of the fifteen islands without one. More special, but they come one at a time and he would finish each quickly. Kept for later.
3. Only more levels in the four games of the games hut. Cheapest, but gives him no reason to go back to an island.

## His level, raised (asked for by Eric the same day)
He is getting ready for 2nd grade, so Auto now starts at level 8 for him (`settings.floor`, set once by save step 7, changed in Grown-up > Settings) and the 80 animal lines were rewritten for levels 8 to 11. New reading in the modes below is written for level 8 to 10.

## The levels, the same in all three modes
Bronze, silver, gold. An island's mode opens when its four animals are alive. **Silver and gold each open on a later day than the level before**, island by island. The day is the device's.

His level is `currentTier()`.

## 1. Deep Dig (`app/dino/deep.js`, and `dig.js` with `args.deep`)
- The dig he knows, deep under the island: darker, down a ladder, for one bronze, one silver and one gold fossil skeleton. They are the island's second, third and first animal, so the best-known one is gold.
- He spells a word for every bone. Some are the bone's own word and the rest are his:
  | | his own words | from | sounds that do not belong |
  |---|---|---|---|
  | Bronze | 2 of 5 | the changing mix (`spell.mix`) | 2 |
  | Silver | 3 of 5 | his level | 4 |
  | Gold | 4 of 5 | one level above him | 4 |
- The screen `deep {site}` shows the island's three fossils: a found one shines, says a fact and calls when tapped; the next one is a shape in the rock with a *Dig* button, or a moon until tomorrow.
- A button on each island's card leads there. When there is nothing left to dig and no star left to win, the map's arrow points to an island with a Deep Dig ready.
- The save: `DinoS().deep = {<site>: {m: fossils found 0-3, day: the last day one was finished, bones, finds}}`; `bones` is what he has of the next one, so leaving half way loses nothing.
- "Fossil", not "skeleton", in what is said: the animals of the Strange Sea and the bugs have no bones.

## 2. Photo Safari (`app/dino/safari.js`)
He reads a card ("Snap the big one by the pond."), finds that animal in the island's own old world and takes its picture. The pictures go in an album. Bronze: one thing to match. Silver: two. Gold: three, or a "not".
- Four things can be told of an animal: size, colour, what it does, what it is by. They belong to the scene, not to the species, so every card is true on every island and new each time. Red, green, blue and purple only: no animal has those as its second colour.
- For each part of a card there is an animal that fits all the others but not that one, so no part can be skipped.
- Each animal has its thing on its left, on one patch of ground, so "by the rocks" is never the neighbour's rocks.
- The save: `DinoS().safari = {<site>: {m, day, pics}}`; a picture is `animal|colour|size|act|place` and is drawn again from that.
- `DinoKit.medals(key, fix)` holds what the modes share: the levels, the days, what the map's arrow points to.

## 3. Big Race (`app/dino/race.js`)
He runs against the island's other three animals. A picture asks, he reads the banners, and the right word is a boost. A wrong one is only no boost. He always finishes.
- Rivals are passed at 2, 3 and 4 boosts of 6, so the place he sees while he runs is the place he gets.
- First place wins the island's next medal. Each race without one takes a boost off what the next race needs (`low`, at most 2).
- The save: `DinoS().race = {<site>: {m, day, low}}`.

## Left to the builder
The look of the cave, the metals and the album; the exact lines.
