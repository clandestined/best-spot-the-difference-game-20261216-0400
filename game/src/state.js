// Twin Atlas game state: campaign progress across the eight twin worlds,
// score, streaks, hints, the magnifier lens and the clock. Modes change the
// pressure, never the pictures: Campaign is timed per world, Rush gives a
// short clock and double score, Zen removes the clock entirely.

import { SCENES } from './scenes.js';

export const MODES = {
  campaign: { label: 'Campaign', timeScale: 1, scoreScale: 1, hints: 3 },
  rush: { label: 'Rush', timeScale: 0.45, scoreScale: 2, hints: 2 },
  zen: { label: 'Zen', timeScale: 0, scoreScale: 1, hints: 5 },
};

function freshProgress() {
  return { unlocked: 1, stars: SCENES.map(() => 0), bestScore: SCENES.map(() => 0) };
}

export function createState() {
  const progress = { campaign: freshProgress(), rush: freshProgress(), zen: freshProgress() };
  return {
    screen: 'menu', // menu | atlas | play | clear | finale | timeup
    mode: 'campaign',
    progress,
    sceneIndex: 0,
    unlocked: progress.campaign.unlocked,
    stars: progress.campaign.stars,
    bestScore: progress.campaign.bestScore,
    found: new Set(),
    foundAt: new Map(),
    score: 0,
    sceneScore: 0,
    streak: 0,
    bestStreak: 0,
    misses: 0,
    hintsLeft: 3,
    hintsUsed: 0,
    timeLeft: 0,
    timeTotal: 0,
    elapsed: 0,
    paused: false,
    lens: false,
    pointer: { x: 640, y: 360, panel: -1, px: 0, py: 0 },
    crosshair: { panel: 0, x: 292, y: 260, active: false },
    hintPulse: null, // { index, t }
    shake: 0,
    flash: 0,
    message: '',
    messageT: 0,
    lastFind: -1,
    totalFound: 0,
    muted: false,
    t: 0,
  };
}

export function sceneOf(state) { return SCENES[state.sceneIndex]; }
export function remaining(state) { return sceneOf(state).diffs.length - state.found.size; }

// Score is always the sum of per-world bests plus any current-scene points
// above that world's best, so restarting or replaying can never farm points.
export function syncScore(state) {
  const banked = state.bestScore.reduce((a, b) => a + b, 0);
  const live = Math.max(0, state.sceneScore - state.bestScore[state.sceneIndex]);
  state.score = banked + live;
  return state.score;
}

export function setMode(state, mode) {
  state.mode = mode;
  const p = state.progress[mode];
  state.unlocked = p.unlocked;
  state.stars = p.stars;
  state.bestScore = p.bestScore;
  state.sceneScore = 0;
  state.totalFound = state.stars.reduce((n, st, i) => n + (st > 0 ? SCENES[i].diffs.length : 0), 0);
  syncScore(state);
}

export function startScene(state, index) {
  state.sceneIndex = index;
  state.screen = 'play';
  state.found = new Set();
  state.foundAt = new Map();
  state.sceneScore = 0;
  state.streak = 0;
  state.misses = 0;
  state.hintsUsed = 0;
  state.hintsLeft = MODES[state.mode].hints;
  const base = SCENES[index].time;
  state.timeTotal = Math.round(base * MODES[state.mode].timeScale);
  state.timeLeft = state.timeTotal;
  state.elapsed = 0;
  state.paused = false;
  state.hintPulse = null;
  state.shake = 0;
  state.lastFind = -1;
  state.totalFound = state.stars.reduce((n, st, i) => n + (st > 0 ? SCENES[i].diffs.length : 0), 0);
  syncScore(state);
  state.message = `${SCENES[index].name} — find ${SCENES[index].diffs.length} differences`;
  state.messageT = 2.6;
}

export function applyFind(state, index) {
  state.found.add(index);
  state.foundAt.set(index, state.t);
  state.lastFind = index;
  state.streak += 1;
  state.bestStreak = Math.max(state.bestStreak, state.streak);
  const gained = Math.round((100 + (state.streak - 1) * 25) * MODES[state.mode].scoreScale);
  state.sceneScore += gained;
  syncScore(state);
  state.totalFound = state.stars.reduce((n, s, i) => n + (s > 0 ? SCENES[i].diffs.length : 0), 0)
    + (state.stars[state.sceneIndex] > 0 ? 0 : state.found.size);
  return gained;
}

export function applyMiss(state) {
  state.misses += 1;
  state.streak = 0;
  if (state.mode !== 'zen') state.timeLeft = Math.max(0, state.timeLeft - 5);
  state.shake = 0.32;
  state.flash = 0.25;
}

export function applyHint(state) {
  const scene = sceneOf(state);
  const open = scene.diffs.map((d, i) => i).filter((i) => !state.found.has(i));
  if (!open.length || state.hintsLeft <= 0) return -1;
  const pick = open[Math.floor(Math.random() * open.length)];
  state.hintsLeft -= 1;
  state.hintsUsed += 1;
  state.hintPulse = { index: pick, t: 0 };
  if (state.mode !== 'zen') state.timeLeft = Math.max(0, state.timeLeft - 10);
  state.sceneScore = Math.max(0, state.sceneScore - 40);
  syncScore(state);
  return pick;
}

export function finishScene(state) {
  const scene = sceneOf(state);
  const timeBonus = state.mode === 'zen' ? 0 : Math.round(state.timeLeft) * 4;
  state.sceneScore += timeBonus;
  let stars = 1;
  if (state.misses <= 3 && state.hintsUsed <= 1) stars = 2;
  if (state.misses === 0 && state.hintsUsed === 0) stars = 3;
  if (state.mode === 'rush' && state.misses <= 2) stars = Math.max(stars, 2);
  state.stars[state.sceneIndex] = Math.max(state.stars[state.sceneIndex], stars);
  state.bestScore[state.sceneIndex] = Math.max(state.bestScore[state.sceneIndex], state.sceneScore);
  state.unlocked = Math.max(state.unlocked, Math.min(SCENES.length, state.sceneIndex + 2));
  state.progress[state.mode].unlocked = state.unlocked;
  syncScore(state);
  state.totalFound = state.stars.reduce((n, s, i) => n + (s > 0 ? SCENES[i].diffs.length : 0), 0);
  return { stars, timeBonus, last: state.sceneIndex === SCENES.length - 1, scene };
}

export function gradeFor(state) {
  const stars = state.stars.reduce((a, b) => a + b, 0);
  if (stars >= 22) return 'Grand Cartographer';
  if (stars >= 17) return 'Master of Twins';
  if (stars >= 12) return 'Sharp-Eyed Surveyor';
  if (stars >= 7) return 'Atlas Explorer';
  return 'Curious Wanderer';
}
