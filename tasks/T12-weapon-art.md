# T12: Weapons and finishes

## Goal

The gun in your hands is what you look at all match. Make all 14 weapon types and 6 melee weapons look designed, and make rare finishes feel worth getting.

Read `tasks/ART.md` first.

## Now

`buildGun` in `models.js` assembles every gun from plain boxes and cylinders. `buildBlade` does melee weapons. Finishes are one pattern wrapped over the gun body.

## Build

### 1. Move the code

Move `buildGun`, `buildBlade` and their helpers, unchanged, into a new `js/guns.js` loaded right after `models.js`. Check the game still runs before changing any looks. `titanArm` and everything from `rebuildGuns` down stay where they are.

### 2. Weapon shapes

- Each type gets its own silhouette: bevelled receivers, shaped grips with trigger and guard, stocks with cut-outs, barrels with a visible bore, magazines with ribs and a top round, proper sight housings with glass and a dot.
- The 11 makers (`MAKERS`) each get one or two habits, such as angular vents, rounded shrouds, wood furniture or exposed coils, so two rifles from different makers differ. The maker is the first word of the catalog name.
- Everything a weapon lists must show: barrel length, sight, stock, muzzle, magazine size.
- The bazooka, bow, spear and chain gun get the same care. The loaded rocket, arrow or spear is visible, and gone when empty.

### 3. Hands and movement

- Proper gloved hands with fingers around the grip, and sleeves matching the chosen character.
- Reloads that show the action: magazine out and in, shotgun shells, revolver cylinder, new arrow, new rocket. Fit them to the weapon's `rel` time, including perks.
- Bolt or slide moves on each shot. Small idle sway. A quick raise when switching.
- Each melee weapon gets its own swing with a short trail.

### 4. Finishes

- Redraw the 19 patterns at 512 px with more depth and crisper edges.
- Add 6 patterns at the **end** of `PATS`, each with a `DRAW` entry and a place in `CRATES`. Pick a rarity for each.
- Epic and above get a surface effect: metallic sheen, moving glow along the lines, or a color shift with viewing angle. Mythic moves slowly.
- Wear shows on edges first, then flat areas.
- The kill tracker becomes a small counter on the gun showing its number.

## Keep working

- `buildGun` returns a group with `userData.flash` and `userData.mz`. `update.js` uses both.
- The same function builds loot on the ground and menu previews, where `arms` is false. Those need a cheaper version: at most 4 draw calls each.
- Sights must line up with the crosshair when aiming. `updateVM` sets the position, so check every sight type.
- Scoped weapons hide the gun at full zoom.
- `itemTex` keeps one texture per owned item. 512 px uses four times the memory, so free textures of items that are not shown.

## Files

`js/guns.js` (new), `js/models.js`, `js/skins.js`, `js/menu.js` (crate lists only), `js/update.js` (`updateVM` only), `js/renderer.js`, `index.html`, `AGENTS.md`

## Done when

- [ ] Screenshots of all 14 types in hand and aiming, all 6 melee weapons, and one finish of each pattern
- [ ] At most 12 draw calls for the held weapon with arms
- [ ] Every sight lines up with the crosshair
- [ ] An old save still shows the same finishes on the same guns
- [ ] Reload animations end exactly when the ammo refills, on the fastest and slowest guns
