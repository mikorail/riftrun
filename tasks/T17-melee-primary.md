# T17: Melee as a primary weapon

## Goal

A melee weapon can be one of your loadout slots, switched to and swung the same way a gun is fired, not only reached through the separate quick-melee key.

## Now

Melee is always available, on its own key (`KeyZ`, or middle mouse): `melee()` in `js/input.js` swings whichever weapon `S.melee` picked, regardless of what gun you're holding. It is never one of the slots in `S.load`/`LO`/`WEAP`, and `switchWeapon`/number keys/the mouse wheel only ever land on guns.

## Build

- Let a loadout slot hold a melee weapon instead of a gun. Pick a simple, save-safe way to mark a slot as melee (for example a slot value that is a melee index tagged distinctly from a gun's catalog id, such as a negative or prefixed id) and keep every existing gun-only slot reading exactly as before, since `S.load` is part of saved settings.
- When the active weapon (`WEAP[P.wi]`, or whatever you choose to read it from) is a melee slot: left-click swings it (same swing as `melee()` already does), there is no ADS, no reload, no ammo count, and the HUD weapon readout shows the melee weapon's name and icon instead of ammo.
- Switching away (another number key, the wheel, picking up a weapon) must leave melee behavior exactly as it is in every other case: the existing quick-melee key keeps working no matter what's in your hands, for backstabs and Titan battery rips.
- The Loadout tab (`menu.js`) needs a way to put a melee weapon into a gun slot: reuse the existing melee list (`renderMelee`/`S.melee`) rather than building a second picker, and show it clearly as a loadout option, not just the always-available one.
- Don't change what any melee weapon does (damage, range, swing time, backstab multiplier) or how many loadout slots exist.

## Watch out

- `S.load` is saved under the `riftrun` local storage key. An old save's slots are all gun ids; they must still load exactly as a gun, with no migration needed, since nothing about their meaning changes.
- `rebuildGuns()`, `updateVM`'s per-weapon logic, and anything that assumes `WEAP[i]` is a gun object from `weapOf()` needs a melee-aware branch, not a crash.
- Bots don't use the player's loadout system; they're out of scope.
- `panelPick(n)` (perks, T vs CT shop) takes number keys before weapon switching. Don't change that order.

## Files

`js/core.js`, `js/models.js`, `js/input.js`, `js/update.js`, `js/hud.js`, `js/menu.js`, `AGENTS.md` (if the loadout recipe changes)

## Done when

- [ ] A melee weapon can be placed in any loadout slot and switched to like a gun
- [ ] Firing (left-click) swings it; there's no ADS, reload or ammo shown for it
- [ ] The quick-melee key and middle-click still work no matter what's equipped
- [ ] An old save with only gun ids in `S.load` still loads and plays exactly as before
- [ ] No melee weapon's own stats changed
