# T54: Rift Descent secret stage, the trap gauntlet

Needs: T51 done.

## Goal

A hidden stage with no enemies, where the fight is against the room: evade, dodge and move to reach the prize.

## Build

**Finding it.** One per run at most. A secret in one of the fight rooms opens a third door after the clear: shoot 3 hidden chimes, or grapple to a hidden ledge. A faint sound hints at it.

**The stage.** Long and vertical, not square (see "Room and map shape" in `RIFT_DESCENT.md`), 3 sections with a checkpoint after each. About 60 to 90 s.

| Trap | Answer |
|---|---|
| Swinging blade pendulums | Time it, or dash through |
| Flame jets on a rhythm | Wait, or dash through |
| Crushing blocks | Run under, or slide |
| Collapsing floor tiles | Keep moving |
| Rotating beam | Jump or slide |
| Dart walls | Parry the darts, or wallrun past |
| Rising lava in the last section | Climb and grapple |

**Rules.** A trap costs 15 HP and returns you to the checkpoint. At 1 HP you are thrown out to the next room, so the stage never ends a run. A skip pad at the entrance leaves at once.

**Prize.** Pick 1 of 3 relics, plus a bonus for no hits.

## Watch out

- Every trap shows a tell before it hurts. Gold only on things you can parry
- Traps use fixed timing, so they can be learned
- Every gap must be passable without the Rigger class or grapple upgrades
- Trap hazards go in `js/descent-traps.js`, loaded before `boot.js`, with a row in `AGENTS.md`
- `freeGeo` all trap meshes on leaving

## Done when

- [ ] The secret door appears only after the secret is done, at most once per run
- [ ] A scripted run clears each section, and no section can soft-lock
- [ ] Every trap damages and resets correctly, and the stage cannot kill
- [ ] No console errors; screenshots of each section

Whether it is fun or fair can only be judged by a person.
