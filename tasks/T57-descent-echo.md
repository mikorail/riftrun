# T57: Rift Descent finale, the Echo

Needs: T56 done.

Design background: `RIFT_DESCENT.md` and `RIFT_BRAINSTORM.md`. Where they differ from this brief, this brief wins. Build nothing that is not listed here. All numbers are starting points. No playtest first: the user chose to build.

## Goal

A run ends with a fight against a copy of what you built.

## Build

- After the third boss (and after the Magpie if you went there), a finale door to the Echo. Beating it wins the run
- It copies only your gun and its element, your class movement, and up to 2 relic types that have a clear enemy version
- Phase 1: your gun and element. Phase 2 (66%): your second weapon and shield orbs. Phase 3 (33%): a shrinking ring and a last parry duel
- Its own arena. Readable tells; a silhouette that cannot be mistaken for a normal enemy
- Winning banks 350 souls

## Watch out

- Original names, shapes and art only.
- Keep the code in `js/descent*.js` with small hooks elsewhere. Append to lists, never reorder. Old saves must load.
- Gold stays reserved for parry tells.
- Speedrun (T48): everything a run rolls goes through `rdGen`. Other modes and the daily challenge behave as before.
- `freeGeo` every removed mesh. Rooms follow "Room and map shape": no plain square, varied props, at least 3 heights.
- Extend `tools/smoke.js` if its Descent run no longer reaches the end.
- Do not revert, stash or commit anything.

## Files

`js/descent*.js`, plus hooks where needed. Name every other file you touch in the report.

## Done when

- [ ] It works with every weapon the run can give you, including melee, thrown and strange guns
- [ ] The run can always be finished; speedrun records the finale split
- [ ] A smoke run and a headless browser run through the new content show no console errors, using an already installed browser

Feel and balance can only be judged by a person playing. Say so in the report.
