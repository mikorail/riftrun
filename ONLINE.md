# Riftrun online plan

Status: plan only. Nothing here is built.

## Goal

Play with friends by sharing a room code. Up to 8 players, with bots filling the rest. No accounts, no public matchmaking.

## How it works

```
Player A (host)  ─┐
Player B          ├── WebSocket ── relay server (Go) 
Player C          ┘
```

- One player **hosts**. Their browser runs the bots, loot, storm, bomb, score and round timer.
- Every player runs **their own pilot**: movement, aiming, ammo, cooldowns. Your own controls never wait for the network.
- The **relay** is a small Go program. It creates rooms, passes messages along and knows nothing about the game.
- Other players appear in your game as entries in `bots[]`, driven by network data instead of AI.

That last point is what makes this affordable. `bots[]` entries can already be shot, chained, silenced, blinded, hijacked and drawn on the radar.

### Why not the alternatives

| Option | Why not first |
|---|---|
| Server runs the whole game | Safest against cheating, but the game logic is tangled with three.js and the page. It would have to be separated first. |
| Direct browser-to-browser (WebRTC) | Lower delay, but still needs a server to introduce players, and some networks block it. Can replace the relay later without touching game code. |
| Every player simulates everything in step | The game uses `Math.random()` throughout and depends on frame time, so copies would drift apart. |

## Who decides what

| Thing | Decided by |
|---|---|
| A pilot's position, aim, weapon, powers | That player |
| Did my shot hit? | The shooter |
| How much health is left, am I dead? | The player who was hit |
| Bots, bot Titans, loot, storm, bomb, waves, score | Host |
| Picking up loot, planting, hijacking | Player asks, host confirms, so two players can't take the same thing |

Shots feel instant for the shooter. The cost is that you can be hit just after reaching cover, by roughly the delay between the two players.

This trusts every player. A modified client could cheat. That is fine for friends and not fine for public matches.

## What is sent

- **State, 15 times a second:** each player sends their own pilot. The host sends all bots. Contents: position, velocity, aim, weapon, Titan class, flags such as phased or sliding.
- **Events, once each, in order:** shot, projectile launched, damage, death, loot taken, bomb planted, round start, chat.

Other players are drawn about 100 ms in the past, sliding between the last two updates, so motion stays smooth.

Rough traffic, counting 20 moving things at about 120 bytes each as JSON, 15 times a second: 36 KB/s down per player and about 290 KB/s out of the relay for a full room. Packing the same data into bytes would cut that to around a fifth. Start with JSON because it is easy to debug.

## What has to change in the game

1. **One player becomes many.** `P` is the only player and is referenced about 880 times. `P` stays as *the local player*, so most of those lines don't change. The ones that do: anywhere the code asks "can this hurt the player?" or uses `'p'` as an owner (66 places). Those go through `foesOf`, `hitsPlayer` and `sameSide`, which already exist.
2. **Remote pilots.** A `remote` flag on a `bots[]` entry makes `updateBot` skip the AI and follow network data.
3. **Damage goes to its owner.** `damageBot` on a remote pilot sends a message instead of lowering health here.
4. **Ids.** Bots, loot and projectiles need ids that match on every machine.
5. **Teams.** "Team 0 is the player" becomes "my team". Bomb, king of the hill, radar and colors rely on it.
6. **Time bend.** It slows the whole world, which can't work for several people. Online it becomes a slowing field that affects enemies inside it.
7. **Pause.** Online, the menu opens but the match keeps going.
8. **Background tabs.** Browsers slow hidden tabs. If the host switches tab, the match stutters for everyone, so show a warning and allow handing over the host role.
9. **Custom weapons and finishes.** Send the weapon's full spec on join, and check every number against the allowed range.

Already fine: maps are built from fixed seeds, so every player gets an identical map without sending it.

## Steps

Each step is playable and worth keeping on its own.

1. **Room and presence.** Go relay, room codes, names, a lobby. Players see each other move on one map. No shooting.
2. **Free-for-all and team deathmatch, no bots.** Shots, projectiles, damage, death, respawn, score, kill feed.
3. **Powers and Titans.** Grenades, EMP, chains, harpoon, player Titans, hijacking another player's Titan.
4. **Host bots.** Bots fill empty slots in both modes.
5. **T vs CT.** Best fit for online: short rounds, one life. Needs shared bomb state and money.
6. **Co-op looter and extraction.** Friends against bots, so cheating and delay matter least.
7. **Battle royale.** Most things moving at once, so it goes last. Likely needs the packed format and sending only nearby players.
8. **Polish.** Reconnect, host handover, ping display, spectating teammates.

Stop after step 2 and judge how it feels. If delay is a problem there, switching to WebRTC is cheaper then than later.

## The relay

- Go, one binary, rooms kept in memory, nothing stored.
- Messages: `create`, `join`, `leave`, `send to all`, `send to one`.
- Limits from day one: players per room, message size, messages per second, room count, idle rooms closed.
- It never trusts or runs what it passes along. Clients must also treat incoming data as untrusted: check types and ranges, and escape names.
- It can serve the game files too, so friends open one link.

**Hosting:** start on your own machine over home Wi-Fi. For friends elsewhere it needs a small always-on server with a domain and HTTPS, because a page loaded over HTTPS may only open secure sockets. Pick one near the players, since distance is most of the delay.

## Decisions needed

| Question | Suggestion |
|---|---|
| Friends only, or public matches? | Friends only. Public needs a server that runs the game, plus moderation. |
| First mode? | Team deathmatch |
| Where does the relay run? | Own machine first |
| Keep the double-click version? | Yes. Offline play stays as it is, and online is a separate button |
