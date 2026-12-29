# T44: Rift Descent step 4, Frost and Mire

Needs: T43 done. Provisional: revisit this brief after T41 has been played.

Design background: `RIFT_DESCENT.md` and `RIFT_BRAINSTORM.md`. Where they differ from this brief, this brief wins. Build nothing that is not listed here. All numbers are starting points.

## Goal

Run variety: two more biomes and their bosses.

## Build

- Frost and Mire rooms, with the biome order rolled per run
- Enemies: Shard Lancer, Glacier Bulwark, Spore Mortar, Blight Swarmers
- Glass Matriarch (the real one has a frost ring, solid core and hum, not only a shadow) and Bog Leviathan (break 2 pylons to surface it)
- Room modifiers: low gravity, mirrored layout, volatile corpses
- 8 more relics from the tables; recolour any gold one

## Watch out

- New rooms and arenas follow "Room and map shape" in `RIFT_DESCENT.md`: no plain squares, varied props, height and scale.
- Keep the code in `js/descent*.js` with small hooks elsewhere. Append to lists, never reorder.
- Other modes and the daily challenge must behave as before.
- `freeGeo` every removed mesh. Run randomness uses the run generator, not `srand`.
- Do not revert, stash or commit anything.

## Files

`js/descent*.js`, plus hooks where needed. Name every other file you touch in the report.

## Done when

- [ ] A run crosses 3 biomes and both new bosses work
- [ ] Room changes do not hitch badly or leak geometry over a full run; report the measured load time
- [ ] No console errors in a headless browser run through the new content, using an already installed browser

Feel and balance can only be judged by a person playing. Say so in the report.
