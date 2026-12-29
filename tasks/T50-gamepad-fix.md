# T50: Make the gamepad work

Needs: T49 done, so the menu navigation is built once.

## Goal

No gamepad input works today: `index.html` has no script tag for `js/gamepad.js`, and that file calls `pressAction`, which is not defined anywhere.

## Build

- Load `js/gamepad.js` in the order its dependencies need, and add it to the table in `AGENTS.md`
- Define what `pressAction` should do by routing into the same handling as the keyboard, without duplicating it
- Controller screen: fill the key list and connection status in the new menu
- Menu navigation with D-pad and A/B on every menu screen
- Rift Descent: L3 dashes, relic panel can be picked

## Watch out

- Keyboard and mouse behaviour must not change
- Do not revert, stash or commit anything

## Files

`index.html`, `js/gamepad.js`, `js/input.js`, `js/menu.js`, `css/style.css`, `AGENTS.md`

## Done when

- [ ] No console errors with a fake pad pressing every button in a match and in each menu screen
- [ ] Every menu control is reachable with the pad

A real controller test needs a person. Say so in the report.
