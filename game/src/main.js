// SIGNAL ROOM — boot, the frame loop, and deterministic shot states.
// ?shot=room|dial|keypad|win renders one frozen, honest game state
// (the chain walked through state.js) for screenshots.

import { newGame, tick, shotState } from './state.js';
import { draw, W, H } from './render.js';
import { clickRoom, pressKeyboard, hotspotAt } from './input.js';
import { ensureAudio, sfx } from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const params = new URLSearchParams(location.search);
const shot = params.get('shot');

let state = shot ? shotState(shot) : newGame();
let hoverId = null;
let last = performance.now();
let lostPlayed = false;

function toGameCoords(ev) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((ev.clientX - rect.left) / rect.width) * W,
    y: ((ev.clientY - rect.top) / rect.height) * H,
  };
}

canvas.addEventListener('pointermove', (ev) => {
  const { x, y } = toGameCoords(ev);
  const hs = state.overlay ? null : hotspotAt(x, y);
  hoverId = hs ? hs.id : null;
  canvas.style.cursor = hoverId || y > 624 ? 'pointer' : 'default';
});

canvas.addEventListener('pointerdown', (ev) => {
  ensureAudio();
  const { x, y } = toGameCoords(ev);
  const action = clickRoom(state, x, y);
  if (action === 'restart') restart();
});

window.addEventListener('keydown', (ev) => {
  if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(ev.key)) ev.preventDefault();
  const action = pressKeyboard(state, ev.key);
  if (action === 'restart') restart();
});

function restart() {
  state = newGame();
  lostPlayed = false;
  sfx.click();
}

function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  if (!shot) {
    tick(state, dt);
    if (state.phase === 'lost' && !lostPlayed) { lostPlayed = true; sfx.lose(); }
  }
  const t = shot ? 2.4 : now / 1000;
  draw(ctx, state, t, hoverId);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
