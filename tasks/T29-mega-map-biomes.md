# T29: Mega map with multiple biomes and bridges

## Goal

One map noticeably bigger than anything in the game so far (bigger than T24's two maps), split into 2-3 visually distinct biome zones within the same map, connected by bridges over water or a chasm. Think Tarkov/ARC Raiders scale and zone variety, not just "big empty arena."

## Layout feel (read first too)

Don't build this as a symmetrical arena or a Blacksite-style boxed complex, and don't let any single zone become one either. Each zone should read as real, irregular terrain — organic shapes, natural elevation change, winding paths, genuinely open ground between points of interest. The bridge should connect two zones across real open space (water, a ravine), not just link two boxes.

## Scoping note (read first)

True per-region re-theming (different `THEMES` entry per zone) is a bigger engineering lift than this brief asks for: `loadMap` currently applies one `TH`/`PAL` globally. **Don't build a multi-theme system.** Instead, fake the biome split cheaply within one theme:
- Vary ground color/texture and prop density per region directly (e.g. a snowier palette in the north third via tinted overlay geometry or a second `surfTex` variant blended in by region, sparse dead trees in a "burned" zone, dense green in a "forest" zone) using the existing prop/surface kit (`prop.*`, `surfTex` from T10/T11).
- Keep one `THEMES` entry, one weather/sky, one gravity — only the ground dressing and prop mix change by region.
- If a clean per-region ground-tint approach isn't obvious in an hour of trying, scale back to 2 zones instead of 3, or fall back to prop-density/building-style variation alone (no ground tint) rather than hacking `TH`/`PAL` mid-map. Say in the report which you did and why.

## Build

1. **Half-width 280-320** in `maps-big.js` (bigger than T24's maps and Rift Valley's 180) — biggest map in the game. Watch load time and draw calls closely (see T05's numbers); this is the real risk, not the layout work.
2. **2-3 named zones** within the map (e.g. a coastal cliff zone, an inland zone, a highland zone — original names, distinct silhouettes and prop mixes per the scoping note above).
3. **At least one bridge** of meaningful length (30m+) connecting two zones over water, a ravine, or a chasm — a real chokepoint, visible from a distance, that reads as a landmark. It should be a `solids` box players can stand on and be shot off of, not just decoration.
4. Use T06's multi-floor pathing for verticality in at least one zone (towers, multi-story buildings, roofs) — same approach as T24.
5. Append to `MAPS` (half-width > 72, `'big'`), fixed extraction points for Extraction, storm-friendly cover/open balance for Battle Royale, same as T24's Done-when items.

## Watch out

- `MAPS` is append-only.
- The bridge must be in `solids` with correct bot pathing (`buildNav()`) across it — check bots actually cross it both ways, not just route around.
- Load time and draw calls at this scale are the real risk. If dressing density has to be cut back to hit T05's performance range, cut it back and say so in the report rather than shipping something slow.
- Reuse `maps-big.js`'s existing helpers; don't duplicate `tree`/`rock`/`dressShell`/etc.

## Files

`js/maps-big.js`, `js/world.js`, `js/props.js` (only if a genuinely new prop is needed), `AGENTS.md`

## Done when

- [ ] Map loads in all 5 art styles, no errors
- [ ] 2-3 zones read as visually distinct from each other
- [ ] Bridge exists, is walkable, and bots path across it both ways
- [ ] Bots reach every region (`buildNav()`)
- [ ] Load time and frame rate in (or close to, with the gap explained) T05's Rift Valley range
- [ ] No existing map changed
