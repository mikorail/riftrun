# T28: Gravity grenade

## Goal

A thrown grenade that freezes everyone caught in its radius in place, the way Time bend (`P.tbT`) slows everyone but stronger: full movement suspension, not just a slowdown.

## Design

Add a 5th grenade, `'grav'`, alongside `frag`/`smoke`/`flash`/`emp` in `NADES`/`NADEN` (`classes.js`). Append only, don't reorder the existing four.

1. `PROJ` (`projectiles.js`): new entry with `bounce` and `fuse` like the others. On detonation, find every player/bot/Titan within a radius (around 6-7 m) and set a new suspend timer on each (e.g. `susT` on `P`, bots, and Titans) for about 1.5-2 s.
2. While `susT>0` on an entity: zero its input-driven movement (no walk, no jump, no dash/grapple/abilities that move it) but let it still aim/look and still take damage — a frozen target is an exposed one, not an invulnerable one. Gravity itself should still apply normally (unlike the name) so frozen entities still fall if airborne; it's movement control that's suspended, not physics.
3. Bots: skip AI movement and firing decisions while `susT>0`, same idea as `stun`/`blind` already pausing bot logic — check how those are handled in `updateBot` (`bots.js`) and mirror that.
4. Visual/audio: a short freeze-pulse effect at the blast center (reuse `effects.js` patterns like the EMP or flash burst), and a distinct cue so a hit player knows they're frozen (HUD state text like the existing `'frozen'`/`'phased'`/`'chained'` line in `update.js`, and maybe a screen vignette).
5. Cooldown and UI: follow the existing grenade recipe exactly (`AGENTS.md`'s **Grenade** recipe) — cooldown in `CD`, handled in the grenade branch of `useAbility`, entry in `POWERS` (`draft.js`) so it can be drafted like the other four.

## Watch out

- Don't touch `js/abilities.js`'s Time bend (`'time'`) logic itself — this is a new, separate mechanic, not a reuse of `P.tbT`.
- A suspended player must still be able to fire/aim and take damage, or getting hit by this becomes "free kill, no counterplay" rather than "exposed, has to think fast."
- Make sure a suspended Titan pilot's Titan doesn't get stuck mid-air or mid-animation when it unfreezes.
- Check `allowed(own,power)` in `draft.js` so this new power is actually pickable in Draft mode.

## Files

`js/classes.js`, `js/projectiles.js`, `js/player.js`, `js/bots.js`, `js/titan.js`, `js/abilities.js`, `js/draft.js`, `js/update.js`, `js/effects.js`, `js/hud.js` (HUD state text only)

## Done when

- [ ] Throwing it freezes nearby bots and the player in place for ~1.5-2s
- [ ] Frozen entities can still aim, shoot and take damage
- [ ] Frozen entities still fall under gravity if airborne
- [ ] Bot AI pauses movement/firing decisions while frozen, same as stun/blind
- [ ] Drafted and picked in Draft mode like the other 4 grenades
- [ ] No change to Time bend's own behavior
