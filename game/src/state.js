// Pure game state and the chained-lock rules. No DOM, no canvas: the
// same module the browser plays is the one the headless checks solve.

import { DRAWER_CODE, KEYPAD_CODE, GAME, HINTS, OBJECTIVES } from './config.js';

export function newGame() {
  return {
    phase: 'playing',            // playing | won | lost
    timeLeft: GAME.timeLimitSec,
    elapsed: 0,
    stage: 0,                    // index into OBJECTIVES / HINTS
    inventory: [],               // item ids, in found order
    selected: null,
    dials: [0, 0, 0],
    drawerOpen: false,
    fuseSeated: false,
    keypadEntry: '',
    keypadOpen: false,           // electric lock released + cabinet open
    crankTaken: false,
    crankFitted: false,
    winchTurns: 0,
    barLifted: false,
    doorOpen: false,
    overlay: null,               // dial | keypad | chart | photo | note | panel | cabinet
    message: 'Storm outside, tide rising, door barred three ways. Click what catches your eye.',
    messageAt: 0,
    lastProgressAt: 0,
    hintsShown: 0,
    wrongTries: 0,
    shake: 0,
    flash: null,                 // {kind:'good'|'bad', at}
  };
}

function say(s, text) { s.message = text; s.messageAt = s.elapsed; }
function progress(s, stage) {
  s.stage = Math.max(s.stage, stage);
  s.lastProgressAt = s.elapsed;
  s.hintsShown = 0;
}
function give(s, item) { if (!s.inventory.includes(item)) s.inventory.push(item); }

export function objective(s) { return OBJECTIVES[Math.min(s.stage, OBJECTIVES.length - 1)]; }

// The hint only once the room has stalled: nothing for the first
// stallHintSec after the last real progress, then one whisper at a time.
export function currentHint(s) {
  if (s.phase !== 'playing') return null;
  const stalled = s.elapsed - s.lastProgressAt;
  const due = stalled >= GAME.stallHintSec
    ? 1 + Math.floor((stalled - GAME.stallHintSec) / GAME.stallHintStepSec)
    : 0;
  if (due === 0) return null;
  return HINTS[Math.min(s.stage, HINTS.length - 1)];
}
export function hintDue(s) { return currentHint(s) !== null; }

export function turnDial(s, i, dir) {
  if (s.drawerOpen) return 'already';
  s.dials[i] = (s.dials[i] + dir + 10) % 10;
  return 'tick';
}

export function tryDrawer(s) {
  if (s.drawerOpen) return 'already';
  if (s.dials.every((d, i) => d === DRAWER_CODE[i])) {
    s.drawerOpen = true;
    give(s, 'fuse'); give(s, 'note');
    progress(s, 1);
    s.flash = { kind: 'good', at: s.elapsed };
    say(s, 'The drawer sighs open: a brass fuse, and the keeper\u2019s note. Both are yours now.');
    return 'open';
  }
  s.wrongTries++; s.shake = 1; s.flash = { kind: 'bad', at: s.elapsed };
  say(s, 'The dials refuse. The flags and the chart agree on the order \u2014 top to bottom.');
  return 'wrong';
}

export function seatFuse(s) {
  if (s.fuseSeated) return 'already';
  if (!s.inventory.includes('fuse')) {
    say(s, 'An empty fuse socket, sparking faintly. The room must hold a fuse somewhere.');
    return 'missing';
  }
  if (s.selected !== 'fuse') {
    say(s, 'Select the brass fuse in your inventory, then seat it here.');
    return 'unselected';
  }
  s.fuseSeated = true;
  s.inventory = s.inventory.filter((i) => i !== 'fuse');
  s.selected = null;
  progress(s, 2);
  s.flash = { kind: 'good', at: s.elapsed };
  say(s, 'The fuse seats with a clunk. Across the room, the door keypad wakes up green.');
  return 'seated';
}

export function pressKey(s, key) {
  if (!s.fuseSeated) { say(s, 'The keypad is dead. No power, no code.'); return 'dead'; }
  if (s.keypadOpen) return 'already';
  if (key === 'C') { s.keypadEntry = ''; return 'clear'; }
  if (key === 'E') return tryKeypad(s);
  if (/^[0-9]$/.test(key) && s.keypadEntry.length < 4) s.keypadEntry += key;
  return 'press';
}

