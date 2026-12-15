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
- Rift Valley and Blacksite: frame rate, stairs, doors, rooftops, bots getting stuck indoors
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

## Next

1. **Map art kit and T vs CT maps.** [T10](tasks/T10-map-art-kit.md)
2. **Map art for every other map.** [T11](tasks/T11-map-art-all.md)
3. **Weapon, melee and finish art.** [T12](tasks/T12-weapon-art.md)
4. **Character art and movement.** [T13](tasks/T13-character-art.md)
5. **Titan art.** [T14](tasks/T14-titan-art.md)
6. **Effects, icons and interface.** [T15](tasks/T15-effects-interface.md)
7. **Playtest and fix.** [T02](tasks/T02-playtest.md)
8. **Offline play.** [T03](tasks/T03-offline.md)
9. **Bots buy too.** [T04](tasks/T04-bots-buy.md)
10. **Performance.** [T05](tasks/T05-performance.md)
11. **Bots use stairs and roofs.** [T06](tasks/T06-bots-climb.md)
12. **Daily challenge.** [T07](tasks/T07-daily-challenge.md)
13. **Gamepad.** [T08](tasks/T08-gamepad.md)
14. **Online step 1.** [T09](tasks/T09-online-rooms.md)
15. **Balance pass.** No brief yet, needs the user's notes from playing.

- Full playtest pass: fixed 9 real bugs (preview resize, radar sky lid, extra post-match frame, loadout reload lockout, Titan rodeo race, Gun Game banner/dead-spec leaks, match-state carryover, tree canopy sightlines/indoor props, T vs CT teammate spectating), wrote balance notes with no numbers changed

## Later

- A loadout you risk losing in extraction
- Objective modes: capture the flag, payload
- Generated music that follows the action
- Vehicles or ziplines for the large maps
- Online steps 2 to 8, see [ONLINE.md](ONLINE.md)

## Done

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
