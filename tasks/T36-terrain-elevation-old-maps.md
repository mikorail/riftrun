# T36: Terrain elevation pass on the older big maps

## Goal

Same idea as T35, applied to the older big maps: Rift Valley (the original flagship map, and the biggest of the older set), Blacksite, Neon Sprawl and Sunspire. They're currently flat ground with buildings/POIs on top — add real terrain contour: rolling hills, a mountain/ridge landmark, and a canyon/gorge with a real gap, especially on Rift Valley given its size.

## Read T35 first

T35 (`tasks/T35-terrain-elevation.md`) did this same work on Crossreach/Permafrost/Mirewood/Heartland. Read that brief and its report (`tasks/reports/T35.md`) once it exists — same technique, same risks, same verification approach. This brief is the same thing for the other four maps.

## How (not a new engine, same as T35)

Reuse `tundraHill`/the terraced-box pattern from `maps-big.js` (and any refinement T35 made to it). Generalize it across each map's open ground:

1. **Rift Valley** (priority — it's the biggest of this group and the game's original flagship map): rolling hills across open ground between its regions, one real ridge/mountain landmark, one canyon/gorge with an actual crossable gap.
2. **Blacksite**: same treatment, scaled to its smaller size (half-width 150) — don't force a huge mountain onto a tighter map, keep proportional.
3. **Neon Sprawl / Sunspire** (from T24): same treatment. Neon Sprawl's neon-city setting might read better as parking garages/elevated highways than natural hills — use judgment on what "elevation variety" means for a cityscape vs. Sunspire's desert, which can take natural dunes/mesas more directly.

## Watch out

- Same as T35: bot pathing is the real risk. Re-run `buildNav()` + `findPath()` per map after adding terrain, confirm every POI and extraction point on all 4 of these maps is still reachable.
- Don't move existing POIs, extraction points, or named buildings on any of these 4 maps.
- Don't touch Crossreach, Permafrost, Mirewood, Heartland, or any T vs CT/arena map.
- Watch solids count / load time against each map's existing numbers (Rift Valley and Blacksite's are in T05's/T24's reports; Neon Sprawl/Sunspire's are in T24's report).
- Rift Valley and Blacksite are the game's oldest, most-played maps — be conservative about where new terrain goes; don't wall off a well-known path or crowd an existing landmark.

## Files

`js/maps-big.js` (the `LAYOUTS.valley`, `LAYOUTS.blacksite`, `LAYOUTS.sprawl`, `LAYOUTS.sunspire` functions and their dressing), `AGENTS.md` only if the recipe text needs updating

## Done when

- [ ] Rift Valley, Blacksite, Neon Sprawl, and Sunspire each have rolling hills in open ground, not just at POIs
- [ ] Each has one real ridge/mountain landmark with a way up (Rift Valley's should be the most prominent, given its size)
- [ ] Each has one canyon/gorge with an actual gap, crossable (bridge or verified one-way drop)
- [ ] `buildNav()` + `findPath()` confirms every POI and extraction point on all 4 maps still reachable
- [ ] No existing POI, extraction point, or other map moved/changed
- [ ] Solids count / load time stays close to each map's previously measured range
