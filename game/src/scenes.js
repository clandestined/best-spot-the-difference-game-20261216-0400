// The eight twin worlds of Twin Atlas. Each scene paints one identical
// backdrop for both panels (seeded, so panel A and B share every star,
// window and cobble) and then declares its differences as data: a place, a
// kind, and the two variants. Difficulty climbs by count, by smaller hit
// radii, and by subtler variant pairs (colour, count, direction, phase).

import {
  rngFrom, rr, circle, ellipse, poly, line, skyGradient, glowDisc, cloud,
  star4, bird, pine, roundTree, house, litWindow, lantern, bunting, grain,
} from './primitives.js';

export const PANEL_W = 584;
export const PANEL_H = 520;

// diff tuple: [x, y, radius, kind, variantA, variantB, label]
export const SCENES = [
  {
    id: 'harbor', name: 'Harbor Dawn', sub: 'First light on the twin piers',
    seed: 1101, time: 150, theme: 'harbor',
    sky: ['#ffd9a0', '#fff1d6'], accent: '#e2703a',
    diffs: [
      [104, 92, 34, 'birds', 3, 2, 'one gull fewer'],
      [452, 120, 30, 'balloon', '#e4572e', '#2e86ab', 'balloon colour'],
      [150, 300, 36, 'sail', '#fff6e3', '#f2b134', 'sail colour'],
      [392, 318, 34, 'flag', '#c94f3d', '#3f7a3a', 'pier flag'],
      [512, 392, 30, 'buoy', '#e4572e', '#f2b134', 'buoy colour'],
      [238, 428, 34, 'fish', ['#2e86ab', 1], ['#e2703a', 1], 'fish colour'],
      [70, 452, 32, 'sign', 'arrow-r', 'wave', 'pier sign'],
    ],
  },
  {
    id: 'market', name: 'Lantern Market', sub: 'Dusk stalls and paper moons',
    seed: 2202, time: 165, theme: 'market',
    sky: ['#3b2d5c', '#8a4b6e'], accent: '#f2b134',
    diffs: [
      [88, 108, 30, 'lantern', '#e4572e', '#f2b134', 'lantern colour'],
      [300, 86, 30, 'lantern', '#f6e7c8', '#7fb069', 'lantern colour'],
      [496, 112, 30, 'lantern', '#c94f3d', '#e88ca0', 'lantern colour'],
      [140, 266, 38, 'awning', '#c94f3d', '#2e86ab', 'awning stripes', [84, 26]],
      [498, 314, 30, 'jar', '#7fb069', '#e2703a', 'pickle jar'],
      [262, 438, 32, 'cat', 1, 0, 'market cat'],
      [538, 458, 28, 'sign', 'moon', 'diamond', 'stall sign'],
      [84, 448, 30, 'flower', '#e88ca0', '#f2b134', 'flower colour'],
    ],
  },
  {
    id: 'alpine', name: 'Alpine Village', sub: 'Snow roofs under a thin moon',
    seed: 3303, time: 165, theme: 'alpine',
    sky: ['#27436b', '#7fa8c9'], accent: '#e8f1f8',
    diffs: [
      [470, 84, 32, 'moon', 1, -1, 'moon phase'],
      [120, 96, 28, 'star', '#ffe9a8', 0, 'missing star'],
      [196, 354, 28, 'window', 1, 0, 'lit window'],
      [404, 348, 28, 'window', 0, 1, 'lit window'],
      [300, 276, 32, 'clock', [4, 0], [7, 30], 'tower clock'],
      [92, 392, 32, 'snowman', '#c94f3d', '#2e86ab', 'scarf colour'],
      [500, 420, 30, 'lantern', '#f2b134', '#e4572e', 'path lantern'],
      [220, 112, 32, 'fireflies', 5, 3, 'firefly count'],
    ],
  },
  {
    id: 'desert', name: 'Desert Caravan', sub: 'Dunes, tents and a patient sun',
    seed: 4404, time: 180, theme: 'desert',
    sky: ['#f7c873', '#fdeecb'], accent: '#c96f2e',
    diffs: [
      [104, 100, 30, 'birds', 4, 3, 'one bird fewer'],
      [486, 150, 34, 'kite', '#c94f3d', '#2e86ab', 'kite colour'],
      [176, 300, 36, 'tentflag', '#f2b134', '#7fb069', 'tent flag'],
      [394, 386, 32, 'jar', '#b5651d', '#2e86ab', 'water jar'],
      [84, 430, 32, 'cactusflower', '#e88ca0', '#f6e7c8', 'cactus flower'],
      [520, 452, 32, 'sign', 'arrow-l', 'arrow-r', 'trail sign'],
      [322, 452, 30, 'footprints', 5, 3, 'footprint count', [54, 22]],
      [452, 262, 30, 'umbrella', '#e4572e', '#f2b134', 'shade umbrella'],
      [250, 168, 28, 'cloudpuff', 1, 0, 'small cloud'],
    ],
  },
  {
    id: 'reef', name: 'Coral Reef', sub: 'A quiet garden under the waves',
    seed: 5505, time: 180, theme: 'reef',
    sky: ['#0f4c6e', '#2e86ab'], accent: '#ff9e7a',
    diffs: [
      [110, 110, 34, 'fish', ['#f2b134', 1], ['#f2b134', -1], 'fish direction'],
      [430, 96, 32, 'fish', ['#e88ca0', -1], ['#7fb069', -1], 'fish colour'],
      [280, 156, 34, 'bubbles', 6, 3, 'bubble count'],
      [140, 330, 34, 'coral', '#ff9e7a', '#e88ca0', 'coral colour', [50, 36]],
      [470, 350, 36, 'turtle', 1, 0, 'sea turtle', [48, 30]],
      [300, 440, 32, 'shell', '#f6e7c8', '#e88ca0', 'shell colour'],
      [84, 462, 30, 'starfish', '#e2703a', '#f2b134', 'starfish colour'],
      [520, 470, 30, 'crab', 1, 0, 'little crab', [38, 24]],
      [356, 268, 30, 'seahorse', '#f2b134', '#7fb069', 'seahorse colour'],
    ],
  },
  {
    id: 'orchard', name: 'Autumn Orchard', sub: 'Cider light and falling leaves',
    seed: 6606, time: 195, theme: 'orchard',
    sky: ['#f2a65a', '#fde3c0'], accent: '#b5541e',
    diffs: [
      [96, 104, 30, 'birds', 3, 4, 'one bird more'],
      [470, 92, 32, 'kite', '#7fb069', '#c94f3d', 'kite colour'],
      [150, 368, 34, 'fruitcluster', 5, 3, 'apple count'],
      [424, 364, 34, 'fruitcluster', 4, 6, 'apple count'],
      [286, 330, 36, 'sign', 'diamond', 'arrow-r', 'orchard sign'],
      [96, 438, 32, 'mushroom', 5, 2, 'mushroom spots'],
      [500, 448, 32, 'jar', '#c94f3d', '#f2b134', 'cider jar'],
      [330, 456, 32, 'cratecount', 5, 3, 'crate apple count'],
      [210, 150, 28, 'balloon', '#f2b134', '#e4572e', 'balloon colour'],
      [208, 398, 30, 'cat', 0, 1, 'orchard cat'],
    ],
  },
  {
    id: 'observatory', name: 'Observatory Night', sub: 'Brass, glass and patient stars',
    seed: 7707, time: 210, theme: 'observatory',
    sky: ['#141b3d', '#33406e'], accent: '#ffd97a',
    diffs: [
      [86, 94, 34, 'comet', 1, 0, 'comet', [46, 26]],
      [452, 110, 36, 'planet', '#e8b84b', 0, 'planet ring', [52, 30]],
      [318, 166, 30, 'constellation', 5, 3, 'constellation stars'],
      [150, 300, 34, 'window', 1, 0, 'lit window'],
      [405, 256, 38, 'telescope', -0.7, -0.35, 'telescope angle'],
      [300, 392, 32, 'lantern', '#ffd97a', '#9fd8ef', 'observatory lantern'],
      [88, 452, 30, 'mushroom', 3, 6, 'mushroom spots'],
      [512, 448, 30, 'sundial', 1, -1, 'sundial shadow'],
      [356, 84, 32, 'fireflies', 4, 2, 'firefly count'],
      [210, 452, 28, 'flower', '#9fd8ef', '#e88ca0', 'night flower'],
    ],
  },
  {
    id: 'isles', name: 'Floating Isles', sub: 'The atlas ends above the clouds',
    seed: 8808, time: 225, theme: 'isles',
    sky: ['#7fb6d9', '#eaf6fb'], accent: '#e2703a',
    diffs: [
      [96, 92, 30, 'balloon', '#e4572e', '#7fb069', 'balloon colour'],
      [478, 84, 30, 'birds', 4, 2, 'two birds fewer'],
      [286, 120, 32, 'flag', '#c94f3d', '#f2b134', 'isle flag'],
      [112, 262, 28, 'window', 1, 0, 'lit window'],
      [466, 248, 30, 'lantern', '#f2b134', '#e88ca0', 'isle lantern'],
      [362, 436, 34, 'waterfall', 3, 5, 'waterfall streams', [32, 46]],
      [92, 430, 32, 'flower', '#e88ca0', '#9fd8ef', 'flower colour'],
      [532, 440, 28, 'mushroom', 4, 7, 'mushroom spots'],
      [210, 462, 30, 'rune', 'diamond', 'moon', 'isle rune'],
      [252, 364, 28, 'cat', 1, 0, 'isle cat'],
      [520, 330, 28, 'kite', '#2e86ab', '#f2b134', 'kite colour'],
    ],
  },
];

