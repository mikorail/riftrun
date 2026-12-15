# Riftrun: guide for AI agents

This is the one guide for every AI tool. `CLAUDE.md`, `GEMINI.md` and `.github/copilot-instructions.md` only point here, so edit this file.

Browser arena FPS with bots. Plain JS + three.js r128 from a CDN. No build step, no packages, no server: double-clicking `index.html` must keep working.

## Read first

1. This file.
2. `ROADMAP.md`: what is untested, what comes next, what is done.
3. `tasks/README.md`: the task board. If you were given a task number, follow the steps there and your brief. Its rules on reports and status apply to you.
4. `ONLINE.md`: only for multiplayer work. It is a plan, nothing in it is built.

## Working here

- Don't run tests, checks or builds unless the user asks. There are none in the repo.
- Don't commit or push unless the user asks.
- Don't download anything or add a dependency without asking.
- Say plainly what you did not run. Much of this code has never been launched: see "Needs a playtest" in `ROADMAP.md`. Don't report something as working because it is listed under Done.
- When an item ships outside the task board, move it to Done in `ROADMAP.md` and add what to try under "Needs a playtest".
- When a rule here turns out wrong or something new would trip up the next agent, update this file.
- If the working tree has changes you didn't make, leave them alone.

To run the game, open `index.html` in a desktop browser. It needs internet access for three.js and the font. Errors show in the browser console. `window.__rr` exposes `P`, `bots`, `TITAN` and `state` there for debugging.

## Code style

- Dense, short code with long lines. Match the file you are in; don't reformat it.
- Comments say why, not what. Most lines have none.
- Positions and velocities are `[x,y,z]` arrays in meters. y is up, and yaw 0 looks toward -z.
- Time is in seconds. Update functions take `dt`.
- Game text is short and plain, with no em dashes in new text.

## Layout

`index.html` holds the markup, `css/style.css` the styles, `js/` the game. Scripts load in this order:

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
| `maps-big.js` | Rift Valley and Blacksite, building helpers |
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
| `abilities.js` | Pilot abilities, holo decoys, smoke |
| `projectiles.js` | `PROJ` table, blasts, flash, fire, who-can-hurt-whom helpers |
| `ties.js` | Silence (EMP), harpoon, chains |
| `titan.js` | Player and bot Titans, riding, hijacking |
| `powers.js` | Bot abilities |
| `bomb.js` | T vs CT rounds |
| `upgrades.js` | Titan cores, looter perks, T vs CT shop, number-key panel |
| `draft.js` | Power draft, `allowed(own,power)` |
| `keys.js` | Key bindings |
| `input.js` | Keyboard, mouse, pointer lock, match `state` |
| `hud.js` | HUD pieces, match start/end/pause/leave, radar |
| `map.js` | Full-screen map |
| `update.js` | Player movement, camera, HUD refresh, main `loop` |
| `zone.js` | Team scores, king of the hill |
| `preview.js`, `menu.js` | Menu 3D preview, menu tabs, crates |
| `runs.js` | Loot, storm, waves, extraction |
| `boot.js` | Starts everything. Must stay last |

## Rules

- These are classic scripts sharing one global scope, because ES modules don't load from `file://`. Top-level names must be unique across all files.
- Code that runs while a file loads may only use earlier files. Inside functions, anything goes.
- For a new file, add a `<script>` tag before `boot.js` and a row to the table above.
- **Never reorder or insert into these lists, only append:** `ARCH`, `PATS`, `SHOOTERS`, `MELEES`, `MODES`, `MAPS`, `STYLES`, `PCLASS`, `TCLASS`. Saves store their positions, so a shift changes what players own or picked.
- **Don't change the length of `MAKERS` or `PALS` at all.** Weapon ids and finish colors are calculated from them.

## Recipes

