# T46: Rift Descent step 6, price shrines

Needs: T43 done. Provisional: revisit this brief after T41 has been played.

Design background: `RIFT_DESCENT.md` and `RIFT_BRAINSTORM.md`. Where they differ from this brief, this brief wins. Build nothing that is not listed here. All numbers are starting points.

## Goal

Trade health, risk or pearls for stronger relics. Replaces the blood altar and hex rooms.

## Build

- Health: 25 to 40% max HP for the biome, never kills
- Risk: a curse for 2 rooms, or a jump in difficulty
- Pearl: 1 to 2 Rift Pearls (from secrets, curses, no-hit boss phases) for a relic with a drawback
- The price is shown before accepting
- Curses must not remove enemy tells or warning arrows

## Watch out

- Keep the code in `js/descent*.js` with small hooks elsewhere. Append to lists, never reorder.
- Other modes and the daily challenge must behave as before.
- `freeGeo` every removed mesh. Run randomness uses the run generator, not `srand`.
- Do not revert, stash or commit anything.

## Files

`js/descent*.js`, plus hooks where needed. Name every other file you touch in the report.

## Done when

- [ ] All three prices apply and expire correctly
- [ ] No console errors in a headless browser run through the new content, using an already installed browser

Feel and balance can only be judged by a person playing. Say so in the report.

## Added after T45

- Each biome is now a hub with wings (`js/descent-explore.js`); place shrines in it
- Fix the crash in `js/descent-omens.js` when the offer has too few omens left
- Make the vault ledge easier to reach (9 of 162 scripted grapple attempts succeeded)
