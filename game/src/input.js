// Twin Atlas input: mouse clicks on either twin, a keyboard crosshair for
// players who hunt with arrows and Enter, and single-key shortcuts for the
// hint, lens, pause, restart and atlas. Hit testing shares one function so
// mouse and keyboard can never disagree about what a find is.

import { PANEL_W, PANEL_H } from './scenes.js';
import { PANEL_A, PANEL_B, buttons } from './render.js';

export function panelAt(x, y) {
  for (const [side, o] of [[0, PANEL_A], [1, PANEL_B]]) {
    if (x >= o.x && x <= o.x + PANEL_W && y >= o.y && y <= o.y + PANEL_H) {
      return { panel: side, px: x - o.x, py: y - o.y };
    }
  }
  return { panel: -1, px: 0, py: 0 };
}

export function buttonAt(x, y) {
  for (let i = buttons.length - 1; i >= 0; i--) {
    const b = buttons[i];
    if (x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h) return b.id;
  }
  return null;
}

// Nearest unfound difference within its radius (plus a fair margin that
// shrinks as worlds get harder, because radii already shrink there).
export function findAt(scene, found, px, py) {
  let best = -1;
  let bestDist = Infinity;
  scene.diffs.forEach((d, i) => {
    if (found.has(i)) return;
    const dist = Math.hypot(px - d[0], py - d[1]);
    if (dist <= d[2] + 10 && dist < bestDist) {
      best = i;
      bestDist = dist;
    }
  });
  return best;
}

export function attachInput(canvas, state, actions) {
  function toGame(ev) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: (ev.clientX - rect.left) / rect.width * canvas.width,
      y: (ev.clientY - rect.top) / rect.height * canvas.height,
    };
  }

  canvas.addEventListener('pointermove', (ev) => {
    const { x, y } = toGame(ev);
    const hit = panelAt(x, y);
    state.pointer = { x, y, ...hit };
    actions.hover(buttonAt(x, y));
  });

  canvas.addEventListener('pointerdown', (ev) => {
    const { x, y } = toGame(ev);
    actions.press(x, y);
  });

  window.addEventListener('keydown', (ev) => {
    const key = ev.key.toLowerCase();
    if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(key)) ev.preventDefault();
    actions.key(key, ev);
  });
}

export function moveCrosshair(state, key) {
  const c = state.crosshair;
  const step = 18;
  c.active = true;
  if (key === 'arrowleft') c.x -= step;
  if (key === 'arrowright') c.x += step;
  if (key === 'arrowup') c.y -= step;
  if (key === 'arrowdown') c.y += step;
  if (key === 'tab') c.panel = c.panel === 0 ? 1 : 0;
  c.x = Math.max(8, Math.min(PANEL_W - 8, c.x));
  c.y = Math.max(8, Math.min(PANEL_H - 8, c.y));
}
