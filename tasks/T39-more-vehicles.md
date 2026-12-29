# T39: More vehicles

## Goal

Two more drivable vehicles on the large maps, continuing T30 (Dune Runner buggy, Ironclad tank, Volt Bike, Skiff hover transport). Original designs, no copied IP names or exact looks:

1. **A light attack aircraft** — faster and more fragile than the Skiff, actual forward flight (not just hover), a forward-fixed weapon (not a free-aim turret like the Ironclad).
2. **A heavy APC/troop carrier** — slower than the buggy, armored like the Ironclad but without its turret (a mounted forward or top gun is fine), built to soak hits and survive longer than any existing ground vehicle.

## Build

Follow the "Vehicle" recipe in `AGENTS.md`: add entries to `VEH`, a mesh branch each in `buildVehicleMesh` (`js/vehicles.js`), and spawn anchors in `VEH_SPAWNS` for large (`isBig()`) maps. Keep both out of `solids` and `nav.js`, same as T30's vehicles.

## Watch out

- Don't touch the 4 existing vehicles (Dune Runner, Ironclad, Volt Bike, Skiff) or their balance.
- The aircraft needs real flight controls distinct from the Skiff's hover band (check how the Skiff's altitude band works in `updatePlayerVehicle` before deciding how different flight should feel).
- Keep vehicles out of bot pathing exactly like T30 did — verify `js/nav.js`/`js/titan.js`/`js/titan-models.js` are untouched when you're done.

## Files

`js/vehicles.js`, `js/world.js` (spawn anchors), `index.html` (if a script tag changes, unlikely), `js/player.js`, `js/keys.js`, `js/input.js`, `js/combat.js`, `js/projectiles.js` (for the aircraft's weapon), `js/hud.js`, `js/map.js`, `AGENTS.md`

## Done when

- [ ] Both vehicles spawn on every large map and can be entered/exited
- [ ] Aircraft actually flies (gains/loses altitude under control, isn't just a renamed Skiff)
- [ ] APC is noticeably tankier than the buggy and Volt Bike
- [ ] Bots still path normally; vehicles don't appear in `solids` or block `nav.js`
- [ ] No existing vehicle changed
