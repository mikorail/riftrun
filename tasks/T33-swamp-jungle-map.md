# T33: Tropical swamp/jungle map

## Goal

A new large map with a dedicated tropical swamp/jungle biome — dense canopy, water/mud, humid and overgrown, distinct from every other big map. Same scale class as T24/T32.

## Optional: sketch first

If you have access to an image-generation model in this environment, generate a top-down concept sketch of the region layout first (this worked well for T32's tundra map — it's worth doing, not just a fallback option). Save it to `tasks/reports/T33-concept.png` and use it to guide the organic layout below. Don't block on it if it's not available.

## Layout feel (read first)

Don't build this as a symmetrical arena or a Blacksite-style boxed complex. This should read as real terrain: irregular, organic region shapes (a jungle doesn't have straight edges), natural elevation and water-level changes across the whole map, winding paths/waterways rather than straight connector corridors, and genuinely open or sparse space between points of interest, not everything packed edge-to-edge. Vary distances between regions.

## Build

Same pattern as T24/T32 (read `js/maps-big.js`'s `sprawl`/`sunspire` sections, and T32's brief if it's done by the time this runs, for the concrete approach):

1. **Half-width 200-240.**
2. **New `THEMES` entry** for a humid jungle/swamp look (green-heavy palette, dense fog for sightline limiting in the thick canopy areas, water-colored ground in swamp sections) distinct from `jungle` if the existing arena-scale `jungle` theme doesn't read right at this size and density — reuse it if it does.
3. **Regions**: dense jungle canopy areas (tight sightlines, good for ambush-style fights), open swamp/water sections (mud, shallow water that doesn't block movement but reads differently, lily-pad-style small islands), ruins or a research camp buried in the jungle with multi-story structure for T06 verticality, a river or marsh crossing as a chokepoint landmark (a log bridge, boardwalk, or stepping-stone path, similar idea to T29's bridge but scoped to this one map).
4. Dress with the existing kit plus a humidity/mist or falling-leaves weather group in `buildWeather`.
5. Append to `MAPS` the same safe way — **find the current actual safe append point yourself** (don't assume it's still where T24 or T32 left it; check what's appended most recently).

## Watch out

- `MAPS` is append-only — check the live end of the list before writing the push.
- Don't touch any existing map, including T32's tundra map if it's already landed.
- Dense jungle canopy can tank frame rate fast (lots of small foliage meshes) — use instancing for repeated foliage the way T24's `smallProps`/instanced scrub did, and the 80 m chunk culling rule.
- Verify bot pathing through dense jungle doesn't get stuck on foliage collision boxes — foliage should mostly be visual, not solid, except for real cover pieces.

## Files

`js/maps-big.js`, `js/world.js`, `js/props.js` (only if truly new dressing is needed), whichever file currently holds the safe `MAPS.push()` append point, `AGENTS.md`

## Done when

- [ ] Map loads in all 5 art styles, no errors
- [ ] Reads as tropical swamp/jungle, distinct from every other big map
- [ ] At least one water/marsh crossing chokepoint and one multi-story vertical landmark, both reachable via `buildNav()`
- [ ] Bots reach every region, including through dense foliage areas
- [ ] Load time/draw calls in the same range as T24's maps
- [ ] No existing map changed, `MAPS` append-only
