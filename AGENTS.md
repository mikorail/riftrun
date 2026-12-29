# Riftrun: guide for AI agents

This is the one guide for every AI tool. `CLAUDE.md`, `GEMINI.md` and `.github/copilot-instructions.md` only point here, so edit this file.

Browser arena FPS with bots. Plain JS + bundled three.js r128 (`vendor/three.min.js`). No build step, no packages, no server: double-clicking `index.html` must keep working.

## Read first

1. This file.
2. `ROADMAP.md`: what is untested, what comes next, what is done.
3. `tasks/README.md`: the task board. If you were given a task number, follow the steps there and your brief. Its rules on reports and status apply to you.
4. `ONLINE.md`: only for multiplayer work. It is a plan, nothing in it is built.

## Working here

- Don't run tests, checks or builds unless the user asks. The only one is `tools/smoke.js` (see `tools/README.md`): it shows the code runs without errors, not that it plays well.
- Don't commit or push unless the user asks.
- Don't download anything or add a dependency without asking.
- Say plainly what you did not run. Much of this code has never been launched: see "Needs a playtest" in `ROADMAP.md`. Don't report something as working because it is listed under Done.
- When an item ships outside the task board, move it to Done in `ROADMAP.md` and add what to try under "Needs a playtest".
- When a rule here turns out wrong or something new would trip up the next agent, update this file.
- If the working tree has changes you didn't make, leave them alone.

To run the game, open `index.html` in a desktop browser. It works offline with no internet access (three.js r128 and the Chakra Petch font are bundled in `vendor/` and `fonts/`). Errors show in the browser console. `window.__rr` exposes `P`, `bots`, `TITAN` and `state` there for debugging.

## Code style

- Dense, short code with long lines. Match the file you are in; don't reformat it.
- Comments say why, not what. Most lines have none.
- Positions and velocities are `[x,y,z]` arrays in meters. y is up, and yaw 0 looks toward -z.
- Time is in seconds. Update functions take `dt`.
- Game text is short and plain, with no em dashes in new text.

## Layout

`index.html` holds the markup, `css/style.css` the styles, `vendor/` three.js r128, `fonts/` Chakra Petch (`woff2`), `js/` the game. Scripts load in this order:

