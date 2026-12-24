# T18: Fix the hand and grip anatomy on held weapons

## Goal

The hand holding a weapon in first person reads as a flat, disconnected slab, not a hand gripping a gun. Screenshots from T16 (`tasks/reports/T16/ar-full-auto-recoil.png` and `pulse-mid-fight.png`) show a smooth orange/red block jutting out under and behind every weapon, with no visible fingers or wrist, and it doesn't look attached to the grip. Look at those two images first, then at the weapon in the running game up close, before touching code.

## Build

- Open `index.html`, equip a few different weapon types (a rifle, a pistol, the energy weapon, one with `pist:1`), and get close to the first-person view (zoom in on a screenshot, or get the camera close). Compare what you see against `addGlovedHand` in `js/guns.js`, which is what builds this.
- Diagnose why it reads as a slab rather than a hand: likely candidates are the forearm sleeve box (`B.chamf(arr,.086,.086,.34,...)`, a long smooth box with no taper or transition into the palm) dominating the silhouette, the fingers being too small or packed too close to read as separate shapes from normal play distance, or the grip anchor (`gx,gy,gz`) passed from each call site (`line 888` for the right/trigger hand, `891` for the left/support hand, plus the melee call sites at `632`, `633`, `654`, `957`) landing somewhere that doesn't actually sit at the weapon's grip.
- Fix it so the hand looks like a hand: a wrist that connects to a visible forearm without one giant flat box dominating, fingers that read as fingers (wrapped around the grip, not a single smooth lump), and the whole thing actually appears to be holding the gun rather than floating near it.
- Check it on at least: one rifle (`ar`), one pistol-shaped grip (`pistol` or `revolver`), the bow or spear (different `mode`, see the `mode==='blade'||mode==='spear'` branch), and the energy weapon from T16. They don't all have to look identical, since their grips differ, but none should look like a disconnected slab.
- Don't change anything about weapon stats, the recoil/pattern system from T16, or which weapons exist.

## Files

`js/guns.js`

## Done when

- [ ] Close-up screenshots of the first-person hand on at least 3 different weapon types (including one pistol-grip weapon and the energy weapon), in `tasks/reports/T18/`
- [ ] The hand visibly has fingers and a wrist, not one smooth block
- [ ] It looks attached to the grip, not floating near it
- [ ] Draw call budget for held weapons is unchanged (still within what T12 set)
- [ ] No weapon stat, recoil value, or existing geometry elsewhere on the gun changed
