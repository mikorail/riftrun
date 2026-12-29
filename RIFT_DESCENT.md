# Rift Descent: design draft

Roguelike + light soulslike mode, first person. Nothing here is approved or built. The short version is in [IDEAS.md](IDEAS.md).

Drafted by Antigravity (Gemini), reviewed by Claude. **All numbers are untested starting points.** Where "Review changes" differs from the rest, the review wins.

## Review changes

1. **Shorter run.** 21 rooms is too long to tune first. Target 3 biomes of 4 rooms plus the finale (13 rooms, about 20 min). Add the 4th biome later.
2. **Flatter scaling.** 10x enemy HP by biome 4 makes bullet sponges. Start with HP multiplier `D^0.9` and tune from playtests.
3. **Forgiving soul reclaim.** Drop souls at a room *depth*, and any door at that depth holds them. No exact-room match.
4. **Parry key.** `KeyZ` is already quick melee. Parry is the first 0.18 s of a melee swing, so no new key.
5. **Slice gets smaller.** First build proves dash, parry and one room loop with 4 relics. The Furnace Warden comes second.
6. **Room load time** is unmeasured. Measure it before promising a number, because `loadMap()` also compiles shaders.

## Rules of the mode

- Append `descent` to `MODES` with `pve:1, noTitan:1`
- No passive health regen (today 28 HP/s after 4 s), otherwise healing items and curses mean nothing
- 120 HP, infinite reserve ammo, 2 gun slots
- Kit: grapple, dash, class signature, 1 grenade, field tonic
- No Titans or vehicles
- Never open a pick panel during combat: number keys would stop switching guns
- Wallrun surfaces must be axis-aligned boxes (`wallProbe` only checks 4 directions)

## Combat

| Move | Numbers |
|---|---|
| Dash (Shift) | 2 charges (3 unlocked), 2.6 s recharge each, 22 m/s for 0.24 s, 0.22 s i-frames, no camera spin |
| Parry | 0.18 s window, 0.55 s recovery on a miss |
| Parry a projectile | Reflects to crosshair, 1.8x speed, 2.5x damage, +1 dash charge |
| Parry a melee or boss attack | Negates it, 120 stagger, +8 HP |
| Field tonic (V) | 2 charges, 45 HP over 1 s, +1 per biome |

Enemies must be readable: parriable attacks use visible travelling projectiles (not hitscan) or a 0.6 s gold flash with a chime, plus ground markers and off-screen warning arrows.

## Run structure

Per biome: skirmish, door choice, special room, boss.

| Door | What |
|---|---|
| Combat | Relic chest |
| Scrap vault | 1.5x scrap, 2 chests |
| Hex | A curse for 2 rooms, then a high-tier relic and 90 scrap |
| Elite arena | Harder fight, better drop |
| Class shrine | Pick 1 of 2 class upgrades |
| Blood altar | Pay 35% HP for 2 relics |
| Market | 3 relics, 1 element gun, tonic refill, curse cleanse |

**Curses:** +30% damage taken, faster enemies, 35% shorter parry window, 30% smaller mags, no radar or warning arrows.

**Scrap:** grunt 12, specialist 20, elite 55, boss 220. Chests cost 45 / 95 / 140, rising 35% per biome.

**Difficulty clock:** `D = 1 + 0.12*depth + 0.08*t + 0.0035*t*t`, where `t` is active combat minutes. It stops in cleared rooms, shops and pause.

## Relics

Flat damage stacks linearly. Chance, speed and cooldown use `cap*(1-1/(1+k*n))` so they never break.

