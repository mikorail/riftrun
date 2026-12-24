# T21: Aerial Rigger pilot class

## Goal

A pilot class built around fast swinging traversal with a dual grapple, instead of the one-shot grapple hook every pilot already has.

## Build

Append to `PCLASS` (follow the existing recipe: signature weapon, perk, cooldown modifiers). Name it `Rigger` or similar (not a franchise reference).

- Its signature ability replaces the standard single `grapple()` with a faster-firing, shorter-cooldown dual hook: alternating left/right anchor points let the player chain swings without landing, the way `grapple` already works but callable again almost immediately instead of waiting out the full cooldown. Don't rewrite grapple physics from scratch, extend `releaseGrapple`/`grapple()`'s existing cooldown and state in `abilities.js`/`player.js` so every other class's grapple is unaffected.
- Perk: noticeably faster grapple cooldown and/or a small air-control or swing-speed boost while grappled. Keep it a clear specialist pick, not a strict upgrade over every other class.
- Give it its own outfit read: a harness/strap silhouette addition in `pilots.js`'s accessory system (`CHAR_ACC` already has 40 entries to draw from for ideas, add this as a pilot-class mark via `addClassMark`, the same mechanism T13 built for the other 7 classes), not a new character model system.

## Watch out

- `PCLASS` is append-only.
- Grapple cooldown/state lives in a few places (`CD`/`cd` in `player.js`, the key handler in `input.js`, the ability in `abilities.js`). Changing it per-class, not globally, needs `pcls()` read at the point cooldowns are set, the same pattern other classes already use for their perks.
- Don't change what grapple does for the other 6 classes.

## Files

`js/classes.js`, `js/abilities.js`, `js/player.js`, `js/pilots.js`, `AGENTS.md`

## Done when

- [ ] New class selectable in the Character tab with its own description
- [ ] Grapple visibly fires faster/chains better for this class than for others
- [ ] Other classes' grapple behavior unchanged
- [ ] Screenshot of the class and a mid-swing moment, in `tasks/reports/T21/`
