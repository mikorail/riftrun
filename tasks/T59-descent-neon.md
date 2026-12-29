# T59: Rift Descent Neon biome and the Signal Tyrant

Needs: T58 done.

Design background: `RIFT_DESCENT.md` and `RIFT_BRAINSTORM.md`. Where they differ from this brief, this brief wins. Build nothing that is not listed here. All numbers are starting points. No playtest first: the user chose to build.

## Goal

A fourth biome so runs differ more.

## Build

- A run uses 3 of the 4 biomes, in random order, so run length stays the same
- Neon: hub, two wings, market, vault, boss arena, like the other biomes
- Enemies: Pulse Striker (bouncing discs), Null Jammer (shields, EMP ring), Prism Walker (sweeping laser)
- Boss: Signal Tyrant. Discs and glaive rush; a blackout phase with no grapple or grenade that 2 parries end; laser walls and teleport slashes
- Module: Signal Key from the Tyrant, opening one gate in another biome's hub like the other modules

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

- [ ] All 4 biomes appear across seeds and every boss can be beaten by script
- [ ] The full run, speedrun determinism, souls piles and modules still work
- [ ] A smoke run and a headless browser run through the new content show no console errors, using an already installed browser

Feel and balance can only be judged by a person playing. Say so in the report.
