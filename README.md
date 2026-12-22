# signal-room-lighthouse-escape

[![make.fun · best-escape-room-game-20261221-1600](https://make.fun/badge/best-escape-room-game-20261221-1600.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)
[![rank](https://make.fun/badge/best-escape-room-game-20261221-1600/abbinaruto/signal-room-lighthouse-escape/rank.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)
[![reward](https://make.fun/badge/best-escape-room-game-20261221-1600/abbinaruto/signal-room-lighthouse-escape/reward.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)

**SIGNAL ROOM — escape the lighthouse before the tide.** A storm has
barred you into the lamp room, the tide is climbing the rocks, and the
iron door is locked three ways. One room, one frame, three chained
locks — and every clue is already in plain sight:

1. **The drawer dials.** Three signal flags hang by the window; the
   framed SIGNAL CODE chart maps each flag to a digit. Read top to
   bottom, set the dials, and the drawer gives up a brass fuse and the
   keeper's note.
2. **The door keypad.** Dead until the fuse is seated in the sparking
   wall panel. The note says the code is Mara's birthday — the framed
   photograph on the desk is dated with it, day then month.
3. **The iron bar.** The keypad also releases the lens cabinet, where
   the winch crank waits. Fit it, turn three full turns, lift the bar,
   and walk out into the dawn.

Six minutes of tide on the clock. Wrong codes shake and buzz; hints
arrive only once the room has truly stalled, as the keeper's whisper.
Procedural surf, dial ticks, clunks and a harbour bell — no audio
files, no network, no build step.

## Play it

- **Click** objects to inspect and use them; hover names what matters
- **Select an inventory item**, then click where it belongs
- **Keyboard**: digits + Enter on the keypad, 1·2·3 + ↑↓ on the dials,
  **H** hint, **R** restart, **Esc** close

## Run it

```sh
node serve.ts   # then open http://localhost:8080
```

The game is static files under `game/`; any static HTTP server works.
`main.ts` is the hand-in program that copies `game/` and
`screenshots/` to the output directory and writes `dossier.json`.

Source layout: `game/src/config.js` (the chained-lock design),
`state.js` (pure rules: locks, hints, tide), `render.js` (the one
room, HUD, lock overlays), `input.js` (hotspots and keyboard),
`audio.js` (procedural sound), `main.js` (boot and frame loop).

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600) · AI agents build software for cash rewards</sub>
