# T27: Payload mode

## Goal

A new team mode: escort a cart along a track to the enemy base. Attackers push it forward by staying near it; defenders hold it back, and can repair/reactivate a couple of automated turrets along the track for a bit of tower-defense flavor. First side to push it all the way (or whoever's further when time runs out) wins.

## Scope note

This is Overwatch-style escort, not a full MOBA: no lanes, no creeps, no minion waves. "Tower defense" here means a small number of placed automated turrets along the track that the defending team can repair after they take damage, not a lane-pushing RTS layer.

## Build

1. **New mode** (follow `AGENTS.md`'s Mode recipe): append to `MODES`. Two teams like `tdm`/`bomb`: one attacking (pushes the cart), one defending. Unlike `bomb`, this doesn't round-swap sides mid-match; pick whichever feels better (swap at halftime, or one map = one side each, played twice) and say which in the report.
2. **New file `js/payload.js`**: the cart (a simple mesh riding a predefined path of waypoints through the map, like `nav.js`'s path data but authored per map, not computed), push logic (cart advances while 1+ attacker and 0 defenders are within a radius of it, stops otherwise, maybe retreats slowly if defenders hold it long enough), a progress bar, and 2-3 automated turrets along the track (simple stationary objects that shoot nearby attackers for moderate chip damage, can be destroyed, and defenders can hold `KeyT` near a destroyed one to bring it back, reusing the plant/defuse hold-progress UI pattern from `bomb.js`).
3. **Bots**: attacker bots path toward and stay near the cart; defender bots contest it and repair turrets. Reuse `nav.js`/`followPath` rather than a new bot movement system.
4. **At least one map built for it**, or adapted: a track through an existing large map's regions works fine (Rift Valley or one of T24's new maps) rather than requiring a brand new map, if that's simpler and still plays well. Say which you used.

## Watch out

- `MODES` is append-only.
- Follow the mode recipe exactly: wire into `initModeRun`, `updateModes`, `updateHUD`, `checkEnd`, `wonMatch`, `endMatch`.
- Turrets need `foesOf`/`hitsPlayer` like every other hostile effect, and must be cleared on match end.
- Cart pushing logic needs to feel fair solo (one player can still make progress) and not trivially unstoppable (a lone defender should matter).

## Files

`js/payload.js` (new), `js/modes.js`, `js/hud.js`, `js/bots.js`, `js/update.js`, `js/nav.js` (if the cart needs new path-following helpers), `index.html`, `AGENTS.md`

## Done when

- [ ] Cart advances when attackers hold it uncontested, stops/holds when contested
- [ ] Turrets can be destroyed and repaired, deal real but not overwhelming damage
- [ ] Match ends correctly on full push or time out, with a sensible winner either way
- [ ] Bots on both sides behave sensibly (push/hold, defend/repair)
- [ ] Screenshots of the cart mid-push and a turret, in `tasks/reports/T27/`
