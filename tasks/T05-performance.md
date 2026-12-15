# T05: Faster on large maps

## Goal

Rift Valley with 20 bots runs smoothly. Measure first, then fix only what the measurements blame.

## Steps

1. **Measure.** Use the browser's performance tool on Rift Valley in battle royale with 10 bots chosen (20 spawn). Record 30 seconds of a fight. Put frame time, the five most expensive functions and `renderer.info.render.calls` in the report.
2. **Fix in this order**, stopping when the goal is met:

**A. Reuse particles and tracers** (`fx.js`). `burst` and `tracer` create and drop an object on every call. Keep a fixed set and reuse them: about 600 particles and 120 tracers. When all are busy, reuse the oldest. Keep the function signatures, since dozens of places call them. T15 may have done this already: check its report and skip this part if so.

**B. Collision grid** (`world.js`). `hitsAt`, `pointSolid`, `rayWorld`, `groundAt` and `boxFree` check every solid on the map. Sort solids into square cells of about 16 m and check only nearby ones. `rayWorld` should walk cells along the ray and stop at the first hit.
   - Solids are added while a map is being built, and layouts call `boxFree` and `hitsAt` during that. The grid must work while solids are still being added.
   - Very large boxes (floor, outer walls, the lid on bomb maps) touch many cells. Keep those in a separate short list that is always checked.
   - Results must be identical to before, including which solid `rayWorld` returns.

**C. Bot thinking.** Bots farther than 120 m from the player can look for targets half as often.

## Rules

- No visible change. No smaller draw distance, fewer bots or lower resolution.
- Keep the old collision functions while working and compare both on thousands of random points and rays per map. Put the result in the report, then delete the old ones.

## Files

`js/fx.js`, `js/world.js`, `js/bots.js`

## Done when

- [ ] Before and after numbers from the same machine and situation
- [ ] The comparison found no differences on one arena, one bomb map and both large maps
- [ ] `renderer.info.memory.geometries` is steady after five matches
- [ ] Effects look the same
