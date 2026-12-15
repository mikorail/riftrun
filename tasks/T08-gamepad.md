# T08: Gamepad support

## Goal

Play a full match with an Xbox or PlayStation style controller. Menus may still need the mouse.

## Build

1. New file `js/gamepad.js`, loaded after `input.js`, with a `pollPad(dt)` called at the start of `loop` while playing.
2. Use the browser Gamepad API with the `standard` mapping.
3. Feed the existing input instead of adding a second path:
   - Buttons set the same default codes in `keys` (`keys.KeyW` and so on) and call the same functions as `input.js`.
   - Move the keydown handling in `input.js` into a function such as `pressAction(code)`, used by both.
   - The left stick should allow slow walking, so give `moveWish` an analog value.
4. Right stick aims, with a dead zone of about 0.12 and a curve that is gentle near the center. Use `S.sens` and `S.invY`. Aim slower when zoomed, as the mouse does.
5. Light aim assist: slow the turn by about 40% while the crosshair is within 3 degrees of a visible enemy. Never move the aim by itself.

| Button | Action |
|---|---|
| RT / LT | Fire / aim or Titan ability |
| A / B | Jump / slide |
| X / Y | Reload or pick up / next weapon |
| LB / RB | Grapple or core / throw grenade |
| D-pad | Stim, phase, mine, harpoon |
| Click sticks | Left: holo. Right: melee |
| Back / Start | Map (hold) / pause |
| LB + RB | Titan: call, board, hijack |

## Watch out

- Only react to changes between polls, or a held button fires every frame.
- Non-automatic guns fire once per pull.
- Number keys pick perks and shop items. While that panel is open, the D-pad and A must work instead.
- Pointer lock is not needed with a controller. Starting a match must not pause itself because the lock is missing.
- Unplugging the controller releases everything it held.

## Files

`js/gamepad.js` (new), `js/input.js`, `js/update.js`, `index.html`

## Done when

- [ ] A full free-for-all and a T vs CT round, played with only the controller after pressing Play
- [ ] Keyboard and mouse behave exactly as before, including changed keys
- [ ] Unplugging mid-match causes no errors
- [ ] The report names the controller and browser used, or says it was not tested on real hardware
