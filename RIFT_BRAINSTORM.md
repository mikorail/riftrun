# Rift Descent: brainstorm, round 2

Feedback and ideas on [RIFT_DESCENT.md](RIFT_DESCENT.md) from a fresh Claude reviewer (C) and Antigravity (A). Nothing here is approved, built or tested.

## Where both agree

| Problem | Proposed fix |
|---|---|
| Four genres at once is too big | Ship the combat and run loop first |
| Full Metroid backtracking fights linear doors, `loadMap()`, fixed nav and the clock | Cut for now. Later, a 6-room hub per biome (A) |
| Parry is underspecified: melee speeds differ, saber and shield already block | Its own 0.18 s state, same for every weapon (C) |
| Removing regen, stim and powers guts the classes | Medic: better tonic. Demolisher: more boss stagger. Phantom: phase shift as signature |
| Speedrun needs more than a seed: combat and AI use `Math.random()` | Cut for now; if built, ghost goes in its own storage key |
| Gates need engine features that don't exist | No underwater. Gates latch onto special objects only |

## Other findings

- **Too little choice (C):** about 3 door picks a run is too few for builds. Use 7 rooms per biome, doors showing their reward
- **Scaling still steep (C):** `D^0.9` is about 4.6x HP by the end. Try `D^0.6` (about 2.7x)
- **Combos rarely happen (C):** guns apply one element, relics and grenades the second
- **Gamepad (C):** Shift sits on D-pad up, useless for a combat dash. Needs a face button or shoulder
- **HP is hardcoded to 100 (A):** needs `P.maxHp`
- **Bots as enemies (C):** shields, flyers and weak points are new AI and hit code, so settle the enemy base before step 1
- **Curse "no warning arrows" (C):** breaks the readability rule, drop it
- **Duplicate systems (A):** merge blood altar and hex into the price shrines
- **Tells (C):** gold ring means parry, red floor cross means dodge. Gold used for nothing else

## Recommended plan change

1. First slice: one room, dash, parry, two enemies. Stop there if it isn't fun
2. Then one biome of 7 rooms with 8 relics
3. Then a boss
4. Room modifiers next (low gravity, mirrored, volatile corpses, linked enemy health): cheap variety
5. Metroid and speedrun only after that

## Relics

Shapes are three.js primitives. Gold stays reserved for tells, so recolour any gold one.

| Relic | Shape | Effect |
|---|---|---|
| Hollow Choir | 3 stepped open cylinders, ivory | Every third parry stuns around you |
| Debt Nail | long 4-sided cone, box head, rust | Unhit 8 s: next shot does triple |
| Tidewheel | torus with 6 boxes, teal | Sliding reloads the other gun |
| Widow Magnet | half torus, white tips, crimson | Kills pull enemies together |
| Spare Shadow | 2 offset flat octahedrons, violet | Dash leaves a decoy |
| Kettle Heart | sphere with cone spout, copper | Overheal becomes a blast |
| Lodestar Pin | octahedron in a ring, sky blue | Marked enemy's death resets grapple |
| Sour Battery | cylinder, 2 studs, acid green | Empty mag zaps nearest enemy |
| Paper Anvil | box on inverted cone, bone | Falling melee slams, scales with height |
| Twin Moth | 4 triangle wings, pink | Reflected shots split |
| Lint Crown | torus with 5 cones, moss | Standing still builds a shield |
| Last Coin | 8-sided disc, silver | Survive one death at 1 HP, then breaks |
| Gyro Fang | 2 cones orbiting a torus, amber | Wall jump reloads part of the mag |
| Hollow Die | box frame with floating octahedron | First shot of a mag rolls an element |
| Silt Hourglass | 2 cones tip to tip, verdigris | Slide leaves a slowing wake |
| Cinder Bell | flared cylinder, sphere clapper, bronze | Parry emits a stagger ring |
| Pinion Spur | 3 vanes on a hub, cobalt | Faster grapple, release fires needles |
| Marrow Vial | cylinder with 2 torus collars, magenta | Overheal becomes armor |
| Salt Crown | torus with 5 tetrahedrons, chalk | Stand still: next shot pierces |
| Lead Pendulum | rod with dodecahedron, slate | Falling attacks scale with height |
| Thorn Spindle | octahedron with crossed cones, lime | Attackers bleed and are marked |
| Sun Dial | disc with tilted box | Headshots cut cooldowns |
| Onyx Latch | 2 jaws around icosahedron, violet | Elite kills give bottomless mag |
| Quicksilver Coil | 3 offset toruses, silver | Swap after dash fires the stowed gun |

