# tools

`smoke.js` runs the game in headless Firefox. It needs Node 22 or later and Firefox in `/Applications` (or set `FIREFOX=/path/to/firefox`). No packages.

```sh
node tools/smoke.js                        # every mode briefly, then one Descent run to the end
node tools/smoke.js --only koth            # one mode, or `run` for the Descent run
node tools/smoke.js --shots /some/folder   # also save screenshots
node tools/smoke.js --seed 7               # other random choices (default 1)
node tools/smoke.js --root /some/copy      # another copy of the game
```

It exits non-zero on any page or console error, a failed boot, or a Descent run that sticks or does not end in a win. The player is kept alive and Descent enemies are killed by script, so a pass means the code ran, not that it plays well.

## In your own script

```js
const {launch}=require('/path/to/riftrun/tools/smoke.js');
(async()=>{const h=await launch({seed:1});try{
  await h.startRoom('boss');              // or a node index in RD.seq, 'hub', 'fight', 'market', 'vault'. startMode('koth') for a mode
  await h.step(2,{god:true});             // seconds of the real game loop; stops if the match leaves 'play'
  console.log(await h.eval(`return {hp:RD.boss&&RD.boss.hp,n:bots.length}`)); // function body, result comes back as JSON
  await h.shot('boss','/some/folder');
  console.log(await h.errors());          // every distinct error so far
}finally{await h.close()}})();
```

Also on `h`: `load()` (fresh page), `quit()` (back to the menu), `clearErrors()`.

In the page, `smoke.key(code)`, `smoke.key(code,true)` (release), `smoke.tap(code)`, `smoke.god()` and `smoke.step(sec,god,each)` are available inside `eval`; `mouseL=true` holds the trigger.

The game only advances when stepped: `requestAnimationFrame` and `performance.now` are replaced, and `Math.random` is seeded. `setTimeout` still runs on real time, so wait for it inside `eval` if you depend on it. Each launch starts with an empty save.
