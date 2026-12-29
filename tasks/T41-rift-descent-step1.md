# T41: Rift Descent, step 1 (dash, parry, three rooms)

## Goal

A first playable slice of the Rift Descent mode, to find out whether dash and parry feel good in first person. Design background: `RIFT_DESCENT.md` and `RIFT_BRAINSTORM.md`. Where they differ from this brief, this brief wins. Build nothing from them that is not listed here.

## Build

**Mode.** Append `{id:'descent', n:'Rift Descent', pve:1, noTitan:1}` (with a short `d`) to `MODES`. Code goes in a new `js/descent.js`, loaded before `boot.js`, with small hooks elsewhere.

**Rooms.** Three small Cinder rooms (half-width 34), with their own map kind so no other mode, the map picker, `rollMap` or the daily challenge can choose them. Append to `MAPS` after all existing entries. The daily challenge must never pick this mode, and today's daily result for a given date must not change because a mode or map was added.

**Run.** Room 1, door choice, room 2, door choice, room 3, win. Each room is a wave or two of enemies. When the room is clear, two doors appear, each showing its reward (relic, or heal 40 HP). Walk into one. Death ends the run. Enemy HP and damage rise a little per room. Heal 15% of missing HP on room clear.

**Player in this mode only.**
- 120 HP (add `P.maxHp`, 100 everywhere else; HUD, hurt flash and respawn must use it), no passive regen, infinite reserve ammo, 2 guns (the loadout's first two is fine)
- Kit: grapple, frag grenade, dash. No Titans, vehicles or other powers, and their buttons are not shown

**Dash (Shift).** 2 charges, 2.6 s recharge each, 22 m/s for 0.24 s in the move direction (forward if none), 0.22 s of invulnerability, no camera roll. Use its own timer, not `P.phT`, because `melee()` refuses while `phT>0` and you must be able to parry out of a dash. Gamepad: L3 dashes in this mode (D-pad up is where Shift sits now, which is useless in combat).

**Parry (melee key).** Pressing melee opens a 0.18 s parry window, the same for every melee weapon, then 0.55 s before another window (0.15 s after a success). The swing still happens. The saber and riot shield whole-swing block is replaced in this mode by a 0.24 s window.
- Parried projectile: flies back toward the crosshair at 1.8x speed and 2.5x damage, and one dash charge returns
- Parried Charger lunge: no damage, the Charger is staggered for 2 s, +8 HP

**Tells.** Gold means parry and nothing else is gold. An enemy attack has a 0.6 s gold glow plus a chime before it, and there is an arrow at the screen edge when the attacker is off screen.

**Enemies.** Build them as entries in `bots` with their own mesh and AI, so damage, powers and the kill feed keep working. Normal bot behaviour in other modes must not change.
- Rift Grunt: keeps mid range, fires a 3-bolt burst of visible, slow, travelling projectiles (not hitscan)
- Cinder Charger: front shield blocks frontal gunfire, lunges after its tell. Weak from behind and while staggered

**Relics.** Pick 1 of 3 from a relic door. They stack. Use `panel()` only when the room is clear.
- Recoil Coil: reloading emits a shockwave, 45 damage per stack, 6 m
- Phase Anklet: a dash leaves a spark that bursts after 0.5 s, 65 damage per stack
- Mirror Buckle: a parry refunds 1 dash charge and gives +35% weapon damage for 4 s (+15% per extra stack)
- Iron Metronome: every 4th shot in a magazine does +70% damage per stack

## Watch out

- The working tree has uncommitted work. Do not revert, stash, commit or reformat anything.
- Never reorder lists, only append. Top-level names must be unique across all files.
- Saved data: no new `S` fields in this step, and a run must not write run-only state into `S`.
- `freeGeo` every mesh removed on room change, death, leaving the match and restart.
- Leaving a descent run and starting another mode must leave nothing behind (max HP, key bindings, HUD, doors, projectiles).
- Run randomness uses its own seeded generator: `loadMap()` overwrites the `srand` seed.

## Files

New `js/descent.js`. Hooks as needed in `index.html`, `js/modes.js`, `js/world.js`, `js/maps-bomb.js` (only if the append point requires it), `js/combat.js`, `js/projectiles.js`, `js/bots.js`, `js/update.js`, `js/input.js`, `js/gamepad.js`, `js/hud.js`, `js/menu.js`, `js/daily.js`, `js/runs.js`, `js/player.js`, `js/models.js`, `css/style.css`, `AGENTS.md`.

## Done when

- [ ] A run goes through 3 rooms with 2 door choices to a win, and death ends it
- [ ] Dash and parry follow the numbers above, including with the gamepad binding in code
- [ ] Both enemies telegraph, and each can be beaten by parry and by shooting
- [ ] All 4 relics work and stack
- [ ] Other modes behave as before; rooms never appear outside this mode; daily results unchanged
- [ ] No console errors in a headless browser run that plays through all 3 rooms (use `window.__rr` or a script to kill enemies), then leaves and starts Free-for-all. Use a browser already installed; download nothing

Feel can only be judged by a person playing. Say so in the report instead of claiming it.
