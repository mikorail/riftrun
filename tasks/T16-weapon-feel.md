# T16: Recoil, spray patterns, and an energy weapon

## Goal

Firing a gun has weight: each shot kicks the camera and nudges the actual bullet, and a sustained burst climbs along a pattern you can learn and pull down against, like a real spray. A new energy weapon type uses heat instead of a magazine.

## Now

`P.kick` is the whole of recoil: `combat.js` adds `w.kick` to it per shot, `update.js` decays it (`P.kick*=Math.exp(-dt*9)`) and only pitches the camera (`update.js`'s `camera.rotation.set(P.pitch+P.kick,...)`). It never moves the actual fire direction, which is a fresh random cone (`w.spread`) every shot. There is no pattern, no horizontal kick, and no memory between shots.

## Build

### 1. Real recoil

- Give each `ARCH` entry a `rvert` (vertical kick per shot) and `rhoriz` (max horizontal kick per shot, signed, used inside a pattern). Derive sane starting values from each weapon's existing `kick`, don't invent wildly different ones, and don't change `dmg`, `rate`, `mag` or any other balance number.
- Track consecutive shots in `P.spray` (count) and `P.sprayT` (time of last shot). Reset `P.spray` to 0 if more than ~0.35s passes without firing, on reload, and on weapon switch.
- A shot's actual fire direction (the one hit detection uses, not just `w.spread`'s random cone) gets a pitch-up and left/right offset read from the pattern (below) at index `P.spray`, scaled by `1-perk/stock reductions` the same way `spread` already is. `w.spread`'s randomness stays on top of the pattern, it doesn't replace it.
- `P.kick` still drives the camera punch, but now its target each shot is the pattern's vertical offset at that index (plus a little jitter), so what you see matches what the gun actually does.
- Pulling the mouse down while firing should fight the climb, the way players expect: don't fully reset the pattern from mouse movement, real recoil control isn't in scope, but don't make the pattern so strong that it's impossible to track with normal aim correction either.

### 2. Spray patterns

- Each `ARCH` entry gets a `pattern`: a short list of `[dx,dy]` steps (8 to 14 entries is plenty), climbing mostly straight up for the first few shots then drifting left or right, scaled by `rvert`/`rhoriz`. Hand weapons (pistols, revolver) can have a short or empty pattern. Automatics and the LMG should have the most distinctive climbs. Burst rifle's pattern applies within a burst, not across separate trigger pulls.
- Past the pattern's length, keep applying its last step (don't go back to 0, and don't throw).
- ADS (`P.ads`) tightens the pattern the same proportion it already tightens `spread`.

### 3. Energy weapon

- Append one new `ARCH` entry: an energy rifle or pulse weapon. Give it `energy:1` and a `heat` field instead of relying on `mag`/`rel`. It has no reload: `P.ammo[i]` for this weapon represents heat (0 empty bar to full), rising per shot and draining back down over time when not firing, same rhythm as a normal reload speed-wise. Firing while fully overheated is blocked, like firing with an empty mag.
- Give it either a fast energy bolt (reuse `PROJ`, a cheap addition there) or a true hitscan beam with its own short-lived tracer visual; either is fine as long as it looks and sounds distinct from the ballistic weapons (charged capacitor whine, not a gunshot bang).
- It still needs a `pattern`/`rvert`/`rhoriz` like every other gun from part 1, a `GUNICON` entry, a place in `alts`/`stk` (`weapons.js`'s catalog generator), an `SFX` entry, and a model from `buildGun` in `guns.js` reusing its existing geometry helpers (coils, vents, a glowing core instead of a barrel bore) at the same draw-call budget as the other weapons. Don't invent a new model-building system for it.
- HUD ammo readout (`hud.js`) should show the heat bar sensibly (full = ready, not full = empty) rather than a mag count that means nothing here.

## Watch out

- `ARCH` is append-only: add the energy weapon at the end, after `chain`. Every existing archetype needs `pattern`/`rvert`/`rhoriz` too (derive them, don't skip old guns), but don't touch `id`, `dmg`, `rate`, `mag`, `head`, `tdmg` or anything else already there.
- Bots fire through the same weapons. Decide once whether bots follow the pattern too (probably yes, it's more interesting) or shoot straight (simpler); say which you picked and why in the report. Either way bots must not become unfairly accurate or unfairly weak.
- Titans' guns (`titan-models.js`, `js/titan.js`) are a separate system from `ARCH` and are out of scope here.
- Recoil must never move the camera or fire direction when `frozen()` (T vs CT buy phase) or while piloting a Titan.

## Files

`js/weapons.js`, `js/combat.js`, `js/update.js`, `js/player.js`, `js/badges.js`, `js/audio.js`, `js/guns.js`, `js/hud.js`, `js/projectiles.js` (only if the energy weapon uses a projectile), `AGENTS.md` (the Weapon type recipe, if the steps change)

## Done when

- [ ] Firing any automatic weapon climbs a visible, repeatable pattern, which resets after a pause in firing
- [ ] The pattern actually moves where shots land, not just the camera
- [ ] ADS tightens the pattern, matching how it tightens spread
- [ ] The energy weapon fires, heats up, blocks firing when full, and cools back down; its HUD reads as heat, not ammo
- [ ] It has its own icon, sound and 3D model at the normal draw-call budget
- [ ] No existing weapon's damage, fire rate, magazine size or reload time changed
- [ ] Bots using the affected weapons still fight competently
