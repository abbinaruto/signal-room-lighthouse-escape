// SIGNAL ROOM — the chained-lock design in one place.
//
// One room, three locks, every clue in plain sight and every clue used:
//   LOCK 1  the desk drawer's three-dial combination. Three signal flags
//           hang by the window; the framed SIGNAL CODE chart on the wall
//           maps each flag shape to a digit. Read top to bottom.
//   LOCK 2  the door's electric keypad, dead until the fuse from the
//           drawer is seated in the fuse panel. The keeper's note in the
//           drawer says the code is his daughter's birthday; the framed
//           photograph on the desk is dated with it.
//   LOCK 3  the iron bar across the door, lifted only by the winch —
//           whose crank handle waits in the lens cabinet the keypad
//           releases. Turn the winch three full turns.
// The tide timer is the lose condition; hints arrive only after a stall.

export const GAME = {
  title: 'SIGNAL ROOM',
  subtitle: 'escape the lighthouse before the tide takes the stairs',
  timeLimitSec: 360,          // six minutes of tide
  stallHintSec: 40,           // first whisper after this long without progress
  stallHintStepSec: 35,       // each further whisper
  winchTurnsNeeded: 3,
};

export const FLAGS = [
  { shape: 'triangle', color: '#c0392b', digit: 4, name: 'red pennant' },
  { shape: 'square',   color: '#2471a3', digit: 1, name: 'blue square' },
  { shape: 'circle',   color: '#d4ac0d', digit: 7, name: 'gold disc' },
];

export const CHART = [
  { shape: 'triangle', color: '#c0392b', digit: 4 },
  { shape: 'square',   color: '#2471a3', digit: 1 },
  { shape: 'circle',   color: '#d4ac0d', digit: 7 },
  { shape: 'diamond',  color: '#229954', digit: 9 },
  { shape: 'cross',    color: '#7d3c98', digit: 2 },
  { shape: 'stripe',   color: '#ca6f1e', digit: 5 },
];

export const DRAWER_CODE = FLAGS.map((f) => f.digit);        // 4-1-7
export const KEYPAD_CODE = '1209';                            // 12 September
export const PHOTO_DATE = '12 . 09';
export const NOTE_TEXT = [
  'Fuse first, then the keypad wakes.',
  "Code is Mara's birthday —",
  'the photograph on my desk knows it.',
  'Crank for the winch is in the lens',
  'cabinet. Three turns lifts the bar.',
  '— E. Vane, keeper',
];

export const ITEMS = {
  fuse:  { name: 'Brass fuse',   blurb: 'Heavy, warm, still good. It belongs in a panel.' },
  crank: { name: 'Winch crank',  blurb: 'Iron handle, square socket. It fits the winch.' },
  note:  { name: "Keeper's note", blurb: 'Read it again any time.' },
};

export const OBJECTIVES = [
  'The door is barred three ways. Start with what the room shows you.',
  'The drawer is open. Something in it belongs in the wall.',
  'The keypad is awake. The room already told you its code.',
  'The lens cabinet is open. Take what lifts iron.',
  'Fit the crank. Three turns, and mind the tide.',
  'The bar is up. Open the door.',
];

export const HINTS = [
  'Whisper: the flags by the window are not decoration. The chart names them.',
  'Whisper: read the flags top to bottom, then set the drawer dials.',
  'Whisper: a fuse wants a panel. The panel is on the wall, sparking.',
  "Whisper: Mara's birthday. Look at the photograph's date, day then month.",
  'Whisper: the keypad released the lens cabinet. Look inside it.',
  'Whisper: select the crank, fit it to the winch, and keep turning.',
];