| File | Holds |
|---|---|
| `core.js` | Small helpers, saved settings `S`, difficulty |
| `skins.js` | Finish patterns, rarities, character list |
| `weapons.js` | Weapon archetypes, generated catalog `CAT`, `makeWeapon` |
| `modes.js` | Mode list, `modeOf()`, art styles |
| `classes.js` | Titan classes `TCLASS`, pilot classes `PCLASS`, grenade list |
| `renderer.js` | Scene, cameras, lights, sky, `freeGeo`, `mergeGeos`, shared textures |
| `surfaces.js` | Procedural seamless map surface textures (`surfTex`) and `SIGN_ATLAS` |
| `props.js` | Map props (`prop`), wall details (`wallDetail`), skyline, drifting clouds (`updateAnim`) |
| `world.js` | Themes, maps, layouts, collision queries |
| `maps-big.js` | Large maps (Rift Valley, Blacksite, Neon Sprawl, Sunspire, Crossreach, Permafrost, Mirewood, Heartland, Cinderfall, Saltbreak), building helpers |
| `maps-bomb.js` | T vs CT maps, carved from rectangles |
| `nav.js` | Bot path grid, A*, goals |
| `physics.js` | `moveEntity` |
| `audio.js` | Synthesized sound, `SFX` |
| `effects.js` | Pooled particles (800 cap), tracers, decals, shell casings, projectile models, power & world FX |
| `fx.js` | `burst`, `tracer`, `explosion`, `updateFx` wrappers over `effects.js` |
| `player.js` | Player `P`, cooldowns `CD`/`cd`, `TITAN`, input state |
| `models.js` | Loadout (`LO`, `WEAP`), shared model helpers |
| `titan-models.js` | Titan bodies (`makeTitan`), damage stages, `animateTitan`, 1st-person `titanArm` & controls, Titan FX |
| `pilots.js` | Characters (`makeHuman`), character animation (`animateHuman`), bot gear and weapons |
| `guns.js` | Weapon and melee models (`buildGun`, `buildBlade`), maker habits, finish effects |
| `bots.js` | Bot spawning and AI |
| `combat.js` | Damage, death, respawn, firing |
| `badges.js` | Kill icons, streaks, badges, kill feed |
| `abilities.js` | Pilot abilities, holo decoys, portals, smoke |
| `projectiles.js` | `PROJ` table, blasts, flash, fire, who-can-hurt-whom helpers |
| `ties.js` | Silence (EMP), harpoon, chains |
| `titan.js` | Player and bot Titans, riding, hijacking |
| `powers.js` | Bot abilities |
| `bomb.js` | T vs CT rounds |
| `payload.js` | Payload escort cart, tracks, and repairable turrets |
| `vehicles.js` | Drivable vehicles (`VEH`, `VEHICLES`, `VEH_SPAWNS`) for large maps |
| `hostiles.js` | Roaming non-humanoid hostiles (`HOSTILE_TYPES`, `HOSTILES`) for large maps |
| `upgrades.js` | Titan cores, looter perks, T vs CT shop, number-key panel |
| `draft.js` | Power draft, `allowed(own,power)` |
| `keys.js` | Key bindings |
| `input.js` | Keyboard, mouse, pointer lock, match `state`, `pressAction` and `pressMouse` |
| `gamepad.js` | Controller: match, panels and menus |
| `hud.js` | HUD pieces, match start/end/pause/leave, radar |
| `map.js` | Full-screen map |
| `update.js` | Player movement, camera, HUD refresh, main `loop` |
| `zone.js` | Team scores, king of the hill |
| `preview.js`, `menu.js` | Menu 3D preview, menu tabs, crates |
| `runs.js` | Loot, storm, waves, extraction |
| `daily.js` | Daily challenge seed, twists, score and streak |
| `descent.js` | Rift Descent: run flow, rooms, doors, relics, dash, parry, Grunt and Charger |
| `descent-foes.js` | Descent Slag Lobber and Vent Drone, hazards, starting gun element rolls and traits |
| `descent-boss.js` | Furnace Warden, its arena (`rdboss`), lava, weak points, stagger |
| `descent-arsenal.js` | Run-only Descent weapons `RDW`: melee, thrown and strange guns, their shots, models and offers |
| `descent-omens.js` | Rift Descent omens: offer, rules, enemy queue (14 alive at most), lightning |
| `descent-status.js` | Rift Descent elements: status effects, armor, crits, combos, poison strains, bursts |
| `descent-traps.js` | Descent secret stage: the hidden ledge, the third door, the trap gauntlet |
| `descent-biomes.js` | Descent Frost and Mire rooms, `RD_BIOMES` and the rolled run order, room modifiers, mirroring |
| `descent-swarm.js` | Descent Swarmer bodies: four creatures and hides, their scuttle, attack and death animation |
| `descent-mobs.js` | Lancer, Bulwark, Mortar, Swarmer, Glass Matriarch, Bog Leviathan, `RD_BOSSES`, relics from T44 |
| `descent-meta.js` | Scrap and the market, field tonic, souls (`S.rd`), unlocks |
| `descent-explore.js` | Descent biome hub: hub and vault rooms, doors between rooms, Rift Key, secrets, hub map |
| `descent-shrines.js` | Descent price shrines: health, curse, difficulty and Rift Pearl deals, pearl relics |
| `descent-modules.js` | Descent modules (`S.rd.mods`), one per boss, and the optional gate in each hub's west alcove |
| `descent-magpie.js` | Secret boss: Rift Feathers, the Nest, the Magpie, theft and recovery (`S.rd.magpie`) |
| `descent-speed.js` | Speedrun: seed code and `rdGen`, clock and splits, ghost, hold to restart. Stored under `riftrun-speed`, not `riftrun` |
| `descent-echo.js` | Rift Descent finale: the Echo, its hall `rdecho`, three phases and the parry duel |
| `descent-events.js` | Descent events: Rival Pilot, Courier, Wager, Blackout, Tinker, one per biome |
| `descent-neon.js` | Descent Neon theme, rooms, arena, hub and vault, `RD_BIOMES.neon` |
| `descent-tyrant.js` | Pulse Striker, Null Jammer, Prism Walker, bouncing discs, the Signal Tyrant |
| `descent-teach.js` | Descent training drill in the hub (`S.rd.learned`) and the parry prompt in boss duels |
| `descent-art.js` | Descent looks after `CONCEPT_ART/`: boss and foe models, event characters, altar, merchant, vault chest, far scenery |
| `boot.js` | Starts everything. Must stay last |

## Rules

- These are classic scripts sharing one global scope, because ES modules don't load from `file://`. Top-level names must be unique across all files.
- Code that runs while a file loads may only use earlier files. Inside functions, anything goes.
- For a new file, add a `<script>` tag before `boot.js` and a row to the table above.
- **Never reorder or insert into these lists, only append:** `ARCH`, `PATS`, `SHOOTERS`, `MELEES`, `GAUNTLETS`, `MODES`, `MAPS`, `STYLES`, `PCLASS`, `TCLASS`. Saves store their positions, so a shift changes what players own or picked.
- **Don't change the length of `MAKERS` or `PALS` at all.** Weapon ids and finish colors are calculated from them.

