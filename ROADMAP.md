# Riftrun roadmap

Detailed briefs for other agents are in [tasks/README.md](tasks/README.md). That board sets the order. Move an item to Done when it ships and is reviewed.

## Needs a playtest

Written but not yet played:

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

## Next

1. **Balance pass.** No brief yet, needs the user's notes from playing. T02's report has a first set of observations to start from.

## Later

- A loadout you risk losing in extraction
- Objective modes: capture the flag
- Generated music that follows the action
- Online steps 2 to 8, see [ONLINE.md](ONLINE.md)

## Done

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
