// Twin Atlas renderer: the paper-atlas frame, both twin panels, found
// markers, the magnifier lens, HUD pressure (timer bar, low-time vignette),
// and every screen around the hunt — menu, atlas map, clear and finale.

import { SCENES, PANEL_W, PANEL_H, TOTAL_DIFFS, paintBackdrop } from './scenes.js';
import { drawDifferences } from './diffs.js';
import { rr, circle, line, star4 } from './primitives.js';
import { MODES, remaining, gradeFor } from './state.js';
import { drawParticles } from './particles.js';

export const W = 1280;
export const H = 720;
export const PANEL_A = { x: 28, y: 104 };
export const PANEL_B = { x: 668, y: 104 };

const INK = '#2e2018';
const PAPER = '#f7ecd7';
const PAPER_D = '#ecdcc0';
const RED = '#c94f3d';
const GOLD = '#e8b84b';
const TEAL = '#2e7d86';

export const buttons = [];

const panelCache = new Map();
export function panelImage(sceneIndex, side) {
  const key = `${sceneIndex}:${side}`;
  if (!panelCache.has(key)) {
    const c = document.createElement('canvas');
    c.width = PANEL_W;
    c.height = PANEL_H;
    const g = c.getContext('2d');
    paintBackdrop(g, SCENES[sceneIndex]);
    drawDifferences(g, SCENES[sceneIndex], side, 0);
    panelCache.set(key, c);
  }
  return panelCache.get(key);
}

function text(ctx, str, x, y, size, color = INK, align = 'left', weight = 700, font = 'Georgia, serif') {
  ctx.font = `${weight} ${size}px ${font}`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillStyle = color;
  ctx.fillText(str, x, y);
}

function button(ctx, id, x, y, w, h, label, opts = {}) {
  const hover = opts.hoverId === id;
  const fill = opts.active ? RED : hover ? '#fff6e3' : PAPER;
  rr(ctx, x, y, w, h, h / 2);
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.strokeStyle = opts.active ? '#8a3b2e' : 'rgba(90,64,48,0.55)';
  ctx.lineWidth = 2;
  ctx.stroke();
  text(ctx, label, x + w / 2, y + h / 2 + 1, opts.size || 16, opts.active ? '#fff6e3' : INK, 'center', 800, 'system-ui, sans-serif');
  buttons.push({ id, x, y, w, h });
}

function paperBackground(ctx) {
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, '#f3e3c6');
  g.addColorStop(1, '#e6d0aa');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);
  ctx.strokeStyle = 'rgba(122,92,58,0.16)';
  ctx.lineWidth = 1;
  for (let x = 0; x < W; x += 64) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke(); }
  for (let y = 0; y < H; y += 64) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }
  ctx.strokeStyle = 'rgba(90,64,48,0.5)';
  ctx.lineWidth = 3;
  ctx.strokeRect(10, 10, W - 20, H - 20);
  ctx.strokeStyle = 'rgba(90,64,48,0.28)';
  ctx.lineWidth = 1.4;
  ctx.strokeRect(18, 18, W - 36, H - 36);
}

function marker(ctx, x, y, r, pop, label, bounds = null, origin = null) {
  const scale = pop < 1 ? 1 + Math.sin(pop * Math.PI) * 0.55 : 1;
  const rx = ((bounds ? bounds[0] : r) + 7) * scale;
  const ry = ((bounds ? bounds[1] : r) + 7) * scale;
  ctx.save();
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(46,32,24,0.85)';
  ctx.lineWidth = 6.5;
  ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.strokeStyle = '#ffd94d';
  ctx.lineWidth = 3.6;
  ctx.stroke();
  // numbered badge at the ring's shoulder
  let bx = x + rx * 0.72;
  let by = y - ry * 0.72;
  if (origin) {
    bx = Math.max(origin.x + 16, Math.min(origin.x + PANEL_W - 16, bx));
    by = Math.max(origin.y + 16, Math.min(origin.y + PANEL_H - 16, by));
  }
  circle(ctx, bx, by, 12, RED);
  ctx.beginPath();
  ctx.arc(bx, by, 12, 0, Math.PI * 2);
  ctx.strokeStyle = '#fff6e3';
  ctx.lineWidth = 2.4;
  ctx.stroke();
  text(ctx, String(label), bx, by + 1, 13, '#fff6e3', 'center', 800, 'system-ui, sans-serif');
  ctx.restore();
}

