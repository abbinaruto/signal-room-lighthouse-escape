// Drawing the one room: stone lamp room, storm window, signal flags,
// chart, desk, Fresnel lens, and a door barred three ways. Everything
// the judge must see is in this single frame; overlays zoom the locks.

import { FLAGS, CHART, NOTE_TEXT, PHOTO_DATE, ITEMS } from './config.js';
import { objective, currentHint, grade } from './state.js';

export const W = 1280, H = 720;
export const HOTSPOTS = [
  { id: 'door',    x: 78,  y: 148, w: 168, h: 392, label: 'Iron door — barred three ways' },
  { id: 'keypad',  x: 252, y: 252, w: 54,  h: 92,  label: 'Door keypad' },
  { id: 'winch',   x: 262, y: 408, w: 96,  h: 110, label: 'Winch for the iron bar' },
  { id: 'flags',   x: 566, y: 128, w: 84,  h: 252, label: 'Signal flags' },
  { id: 'chart',   x: 668, y: 132, w: 142, h: 204, label: 'Signal code chart' },
  { id: 'panel',   x: 846, y: 168, w: 86,  h: 128, label: 'Fuse panel' },
  { id: 'drawer',  x: 640, y: 462, w: 150, h: 78,  label: 'Desk drawer — three dials' },
  { id: 'photo',   x: 812, y: 386, w: 74,  h: 62,  label: 'Framed photograph' },
  { id: 'cabinet', x: 972, y: 448, w: 196, h: 104, label: 'Lens cabinet' },
  { id: 'lens',    x: 958, y: 122, w: 224, h: 306, label: 'The great lens' },
  { id: 'window',  x: 368, y: 118, w: 188, h: 300, label: 'Storm window — tide rising' },
];

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}
function fillRR(ctx, x, y, w, h, r, color) { rr(ctx, x, y, w, h, r); ctx.fillStyle = color; ctx.fill(); }
function text(ctx, str, x, y, size, color, align = 'left', weight = 'normal', font = 'Georgia,serif') {
  ctx.font = `${weight} ${size}px ${font}`;
  ctx.fillStyle = color;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillText(str, x, y);
}
function wrap(ctx, str, x, y, maxW, lh, size, color, align = 'left') {
  ctx.font = `${size}px Georgia,serif`;
  const words = str.split(' ');
  let line = '', yy = y;
  for (const word of words) {
    const trial = line ? `${line} ${word}` : word;
    if (ctx.measureText(trial).width > maxW && line) {
      text(ctx, line, x, yy, size, color, align); yy += lh; line = word;
    } else line = trial;
  }
  if (line) text(ctx, line, x, yy, size, color, align);
  return yy;
}

export function drawFlagShape(ctx, shape, color, cx, cy, s) {
  ctx.fillStyle = color;
  ctx.strokeStyle = 'rgba(0,0,0,.45)'; ctx.lineWidth = 2;
  ctx.beginPath();
  if (shape === 'triangle') { ctx.moveTo(cx - s, cy - s * 0.7); ctx.lineTo(cx + s, cy); ctx.lineTo(cx - s, cy + s * 0.7); }
  else if (shape === 'square') ctx.rect(cx - s * 0.75, cy - s * 0.75, s * 1.5, s * 1.5);
  else if (shape === 'circle') ctx.arc(cx, cy, s * 0.8, 0, Math.PI * 2);
  else if (shape === 'diamond') { ctx.moveTo(cx, cy - s); ctx.lineTo(cx + s * 0.75, cy); ctx.lineTo(cx, cy + s); ctx.lineTo(cx - s * 0.75, cy); }
  else if (shape === 'cross') {
    const a = s * 0.32;
    ctx.rect(cx - a, cy - s, a * 2, s * 2); ctx.rect(cx - s, cy - a, s * 2, a * 2);
  } else if (shape === 'stripe') { ctx.rect(cx - s, cy - s * 0.35, s * 2, s * 0.7); }
  ctx.closePath(); ctx.fill(); ctx.stroke();
}

function drawWall(ctx) {
  const g = ctx.createLinearGradient(0, 58, 0, 624);
  g.addColorStop(0, '#2c3542'); g.addColorStop(0.6, '#232b36'); g.addColorStop(1, '#1a212b');
  ctx.fillStyle = g; ctx.fillRect(0, 58, W, 566);
  // stone courses
  ctx.strokeStyle = 'rgba(255,255,255,.045)'; ctx.lineWidth = 2;
  for (let y = 98; y < 540; y += 44) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }
  for (let row = 0; row < 11; row++) {
    const off = row % 2 ? 60 : 0;
    for (let x = off; x < W; x += 120) {
      ctx.beginPath(); ctx.moveTo(x, 58 + row * 44); ctx.lineTo(x, 102 + row * 44); ctx.stroke();
    }
  }
  // floor
  const fg = ctx.createLinearGradient(0, 540, 0, 624);
  fg.addColorStop(0, '#3a2e22'); fg.addColorStop(1, '#241b12');
  ctx.fillStyle = fg; ctx.fillRect(0, 540, W, 84);
  ctx.strokeStyle = 'rgba(0,0,0,.4)';
  for (let x = 0; x < W; x += 92) { ctx.beginPath(); ctx.moveTo(x, 540); ctx.lineTo(x - 26, 624); ctx.stroke(); }
  ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.fillRect(0, 538, W, 4);
  // rug
  fillRR(ctx, 420, 566, 430, 46, 8, '#5d2a2e');
  fillRR(ctx, 434, 574, 402, 30, 6, '#6e3438');
  ctx.strokeStyle = '#c9a24d'; ctx.lineWidth = 2; rr(ctx, 446, 580, 378, 18, 5); ctx.stroke();
}

