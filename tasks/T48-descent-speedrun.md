# T48: Rift Descent step 8, speedrun

Needs: T44 done. Provisional: revisit this brief after T41 has been played.

Design background: `RIFT_DESCENT.md` and `RIFT_BRAINSTORM.md`. Where they differ from this brief, this brief wins. Build nothing that is not listed here. All numbers are starting points.

## Goal

Timed runs that are fair to compare.

## Build

- Fixed seed for rooms, drops and shop stock; combat randomness may still differ
- Real-time clock, splits per biome against your best, shareable seed code
- Ghost sampled at 4 Hz, stored in its own local storage key, not in `riftrun`
- Restart by holding a dedicated key
- No permanent HP or dash upgrades; modules all unlocked

## Watch out

- Keep the code in `js/descent*.js` with small hooks elsewhere. Append to lists, never reorder.
- Other modes and the daily challenge must behave as before.
- `freeGeo` every removed mesh. Run randomness uses the run generator, not `srand`.
- Do not revert, stash or commit anything.

## Files

`js/descent*.js`, plus hooks where needed. Name every other file you touch in the report.

## Done when

- [ ] The same seed gives the same rooms, drops and shops twice
- [ ] Best times and ghost survive a reload, and a full ghost stays well inside storage limits
- [ ] No console errors in a headless browser run through the new content, using an already installed browser

Feel and balance can only be judged by a person playing. Say so in the report.
