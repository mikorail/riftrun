# Riftrun roadmap

Detailed briefs for other agents are in [tasks/README.md](tasks/README.md). That board sets the order. Move an item to Done when it ships and is reviewed.

## Needs a playtest

Written but not yet played:

- Descent new looks from `CONCEPT_ART/` (`descent-art.js`, Swarmers in `descent-swarm.js`), smoke tested and seen only as still renders: walk, aim and death poses of the new Bulwark, Striker, Echo, Rival and Courier bodies, Swarmer leg and wing motion; check all six bosses for parts that float, clip or face backwards (Warden hammer swing and back vents, Matriarch crystal and halo, Leviathan jaw, Tyrant glaive, Echo shards, Magpie monocle), Spore Mortar and Null Jammer walking and dying, Bulwark, Striker, Prism Walker, Rival, Courier, Tinker, shrine altar, market keeper, vault chest, and the far scenery in each biome
- Descent training drill: is the dash and parry lesson clear, is the bolt timing learnable, does the orb get in the way
- Swarmer redo: do the four creatures read well in a fight, frame rate with 14 alive
- Neon and Signal Tyrant (T59): the blackout parries, disc bounces, reaching the new decks, secret stage now missing when a run has no Cinder, backwards sign text in mirrored rooms
- Events (T58): is Blackout too dark, the hitch when its lights change, catching the Courier, winning a melee-only Wager
- Echo finale (T57): fairness of the copied guns and the last parry duel; shield orbs count in the kill feed
- Magpie (T56): can a player find the three feathers, is theft fair, drop timer, and mirrored rooms now that their collision matches what you see
- Speedrun (T48): the clock, splits and ghost in a real run, hold Backspace (Back+Y) to restart, whether the third gun slot should be off too
- Modules and gates (T47): do players notice and understand the west-alcove gates, grappling the crystal ring, cache reward sizes
- Price shrines (T46): are the deals worth it, pearl rarity, curses, the easier vault ledge
- Descent exploration (T45): run length at 18 to 24 room visits, finding the hub doors and secrets, the vault ledge, the map
- Frost and Mire (T44): length of a 12-room run, Glass Matriarch and Bog Leviathan fights, room modifiers, biome difficulty steps
- Descent market and souls (T43): prices, drop rates, tonic timing, soul reclaim, an old save from your own browser
- Gamepad (T50): a real controller, stick feel, aim assist, sound after a pad-only start, a full match on the pad
- Secret trap stage (T54): finding the ledges, trap fairness and tells, dark shaft walls, jumping the beam, eject HP
- Descent elements (T55): status readability, armor bar, venom strains, burst chaos, ricochet feel, fight length
- Descent omens (T53): are the rewards worth it, lightning warning, triple boss length, low gravity over walls
- Descent arsenal (T52): feel and damage of all ten, losing Shatter with a descent gun, melee against drones, weapon door and market stall
- Descent rooms (T51): start from the new menu (not tested together), outlines and heights, pit falls, Warden visibility, boss stuck on cover, frame rate
- New menu (T49): start a match from Home, pause with Esc and resume, loadout gun preview size, crates, key rebinding, small windows
- Furnace Warden (T42): all three phases, lava and islands, reaching the back vents, fight length per class, tells and sound, frame rate and load hitch in the arena
- Rift Descent (T41): dash and parry feel, Grunt and Charger tells and sound, gold against lava and embers, parrying attacks from behind, saber and shield block length, room-change hitch
- File split: menu loads, every mode starts
- Leave match, then start a different mode
- Change mode while paused, then resume
- Die in battle royale, pause before the results show, resume
- Extract with a rare gun, find its finish in Crates
- Vault crate price (500 cores) against real extraction hauls
- Rift Valley and Blacksite: frame rate, doors, bots getting stuck indoors
- Bots climbing stairs/roofs: human playtest, every arena layout, Blacksite Reactor catwalks, other T vs CT maps, long Battle Royale storm runs, other art styles
- Royale pacing on the large map: storm speed, ammo, loot amount, 2x bots
- Melee reach, damage and swing look for all six weapons
- Bot types: rusher up close, sniper at range, heavy. Snipers only mode is now slower and hits harder
- Badge popups and kill feed readability
- Salvage values against the Vault crate price
- Bot paths: mazes, doorways, following a lost target, escaping the storm
- Frame rate when many bots search for paths at once on Rift Valley
- Rebind, swap two keys, reset, reload the page
- Hold the map key on an arena and on both large maps
- Sniper glint: visible at range, enough time to react
- Titans: all 5 classes, bot Titans, hull values, time needed to destroy one on foot
- Hijack: climb, arc smoke, battery rip, theft of your empty Titan
- Each projectile: bazooka, bow, spear, chain gun, frag, smoke, flash, EMP, mine
- Harpoon and chain on pilots, Titans and the player
- Bot powers on each difficulty: too many flashes, stuns or silences in a row
- T vs CT: planting, defusing, side swap, spectating after death, match end
- Pilot classes and how much the perks matter
- Frame rate with several Titans and fires at once
- Titan cores: charge speed, each of the 5 effects, bot versions
- Looter perks: number keys pick, then go back to switching weapons
- Sandgate, Railhead, Old Quarter: lane timing, cover, sight lines, bots reaching both sites
- Draft: turn order, each side limited to its picks, grenades when only some are drafted
- T vs CT shop: prices, starting money, what carries over, frozen during buying
- Big map pop-ins, water/ice seams, desert sand texture and driving vehicles while holding dual pistols or reloading
- Whether turning Shadows off actually fixes stutter on the hardware that was seeing it; the bot-targeting fix feeling right in a real match with several bots
- Cinderfall and Saltbreak: never opened in a browser yet (only headless Node checks), concept sketches weren't generated (image service was at capacity when T37 ran), lava DoT damage amount/tick feel, bridge width/safety on Saltbreak
- Railgun, Slug shotgun, Machine pistol, Laser rifle: never fired in a real match, no visual check of models/icons/HUD bars, bot use of these four
- Kestrel and Bastion: never flown/driven in a real match, flight feel (climb/dive/bank), APC's fixed-gun arc against a moving target
- Skywraith and Rift Behemoth: never fought in a real match, flyer's evasive movement and altitude band, Behemoth's slam/shockwave damage and feel against players/bots

