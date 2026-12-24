# T26: Portal power, and a portal arena

## Goal

A power that places a linked pair of portals: walk (or shoot) into one, come out the other with your momentum carried through. Plus one arena built around using them.

## Scope note for the implementing agent

A true see-through Portal-style portal (where you can see and shoot through it into the other room) needs render-to-texture and stencil tricks this engine doesn't have set up. Don't build that. Build the gameplay: a placed pair of portal frames/pads with a clear visual link between them (matching color, a particle thread, whatever reads well), instant teleport with velocity direction preserved on entry, and a cooldown. That's what "portal" means for this task.

## Build

1. **New power** (follow the existing power recipe in `AGENTS.md`): first use places the entry portal at the aimed surface (needs a flat-enough wall or floor, same kind of placement check `harpoon`/mines already do), second use places the exit portal anywhere else valid and links them. Using it a third time picks up and replaces the oldest portal (so you're never stuck with a stale pair). Give it its own cooldown in `CD`, key, HUD icon, and a `POWERS`/`draft.js` entry so it can be banned/picked like any other power.
2. **Teleport**: any player or bot entering either portal's volume exits the other, facing the exit portal's forward direction, with speed preserved. Titans are too big for this, skip them. Projectiles can pass through too if that's not much extra work once player teleport exists, skip it if it complicates things.
3. **Bot use**: bots can walk through an existing portal placed by anyone (don't make bots place their own portals, that's unnecessary complexity), so the pathing grid should treat a portal pair as a usable shortcut once one exists (or, simpler: just let bots teleport incidentally if they walk into one, without `nav.js` planning around it specifically, your call based on how much `nav.js` work it'd take).
4. **One new arena** (`LAYOUTS`, append to `MAPS` as a normal arena, not a large map) built with separated areas that make the portal power genuinely useful: a couple of isolated rooms or a split-level layout where a portal shortcut beats the normal route. Use the T10 art kit for dressing, not a new one.

## Watch out

- Portal entry/exit needs the same ownership/team sense everything else uses (`foesOf`), so an enemy portal isn't more useful to you than your own, and so hostile use doesn't break expectations (your call whether portals are team-specific or free-for-anyone, say which in the report).
- Don't let a portal be placed inside a wall or outside the map; reuse an existing surface-raycast helper rather than writing a new one.
- Clear both portals and free their geometry on match end/leave, same as every other per-match effect (`clearMatchState`).

## Files

`js/abilities.js`, `js/player.js`, `js/input.js`, `js/keys.js`, `js/hud.js`, `js/draft.js`, `js/update.js`, `js/world.js`, `js/effects.js`, `js/bots.js`, `AGENTS.md`

## Done when

- [ ] Placing both portals and walking through teleports with momentum preserved
- [ ] The power can be banned/picked in the draft
- [ ] Portals clear between matches, no leaked geometry
- [ ] The new arena loads, in all 5 art styles, bots pathe around it normally even where a portal isn't placed
- [ ] Screenshots of the portals and the new arena, in `tasks/reports/T26/`
