// Screenshot staging for Twin Atlas: ?shot=cover|lens|atlas|finale-world
// freezes the game in a real, reachable state — mid-hunt with numbered
// markers and several differences still unfound, the lens and hint at work,
// the atlas map, and the final world under time pressure. No state here is
// faked: every marker is a difference the staging actually found.

import { SCENES } from './scenes.js';
import { startScene, applyFind } from './state.js';
import { PANEL_B } from './render.js';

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
    // Lantern Market mid-hunt: 4 found and numbered, 4 still hiding.
    state.unlocked = 8;
    startScene(state, 1);
    state.score = 1450;
    findSome(state, [0, 3, 5, 6]);
    state.streak = 4;
    state.timeLeft = 118;
    state.message = 'Four found. Four still hiding in the market light.';
    state.messageT = 99;
  } else if (shot === 'lens') {
    // Coral Reef with the 2x lens open and a hint ring shrinking.
    state.unlocked = 8;
    startScene(state, 4);
    state.score = 2680;
    findSome(state, [0, 3, 6]);
    state.streak = 3;
    state.timeLeft = 96;
    state.lens = true;
    const target = SCENES[4].diffs[8]; // seahorse
    state.pointer = { x: PANEL_B.x + target[0], y: 108 + target[1], panel: 1, px: target[0], py: target[1] };
    state.hintPulse = { index: 4, t: 0.35 };
    state.hintsLeft = 2;
    state.message = 'Lens on, hint ringing — the seahorse is not the colour it was.';
    state.messageT = 99;
  } else if (shot === 'atlas') {
    state.unlocked = 8;
    state.stars = [3, 2, 3, 2, 1, 0, 0, 0];
    state.bestScore = [1180, 1040, 1120, 980, 860, 0, 0, 0];
    state.score = 5180;
    state.totalFound = 42;
    state.sceneIndex = 5;
    state.screen = 'atlas';
  } else if (shot === 'finale-world') {
    // Floating Isles, the hardest world, low clock, most markers placed.
    state.unlocked = 8;
    state.stars = [3, 3, 2, 3, 2, 2, 3, 0];
    startScene(state, 7);
    state.score = 6940;
    findSome(state, [0, 2, 3, 4, 6, 8, 9]);
    state.streak = 5;
    state.timeLeft = 17;
    state.message = 'Seventeen seconds. Four differences between you and the whole atlas.';
    state.messageT = 99;
  } else if (shot === 'menu') {
    state.screen = 'menu';
  } else {
    return false;
  }
  return true;
}