| Relic | Effect | Pairs with |
|---|---|---|
| Recoil Coil | Reload emits a shockwave | Brass Capacitor |
| Phase Anklet | Dash leaves a delayed burst | Mirror Buckle |
| Mirror Buckle | Parry refunds a dash and boosts damage | Phase Anklet |
| Iron Metronome | Every 4th shot hits harder | Split Chamber |
| Slipstream Tape | Faster while wallrunning or airborne | Skyline Sight |
| Skyline Sight | Airborne shots can crit | Glass Prism |
| Glass Prism | Crits splinter into shards | Iron Metronome |
| Cinder Core | Chance to burn | Rime Vial |
| Rime Vial | Killing a burning or chilled foe makes a frost ring | Ash Funnel |
| Arc Fuse | Charge or silence chains lightning | Static Siphon |
| Ash Funnel | Stronger element combos | Cinder Core |
| Static Siphon | Status ticks heal, capped | Arc Fuse |
| Counterweight | Longer melee reach, more stagger | Mirror Buckle |
| Impact Plating | Overshield on entering a room | Blood Ledger |
| Brass Capacitor | Low-mag reload is faster and empowered | Recoil Coil |
| Split Chamber | Chance to fire a free second round | Glass Prism |
| Vulture Tag | More scrap, speed on pickup | Gilded Trigger |
| Gilded Trigger | Damage from unspent scrap, capped | Vulture Tag |
| Blood Ledger | Damage taken bursts back, brief lifesteal | Impact Plating |
| Clockstop Shard | Elite kills and boss parries freeze the clock | Mirror Buckle |

## Guns

A gun rolls 1 element and 1 trait, or 2 traits at higher tiers. Rolls live on the run's `LO`/`WEAP` only, never in `CAT` or `S.load`.

**Elements:** Flare (burn), Rime (chill), Volt (charge), Null (silence).

| Combo | Result |
|---|---|
| Flare + Rime: Shatter | Burst, strips shields |
| Volt + Null: Overload | EMP, stun |
| Flare + Volt: Arcflash | 4 homing bolts |
| Rime + Null: Cryolock | Freeze (bosses only slow) |
| Flare + Null: Scorchseal | No healing, double burn |
| Rime + Volt: Superconduct | +25% weapon damage taken |

**Traits:** Quick Snap (reload), Twin-Tap (extra round), Piercer, Executioner (low HP), Ricochet, Siphon Mag (refund), Heavy Caliber, Volatile (kill burst), Momentum (moving), Catalyst (status).

## Enemies

Every biome has the Rift Grunt (parriable 3-bolt burst) and Rift Marksman (laser glint, then a fast bolt).

| Biome | Enemies |
|---|---|
| Cinder | Slag Lobber (lava mortar), Cinder Charger (front shield, weak back), Vent Drone (flyer) |
| Frost | Shard Lancer (skater), Glacier Bulwark (ice shield), Rime Stalker (blinks, pounces) |
| Mire | Spore Mortar (toxic clouds), Leech Strider (tether), Blight Swarmers (packs) |
| Neon | Pulse Striker (bouncing discs), Null Jammer (shields, EMP ring), Prism Walker (sweeping laser) |

## Bosses

Arenas: half-width 46, 4 to 6 grapple points. Phases at 66% and 33% HP. A full stagger bar gives a 3 s opening.

| Boss | Phase 1 | Phase 2 | Phase 3 |
|---|---|---|---|
| Furnace Warden (Cinder) | Slag shots, hammer cleave | Lava floods, fight from islands, hit back vents | Permanent lava, charges, drones |
| Glass Matriarch (Frost) | Shard fans, 1 clone | Orbiting clones with beams; break the real one's crystal | 3 clones, reflect the lance to cancel her nova |
| Bog Leviathan (Mire) | Acid mortars, tail sweep | Dives; destroy 2 pylons to force it up | Pull vortex; reflect orbs to break it |
| Signal Tyrant (Neon) | Discs, glaive rush | Blackout: no grapple or grenade; 2 parries end it | Laser walls, teleport slashes |
| The Echo (finale) | Copies your gun and element | Your second weapon, shield orbs | Shrinking ring, final parry duel |

The Matriarch's real body needs a tell besides its shadow (frost ring, solid core, hum), because shadows can be turned off.

The Echo copies only gun, element, class movement and 2 relic types. Copying a full build is fragile.

## Souls and permanent unlocks

Souls: grunt 3, specialist 6, elite 20, boss 120, finale 350. A win banks all of them. On death 30% is banked and 70% drops for the next run to reclaim; dying first loses it.

Save: a new `S.rd` field with defaults in `core.js`.

| Unlock | Cost |
|---|---|
| +15 max HP, 3 ranks | 80 / 180 / 320 |
| Third dash charge | 260 |
| Third gun slot | 220 |
| Better tonic, 2 ranks | 140 / 300 |
| Shop reroll, 2 ranks | 120 / 260 |
| Rare relics into the pool, 3 ranks | 150 / 300 / 450 |
| Start with scrap, then a relic | 180 / 360 |

