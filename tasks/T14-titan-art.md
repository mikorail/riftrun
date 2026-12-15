# T14: Titans

## Goal

Calling a Titan should feel huge. Five machines with their own character, outside and in the cockpit.

Read `tasks/ART.md` first. T13 comes before this, so reuse its movement approach.

## Now

`makeTitan` builds one body of about 20 boxes, slightly varied per class. Legs swing from the hip. Inside, you see a gun arm and a tinted screen.

## Build

### 1. Bodies

Move `makeTitan` and `titanArm` to a new `js/titan-models.js` loaded right after `models.js`, then rebuild the look:

| Class | Character |
|---|---|
| Vanguard | All-round soldier, squared armor, rotating chaingun, rocket pods |
| Ember | Furnace on legs, glowing vents, fuel tanks, heat shimmer |
| Longbow | Tall and thin, long rail cannon, folding stabilizers, sensor mast |
| Duelist | Lean knight, narrow helmet, long sword on its back that it draws to strike |
| Bastion | Walking bunker, thick plates, shield projectors, wide stance |

All need hydraulics, cables, armor gaps, warning stripes, unit numbers, a visible cockpit hatch, and knees and ankles that bend.

### 2. Damage you can see

Four stages by hull: clean, scratched and smoking below 60%, armor plates missing below 35%, sparks and fire below 25%. The last one matters in play, because that is when a fist finishes it.

### 3. Movement

Heavy steps with a pause at each landing, foot dust, a torso that turns before the legs, recoil through the body, dash thrusters, a kneel for boarding, a landing pose, and a collapse on death.

### 4. Key moments

- **Titanfall:** streak in the sky, hard landing, dust ring, standing up.
- **Boarding:** under one second, skippable. Control starts when it does today.
- **Cockpit:** frame, screens showing hull, dash and core, hands on controls, cracks when badly hurt. A different frame per class.
- **Your own gun** in view matches the class. Today it is one chaingun that gets stretched (`TCLASS[i].arm`).
- **Riding an enemy:** hatch and battery where the player clings.
- **Cores:** each of the five gets a clear start and an ongoing effect.

## Keep working

- Others use `userData.legs` (two, rotated on x), `userData.shield` (shown or hidden), and `titanArm.userData.spin` and `.flash`.
- The weak spot is the visor: `headBox` puts it 4.2 m up and 1.1 m forward. The glowing eye must be exactly there on all five.
- `bodyBox` is 3.2 m wide and 5.3 m tall. Arms and weapons may stick out, the torso may not.
- `makeTitan(i, col)`: `col` colors the stripe that shows whose Titan it is. Keep it clear from the front and back.
- `TITAN.mesh=makeTitan(0)` runs while files load, so the new file must come early enough.
- `setTitanClass` and `clearBotTitan` throw meshes away with `freeGeo`.

## Files

`js/titan-models.js` (new), `js/models.js`, `js/titan.js`, `js/bots.js` (movement call only), `js/update.js` (`updateVM` only), `css/style.css` (cockpit), `index.html`, `AGENTS.md`

## Done when

- [ ] Screenshots of each class: front, back, cockpit, silhouette, and all four damage stages
- [ ] At most 15 draw calls per Titan, not counting effects
- [ ] The visor lines up with the weak spot on all five
- [ ] Calling, boarding, ejecting, hijacking and being hijacked all still work and take as long as before
- [ ] Four Titans fighting at once is no slower than before
