# T04: Bots buy gear in T vs CT

## Goal

Bots follow the same money rules as the player, so early rounds are pistol rounds and losing hurts.

## Now

Bots ignore money. Each bot's type (`b.kind`) is set once in `makeBot` from `BOTMIX`, and that type is its weapon.

## Build

1. **Pistol type.** Add `pistol` to `BOTK`: weaker and slower than `rifle`, icon `pistol`. Leave it out of `BOTMIX`.
2. **Money.** Give each bot `b.cash`, starting at `START`. Use the player's rates: 300 per kill, 3000 for a round win, 1900 for a loss, capped at `MAXCASH`. Put one function in `bomb.js` that pays everyone, and make the player use it too.
3. **Prices per type**, matching `SHOP` where a match exists: `rusher` 1300, `archer` 1800, `warden` 2200, `rifle` 2900, `demo` 3600, `lancer` 2000, `heavy` 4000, `sniper` 4500.
4. **Buying** at the start of each buy phase. A survivor keeps its type. Otherwise choose at random among the types it can afford, leaning toward expensive ones. If the team can't afford much, most of that team saves together: decide once per team per round, not per bot.
5. **Armor.** A bot with 900 to spare after its weapon buys it and takes 30% less damage that round, like the player.
6. **Changing type.** Write `setBotKind(b,kind)`. It must update the gun scale, name tag and sniper glint. Pull the shared parts out of `makeBot` instead of copying them. Free the old tag with `freeGeo`.

## Watch out

- `spawnBot` runs every round and reads `BOTK[b.kind].hp`, so change the type before spawning.
- `startRound` is called from inside the bot loop's frame. Don't add or remove entries in `bots`.
- Kinds are used for powers in `botPowers`. `pistol` bots should have few: stim at most.
- Other modes must behave exactly as before.

## Files

`js/bots.js`, `js/bomb.js`, `js/upgrades.js`, `js/powers.js`, `js/badges.js`

## Done when

- [ ] In round 1 almost every bot has a pistol or a cheap weapon
- [ ] Surviving bots keep their weapon, and dead ones start over
- [ ] A team that loses twice in a row visibly saves or buys cheap
- [ ] Name tags match the weapon after every change
- [ ] Free-for-all bots are unchanged
