# T52: Rift Descent arsenal

## Goal

Weapons that only exist in Rift Descent and make each run play differently. All names, looks and sounds are original.

## Build

A run starts with the loadout guns. Weapon doors and the market offer descent weapons that replace one gun or the melee attack for that run.

**Melee** (every one can parry, same window)

| Weapon | Feel |
|---|---|
| Staff | Wide sweep, knocks groups back |
| Lance | Long thrust, bonus damage after a dash |
| Excalibur | Slow heavy sword; every third swing sends a light wave |
| Katana | Reuse the existing model; fast, a kill refunds a dash |
| Super punch | Hold to charge, then launch one enemy into others |

**Thrown:** Kunai (accurate, sticks, returns on parry), Shuriken (fan of 3, one ricochet).

**Strange guns**

| Weapon | Rule |
|---|---|
| Paint cannon | Coats enemies. At full coverage a normal enemy dies. Elites take 30% of max HP and bosses 8%, then the coat resets. Coverage shows on the model |
| Shard needler | Needles stick and glow. At the limit (7) they burst and hurt neighbours |
| Bile spray | Short cone, leaves a slowing puddle. Cartoon green, no gore |

## Watch out

- Keep these in `js/descent*.js`. Do not append to `ARCH` or `MELEES`, so the catalog, crates, saves and other modes do not change
- Gold stays reserved for parry, Excalibur included (use white and blue)
- Cap live needles, puddles and paint effects; `freeGeo` everything

## Done when

- [ ] All 10 can be picked up, used and damage both enemies and the Warden
- [ ] Other modes, crates and saves unchanged
- [ ] Screenshot of each in hand
