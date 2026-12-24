# T32: Tundra map

## Goal

A new large map with a dedicated tundra/winter biome — a frozen, windswept expanse, distinct from Sunspire's desert and Neon Sprawl's neon city. Same scale class as T24's maps: big, dense in places, vertical.

## Optional: sketch first

If you have access to an image-generation model in this environment, try generating one top-down concept sketch of the region layout (irregular organic shapes, where the points of interest and open ground sit relative to each other) before writing the layout code, and save it to `tasks/reports/T32-concept.png` for reference. This is optional and only to help you plan the organic shape described below — don't block on it if it's not available or doesn't work cleanly; the Done-when criteria are about the final map, not about having a sketch.

## Layout feel (read first)

Don't build this as a symmetrical arena or a Blacksite-style boxed military complex. This should read as a real stretch of open terrain: irregular, organic region shapes and placement (not a neat grid of equal-sized zones), natural-feeling elevation changes across the whole map (not just inside one tower), winding roads/paths rather than straight connector corridors, and genuinely open space between points of interest rather than everything packed edge-to-edge. Vary distances between regions — some close together, some a real walk apart.

## Build

Follow the same pattern T24 used (`tasks/T24-more-big-maps.md`'s approach, already reviewed and merged — read `js/maps-big.js`'s `sprawl`/`sunspire` sections for the concrete pattern to copy):

1. **Half-width 200-240** in `maps-big.js` — same "huge" class as Neon Sprawl/Sunspire, not Blacksite's smaller scale.
2. **New `THEMES` entry** for a tundra/arctic look distinct from the existing `arctic` theme used by small arena maps (`Frostbite`, `Whiteout`) if those read too similar — reuse `arctic`'s theme if it already fits at this scale, only add a new one if it doesn't.
3. **Regions**: an ice-locked settlement or research outpost, frozen lake/river crossing, a windbreak treeline or rock ridge for cover, at least one multi-story structure (watchtower, refinery, or similar) using T06's pathing for roof/catwalk verticality, open tundra flats for storm/vehicle rotation.
4. Dress with the existing prop/surface kit (`prop.*`, `surfTex`) plus a snow/wind weather group in `buildWeather`, matching T24's `buildWeather` additions for Sprawl/Sunspire.
5. Append to `MAPS` the same safe way T24 did: push from a file that loads **after** every other file already appending to `MAPS` (check `tasks/reports/T24.md`'s "Different from the brief" note — it had to push from `js/boot.js`, not `maps-big.js`, to avoid shifting the newer indices T25/T26/T27 added). Read the current end of `MAPS` to confirm the real next-safe-append point before writing the push line.
6. Fixed extraction points, storm-friendly cover/open balance for Battle Royale, same as T24.

## Watch out

- `MAPS` is append-only — this is the main risk, given how many tasks have appended to it since T24. Find the actual current safe append point yourself; don't assume `js/boot.js` is still last.
- Don't touch Rift Valley, Blacksite, Neon Sprawl, Sunspire, or any other existing map.
- Check bot pathing reaches every region (`buildNav()`), same verification T24 ran in Node.
- Keep load time and draw calls in the range T24's report measured for Sprawl/Sunspire (~500-620ms); if dressing has to be thinned to hit that, thin it and say so.

## Files

`js/maps-big.js`, `js/world.js`, `js/props.js` (only if truly new dressing is needed), whichever file currently holds the safe `MAPS.push()` append point, `AGENTS.md`

## Done when

- [ ] Map loads in all 5 art styles, no errors
- [ ] Reads as tundra/winter, distinct from the desert and neon-city maps
- [ ] At least one multi-story vertical landmark, reachable via `buildNav()`
- [ ] Bots reach every region
- [ ] Load time/draw calls in the same range as T24's two maps
- [ ] No existing map changed, `MAPS` append-only
