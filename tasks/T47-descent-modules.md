# T47: Rift Descent step 7, modules and gates

Needs: T45 done. Provisional: revisit this brief after T41 has been played.

Design background: `RIFT_DESCENT.md` and `RIFT_BRAINSTORM.md`. Where they differ from this brief, this brief wins. Build nothing that is not listed here. All numbers are starting points.

## Goal

Permanent unlocks that open new ways in earlier biomes.

## Build

- Heat Seal (lava channels), Cryo Piton (special crystal rings), Spore Filter (toxic curtains), one per boss beaten
- No swimming and no change to normal grapple, wallrun or double jump
- Saved in `S.rd`

## Watch out

- Keep the code in `js/descent*.js` with small hooks elsewhere. Append to lists, never reorder.
- Other modes and the daily challenge must behave as before.
- `freeGeo` every removed mesh. Run randomness uses the run generator, not `srand`.
- Do not revert, stash or commit anything.

## Files

`js/descent*.js`, plus hooks where needed. Name every other file you touch in the report.

## Done when

- [ ] Each module opens its gate and nothing else changes movement
- [ ] No console errors in a headless browser run through the new content, using an already installed browser

Feel and balance can only be judged by a person playing. Say so in the report.
