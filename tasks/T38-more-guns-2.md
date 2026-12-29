# T38: More gun archetypes

## Goal

More weapon variety, continuing T19. Add 3-4 new gun archetypes not already covered by the 25 in `ARCH` (rifle, pistol, smg, shotgun, lmg, dmr, sniper, energy, compact, sawnoff, launcher, flame, minigun, crossbow, sniperL, lightning, ice, minegun, plus the originals). Suggestions, pick what's distinct and fun, not all mandatory:

- **Railgun**: single heavy charged shot, long charge-up, pierces one target to hit whoever's behind them, very long range.
- **Burst rifle**: 3-round burst per trigger pull, tight pattern, mid-range.
- **Revolver**: slow-firing high-damage sidearm, small mag, fast reload, rewards accuracy.
- **Auto-shotgun**: shotgun that doesn't need a pump between shots, lower per-shot damage than the existing shotgun to balance it.

Use your judgment on the exact 3-4 if these don't all pan out well in the model — the goal is meaningfully distinct feel from the 25 that exist, not a specific list.

## Build

Follow the "Weapon type" recipe in `AGENTS.md` exactly for each: append to `ARCH` with `rvert`/`rhoriz`/`pattern`, add to `alts`/`stk` in `js/weapons.js`, `GUNICON`/`ICON` in `js/badges.js`, `sfx` in `SFX` (`js/audio.js`). A pierce effect (railgun) needs its own hit-handling in `js/combat.js`'s firing path — check how existing hitscan weapons resolve a single target and extend it to continue past the first hit.

## Watch out

- `ARCH` is append-only — check the live end of the list.
- Catalog ids (`c...`) are generated from `ARCH`'s order; don't touch anything before your append.
- Don't touch `MAKERS` or `PALS` length.
- Give each new weapon a real icon silhouette in `ICON`, not a reused one.

## Files

`js/weapons.js`, `js/audio.js`, `js/badges.js`, `js/guns.js`, `js/combat.js`, `js/hud.js`, `js/effects.js` (only if a new projectile/pierce visual is needed), `js/bots.js` (so bots can use the new types sensibly), `AGENTS.md`

## Done when

- [ ] Each new archetype fires, reloads, and sounds distinct from existing ones
- [ ] Each has a correct icon in the HUD and loadout screen
- [ ] Railgun (if built) actually pierces and can hit two targets in a line
- [ ] Bots can be given these weapons and use them without errors
- [ ] `ARCH`/`CAT` append-only, no existing weapon changed
