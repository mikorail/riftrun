# T11: Map art for every other map

## Goal

The 26 arenas, Rift Valley and Blacksite each look like a place. Use the kit from T10. Read `tasks/T10-map-art-kit.md` first: its engine rules and "Don't change how the maps play" apply here in full, and so does `tasks/ART.md`.

## Build

### 1. A prop set and horizon per theme

Arenas share 10 themes, so dress the theme once and every map using it improves.

| Theme | Look | Add |
|---|---|---|
| desert | Dune outpost | palms, cloth shade, pots, dunes on the horizon, drifting sand |
| arctic | Research base | snow piles, icicles, antennas, snowmobile, glaciers, light snowfall |
| neon | City at night | glowing signs, holograms, vents, cables, skyline with lit windows |
| jungle | Overgrown ruins | large trees, vines, roots, mossy stone, ferns, fireflies |
| industrial | Factory | pipes, tanks, gantries, chimneys with smoke |
| canyon | Mining town | wooden supports, mine carts, rope bridges, mesas |
| lunar | Moon base | craters, domes, rover, solar panels, a planet in the sky |
| toxic | Chemical spill | leaking drums, glowing pools, warning signs, dead trees |
| ocean | Harbor rig | ropes, buoys, railings, nets, moving water, ships far off |
| volcanic | Lava field | basalt columns, glowing cracks, embers, erupting mountain far off |

Glowing pools and lava are looks only. They don't hurt anyone.

### 2. Make the shared layouts differ

There are 7 arena layouts used 26 times, so maps of the same layout feel alike. Give each layout a list of decoration spots, such as corners, wall middles, tower tops and gaps. Fill them from the theme's set using the map's own seed. Sand, snow or moss should gather at the foot of walls.

### 3. Rift Valley

Make each region recognizable from far away:

- **Citadel:** banners and a lit beacon at the top
- **Northgate:** streets, gardens, fences, porches
- **Harbor Yard:** detailed containers and cranes, with water along the edge
- **Silo Farm:** round silos, crop rows, tractor, windmill with turning blades
- **Quarry:** digger, conveyor, gravel heaps
- **Relay:** dishes and blinking lights
- **Pine Rows:** varied pines, log piles, campfire
- **Refinery:** round tanks, pipework, flare stack
- **Old Ruins:** broken columns, ivy, statues

Add furniture inside buildings: table, shelves, bed, rug. Keep doors and loot spots clear.

### 4. Blacksite

Snowy military base: glowing reactor core with pipes, bunks in the barracks, tools and lifts in the motor pool, wagons, shelves in cold storage, a dish on the comms tower, helicopter beside the pad, barriers and floodlights at the checkpoint. Mark each extraction point with lights and paint.

## Extra care on the large maps

- Small props need a distance limit. Group them by the same 80 m chunks as `mergeWorld` and hide groups beyond about 90 m.
- Use instanced meshes for things that repeat hundreds of times, such as grass.
- Weather is one particle group that follows the camera, at most 600 points. Respect the reduced-motion setting.

## Order

Work in four parts and report after each, so problems surface early: arenas' themes, layout decoration, Rift Valley, Blacksite.

## Files

`js/props.js`, `js/surfaces.js`, `js/world.js`, `js/maps-big.js`, `js/update.js` (moving scenery only)

## Done when

- [ ] One screenshot of each of the 28 maps, plus one per region on both large maps, in `tasks/reports/T11/`
- [ ] No two maps could be mistaken for each other in the screenshots
- [ ] Rift Valley with 20 bots is no more than 2 ms per frame slower than before
- [ ] Every loot spot, spawn point and extraction point is still clear
- [ ] Bots move as well as before on one map of each layout
- [ ] `renderer.info.memory` is steady after visiting ten maps