After a win: Rift Depth 1 to 5 (faster clock, tougher bosses, more souls).

## Code notes

- New files `js/descent.js` and `js/descent-boss.js`, before `boot.js`, with a few hooks (on hit, kill, dash, parry)
- Build enemies and bosses as `bots` with their own mesh and AI, so combat code works unchanged
- Run RNG needs its own generator: `loadMap()` overwrites the global `srand` seed
- Weak points need an extra hitbox list; bots only have head and body today
- Keep rooms small (half-width 34), skip the Titan nav grid, `freeGeo` everything on room change
- Path grids are fixed per room, so rising lava must not have ground enemies in it
- In this mode: Shift dashes (today stim), V drinks the tonic (today Titan)

## Build order

| Step | Contents | Passes when |
|---|---|---|
| 1 | Mode, 3 Cinder rooms, doors, dash, parry, Grunt + Charger, 4 relics | Dash and parry feel good, room changes don't hitch or leak |
| 2 | Furnace Warden, Lobber, Drone, Shatter, 4 traits | Boss is beatable with any pilot class |
| 3 | Souls, 3 unlocks, market | A second run feels different |
| 4 | More biomes, bosses, relics | |

## Exploration layer (Metroid-like)

Each biome is a small connected map of rooms with backtracking, not only a line of doors.

**Gates.** Wallrun and double jump stay available from the start, so movement never feels taken away. Gates use new modules, unlocked permanently by beating a biome boss.

| Module | From | Opens |
|---|---|---|
| Heat Seal | Furnace Warden | Lava channels |
| Frost Anchor | Glass Matriarch | Grapple onto ice walls |
| Mire Lung | Bog Leviathan | Flooded tunnels |
| Signal Key | Signal Tyrant | Locked doors and lifts |

A module also opens shortcuts and secrets in earlier biomes on later runs.

**Keys and secrets** (last for one run)

- Rift Key: drops from elites, opens one vault
- Boss route needs 2 shards hidden in side rooms, or an elite fight as the fallback so a run cannot soft-lock
- Secrets: cracked walls (shoot or blast), high ledges (grapple), timed doors, a hidden room behind a parried switch
- The full map (M) shows found rooms and marks gates you cannot open yet

## Relic prices

Shrines sell stronger relics for something other than scrap. The price is shown before you accept.

| Price | Cost | Reward |
|---|---|---|
| Health | 25 to 40% of max HP, for the rest of the biome. Cannot kill you | Rare relic |
| Risk | A curse, or +1.0 on the difficulty clock | Rare relic and scrap |
| Pearl | 1 to 3 Rift Pearls | Pearl relic: very strong, with a drawback |

Rift Pearls are rare: secrets, no-hit boss phases, hex rooms. They last for one run.

Pearl relic examples: double damage but half max HP; endless dashes that each cost 5 HP; every kill explodes, and so can hurt you.

## Speedrun mode

- Fixed seed: same rooms, drops and shop stock for every attempt
- Real-time clock (pauses only in the pause menu), splits per biome against your best
- A ghost of your best run
- Categories: Any%, All Secrets, No Relics
- Restart on one key
- Best times in `S.rd`; seed code to share
- No permanent HP or dash upgrades, so times are comparable. Modules are all unlocked

Build this after the run loop is stable: it needs every drop to come from the run generator, so use that generator from step 1.

## Build order additions

| Step | Contents |
|---|---|
| 5 | Connected biome map, keys, secrets, map marks |
| 6 | Price shrines and pearl relics |
| 7 | Modules and gates (needs 2 or more biomes) |
| 8 | Speedrun mode and ghost |

## Open questions

- Rare Titan summon as a relic, or no Titans at all?
- Daily seed for this mode: later?

## Room and map shape (user rule, 2026-12-29)

No plain square arenas. Applies to every Descent room and boss arena.

- Irregular outline: L, cross, stepped octagon, ring around a pit, linked courtyards. Build from axis-aligned boxes so wallrun still works
- Dense with varied props: use the `prop` library, turned, flipped and scaled, with seeded variation
- Verticality: at least 3 heights, with routes up (stairs, ledges, grapple points) and drops down
- Scale: larger than today where the fight allows, with tall landmarks and a skyline beyond the walls
- Keep spawn and door areas clear, enemies must be able to path, and tells must stay readable against the clutter