## Next

1. **Balance pass.** No brief yet, needs the user's notes from playing. T02's report has a first set of observations to start from.

## Later

- Unapproved ideas, including the Rift Descent roguelike: see [IDEAS.md](IDEAS.md)
- A loadout you risk losing in extraction
- Objective modes: capture the flag
- Generated music that follows the action
- Online steps 2 to 8, see [ONLINE.md](ONLINE.md)

## Done

- Descent training drill and parry button, four new Swarmer bodies, and fixes from two code reviews (boss grapple stun, secret stage heal, speedrun gun slot, short stairs, open secret alcoves, event doors and stall, and smaller relic and shield bugs)
- Rift Descent Neon biome (T59): Signal Tyrant and Signal Key; a run takes 3 of the 4 biomes
- Rift Descent events (T58): Rival Pilot, Courier, Wager, Blackout, Wandering Tinker, one per biome
- Rift Descent finale (T57): the Echo copies your gun and movement; the run is won only by beating it
- Rift Descent secret boss (T56): the Rift Magpie steals relics and guns; fixed mirrored rooms colliding at unmirrored spots
- Rift Descent speedrun (T48): seed code, real-time clock, biome splits, best-run ghost, hold to restart
- Rift Descent modules and gates (T47): each boss grants a module that opens an optional cache in another biome's hub
- Rift Descent price shrines for health, risk and pearls (checked by script, not played)
- Rift Descent biome hubs with wings, a locked vault, keys and secrets (checked by script, not played)
- Rift Descent biomes: Frost and Mire, two bosses, four enemies, room modifiers, eight relics (checked by script, not played)
- Rift Descent market, field tonic, souls and unlocks (checked by script, not played)
- Gamepad support, including menu navigation (checked with a fake pad, no real controller tried)
- Rift Descent secret trap stage (checked by script, not played)
- Rift Descent elements: burn, freeze, poison strains, bleed, shock, armor, bursts and ricochet (checked by script, not played)
- Rift Descent omens: swarm, glass, elite blood, triple crown, restless sky, blood moon, low gravity (checked by script, not played)
- Rift Descent arsenal: staff, lance, Excalibur, katana, super punch, kunai, shuriken, paint cannon, shard needler, bile spray (checked by script, not played)
- Descent rooms reshaped: non-square outlines, props, several heights, cool stone against lava (checked by script, not played)
- Menu revamp: Home with one-click Play, Play, Loadout, Collection and Settings tabs (checked by script in headless Firefox, not played)
- Rift Descent step 2: Furnace Warden boss, two enemies, Flare and Rime with Shatter, four gun traits (checked by script in headless Firefox, not played)
- Rift Descent step 1: a three-room mode with dash, parry, two enemies and four relics (checked by script in headless Firefox, not played)
- Fixed bots always picking the player over other bots as a target: `scanTargets` scored the player's distance at `×0.7` (lower score wins) against `×1` for bots, so bots looked artificially closer than any real bot at the same distance. Removed that bias.
- Shadow-pass perf: swapped the default shadow type from `PCFSoftShadowMap` to the cheaper `PCFShadowMap` (the shadow camera follows the player and re-renders every frame), and added a Shadows On/Off setting for stutter on weaker GPUs
- Shader-compile stutter: `loadMap()` now calls `renderer.compile(scene,camera)` right after building the map, so every shader for that map's materials compiles once up front instead of hitching mid-match the first time a new biome/texture/effect actually comes on screen. Checked for console/texture errors across all 43 maps and all 5 art styles: found none
- Two more large maps: Cinderfall (volcanic/ash badlands, half-width 230, a lava river with real damage-over-time hazard, 3 bridges, 7 POIs) and Saltbreak (coastal archipelago, half-width 235, 7 bridges/causeways over open water, lighthouse, sea-stack citadel). Both independently reachable by `buildNav()`/`findPath()`, verified headless
- 4 more gun archetypes: Railgun (charged, pierces 2 targets in a line), Slug shotgun, Machine pistol (dual-wieldable), Laser rifle (continuous beam). `ARCH`/`CAT` append-only, verified byte-identical up to the new entries
- 2 more vehicles: Kestrel (light attack jet, true forward flight, forward-fixed twin autocannons) and Bastion (heavy 8-wheel APC, fixed-arc roof MG). Shared vehicle-control code (`updatePlayerVehicle`/`fireVehicleWeapon`) branched for these without changing the 4 existing vehicles' behavior, confirmed by diff
- 2 more roaming hostiles: Skywraith (flying, ranged plasma bolt, patrols a 7.5-18.5m altitude band) and Rift Behemoth (heavy ground, 3.2x the Stalker's HP, slam melee). Generalized a few hardcoded Stalker-specific numbers (vertical center, knockback) to scale by each hostile's own size/weight, verified the Stalker's own numbers come out effectively unchanged. Also fixed a real latent bug while here: a hostile's ranged attack hitting a bot's Titan could pass the hostile object into Titan kill-feed/targeting code that only expects `'p'` or a bot, which would have broken once any hostile got a ranged attack (the Stalker never could) — now nulled out safely
- Visual pop-in, z-fighting and vehicle viewmodel fix pass: raised big-map small-prop cull distance past fog, increased camera depth precision and far plane (`0.18` to `1100`), clamped skyline geometry outside map walls on all 43 maps, merged overlapping water/ice sheets into disjoint unions (`_unionRects`), staggered ground/road/decal layers, deepened sand/snow texture contrast, fixed the frame-1 Battle Royale storm pillar glitch, and removed stray vehicle camera blocks crashing `updateVM()` with dual pistols or mid-reload
- Works fully offline: three.js and the font are bundled locally, no outside requests
- Collision performance: a spatial grid replaces brute-force checks (hitsAt ~17x faster, moveEntity ~11x faster, map load ~13% faster on Rift Valley), with 0 behavior differences verified across 5 maps
- Daily challenge: a seeded, shared-for-everyone mode/map/loadout/twist each day, with a score, best and streak
- Bots now follow the T vs CT money rules: cheap/pistol rounds, team saves after losses, armor, keeping gear on survival
- Fixed the first-person hand/grip: a mis-rotated forearm was rendering as a disconnected flat slab on every weapon
- A melee weapon can be equipped in a loadout slot and switched to/swung like a gun, independent of the always-available quick-melee key
- Recoil that redirects actual shots (not just the camera), per-weapon climbing spray patterns, and a heat-based Pulse rifle energy weapon
- Bots use stairs and reach rooftops: multi-floor pathing with one-way drops, height-aware goal picking (snipers/archers prefer high ground), and chase hysteresis so a bot climbing after you doesn't strafe off the stairs
- Four new melee weapons (Katana, Storm katana, Relic blade, Overdrive gauntlet), the Aerial Rigger pilot class (dual grapple), Elemental gauntlets (fire/ice/surge on the three mouse buttons), the Strider power-armor Titan class, five more T vs CT maps, Portal power and the Rift Vault arena, Payload mode with repairable turrets, and the Gravity grenade (freezes movement, still damageable)
- Two new PUBG-scale large maps, Neon Sprawl and Sunspire, bigger (half-width 230-240) and denser than Rift Valley/Blacksite, each with a multi-tower vertical landmark reachable via T06's pathing
- Crossreach: the biggest map yet (half-width 300), split into 3 biome zones (frostpine highlands, timberlands, badlands) around a winding river, crossed by two named bridges (Ironspan, Stone Viaduct)
- Permafrost: a tundra map (half-width 230) with 8 asymmetric regions around Mirror Lake and Crag Ridge, laid out from a generated top-down concept sketch first
- Mirewood: a tropical swamp/jungle map (half-width 220) with a Sunken Temple, Blackwater Marsh and a stilt village, also laid out from a concept sketch first
- Heartland: a farmland/town/jungle map (half-width 225) with a dense multi-story Market Square town, surrounded by farms (Redbarn Homestead, Southgrain Silos) and a jungle fringe with Overgrown Ruins
- Terrain contour on all 8 big maps now: a named mountain peak, a bridged canyon/gorge, and rolling hills on each (Crossreach/Permafrost/Mirewood/Heartland and Rift Valley/Blacksite/Neon Sprawl/Sunspire), all re-verified reachable by bot pathing, including Payload track clearance on Rift Valley/Blacksite
- 4 drivable vehicles on the large maps: Dune Runner (buggy), Ironclad (tank with mouse-aimed turret), Volt Bike, and Skiff (hover transport)
- 10 new gun archetypes (compact SMG, sawn-off, grenade launcher, flamethrower, mini-gun, crossbow, light sniper, lightning, ice, mine gun) and dual pistols
- The Rift Stalker: a roaming four-legged non-humanoid hostile on all 8 big maps, aggroes on whoever is closest (players or bots, any team)
- Full playtest pass: fixed 9 real bugs (preview resize, radar sky lid, extra post-match frame, loadout reload lockout, Titan rodeo race, Gun Game banner/dead-spec leaks, match-state carryover, tree canopy sightlines/indoor props, T vs CT teammate spectating), wrote balance notes with no numbers changed
- Movement: wallrun, double jump, slide, grapple
- Abilities: time bend, smoke, stim, pulse blade, phase shift, holo decoy, Titan
- 26 maps, 110 weapons, workshop, finishes, crates, characters
- 8 modes and 5 art styles
- Leave match, and mode changes that wait for the next match
- One-life modes end correctly after a pause
- Extracted finishes are kept, cores buy Vault crates
- Battle royale bots drop loot
- Volume, field of view, invert Y, career stats
- Geometry and loot textures freed between spawns and matches
- Single file split into CSS and JS files
- Two large static maps: Rift Valley (360 m) and Blacksite (300 m), with named regions and fixed extraction points
- Map boxes merged into chunks to cut draw calls
- Melee: knife, rift blade, hammer, Titan fist, backstabs
- Kill icons, kill streaks, 18 badges with career totals
- Boss health bar
- Salvage finishes for cores, equipped finishes protected
- Limited spare ammo in battle royale and extraction
- Bot types: rifle, rusher, sniper, heavy
- Bot pathfinding, and bots search where they last saw you
- Key rebinding
- Full-screen map with regions, storm, next storm ring and extraction points
- Sniper bots glint before firing at you
- 5 Titan classes with their own gun, ability and stats
- Bots call Titans, climb yours and steal it when empty
- Hijack enemy Titans, rip batteries, finish them with a Titan fist or sword
- Bazooka, bow, throwing spear and chain gun
- Frag, smoke, flashbang and EMP grenades, arc mines, harpoon
- Silence, harpoon drag and chain tether on pilots and Titans
- 7 pilot classes, 8 bot types, bot powers
- Battle axe, plasma saber and riot shield
- T vs CT bomb mode
- Titan cores for all 5 classes, used by bots too
- 10 looter perks, pick one of three on level up
- T vs CT buy phase with money, guns, armor and grenades
- Three T vs CT maps: Sandgate, Railhead, Old Quarter. Arenas are no longer used there
- Power draft with bans and picks, for any mode
- Map art kit, and all 26 arenas plus Rift Valley and Blacksite dressed with themed props, skylines and weather
- Reworked weapon, melee and finish art for all 14 archetypes and 6 melees, plus 6 new finish patterns
- Rebuilt character art and movement for all 40 characters, 8 bot types and holo decoys
- Rebuilt Titan art, hull damage stages and class-specific cockpits for all 5 classes
- Pooled, reused effects for particles/tracers/projectiles/ties, surface-matched impacts, and icons/thumbnails across the whole interface
- First launch: menu, tabs, all 9 modes, pause and draft run without errors in headless Firefox