## Recipes

**Weapon type:** append to `ARCH` (include `rvert`, `rhoriz` and `pattern` `[dx,dy]` steps or `[]`; for heat-based energy/fuel weapons set `energy:1`, `heat` and `cool` instead of `mag`/`rel`, plus optional `flame:1`/`lightning:1`/`laser:1`; for barrel-heat magazine guns like the mini-gun set `heat`/`cool` alongside `mag`/`rel`, plus optional `spinUp`/`swapT`; for charged piercing hitscan like the railgun set `auto:1`, `spinUp`, `rail:1` and `pierce`; optional `ice:1`, `maxR`, `fall0`/`fall1`/`fallMin`, `noZoom:1`, `quiet:1`), add its id to `alts` and `stk` in `js/weapons.js`, and to `GUNICON` in `badges.js` (with any new silhouette in `ICON`). `sfx` must exist in `SFX`. For a projectile, set `proj` and add it to `PROJ` (plus `_buildProjData` in `effects.js` and `ammoUnit` in `weapons.js`). Each type creates 11 catalog weapons. Any `pistol:1` (non-energy) archetype supports dual-wielding via `S.dual[slot]`.

**Melee weapon:** append to `MELEES` (optional `tdmg` for Titan damage, `arc` for swing cone dot threshold), add its model to `buildBlade`, its icon `me<idx>` to `UI_ICON` (`badges.js`), and its idle/swing pose to `MEL_IDLE`/`poseBladeSwing` (`update.js`).

**Power:** cooldown in `CD` (`player.js`), key in `abKey` (`input.js`) and `ACTIONS` (`keys.js`), button in `FOOTAB` (`hud.js`), effect in `useAbility` (`abilities.js`), entry in `POWERS` (`draft.js`). For bots, add a `use(...)` line in `botPowers`.

**Grenade:** entry in `PROJ` with `bounce` and `fuse`, name in `NADES` and `NADEN`, cooldown in `CD`, its effect where `updateProjs` handles the fuse, its name in the grenade branch of `useAbility`, entry in `POWERS`.

**Titan class:** append to `TCLASS` (optional `sc`/`r`/`h`/`eye`/`dashCD` for non-standard scale or dash cooldown), add its look and `TITAN_TAG` entry in `titan-models.js`, its icon `tc<idx>` in `badges.js`, its muzzle flash in `effects.js` (`applyTitanFlash`), its cockpit style in `css/style.css`, and its core to `titanCore`, `botCore`, `triggerCoreStart` and `tickCoreFx`. A new ability also goes in `titanAlt`, `botPowers` and `UI_ICON` (`badges.js`).

**Bot type:** entry in `BOTK`, then add it to `BOTMIX`. Say which powers it uses in `botPowers`.

**Arena:** a function in `LAYOUTS`, then append to `MAPS`: name, theme, layout, seed.

**T vs CT map:** rectangles in `BOMBMAPS`, then append to `MAPS` with half-width 56 and `'bomb'`. Use even numbers within ±54. Make sure all rooms connect and CT reaches both sites first.

**Mode:** append to `MODES` and add its id to `MODE_GROUPS` (`modes.js`), or the menu won't list it. Set it up in `initModeRun`, run it in `updateModes`, show its numbers in `updateHUD`, and end it through `checkEnd`, `wonMatch` and `endMatch`.

**Setting:** default in `S` (`core.js`), control in `index.html`, wired with `seg()` or `slider()`.

**Prop:** add a function to `prop` in `js/props.js` (e.g. `prop.myProp(x,y,z,turn)`). Build it with `_pbox`/`_pcyl`/`_psph`/`_pcon`/`_psign` so transforms bake into flat meshes in `worldG` using `wmat(col,surf)` and `mergeWorld` merges them. Keep moving pieces in `animG` with an `animItems` entry. If players should collide with it, push a simple `{min,max,col}` box into `solids`. Use `srng(seed)` instead of `srand()` for any decoration randomness.

**Badge:** entry in `BADGES`, then call `award(id)`.

**Vehicle:** add an entry to `VEH` and a mesh branch to `buildVehicleMesh` in `js/vehicles.js`, then place spawn anchors in `VEH_SPAWNS` for large (`isBig()`) maps. Vehicles stay out of `solids` and `nav.js` so bot pathing is unaffected.

