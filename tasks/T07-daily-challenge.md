# T07: Daily challenge

## Goal

One fixed challenge per day, the same for everyone, with a best score to beat.

## Build

1. New file `js/daily.js`, loaded just before `boot.js`.
2. Turn the **local date** (`2026-12-15`) into a seed and use it for every choice: mode, map that fits the mode (`mapFits`), difficulty, pilot class, Titan class, four weapons, and one twist.
3. Leave out gun game and snipers only, since they ignore the loadout.
4. Twists, one per day: headshots only count double, low gravity, no health regeneration, double Titan charge, everyone is a rusher.
5. A card at the top of the Match tab shows today's challenge, your best score today, your streak of days played, and a **Play challenge** button.
6. Score: kills ×100, headshots ×50, win +1000, deaths −50, never below 0. Show it on the results screen.

## Watch out

- The challenge must not change the player's own settings. Don't write to `S.mode`, `S.map` or `S.load`. Read the code paths that use them first (`modeOf`, `fitMap`, `startMatch`, `applyLoadout`) and describe your approach in the report. A small override object checked in those places is the expected shape.
- "Play again" after a challenge must go back to the player's own setup.
- Save `S.daily={date,best,streak,last}` and add its default in `core.js`.
- Math.random must not decide any part of the challenge. Use `srng(seed)` from `skins.js`.
- Crossing midnight during a match must save under the day it started.

## Files

`js/daily.js` (new), `js/core.js`, `js/modes.js`, `js/models.js`, `js/hud.js`, `js/menu.js`, `index.html`, `css/style.css`

## Done when

- [ ] Reloading shows the same challenge, and changing the computer's date shows another
- [ ] All settings are unchanged after a challenge
- [ ] The best score only goes up, and the streak resets after a missed day
- [ ] Each twist was tried once
