# T45: Rift Descent step 5, keys and secrets

Needs: T44 done. Provisional: revisit this brief after T41 has been played.

Design background: `RIFT_DESCENT.md` and `RIFT_BRAINSTORM.md`. Where they differ from this brief, this brief wins. Build nothing that is not listed here. All numbers are starting points.

## Goal

Metroid-like exploration without breaking the run loop.

## Build

- Each biome becomes a small hub: entry, 2 combat wings, 1 locked vault, 1 market or shrine, boss
- Rift Key from elites opens the vault
- Secrets: cracked wall, hidden grapple ledge, parried-bolt switch
- Map (M) shows found rooms and locked ways
- No required item can be missed: the boss is always reachable

## Watch out

- New rooms and arenas follow "Room and map shape" in `RIFT_DESCENT.md`: no plain squares, varied props, height and scale.
- Keep the code in `js/descent*.js` with small hooks elsewhere. Append to lists, never reorder.
- Other modes and the daily challenge must behave as before.
- `freeGeo` every removed mesh. Run randomness uses the run generator, not `srand`.
- Do not revert, stash or commit anything.

## Files

`js/descent*.js`, plus hooks where needed. Name every other file you touch in the report.

## Done when

- [ ] Backtracking inside a biome works and room state is kept
- [ ] A run can never soft-lock
- [ ] No console errors in a headless browser run through the new content, using an already installed browser

Feel and balance can only be judged by a person playing. Say so in the report.
