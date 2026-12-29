# T49: Menu revamp

Needs: T41 done. Run before T43, which adds an unlocks screen to this menu. Edits `index.html`, so run it alone.

## Goal

The menu has grown into one long scrolling Match tab (daily, 11 modes, 40+ maps, styles, settings, career, badges, controls). Make starting a match quick, and give new content a clear place.

## Step A: mockup, then stop

Build a static mockup in the scratchpad folder (not the repo), with screenshots at 1440x900 and 1280x720. Show the user and **wait for approval** before touching game files. Starting point to propose:

- Home: big Play button with the current mode and map, daily challenge card
- Tabs: Play, Loadout (classes, Titan, weapons, workshop), Collection (crates, characters, badges, career), Settings (all settings and controls)
- Play: modes grouped as Versus, Objective, Survival and Rift Descent; only maps that fit the chosen mode, with a random option
- Rift Descent has its own panel, with room for unlocks and souls later
- Pause shows only Resume, Settings and Leave match

## Step B: build

Build what was approved.

## Watch out

- Saved settings in `S` keep their meaning; old saves load. No list in `AGENTS.md` is reordered: group modes for display only.
- Every existing control must still exist and work: list them before changing the page, and check each off after.
- Mode or map changes during pause still wait for the next match (`modeOf()`).
- The daily challenge, power draft and results screen keep working.
- Keyboard and gamepad can reach everything, with visible focus.
- Still offline: no new fonts, libraries or downloaded images. Must work from `file://`.
- Escape user and weapon names with `esc()`. New text is short, with no em dashes.
- Do not publish the game anywhere. Do not commit.

## Files

`index.html`, `css/style.css`, `js/menu.js`, `js/preview.js`, `js/hud.js`, `js/gamepad.js`, `js/modes.js` (display grouping only), `js/daily.js`, `js/boot.js`, `js/keys.js`.

## Done when

- [ ] The user approved the mockup
- [ ] Every control from the old menu works (checklist in the report)
- [ ] A match starts in one click from the home screen
- [ ] No sideways scrolling or cut-off buttons at 1280x720 and 1440x900
- [ ] Every mode starts from the new menu with no console errors, in an already installed headless browser

## Approved (2026-12-29)

The user approved the Step A mockup with these decisions. Step B builds the mockup in the session scratchpad (`t49/mock/`) with:

1. Pause shows only Resume, Settings and Leave match
2. Bots, difficulty and power draft are on Play, with a copy in pause Settings
3. Art style lives in Settings
4. Home layout as mocked, no Titan
5. Weapon class filter chips become a dropdown
6. The Rift Descent panel lists only relics the player has already found. This needs a saved list: a new `S` field with a default in `core.js`
7. Gamepad menu navigation is not part of this task (see T50). Keyboard must reach everything
