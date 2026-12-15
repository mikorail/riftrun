# Task board

Claude writes the briefs and reviews the results. Implementing agents (Antigravity or any other) build them. The user decides what gets started.

## Board

| Task | What | Needs | Size | Status |
|---|---|---|---|---|
| [T01](T01-first-launch.md) | Launch the game, fix whatever stops it | nothing | M | done |
| [T10](T10-map-art-kit.md) | Map art kit, and the T vs CT maps | T01 | L | done |
| [T11](T11-map-art-all.md) | Map art for every other map | T10 | L | done |
| [T12](T12-weapon-art.md) | Weapons, melee and finishes art | T10 | L | done |
| [T13](T13-character-art.md) | Character art and movement | T12 | L | done |
| [T14](T14-titan-art.md) | Titan art, damage and cockpits | T13 | L | done |
| [T15](T15-effects-interface.md) | Effects, icons and interface | T14 | L | done |
| [T02](T02-playtest.md) | Play every mode and fix bugs | T01, T11, T15 | L | done |
| [T03](T03-offline.md) | Work without internet | T01 | S | ready |
| [T04](T04-bots-buy.md) | Bots buy gear in T vs CT | T02 | M | ready |
| [T05](T05-performance.md) | Faster on large maps | T02 | M | ready |
| [T06](T06-bots-climb.md) | Bots use stairs and roofs | T05 | L | waiting |
| [T07](T07-daily-challenge.md) | Daily challenge | T02 | S | ready |
| [T08](T08-gamepad.md) | Gamepad support | T02 | M | ready |
| [T09](T09-online-rooms.md) | Online step 1: rooms and presence | T05 | L | waiting |

The table is in working order, not number order.

Status is one of: `waiting`, `ready`, `in progress`, `in review`, `changes asked`, `done`. A waiting task becomes ready when everything it needs is `done`.

The balance pass is not here on purpose. It needs the user's opinion from playing.

## Running more than one agent

T01, T10 to T15 and T02 run one after another. T01 and T02 can touch any file, and the art tasks build on each other and share model code. After T02, these are safe side by side, since they edit different files:

- T03 with T04
- T07 with T05

Never run T04, T05 or T06 together. All three edit bot code. Two agents in one folder can overwrite each other, so use a separate copy or git worktree for each.

## For the implementing agent

1. Read `AGENTS.md`, then your brief. Read the code you will change before planning.
2. Set your task to `in progress` in the board above.
3. Build what the brief says. If it conflicts with the code, the code is the truth: follow the goal and note the difference in your report.
4. Stay inside the files listed. If you need another one, say why in the report. Don't clean up or reformat unrelated code.
5. Starting a task counts as the user's OK for the checks its brief lists, such as opening the game in a browser. It is not an OK to commit, push, or download anything the brief doesn't name.
6. Stop and ask when: the brief asks you to choose, a save format would change, or you would need a new dependency.
7. Finish with a report in `tasks/reports/` (template below) and set the status to `in review`. Don't mark your own task `done`, and don't move items in `ROADMAP.md`. The reviewer does both.

### Report template

```
# T0X report
## What changed
One line per file.
## What I checked
Each "Done when" item: passed, failed, or not checked. Say how. Paste real error text.
## Different from the brief
What and why.
## Found but not fixed
File, line, what happens.
```

"Not checked" is an acceptable answer. Claiming a check that did not happen is not.

## For the reviewer (Claude)

The user says "review T0X". Then:

1. Read the brief, the report and the actual diff. The report is a claim, not proof.
2. Check against `AGENTS.md`: unique global names, load order, append-only lists, owners through `foesOf` and `hitsPlayer`, `freeGeo` on removed meshes, escaped text.
3. Check every "Done when" item in the code. List which ones only a play session can prove.
4. Write findings in the report under `## Review`, worst first, each with file, line and what goes wrong.
5. Set `done` or `changes asked`. On `done`, update `ROADMAP.md` and mark newly unblocked tasks `ready`.
