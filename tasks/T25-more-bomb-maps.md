# T25: Five more T vs CT maps

## Goal

Five more T vs CT maps, CS-style (two sites, carved rooms, lane timing that favors CT slightly), bringing the total from 3 to 8.

## Build

Follow `tasks/T10-map-art-kit.md`'s map-building approach and the carved-rectangle system already in `maps-bomb.js` (`BOMBMAPS`, `carveMap`, `bombCover`, `dressBombWalls`, `dressBombLandmarks`) exactly: this is new layouts plus dressing with the existing kit.

1. **Five new entries in `BOMBMAPS`**: rectangles for T spawn, CT spawn, rooms, roof, arch, and `M.cover` cover boxes, same shape the existing 3 use. Each needs a distinct character and setting (reuse the T10 approach of picking a theme and running with it: pick 5 different looks, e.g. a snowy outpost, a jungle ruin, a dockyard, a canyon pass, a neon rooftop district, or your own).
2. **Append to `MAPS`** with half-width 56 and `'bomb'`, same convention as Sandgate/Railhead/Old Quarter.
3. Measure route lengths CT-to-site vs T-to-site for every map (the way T10's review checked this): CT should reach both sites at least as fast as T, ideally a little faster, never noticeably slower.
4. Dress each with the T10/T11 kit: a theme-appropriate wall surface set, props, signs marking A/B, and enough named landmarks ("behind the crates", "green wagon") for callouts, same bar T10 set.

## Watch out

- `MAPS` is append-only.
- Use even numbers within ±54 for rectangle coordinates, same rule as the existing 3 maps.
- Make sure all rooms connect and CT reaches both sites first, same rule AGENTS.md already states for this recipe.
- Don't touch Sandgate, Railhead, or Old Quarter.
- Keep lanes at least 3 m wide after props are added, same rule T10 followed.

## Files

`js/maps-bomb.js`, `js/world.js`, `AGENTS.md`

## Done when

- [ ] All 5 new maps load in all 5 art styles, with no errors
- [ ] Route-length measurements for every map show CT reaching both sites at least as fast as T
- [ ] Bots reach both sites on every map
- [ ] Screenshots of all 5, at least 3 spots each, in `tasks/reports/T25/`
- [ ] The existing 3 T vs CT maps unchanged
