# T02: Playtest and fix

## Goal

Every feature does what it claims. Bugs get fixed. Balance opinions get written down, not acted on.

## Steps

Go through "Needs a playtest" in `ROADMAP.md`. For each line, try it and record: works, broken, or could not test.

Test these hard, because they are the most tangled:

1. **Titans.** Call each of the 5 classes. Use its gun, right-click ability, dash, fist, `Q` core and eject. Set `__rr.P.meter=100` to call one at once, and `__rr.TITAN.core=100` for the core.
2. **Hijack.** Climb an enemy Titan and hold on. Try again and rip the battery, then again and jump off. Die while riding. Hijack while your own Titan stands empty.
3. **T vs CT.** Play a full match to 5 rounds. Plant, defuse, let it explode, run out of time, die early and watch, survive and keep your gear, swap sides after round 4.
4. **Match changes.** End or leave a match while piloting a Titan, riding one, chained, blinded, silenced, dead, and in the buy phase. Start another right after. Nothing may carry over: no meshes, panels, overlays, effects or sounds.
5. **One-life modes.** Die, then pause at once, then resume. The match must end.
6. **Saves.** Reload after changing settings, keys, class, loadout and opening crates. Everything must still be there. Also try with the `riftrun` key deleted from local storage.

## Known from T01

Small bugs found in T01, not yet fixed. Confirm each, then fix it:

- `js/preview.js:8`: operator precedence in the canvas size check can resize the preview every frame on fractional `devicePixelRatio`.
- `js/hud.js:59`: `drawRadar()` skips the sky lid by its width. Check `b.sky` instead.
- `js/update.js:157`: one extra frame of updates runs after `endMatch()` when time runs out.
- `js/maps-big.js` `tree()`: canopy no longer has a solid hitbox above head height (only the trunk does now). Check whether this opens a sightline through any tree on high ground.

T01 ran headless, so the look, sound and real mouse capture are still untested. The line numbers may have moved since.

## Rules

- Fix bugs: errors, things that don't happen, things left behind, things that get stuck.
- Don't change numbers such as damage, cooldowns or prices. Put those under "Balance notes" in the report with what you saw.
- If a fix needs a redesign, describe it under "Found but not fixed".

## Files

Any file in `js/`, `index.html`, `css/style.css`.

## Done when

- [ ] Every playtest line has a result
- [ ] All six areas above were tried
- [ ] Ten minutes in battle royale on Rift Valley without an error, with the frame rate noted
- [ ] Balance notes exist, with no numbers changed
