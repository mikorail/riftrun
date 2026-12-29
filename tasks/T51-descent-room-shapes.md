# T51: Rift Descent rooms: shape, props, height, scale

Needs: T42 done.

## Goal

The three T41 rooms are flat squares with a few boxes. Rebuild them, and bring the boss arena up to the same standard if it is not, following "Room and map shape" in `RIFT_DESCENT.md`.

## Build

- Three clearly different outlines, none a plain square
- Each with at least 3 heights, two or more routes up, and one tall landmark
- Props from `js/props.js`, turned, flipped and scaled, placed with seeded randomness (`srng`), so a room looks the same each load
- Half-width may grow up to about 50 if fights still find the player quickly
- Door positions move as each shape needs

## Watch out

- `wallProbe` only checks 4 directions, so wallrun surfaces stay axis aligned
- Keep collision boxes simple; small decoration has none
- Enemies must reach the player: check bot pathing to every height they should reach, and never spawn inside geometry
- Gold stays reserved for parry
- Do not revert, stash or commit anything

## Files

`js/descent*.js`, `js/props.js` (new props only).

## Done when

- [ ] Screenshots of each room from the ground and from high up
- [ ] 200 seeded enemy spawns per room: none inside geometry, all with a path to the player
- [ ] A full run still finishes, with no console errors
- [ ] Room load time measured and reported

## Added from the T42 review

- Warden Forge: make the outline read as irregular from above and from the floor (tall masses that cut into the square, not only low blocks)
- Warden Forge: the boss must stand out from what is behind it. Use cooler, darker stone and fewer red surfaces near its height
- Warden Forge: the corner terraces must not be a safe place to sit out phase 2
- Keep every T42 behaviour: islands, lava heights, towers for the baited charge, boss pathing