export const TOTAL_DIFFS = SCENES.reduce((n, s) => n + s.diffs.length, 0);

function stars(ctx, rng, n, yMax, color = 'rgba(255,246,220,0.9)') {
  for (let i = 0; i < n; i++) {
    const x = rng() * PANEL_W;
    const y = rng() * yMax;
    const r = 1 + rng() * 2.2;
    if (rng() > 0.82) star4(ctx, x, y, r * 3.2, color);
    else circle(ctx, x, y, r, color);
  }
}

function hills(ctx, baseY, amp, color, seed) {
  const rng = rngFrom(seed);
  ctx.beginPath();
  ctx.moveTo(0, PANEL_H);
  ctx.lineTo(0, baseY);
  for (let x = 0; x <= PANEL_W; x += 36) {
    ctx.lineTo(x, baseY - Math.sin(x / 90 + seed) * amp - rng() * amp * 0.5);
  }
  ctx.lineTo(PANEL_W, PANEL_H);
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();
}

function waterSparkle(ctx, rng, y0, y1, color) {
  ctx.strokeStyle = color;
  ctx.lineWidth = 2;
  ctx.lineCap = 'round';
  for (let i = 0; i < 46; i++) {
    const x = rng() * PANEL_W;
    const y = y0 + rng() * (y1 - y0);
    const w = 8 + rng() * 22;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + w, y);
    ctx.stroke();
  }
}