export function tryKeypad(s) {
  if (s.keypadOpen) return 'already';
  if (s.keypadEntry === KEYPAD_CODE) {
    s.keypadOpen = true;
    progress(s, 3);
    s.flash = { kind: 'good', at: s.elapsed };
    say(s, 'A deep clunk: the electric lock releases \u2014 and the lens cabinet springs open.');
    return 'open';
  }
  s.wrongTries++; s.shake = 1; s.flash = { kind: 'bad', at: s.elapsed };
  s.keypadEntry = '';
  say(s, 'Red. Wrong birthday. Day, then month \u2014 as the photograph writes it.');
  return 'wrong';
}

export function takeCrank(s) {
  if (s.crankTaken) return 'already';
  if (!s.keypadOpen) { say(s, 'The lens cabinet is locked fast. Something electric holds it.'); return 'locked'; }
  s.crankTaken = true;
  give(s, 'crank');
  progress(s, 4);
  say(s, 'The winch crank. Heavy iron, square socket. The winch by the door is waiting.');
  return 'taken';
}

export function fitCrank(s) {
  if (s.crankFitted) return turnWinch(s);
  if (!s.inventory.includes('crank')) {
    say(s, 'A winch with no handle. Its crank is kept somewhere locked.');
    return 'missing';
  }
  if (s.selected !== 'crank') {
    say(s, 'Select the winch crank in your inventory, then fit it here.');
    return 'unselected';
  }
  s.crankFitted = true;
  s.inventory = s.inventory.filter((i) => i !== 'crank');
  s.selected = null;
  progress(s, 4);
  say(s, 'The crank fits. Turn it \u2014 three full turns lifts the iron bar.');
  return 'fitted';
}

export function turnWinch(s) {
  if (!s.crankFitted) return fitCrank(s);
  if (s.barLifted) return 'already';
  s.winchTurns++;
  s.lastProgressAt = s.elapsed;
  if (s.winchTurns >= GAME.winchTurnsNeeded) {
    s.barLifted = true;
    progress(s, 5);
    s.flash = { kind: 'good', at: s.elapsed };
    say(s, 'The bar groans up into its housing. The door is yours. Open it.');
    return 'lifted';
  }
  say(s, `Turn ${s.winchTurns} of ${GAME.winchTurnsNeeded}. The bar rises a hand\u2019s width.`);
  return 'turned';
}

export function openDoor(s) {
  if (s.phase !== 'playing') return s.phase;
  if (!s.keypadOpen) { say(s, 'The electric lock holds. Its keypad is on the door frame.'); return 'electric'; }
  if (!s.barLifted) { say(s, 'The iron bar still crosses the door. The winch lifts it.'); return 'barred'; }
  s.doorOpen = true;
  s.phase = 'won';
  say(s, 'Dawn, gulls, and the tide turning. You are out.');
  return 'won';
}

export function tick(s, dt) {
  if (s.phase !== 'playing') return;
  s.elapsed += dt;
  s.timeLeft = Math.max(0, GAME.timeLimitSec - s.elapsed);
  if (s.shake > 0) s.shake = Math.max(0, s.shake - dt * 3);
  if (s.timeLeft <= 0) {
    s.phase = 'lost';
    say(s, 'The tide takes the stairs, then the door. The lamp keeps turning without you.');
  }
}

export function grade(s) {
  if (s.phase !== 'won') return null;
  const t = s.elapsed;
  if (t < 150 && s.wrongTries === 0) return 'Keeper of the Light';
  if (t < 240) return 'Steady Hand';
  return 'Out by a whisker';
}

// Deterministic screenshot states: the same chain, walked honestly.
export function shotState(name) {
  const s = newGame();
  if (name === 'room') { s.elapsed = 18; s.timeLeft = GAME.timeLimitSec - 18; }
  if (name === 'dial') {
    s.elapsed = 52; s.timeLeft = GAME.timeLimitSec - 52;
    s.dials = [4, 1, 0]; s.overlay = 'dial';
    say(s, 'Three dials. The flags read top to bottom \u2014 the chart gives each its digit.');
  }
  if (name === 'keypad' || name === 'win') {
    s.dials = [...DRAWER_CODE]; tryDrawer(s);
    s.selected = 'fuse'; seatFuse(s);
    if (name === 'keypad') {
      s.elapsed = 131; s.timeLeft = GAME.timeLimitSec - 131;
      s.keypadEntry = '12'; s.overlay = 'keypad';
      say(s, 'Green and awake. Mara\u2019s birthday \u2014 day, then month.');
    }
  }
  if (name === 'win') {
    s.keypadEntry = KEYPAD_CODE; tryKeypad(s);
    takeCrank(s); s.selected = 'crank'; fitCrank(s);
    turnWinch(s); turnWinch(s); turnWinch(s);
    s.elapsed = 214; s.timeLeft = GAME.timeLimitSec - 214;
    openDoor(s);
  }
  return s;
}
