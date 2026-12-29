# T56: Rift Descent secret boss, the Magpie

Needs: T48 done.

Design background: `RIFT_DESCENT.md` and `RIFT_BRAINSTORM.md`. Where they differ from this brief, this brief wins. Build nothing that is not listed here. All numbers are starting points. No playtest first: the user chose to build.

## Goal

A hidden boss that steals your relics and guns, and gives them back if you beat it out of them.

## Build

- Name: the Rift Magpie. Original look from primitives: a tall ragged bird of dark metal with a hoard cage in its chest that shows what it took
- Way in: one Rift Feather hidden in each biome (in a hub, wing or vault, somewhere a curious player looks, with a faint glint and sound). With all three, a Nest door appears after the third boss, before the run ends. Optional: you can walk past it and win as usual. The hub map and a banner say how many feathers you hold
- Arena: its own nest room, layered heights, grapple points, piles of loot
- Theft: a telegraphed swoop. A hit takes one relic stack, or the gun you are holding. A dash or a parry avoids it. It never takes your last gun or your melee
- It uses what it holds: a stolen gun is fired at you, stolen relics show in the cage and buff it a little (cap the buff)
- Recovery: break the cage (weak point, or full stagger) and the loot spills as pickups. A stolen item not picked up in time returns to the cage. Winning returns everything
- Phases at 66% and 33% health: theft comes more often, then decoy copies, only the real one glints
- Reward: all stolen things back, one of them upgraded, a large soul payout, and a first-win mark saved in `S.rd` shown on the Play screen
- Losing to it ends the run like any death. Nothing you own outside the run can ever be taken

## Watch out

- Original names, shapes and art only.
- Keep the code in `js/descent*.js` with small hooks elsewhere. Append to lists, never reorder. Old saves must load.
- Gold stays reserved for parry tells.
- Speedrun (T48): everything a run rolls goes through `rdGen`. Other modes and the daily challenge behave as before.
- `freeGeo` every removed mesh. Rooms follow "Room and map shape": no plain square, varied props, at least 3 heights.
- Extend `tools/smoke.js` if its Descent run no longer reaches the end.
- Do not revert, stash or commit anything.

## Files

`js/descent*.js`, plus hooks where needed. Name every other file you touch in the report.

## Done when

- [ ] All three feathers can be reached, and the Nest door appears only with three
- [ ] Stolen relics and guns come back correct (element, trait, venom, ammo), after a recovery, a win, a death, a restart and a quit
- [ ] Never left without a gun; `S.load`, `CAT` and saved relics are not changed by theft
- [ ] A smoke run and a headless browser run through the new content show no console errors, using an already installed browser

Feel and balance can only be judged by a person playing. Say so in the report.
