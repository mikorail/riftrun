# T37: Two more large maps

## Goal

Two more large maps, same scale class and spirit as T24/T32/T33/T34: huge, dense, varied, with real verticality — not arena-style, not boxy like Blacksite. Cover two settings the existing 8 big maps (Rift Valley, Blacksite, Neon Sprawl, Sunspire, Crossreach, Permafrost, Mirewood, Heartland) don't have yet:

1. **A volcanic/ash wasteland map** — scorched badlands, lava rivers/vents, blackened rock, ash-fall weather, obsidian/basalt structures.
2. **A coastal/archipelago map** — a shoreline or chain of islands/rock stacks connected by bridges or causeways over open water, cliffs, docks.

## Optional: sketch first

If you have access to an image-generation model in this environment (this worked well for T32/T33/T34), generate a top-down concept sketch of each map's layout before building it. Save to `tasks/reports/T37-concept-volcanic.png` and `tasks/reports/T37-concept-coastal.png`, and use them to guide the organic layout below. Don't block on it if it's not available.

## Layout feel (read first)

Never let either map read as a symmetrical arena or a boxed-up complex like Blacksite. Irregular terrain, winding paths, real open ground mixed with dense zones, natural elevation changes. The coastal map especially should not feel grid-like — real coastlines are jagged and islands are irregular shapes.

## Build

Same pattern as T24/T32/T33/T34, for each of the two maps:

1. **Half-width 200-250.**
2. **New `THEMES` entry** for each (volcanic ash/basalt palette; coastal sand/rock/water palette).
3. **Regions**: give each map 5-7 distinct named regions/landmarks with real verticality (a volcano cone or ridge for the volcanic map, cliffs/lighthouse/docks for the coastal map), connected by paths that aren't straight grid lines.
4. **A named landmark feature** per map worth remembering (e.g. a lava-rim ridge, a sea-stack bridge).
5. Dress with the existing kit; a matching weather group in `buildWeather` (ash fall for volcanic, sea mist/gulls or similar light effect for coastal) if one doesn't already fit.
6. Append both to `MAPS` the same safe way — **find the current actual safe append point yourself**, checking what the most recent landed map task appended (currently T36, Sunspire-area terrain pass, didn't add new maps; the last map-adding tasks were T32/T33/T34).

## Watch out

- `MAPS` is append-only — check the live end of the list before writing the push.
- Don't touch any existing map.
- The coastal map's water crossings need to be wide enough and clearly marked (bridges/causeways with railings or edge markers) since players and bots will be moving across them under fire.
- Lava on the volcanic map should be a hazard (damage over time if a player stands in it) if the brief's time allows; if not, at minimum make it impassable terrain (`solids`), not an invisible hole.

## Files

`js/maps-big.js`, `js/world.js`, `js/props.js` (only if truly new dressing is needed), whichever file currently holds the safe `MAPS.push()` append point, `AGENTS.md`

## Done when

- [ ] Both maps load in all 5 art styles, no errors
- [ ] Each map's regions are visually distinct from each other and from existing maps
- [ ] Both maps have real verticality (hills/ridges/cliffs), reachable via `buildNav()`
- [ ] Bots reach every region on both maps, including across any water/lava crossings
- [ ] Load time/draw calls in the same range as T24/T32/T33/T34's maps
- [ ] No existing map changed, `MAPS` append-only
