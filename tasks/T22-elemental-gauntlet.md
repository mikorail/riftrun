# T22: Elemental gauntlets

## Goal

A loadout option that replaces a gun with a pair of magic-looking gauntlets: left click throws fire, right click throws ice, middle click does something else entirely. No ammo, no reload, cooldown-based like a power.

## Build

This is closer to T17's melee-as-a-primary-weapon than to a normal gun: it occupies a loadout slot (same `'m...'`-style save-safe id scheme, pick a new prefix like `'g0'` so it can never collide with gun or melee ids) and, once equipped, remaps the three mouse buttons:

- **Left click — Fire bolt.** A fast projectile (new `PROJ` entry) that deals direct damage and briefly ignites the target (reuse the fire/burn mechanics already in `projectiles.js` for flame weapons and Ember's Titan core, don't invent a second burn system). Short cooldown, not a full-auto spam weapon.
- **Right click — Frost bolt.** Deals less direct damage but slows the target's move speed for a couple of seconds (a new, small, stacking-safe slow effect — check how `silT`/`blind`/existing crowd control fields are read by `foesOf`/bot AI before adding another one, and reuse that pattern instead of a bespoke system).
- **Middle click — a third ability on its own longer cooldown**, your call on specifics (a short-range elemental burst, a self-buff, a combo-reset) as long as it's clearly different from the other two and not strictly better than both, and doesn't duplicate an existing power from `POWERS`.

Visuals: a pair of glove/gauntlet meshes in `guns.js`/`pilots.js` (reuse the hand-building code from T18 as a base rather than starting over) with glowing fire/ice colored accents, small particle effects on each cast (reuse `effects.js`'s existing emitter helpers).

## Watch out

- Every place that reads `WEAP[i]`'s gun-only fields (`w.energy`, `w.pattern`, `w.zoom`, etc., same list T17's `weapOf` had to handle for melee) needs this to not crash. Follow T17's approach: synthesize a safe WEAP-shaped object for the gauntlet slot rather than adding `if` checks everywhere.
- The three abilities need their own key/button wiring distinct from normal `fire()`/ADS/reload, since none of those concepts apply here.
- Don't let this interact with T16's recoil/spray system; it has none.
- Balance the damage output against existing guns' DPS and against T16's energy weapon, not in isolation.

## Files

`js/core.js`, `js/models.js`, `js/combat.js`, `js/update.js`, `js/input.js`, `js/guns.js`, `js/effects.js`, `js/projectiles.js`, `js/hud.js`, `js/menu.js`, `js/badges.js`, `js/audio.js`, `AGENTS.md`

## Done when

- [ ] Can be equipped in a loadout slot and switched to like any other weapon
- [ ] All three mouse buttons do something distinct, each on its own cooldown, visible in the HUD
- [ ] The slow effect from frost bolt is readable by bot AI the same way other crowd control is
- [ ] An old save with no gauntlet never has one equipped by default
- [ ] Screenshots of the gauntlet equipped and of each of its three effects landing, in `tasks/reports/T22/`
