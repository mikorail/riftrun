# T20: More melee weapons

## Goal

Four more melee weapons, each with a clearly different feel from the existing six.

## Names

No copyrighted character or franchise names in any text, tooltip or comment (not "One Punch Man", not a specific anime title). Mechanical inspiration is fine, the name isn't. Suggested names below, change them if something reads better.

## Build

Append to `MELEES` (after `Riot shield`):

- **Katana** (`n:'Katana'`): fast, long single-target reach, no multi-hit, a clean precise swing animation distinct from `Rift blade`'s arc.
- **Storm katana** (`n:'Storm katana'`): the energy-blade version. Same swing shape as the katana but glowing, leaves a longer motion trail (reuse the trail system `guns.js`/`effects.js` already has for `Plasma saber`), slightly slower, more damage.
- **Relic blade** (`n:'Relic blade'`): a ceremonial greatsword-styled weapon. Slow, two-handed swing, the single hardest-hitting melee weapon in the game, long reach, hits multiple targets in an arc like `Breach hammer` but with a wider sweep.
- **Overdrive gauntlet** (`n:'Overdrive gauntlet'`): a heavy armored glove. Very short range (closer than any existing melee), very slow swing (expect one swing every 1.5-2s), but it's the one melee weapon whose hit includes `tdmg` like a Titan-class weapon, so it can meaningfully hurt a Titan on foot, not just a pilot. Keep the number reasonable: enough to make anti-Titan melee viable, not enough to replace a bazooka as the obvious choice (compare against the existing Titan hull/TTK numbers from the T02 report before picking a value).

Each needs: a model in `buildBlade` (`guns.js`, reusing the shared primitives already used for the other six), a swing added to `updateVM` if its motion doesn't fit the existing shared swing poses, and (since T17) it's automatically available both as quick-melee and as a primary loadout slot with no extra work, as long as `buildBlade` handles its index.

## Watch out

- `MELEES` is append-only.
- `Overdrive gauntlet`'s Titan damage must go through the same `tdmg` path other melee-vs-Titan hits use (see `melee()` in `combat.js`), not a special case.
- Don't touch the existing six weapons' stats or models.

## Files

`js/weapons.js`, `js/guns.js`, `js/update.js`, `AGENTS.md`

## Done when

- [ ] All 4 new melee weapons selectable (quick-melee list and as a loadout slot), each visually and mechanically distinct
- [ ] Overdrive gauntlet deals real, but not absurd, damage to a Titan on foot
- [ ] Screenshots of all 4, in `tasks/reports/T20/`
- [ ] No existing melee weapon changed