function cobbles(ctx, rng, y0, color) {
  ctx.strokeStyle = color;
  ctx.lineWidth = 1.6;
  for (let row = 0; row < 5; row++) {
    const y = y0 + row * 22;
    for (let x = -10 + (row % 2) * 26; x < PANEL_W; x += 52) {
      ctx.beginPath();
      ctx.ellipse(x + rng() * 6, y, 24, 9, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
  }
}

function grassTufts(ctx, rng, y0, y1, color, n = 60) {
  ctx.strokeStyle = color;
  ctx.lineWidth = 2;
  ctx.lineCap = 'round';
  for (let i = 0; i < n; i++) {
    const x = rng() * PANEL_W;
    const y = y0 + rng() * (y1 - y0);
    for (const dx of [-4, 0, 4]) {
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.quadraticCurveTo(x + dx, y - 8, x + dx * 1.7, y - 13 - rng() * 5);
      ctx.stroke();
    }
  }
}

function paintHarbor(ctx, rng) {
  glowDisc(ctx, 300, 128, 34, '#fff3cf', 'rgba(255,205,120,0.55)');
  cloud(ctx, 110, 70, 0.9, 'rgba(255,250,238,0.9)');
  cloud(ctx, 470, 58, 0.7, 'rgba(255,250,238,0.85)');
  hills(ctx, 300, 26, '#d98e63', 7);
  hills(ctx, 330, 18, '#b96a4a', 13);
  // lighthouse on the far point
  ctx.fillStyle = '#f6e7c8';
  ctx.fillRect(528, 196, 22, 96);
  ctx.fillStyle = '#c94f3d';
  ctx.fillRect(528, 220, 22, 16);
  ctx.fillRect(528, 256, 22, 16);
  poly(ctx, [[524, 196], [554, 196], [539, 176]], '#8a3b2e');
  circle(ctx, 539, 190, 5, '#ffd97a');
  // sea
  const sea = ctx.createLinearGradient(0, 330, 0, PANEL_H);
  sea.addColorStop(0, '#3d8fa8');
  sea.addColorStop(1, '#1f5f7a');
  ctx.fillStyle = sea;
  ctx.fillRect(0, 330, PANEL_W, PANEL_H - 330);
  ellipse(ctx, 300, 352, 70, 7, 'rgba(255,220,150,0.5)');
  ellipse(ctx, 300, 392, 46, 5, 'rgba(255,220,150,0.35)');
  waterSparkle(ctx, rng, 344, 500, 'rgba(255,255,255,0.35)');
  // pier and posts
  ctx.fillStyle = '#7a5233';
  ctx.fillRect(0, 372, 250, 14);
  for (let x = 18; x < 250; x += 44) ctx.fillRect(x, 386, 9, 44);
  ctx.fillStyle = '#8a5f3a';
  for (let x = 4; x < 250; x += 30) ctx.fillRect(x, 368, 24, 5);
  // crates and barrels on the pier
  for (const [x, y, c] of [[52, 344, '#a9743f'], [84, 344, '#96683a'], [68, 318, '#b57f47']]) {
    ctx.fillStyle = c;
    ctx.fillRect(x, y, 28, 26);
    ctx.strokeStyle = 'rgba(70,45,25,0.6)';
    ctx.strokeRect(x, y, 28, 26);
    line(ctx, x, y, x + 28, y + 26, 'rgba(70,45,25,0.45)', 2);
  }
  for (const x of [196, 222]) {
    ellipse(ctx, x, 352, 13, 18, '#8a5f3a');
    line(ctx, x - 13, 344, x + 13, 344, '#5a4030', 3);
    line(ctx, x - 13, 360, x + 13, 360, '#5a4030', 3);
  }
  // moored boats (the diff sail belongs to the near boat, drawn by diffs)
  ctx.fillStyle = '#6b4a2f';
  ctx.fillRect(392, 300, 5, 66);
  poly(ctx, [[397, 304], [397, 356], [430, 356]], '#f6e7c8');
  poly(ctx, [[352, 364], [440, 364], [424, 384], [366, 384]], '#8a3b2e');
  // harbour houses
  house(ctx, 24, 330, 62, 66, '#f2d8b3', '#b5541e', '#6b4a2f');
  house(ctx, 96, 330, 54, 52, '#eec9a0', '#8a3b2e', '#6b4a2f');
  litWindow(ctx, 40, 282, 16, 20, true);
  litWindow(ctx, 112, 296, 14, 18, false);
  bunting(ctx, 20, 238, 240, 226, 26, ['#e4572e', '#f2b134', '#2e86ab', '#7fb069']);
}

function paintMarket(ctx, rng) {
  stars(ctx, rng, 70, 210);
  glowDisc(ctx, 520, 62, 22, '#f6e7c8', 'rgba(246,231,200,0.35)');
  hills(ctx, 300, 20, '#2c2145', 21);
  // rooftops
  for (const [x, w, h, c] of [[0, 120, 150, '#46325e'], [120, 110, 118, '#513a68'], [350, 120, 132, '#46325e'], [470, 114, 160, '#3c2a54']]) {
    ctx.fillStyle = c;
    ctx.fillRect(x, 330 - h, w, h);
    poly(ctx, [[x - 6, 330 - h], [x + w + 6, 330 - h], [x + w / 2, 330 - h - 34]], '#2c2145');
    for (let wy = 330 - h + 22; wy < 306; wy += 34) {
      for (let wx = x + 16; wx < x + w - 18; wx += 34) {
        litWindow(ctx, wx, wy, 15, 19, rng() > 0.45, '#241a38');
      }
    }
  }
  // lantern strings (diff lanterns hang among these)
  for (const [x1, y1, x2, y2] of [[10, 92, 300, 70], [300, 70, 574, 96], [40, 168, 544, 150]]) {
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.quadraticCurveTo((x1 + x2) / 2, Math.max(y1, y2) + 34, x2, y2);
    ctx.strokeStyle = 'rgba(20,14,34,0.8)';
    ctx.lineWidth = 2;
    ctx.stroke();
    const cols = ['#e4572e', '#f2b134', '#e88ca0', '#7fb069', '#f6e7c8'];
    for (let i = 1; i < 8; i++) {
      const t = i / 8;
      const px = (1 - t) * (1 - t) * x1 + 2 * (1 - t) * t * ((x1 + x2) / 2) + t * t * x2;
      const py = (1 - t) * (1 - t) * y1 + 2 * (1 - t) * t * (Math.max(y1, y2) + 34) + t * t * y2;
      lantern(ctx, px, py + 18, 0.72, cols[(i + Math.floor(x1)) % cols.length]);
    }
  }
  // stalls
  for (const [x, c] of [[36, '#8a4b6e'], [330, '#5c4a8a']]) {
    ctx.fillStyle = '#5a3a4a';
    ctx.fillRect(x, 330, 210, 96);
    ctx.fillStyle = '#6e4658';
    ctx.fillRect(x, 330, 210, 14);
    for (let i = 0; i < 6; i++) {
      if (x > 300 && i === 5) continue; // the diff jar sits here
      const jx = x + 24 + i * 32;
      ellipse(ctx, jx, 318, 11, 13, ['#e2703a', '#f2b134', '#7fb069', '#e88ca0'][i % 4]);
      circle(ctx, jx, 300, 7, ['#f2b134', '#e4572e', '#a8c686', '#f6e7c8'][i % 4]);
    }
    // counter cloth, crates and hanging goods so stalls read as shops
    ctx.fillStyle = 'rgba(246,231,200,0.16)';
    ctx.fillRect(x + 10, 356, 190, 8);
    ctx.fillRect(x + 10, 392, 190, 8);
    for (let i = 0; i < 5; i++) {
      circle(ctx, x + 30 + i * 38, 382, 9, ['#e2703a', '#f2b134', '#a8c686', '#e88ca0', '#f6e7c8'][i]);
      rr(ctx, x + 16 + i * 38, 402, 26, 20, 3);
      ctx.fillStyle = '#6e4658';
      ctx.fill();
      ctx.strokeStyle = 'rgba(246,231,200,0.35)';
      ctx.stroke();
    }
    line(ctx, x + 6, 426, x + 6, 330, '#3c2a34', 5);
    line(ctx, x + 204, 426, x + 204, 330, '#3c2a34', 5);
  }
  // the right stall keeps its own striped awning in both twins
  for (let i = 0; i < 7; i++) {
    ctx.fillStyle = i % 2 ? '#f6e7c8' : '#5c4a8a';
    ctx.beginPath();
    const sx = 330 + i * 30;
    ctx.moveTo(sx, 248);
    ctx.lineTo(sx + 30, 248);
    ctx.lineTo(sx + 26, 270);
    ctx.arc(sx + 13, 270, 13, 0, Math.PI);
    ctx.lineTo(sx - 4, 270);
    ctx.closePath();
    ctx.fill();
  }
  // street
  ctx.fillStyle = '#3a2b4e';
  ctx.fillRect(0, 426, PANEL_W, PANEL_H - 426);
  cobbles(ctx, rng, 442, 'rgba(246,231,200,0.16)');
  ellipse(ctx, 292, 470, 210, 26, 'rgba(255,205,120,0.10)');
}

function paintAlpine(ctx, rng) {
  stars(ctx, rng, 90, 240);
  // peaks
  for (const [x, w, h, c] of [[-40, 300, 250, '#3d5a7d'], [170, 320, 300, '#46688f'], [380, 280, 230, '#3d5a7d']]) {
    poly(ctx, [[x, 360], [x + w / 2, 360 - h], [x + w, 360]], c);
    poly(ctx, [[x + w / 2 - 42, 360 - h + 62], [x + w / 2 + 42, 360 - h + 62], [x + w / 2, 360 - h]], '#eef6fb');
    poly(ctx, [[x + w / 2 - 20, 360 - h + 92], [x + w / 2 + 8, 360 - h + 62], [x + w / 2 + 30, 360 - h + 96], [x + w / 2, 360 - h + 118]], 'rgba(238,246,251,0.7)');
  }
  hills(ctx, 420, 14, '#dfeef7', 31);
  // village houses + clock tower (diff windows/clock overlay these)
  house(ctx, 150, 420, 92, 96, '#f2e3c8', '#7a4a33', '#5a4030');
  house(ctx, 356, 420, 96, 104, '#e8d5b5', '#6e4230', '#5a4030');
  ctx.fillStyle = '#e8d5b5';
  ctx.fillRect(268, 250, 64, 170);
  poly(ctx, [[260, 250], [340, 250], [300, 196]], '#5c6e8a');
  circle(ctx, 300, 196, 4, '#ffd97a');
  litWindow(ctx, 288, 336, 24, 34, true);
  // snow on roofs
  ctx.fillStyle = 'rgba(238,246,251,0.95)';
  ctx.fillRect(146, 322, 100, 8);
  ctx.fillRect(352, 314, 104, 8);
  // pines
  for (const [x, y, s] of [[52, 446, 1.15], [110, 462, 0.9], [492, 450, 1.05], [540, 466, 0.85], [250, 470, 0.8]]) {
    pine(ctx, x, y, s, '#5a4030', '#2e5a46', '#eef6fb');
  }
  // frozen pond + path
  ellipse(ctx, 300, 486, 150, 24, '#bcd9ea');
  ellipse(ctx, 262, 482, 60, 8, 'rgba(255,255,255,0.55)');
  ctx.strokeStyle = 'rgba(122,160,190,0.7)';
  ctx.lineWidth = 1.6;
  for (let i = 0; i < 7; i++) {
    ctx.beginPath();
    ctx.moveTo(190 + rng() * 220, 474 + rng() * 22);
    ctx.lineTo(220 + rng() * 220, 474 + rng() * 22);
    ctx.stroke();
  }
  // falling snow
  for (let i = 0; i < 110; i++) circle(ctx, rng() * PANEL_W, rng() * PANEL_H, 1 + rng() * 2, 'rgba(255,255,255,0.75)');
}

function paintDesert(ctx, rng) {
  glowDisc(ctx, 120, 96, 36, '#fff3cf', 'rgba(255,205,120,0.6)');
  cloud(ctx, 330, 66, 0.8, 'rgba(255,250,238,0.9)');
  cloud(ctx, 520, 120, 0.6, 'rgba(255,250,238,0.8)');
  hills(ctx, 330, 34, '#e8b06a', 41);
  hills(ctx, 400, 26, '#dda055', 43);
  hills(ctx, 470, 18, '#d18f45', 47);
  // dune crest lines
  ctx.strokeStyle = 'rgba(160,100,45,0.5)';
  ctx.lineWidth = 2;
  for (const [y, a] of [[356, 16], [428, 13], [492, 10]]) {
    ctx.beginPath();
    for (let x = 0; x <= PANEL_W; x += 24) {
      const py = y - Math.sin(x / 110 + y) * a;
      if (x === 0) ctx.moveTo(x, py); else ctx.lineTo(x, py);
    }
    ctx.stroke();
  }
  // tents
  for (const [x, y, s, c] of [[110, 380, 1, '#f2e3c8'], [330, 404, 1.15, '#e8d5b5'], [470, 368, 0.8, '#f2e3c8']]) {
    poly(ctx, [[x - 62 * s, y], [x + 62 * s, y], [x, y - 78 * s]], c);
    poly(ctx, [[x - 62 * s, y], [x, y - 78 * s], [x, y]], 'rgba(180,130,80,0.35)');
    poly(ctx, [[x - 16 * s, y], [x + 16 * s, y], [x, y - 44 * s]], '#6e4a2f');
    line(ctx, x, y - 78 * s, x, y - 96 * s, '#6e4a2f', 3);
  }
  // palms
  for (const [x, y, s] of [[52, 452, 1], [548, 420, 0.9]]) {
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.quadraticCurveTo(x + 8 * s, y - 60 * s, x + 20 * s, y - 96 * s);
    ctx.strokeStyle = '#7a5233';
    ctx.lineWidth = 8 * s;
    ctx.stroke();
    for (let i = 0; i < 6; i++) {
      const a = Math.PI * (0.08 + i * 0.17);
      ctx.beginPath();
      ctx.moveTo(x + 20 * s, y - 96 * s);
      ctx.quadraticCurveTo(x + 20 * s + Math.cos(a) * 44 * s, y - 96 * s - Math.sin(a) * 34 * s,
        x + 20 * s + Math.cos(a) * 66 * s, y - 96 * s - Math.sin(a) * 22 * s + 16 * s);
      ctx.strokeStyle = '#4c8a44';
      ctx.lineWidth = 5 * s;
      ctx.lineCap = 'round';
      ctx.stroke();
    }
    circle(ctx, x + 14 * s, y - 90 * s, 6 * s, '#8a5f3a');
    circle(ctx, x + 27 * s, y - 88 * s, 6 * s, '#8a5f3a');
  }
  // camels resting (simple silhouettes)
  for (const [x, y, s] of [[226, 452, 1], [420, 470, 0.8]]) {
    ellipse(ctx, x, y - 26 * s, 40 * s, 20 * s, '#b57f47');
    circle(ctx, x - 12 * s, y - 46 * s, 15 * s, '#b57f47');
    circle(ctx, x + 14 * s, y - 44 * s, 13 * s, '#a9743f');
    ctx.beginPath();
    ctx.moveTo(x + 34 * s, y - 34 * s);
    ctx.quadraticCurveTo(x + 52 * s, y - 58 * s, x + 58 * s, y - 72 * s);
    ctx.strokeStyle = '#b57f47';
    ctx.lineWidth = 11 * s;
    ctx.lineCap = 'round';
    ctx.stroke();
    ellipse(ctx, x + 62 * s, y - 74 * s, 11 * s, 7 * s, '#b57f47', 0.4);
    ctx.fillStyle = '#c94f3d';
    ctx.fillRect(x - 20 * s, y - 52 * s, 34 * s, 12 * s);
  }
  // cactus
  ctx.fillStyle = '#4c8a44';
  rr(ctx, 76, 396, 16, 58, 8); ctx.fill();
  rr(ctx, 56, 412, 12, 30, 6); ctx.fill();
  rr(ctx, 98, 404, 12, 34, 6); ctx.fill();
  grassTufts(ctx, rng, 440, 510, 'rgba(150,105,50,0.7)', 34);
}

function paintReef(ctx, rng) {
  // light rays
  for (let i = 0; i < 5; i++) {
    const x = 60 + i * 118;
    poly(ctx, [[x, 0], [x + 44, 0], [x + 96, PANEL_H], [x + 10, PANEL_H]], 'rgba(190,235,250,0.10)');
  }
  // distant rock arches
  hills(ctx, 470, 30, '#0d3d57', 53);
  ellipse(ctx, 90, 500, 130, 44, '#12506e');
  ellipse(ctx, 500, 506, 140, 48, '#12506e');
  // sandy floor
  ctx.fillStyle = '#e8d5a8';
  ctx.beginPath();
  ctx.moveTo(0, PANEL_H);
  ctx.lineTo(0, 478);
  for (let x = 0; x <= PANEL_W; x += 40) ctx.lineTo(x, 478 - Math.sin(x / 80) * 8 - rng() * 4);
  ctx.lineTo(PANEL_W, PANEL_H);
  ctx.closePath();
  ctx.fill();
  // kelp strands
  for (const x of [36, 64, 520, 552, 250]) {
    ctx.beginPath();
    ctx.moveTo(x, 500);
    for (let y = 500; y > 300; y -= 26) ctx.quadraticCurveTo(x + Math.sin(y / 34 + x) * 16, y - 13, x + Math.sin((y - 26) / 34 + x) * 16, y - 26);
    ctx.strokeStyle = 'rgba(63,150,110,0.85)';
    ctx.lineWidth = 7;
    ctx.lineCap = 'round';
    ctx.stroke();
  }
  // coral fans and anemones (diff coral overlays the left garden)
  for (const [x, y, c] of [[210, 478, '#e88ca0'], [392, 486, '#ff9e7a'], [470, 470, '#c39bd3']]) {
    for (let i = -3; i <= 3; i++) {
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.quadraticCurveTo(x + i * 9, y - 30, x + i * 15, y - 52 - Math.abs(i) * -4);
      ctx.strokeStyle = c;
      ctx.lineWidth = 6;
      ctx.lineCap = 'round';
      ctx.stroke();
      circle(ctx, x + i * 15, y - 54 + Math.abs(i) * 4, 4.6, c);
    }
  }
  // small background fish school
  ctx.fillStyle = 'rgba(190,235,250,0.55)';
  for (let i = 0; i < 26; i++) {
    const x = 60 + rng() * 460;
    const y = 60 + rng() * 220;
    ellipse(ctx, x, y, 7, 3.4, 'rgba(190,235,250,0.5)');
    poly(ctx, [[x - 7, y], [x - 12, y - 4], [x - 12, y + 4]], 'rgba(190,235,250,0.5)');
  }
  // bubbles ambient
  for (let i = 0; i < 30; i++) {
    const x = rng() * PANEL_W;
    const y = rng() * 440;
    ctx.beginPath();
    ctx.arc(x, y, 2 + rng() * 4, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(220,245,255,0.5)';
    ctx.lineWidth = 1.4;
    ctx.stroke();
  }
  // sunken chest and anchor
  ctx.fillStyle = '#7a5233';
  rr(ctx, 196, 452, 64, 34, 6); ctx.fill();
  ctx.beginPath(); ctx.arc(228, 452, 32, Math.PI, 0); ctx.closePath();
  ctx.fillStyle = '#8a5f3a'; ctx.fill();
  ctx.fillStyle = '#e8b84b';
  ctx.fillRect(222, 446, 12, 18);
  ctx.fillRect(196, 464, 64, 5);
  for (let i = 0; i < 6; i++) circle(ctx, 206 + i * 9, 444 - (i % 2) * 5, 5, '#ffd94d');
  ctx.strokeStyle = '#3d4a52';
  ctx.lineWidth = 7;
  ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(420, 392); ctx.lineTo(420, 462); ctx.stroke();
  ctx.beginPath(); ctx.arc(420, 446, 30, 0.25, Math.PI - 0.25); ctx.stroke();
  line(ctx, 396, 410, 444, 410, '#3d4a52', 6);
  ctx.beginPath(); ctx.arc(420, 384, 9, 0, Math.PI * 2); ctx.stroke();
  // rocks
  for (const [x, y, rx, ry] of [[150, 492, 52, 20], [330, 500, 66, 22], [520, 494, 48, 18]]) {
    ellipse(ctx, x, y, rx, ry, '#5d7d8a');
    ellipse(ctx, x - rx * 0.3, y - ry * 0.4, rx * 0.5, ry * 0.55, '#7496a4');
  }
}

function paintOrchard(ctx, rng) {
  glowDisc(ctx, 500, 84, 30, '#fff3cf', 'rgba(255,205,120,0.55)');
  cloud(ctx, 130, 66, 0.85, 'rgba(255,250,238,0.9)');
  hills(ctx, 380, 22, '#c97b3d', 61);
  hills(ctx, 440, 16, '#a85f2c', 67);
  ctx.fillStyle = '#8a5527';
  ctx.fillRect(0, 452, PANEL_W, PANEL_H - 452);
  // tree rows (diff fruit clusters hang in the two front trees)
  const leafCols = ['#d97b36', '#c95f2e', '#e09a3e', '#b5541e'];
  const trees = [[86, 360, 0.85], [286, 348, 0.8], [478, 362, 0.85], [150, 452, 1.25], [424, 446, 1.2], [292, 470, 0.95]];
  trees.forEach(([x, y, s], i) => roundTree(ctx, x, y, s, '#6e4a2f', leafCols[i % 4], (i === 3 || i === 4) ? null : (i % 2 ? '#c94f3d' : '#e4572e')));
  // fence
  ctx.fillStyle = '#7a5233';
  for (let x = 8; x < PANEL_W; x += 46) ctx.fillRect(x, 404, 7, 40);
  ctx.fillRect(0, 414, PANEL_W, 6);
  ctx.fillRect(0, 430, PANEL_W, 6);
  // crates of apples
  for (const x of [196, 356]) {
    ctx.fillStyle = '#96683a';
    ctx.fillRect(x, 462, 52, 30);
    ctx.strokeStyle = 'rgba(70,45,25,0.6)';
    ctx.strokeRect(x, 462, 52, 30);
    for (let i = 0; i < 5; i++) circle(ctx, x + 9 + i * 10, 460, 6.4, i % 2 ? '#c94f3d' : '#e4572e');
  }
  // falling leaves
  for (let i = 0; i < 44; i++) {
    const x = rng() * PANEL_W;
    const y = 90 + rng() * 380;
    ellipse(ctx, x, y, 6, 3.4, leafCols[i % 4], rng() * 3);
  }
  grassTufts(ctx, rng, 462, 514, 'rgba(120,74,32,0.8)', 44);
}

function paintObservatory(ctx, rng) {
  stars(ctx, rng, 170, 380);
  // milky way band
  for (let i = 0; i < 90; i++) {
    const t = rng();
    const x = 40 + t * 500;
    const y = 330 - t * 300 + (rng() - 0.5) * 70;
    circle(ctx, x, y, 1 + rng() * 2.4, 'rgba(200,215,255,0.5)');
  }
  hills(ctx, 440, 20, '#1d2748', 71);
  hills(ctx, 486, 14, '#151d38', 73);
  // observatory dome + house (diff window overlays the house)
  ctx.fillStyle = '#39466e';
  ctx.fillRect(96, 330, 150, 110);
  ctx.beginPath();
  ctx.arc(171, 330, 76, Math.PI, 0);
  ctx.closePath();
  ctx.fillStyle = '#8fa3c8';
  ctx.fill();
  ctx.fillStyle = '#141b3d';
  ctx.fillRect(196, 262, 26, 70);
  poly(ctx, [[196, 262], [222, 262], [232, 240], [206, 240]], '#8fa3c8');
  ctx.strokeStyle = 'rgba(20,27,61,0.5)';
  ctx.lineWidth = 2;
  for (const a of [0.4, 0.8, 1.2, 1.9, 2.3, 2.7]) {
    ctx.beginPath();
    ctx.moveTo(171, 330);
    ctx.lineTo(171 + Math.cos(Math.PI + a) * 76, 330 + Math.sin(Math.PI + a) * 76);
    ctx.stroke();
  }
  house(ctx, 330, 440, 110, 92, '#2c3860', '#1d2748', '#141b3d');
  litWindow(ctx, 356, 384, 18, 24, true, '#141b3d');
  litWindow(ctx, 398, 384, 18, 24, false, '#141b3d');
  // pines silhouettes
  for (const [x, y, s] of [[44, 470, 1.1], [520, 466, 1.15], [468, 486, 0.85], [262, 484, 0.8]]) {
    pine(ctx, x, y, s, '#10162e', '#1c2a4a', null);
  }
  // path with stones
  for (let i = 0; i < 8; i++) {
    ellipse(ctx, 250 + i * 26 + rng() * 8, 492 - i * 3, 13, 5, 'rgba(180,195,230,0.35)');
  }
  grassTufts(ctx, rng, 470, 514, 'rgba(90,115,170,0.7)', 40);
}

function paintIsles(ctx, rng) {
  glowDisc(ctx, 292, 92, 30, '#fff8e0', 'rgba(255,240,190,0.5)');
  cloud(ctx, 90, 150, 1, 'rgba(255,255,255,0.92)');
  cloud(ctx, 500, 180, 0.9, 'rgba(255,255,255,0.9)');
  cloud(ctx, 300, 470, 1.3, 'rgba(255,255,255,0.85)');
  cloud(ctx, 90, 500, 1.1, 'rgba(255,255,255,0.8)');
  cloud(ctx, 520, 496, 1.15, 'rgba(255,255,255,0.82)');
  // floating isles: grass cap + rock cone
  const isles = [[140, 300, 120], [438, 286, 126], [292, 392, 150], [84, 452, 84], [506, 452, 88], [210, 486, 56]];
  for (const [x, y, w] of isles) {
    poly(ctx, [[x - w / 2, y], [x + w / 2, y], [x + w * 0.18, y + w * 0.52], [x, y + w * 0.72], [x - w * 0.2, y + w * 0.5]], '#8a6a52');
    poly(ctx, [[x - w / 2, y], [x + w / 2, y], [x + w * 0.3, y + 16], [x - w * 0.3, y + 16]], '#6e5240');
    ellipse(ctx, x, y, w / 2, 15, '#7fb069');
    ellipse(ctx, x - w * 0.18, y - 4, w * 0.3, 10, '#8fbf7a');
  }
  // tiny rock isle carrying the flag difference
  poly(ctx, [[252, 152], [320, 152], [300, 196], [286, 210], [268, 192]], '#8a6a52');
  ellipse(ctx, 286, 152, 34, 9, '#7fb069');
  // houses + trees on isles (diff window/lantern overlay)
  house(ctx, 96, 296, 88, 68, '#f6e7c8', '#c94f3d', '#6b4a2f');
  house(ctx, 394, 282, 88, 66, '#f2d8b3', '#2e86ab', '#6b4a2f');
  roundTree(ctx, 292, 388, 0.9, '#6e4a2f', '#5c9a4e', '#e88ca0');
  pine(ctx, 70, 448, 0.8, '#6e4a2f', '#3f7a4e', null);
  pine(ctx, 522, 448, 0.75, '#6e4a2f', '#3f7a4e', null);
  // rope bridges
  for (const [x1, y1, x2, y2] of [[196, 292, 238, 378], [386, 282, 348, 376]]) {
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.quadraticCurveTo((x1 + x2) / 2, Math.max(y1, y2) + 26, x2, y2);
    ctx.strokeStyle = '#8a6a52';
    ctx.lineWidth = 5;
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x1, y1 - 16);
    ctx.quadraticCurveTo((x1 + x2) / 2, Math.max(y1, y2) + 8, x2, y2 - 16);
    ctx.lineWidth = 2.4;
    ctx.stroke();
    for (let i = 1; i < 6; i++) {
      const t = i / 6;
      const px = x1 + (x2 - x1) * t;
      const py = (1 - t) * (1 - t) * y1 + 2 * (1 - t) * t * (Math.max(y1, y2) + 26) + t * t * y2;
      line(ctx, px, py - 14, px, py, '#8a6a52', 2);
    }
  }
  // drifting motes
  for (let i = 0; i < 40; i++) circle(ctx, rng() * PANEL_W, rng() * PANEL_H, 1.4 + rng() * 2, 'rgba(255,255,255,0.65)');
}

const PAINTERS = {
  harbor: paintHarbor, market: paintMarket, alpine: paintAlpine,
  desert: paintDesert, reef: paintReef, orchard: paintOrchard,
  observatory: paintObservatory, isles: paintIsles,
};

export function paintBackdrop(ctx, scene) {
  skyGradient(ctx, PANEL_W, PANEL_H, scene.sky[0], scene.sky[1]);
  PAINTERS[scene.theme](ctx, rngFrom(scene.seed));
  grain(ctx, PANEL_W, PANEL_H, scene.seed * 3 + 5, 0.035);
  // soft inner vignette so panels read as printed postcards
  const v = ctx.createRadialGradient(PANEL_W / 2, PANEL_H / 2, PANEL_H * 0.42, PANEL_W / 2, PANEL_H / 2, PANEL_H * 0.86);
  v.addColorStop(0, 'rgba(0,0,0,0)');
  v.addColorStop(1, 'rgba(30,18,12,0.20)');
  ctx.fillStyle = v;
  ctx.fillRect(0, 0, PANEL_W, PANEL_H);
}
