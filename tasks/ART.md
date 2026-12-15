# Art rules

These apply to every art task (T10 to T15). Read them after `AGENTS.md`.

**Style.** Chunky, clean, slightly toy-like science fiction. Strong outline first, then large shapes, then a few small details. Someone should recognize a thing from its black silhouette.

**Made in code.** three.js r128 geometry and textures drawn on canvases. Don't download or generate image, model, font or sound files. No real brands, real gun names, or designs copied from other games.

**Same game underneath.** Art changes looks only: no damage, speed, hit box, map layout or timing changes.

**Readable in a fight.** Enemies stand out from the background at 40 m. Team colors stay obvious. Nothing new covers the crosshair.

**All five art styles** keep working: Classic, Comic (toon shading and outlines), Graphic (flat color, no textures), Gritty, Radiant.

**Cheap to draw.** Today every small box is its own mesh and its own draw call, so one character costs about 50. Join the parts that move together into one geometry, using vertex colors or a shared texture, and keep materials few. More detail must not mean more draw calls.

- r128 has no merge helper in its core build. T10 extends `mergeWorld`. Put one shared merge helper in `renderer.js` and use it everywhere.
- `freeGeo` disposes geometry. If copies share one cached geometry, mark it and make `freeGeo` skip it, or every other copy gets rebuilt on the graphics card.

**Saves.** Follow the append-only rules in `AGENTS.md`. Ids from `ARCH`, `PATS`, `SHOOTERS`, `MELEES` and `TCLASS` are in players' saves.

**Proof.** Before and after screenshots from the same angle in `tasks/reports/T1X/`. Look at them yourself and say what is still weak.
