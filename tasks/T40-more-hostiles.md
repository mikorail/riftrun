# T40: More roaming hostiles

## Goal

Two more roaming non-humanoid hostiles on the large maps, continuing T31's Rift Stalker (four-legged creature, aggroes on whoever's closest regardless of team). Original designs:

1. **A flying/hovering hostile** — ranged attacker, patrols above the ground, harder to hit from the ground than ground-bound enemies.
2. **A heavy ground hostile** — slow, tanky, short-range but hits hard; a real threat if it closes distance, easy to outrun if you don't let it.

## Build

Follow the "Roaming hostile" recipe in `AGENTS.md`: add entries to `HOSTILE_TYPES` and their merged non-humanoid mesh builders in `js/hostiles.js`, then place `[x, z, type]` patrol anchors in `HOSTILE_SPAWNS` (`js/world.js`) for large maps. Keep both out of `BOTK`/`BOTMIX` and `foesOf()`, same as the Rift Stalker, so existing bot/team logic stays untouched. `_scanHostileTarget` should treat these the same way it treats the Stalker (closest-with-LOS among players and bots, any team).

## Watch out

- Don't touch the existing Rift Stalker or its balance.
- The flying hostile needs genuine vertical movement patrol/attack behavior, not a ground creature floating at a fixed height.
- Keep both out of `solids`/`nav.js` exactly like the Stalker.

## Files

`js/hostiles.js`, `js/world.js`, `js/combat.js`, `js/projectiles.js` (if either uses a projectile attack), `js/update.js`, `js/runs.js`, `js/hud.js`, `index.html` (only if a script tag changes, unlikely), `AGENTS.md`

## Done when

- [ ] Both hostiles spawn and patrol on every large map
- [ ] Flying hostile actually moves in 3D (not fixed-height), and is meaningfully harder to hit than a ground target
- [ ] Heavy ground hostile is noticeably tankier/harder-hitting than the Rift Stalker
- [ ] Both aggro on whoever's closest with line of sight, players and bots, any team, like the Stalker does
- [ ] No existing hostile changed
