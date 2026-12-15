# T09: Online step 1, rooms and presence

## Goal

Two to eight people join a room with a code and see each other run around the same map. No shooting at each other yet.

Read `ONLINE.md` first. This task is its step 1 only.

## Build

**Relay** in `server/`, written in Go:

- WebSocket endpoint `/ws`, and the game files served from the parent folder.
- The Go standard library has no WebSocket package. Propose one and **ask the user before adding it**.
- Rooms live in memory. Codes are 5 letters, without ones that look alike (no I, L, O).
- Limits: 8 players per room, 16 KB per message, 60 messages a second per player, 200 rooms, idle rooms closed after 10 minutes.
- Listen on localhost by default. Other addresses need a flag.
- It passes messages along without reading the game data inside.

**Messages**, as JSON with a type `t`:

| From | Message |
|---|---|
| Client | `{t:'create',v,name}`, `{t:'join',v,code,name}`, `{t:'leave'}` |
| Client | `{t:'all',d}`, `{t:'to',id,d}` |
| Server | `{t:'room',code,id,host,players:[{id,name}]}` |
| Server | `{t:'joined',id,name}`, `{t:'left',id,host}`, `{t:'msg',from,d}`, `{t:'error',code}` |

`v` is a protocol number. Refuse mismatches with a clear message.

**Client** in a new `js/net.js`:

- An **Online** tab with name, create, join, the player list and leave. The host picks the map and starts.
- 15 times a second, send your pilot: position, velocity, yaw, pitch, character, weapon, and flags (sliding, phased, in a Titan and which class).
- Other players become `bots[]` entries with `remote:true` and `netId`. `updateBot` must skip all AI for them and move them between received states, drawn 100 ms in the past.
- Other players can't be hurt yet, and no AI bots spawn online.
- The menu does not stop an online match.

## Watch out

- Treat everything received as hostile. Check that numbers are finite and in range, cut names to 16 characters, and show them only through `esc()`.
- `setBotCount` assumes it owns `bots`. Players joining and leaving need their own add and remove.
- Without a connection, the game must behave exactly as it does now, including from a double-clicked file.
- Time bend and draft are turned off online for now.

## Files

`server/` (new), `js/net.js` (new), `js/bots.js`, `js/hud.js`, `js/update.js`, `js/menu.js`, `index.html`, `css/style.css`

## Done when

- [ ] Two browser windows see each other move smoothly, with the right character and weapon
- [ ] Someone joins and leaves during a match without errors or leftovers
- [ ] If the host leaves, the others get a clear message and return to the menu
- [ ] A wrong code, a full room and a stopped server each show a clear message
- [ ] Offline play is unchanged
- [ ] `server/README.md` explains how to run it
