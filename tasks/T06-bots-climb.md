# T06: Bots use stairs and roofs

## Goal

Bots walk up stairs, hold rooftops, and chase a player who goes up, instead of crowding underneath.

## Now

`nav.js` keeps one ground-level grid: samples every 1 m, path nodes every 2 m, one for pilots and one for Titans (`NAVS`). Stairs count as walls. Every stair in the game is a row of boxes, each 1 m deep and 0.5 m higher than the last. Bots can step up 0.6 m.

## Design

Give the **pilot** grid several floors per spot. Leave the Titan grid as it is.

1. For each sample, list the heights a pilot can stand at: the ground, and the top of every solid there with 1.95 m free above it. Ignore solids marked `sky`.
2. A node is a sample on even coordinates plus one of its floors.
3. Two neighboring nodes connect when the middle sample between them has a floor that is at most 0.6 m above the previous one, twice in a row. That makes stairs work, since the middle sample is the step between.
4. Going down, allow drops of up to 5 m, one way only. Cost them slightly more than walking.
5. Path points get their real height instead of 0. `followPath` must treat a point as reached only when the height is also close (within about 1.2 m).
6. `navNear(x,z,comp)` takes a height too and prefers the closest floor.

One-way drops break the current idea of connected areas, where any node reaches any other. Use areas built from two-way links for "can I get there and back", and limit how many nodes a failed search may visit (about 6000).

Then use it:

- `pickGoal`: about 1 in 4 free goals is a raised spot. Archers and snipers prefer them.
- Bots chasing a player they lost go to the player's real height.

## Watch out

- Memory: Rift Valley is 360 m wide. Store floors compactly, for example one flat array of heights plus a start index per sample.
- Build time matters, since maps load from the menu. Keep it under half a second on Rift Valley.
- Houses have a roof, and some have a second building on top with doors. Test those.
- `navClear` skips path points when the straight line is free. It must also check that the floor is continuous, or bots will walk off edges.

## Files

`js/nav.js`, and the goal code in `js/bots.js` and `js/bomb.js`

## Done when

- [ ] On Dune Yard, a bot walks up the stairs to the middle platform unprompted
- [ ] On Rift Valley, bots reach house roofs and the Citadel
- [ ] Stand on a roof: bots come up the stairs
- [ ] No bot stays stuck on a ledge for more than about 3 seconds
- [ ] Titans move as before
- [ ] Load time before and after is in the report
