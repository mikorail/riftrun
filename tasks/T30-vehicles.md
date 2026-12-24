# T30: Drivable vehicles for the large maps

## Goal

A small set of drivable vehicles that spawn on the large maps (Rift Valley, Blacksite, T24's two new maps, T29's mega map) for faster rotation across the bigger distances. Four original vehicles, each filling a different niche — a light fast buggy, a slow armored tank, a quick two-wheeled bike, and a low-altitude hover transport — using original names and designs, not copies of any franchise's vehicles.

## Scoping note (read first, this is the real risk)

Vehicle physics, mounted-weapon aiming, and a third movement mode (driving vs. on-foot vs. Titan) touch a lot of systems at once. Keep each vehicle's behavior simple and arcade-feeling rather than simulation-accurate:
- **Buggy and bike**: ground vehicles. Steering + accel/brake, a simple suspension-free box/capsule following `solids` collision (reuse `moveEntity`'s approach from `physics.js`, don't write parallel collision code), can flip/get stuck but should self-right or let the driver bail out (exit key) if stuck.
- **Tank**: ground vehicle, slow, with a turret the driver or a second seat aims independently of the hull facing, one cannon-type weapon with a cooldown.
- **Hover transport**: flies at a fixed altitude band (e.g. 2-15 m), simple up/down + forward/strafe, no full 3D flight model — think "flying golf cart," not a flight sim. Can carry 1 pilot + passengers riding along (no separate weapon needed if that's simpler; say so in the report if cut).
- If full multi-seat (driver + gunner) turns out to be a bigger lift than expected, ship single-seat versions first and note multi-seat as not done, rather than leaving something half-wired.

## Build

1. **New file `js/vehicles.js`**: a `VEH` table (one entry per vehicle: name, hp, speed, turn rate, weapon if any, model builder), spawn points per big map (`VEHPTS`, similar shape to `lootPts`/`spawnPts`), enter/exit logic, and the per-frame drive update.
2. **Entering/exiting**: a prompt near a parked vehicle (reuse the existing prompt UI pattern from loot/takeLoot in `runs.js`), a key to enter/exit, player becomes a passenger of the vehicle mesh while driving (hide the normal first-person view, show a vehicle cockpit/view instead — can be simple, doesn't need full interior detail).
3. **Damage**: vehicles have their own hp pool, take damage from weapons/explosives like a lightweight Titan would, explode (reuse explosion FX patterns) and eject occupants on death. Occupants can still be shot directly if the vehicle is open-top (buggy, bike) but not if enclosed (tank) — similar idea to how a Titan protects its pilot.
4. **Bots**: bots do not need to drive vehicles in this pass (that's a much bigger AI lift) — say this explicitly as a scope cut, don't half-implement it. Bots should still be able to shoot at an occupied vehicle and take damage from one that hits them.
5. **Spawn placement**: a handful of each vehicle type per big map, placed in `VEHPTS` for Rift Valley, Blacksite, and T24's two maps at minimum; add T29's mega map too if T29 is done by the time this runs, otherwise just the other four and note it.
6. Models: simple blocky vehicle meshes in the existing low-poly art style, built the same way `guns.js`/`titan-models.js` build their meshes (merged boxes, shared materials, `wmat`/`surfTex` where it fits). Each of the 4 should be visually distinct at a glance.

## Watch out

- Don't let a parked or moving vehicle break bot pathing (`nav.js`) — either keep vehicles out of `solids`/pathing entirely (simplest, bots just treat them as decoration they can walk past) or exclude them from the static nav grid if they do block movement. Say which you picked.
- `frozen()` (T vs CT buy phase) should block entering a vehicle, same as it blocks other player actions.
- Don't touch Titan controls or systems; vehicles are a separate thing a pilot (not a Titan) uses.
- This only makes sense on `isBig()` maps — don't spawn vehicles on arenas or T vs CT maps.

## Files

`js/vehicles.js` (new), `js/world.js` (spawn point lists per map), `js/update.js` (drive-state branch in the main loop), `js/input.js`/`js/keys.js` (enter/exit and drive keys), `js/hud.js` (vehicle hp/speed HUD bit), `AGENTS.md` (new recipe + script table row)

## Done when

- [ ] All 4 vehicles spawn on at least Rift Valley and Blacksite, enter/exit works
- [ ] Each drives distinctly (buggy fast/light, tank slow/armored, bike fast/agile, hover transport flies in its altitude band)
- [ ] Vehicles take damage and are destroyable, occupants eject or die appropriately
- [ ] Bot pathing on affected maps still works with vehicles present
- [ ] No Titan system changed
