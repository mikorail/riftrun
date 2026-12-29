# T55: Rift Descent elements, status effects and ricochet

Needs: T53 done.

## Goal

Every Descent attack (guns, the ten arsenal weapons, thrown blades) can carry an element, and thrown blades bounce.

## Build

**Ricochet.** Kunai: bounces to 1 more enemy. Shuriken: up to 3 enemies. A bounce seeks the nearest enemy in sight within 12 m, never the same one twice, and loses 20% damage. With no target it bounces off the wall.

**Elements and status.** Flare and Rime exist. Weapons picked up in a run roll one element, the arsenal included.

| Element | Effect |
|---|---|
| Burn (Flare) | Damage over time, stacks to 3 |
| Freeze (Rime) | Chill slows; at full chill a normal enemy freezes 2 s. Elites and bosses only slow |
| Poison (Blight) | Damage over time and corrodes armor: armor blocks less per stack |
| Bleed (Edge) | Critical hits and blades cause it; hurts more while the target moves |
| Shock (Volt) | A critical or headshot chains lightning to 3 enemies at 60% damage |

**Armor.** Give the Charger, the Warden and elites an armor value shown as a second bar. It cuts gun damage until corroded or broken. Melee and blasts cut through half of it.

**Criticals.** Headshots are critical. Arsenal weapons without a head hit have a 15% critical chance.

**Combos.** Keep Shatter. Add Flare + Blight (toxic blast) and Rime + Volt (+25% damage taken).

## Watch out

- One status icon row per enemy, readable, and no gold
- A chain or bounce must not trigger another chain
- Cap active effects and `freeGeo` them
- Keep everything in `js/descent*.js`; other modes unchanged
- Armor changes how long the Charger and Warden take. Report kill times before and after

## Done when

- [ ] Each status applies, ticks, expires and shows
- [ ] Ricochet hits the right count and never the same enemy twice
- [ ] Armor, corrosion and chain lightning work against the Warden
- [ ] Other modes unchanged, no console errors

## Added: poison strains

Poison is a base (damage over time, corrodes armor) plus strains the player picks. The first Poison weapon offers 1 of 3 strains; later relic picks can add more, and strains stack on the same enemy.

| Strain | Effect |
|---|---|
| Dizzy | Enemy stumbles, then attacks its own allies for 3 s. Elites only stumble. The boss is immune to turning |
| Sluggish | Slows movement and attack speed |
| Lethal | A normal enemy dies when its poison reaches full stacks. Elites and the boss take extra damage instead |
| Gas burst | On death, leaves a gas cloud that poisons others. A gas death cannot make another cloud |

Done when also: each strain works alone and all four together; a turned enemy can damage and be damaged by allies, and room clear still works.

## Added: elemental bursts

Every element can burst onto enemies nearby (5 m), as a relic pick or when its target dies with the effect on it.

| Element | Burst |
|---|---|
| Burn | Fire blast, sets neighbours burning |
| Freeze | Ice shards, chills; a frozen enemy shatters for more |
| Poison | The Gas burst cloud |
| Bleed | Blood spikes (stylised red shards, no gore), bleeds neighbours |
| Shock | Arc ring to all in range |

A death caused by a burst cannot start another burst. Bursts do not hurt the player. Show the radius briefly.

Done when also: each burst hits neighbours, applies its status and never chains endlessly.

## Added after T53

- With the Low gravity omen a double jump from a deck may clear the room walls. Check it and stop players leaving the room (or return them as the pit rescue does)
