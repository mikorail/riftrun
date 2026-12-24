# T31: Roaming non-humanoid hostiles

## Goal

A third faction, besides pilots and bots: non-humanoid creatures that roam the large maps and are hostile to everyone (players and bots alike), the way Tarkov/ARC Raiders-style maps have environmental threats beyond the human AI. Original creature designs, not reuse of the humanoid bot rig.

## Scoping note (read first)

This is a new model + new AI type, not a reskin of `BOTK`. Keep the first pass to **one creature type**, fully working, rather than several half-done ones. If time allows after one is solid, a second can follow the same pattern.

## Build

1. **New file `js/hostiles.js`**: a creature table (name, hp, speed, attack, model builder — separate from `BOTK`, which is for human bots), spawn logic for `isBig()` maps only (Rift Valley, Blacksite, T24/T29's maps), and its own update loop (movement, aggro, attack) separate from `updateBot`.
2. **Model**: a genuinely non-humanoid silhouette built the same low-poly-merged-boxes way as everything else (reuse `prop.*`/`wmat` patterns where useful) — four-legged, serpentine, or swarm-small, not a biped. Should read as "not a person" at a glance.
3. **AI**: simple — patrol a home area when nothing is nearby, aggro onto the closest player or bot within a detection range, chase and attack in melee or a short-range attack, lose aggro if the target breaks line of sight and distance for a few seconds. Reuse `foesOf`/`hitsPlayer`-style thinking only loosely: a hostile is enemy to **everyone**, human bots included, which existing team-based helpers don't assume — don't force it through `foesOf(own)` if that breaks the "hostile to all teams" requirement; write the narrower check this needs instead.
4. **Damage**: players and bots can kill it for a small reward (cores/cash, mode-appropriate); it can kill players (normal damage/death path) and bots (if that's a reasonable lift, otherwise bots can take damage from it but treat it as a hazard to avoid rather than something they fight back against — say which you did).
5. Spawn a modest number per big map (not a mode mechanic, just ambient map hazard) — few enough that they add tension, not clutter every match.

## Watch out

- Don't put this into `BOTK`/`BOTMIX` — those are for human pilot-bots and assume team logic this doesn't have.
- Don't let it affect T vs CT or small arena maps — big maps only.
- Make sure `damagePlayer`/`damageBot`'s existing signatures are reused correctly if this deals damage to the player/bots, rather than writing a parallel damage path.
- Check it doesn't tank frame rate if several are active with their own per-frame AI tick on a large map — budget this like `updateBot`'s per-frame bot cap, if one exists, or add a similar cap.

## Files

`js/hostiles.js` (new), `js/world.js` (spawn points per big map), `js/update.js` (tick the hostiles each frame), `js/combat.js` (if a new damage path is genuinely needed, otherwise reuse existing functions), `AGENTS.md` (new recipe + script table row)

## Done when

- [ ] At least one non-humanoid hostile type spawns and roams on at least one big map
- [ ] It aggros, chases, and attacks players and bots
- [ ] It can be killed, players/bots take real damage from it
- [ ] No existing bot/team logic changed
- [ ] Frame rate holds with several active at once
