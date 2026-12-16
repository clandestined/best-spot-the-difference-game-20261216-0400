// Twin Atlas entry point: wires state, input, sound and rendering into one
// hunt. 72 differences across 8 twin worlds; every find pops a numbered
// marker on both twins, climbs the streak, and chimes one note higher.

import { SCENES } from './scenes.js';
import {
  createState, startScene, applyFind, applyMiss, applyHint, finishScene, remaining, setMode,
} from './state.js';
import { render, PANEL_A, PANEL_B } from './render.js';
import { attachInput, panelAt, buttonAt, findAt, moveCrosshair } from './input.js';
import { burst, confettiRain, missRing, floatText, updateParticles, clearParticles } from './particles.js';
import {
  ensureAudio, setMuted, findChime, missThud, hintShimmer, tickSound,
  clearFanfare, finaleFanfare, clickSound,
} from './audio.js';
import { applyShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const state = createState();
let hoverId = null;
let lastTickSecond = -1;

const params = new URLSearchParams(location.search);
const frozen = applyShot(state, params.get('shot'));
function beginScene(i) { lastTickSecond = -1; startScene(state, i); }

function panelOrigin(side) { return side === 0 ? PANEL_A : PANEL_B; }

function guess(panel, px, py) {
  if (state.screen !== 'play' || state.paused) return;
  ensureAudio();
  const scene = SCENES[state.sceneIndex];
  const hit = findAt(scene, state.found, px, py);
  const idx = hit.index;
  const origin = panelOrigin(panel);
  if (hit.already) {
    state.message = 'Already found — keep hunting.';
    state.messageT = 1.6;
    return;
  }
  if (idx >= 0) {
    if (state.hintPulse && state.hintPulse.index === idx) state.hintPulse = null;
    const gained = applyFind(state, idx);
    findChime(state.streak - 1);
    const d = scene.diffs[idx];
    for (const side of [0, 1]) {
      const o = panelOrigin(side);
      burst(o.x + d[0], o.y + d[1], ['#ffd94d', '#e4572e', '#fff6e3', scene.accent], 24, 200);
    }
    floatText(Math.max(origin.x + 115, Math.min(origin.x + 584 - 115, origin.x + d[0])), Math.max(PANEL_A.y + 54, origin.y + d[1] - d[2] - 16), `+${gained} · ${d[6]}`);
    state.message = remaining(state) > 0
      ? `Found: ${d[6]}. ${remaining(state)} still hiding.`
      : `Found: ${d[6]}. That was the last one.`;
    state.messageT = 2.4;
    if (state.found.size === scene.diffs.length) {
      state.lastClear = finishScene(state);
      state.screen = 'clear';
      clearFanfare();
      confettiRain(canvas.width, ['#ffd94d', '#e4572e', '#2e7d86', '#e88ca0', '#7fb069']);
    }
  } else {
    applyMiss(state);
    missThud();
    missRing(origin.x + px, origin.y + py);
    floatText(origin.x + px, origin.y + py - 26, state.mode === 'zen' ? 'not there' : '−5s', '#ffb3a0');
    state.message = 'Not there. The twins agree on that spot.';
    state.messageT = 1.8;
    if (state.mode !== 'zen' && state.timeLeft <= 0) state.screen = 'timeup';
  }
}

function useHint() {
  if (state.screen !== 'play' || state.paused) return;
  if (state.hintPulse) {
    state.message = 'Watch the shrinking hint ring.';
    state.messageT = 1.6;
    return;
  }
  ensureAudio();
  const pick = applyHint(state);
  if (pick >= 0) {
    if (state.mode !== 'zen' && state.timeLeft <= 0) {
      state.screen = 'timeup';
      missThud();
      return;
    }
    hintShimmer();
    state.message = 'A ring is shrinking around one hiding difference. −10s.';
    state.messageT = 2.2;
  } else {
    state.message = state.hintsLeft <= 0 ? 'No hints left in this world.' : 'Nothing left to hint.';
    state.messageT = 1.8;
  }
}

function act(id) {
  if (!id) return;
  ensureAudio();
  clickSound();
  if (id.startsWith('mode:')) {
    setMode(state, id.slice(5));
  } else if (id.startsWith('scene:')) {
    clearParticles();
    beginScene(Number(id.slice(6)));
  } else if (id === 'play') {
    clearParticles();
    const next = state.stars.findIndex((s) => s === 0);
    beginScene(next === -1 ? 0 : Math.min(next, state.unlocked - 1));
  } else if (id === 'atlas') {
    clearParticles();
    state.screen = 'atlas';
  } else if (id === 'menu') {
    clearParticles();
    state.screen = 'menu';
  } else if (id === 'next') {
    clearParticles();
    beginScene(Math.min(SCENES.length - 1, state.sceneIndex + 1));
  } else if (id === 'finale') {
    state.screen = 'finale';
    finaleFanfare();
    confettiRain(canvas.width, ['#ffd94d', '#e4572e', '#2e7d86', '#e88ca0'], 170);
  } else if (id === 'restart') {
    clearParticles();
    beginScene(state.sceneIndex);
  } else if (id === 'hint') {
    useHint();
  } else if (id === 'lens') {
    state.lens = !state.lens;
    state.message = state.lens ? 'Lens on: hover either twin to magnify it 2×.' : 'Lens off.';
    state.messageT = 1.8;
  } else if (id === 'pause') {
    if (state.screen === 'play') state.paused = !state.paused;
  } else if (id === 'mute') {
    state.muted = !state.muted;
    setMuted(state.muted);
  }
}

attachInput(canvas, state, {
  hover(id) { hoverId = id; canvas.style.cursor = id ? 'pointer' : state.screen === 'play' ? 'crosshair' : 'default'; },
  press(x, y) {
    const id = buttonAt(x, y);
    if (id) { act(id); return; }
    const hit = panelAt(x, y);
    if (hit.panel >= 0) guess(hit.panel, hit.px, hit.py);
  },
  key(key, ev) {
    if (key === 'tab') ev.preventDefault();
    if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', 'tab'].includes(key)) {
      if (state.screen === 'play') moveCrosshair(state, key);
    } else if (key === 'enter' || key === ' ') {
      if (state.screen === 'play' && state.crosshair.active) {
        guess(state.crosshair.panel, state.crosshair.x, state.crosshair.y);
      } else if (state.screen === 'menu') act('play');
      else if (state.screen === 'clear') act(state.sceneIndex === SCENES.length - 1 ? 'finale' : 'next');
      else if (state.screen === 'timeup') act('restart');
      else if (state.screen === 'finale') act('atlas');
    } else if (key === 'h') useHint();
    else if (key === 'l') act('lens');
    else if (key === 'm') act('atlas');
    else if (key === 'p' || key === 'escape') {
      if (state.screen === 'play') state.paused = !state.paused;
      else if (state.screen === 'atlas') state.screen = 'menu';
    } else if (key === 'r') { if (state.screen === 'play' || state.screen === 'timeup') act('restart'); }
    else if (key >= '1' && key <= '8') {
      const i = Number(key) - 1;
      if (i < state.unlocked) { clearParticles(); beginScene(i); }
    }
  },
});

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  if (!frozen) {
    state.t += dt;
    if (state.messageT > 0 && state.messageT < 90) state.messageT -= dt;
    if (state.shake > 0) state.shake = Math.max(0, state.shake - dt);
    if (state.flash > 0) state.flash = Math.max(0, state.flash - dt);
    if (state.hintPulse) {
      state.hintPulse.t += dt;
      if (state.hintPulse.t > 4.5) state.hintPulse = null;
    }
    if (state.screen === 'play' && !state.paused) {
      state.elapsed += dt;
      if (state.mode !== 'zen') {
        state.timeLeft -= dt;
        const sec = Math.ceil(state.timeLeft);
        if (sec <= 10 && sec > 0 && sec !== lastTickSecond) {
          lastTickSecond = sec;
          ensureAudio();
          tickSound();
        }
        if (state.timeLeft <= 0) {
          state.timeLeft = 0;
          state.screen = 'timeup';
          missThud();
        }
      }
    }
    updateParticles(dt);
  }
  render(ctx, state, hoverId);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
