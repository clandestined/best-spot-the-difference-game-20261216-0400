// Screenshot staging for Twin Atlas: ?shot=cover|lens|atlas|finale-world
// freezes the game in a real, reachable state — mid-hunt with numbered
// markers and several differences still unfound, the lens and hint at work,
// the atlas map, and the final world under time pressure. Every marker is a
// difference the staging actually found, and every score is a total the
// campaign can really reach (per-world bests plus this scene's finds).

import { SCENES } from './scenes.js';
import { startScene, applyFind, syncScore } from './state.js';
import { PANEL_A, PANEL_B } from './render.js';
import { burst, floatText, missRing, updateParticles } from './particles.js';

function findSome(state, indexes) {
  for (const i of indexes) {
    applyFind(state, i);
    state.foundAt.set(i, state.t - 2); // settled markers, no pop mid-shot
  }
}

export function applyShot(state, shot) {
  if (!shot) return false;
  state.t = 12;
  if (shot === 'cover') {
    // Lantern Market mid-hunt: 4 found and numbered, 4 still hiding, with
    // the fourth find's sparkle burst and score popup still in the air.
    state.unlocked = 8;
    state.progress.campaign.unlocked = 8;
    state.bestScore[0] = 1525;
    startScene(state, 1);
    findSome(state, [0, 3, 5, 6]);
    state.streak = 4;
    state.timeLeft = 118;
    const d = SCENES[1].diffs[6];
    for (const o of [PANEL_A, PANEL_B]) {
      burst(o.x + d[0], o.y + d[1], ['#ffd94d', '#e4572e', '#fff6e3'], 26, 210);
    }
    floatText(PANEL_B.x + d[0] - 84, PANEL_B.y + d[1] - 52, `+175 · ${d[6]}`);
    updateParticles(0.22);
    syncScore(state);
    state.message = 'Four found. Four still hiding in the market light.';
    state.messageT = 99;
  } else if (shot === 'lens') {
    // Coral Reef with the 2x lens on the seahorse and a hint ring shrinking
    // around the clam shell, clear of the lens.
    state.unlocked = 8;
    state.progress.campaign.unlocked = 8;
    state.bestScore = [1525, 1340, 1780, 1460, 0, 0, 0, 0];
    state.stars = [3, 2, 3, 2, 0, 0, 0, 0];
    startScene(state, 4);
    findSome(state, [0, 3, 6]);
    state.streak = 3;
    state.timeLeft = 96;
    state.lens = true;
    const target = SCENES[4].diffs[8]; // seahorse
    state.pointer = { x: PANEL_B.x + target[0], y: PANEL_B.y + target[1], panel: 1, px: target[0], py: target[1] };
    state.hintPulse = { index: 5, t: 0.35 };
    state.hintsLeft = 2;
    syncScore(state);
    state.message = 'Lens on the seahorse · hint pulsing on the clam shell.';
    state.messageT = 99;
  } else if (shot === 'atlas') {
    state.unlocked = 8;
    state.progress.campaign.unlocked = 8;
    state.stars = [3, 2, 3, 2, 1, 0, 0, 0];
    state.bestScore = [1525, 1340, 1780, 1460, 1180, 0, 0, 0];
    state.sceneScore = 0;
    state.totalFound = 41; // worlds 1-5 cleared: 7+8+8+9+9
    state.sceneIndex = 5;
    syncScore(state);
    state.screen = 'atlas';
  } else if (shot === 'finale-world') {
    // Floating Isles, the hardest world, low clock, most markers placed,
    // and a fresh wrong-click ripple still fading on Twin A.
    state.unlocked = 8;
    state.progress.campaign.unlocked = 8;
    state.bestScore = [1525, 1340, 1780, 1460, 1180, 1650, 1890, 0];
    state.stars = [3, 3, 2, 3, 2, 2, 3, 0];
    startScene(state, 7);
    findSome(state, [0, 2, 3, 4, 6, 8, 9]);
    state.streak = 5;
    state.timeLeft = 17;
    missRing(PANEL_A.x + 420, PANEL_A.y + 150);
    floatText(PANEL_A.x + 420, PANEL_A.y + 118, '−5s', '#ffb3a0');
    updateParticles(0.16);
    syncScore(state);
    state.message = 'Seventeen seconds. Four differences between you and the whole atlas.';
    state.messageT = 99;
  } else if (shot === 'menu') {
    state.screen = 'menu';
  } else {
    return false;
  }
  return true;
}