function drawWindow(ctx, s, t) {
  const x = 368, y = 118, w = 188, h = 300;
  // arched frame
  ctx.fillStyle = '#10161f';
  ctx.beginPath();
  ctx.moveTo(x, y + h); ctx.lineTo(x, y + 70);
  ctx.arc(x + w / 2, y + 70, w / 2, Math.PI, 0);
  ctx.lineTo(x + w, y + h); ctx.closePath(); ctx.fill();
  ctx.save(); ctx.clip();
  const sky = ctx.createLinearGradient(0, y, 0, y + h);
  if (s.phase === 'won') { sky.addColorStop(0, '#f2c879'); sky.addColorStop(1, '#e8906a'); }
  else { sky.addColorStop(0, '#16283e'); sky.addColorStop(0.55, '#1d3a52'); sky.addColorStop(1, '#27506b'); }
  ctx.fillStyle = sky; ctx.fillRect(x, y, w, h);
  // moon / dawn sun
  ctx.fillStyle = s.phase === 'won' ? '#fff3c4' : '#e8eef2';
  ctx.beginPath(); ctx.arc(x + 138, y + 66, s.phase === 'won' ? 26 : 19, 0, Math.PI * 2); ctx.fill();
  if (s.phase !== 'won') { ctx.fillStyle = '#1d3a52'; ctx.beginPath(); ctx.arc(x + 148, y + 58, 16, 0, Math.PI * 2); ctx.fill(); }
  // rain streaks
  if (s.phase !== 'won') {
    ctx.strokeStyle = 'rgba(190,220,240,.35)'; ctx.lineWidth = 1.5;
    for (let i = 0; i < 42; i++) {
      const rx = x + ((i * 53 + Math.floor(t * 260)) % w);
      const ry = y + ((i * 37 + Math.floor(t * 420)) % h);
      ctx.beginPath(); ctx.moveTo(rx, ry); ctx.lineTo(rx - 5, ry + 16); ctx.stroke();
    }
  }
  // sea: level rises as the tide timer runs down
  const tide = 1 - s.timeLeft / 360;
  const seaY = y + h - 58 - tide * 92;
  ctx.fillStyle = s.phase === 'won' ? '#3d7ea6' : '#14344c';
  ctx.beginPath(); ctx.moveTo(x, y + h); ctx.lineTo(x, seaY);
  for (let i = 0; i <= 12; i++) {
    ctx.lineTo(x + (w / 12) * i, seaY + Math.sin(t * 2.2 + i * 1.3) * 6);
  }
  ctx.lineTo(x + w, y + h); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(220,240,250,.55)'; ctx.lineWidth = 2;
  ctx.beginPath();
  for (let i = 0; i <= 12; i++) {
    const px = x + (w / 12) * i, py = seaY + Math.sin(t * 2.2 + i * 1.3) * 6;
    if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
  }
  ctx.stroke();
  ctx.restore();
  // frame + mullions
  ctx.strokeStyle = '#4a3a28'; ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.moveTo(x, y + h); ctx.lineTo(x, y + 70);
  ctx.arc(x + w / 2, y + 70, w / 2, Math.PI, 0);
  ctx.lineTo(x + w, y + h); ctx.stroke();
  ctx.lineWidth = 6;
  ctx.beginPath(); ctx.moveTo(x + w / 2, y - 18); ctx.lineTo(x + w / 2, y + h); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x, y + 190); ctx.lineTo(x + w, y + 190); ctx.stroke();
  fillRR(ctx, x - 12, y + h, w + 24, 14, 4, '#4a3a28');
  text(ctx, 'TIDE', x + w / 2, y + h + 30, 14, '#8fa3b5', 'center', 'bold');
}

function drawDoor(ctx, s, t) {
  const x = 78, y = 148, w = 168, h = 392;
  fillRR(ctx, x - 14, y - 14, w + 28, h + 14, 10, '#3d2f20');
  if (s.doorOpen) {
    const g = ctx.createLinearGradient(x, y, x + w, y + h);
    g.addColorStop(0, '#f7d98b'); g.addColorStop(1, '#e08a5a');
    ctx.fillStyle = g; ctx.fillRect(x, y, w, h);
    ctx.fillStyle = '#fff6d8';
    ctx.beginPath(); ctx.arc(x + 112, y + 96, 34, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#7a4a34';
    ctx.beginPath(); ctx.moveTo(x, y + h); ctx.lineTo(x + 60, y + 300); ctx.lineTo(x + w, y + 330); ctx.lineTo(x + w, y + h); ctx.closePath(); ctx.fill();
    // the door itself, swung in
    ctx.fillStyle = '#2e4a4a';
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 44, y + 26); ctx.lineTo(x + 44, y + h - 18); ctx.lineTo(x, y + h); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(255,220,150,.8)'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(x + 44, y + 26); ctx.lineTo(x + 44, y + h - 18); ctx.stroke();
  } else {
    const g = ctx.createLinearGradient(x, y, x + w, y);
    g.addColorStop(0, '#2e4a4a'); g.addColorStop(0.5, '#385858'); g.addColorStop(1, '#274040');
    ctx.fillStyle = g; ctx.fillRect(x, y, w, h);
    ctx.strokeStyle = 'rgba(0,0,0,.45)'; ctx.lineWidth = 3;
    for (let i = 1; i < 4; i++) { ctx.beginPath(); ctx.moveTo(x + (w / 4) * i, y); ctx.lineTo(x + (w / 4) * i, y + h); ctx.stroke(); }
    [70, 200, 330].forEach((dy) => {
      fillRR(ctx, x + 16, y + dy - 34, w - 32, 68, 6, 'rgba(0,0,0,.18)');
      ctx.strokeStyle = 'rgba(255,255,255,.10)'; ctx.lineWidth = 2; rr(ctx, x + 16, y + dy - 34, w - 32, 68, 6); ctx.stroke();
    });
    // porthole
    ctx.fillStyle = '#c9a24d'; ctx.beginPath(); ctx.arc(x + w / 2, y + 64, 27, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#1d3a52'; ctx.beginPath(); ctx.arc(x + w / 2, y + 64, 20, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(200,230,250,.5)'; ctx.beginPath(); ctx.arc(x + w / 2 - 7, y + 57, 6, 0, Math.PI * 2); ctx.fill();
    // handle wheel
    ctx.strokeStyle = '#c9a24d'; ctx.lineWidth = 7;
    ctx.beginPath(); ctx.arc(x + w - 38, y + 222, 24, 0, Math.PI * 2); ctx.stroke();
    ctx.lineWidth = 5;
    for (let i = 0; i < 3; i++) {
      const a = (i / 3) * Math.PI * 2 + 0.5;
      ctx.beginPath(); ctx.moveTo(x + w - 38, y + 222);
      ctx.lineTo(x + w - 38 + Math.cos(a) * 24, y + 222 + Math.sin(a) * 24); ctx.stroke();
    }
  }
  // iron bar (lock 3): slides up as the winch turns
  const lift = s.barLifted ? 1 : s.winchTurns / 3;
  const barY = y + 268 - lift * 150;
  if (!s.doorOpen) {
    fillRR(ctx, x - 30, barY, w + 74, 30, 6, '#171c22');
    fillRR(ctx, x - 30, barY, w + 74, 9, 4, '#39434f');
    [x - 16, x + w + 26].forEach((bx) => {
      fillRR(ctx, bx - 8, y + 96, 20, 250, 5, '#232a33');
      ctx.strokeStyle = '#4a5563'; ctx.lineWidth = 2; rr(ctx, bx - 8, y + 96, 20, 250, 5); ctx.stroke();
    });
    text(ctx, s.barLifted ? 'BAR UP' : 'IRON BAR', x + w / 2, barY + 15, 15, '#d8c690', 'center', 'bold');
  }
  // electric lock bolt (lock 2)
  if (!s.doorOpen) {
    fillRR(ctx, x + w - 58, y + 150, 64, 26, 5, s.keypadOpen ? '#2e7d4f' : '#7d2e2e');
    text(ctx, s.keypadOpen ? 'OPEN' : 'LOCKED', x + w - 26, y + 163, 12, '#fff', 'center', 'bold');
  }
}

function drawKeypadUnit(ctx, s, t) {
  const x = 252, y = 252, w = 54, h = 92;
  fillRR(ctx, x, y, w, h, 8, '#141a21');
  ctx.strokeStyle = s.fuseSeated ? '#3fae6a' : '#3a4552'; ctx.lineWidth = 3; rr(ctx, x, y, w, h, 8); ctx.stroke();
  fillRR(ctx, x + 7, y + 8, w - 14, 24, 4, s.fuseSeated ? '#0d2b1a' : '#0a0d11');
  text(ctx, s.fuseSeated ? (s.keypadOpen ? 'OPEN' : (s.keypadEntry || '····').padEnd(4, '·')) : 'DEAD',
    x + w / 2, y + 20, 15, s.fuseSeated ? '#7dffb0' : '#5a6672', 'center', 'bold', 'monospace');
  for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) {
    const bx = x + 9 + c * 13, by = y + 42 + r * 15;
    fillRR(ctx, bx, by, 10, 11, 3, s.fuseSeated ? '#2c3e50' : '#1c232c');
    if (s.fuseSeated) text(ctx, String(r * 3 + c + 1), bx + 5, by + 6, 9, '#cfe3f2', 'center', 'bold');
  }
  if (s.fuseSeated && !s.keypadOpen && Math.sin(t * 4) > 0) {
    ctx.fillStyle = '#7dffb0'; ctx.beginPath(); ctx.arc(x + w - 8, y + 8, 4, 0, Math.PI * 2); ctx.fill();
  }
  text(ctx, 'KEYPAD', x + w / 2, y + h + 16, 13, '#8fa3b5', 'center', 'bold');
}

