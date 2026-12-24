# T34: Farmland, jungle and town map

## Goal

A new large map built around open farming plains and a central town/city, with a jungle region at one edge — three readable zones in one dedicated map (not the same thing as T29's deliberate multi-biome mega map; this one is "a farm town with jungle nearby," a single cohesive setting, not an engineered biome-blend). Same scale class as T24/T32/T33.

## Optional: sketch first

If you have access to an image-generation model in this environment, generate a top-down concept sketch of the region layout first (this worked well for T32's tundra map — it's worth doing, not just a fallback option). Save it to `tasks/reports/T34-concept.png` and use it to guide the organic layout below. Don't block on it if it's not available.

## Layout feel (read first)

Don't build this as a symmetrical arena or a Blacksite-style boxed complex. This should read as real open countryside with a town in it: irregular field shapes and road layout (real farm roads curve and fork, they don't grid perfectly), natural elevation changes across the open farmland, and genuinely open space between the farmland, the town, and the jungle fringe — not everything packed edge-to-edge. The town itself can be denser internally, but the map as a whole should feel like open country with a settlement in it, not one big continuous built-up zone.

## Build

Same pattern as T24/T32/T33:

1. **Half-width 200-240.**
2. **New `THEMES` entry** (or reuse an existing one if it fits) for open farmland: warm, cultivated-looking ground (fields, fences, dirt roads) transitioning to a denser town/city center and a jungle treeline at one edge.
3. **Regions**: open farmland with silos/barns/fenced fields (good sightlines, vehicle-friendly open ground if T30's vehicles land first — don't block that, just don't depend on it), a real town/city center with multi-story buildings, a main street, and roofs for T06 verticality (this is the map's main close-quarters zone), a jungle fringe at one edge (denser, tighter sightlines, a visual and tactical contrast to the open farmland), dirt/paved roads connecting the three.
4. Dress with the existing kit; a farmland weather group (drifting pollen/dust, or reuse an existing light one) in `buildWeather`.
5. Append to `MAPS` the same safe way — **find the current actual safe append point yourself**, checking what T24/T32/T33 (whichever have landed) most recently appended.

## Watch out

- `MAPS` is append-only — check the live end of the list before writing the push.
- Don't touch any existing map, including T32/T33 if already landed.
- The town center is the map's main verticality and close-quarters zone — give it real multi-story density (T06 roofs/stairs), don't spread the budget evenly across all three zones.
- Keep farmland open enough that it doesn't feel like dead space — scatter real cover (fences, equipment, silos) rather than leaving it empty.

## Files

`js/maps-big.js`, `js/world.js`, `js/props.js` (only if truly new dressing is needed), whichever file currently holds the safe `MAPS.push()` append point, `AGENTS.md`

## Done when

- [ ] Map loads in all 5 art styles, no errors
- [ ] Farmland, town, and jungle fringe all read as distinct from each other
- [ ] Town center has real multi-story verticality, reachable via `buildNav()`
- [ ] Bots reach every region
- [ ] Load time/draw calls in the same range as T24's maps
- [ ] No existing map changed, `MAPS` append-only
