// Pointer and keyboard: hotspot clicks, overlay controls, inventory
// selection, and the select-item-then-click-where-it-belongs rule.

import { HOTSPOTS } from './render.js';
import {
  turnDial, tryDrawer, seatFuse, pressKey, takeCrank, fitCrank,
  turnWinch, openDoor, currentHint,
} from './state.js';
import { sfx, ensureAudio } from './audio.js';

const inRect = (x, y, rx, ry, rw, rh) => x >= rx && x <= rx + rw && y >= ry && y <= ry + rh;
export function hotspotAt(x, y) {
  // smallest containing hotspot wins, so the keypad beats the door
  let best = null;
  for (const h of HOTSPOTS) {
    if (inRect(x, y, h.x, h.y, h.w, h.h) && (!best || h.w * h.h < best.w * best.h)) best = h;
  }
  return best;
}

function say(s, text) { s.message = text; s.messageAt = s.elapsed; }

export function clickRoom(s, x, y) {
  // bottom bar first
  for (let i = 0; i < 4; i++) {
    if (inRect(x, y, 22 + i * 92, 656, 80, 56)) {
      const id = s.inventory[i];
      if (!id) return null;
      s.selected = s.selected === id ? null : id;
      sfx.click();
      if (id === 'note' && s.selected === 'note') { s.overlay = 'note'; s.selected = null; }
      else if (s.selected) say(s, `${id === 'fuse' ? 'Brass fuse' : 'Winch crank'} in hand. Click where it belongs.`);
      return null;
    }
  }
  if (inRect(x, y, 1064, 640, 92, 40)) {
    const hint = currentHint(s);
    if (hint) { say(s, hint); sfx.whisper(); }
    else say(s, 'No whisper yet — the room only helps once you have truly stalled. Keep looking.');
    return null;
  }
  if (inRect(x, y, 1168, 640, 92, 40)) return 'restart';
  if (s.phase !== 'playing') {
    if (inRect(x, y, 510, 396, 260, 54)) return 'restart';
    return null;
  }
  if (s.overlay) return clickOverlay(s, x, y);

  const hs = hotspotAt(x, y);
  if (!hs) return null;
  ensureAudio();
  switch (hs.id) {
    case 'door': {
      const r = openDoor(s);
      if (r === 'won') { sfx.door(); sfx.bell(); } else sfx.clunk();
      break;
    }
    case 'keypad': s.overlay = 'keypad'; sfx.click(); break;
    case 'winch': {
      const r = s.crankFitted ? turnWinch(s) : fitCrank(s);
      if (r === 'lifted') { sfx.winch(); sfx.barLift(); }
      else if (r === 'turned' || r === 'fitted') sfx.winch();
      else sfx.click();
      break;
    }
    case 'flags':
      say(s, 'Three flags, top to bottom: red pennant, blue square, gold disc. The chart names each one.');
      sfx.click(); break;
    case 'chart': s.overlay = 'chart'; sfx.click(); break;
    case 'panel': {
      if (s.selected === 'fuse' && !s.fuseSeated) {
        if (seatFuse(s) === 'seated') { sfx.clunk(); sfx.spark(); }
      } else { s.overlay = 'panel'; sfx.click(); }
      break;
    }
    case 'drawer':
      if (s.drawerOpen) say(s, 'The drawer is open and empty. Its gifts are in your hands and the wall.');
      else { s.overlay = 'dial'; sfx.click(); }
      break;
    case 'photo': s.overlay = 'photo'; sfx.click(); break;
    case 'cabinet': {
      if (s.keypadOpen && !s.crankTaken) {
        if (takeCrank(s) === 'taken') sfx.pickup();
      } else { s.overlay = 'cabinet'; sfx.click(); }
      break;
    }
    case 'lens':
      say(s, 'The great lens turns, patient as a clock. Its cabinet is locked by the same electric bolt as the door.');
      sfx.click(); break;
    case 'window':
      say(s, 'Storm, black water, and the tide climbing the rocks. Six minutes was the keeper\u2019s estimate.');
      sfx.click(); break;
    default: break;
  }
  return null;
}

