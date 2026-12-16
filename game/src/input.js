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

// Nearest difference within its hit zone: a circle of radius d[2], or an
// ellipse when the diff declares bounds [rx, ry] for wide/tall props like
// an awning or a comet. Returns { index, already } so clicking a marked
// difference is a gentle no-op, never a miss.
export function findAt(scene, found, px, py) {
  let best = -1;
  let bestNorm = Infinity;
  scene.diffs.forEach((d, i) => {
    const [rx, ry] = d[7] || [d[2], d[2]];
    const norm = ((px - d[0]) / (rx + 8)) ** 2 + ((py - d[1]) / (ry + 8)) ** 2;
    if (norm <= 1 && norm < bestNorm) {
      best = i;
      bestNorm = norm;
    }
  });
  if (best === -1) return { index: -1, already: false };
  return { index: best, already: found.has(best) };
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

  canvas.addEventListener('pointerleave', () => {
    state.pointer = { x: -1, y: -1, panel: -1, px: 0, py: 0 };
    actions.hover(null);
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
