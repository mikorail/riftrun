# T58: Rift Descent events

Needs: T57 done.

Design background: `RIFT_DESCENT.md` and `RIFT_BRAINSTORM.md`. Where they differ from this brief, this brief wins. Build nothing that is not listed here. All numbers are starting points. No playtest first: the user chose to build.

## Goal

Some rooms offer something other than a fight.

## Build

- About one event per biome, rolled by `rdGen`, optional, shown on the hub map
- Rival Pilot: a bot using two of your relics; beat it for a relic
- Courier: a fleeing loot carrier, 20 s to catch it
- Wager: a no-hit or melee-only fight for double reward
- Blackout: a fight lit only by muzzle flashes and tells
- Wandering Tinker: move a trait from one gun to another for scrap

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

- [ ] Each event can be forced and finished, failed or walked away from without blocking the run
- [ ] Lights, fog and prices are restored after each
- [ ] A smoke run and a headless browser run through the new content show no console errors, using an already installed browser

Feel and balance can only be judged by a person playing. Say so in the report.
