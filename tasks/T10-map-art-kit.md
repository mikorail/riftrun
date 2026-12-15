# T10: Map art kit, and the T vs CT maps

## Goal

Maps look like places, not stacks of plain boxes. This task builds the shared kit and uses it on Sandgate, Railhead and Old Quarter. T11 uses the same kit on every other map.

## Now

Every map is made of `addBox` calls. All boxes share one faint checker texture (`GRID`), tinted by the color palette. There are no props, signs, plants, lights, clouds or anything beyond the walls.

## Build

Everything is made in code: shapes from three.js geometry, textures drawn on canvases. **Don't download or generate image, model or sound files.**

### 1. Surfaces

New file `js/surfaces.js`. About 12 textures, drawn once each and kept: plaster, brick, stone blocks, sandstone, concrete, metal panels, corrugated metal, planks, roof tiles, sand, grass, snow, asphalt.

- Draw them near white, since the material color tints them.
- 256 px, repeating with no visible seam, with large shapes plus fine detail. One texture repeat covers 4 m, which `scaleUV` already handles.
- Add an optional surface name as the last argument of `addBox`, passed to `wmat` and included in its cache key. Without it, keep today's look.
- Give each theme default surfaces for floor, walls and cover, so maps improve without editing every `addBox` call.
- The Graphic art style stays flat with no textures. The other four styles must work with the new surfaces.

### 2. Props

New file `js/props.js`, about 40 props as functions like `prop.barrel(x,y,z,turn)`. Group them in sets:

| Set | Props |
|---|---|
| Common | crate with planks and corner braces, barrel, pallet, sandbags, tarp pile, rubble, street lamp, cable between two points |
| Old town and desert | market stall with striped cloth, clay pots, awning, shutters, balcony, wooden door, well, rug stack, palm tree, cart |
| Rail and industry | freight wagon with wheels, rails and sleepers, signal light, pipes with valves, ladder, vent, control box, forklift, cable drum, chain-link fence |
| Nature | leafy tree, pine, bush, grass tuft, rounded rock, fallen log, reeds |
| Signs | painted site letters A and B on walls, arrows to each site, posters, shop signs with made-up names |

Each should read clearly from 20 m and have some shape to it: bevels, legs, gaps, trim. A crate is not a single box.

### 3. Wall and roof detail

Helpers that decorate existing walls: base trim, top edge, window with frame, door frame, pillar, broken patch showing brick. They stick out 0.15 m at most, so they need no collision.

### 4. Beyond the walls

Simple shapes outside the playable area so the sky isn't empty: rooftops and towers, cranes, hills or mountains, depending on theme. Add slow clouds. Use few triangles and no collision.

### 5. Use it

Dress the three T vs CT maps. Each needs its own character:

- **Sandgate:** sandstone town. Market by mid, tunnels with wooden beams and lamps, palms on long lane.
- **Railhead:** working train yard. Real wagons in place of the long cover boxes, rails through the yard, signal lights, pipes in the covered corridors.
- **Old Quarter:** old town streets. Balconies, shutters, shop signs, laundry lines, a fountain at mid that sits where cover already is.

Every room should have at least one thing you could name on the radio: "behind the fountain", "by the green wagon". Paint a large A or B on a wall at each site.

## How it must fit the engine

Read `tasks/ART.md` for the art rules, and `addBox`, `mergeWorld` and `loadMap` in `world.js` first.

- **Draw calls.** Static props go into `worldG` before `mergeWorld` runs, so they join the merged meshes. `mergeWorld` only applies an object's **position**. Bake rotation and scale into the geometry first, and don't nest groups. It also needs geometry with an index, normals and UVs: polyhedron shapes such as `IcosahedronGeometry` have no index in r128, so convert them or use spheres. If you extend `mergeWorld`, plain boxes must come out the same.
- **Few materials.** Props use `wmat` with palette colors. Don't make a new material per prop, or merging stops helping.
- **Moving things** such as clouds, flags and water can't be merged. Keep them in one separate group that `loadMap` empties with `freeGeo`.
- **Collision** is separate from looks. Something a player would bump into gets one simple invisible box in `solids`. Small things get none. Visuals must not stick out of their collision box by more than about 0.2 m. A solid with no mesh still needs `col`, since the full map draws it.
- **Bots** walk by `solids`. Keep every doorway and lane at least 3 m wide after adding props.
- **Layout randomness.** Don't call `srand()` for decoration, because that shifts everything placed after it. Use your own `srng(seed)` from `skins.js`.
- **Names** must be unique across all files. Both new files load before `world.js`, so nothing in them may use the scene while loading.

## Don't change how the maps play

- Walls, rooms, cover positions and cover heights stay as they are. Replace a cover box's look, not its size.
- Don't block a view that was open, or open one that was closed. Plants and cloth at head height inside a lane count as blocking.
- Keep enemies readable: no props shaped or colored like pilots, no strong patterns on walls at eye level in long lanes, no dark corners.
- No real brands, places or copied map designs.

## Files

`js/surfaces.js` (new), `js/props.js` (new), `js/world.js`, `js/maps-bomb.js`, `js/renderer.js`, `index.html`, `AGENTS.md` (file table and a recipe for adding a prop)

## Done when

- [ ] Screenshots before and after from the same spots: three per map, in `tasks/reports/T10/`
- [ ] All three maps in all five art styles, with no errors
- [ ] Draw calls (`renderer.info.render.calls`) and frame time before and after, from the same spot. At most 60 more draw calls, and no more than 2 ms slower per frame
- [ ] Map load stays under one second
- [ ] Bots still reach both sites on all three maps
- [ ] Switching maps ten times leaves `renderer.info.memory` steady
- [ ] You looked at every prop up close: nothing floats, flickers or is sunk into the floor