function drawPanel(ctx, state, side, origin) {
  const scene = SCENES[state.sceneIndex];
  // postcard frame
  rr(ctx, origin.x - 7, origin.y - 7, PANEL_W + 14, PANEL_H + 14, 14);
  ctx.fillStyle = '#fffaf0';
  ctx.fill();
  ctx.strokeStyle = 'rgba(90,64,48,0.65)';
  ctx.lineWidth = 2.4;
  ctx.stroke();
  ctx.save();
  rr(ctx, origin.x, origin.y, PANEL_W, PANEL_H, 9);
  ctx.clip();
  ctx.drawImage(panelImage(state.sceneIndex, side), origin.x, origin.y);
  // hint pulse: a shrinking ring on both twins
  if (state.hintPulse) {
    const d = scene.diffs[state.hintPulse.index];
    const k = (state.hintPulse.t % 0.9) / 0.9;
    ctx.beginPath();
    ctx.arc(origin.x + d[0], origin.y + d[1], 66 - k * 38, 0, Math.PI * 2);
    ctx.strokeStyle = `rgba(255,217,77,${0.95 - k * 0.55})`;
    ctx.lineWidth = 4.5;
    ctx.stroke();
    star4(ctx, origin.x + d[0], origin.y + d[1] - 44, 10 + Math.sin(state.t * 9) * 2.4, '#ffd94d');
  }
  // found markers, numbered in find order
  let order = 0;
  for (const idx of state.found) {
    order += 1;
    const d = scene.diffs[idx];
    const age = state.t - (state.foundAt.get(idx) ?? 0);
    marker(ctx, origin.x + d[0], origin.y + d[1], d[2], Math.min(1, age / 0.42), order, d[7] || null, origin);
  }
  // keyboard crosshair
  if (state.crosshair.active && state.crosshair.panel === side) {
    const cx = origin.x + state.crosshair.x;
    const cy = origin.y + state.crosshair.y;
    ctx.strokeStyle = '#fff6e3';
    ctx.lineWidth = 5;
    ctx.beginPath(); ctx.arc(cx, cy, 21, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = RED;
    ctx.lineWidth = 2.6;
    ctx.beginPath(); ctx.arc(cx, cy, 21, 0, Math.PI * 2); ctx.stroke();
    line(ctx, cx - 30, cy, cx - 12, cy, RED, 3);
    line(ctx, cx + 12, cy, cx + 30, cy, RED, 3);
    line(ctx, cx, cy - 30, cx, cy - 12, RED, 3);
    line(ctx, cx, cy + 12, cx, cy + 30, RED, 3);
  }
  ctx.restore();
  rr(ctx, origin.x + 10, origin.y + 10, 74, 24, 12);
  ctx.fillStyle = 'rgba(38,26,20,0.62)';
  ctx.fill();
  text(ctx, side === 0 ? 'TWIN A' : 'TWIN B', origin.x + 47, origin.y + 23, 13,
    '#fff6e3', 'center', 800, 'system-ui, sans-serif');
}

function drawLens(ctx, state) {
  if (!state.lens || state.pointer.panel < 0 || state.screen !== 'play') return;
  const side = state.pointer.panel;
  const origin = side === 0 ? PANEL_A : PANEL_B;
  const px = state.pointer.px;
  const py = state.pointer.py;
  const cx = origin.x + px;
  const cy = origin.y + py;
  const R = 104;
  const Z = 2.0;
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, R, 0, Math.PI * 2);
  ctx.clip();
  ctx.fillStyle = '#fffaf0';
  ctx.fillRect(cx - R, cy - R, R * 2, R * 2);
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(Z, Z);
  ctx.drawImage(panelImage(state.sceneIndex, side), -px, -py);
  ctx.restore();
  const scene = SCENES[state.sceneIndex];
  if (state.hintPulse) {
    const d = scene.diffs[state.hintPulse.index];
    const k = (state.hintPulse.t % 0.9) / 0.9;
    ctx.beginPath();
    ctx.arc(cx + (d[0] - px) * Z, cy + (d[1] - py) * Z, (66 - k * 38) * Z, 0, Math.PI * 2);
    ctx.strokeStyle = `rgba(255,217,77,${0.95 - k * 0.55})`;
    ctx.lineWidth = 4.5;
    ctx.stroke();
  }
  let order = 0;
  for (const idx of state.found) {
    order += 1;
    const d = scene.diffs[idx];
    marker(ctx, cx + (d[0] - px) * Z, cy + (d[1] - py) * Z, d[2] * Z, 1, order, d[7] ? [d[7][0] * Z, d[7][1] * Z] : null);
  }
  ctx.restore();
  ctx.beginPath();
  ctx.arc(cx, cy, R, 0, Math.PI * 2);
  ctx.strokeStyle = '#5a4030';
  ctx.lineWidth = 7;
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(cx, cy, R - 5, 0, Math.PI * 2);
  ctx.strokeStyle = GOLD;
  ctx.lineWidth = 2.6;
  ctx.stroke();
  line(ctx, cx + R * 0.7, cy + R * 0.7, cx + R * 0.7 + 44, cy + R * 0.7 + 44, '#5a4030', 13);
  circle(ctx, cx, cy, 3.4, RED);
  rr(ctx, cx - 42, cy - R - 30, 84, 24, 12);
  ctx.fillStyle = '#fff6e3';
  ctx.fill();
  ctx.strokeStyle = '#5a4030';
  ctx.lineWidth = 2;
  ctx.stroke();
  text(ctx, '2× LENS', cx, cy - R - 17, 13, INK, 'center', 800, 'system-ui, sans-serif');
}

