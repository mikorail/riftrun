# T15: Effects and interface

## Goal

Hits, blasts and powers feel powerful, and the screens look like they belong to this game.

Read `tasks/ART.md` first.

## Build

### 1. Effects

Today almost everything is `burst()`, which throws small cubes. Add an effects set in a new `js/effects.js`, using soft textures drawn on canvases and a fixed, reused set of sprites:

- **Guns:** muzzle flash per weapon type, shell casings, bullet marks, and impacts that match the surface (dust, sparks, splinters) from T10.
- **Blasts:** flash, fireball, smoke, shock ring, debris and a scorch mark, sized to the blast radius.
- **Fire and flame cannon:** real flames instead of cubes.
- **Powers:** grapple rope with a hook, phase shimmer, stim streaks, time bend tint, pulse ring, EMP arcs, chain links on tethers, harpoon line, arc smoke with lightning.
- **Thrown things:** each grenade, the mine, arrow, spear, rocket and harpoon gets a real model. Grenade types differ by color and shape.
- **World:** storm wall, extraction beacon, hill zone, bomb with a blinking light, loot by rarity.

### 2. Interface

- An icon for each power, grenade, perk, pilot class, Titan class and shop item, drawn as SVG paths like `ICON` in `badges.js`. Use them on the ability bar, draft screen, shop, perks and class lists.
- Pictures of weapons in the loadout and shop, drawn once by the preview renderer and kept.
- Small map pictures on the map buttons, drawn from `drawMapBase`.
- One consistent look for panels, buttons and headings across menu, draft, shop and results.

## Limits

- Blasts may shake and flash, but never hide enemies for more than about a third of a second. Smoke and flashbangs are the exception, since that is their job.
- With reduced motion on: no shake, no strobing, fewer particles.
- Nothing may flash more than three times a second.
- Text contrast at least 4.5 to 1. Everything in the menus works by keyboard with a visible focus.
- Particles: at most 800 alive, reused. T05 plans the same for `burst` and `tracer`, so build it here and note that in the report.
- Keep the signatures of `burst`, `tracer` and `explosion`, since many files call them.

## Files

`js/effects.js` (new), `js/fx.js`, `js/projectiles.js`, `js/ties.js`, `js/abilities.js`, `js/runs.js`, `js/bomb.js`, `js/titan.js`, `js/combat.js`, `js/badges.js`, `js/hud.js`, `js/menu.js`, `js/draft.js`, `js/upgrades.js`, `index.html`, `css/style.css`, `AGENTS.md`

Only the drawing parts of the game files. No rules, numbers or timing.

## Done when

- [ ] Screenshots of every effect mid-action and of every menu screen
- [ ] Every power, grenade, perk, class and shop item has its own icon
- [ ] A fight with 20 bots, two Titans and fires is no more than 2 ms per frame slower
- [ ] Reduced motion was tried
- [ ] `renderer.info.memory` is steady after five matches
