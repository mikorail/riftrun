# T13: Characters

## Goal

Characters look like people in armor with their own identity, and move like it.

Read `tasks/ART.md` first.

## Now

`makeHuman` builds six body types from boxes. Only the legs swing. Arms, head and gun are frozen in one pose, and dying tips the body over stiffly.

## Build

### 1. Move the code

Move `makeHuman` unchanged into a new `js/pilots.js` loaded right after `models.js`. Check the game runs, then improve it.

### 2. Bodies

- Rounded and tapered limbs, real joints at knees and elbows, hands that hold the gun, boots with soles, layered armor.
- Each of the six body types is clear from its outline alone: pilot, heavy, scout, mystic, synthetic, soldier.
- Better helmets for all five types, with a glowing visor.
- The 33 characters each get one thing of their own: a cape, antenna, scarf, horns, tank, bandolier, hood or halo. Read their names for ideas.
- Add 7 new characters at the **end** of `SHOOTERS`, making 40.
- Small marks for pilot classes, such as a quiver for Ranger or a satchel for Demolisher, shown on the player's character in the menu.

### 3. Bots you can read

- A bot's weapon model matches its type: bow, spear, bazooka, sniper, chain gun. Today it is one stretched gun (`BOTK[kind].gun`).
- Add one shape per type that shows from far away: long barrel over a sniper's shoulder, ammo drum on a heavy, quiver on an archer.
- Elites and bosses get their own armor, not just a larger size.

### 4. Movement

Code-driven, with no animation files:

- Run with knees, arm swing and a slight lean. Walk, strafe, jump, fall, land, slide.
- Aim: upper body and gun tilt up and down toward the target.
- Recoil on firing, a flinch when hit, and a stunned and a blinded pose.
- Death falls away from the shot, in three variations.
- Holo decoys use the same movement.

## Keep working

- Other code uses `userData.legs` (two objects, rotated on x by `bots.js` and `abilities.js`) and `userData.gun`. If you replace them, update those lines and put all movement in one `animateHuman(mesh, state, dt)`.
- `headBox` and `bodyBox` don't change. The visible head must sit inside the head box in **every** pose, or headshots miss. Leaning and sliding must not move it out.
- Name tags, the red scan outline (`ghost`) and the sniper `glint` are added to the mesh by `bots.js`.
- `makeHuman(sk, ghost, team)` with `ghost` true is the see-through decoy.
- Bots farther than about 50 m can skip knees, flinch and fingers.

## Files

`js/pilots.js` (new), `js/models.js`, `js/skins.js` (`SHOOTERS` only), `js/bots.js`, `js/abilities.js`, `js/powers.js`, `js/menu.js` (character preview), `index.html`, `AGENTS.md`

## Done when

- [ ] Screenshots: all 40 characters in a lineup, all 8 bot types, and a black silhouette of each body type
- [ ] At most 12 draw calls per character
- [ ] With the hit boxes drawn for debugging, heads stay inside while running, sliding, aiming up and falling. Remove the debug drawing after
- [ ] 20 bots fighting is no slower than before
- [ ] An old save still has the same character selected
