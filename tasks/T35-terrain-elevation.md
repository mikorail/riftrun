# T35: Terrain elevation pass on the four new big maps

## Goal

Right now Crossreach, Permafrost, Mirewood and Heartland each have a few isolated elevated POIs (a knoll, a ridge, a tower) sitting on otherwise flat ground. Add real, continuous terrain contour across each map's open space between POIs: rolling hills, at least one small mountain/high ridge, a canyon or gorge with a real gap (not just a dip), and noticeable elevation change along the paths players actually walk — not just at named landmarks.

## How (this is not a new engine)

Ground elevation in this game is just stacked/terraced `solids` boxes — there's no heightfield system and this brief isn't asking for one. `maps-big.js` already has the technique: `tundraHill(x,z,w,d,tiers,col,surf)` builds a stepped hill out of shrinking 0.5 m-tall tiers (the same 0.5 m step size T06's bot pathing already climbs smoothly, same as the game's stairs everywhere). Use that pattern, generalized:

1. **Rolling terrain**: scatter several `tundraHill`-style terraced rises across each map's open ground (not just at POIs) — vary height (2-6 tiers) and footprint so it doesn't read as repeated copies of the same bump.
2. **One real ridge/mountain per map**: a taller terraced feature (8+ tiers / 4+ m) that's a genuine landmark, visible from across the map, with a path up it (stairs or a gentler terraced ramp) so it's not just a wall.
3. **One canyon/gorge per map**: a carved-down gap — either a literal gap in the ground (two raised plateaus with open air/a drop between them, crossable by a bridge or a controlled one-way drop the way T06's `_navDrop` already handles) or a trench between two raised ridges. This should be a real tactical feature (sightlines, a chokepoint), not cosmetic.
4. Keep this additive dressing, not a rebuild: don't move existing POIs, extraction points, or named buildings. Add elevation in the open space around and between them.

## Watch out

- **Bot pathing is the real risk.** T06's multi-floor grid already samples floor heights per-point and connects two-way neighbors within ±0.6 m vertical step — rolling hills built from 0.5 m tiers should "just work" with it, same as existing stairs. But a canyon's drop-gap needs the one-way-drop rule (`_navDrop`, capped at 5 m) to actually connect across it, or a bridge in `solids` for a two-way crossing. Re-run `buildNav()` + `findPath()` after adding terrain and confirm every POI and extraction point on each map is still reachable — this is the main thing that can silently break.
- Don't let hills block existing fixed paths/roads in a way that strands a POI — route around, or confirm the new terrain doesn't wall off anything.
- Watch draw call / solids count growth — T24-T34's reports give each map's current solids count and load time; stay in the same general range, thin the hill density if it creeps past that.
- Don't touch Rift Valley, Blacksite, or any map besides the four named here.
- If an image-generation model is available, a quick top-down "now with contour lines/hills marked" pass on top of each map's existing concept sketch (`tasks/reports/T{29,32,33,34}-concept.png`) could help plan placement — optional, don't block on it.

## Files

`js/maps-big.js` (all four `LAYOUTS.*` functions and their `dress*` functions), `AGENTS.md` only if the recipe text needs updating

## Done when

- [ ] Each of the 4 maps has rolling hills in open ground, not just at POIs
- [ ] Each has one real ridge/mountain landmark with a way up
- [ ] Each has one canyon/gorge with an actual gap, crossable (bridge or verified one-way drop)
- [ ] `buildNav()` + `findPath()` confirms every POI and extraction point on all 4 maps still reachable
- [ ] No existing POI, extraction point, or map besides these 4 moved/changed
- [ ] Solids count / load time stays in the range T24-T34's reports measured
