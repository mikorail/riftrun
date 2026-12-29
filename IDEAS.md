# Riftrun ideas

Nothing here is approved or built. The user picks, then it gets a brief in `tasks/`.

## Main pick: Rift Descent (roguelike + light soulslike, first person)

Full draft, which replaces the task split below where they differ: [RIFT_DESCENT.md](RIFT_DESCENT.md). Review and more relics, enemies and biomes: [RIFT_BRAINSTORM.md](RIFT_BRAINSTORM.md).

A new mode appended to `MODES`, building on Looter (waves, elites, bosses, rarity drops, perks).

Loop: pick pilot, pick biome, clear rooms, choose the next door (fight, elite, shop, curse, event), beat the biome boss. 4 biomes and a final boss. Death ends the run.

- Items: about 40 relics that stack without limit
- Difficulty clock: the longer you linger, the stronger enemies get
- Chests cost money from kills
- Guns roll an element and 2 traits. Elements combine (fire + ice shatters, surge + silence overloads)
- Upgrade scrolls per pilot class
- Dash with brief i-frames on 2 to 3 charges, no camera spin, no stamina bar
- Timed quick melee parries: reflects projectiles, staggers bosses
- Clear tells (glow, sound, ground marker), off-screen attack arrow, weak points, no lock-on
- Die and your souls drop there; the next run can reclaim them
- Hub with permanent unlocks
- Biomes: Cinder, Frost, Mire, Neon, Void
- Variation: seeded rooms, door choices, curses, daily seed
- Boss arenas built around wallrun and grapple

| Boss | Mechanic |
|---|---|
| Furnace Warden | Lava rises in phases, hit the back vents |
| Glass Matriarch | Mirror clones, only the real one casts a shadow |
| Bog Leviathan | Dives, destroy pylons to surface it |
| Signal Tyrant | EMPs your powers, forces melee and parry windows |
| The Echo | Uses your own build against you |

| Task | What | Size |
|---|---|---|
| T41 | Run skeleton: rooms, doors, 1 biome | L |
| T42 | Relics, elements, gun traits | L |
| T43 | Dash i-frames, parry | S-M |
| T44 | Boss framework and 2 bosses | L |
| T45 | Souls, hub, unlocks (new `S` fields need defaults) | M |
| T46+ | More biomes, bosses, relics | repeat |

T41 to T44 make a playable slice. Playtest it before adding more content.

## Small

| Idea | Pitch | Watch out |
|---|---|---|
| Firing range | Dummies, damage readout, every gun, vehicle and Titan, to speed up playtests and balance | |
| Death recap | Who killed you, with what, how much damage | |
| Rift Bounties | Timed bonus targets for Titan charge and cores | Who gets credit, banner spam |
| Momentum Vault | Chained movement speeds reload and tightens spread | Cap the bonuses |
| Aftershock Mutators | Stackable match twists | Keep out of Daily and core farming |
| Kill-cam ghost | A hologram replays your killer's last 3 s | `freeGeo` |
| Scrap Workbench | Break down floor guns, add one field mod | Don't write mods into saved `S.load` |

## Medium

| Idea | Pitch | Watch out |
|---|---|---|
| Tutorial | Teaches wallrun, grapple, hijack | |
| Ping and squad orders | Bots follow, hold or attack on command | Bot AI work |
| Map events | Lava surge, blizzard, EMP storm on large maps | |
| Boss contract | Behemoth in extraction for rare loot | |
| Rift Relay | Hot-potato core that explodes if held | Bot throw logic |
| Echo Gauntlet | Parkour time trials with a best-run ghost | Courses must be beatable |
| Convoy Ambush | Board moving armored haulers | Moving platform bugs |
| Apex Hunt | Two teams hunt one alpha creature | Bot targeting of hostiles |
| Drone Kit | Recon, barrier and repair drones | Cap active drones |

## Wild

| Idea | Pitch | Watch out |
|---|---|---|
| Chrono Loop Squad | Fight beside replays of your past 20 s loops | Prototype 2 loops first |
| Fracture Engine | Breakable walls | Meshes are merged and the path grid is built once |
| Rift Forge | Map editor with share codes | Very large UI |
| Live portal views | See and shoot through portals, spy cameras | GPU cost |
| Gravity Flip | Run on walls and ceilings | Physics, nav and camera all assume y is up |

## Already listed in ROADMAP.md

Extraction risk loadout, capture the flag, generated music, online play.