## Enemies

| Enemy | Silhouette | Threat | Counter |
|---|---|---|---|
| Bellringer | tall cone, hanging sphere | Buffs allies | Shoot the clapper mid-swing |
| Hinge | two tall slabs | Closing wall, front immune | Dash past, hit the seam |
| Kitefin | flat wide diamond | Dives | Parry the dive |
| Spool | rolling drum | Tripwires | Shoot the drum |
| Candlewick | thin post, bright tip | Explodes when the fuse burns down | Headshot the flame |
| Mimeo | grey torso with lens | Copies your last gun after 2 s | Switch to a slow gun |
| Burrow Jaw | two half rings in the floor | Erupts under you | Watch dust, dash late |
| Shepherd | floating ringed staff | Revives the fallen | Kill first |
| Kiln Ram | low wedge with horn vents | Bull rush | Parry to flip it |
| Spire Weaver | tripod with lantern | Laser wires | Shoot the lantern |
| Belfry Husk | floating bell | Silencing shock rings | Jump the ring |
| Siphon Moth | crescent wings, sac | Heals allies | Pop the sac |
| Bramble Hound | spiked quadruped | Pounces from walls | Parry midair |
| Censer Monk | robed column, chained orb | Curving fireballs | Parry the orb back |
| Shatter Crab | hexagon shell, mortars | Armored from the front | Flank, or Overload |
| Choir Sentinel | core with 2 orbiting shields | Charged split beam | Slide under |

## Biomes

| Biome | Hazard | Mechanic |
|---|---|---|
| Salt Orrery | Sweeping sun beam | Pillar shade, aim the beam with mirrors |
| Undertow Archive | Water rises on a cycle (needs care: no swimming) | Low tide opens loot |
| Loomworks | Snapping threads | Shoot knots to drop platforms |
| Brineworks | Brine geysers | Ride steam updrafts |
| Orrery Vault | Pendulum beams | Shootable gears, low-gravity pockets |
| Ossuary Spire | Collapsing floor tiles | Wallrun walls ring and reveal enemies |

Salt Orrery and Orrery Vault overlap: keep one.

## Bosses

- **The Assessor:** giant scale. Damage the heavier pan to expose the core. Holds one of your relics hostage
- **Mother Spindle:** hangs on 4 threads. The order you cut them shapes the last phase
- **The Tide Clerk:** stamps floor tiles that blow in order. Parried stamps fly back

## Events

- Hostage relic: fight without it, win it back upgraded
- Courier: chase a fleeing loot carrier, 20 s
- Rival Pilot: a bot using two of your relics
- Quiet Room: three levers, one is an ambush, sound gives it away
- Wager: no-hit or melee-only room for double reward
- Blackout: only muzzle flashes and tells for light
- Tribute Scale: upgrade a relic or gun, may curse it
- Rift Breach: survive 25 s, longer means a better chest
- Wandering Tinker: move a trait from one gun to another

## Secrets

- Three chimes shot in pitch order
- Cracked wall with a hollow sound
- Parry a turret bolt into its eye to open a vault
- Grapple ring hidden in ceiling fog
- Finish a room without reloading
- Stand in the boss's footprint after the kill

## Weapons

| Weapon | Idea |
|---|---|
| Flinch Carbine | 2-round burst, bonus on staggered foes |
| Rivet Harpooner | Pins light enemies to walls (a harpoon power already exists) |
| Marrow Flak | Ricochet discs, stronger per bounce |
| Vesper Lance | Tap for a bolt, charge for a beam that strips shields |
