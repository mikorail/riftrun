# T19: More gun archetypes, and dual pistols

## Goal

More variety on the gun shelf: a compact high-rate SMG, a sawn-off shotgun, a grenade launcher, a flamethrower, a mini-gun, a crossbow, the sniper split into light and heavy versions, and three elemental guns (lightning, ice, mines). Plus: two pistols at once.

## Names

Don't use real gun model names (AK-47, SCAR, P90, MP5, etc.) anywhere in text, tooltips or comments. These are trademarked. Use a plain class name instead, the way the game already does ("Assault rifle", "Burst rifle", "Pulse rifle"). Suggested `cls` names below; keep the spirit, not the exact wording if something reads better once it's built.

## Build

### 1. Ten new archetypes

Append to `ARCH` (after `energy`, following the T16 recipe: every entry needs `rvert`, `rhoriz`, `pattern`, and real stats, not placeholders):

- **Compact SMG** (`id:'compact'`): very high rate of fire, short range, large magazine, loose pattern. A sidearm-sized primary.
- **Sawn-off** (`id:'sawnoff'`): two-barrel shotgun. Huge damage up close, terrible past ~6 m, 2-round magazine, long reload, no `ads` zoom worth mentioning.
- **Grenade launcher** (`id:'launcher'`): `proj` based (add a `PROJ` entry: slow arcing shell, small blast radius, friendly-fire aware like other grenades), single-shot-at-a-time, slow reload.
- **Flamethrower** (`id:'flame'`): continuous short-range damage over time rather than per-shot hits. Reuse the flame-jet system already built for Ember's Titan core and the flame weapon branch in `shootRay`/`combat.js` (search for `x.flame`) rather than inventing a second one. No real "ammo count" the player reads shot by shot; a fuel tank that drains while firing and refills like a reload, similar in spirit to T16's energy heat gauge but draining forward not building up.
- **Mini-gun** (`id:'minigun'`): the LMG taken further: a short spin-up before it reaches full rate, very large magazine, heavy, slow to switch to and from. Visibly spins in `guns.js` while firing.
- **Crossbow** (`id:'crossbow'`): like the bow but silent, slower reload, hits harder, no charge-up draw.
- **Light sniper** (`id:'sniperL'`, keep the existing `id:'sniper'` as the heavy one, don't change its stats): faster rate, lower damage, less scope zoom, no damage falloff penalty. Rebalance which of the two actually needs a headshot to one-shot a full-health pilot; both one-shotting makes the split pointless.
- **Lightning gun** (`id:'lightning'`): hitscan, chains to 1-2 nearby enemies near the main target for reduced damage (reuse the arc/chain crackle visual `js/effects.js` already built for EMP mines and the arc-wave power, don't draw a new lightning system). Moderate rate, no `pattern` recoil worth mentioning (it's a beam, not a kicking gun), heat-gated like T16's energy weapon rather than a magazine, since it's clearly electric too.
- **Ice gun** (`id:'ice'`): hitscan or a fast short-range projectile, lower direct damage than most guns, but every hit stacks a slow on the target (reuse the slow effect you're building for T22's frost bolt if that lands first; if not, build one small shared slow field and have both read it, don't duplicate it). Normal magazine/reload like a regular gun.
- **Mine gun** (`id:'minegun'`): each shot plants a sticky proximity mine at the impact point instead of dealing instant damage (a new small `PROJ`/placed-object entry, distinct from the existing thrown Arc mine power: this one is a primary weapon, slow rate of fire, small magazine, mines arm after a short delay and detonate on an enemy walking near, same `foesOf` ownership rules as every other mine/grenade). Cap how many of this gun's mines can be alive at once per player so a corner can't be carpeted infinitely.

Every one needs: a `GUNICON` entry, `SFX`, `alts`/`stk` catalog entries, a model in `buildGun` (reuse existing primitives from `guns.js`'s shared helpers, don't invent a new drawing system), and `AGENTS.md`'s recipe table kept current.

### 2. Dual pistols

Any weapon with `pistol:1` can be set to fire two at once from one loadout slot. This is a loadout choice, not automatic: add a toggle somewhere sane in the Loadout tab (`menu.js`) for pistol-class weapons, stored save-safely (new field on the slot, defaulting to off for every existing save).

- Dual mode: halve the reload-worthy magazine per gun but show combined ammo, fire both guns in a fast alternating pattern on each click (not simultaneous from both barrels at once), draw two models in `guns.js` (mirror the existing one, don't double the draw-call budget beyond roughly 2x a single pistol), and give it its own recoil feel (each gun's own T16 pattern, alternating).
- Don't let dual mode apply to non-pistol weapons or to the energy weapon.

## Watch out

- `ARCH` is append-only. Don't touch the 15 existing entries beyond what's unavoidable (nothing should be, this is pure addition).
- The flamethrower and mini-gun both need `heat`-like gating so they can't be held down forever for free; follow the pattern T16 set for the energy weapon rather than a third ammo system.
- Catalog ids (`c...`) are positional and saved. New archetypes go at the end of `ARCH`, so their catalog ids come after all 165 existing ones.
- Grenade launcher shells must respect `foesOf`/`hitsPlayer`, same as every other grenade.

## Files

`js/weapons.js`, `js/combat.js`, `js/update.js`, `js/guns.js`, `js/badges.js`, `js/audio.js`, `js/projectiles.js`, `js/hud.js`, `js/menu.js`, `js/core.js` (dual-pistol save field), `AGENTS.md`

## Done when

- [ ] All 10 new archetypes fire, reload (or vent/spin up/arm, for the ones that don't reload normally), and show a distinct model and icon
- [ ] Lightning gun chains, ice gun slows, mine gun plants capped, proximity-triggered mines
- [ ] Dual pistols can be toggled in the Loadout tab for any pistol-class weapon and fires visibly from two guns
- [ ] An old save with no dual-pistol field loads with it defaulted off
- [ ] No existing weapon's stats changed
- [ ] Screenshots of all 10 new weapons plus dual pistols, in `tasks/reports/T19/`