function drawWinch(ctx, s, t) {
  const x = 262, y = 408;
  fillRR(ctx, x + 8, y + 66, 80, 44, 6, '#2a2118');
  ctx.strokeStyle = '#171c22'; ctx.lineWidth = 10;
  ctx.beginPath(); ctx.arc(x + 48, y + 52, 34, 0, Math.PI * 2); ctx.stroke();
  ctx.strokeStyle = '#8a6d3b'; ctx.lineWidth = 6;
  ctx.beginPath(); ctx.arc(x + 48, y + 52, 34, 0, Math.PI * 2); ctx.stroke();
  // chain to the bar
  ctx.strokeStyle = 'rgba(200,205,215,.65)'; ctx.lineWidth = 3; ctx.setLineDash([5, 5]);
  ctx.beginPath(); ctx.moveTo(x + 30, y + 24); ctx.lineTo(232, 430 - (s.barLifted ? 150 : s.winchTurns * 50)); ctx.stroke();
  ctx.setLineDash([]);
  if (s.crankFitted) {
    const a = -0.7 + s.winchTurns * (Math.PI * 2) / 3 + (s.phase === 'playing' ? Math.sin(t * 1.5) * 0.04 : 0);
    ctx.strokeStyle = '#c9a24d'; ctx.lineWidth = 9; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(x + 48, y + 52);
    ctx.lineTo(x + 48 + Math.cos(a) * 52, y + 52 + Math.sin(a) * 52); ctx.stroke();
    ctx.fillStyle = '#7a4a2a';
    ctx.beginPath(); ctx.arc(x + 48 + Math.cos(a) * 56, y + 52 + Math.sin(a) * 56, 11, 0, Math.PI * 2); ctx.fill();
  } else {
    fillRR(ctx, x + 38, y + 42, 20, 20, 4, '#10151b');
    text(ctx, '?', x + 48, y + 53, 16, '#8fa3b5', 'center', 'bold');
  }
  ctx.fillStyle = '#c9a24d'; ctx.beginPath(); ctx.arc(x + 48, y + 52, 9, 0, Math.PI * 2); ctx.fill();
  text(ctx, `WINCH ${s.winchTurns}/3`, x + 48, y + 126, 13, '#8fa3b5', 'center', 'bold');
}

function drawFlagsAndChart(ctx, s, t) {
  // flags hanging on a rope by the window — the clue in plain sight
  const fx = 608;
  ctx.strokeStyle = '#c9b18a'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(fx, 116); ctx.lineTo(fx, 392); ctx.stroke();
  FLAGS.forEach((f, i) => {
    const cy = 166 + i * 82;
    const sway = Math.sin(t * 1.6 + i * 1.2) * 3;
    fillRR(ctx, fx - 38, cy - 36, 76, 72, 6, '#e8ddc4');
    ctx.strokeStyle = 'rgba(0,0,0,.3)'; ctx.lineWidth = 2; rr(ctx, fx - 38, cy - 36, 76, 72, 6); ctx.stroke();
    drawFlagShape(ctx, f.shape, f.color, fx + sway, cy, 24);
  });
  text(ctx, 'FLAGS', fx, 412, 13, '#8fa3b5', 'center', 'bold');
  // framed signal code chart
  const x = 668, y = 132, w = 142, h = 204;
  fillRR(ctx, x - 8, y - 8, w + 16, h + 16, 8, '#4a3a28');
  fillRR(ctx, x, y, w, h, 4, '#efe4c8');
  text(ctx, 'SIGNAL CODE', x + w / 2, y + 22, 17, '#3a2c1a', 'center', 'bold');
  ctx.strokeStyle = '#b09a6a'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(x + 14, y + 38); ctx.lineTo(x + w - 14, y + 38); ctx.stroke();
  CHART.forEach((c, i) => {
    const cy = y + 58 + i * 22;
    drawFlagShape(ctx, c.shape, c.color, x + 34, cy, 11);
    text(ctx, '=', x + 62, cy, 16, '#3a2c1a', 'center', 'bold');
    text(ctx, String(c.digit), x + 92, cy, 19, '#3a2c1a', 'center', 'bold');
  });
}

