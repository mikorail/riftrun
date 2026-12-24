# T24: Two more large maps

## Goal

Two more PUBG-sized large maps, same systems as Rift Valley and Blacksite, but bigger, denser and more vertical than either — the biggest, busiest maps in the game so far.

## Scale, density and verticality (user-requested, overrides "same scale" below where it conflicts)

- **Bigger**: half-width noticeably larger than Rift Valley's 180 (e.g. in the 220-260 range). This should read as the largest map in the game, not a repeat of the existing size class.
- **Denser**: more buildings/props per region than Rift Valley/Blacksite, tightly packed in at least a few areas (a real town/compound/city-block density, not sparse scattering) alongside open ground for storm/vehicle-less rotation. Still respect the 80 m chunk culling and instancing rules below so draw calls don't blow out.
- **Verticality**: multi-story buildings, towers, elevated walkways/catwalks, and roofs a pilot can fight on and off of — lean into T06's new multi-floor bot pathing (stairs, roofs, one-way drops) rather than flat single-story buildings. At least one region should have a real high-rise/tower cluster.

## Build

Follow `tasks/T11-map-art-all.md`'s Rift Valley/Blacksite section and the T10/T11 art kit (`surfaces.js`/`props.js`) exactly: this is new map layout plus dressing with the existing kit, not a new art system.

1. **A function in `maps-big.js`**, each building its own `THEMES` entry, regions, buildings, loot points, spawn points, and (for the map meant for Extraction) fixed extraction points, the same shape Rift Valley/Blacksite use. Pick two different settings from the existing theme list (`desert`, `arctic`, `neon`, `jungle`, `industrial`, `canyon`, `lunar`, `toxic`, `ocean`, `volcanic`) so they read as distinct from each other and from Rift Valley/Blacksite.
2. **Append to `MAPS`** with half-width > 72 (same convention as the existing two) and `'big'`.
3. Dress every region with the shared prop/surface kit from T10/T11 (`prop.*`, `surfTex`), matching that work's "Extra care on the large maps" rules (80 m chunk culling, instanced repeats, a weather group).
4. At least one should work for Extraction (fixed extraction points, `EXTPTS`) and at least one for Battle Royale pacing (storm-friendly open/cover balance); they can both support both modes if that's simpler.

## Watch out

- `MAPS` is append-only.
- Reuse `maps-big.js`'s existing helpers (`tree`, `rock`, `truck`, `sprinkle`, `dressShell`, etc.) rather than writing parallel ones.
- Map layouts use the seeded `srand()`; use `srng(seed)` for anything decorative, same rule as T10.
- Check bot pathing reaches every region (`nav.js`'s `buildNav()`), same as T02 verified for the existing large maps.
- Keep draw calls and load time in the same range T05 measured for Rift Valley; this is a performance-sensitive map size.

## Files

`js/maps-big.js`, `js/world.js`, `js/props.js` (only if a genuinely new prop is needed; prefer reusing T10/T11's set), `AGENTS.md`

## Done when

- [ ] Both maps load, in all 5 art styles, with no errors
- [ ] Bots reach every region on both
- [ ] Screenshots of both, one per major region, in `tasks/reports/T24/`
- [ ] Frame rate and load time in the same range as Rift Valley/Blacksite (see T05's numbers)
- [ ] No existing map changed