**Weapon type:** append to `ARCH`, add its id to `alts` and `stk` in `weapons.js`, and to `GUNICON` in `badges.js`. `sfx` must exist in `SFX`. For a projectile, set `proj` and add it to `PROJ`. Each type creates 11 catalog weapons.

**Melee weapon:** append to `MELEES`, add its model to `buildBlade` and, if needed, its swing to `updateVM`.

**Power:** cooldown in `CD` (`player.js`), key in `abKey` (`input.js`) and `ACTIONS` (`keys.js`), button in `FOOTAB` (`hud.js`), effect in `useAbility` (`abilities.js`), entry in `POWERS` (`draft.js`). For bots, add a `use(...)` line in `botPowers`.

**Grenade:** entry in `PROJ` with `bounce` and `fuse`, name in `NADES` and `NADEN`, cooldown in `CD`, its effect where `updateProjs` handles the fuse, its name in the grenade branch of `useAbility`, entry in `POWERS`.

**Titan class:** append to `TCLASS`, add its look to `makeTitan`, and its core to `titanCore` and `botCore`. A new ability also goes in `titanAlt` and `botPowers`.

**Bot type:** entry in `BOTK`, then add it to `BOTMIX`. Say which powers it uses in `botPowers`.

**Arena:** a function in `LAYOUTS`, then append to `MAPS`: name, theme, layout, seed.

**T vs CT map:** rectangles in `BOMBMAPS`, then append to `MAPS` with half-width 56 and `'bomb'`. Use even numbers within ±54. Make sure all rooms connect and CT reaches both sites first.

**Mode:** append to `MODES`. Set it up in `initModeRun`, run it in `updateModes`, show its numbers in `updateHUD`, and end it through `checkEnd`, `wonMatch` and `endMatch`.

**Setting:** default in `S` (`core.js`), control in `index.html`, wired with `seg()` or `slider()`.

**Prop:** add a function to `prop` in `js/props.js` (e.g. `prop.myProp(x,y,z,turn)`). Build it with `_pbox`/`_pcyl`/`_psph`/`_pcon`/`_psign` so transforms bake into flat meshes in `worldG` using `wmat(col,surf)` and `mergeWorld` merges them. Keep moving pieces in `animG` with an `animItems` entry. If players should collide with it, push a simple `{min,max,col}` box into `solids`. Use `srng(seed)` instead of `srand()` for any decoration randomness.

**Badge:** entry in `BADGES`, then call `award(id)`.

## Gotchas

- Use `modeOf()` for the mode being played. `S.mode` is the menu choice and may differ while paused.
- `state` is one of `menu`, `starting`, `play`, `pause`, `over`.
- End a one-life run by setting `P.endT`, not `setTimeout`. Timers keep running while paused.
- Call `freeGeo(mesh)` when removing anything built per spawn or per match.
- Item ids (`u`): positive = owned, negative = looted this run. `keepFinishes()` converts them on extraction.
- `S` is one JSON blob under the local storage key `riftrun`. Give new fields a default in `core.js` so old saves load.
- Map size comes from `HALF` (half-width in meters, fifth `MAPS` field). `mapKind()` says arena, big or bomb, and `mapFits()` which modes may use it. Never hardcode 72. `isBig()` means a large map.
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
- `b.mesh` is hidden while a bot pilots a Titan; the visible mesh is `b.tit.mesh`.
- Keep reading `P.pc`, not `S.pcls`, during a match: class changes wait for the next one.
- `panelPick(n)` gets number keys before weapon switching does, for perks and the shop.
- New powers need an entry in `POWERS` (`draft.js`) and an `allowed()` check, or the draft can't limit them.
- `frozen()` is true during the buy phase. New player actions should check it.
- Online play is planned in `ONLINE.md`. Until then, prefer `foesOf(own)`/`hitsPlayer(own)` over new direct checks on `P`.
- Map layouts use the seeded `srand()`. Using `Math.random()` there would change the map every load.
- Escape any user-typed or weapon name with `esc()` before putting it in HTML.
