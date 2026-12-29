# T43: Rift Descent step 3, market and souls

Needs: T42 and T49 done. Provisional: revisit this brief after T41 has been played.

Design background: `RIFT_DESCENT.md` and `RIFT_BRAINSTORM.md`. Where they differ from this brief, this brief wins. Build nothing that is not listed here. All numbers are starting points.

## Goal

Make a second run feel different from the first.

## Build

- Scrap drops and a market room: 3 relics, 1 element gun, tonic refill
- Field tonic on V: 2 charges, 45 HP over 1 s
- 4 more relics: Cinder Core, Rime Vial, Ash Funnel, Impact Plating
- Souls: win banks all; death banks 30% and leaves 70% at that room depth, lost if you die before reclaiming
- Unlocks menu: +15 max HP (3 ranks), third dash charge, third gun slot
- New save field `S.rd` with defaults in `core.js`; old saves must load

## Watch out

- Keep the code in `js/descent*.js` with small hooks elsewhere. Append to lists, never reorder.
- Other modes and the daily challenge must behave as before.
- `freeGeo` every removed mesh. Run randomness uses the run generator, not `srand`.
- Do not revert, stash or commit anything.

## Files

`js/descent*.js`, plus hooks where needed. Name every other file you touch in the report.

## Done when

- [ ] Souls bank, drop and reclaim as described and survive a reload
- [ ] An old save loads with nothing lost
- [ ] No console errors in a headless browser run through the new content, using an already installed browser

Feel and balance can only be judged by a person playing. Say so in the report.
