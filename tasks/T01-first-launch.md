# T01: First launch

## Goal

The game loads and each mode starts with no errors in the console.

## Why

`index.html` was one file. It was split into `js/*.js` and then roughly doubled in size without ever being opened. Expect typos, missing names and wrong load order. Nothing else is worth building until this is done.

## Steps

1. Open `index.html` in a desktop browser with the console open.
2. Fix the first error, reload, repeat. Later errors are often caused by the first.
3. When the menu appears, open all five tabs.
4. Start each of the 9 modes, let it run for about a minute, then leave through the pause menu.
5. Do it once more with **Power draft** on, for free-for-all and T vs CT.

`window.__rr` gives you `P`, `bots`, `TITAN` and `state` in the console. `__rr.end()` ends a match.

## Likely trouble

- **A name used before its file loads.** Only code that runs at load time matters. See the load order in `AGENTS.md`.
- **`panel()`, `BOMB`, `DRAFT`, `perk()`, `allowed()`** are used in files that load before the ones defining them. That is fine inside functions and breaks at load time.
- **`TITAN.mesh`** is created while `models.js` loads and needs `TCLASS` from `classes.js`.
- **Maps built by `carveMap`** add an invisible lid to `solids`. Anything that loops over `solids` and draws must skip `sky`.
- **Pointer lock** can be refused in embedded browsers. The game then falls back to `noLock` on its own.

## Rules

- Smallest fix that makes it work. No redesign, no balance changes, no reformatting.
- Don't hide errors with `try/catch` or `?.`. Find out why the value is missing.
- Don't merge the files back into one, and don't switch to ES modules.

## Files

Any file in `js/`, plus `index.html`. List every one you touch.

## Done when

- [ ] The menu loads with no console errors
- [ ] All five tabs open without errors
- [ ] All 9 modes run for a minute without errors
- [ ] Pause, resume and Leave match work
- [ ] The draft finishes and starts a match
- [ ] The report lists each bug with its cause and its fix