function drawFusePanel(ctx, s, t) {
  const x = 846, y = 168, w = 86, h = 128;
  fillRR(ctx, x, y, w, h, 8, '#1c242e');
  ctx.strokeStyle = s.fuseSeated ? '#3fae6a' : '#54606e'; ctx.lineWidth = 3; rr(ctx, x, y, w, h, 8); ctx.stroke();
  text(ctx, 'FUSE', x + w / 2, y + 20, 15, '#d8c690', 'center', 'bold');
  fillRR(ctx, x + 18, y + 36, w - 36, 52, 6, '#0d1117');
  if (s.fuseSeated) {
    fillRR(ctx, x + 30, y + 44, w - 60, 36, 8, '#c9a24d');
    fillRR(ctx, x + 38, y + 52, w - 76, 20, 5, '#f2d98b');
    text(ctx, 'LIVE', x + w / 2, y + 104, 14, '#7dffb0', 'center', 'bold');
  } else {
    ctx.strokeStyle = '#54606e'; ctx.lineWidth = 3; rr(ctx, x + 30, y + 44, w - 60, 36, 8); ctx.stroke();
    text(ctx, 'EMPTY', x + w / 2, y + 104, 14, '#e08a5a', 'center', 'bold');
    if (Math.sin(t * 7) > 0.55) {  // occasional spark
      ctx.strokeStyle = '#ffe27a'; ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(x + 38, y + 52); ctx.lineTo(x + 48, y + 62); ctx.lineTo(x + 42, y + 66); ctx.lineTo(x + 54, y + 76);
      ctx.stroke();
    }
  }
  // cable down to the keypad side
  ctx.strokeStyle = 'rgba(0,0,0,.5)'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(x + w / 2, y + h); ctx.quadraticCurveTo(x + 20, y + h + 44, x - 30, y + h + 52); ctx.stroke();
}

