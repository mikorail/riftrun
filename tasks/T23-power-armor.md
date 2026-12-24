# T23: Power armor class

## Goal

A sixth Titan class that isn't a giant mech: a powered exoskeleton close to pilot size, worn rather than ridden, trading hull and raw firepower for speed and staying on foot.

## Build

Append to `TCLASS`. It still goes through the normal call/board/eject flow (it's still a `TCLASS`, not a new system), but tuned differently:

- Noticeably smaller model than the other 5 (close to 2-3x pilot height, not the full mech scale), reusing `titan-models.js`'s shared rig-building helpers rather than a new model system.
- Lower hull than any existing class, but a real speed/mobility boost (faster movement, maybe a short dash with a shorter cooldown than other classes' dash) so it plays like an aggressive skirmisher, not a worse mech.
- Its own gun (lighter, faster-firing than the other Titan guns) and its own ability (your call: a melee-focused option fits the "doesn't feel like a mech" angle, since T20 is adding Titan-capable melee separately and this could lean into that).
- Its own core effect among the 5-core system `titanCore`/`botCore` already has.

## Watch out

- `TCLASS` is append-only.
- Hull values across the 5 existing classes (`2400-4200` per the T02 report) set the range; don't make this absurdly tankier or glassier than that range without a reason tied to its speed tradeoff.
- Bots need a working `botCore` entry too, same as every other class, or bot Titans of this class will break.
- Boarding/ejecting/hijacking all go through shared code (`titan.js`); don't special-case this class there unless something about its smaller size genuinely needs it (e.g. hijack climb height).

## Files

`js/classes.js`, `js/titan-models.js`, `js/titan.js`, `js/powers.js`, `AGENTS.md`

## Done when

- [ ] Selectable in the Character tab, distinct model, stats visibly different from the other 5
- [ ] Call, board, gun, ability, core, eject, and bot version all work
- [ ] Can be hijacked and can hijack like any other Titan
- [ ] Screenshot of it next to an existing Titan class for scale comparison, in `tasks/reports/T23/`