**Roaming hostile:** add a creature entry to `HOSTILE_TYPES` and its merged non-humanoid mesh builder in `js/hostiles.js`, then place `[x, z, type]` patrol anchors in `HOSTILE_SPAWNS` (`js/world.js`) for large (`isBig()`) maps. Keep hostiles out of `BOTK`/`BOTMIX` and `foesOf()` so existing bot and team logic stays untouched.

## Gotchas

- Use `modeOf()` for the mode being played. `S.mode` is the menu choice and may differ while paused.
- `state` is one of `menu`, `starting`, `play`, `pause`, `over`.
- End a one-life run by setting `P.endT`, not `setTimeout`. Timers keep running while paused.
- Call `freeGeo(mesh)` when removing anything built per spawn or per match.
- Item ids (`u`): positive = owned, negative = looted this run. `keepFinishes()` converts them on extraction.
- `S` is one JSON blob under the local storage key `riftrun`. Give new fields a default in `core.js` so old saves load.
- Map size comes from `HALF` (half-width in meters, fifth `MAPS` field). `mapKind()` says arena, big or bomb, and `mapFits()` which modes may use it. Never hardcode 72. `isBig()` means a large map.
- `MAPS` starts in `world.js`, then `maps-big.js` and `maps-bomb.js` push onto it. Append any new map after `maps-bomb.js` (never inside `world.js`'s initial literal) so existing `MAPS` indices never shift.
- `addBox` meshes are merged by `mergeWorld()` after the layout runs, so don't keep references to them. Collision uses `solids`.
- Spawn at least 0.06 above a floor. An entity that starts inside a box gets pushed to the box's far edge.
- Modes with `scarce:1` limit spare ammo (`P.res`) and use large maps. `P.res` is `Infinity` elsewhere.
- Finishes marked `v` can be salvaged for cores. Free crate finishes can't, or cores would be unlimited.
- Check default key codes (`keys.KeyW`), never the player's chosen key. `canon()` translates. Show keys with `kb('KeyV')`. New actions go in `ACTIONS`.
- Bots without a target walk via `followPath(b)`. To send one somewhere, set `b.goal` and clear `b.path`.
- The path grid is ground level only and is built once per map, so moving or breakable walls would need a rebuild.
- `damageBot(b,dmg,att,head,name,tag,tdmg)`: a bot in a Titan (`b.tit`) takes `tdmg`, or half of `dmg` without it. `damagePlayer(dmg,src,tdmg)`: the player's Titan also takes `tdmg`, but 2.4 times `dmg` without it.
- Effects take an owner: `'p'` or a bot. Pick targets with `foesOf(own)` and `hitsPlayer(own)`, so team rules hold.
- Add weapon archetypes at the end of `ARCH`. Catalog ids (`c121`) come from their order and are stored in saves.
- `S.load` slot ids are `'c...'` (catalog gun), `'u...'` (custom gun), `'m...'` (melee index in `MELEES`, via `isMeleeId()`/`meleeIdx()`/`meleeId()`), or `'g...'` (gauntlet index in `GAUNTLETS`, via `isGauntletId()`/`gauntletIdx()`/`gauntletId()`). Melee loadout slots have `LO[i].melee` and `WEAP[i].melee === true`, and gauntlet slots have `LO[i].gauntlet` and `WEAP[i].gauntlet === true`, both with no `spec`/`arch`.
- `b.mesh` is hidden while a bot pilots a Titan; the visible mesh is `b.tit.mesh`.
- Keep reading `P.pc`, not `S.pcls`, during a match: class changes wait for the next one.
- Rift Descent hooks: `rdOn()` is true in that mode, its enemies are `bots` with `b.rd` (driven by `rdBot`, not `updateBot`), and its rooms are map kind `'descent'`, pushed in `boot.js`. Use `P.maxHp`, not 100, for the player's health cap. Keep the daily challenge's mode and map pools free of it.
- Descent layouts remove the stock floor, walls and skyline and build their own. Outlines are in `RDROOM` (`descent.js`).
- The Descent secret stage is not in `RD.seq`: `RD.trap` is set while the player is in it, and `RD.room` stays on the room with the secret door. Its traps change `P.hp` themselves and never through `damagePlayer`, so it can't kill. Tiles that fall are moved in `solids`, never spliced, or the collision grid goes stale.
- Descent boss weak points are extra hitboxes: a new way of shooting must call `rdWeak` when `RD.boss` is set. Element and trait guns are copies made by `rdMod` on `WEAP`, so never write them back to `CAT` or `S.load`.
- Descent element damage goes through `rdHurt` by tag: `'auto'` (ticks) and `'chain'` apply nothing, `'burst'` (area damage) marks the enemy so its death can't burst again. A weapon is recognized by the name passed to `damageBot`, so pass the held weapon's `WEAP` name. Never call a chain, combo or burst from inside `damageBot`; set a flag or queue it (`descent-status.js`).
- The menu has one `#play` button, one preview canvas `#pv` and one `#matchopts` block. `menu.js` moves them between screens (`placePlay`, `move`), so don't add copies.
- `panelPick(n)` gets number keys before weapon switching does, for perks and the shop.
- New powers need an entry in `POWERS` (`draft.js`) and an `allowed()` check, or the draft can't limit them.
- The gamepad calls `pressAction` and `pressMouse`, so put what a press does there, not in the event listeners. A new action also needs a button in `gamepad.js` and a row in `PAD_KEYS`.
- Each `.prow` in `#panelhud` must answer to its number key in order, because the gamepad picks rows that way.
- `frozen()` is true during the buy phase. New player actions should check it.
- Online play is planned in `ONLINE.md`. Until then, prefer `foesOf(own)`/`hitsPlayer(own)` over new direct checks on `P`.
- Map layouts use the seeded `srand()`. Using `Math.random()` there would change the map every load.
- Rift Descent meta (`descent-meta.js`): `S.rd` holds banked souls, the dropped pile (`drop.room` is a depth, `RD.depth`, not a node) and unlock ranks. Unlocks are copied to `RD.up` when a run starts; use `rdBaseHp()` and `rdMaxCh()`, not 120 or 2. In a run change `P.maxHp` only through `rdSetMax()`, where Glass, Hollow Heart and the shrine health price add up. `rdSettle` runs once per run, on a win or a death. Leaving a run banks nothing. Shield damage with `rdPlate`.
- Descent module gates lead to optional rewards only, never to anything a run needs. A gate's barrier is taken away with `rdBreak` (moved), not spliced out of `solids`, mid-room.
- What can follow the third boss is a list, `RD_FINALES` (`descent.js`); each boss arena has `exits` for its doors. There is no door out: the Echo (`descent-echo.js`) is always ready and beating it ends the run in `rdRunWon()`. A new finale goes before it in the order and must lead on to `rdFinaleOffer()`.
- A Descent boss with `rd.cut(b,dmg)` changes damage before the phase floor clamps it. Enemy bolts from `rdShoot` can carry `q.w.onHit`, run when they hit the player.
- The Magpie takes `WEAP`/`LO`/ammo slots out mid-fight and `rdLootReturn()` puts them back. Don't assume the loadout's length or order is fixed during a run.
- Moving boxes already in `solids` needs `_gHalf=0` afterwards, or the collision grid keeps them where they were.
- A Descent run is `RD.seq`, rolled by `rdSequence()`: three of the four biomes in random order, six nodes each (hub, two wings, market, vault, boss). `RD.room` is the node you are in, `RD.depth` (0 to 11) sets difficulty and soul piles, `RD.bi` is the biome's place in the run. `RD_LINKS` says which nodes connect, and a room needs one door spot per link. Rooms are reloaded on every visit, so anything that must last goes on the `RD.seq` node, not on `RD`. `RDMAPS` indices are fixed per room, so never assume Cinder comes first, or that it is in the run at all. A new biome appends its maps after the older descent maps (`rdHubVault` for hub and vault) and fills `RD_FEATHERAT`, `RD_EVWAVE` and a module gate.
- Read a Descent room's spots with `rdRoomNow()`, not `RDROOM`: a mirrored room is flipped after it is built (`RD.flip`, only set while loading).
- Boss helpers in Descent are bots with `rd.prop` (clones, pylons): no loot, omens or venom, and they are removed when dead. A dived boss has `phT>0`, so `rdHurt` and targeting skip it.
- Rift Descent weapons live in `RDW` (`descent-arsenal.js`), never in `ARCH` or `MELEES`. A new one needs an entry there, a model branch in `rdArmModel`, and for a gun a branch in `rdFire`. Its `LO` entry is `{rd:id}` and `RD.mel` holds the melee. Neither is saved.
- Rift Descent omens: spawn enemies with `rdSpawn` then `rdFeed` (keeps 14 alive at most), use `rdMaxCh()` for dash charges and `rdGive` for relics. Size anything on the Warden by `b.rd.k`, which Triple crown sets.
- Rift Descent speedrun (`descent-speed.js`): anything a run rolls for the player (rooms, offers, drops, shop stock, elite traits) draws from `rdGen(key)`, never `RD.rng` directly, which is for combat. Put the room in the key. A speedrun writes no souls, pile or modules; test ownership with `rdHasMod(id)`.
- Escape any user-typed or weapon name with `esc()` before putting it in HTML.