function drawDesk(ctx, s, t) {
  const x = 620, y = 448;
  // desktop + legs
  fillRR(ctx, x, y, 320, 18, 5, '#5a4230');
  fillRR(ctx, x + 6, y + 18, 308, 92, 4, '#43301f');
  // drawer front with three dials (lock 1)
  const dx = 640, dy = 462, dw = 150, dh = 78;
  fillRR(ctx, dx, dy, dw, dh, 7, s.drawerOpen ? '#241a10' : '#503a26');
  ctx.strokeStyle = '#c9a24d'; ctx.lineWidth = 2.5; rr(ctx, dx, dy, dw, dh, 7); ctx.stroke();
  if (s.drawerOpen) {
    fillRR(ctx, dx + 8, dy + 10, dw - 16, dh - 34, 5, '#120d08');
    text(ctx, 'OPEN — empty now', dx + dw / 2, dy + 30, 14, '#a98f5f', 'center', 'italic');
    fillRR(ctx, dx + 20, dy + dh - 18, dw - 40, 12, 5, '#6b4e33');
  } else {
    s.dials.forEach((d, i) => {
      const cx = dx + 32 + i * 43, cy = dy + 34;
      ctx.fillStyle = '#171c22'; ctx.beginPath(); ctx.arc(cx, cy, 19, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#c9a24d'; ctx.lineWidth = 3; ctx.stroke();
      text(ctx, String(d), cx, cy + 1, 22, '#f2d98b', 'center', 'bold', 'monospace');
      text(ctx, '▲', cx, cy - 26, 11, '#c9a24d', 'center');
      text(ctx, '▼', cx, cy + 27, 11, '#c9a24d', 'center');
    });
    text(ctx, 'DRAWER LOCK', dx + dw / 2, dy + dh - 9, 12, '#d8c690', 'center', 'bold');
  }
  // open logbook
  ctx.save();
  ctx.translate(722, 438); ctx.rotate(-0.05);
  fillRR(ctx, -52, -14, 104, 34, 4, '#efe4c8');
  ctx.strokeStyle = '#b09a6a'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(0, -14); ctx.lineTo(0, 20); ctx.stroke();
  ctx.strokeStyle = 'rgba(90,70,40,.6)'; ctx.lineWidth = 1.6;
  for (let i = 0; i < 3; i++) {
    ctx.beginPath(); ctx.moveTo(-44, -4 + i * 9); ctx.lineTo(-8, -4 + i * 9); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(8, -4 + i * 9); ctx.lineTo(44, -4 + i * 9); ctx.stroke();
  }
  ctx.restore();
  // oil lamp with breathing flame
  const lx = 660, ly = 448;
  ctx.fillStyle = 'rgba(255,190,90,.16)';
  ctx.beginPath(); ctx.arc(lx, ly - 34, 58 + Math.sin(t * 3.1) * 5, 0, Math.PI * 2); ctx.fill();
  fillRR(ctx, lx - 16, ly - 12, 32, 12, 4, '#8a6d3b');
  ctx.fillStyle = '#ffb347';
  ctx.beginPath();
  ctx.moveTo(lx, ly - 52 - Math.sin(t * 5) * 3);
  ctx.quadraticCurveTo(lx + 9, ly - 34, lx + 5, ly - 18);
  ctx.quadraticCurveTo(lx, ly - 13, lx - 5, ly - 18);
  ctx.quadraticCurveTo(lx - 9, ly - 34, lx, ly - 52);
  ctx.fill();
  ctx.strokeStyle = 'rgba(220,235,245,.7)'; ctx.lineWidth = 2;
  rr(ctx, lx - 11, ly - 56, 22, 44, 9); ctx.stroke();
  // framed photograph: Mara, dated
  const px = 812, py = 386;
  fillRR(ctx, px - 5, py - 5, 84, 72, 6, '#8a6d3b');
  fillRR(ctx, px, py, 74, 62, 3, '#d9c9a8');
  ctx.fillStyle = '#7a9bb5'; ctx.fillRect(px + 5, py + 5, 64, 38);
  ctx.fillStyle = '#f2c879'; ctx.beginPath(); ctx.arc(px + 52, py + 16, 8, 0, Math.PI * 2); ctx.fill();
  // girl silhouette with a kite
  ctx.fillStyle = '#33404f';
  ctx.beginPath(); ctx.arc(px + 26, py + 24, 6, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.moveTo(px + 26, py + 29); ctx.lineTo(px + 18, py + 43); ctx.lineTo(px + 34, py + 43); ctx.closePath(); ctx.fill();
  drawFlagShape(ctx, 'diamond', '#c0392b', px + 48, py + 30, 7);
  text(ctx, `Mara — ${PHOTO_DATE}`, px + 37, py + 54, 13, '#4a3820', 'center', 'bold');
}

function drawLens(ctx, s, t) {
  const cx = 1070, cy = 262;
  // rotating beam
  const beamA = Math.sin(t * 0.55) * 0.5;
  const grad = ctx.createRadialGradient(cx, cy, 20, cx, cy, 460);
  grad.addColorStop(0, 'rgba(255,224,150,.34)');
  grad.addColorStop(1, 'rgba(255,224,150,0)');
  ctx.save();
  ctx.translate(cx, cy); ctx.rotate(beamA);
  ctx.fillStyle = grad;
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-460, -88); ctx.lineTo(-460, 88); ctx.closePath(); ctx.fill();
  ctx.restore();
  // pedestal
  fillRR(ctx, cx - 66, 428, 132, 26, 6, '#2a2118');
  fillRR(ctx, cx - 44, 392, 88, 40, 6, '#3d2f20');
  // Fresnel rings
  for (let i = 5; i >= 0; i--) {
    const w = 196 - i * 4, h = 268 - i * 30;
    const g = ctx.createLinearGradient(cx - w / 2, cy, cx + w / 2, cy);
    g.addColorStop(0, i % 2 ? '#8a6d3b' : '#a8843f');
    g.addColorStop(0.5, '#f7d98b');
    g.addColorStop(1, i % 2 ? '#6e5626' : '#8a6d3b');
    fillRR(ctx, cx - w / 2, cy - h / 2, w, h, 26, g);
    ctx.strokeStyle = 'rgba(60,44,16,.55)'; ctx.lineWidth = 2;
    rr(ctx, cx - w / 2, cy - h / 2, w, h, 26); ctx.stroke();
  }
  // prism bands across the lens so it reads as glass, not a drum
  ctx.save();
  rr(ctx, cx - 98, cy - 134, 196, 268, 26); ctx.clip();
  for (let i = 0; i < 9; i++) {
    const by = cy - 134 + i * 30;
    ctx.fillStyle = i % 2 ? 'rgba(120,84,28,.28)' : 'rgba(255,246,210,.20)';
    ctx.fillRect(cx - 98, by, 196, 15);
    ctx.strokeStyle = 'rgba(80,58,20,.5)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(cx - 98, by); ctx.lineTo(cx + 98, by); ctx.stroke();
  }
  for (let i = -3; i <= 3; i++) {
    ctx.strokeStyle = 'rgba(80,58,20,.35)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(cx + i * 28, cy - 134); ctx.lineTo(cx + i * 28, cy + 134); ctx.stroke();
  }
  ctx.fillStyle = 'rgba(255,255,255,.20)';
  ctx.fillRect(cx - 78, cy - 134, 26, 268);
  ctx.restore();
  ctx.strokeStyle = '#6e5626'; ctx.lineWidth = 4; rr(ctx, cx - 98, cy - 134, 196, 268, 26); ctx.stroke();
  // lamp heart
  const heart = ctx.createRadialGradient(cx, cy, 2, cx, cy, 52);
  heart.addColorStop(0, '#fffbe8'); heart.addColorStop(0.4, '#ffe9a8'); heart.addColorStop(1, 'rgba(255,200,90,0)');
  ctx.fillStyle = heart; ctx.beginPath(); ctx.arc(cx, cy, 52, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#fff6d8'; ctx.beginPath(); ctx.arc(cx, cy, 17, 0, Math.PI * 2); ctx.fill();
  // brass cap + finial
  fillRR(ctx, cx - 84, cy - 152, 168, 24, 10, '#6e5626');
  ctx.fillStyle = '#c9a24d'; ctx.beginPath(); ctx.arc(cx, cy - 160, 11, 0, Math.PI * 2); ctx.fill();
  text(ctx, 'THE GREAT LENS', cx, 108, 14, '#d8c690', 'center', 'bold');
  // lens cabinet (holds the crank)
  const x = 972, y = 448, w = 196, h = 104;
  fillRR(ctx, x, y, w, h, 8, '#332619');
  ctx.strokeStyle = '#c9a24d'; ctx.lineWidth = 2.5; rr(ctx, x, y, w, h, 8); ctx.stroke();
  if (s.keypadOpen) {
    fillRR(ctx, x + 12, y + 12, w - 24, h - 40, 6, '#140f0a');
    if (!s.crankTaken) {
      // crank silhouette inside, catching light
      ctx.strokeStyle = '#f2d98b'; ctx.lineWidth = 10; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(x + 62, y + 52); ctx.lineTo(x + 104, y + 52); ctx.lineTo(x + 104, y + 26); ctx.stroke();
      ctx.fillStyle = '#a8843f'; ctx.beginPath(); ctx.arc(x + 58, y + 52, 13, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#7a4a2a'; ctx.beginPath(); ctx.arc(x + 104, y + 22, 10, 0, Math.PI * 2); ctx.fill();
      text(ctx, 'a crank handle!', x + w / 2, y + h - 16, 15, '#f2d98b', 'center', 'bold');
    } else {
      text(ctx, 'cabinet empty', x + w / 2, y + 44, 15, '#a98f5f', 'center', 'italic');
      text(ctx, 'LENS CABINET', x + w / 2, y + h - 16, 13, '#d8c690', 'center', 'bold');
    }
  } else {
    ctx.strokeStyle = 'rgba(201,162,77,.5)'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(x + w / 2, y + 8); ctx.lineTo(x + w / 2, y + h - 30); ctx.stroke();
    ctx.fillStyle = '#171c22'; ctx.beginPath(); ctx.arc(x + w / 2, y + 46, 17, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#c9a24d'; ctx.lineWidth = 3; ctx.stroke();
    text(ctx, '⚡', x + w / 2, y + 47, 17, '#f2d98b', 'center');
    text(ctx, 'LENS CABINET — electric lock', x + w / 2, y + h - 16, 13, '#d8c690', 'center', 'bold');
  }
}

function drawHud(ctx, s, t) {
  fillRR(ctx, 0, 0, W, 58, 0, '#0d131b');
  ctx.fillStyle = '#c9a24d'; ctx.fillRect(0, 58, W, 3);
  text(ctx, '⚓ SIGNAL ROOM', 22, 30, 25, '#f2d98b', 'left', 'bold');
  text(ctx, objective(s), 268, 30, 18, '#cfe0ee', 'left', 'italic');
  // three lock pips
  const locks = [
    { label: 'DRAWER', done: s.drawerOpen },
    { label: 'KEYPAD', done: s.keypadOpen },
    { label: 'BAR', done: s.barLifted },
  ];
  locks.forEach((l, i) => {
    const x = 884 + i * 92;
    fillRR(ctx, x, 12, 84, 34, 8, l.done ? '#173d28' : '#2a1d1d');
    ctx.strokeStyle = l.done ? '#3fae6a' : '#7d4a4a'; ctx.lineWidth = 2; rr(ctx, x, 12, 84, 34, 8); ctx.stroke();
    text(ctx, `${l.done ? '✓' : '🔒'} ${l.label}`, x + 42, 30, 14, l.done ? '#7dffb0' : '#e0b0a8', 'center', 'bold');
  });
  // tide timer
  const mm = Math.floor(s.timeLeft / 60), ss = Math.floor(s.timeLeft % 60);
  const urgent = s.timeLeft < 60 && s.phase === 'playing';
  const pulse = urgent && Math.sin(t * 6) > 0;
  fillRR(ctx, 1168, 8, 96, 42, 9, pulse ? '#5d1f1f' : '#16202c');
  ctx.strokeStyle = urgent ? '#e05a4a' : '#3a4a5a'; ctx.lineWidth = 2; rr(ctx, 1168, 8, 96, 42, 9); ctx.stroke();
  text(ctx, `🌊 ${mm}:${String(ss).padStart(2, '0')}`, 1216, 30, 21, urgent ? '#ffb0a0' : '#cfe8f7', 'center', 'bold', 'monospace');
}

function drawItemIcon(ctx, id, cx, cy, scale = 1) {
  ctx.save(); ctx.translate(cx, cy); ctx.scale(scale, scale);
  if (id === 'fuse') {
    fillRR(ctx, -22, -13, 44, 26, 8, '#c9a24d');
    fillRR(ctx, -14, -7, 28, 14, 4, '#f7e3a1');
    fillRR(ctx, -28, -8, 8, 16, 3, '#8a6d3b');
    fillRR(ctx, 20, -8, 8, 16, 3, '#8a6d3b');
    text(ctx, '⚡', 0, 1, 16, '#7a5a16', 'center', 'bold');
  } else if (id === 'crank') {
    ctx.strokeStyle = '#d8c690'; ctx.lineWidth = 9; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-24, 12); ctx.lineTo(8, 12); ctx.lineTo(8, -14); ctx.stroke();
    ctx.fillStyle = '#a8843f'; ctx.beginPath(); ctx.arc(-26, 12, 11, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#7a4a2a'; ctx.beginPath(); ctx.arc(8, -18, 9, 0, Math.PI * 2); ctx.fill();
  } else if (id === 'note') {
    fillRR(ctx, -18, -22, 36, 44, 3, '#efe4c8');
    ctx.strokeStyle = 'rgba(90,70,40,.7)'; ctx.lineWidth = 2;
    for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.moveTo(-11, -12 + i * 9); ctx.lineTo(11, -12 + i * 9); ctx.stroke(); }
  }
  ctx.restore();
}

function drawBottomBar(ctx, s, t) {
  fillRR(ctx, 0, 624, W, 96, 0, '#0d131b');
  ctx.fillStyle = '#c9a24d'; ctx.fillRect(0, 624, W, 3);
  text(ctx, 'INVENTORY', 22, 644, 13, '#8fa3b5', 'left', 'bold');
  for (let i = 0; i < 4; i++) {
    const x = 22 + i * 92, y = 656;
    const id = s.inventory[i];
    fillRR(ctx, x, y, 80, 56, 9, id ? '#1d2a38' : '#131c26');
    ctx.strokeStyle = id && s.selected === id ? '#f2d98b' : '#33424f';
    ctx.lineWidth = id && s.selected === id ? 3.5 : 2;
    rr(ctx, x, y, 80, 56, 9); ctx.stroke();
    if (id) {
      drawItemIcon(ctx, id, x + 40, y + 24, 0.95);
      text(ctx, ITEMS[id].name, x + 40, y + 47, 12, s.selected === id ? '#f2d98b' : '#cfe0ee', 'center', 'bold');
    } else {
      text(ctx, '·', x + 40, y + 28, 22, '#33424f', 'center');
    }
  }
  // message / whisper
  const hint = currentHint(s);
  const fresh = s.elapsed - s.messageAt < 9;
  if (hint && !fresh) {
    text(ctx, '🕯', 420, 660, 22, '#f2d98b', 'left');
    wrap(ctx, hint, 452, 652, 560, 24, 19, '#e8d9ae');
  } else {
    wrap(ctx, s.message, 420, 652, 600, 24, 19, '#e6eef6');
  }
  // hint + restart buttons
  const hintReady = !!hint;
  fillRR(ctx, 1064, 640, 92, 40, 9, hintReady ? '#4a3a14' : '#16202c');
  ctx.strokeStyle = hintReady ? '#f2d98b' : '#33424f'; ctx.lineWidth = 2; rr(ctx, 1064, 640, 92, 40, 9); ctx.stroke();
  text(ctx, hintReady ? '🕯 HINT' : 'HINT…', 1110, 661, 16, hintReady ? '#f2d98b' : '#5a6b7a', 'center', 'bold');
  fillRR(ctx, 1168, 640, 92, 40, 9, '#16202c');
  ctx.strokeStyle = '#33424f'; rr(ctx, 1168, 640, 92, 40, 9); ctx.stroke();
  text(ctx, '↻ RESTART', 1214, 661, 15, '#cfe0ee', 'center', 'bold');
  text(ctx, 'select item → click where it belongs · H · R', 1260, 700, 13, '#5a6b7a', 'right', 'italic');
}

function panel(ctx, w, h, title) {
  ctx.fillStyle = 'rgba(4,8,13,.68)'; ctx.fillRect(0, 58, W, 566);
  const x = (W - w) / 2, y = 96 + (500 - h) / 2;
  fillRR(ctx, x, y, w, h, 16, '#1a2431');
  ctx.strokeStyle = '#c9a24d'; ctx.lineWidth = 3; rr(ctx, x, y, w, h, 16); ctx.stroke();
  text(ctx, title, W / 2, y + 36, 26, '#f2d98b', 'center', 'bold');
  text(ctx, '✕ close (Esc)', x + w - 16, y + 30, 15, '#8fa3b5', 'right');
  return { x, y };
}

function drawDialOverlay(ctx, s) {
  const { x, y } = panel(ctx, 620, 400, '🔢  THE DRAWER DIALS');
  text(ctx, 'Three brass dials. Click ▲▼ or press ↑↓ after choosing a dial (1·2·3).',
    W / 2, y + 74, 17, '#cfe0ee', 'center', 'italic');
  s.dials.forEach((d, i) => {
    const cx = W / 2 - 150 + i * 150, cy = y + 190;
    text(ctx, '▲', cx, cy - 86, 30, '#f2d98b', 'center', 'bold');
    ctx.fillStyle = '#10161f'; ctx.beginPath(); ctx.arc(cx, cy, 62, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#c9a24d'; ctx.lineWidth = 5; ctx.stroke();
    ctx.strokeStyle = 'rgba(201,162,77,.35)'; ctx.lineWidth = 2;
    for (let k = 0; k < 10; k++) {
      const a = (k / 10) * Math.PI * 2 - Math.PI / 2;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(a) * 50, cy + Math.sin(a) * 50);
      ctx.lineTo(cx + Math.cos(a) * 58, cy + Math.sin(a) * 58);
      ctx.stroke();
    }
    text(ctx, String(d), cx, cy + 2, 64, '#f7e3a1', 'center', 'bold', 'monospace');
    text(ctx, '▼', cx, cy + 88, 30, '#f2d98b', 'center', 'bold');
    text(ctx, `dial ${i + 1}`, cx, cy + 118, 14, '#8fa3b5', 'center', 'italic');
  });
  fillRR(ctx, W / 2 - 110, y + 330, 220, 48, 10, '#2e7d4f');
  text(ctx, 'TRY THE DRAWER', W / 2, y + 355, 19, '#fff', 'center', 'bold');
  void x;
}

function drawKeypadOverlay(ctx, s) {
  const { y } = panel(ctx, 460, 470, '⌨  DOOR KEYPAD');
  if (!s.fuseSeated) {
    text(ctx, 'Dead. No power reaches it.', W / 2, y + 130, 21, '#e0b0a8', 'center', 'bold');
    wrap(ctx, 'The fuse panel on the wall is empty and sparking. A fuse must be kept somewhere in this room.',
      W / 2, y + 176, 360, 28, 18, '#cfe0ee', 'center');
    return;
  }
  fillRR(ctx, W / 2 - 130, y + 66, 260, 56, 10, '#0d2b1a');
  ctx.strokeStyle = '#3fae6a'; ctx.lineWidth = 3; rr(ctx, W / 2 - 130, y + 66, 260, 56, 10); ctx.stroke();
  const shown = s.keypadOpen ? 'OPEN ✓' : (s.keypadEntry || '').padEnd(4, '·').split('').join(' ');
  text(ctx, shown, W / 2, y + 95, 36, '#7dffb0', 'center', 'bold', 'monospace');
  text(ctx, s.keypadOpen ? 'electric lock released' : "four digits — Mara's birthday, day then month",
    W / 2, y + 146, 16, '#a8c8b8', 'center', 'italic');
  const keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'C', '0', 'E'];
  keys.forEach((k, i) => {
    const cx = W / 2 - 108 + (i % 3) * 108, cy = y + 196 + Math.floor(i / 3) * 62;
    fillRR(ctx, cx - 44, cy - 25, 88, 50, 10, k === 'E' ? '#2e7d4f' : k === 'C' ? '#5d3434' : '#2c3e50');
    ctx.strokeStyle = 'rgba(255,255,255,.18)'; ctx.lineWidth = 2; rr(ctx, cx - 44, cy - 25, 88, 50, 10); ctx.stroke();
    text(ctx, k === 'E' ? 'ENTER' : k === 'C' ? 'CLEAR' : k, cx, cy + 1, k.length > 1 ? 17 : 26, '#fff', 'center', 'bold');
  });
}

function drawChartOverlay(ctx) {
  const { y } = panel(ctx, 560, 470, '⚑  SIGNAL CODE CHART');
  text(ctx, 'Every flag the keeper flies names a digit.', W / 2, y + 76, 18, '#cfe0ee', 'center', 'italic');
  CHART.forEach((c, i) => {
    const cx = W / 2 - 140 + (i % 2) * 280, cy = y + 140 + Math.floor(i / 2) * 104;
    fillRR(ctx, cx - 96, cy - 42, 192, 84, 10, '#efe4c8');
    drawFlagShape(ctx, c.shape, c.color, cx - 44, cy, 26);
    text(ctx, '=', cx + 6, cy, 24, '#3a2c1a', 'center', 'bold');
    text(ctx, String(c.digit), cx + 52, cy, 40, '#3a2c1a', 'center', 'bold');
  });
  text(ctx, 'Three flags hang by the window, top to bottom.', W / 2, y + 436, 17, '#f2d98b', 'center', 'bold');
}

function drawPhotoOverlay(ctx) {
  const { y } = panel(ctx, 520, 440, '🖼  THE PHOTOGRAPH');
  fillRR(ctx, W / 2 - 170, y + 70, 340, 250, 8, '#d9c9a8');
  ctx.fillStyle = '#7a9bb5'; ctx.fillRect(W / 2 - 156, y + 84, 312, 196);
  ctx.fillStyle = '#f2c879'; ctx.beginPath(); ctx.arc(W / 2 + 96, y + 128, 30, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#3d7ea6'; ctx.fillRect(W / 2 - 156, y + 226, 312, 54);
  ctx.fillStyle = '#33404f';
  ctx.beginPath(); ctx.arc(W / 2 - 60, y + 168, 20, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.moveTo(W / 2 - 60, y + 186); ctx.lineTo(W / 2 - 92, y + 244); ctx.lineTo(W / 2 - 28, y + 244); ctx.closePath(); ctx.fill();
  drawFlagShape(ctx, 'diamond', '#c0392b', W / 2 + 52, y + 176, 26);
  ctx.strokeStyle = 'rgba(40,40,40,.6)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(W / 2 - 44, y + 196); ctx.quadraticCurveTo(W / 2, y + 220, W / 2 + 40, y + 192); ctx.stroke();
  text(ctx, `Mara, on her birthday — ${PHOTO_DATE}`, W / 2, y + 300, 21, '#4a3820', 'center', 'bold');
  text(ctx, '“Day, then month, the way I write it.” — E.V.', W / 2, y + 368, 18, '#cfe0ee', 'center', 'italic');
}

function drawNoteOverlay(ctx) {
  const { y } = panel(ctx, 540, 420, "✉  THE KEEPER'S NOTE");
  fillRR(ctx, W / 2 - 210, y + 70, 420, 290, 6, '#efe4c8');
  NOTE_TEXT.forEach((line, i) => {
    text(ctx, line, W / 2 - 182, y + 116 + i * 38, 21, '#3a2c1a', 'left', i === NOTE_TEXT.length - 1 ? 'italic' : 'normal');
  });
}

function drawPanelOverlay(ctx, s) {
  const { y } = panel(ctx, 520, 400, '⚡  FUSE PANEL');
  fillRR(ctx, W / 2 - 90, y + 90, 180, 110, 12, '#0d1117');
  ctx.strokeStyle = s.fuseSeated ? '#3fae6a' : '#54606e'; ctx.lineWidth = 3;
  rr(ctx, W / 2 - 90, y + 90, 180, 110, 12); ctx.stroke();
  if (s.fuseSeated) {
    drawItemIcon(ctx, 'fuse', W / 2, y + 145, 1.9);
    text(ctx, 'Seated and live. The keypad has power.', W / 2, y + 246, 19, '#7dffb0', 'center', 'bold');
  } else {
    ctx.strokeStyle = '#54606e'; ctx.setLineDash([7, 7]); rr(ctx, W / 2 - 62, y + 118, 124, 54, 10); ctx.stroke(); ctx.setLineDash([]);
    text(ctx, 'empty socket', W / 2, y + 146, 17, '#8fa3b5', 'center', 'italic');
    wrap(ctx, s.inventory.includes('fuse')
      ? 'Select the brass fuse in your inventory, then click this panel to seat it.'
      : 'No fuse in your hands. Locked places in this room keep useful things.',
    W / 2, y + 246, 420, 28, 18, '#cfe0ee', 'center');
  }
  if (!s.fuseSeated && s.inventory.includes('fuse')) {
    fillRR(ctx, W / 2 - 120, y + 316, 240, 48, 10, s.selected === 'fuse' ? '#2e7d4f' : '#3a4a5a');
    text(ctx, s.selected === 'fuse' ? 'SEAT THE FUSE' : 'SELECT THE FUSE FIRST', W / 2, y + 341, 17, '#fff', 'center', 'bold');
  }
}

function drawCabinetOverlay(ctx, s) {
  const { y } = panel(ctx, 540, 400, '🗄  LENS CABINET');
  if (!s.keypadOpen) {
    text(ctx, '⚡', W / 2, y + 140, 54, '#f2d98b', 'center');
    wrap(ctx, 'Held by the same electric lock as the door. Wake the keypad, enter the birthday, and this springs open too.',
      W / 2, y + 210, 420, 30, 19, '#cfe0ee', 'center');
    return;
  }
  if (!s.crankTaken) {
    ctx.strokeStyle = '#f2d98b'; ctx.lineWidth = 16; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(W / 2 - 90, y + 190); ctx.lineTo(W / 2 + 30, y + 190); ctx.lineTo(W / 2 + 30, y + 116); ctx.stroke();
    ctx.fillStyle = '#a8843f'; ctx.beginPath(); ctx.arc(W / 2 - 98, y + 190, 24, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#7a4a2a'; ctx.beginPath(); ctx.arc(W / 2 + 30, y + 106, 19, 0, Math.PI * 2); ctx.fill();
    text(ctx, 'The winch crank, kept safe.', W / 2, y + 256, 20, '#e6eef6', 'center');
    fillRR(ctx, W / 2 - 110, y + 292, 220, 50, 10, '#2e7d4f');
    text(ctx, 'TAKE THE CRANK', W / 2, y + 318, 19, '#fff', 'center', 'bold');
  } else {
    text(ctx, 'Empty now — the crank is yours.', W / 2, y + 180, 20, '#cfe0ee', 'center', 'italic');
  }
}

function drawEndCard(ctx, s) {
  ctx.fillStyle = s.phase === 'won' ? 'rgba(30,18,6,.42)' : 'rgba(4,10,18,.66)';
  ctx.fillRect(0, 58, W, 566);
  const w = 640, h = 330, x = (W - w) / 2, y = 150;
  fillRR(ctx, x, y, w, h, 18, s.phase === 'won' ? '#241a0e' : '#101a26');
  ctx.strokeStyle = s.phase === 'won' ? '#f2d98b' : '#3d7ea6'; ctx.lineWidth = 3.5; rr(ctx, x, y, w, h, 18); ctx.stroke();
  if (s.phase === 'won') {
    text(ctx, '🌅  YOU ARE OUT', W / 2, y + 62, 44, '#f7e3a1', 'center', 'bold');
    const used = Math.floor(s.elapsed);
    text(ctx, `Escaped in ${Math.floor(used / 60)}:${String(used % 60).padStart(2, '0')} · wrong tries ${s.wrongTries} · ${grade(s)}`,
      W / 2, y + 122, 21, '#e6eef6', 'center');
    wrap(ctx, 'Flags to dials, fuse to keypad, birthday to cabinet, crank to winch — the room answered itself, and so did you.',
      W / 2, y + 168, 520, 30, 19, '#c9b18a', 'center');
  } else {
    text(ctx, '🌊  THE TIDE WINS', W / 2, y + 62, 44, '#a8d4f0', 'center', 'bold');
    wrap(ctx, 'Water over the stairs, water at the door. The lamp keeps turning. Somewhere in the room, every clue is still in plain sight.',
      W / 2, y + 128, 520, 30, 19, '#cfe0ee', 'center');
  }
  fillRR(ctx, W / 2 - 130, y + 246, 260, 54, 11, '#2e7d4f');
  text(ctx, '↻  PLAY AGAIN', W / 2, y + 274, 21, '#fff', 'center', 'bold');
}

export function draw(ctx, s, t, hoverId = null) {
  ctx.save();
  if (s.shake > 0) ctx.translate(Math.sin(s.elapsed * 70) * 7 * s.shake, 0);
  drawWall(ctx);
  drawWindow(ctx, s, t);
  drawDoor(ctx, s, t);
  drawKeypadUnit(ctx, s, t);
  drawWinch(ctx, s, t);
  drawFlagsAndChart(ctx, s, t);
  drawFusePanel(ctx, s, t);
  drawDesk(ctx, s, t);
  drawLens(ctx, s, t);
  // hover glow + label
  if (hoverId && !s.overlay && s.phase === 'playing') {
    const hs = HOTSPOTS.find((h) => h.id === hoverId);
    if (hs) {
      ctx.strokeStyle = 'rgba(242,217,139,.9)'; ctx.lineWidth = 3;
      rr(ctx, hs.x - 4, hs.y - 4, hs.w + 8, hs.h + 8, 10); ctx.stroke();
      ctx.font = 'bold 16px Georgia,serif';
      const tw = ctx.measureText(hs.label).width + 24;
      const lx = Math.max(8, Math.min(W - tw - 8, hs.x + hs.w / 2 - tw / 2));
      const ly = Math.max(66, hs.y - 40);
      fillRR(ctx, lx, ly, tw, 30, 8, 'rgba(10,16,24,.92)');
      ctx.strokeStyle = '#c9a24d'; ctx.lineWidth = 1.5; rr(ctx, lx, ly, tw, 30, 8); ctx.stroke();
      text(ctx, hs.label, lx + tw / 2, ly + 16, 16, '#f2d98b', 'center', 'bold');
    }
  }
  // vignette
  const vg = ctx.createRadialGradient(W / 2, 340, 320, W / 2, 340, 820);
  vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,.42)');
  ctx.fillStyle = vg; ctx.fillRect(0, 58, W, 566);
  if (s.flash && s.elapsed - s.flash.at < 0.45) {
    ctx.fillStyle = s.flash.kind === 'good' ? 'rgba(90,255,160,.13)' : 'rgba(255,90,80,.15)';
    ctx.fillRect(0, 58, W, 566);
  }
  drawHud(ctx, s, t);
  drawBottomBar(ctx, s, t);
  if (s.overlay === 'dial') drawDialOverlay(ctx, s);
  else if (s.overlay === 'keypad') drawKeypadOverlay(ctx, s);
  else if (s.overlay === 'chart') drawChartOverlay(ctx);
  else if (s.overlay === 'photo') drawPhotoOverlay(ctx);
  else if (s.overlay === 'note') drawNoteOverlay(ctx);
  else if (s.overlay === 'panel') drawPanelOverlay(ctx, s);
  else if (s.overlay === 'cabinet') drawCabinetOverlay(ctx, s);
  if (s.phase !== 'playing') drawEndCard(ctx, s);
  ctx.restore();
}
