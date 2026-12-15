# T03: Offline play

## Goal

The game runs with no internet connection, still by double-clicking `index.html`.

## Needs the user's OK

This downloads two things into the repo. The user starting this task is that OK, for these two only:

- three.js **r128**, the minified build that `index.html` loads now
- **Chakra Petch** weights 500, 600 and 700 as `woff2`, plus its license file (it is an open font)

## Build

1. Save them as `vendor/three.min.js` and `fonts/`. Keep the license text of both.
2. Point the script tag at the local file. Remove the Google Fonts `link` and `preconnect` tags.
3. Add `@font-face` rules to `css/style.css` with `font-display:swap`.
4. Update `README.md` and `AGENTS.md`, which both say the game needs internet.

Stay on r128. Newer versions changed lighting and removed APIs this game uses.

Name tags and map labels are drawn on canvases with this font. A canvas drawn before the font loads keeps the fallback font for good. Wait for `document.fonts.ready` before the first `loadMap` in `boot.js`, but start anyway after about 2 seconds so a missing font can't block the game.

## Files

`index.html`, `css/style.css`, `js/boot.js`, `vendor/`, `fonts/`, `README.md`, `AGENTS.md`

## Done when

- [ ] With the network off, the menu and a match load, and the font is right in the menu and on bot name tags
- [ ] The network tab shows no outside requests
- [ ] Searching the repo finds no `googleapis` or `cdnjs` in loaded code
- [ ] Both licenses are in the repo
