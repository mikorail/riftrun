# T42: Rift Descent step 2, Furnace Warden

Needs: T41 done. Provisional: revisit this brief after T41 has been played.

Design background: `RIFT_DESCENT.md` and `RIFT_BRAINSTORM.md`. Where they differ from this brief, this brief wins. Build nothing that is not listed here. All numbers are starting points.

## Goal

One full Cinder biome that ends in a boss.

## Build

- Furnace Warden boss room (half-width 46, 4 grapple points, axis-aligned walls), new file `js/descent-boss.js`
  - 100 to 66% HP: parriable triple slag shot, hammer cleave with 0.7 s tell
  - 66 to 33%: lava rises for 16 s after a 3 s siren; fight from raised islands, back vents take 2x
  - Below 33%: low permanent lava, a parriable charge that can be baited into a pillar, 2 drones
- Stagger bar: full gives a 3 s opening at 1.6x damage
- Weak points need an extra hitbox list, since bots only have head and body
- Enemies: Slag Lobber (arcing mortar, short lava puddle) and Vent Drone (flyer). No ground enemies in rising lava
- Elements Flare and Rime with the Shatter combo; gun traits Quick Snap, Twin-Tap, Executioner, Volatile, kept on the run's guns only
- Biome becomes 7 rooms: fight, door, fight, door, market placeholder, door, boss

## Watch out

- Keep the code in `js/descent*.js` with small hooks elsewhere. Append to lists, never reorder.
- Other modes and the daily challenge must behave as before.
- `freeGeo` every removed mesh. Run randomness uses the run generator, not `srand`.
- Do not revert, stash or commit anything.

## Files

`js/descent*.js`, plus hooks where needed. Name every other file you touch in the report.

## Done when

- [ ] All three phases play and the boss can be killed with every pilot class
- [ ] Back vents, stagger, Shatter and the 4 traits work
- [ ] No console errors in a headless browser run through the new content, using an already installed browser

Feel and balance can only be judged by a person playing. Say so in the report.