function fmtTime(sec) {
  const s = Math.max(0, Math.ceil(sec));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

function drawHud(ctx, state, hoverId) {
  const scene = SCENES[state.sceneIndex];
  const left = remaining(state);
  text(ctx, 'TWIN ATLAS', 34, 34, 31, INK, 'left', 900);
  text(ctx, `${TOTAL_DIFFS} differences · 8 twin worlds`, 36, 60, 15, '#7a5c3a', 'left', 700, 'system-ui, sans-serif');
  // scene title centre
  text(ctx, `World ${state.sceneIndex + 1} of 8 — ${scene.name}`, W / 2, 28, 25, INK, 'center', 900);
  text(ctx, scene.sub, W / 2, 50, 15, '#7a5c3a', 'center', 600, 'system-ui, sans-serif');
  // remaining counter: the big readable number
  rr(ctx, W / 2 - 118, 60, 236, 22, 11);
  ctx.fillStyle = left > 0 ? RED : TEAL;
  ctx.fill();
  text(ctx, left > 0 ? `${left} DIFFERENCE${left === 1 ? '' : 'S'} LEFT` : 'WORLD COMPLETE',
    W / 2, 72, 15, '#fff6e3', 'center', 900, 'system-ui, sans-serif');
  // score + streak right
  text(ctx, `SCORE ${state.score.toLocaleString('en-US')}`, W - 34, 30, 21, INK, 'right', 900, 'system-ui, sans-serif');
  const streakLabel = state.streak >= 2 ? `STREAK ×${state.streak}  ·  next find +${Math.round((100 + state.streak * 25) * MODES[state.mode].scoreScale)}` : `${MODES[state.mode].label} mode`;
  text(ctx, streakLabel, W - 34, 56, 15, state.streak >= 2 ? RED : '#7a5c3a', 'right', 800, 'system-ui, sans-serif');
  // timer bar across the top of the panels
  if (state.mode !== 'zen' && state.timeTotal > 0) {
    const frac = Math.max(0, state.timeLeft / state.timeTotal);
    rr(ctx, 28, 87, W - 56, 6, 3);
    ctx.fillStyle = 'rgba(90,64,48,0.28)';
    ctx.fill();
    rr(ctx, 28, 87, (W - 56) * frac, 6, 3);
    ctx.fillStyle = state.timeLeft <= 20 ? RED : state.timeLeft <= 45 ? '#e2703a' : TEAL;
    ctx.fill();
  }
  // centre spine: pips for every difference in this world
  const total = scene.diffs.length;
  const gap = Math.min(34, 360 / total);
  const startY = 318 - (total - 1) * gap / 2;
  for (let i = 0; i < total; i++) {
    const y = startY + i * gap;
    const done = state.found.has(i);
    circle(ctx, W / 2, y, 11, done ? GOLD : PAPER);
    ctx.beginPath();
    ctx.arc(W / 2, y, 11, 0, Math.PI * 2);
    ctx.strokeStyle = done ? '#a87c1e' : 'rgba(90,64,48,0.55)';
    ctx.lineWidth = 2;
    ctx.stroke();
    if (done) {
      ctx.beginPath();
      ctx.moveTo(W / 2 - 5, y);
      ctx.lineTo(W / 2 - 1.4, y + 4.4);
      ctx.lineTo(W / 2 + 5.6, y - 4.6);
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.8;
      ctx.lineCap = 'round';
      ctx.stroke();
    } else {
      text(ctx, '?', W / 2, y + 1, 13, '#7a5c3a', 'center', 800, 'system-ui, sans-serif');
    }
  }
  text(ctx, `${state.found.size}/${total}`, W / 2, startY + (total - 1) * gap + 30, 16, INK, 'center', 900, 'system-ui, sans-serif');
  // clock badge in the footer gap between the button groups
  rr(ctx, W / 2 - 62, 658, 124, 40, 20);
  ctx.fillStyle = state.mode !== 'zen' && state.timeLeft <= 20 ? RED : PAPER;
  ctx.fill();
  ctx.strokeStyle = 'rgba(90,64,48,0.6)';
  ctx.lineWidth = 2;
  ctx.stroke();
  if (state.mode === 'zen') {
    text(ctx, `ZEN ${fmtTime(state.elapsed)}`, W / 2, 679, 17, TEAL, 'center', 900, 'system-ui, sans-serif');
  } else {
    const urgent = state.timeLeft <= 20;
    const pulse = urgent ? 1 + Math.sin(state.t * 8) * 0.07 : 1;
    ctx.save();
    ctx.translate(W / 2, 679);
    ctx.scale(pulse, pulse);
    text(ctx, fmtTime(state.timeLeft), 0, 0, 22, urgent ? '#fff6e3' : INK, 'center', 900, 'system-ui, sans-serif');
    ctx.restore();
  }
  // footer controls
  button(ctx, 'hint', 34, 658, 168, 40, `HINT (${state.hintsLeft})  H`, { hoverId, active: state.hintPulse !== null });
  button(ctx, 'lens', 214, 658, 168, 40, state.lens ? 'LENS ON  L' : 'LENS  L', { hoverId, active: state.lens });
  button(ctx, 'atlas', 394, 658, 168, 40, 'ATLAS MAP  M', { hoverId });
  button(ctx, 'pause', 718, 658, 168, 40, state.paused ? 'RESUME  P' : 'PAUSE  P', { hoverId, active: state.paused });
  button(ctx, 'restart', 898, 658, 168, 40, 'RESTART  R', { hoverId });
  button(ctx, 'mute', 1078, 658, 168, 40, state.muted ? 'SOUND OFF' : 'SOUND ON', { hoverId });
  const help = state.messageT > 0 ? state.message
    : state.mode === 'zen'
      ? 'Click either twin where they differ · no clock in Zen · arrows + Tab + Enter'
      : 'Click either twin where they differ · wrong click −5s · arrows + Tab + Enter';
  text(ctx, help, W / 2, 644, 15, '#6e5238', 'center', 700, 'system-ui, sans-serif');
}

function starRow(ctx, x, y, earned, size = 15) {
  for (let i = 0; i < 3; i++) {
    star4(ctx, x + i * (size * 2 + 5), y, size, i < earned ? GOLD : 'rgba(122,92,58,0.3)');
  }
}

function drawMenu(ctx, state, hoverId) {
  text(ctx, 'TWIN ATLAS', W / 2, 96, 74, INK, 'center', 900);
  text(ctx, `${TOTAL_DIFFS} differences hidden across 8 twin worlds`, W / 2, 146, 24, RED, 'center', 800);
  text(ctx, 'Two near-identical pictures. One honest difference at a time. Find them all before the clock runs dry.',
    W / 2, 180, 17, '#6e5238', 'center', 600, 'system-ui, sans-serif');
  // preview strip: four worlds at postcard size
  const picks = [1, 4, 6, 7];
  picks.forEach((si, i) => {
    const x = 92 + i * 284;
    const y = 212;
    rr(ctx, x - 5, y - 5, 258, 196, 10);
    ctx.fillStyle = '#fffaf0';
    ctx.fill();
    ctx.strokeStyle = 'rgba(90,64,48,0.6)';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.save();
    rr(ctx, x, y, 248, 168, 7);
    ctx.clip();
    ctx.drawImage(panelImage(si, 0), x, y, 248, 168);
    ctx.restore();
    text(ctx, SCENES[si].name, x + 124, y + 182, 15, INK, 'center', 800);
  });
  // mode picker
  const modes = Object.entries(MODES);
  modes.forEach(([id, m], i) => {
    button(ctx, `mode:${id}`, W / 2 - 330 + i * 224, 452, 212, 48,
      id === 'campaign' ? 'CAMPAIGN' : id === 'rush' ? 'RUSH ×2 SCORE' : 'ZEN · NO CLOCK',
      { hoverId, active: state.mode === id, size: 16 });
  });
  button(ctx, 'play', W / 2 - 330, 522, 316, 60, 'START THE HUNT', { hoverId, active: true, size: 21 });
  button(ctx, 'atlas', W / 2 + 14, 522, 316, 60, 'OPEN ATLAS MAP', { hoverId, size: 21 });
  text(ctx, 'Click either twin where they differ · H hint · L magnifier lens · arrows + Enter for keyboard play',
    W / 2, 622, 16, '#6e5238', 'center', 600, 'system-ui, sans-serif');
  text(ctx, 'Wrong clicks cost 5 seconds. Streaks raise every find. Three stars want a flawless world.',
    W / 2, 650, 16, '#6e5238', 'center', 600, 'system-ui, sans-serif');
}

function drawAtlas(ctx, state, hoverId) {
  text(ctx, 'THE ATLAS OF TWINS', W / 2, 64, 42, INK, 'center', 900);
  text(ctx, `${state.totalFound} of ${TOTAL_DIFFS} differences found · score ${state.score.toLocaleString('en-US')} · ${MODES[state.mode].label} mode`,
    W / 2, 102, 18, '#6e5238', 'center', 700, 'system-ui, sans-serif');
  SCENES.forEach((scene, i) => {
    const col = i % 4;
    const row = Math.floor(i / 4);
    const x = 52 + col * 304;
    const y = 132 + row * 252;
    const locked = i >= state.unlocked;
    rr(ctx, x, y, 280, 232, 14);
    ctx.fillStyle = locked ? PAPER_D : '#fffaf0';
    ctx.fill();
    ctx.strokeStyle = i === state.sceneIndex ? RED : 'rgba(90,64,48,0.55)';
    ctx.lineWidth = i === state.sceneIndex ? 3.4 : 2;
    ctx.stroke();
    ctx.save();
    rr(ctx, x + 12, y + 12, 256, 140, 8);
    ctx.clip();
    ctx.drawImage(panelImage(i, 0), x + 12, y + 12, 256, 140);
    if (locked) {
      ctx.fillStyle = 'rgba(46,32,24,0.55)';
      ctx.fillRect(x + 12, y + 12, 256, 140);
    }
    ctx.restore();
    if (locked) {
      circle(ctx, x + 140, y + 74, 21, PAPER);
      rr(ctx, x + 128, y + 72, 24, 20, 4);
      ctx.fillStyle = INK;
      ctx.fill();
      ctx.beginPath();
      ctx.arc(x + 140, y + 72, 9, Math.PI, 0);
      ctx.strokeStyle = INK;
      ctx.lineWidth = 4.4;
      ctx.stroke();
      text(ctx, 'LOCKED', x + 140, y + 112, 14, '#fff6e3', 'center', 900, 'system-ui, sans-serif');
    }
    text(ctx, `${i + 1}. ${scene.name}`, x + 16, y + 168, 16, INK, 'left', 900);
    text(ctx, `${scene.diffs.length} diffs`, x + 264, y + 168, 14, RED, 'right', 800, 'system-ui, sans-serif');
    starRow(ctx, x + 28, y + 202, state.stars[i], 11);
    text(ctx, state.bestScore[i] ? `best ${state.bestScore[i].toLocaleString('en-US')}` : 'not cleared yet',
      x + 264, y + 202, 13, '#7a5c3a', 'right', 600, 'system-ui, sans-serif');
    if (!locked) buttons.push({ id: `scene:${i}`, x, y, w: 280, h: 232 });
  });
  button(ctx, 'menu', W / 2 - 150, 650, 300, 46, 'BACK TO MENU', { hoverId, size: 17 });
}

function overlayCard(ctx, w, h) {
  buttons.length = 0; // dimmed footer buttons must not stay clickable
  ctx.fillStyle = 'rgba(38,26,20,0.52)';
  ctx.fillRect(0, 0, W, H);
  const x = W / 2 - w / 2;
  const y = H / 2 - h / 2;
  rr(ctx, x, y, w, h, 20);
  ctx.fillStyle = PAPER;
  ctx.fill();
  ctx.strokeStyle = 'rgba(90,64,48,0.7)';
  ctx.lineWidth = 3;
  ctx.stroke();
  return { x, y };
}

function drawClear(ctx, state, hoverId) {
  const scene = SCENES[state.sceneIndex];
  const { y } = overlayCard(ctx, 620, 430);
  text(ctx, 'WORLD COMPLETE', W / 2, y + 58, 42, INK, 'center', 900);
  text(ctx, `${scene.name} — all ${scene.diffs.length} differences found`, W / 2, y + 98, 19, RED, 'center', 800);
  starRow(ctx, W / 2 - 53, y + 148, state.lastClear?.stars ?? state.stars[state.sceneIndex], 24);
  const rows = [
    ['Scene score', state.sceneScore.toLocaleString('en-US')],
    ['Time bonus', `+${(state.lastClear?.timeBonus ?? 0).toLocaleString('en-US')}`],
    ['Misses', String(state.misses)],
    ['Hints used', String(state.hintsUsed)],
    ['Best streak', `×${state.bestStreak}`],
    ['Atlas total', `${state.totalFound} / ${TOTAL_DIFFS} found`],
  ];
  rows.forEach(([k, v], i) => {
    text(ctx, k, W / 2 - 170, y + 192 + i * 27, 17, '#6e5238', 'left', 600, 'system-ui, sans-serif');
    text(ctx, v, W / 2 + 170, y + 192 + i * 27, 17, INK, 'right', 800, 'system-ui, sans-serif');
  });
  const last = state.sceneIndex === SCENES.length - 1;
  button(ctx, last ? 'finale' : 'next', W / 2 - 260, y + 366, 250, 50, last ? 'SEE THE FINALE' : 'NEXT WORLD', { hoverId, active: true, size: 18 });
  button(ctx, 'atlas', W / 2 + 10, y + 366, 250, 50, 'ATLAS MAP', { hoverId, size: 18 });
}

function drawFinale(ctx, state, hoverId) {
  const { y } = overlayCard(ctx, 680, 470);
  text(ctx, 'THE ATLAS IS WHOLE', W / 2, y + 62, 44, INK, 'center', 900);
  text(ctx, `All ${TOTAL_DIFFS} differences across 8 twin worlds, found and marked.`, W / 2, y + 104, 19, RED, 'center', 800);
  const stars = state.stars.reduce((a, b) => a + b, 0);
  starRow(ctx, W / 2 - 53, y + 150, Math.min(3, Math.round(stars / 8)), 24);
  text(ctx, `${stars} of 24 stars`, W / 2, y + 192, 18, '#6e5238', 'center', 700, 'system-ui, sans-serif');
  text(ctx, gradeFor(state), W / 2, y + 238, 34, TEAL, 'center', 900);
  text(ctx, `Final score ${state.score.toLocaleString('en-US')} · best streak ×${state.bestStreak}`, W / 2, y + 282, 18, INK, 'center', 700, 'system-ui, sans-serif');
  text(ctx, 'Replay any world for three stars, or try Rush for double score on a short clock.',
    W / 2, y + 316, 16, '#6e5238', 'center', 600, 'system-ui, sans-serif');
  button(ctx, 'atlas', W / 2 - 260, y + 386, 250, 52, 'ATLAS MAP', { hoverId, active: true, size: 18 });
  button(ctx, 'menu', W / 2 + 10, y + 386, 250, 52, 'MENU', { hoverId, size: 18 });
}

function drawTimeUp(ctx, state, hoverId) {
  const left = remaining(state);
  const { y } = overlayCard(ctx, 600, 380);
  text(ctx, 'OUT OF TIME', W / 2, y + 64, 44, RED, 'center', 900);
  text(ctx, `${left} difference${left === 1 ? '' : 's'} still hide in ${SCENES[state.sceneIndex].name}.`,
    W / 2, y + 108, 19, INK, 'center', 700, 'system-ui, sans-serif');
  text(ctx, 'The twins keep their secrets — this time. Hints cost 10 seconds,',
    W / 2, y + 152, 16, '#6e5238', 'center', 600, 'system-ui, sans-serif');
  text(ctx, 'wrong clicks cost 5, and the lens (L) makes small things honest.',
    W / 2, y + 178, 16, '#6e5238', 'center', 600, 'system-ui, sans-serif');
  button(ctx, 'restart', W / 2 - 260, y + 286, 250, 52, 'TRY AGAIN', { hoverId, active: true, size: 19 });
  button(ctx, 'atlas', W / 2 + 10, y + 286, 250, 52, 'ATLAS MAP', { hoverId, size: 19 });
}

export function render(ctx, state, hoverId) {
  buttons.length = 0;
  ctx.save();
  if (state.shake > 0) {
    const m = state.shake * 14;
    ctx.translate((Math.random() - 0.5) * m, (Math.random() - 0.5) * m);
  }
  paperBackground(ctx);
  if (state.screen === 'menu') {
    drawMenu(ctx, state, hoverId);
  } else if (state.screen === 'atlas') {
    drawAtlas(ctx, state, hoverId);
  } else {
    drawPanel(ctx, state, 0, PANEL_A);
    drawPanel(ctx, state, 1, PANEL_B);
    if (state.screen === 'play' && state.mode !== 'zen' && state.timeLeft <= 25 && state.timeLeft > 0) {
      const a = 0.55 + Math.sin(state.t * 7) * 0.3;
      ctx.strokeStyle = `rgba(201,79,61,${a})`;
      ctx.lineWidth = 6;
      for (const o of [PANEL_A, PANEL_B]) {
        rr(ctx, o.x + 3, o.y + 3, PANEL_W - 6, PANEL_H - 6, 9);
        ctx.stroke();
      }
    }
    drawHud(ctx, state, hoverId);
    drawLens(ctx, state);
    drawParticles(ctx, ['spark', 'ring', 'text']);
    if (state.paused && state.screen === 'play') {
      const { y } = overlayCard(ctx, 460, 250);
      text(ctx, 'PAUSED', W / 2, y + 66, 40, INK, 'center', 900);
      text(ctx, 'The twins wait. So does the clock.', W / 2, y + 108, 17, '#6e5238', 'center', 600, 'system-ui, sans-serif');
      button(ctx, 'pause', W / 2 - 130, y + 160, 260, 52, 'RESUME', { hoverId, active: true, size: 19 });
    }
    if (state.screen === 'clear') drawClear(ctx, state, hoverId);
    if (state.screen === 'finale') drawFinale(ctx, state, hoverId);
    if (state.screen === 'timeup') drawTimeUp(ctx, state, hoverId);
  }
  // low-time pressure vignette + miss flash, felt in the frame
  if (state.screen === 'play' && state.mode !== 'zen' && state.timeLeft <= 20 && state.timeLeft > 0) {
    const a = 0.16 + Math.sin(state.t * 7) * 0.07;
    const v = ctx.createRadialGradient(W / 2, H / 2, H * 0.36, W / 2, H / 2, H * 0.82);
    v.addColorStop(0, 'rgba(201,79,61,0)');
    v.addColorStop(1, `rgba(201,79,61,${a})`);
    ctx.fillStyle = v;
    ctx.fillRect(0, 0, W, H);
  }
  if (state.flash > 0) {
    ctx.fillStyle = `rgba(201,79,61,${state.flash * 0.5})`;
    ctx.fillRect(0, 0, W, H);
  }
  drawParticles(ctx, ['confetti']);
  ctx.restore();
}