function clickOverlay(s, x, y) {
  const kind = s.overlay;
  // close corner of every panel
  const dims = { dial: [620, 400], keypad: [460, 470], chart: [560, 470], photo: [520, 440], note: [540, 420], panel: [520, 400], cabinet: [540, 400] }[kind];
  const px = (1280 - dims[0]) / 2, py = 96 + (500 - dims[1]) / 2;
  if (inRect(x, y, px + dims[0] - 130, py + 8, 122, 42)) { s.overlay = null; sfx.click(); return null; }
  if (x < px || x > px + dims[0] || y < py || y > py + dims[1]) { s.overlay = null; return null; }

  if (kind === 'dial') {
    for (let i = 0; i < 3; i++) {
      const cx = 490 + i * 150, cy = py + 190;
      if (inRect(x, y, cx - 46, cy - 112, 92, 56)) { turnDial(s, i, 1); sfx.dialTick(); return null; }
      if (inRect(x, y, cx - 46, cy + 58, 92, 56)) { turnDial(s, i, -1); sfx.dialTick(); return null; }
    }
    if (inRect(x, y, 530, py + 330, 220, 48)) {
      const r = tryDrawer(s);
      if (r === 'open') { sfx.drawer(); sfx.pickup(); s.overlay = null; }
      else sfx.wrong();
    }
    return null;
  }
  if (kind === 'keypad') {
    const keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'C', '0', 'E'];
    keys.forEach((k, i) => {
      const cx = 532 + (i % 3) * 108, cy = py + 196 + Math.floor(i / 3) * 62;
      if (inRect(x, y, cx - 44, cy - 25, 88, 50)) {
        const r = pressKey(s, k);
        if (r === 'open') { sfx.clunk(); sfx.pickup(); }
        else if (r === 'wrong') sfx.wrong();
        else sfx.keyBeep();
      }
    });
    return null;
  }
  if (kind === 'panel') {
    if (inRect(x, y, 520, py + 316, 240, 48) && s.selected === 'fuse') {
      if (seatFuse(s) === 'seated') { sfx.clunk(); sfx.spark(); s.overlay = null; }
    }
    return null;
  }
  if (kind === 'cabinet') {
    if (inRect(x, y, 530, py + 292, 220, 50) && s.keypadOpen && !s.crankTaken) {
      if (takeCrank(s) === 'taken') { sfx.pickup(); s.overlay = null; }
    }
    return null;
  }
  return null; // chart / photo / note: read, then close
}

let dialFocus = 0;
export function pressKeyboard(s, key) {
  ensureAudio();
  if (key === 'Escape') { s.overlay = null; return null; }
  if (key === 'r' || key === 'R') return 'restart';
  if (key === 'h' || key === 'H') {
    const hint = currentHint(s);
    if (hint) { say(s, hint); sfx.whisper(); }
    else say(s, 'No whisper yet — hints come only after the room has stalled.');
    return null;
  }
  if (s.overlay === 'keypad') {
    if (/^[0-9]$/.test(key)) { pressKey(s, key); sfx.keyBeep(); }
    else if (key === 'Enter') { const r = pressKey(s, 'E'); if (r === 'open') sfx.clunk(); else if (r === 'wrong') sfx.wrong(); }
    else if (key === 'Backspace') { s.keypadEntry = s.keypadEntry.slice(0, -1); sfx.keyBeep(); }
    return null;
  }
  if (s.overlay === 'dial') {
    if (key >= '1' && key <= '3') dialFocus = Number(key) - 1;
    else if (key === 'ArrowUp') { turnDial(s, dialFocus, 1); sfx.dialTick(); }
    else if (key === 'ArrowDown') { turnDial(s, dialFocus, -1); sfx.dialTick(); }
    else if (key === 'ArrowRight') dialFocus = (dialFocus + 1) % 3;
    else if (key === 'ArrowLeft') dialFocus = (dialFocus + 2) % 3;
    else if (key === 'Enter') {
      const r = tryDrawer(s);
      if (r === 'open') { sfx.drawer(); sfx.pickup(); s.overlay = null; } else sfx.wrong();
    }
    return null;
  }
  return null;
}
