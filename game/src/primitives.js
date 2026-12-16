// Twin Atlas drawing primitives: every shape the twin worlds are built from.
// All art is procedural canvas work, so both panels render from one source
// and a difference is exactly one deliberate variant, never a redraw accident.

export function rngFrom(seed) {
  let s = seed >>> 0;
  return function next() {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

export function rr(ctx, x, y, w, h, r) {
  const rad = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.arcTo(x + w, y, x + w, y + h, rad);
  ctx.arcTo(x + w, y + h, x, y + h, rad);
  ctx.arcTo(x, y + h, x, y, rad);
  ctx.arcTo(x, y, x + w, y, rad);
  ctx.closePath();
}

export function circle(ctx, x, y, r, fill) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fillStyle = fill;
  ctx.fill();
}

export function ellipse(ctx, x, y, rx, ry, fill, rot = 0) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2);
  ctx.fillStyle = fill;
  ctx.fill();
}

export function poly(ctx, pts, fill) {
  ctx.beginPath();
  ctx.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
}

export function line(ctx, x1, y1, x2, y2, stroke, width = 2) {
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.strokeStyle = stroke;
  ctx.lineWidth = width;
  ctx.lineCap = 'round';
  ctx.stroke();
}

export function skyGradient(ctx, w, h, top, bottom) {
  const g = ctx.createLinearGradient(0, 0, 0, h);
  g.addColorStop(0, top);
  g.addColorStop(1, bottom);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);
}

export function glowDisc(ctx, x, y, r, core, halo) {
  const g = ctx.createRadialGradient(x, y, r * 0.2, x, y, r * 3.2);
  g.addColorStop(0, halo);
  g.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = g;
  ctx.fillRect(x - r * 3.2, y - r * 3.2, r * 6.4, r * 6.4);
  circle(ctx, x, y, r, core);
}

export function cloud(ctx, x, y, s, fill) {
  ctx.fillStyle = fill;
  for (const [dx, dy, r] of [[0, 0, 22], [24, 4, 17], [-25, 5, 15], [8, -9, 16]]) {
    ctx.beginPath();
    ctx.arc(x + dx * s, y + dy * s, r * s, 0, Math.PI * 2);
    ctx.fill();
  }
  rr(ctx, x - 38 * s, y, 76 * s, 14 * s, 7 * s);
  ctx.fill();
}

export function star4(ctx, x, y, r, fill) {
  poly(ctx, [[x, y - r], [x + r * 0.28, y - r * 0.28], [x + r, y], [x + r * 0.28, y + r * 0.28],
    [x, y + r], [x - r * 0.28, y + r * 0.28], [x - r, y], [x - r * 0.28, y - r * 0.28]], fill);
}

export function bird(ctx, x, y, s, stroke) {
  ctx.beginPath();
  ctx.arc(x - 7 * s, y, 7 * s, Math.PI * 1.08, Math.PI * 1.92);
  ctx.arc(x + 7 * s, y, 7 * s, Math.PI * 1.08, Math.PI * 1.92);
  ctx.strokeStyle = stroke;
  ctx.lineWidth = 2.2 * s;
  ctx.lineCap = 'round';
  ctx.stroke();
}

export function pine(ctx, x, y, s, trunk, leaf, snow) {
  ctx.fillStyle = trunk;
  ctx.fillRect(x - 3 * s, y - 16 * s, 6 * s, 16 * s);
  for (let i = 0; i < 3; i++) {
    const w = (30 - i * 7) * s;
    const top = y - (62 - i * 16) * s;
    poly(ctx, [[x - w / 2, top + 30 * s], [x + w / 2, top + 30 * s], [x, top]], leaf);
    if (snow) poly(ctx, [[x - w * 0.22, top + 13 * s], [x + w * 0.22, top + 13 * s], [x, top]], snow);
  }
}

export function roundTree(ctx, x, y, s, trunk, leaf, fruit) {
  ctx.fillStyle = trunk;
  ctx.fillRect(x - 4 * s, y - 34 * s, 8 * s, 34 * s);
  line(ctx, x, y - 26 * s, x - 18 * s, y - 44 * s, trunk, 5 * s);
  line(ctx, x, y - 30 * s, x + 18 * s, y - 48 * s, trunk, 5 * s);
  for (const [dx, dy, r] of [[0, -62, 30], [-24, -46, 21], [24, -46, 21], [0, -40, 24]]) {
    circle(ctx, x + dx * s, y + dy * s, r * s, leaf);
  }
  if (fruit) {
    const rng = rngFrom(Math.floor(x * 7 + y));
    for (let i = 0; i < 9; i++) {
      circle(ctx, x + (rng() - 0.5) * 52 * s, y - (38 + rng() * 42) * s, 3.4 * s, fruit);
    }
  }
}

export function house(ctx, x, y, w, h, wall, roof, trim) {
  ctx.fillStyle = wall;
  ctx.fillRect(x, y - h, w, h);
  poly(ctx, [[x - 8, y - h], [x + w + 8, y - h], [x + w / 2, y - h - w * 0.42]], roof);
  ctx.fillStyle = trim;
  ctx.fillRect(x + w / 2 - 9, y - 30, 18, 30);
  circle(ctx, x + w / 2 + 5, y - 15, 2, '#3a2a1c');
}

export function litWindow(ctx, x, y, w, h, lit, frame = '#4a3423') {
  ctx.fillStyle = frame;
  ctx.fillRect(x - 2, y - 2, w + 4, h + 4);
  ctx.fillStyle = lit ? '#ffd97a' : '#2c3a4a';
  ctx.fillRect(x, y, w, h);
  line(ctx, x + w / 2, y, x + w / 2, y + h, frame, 2);
  line(ctx, x, y + h / 2, x + w, y + h / 2, frame, 2);
  if (lit) {
    ctx.fillStyle = 'rgba(255,220,140,0.20)';
    ctx.fillRect(x - 6, y - 6, w + 12, h + 12);
  }
}

export function lantern(ctx, x, y, s, color, lit = true) {
  line(ctx, x, y - 20 * s, x, y - 10 * s, 'rgba(40,26,18,0.8)', 1.6);
  ellipse(ctx, x, y, 11 * s, 13 * s, color);
  ctx.strokeStyle = 'rgba(60,30,20,0.35)';
  ctx.lineWidth = 1.2;
  for (const k of [-0.55, 0, 0.55]) {
    ctx.beginPath();
    ctx.ellipse(x, y, Math.abs(k) * 11 * s + 1, 13 * s, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.fillStyle = '#5a3a22';
  ctx.fillRect(x - 5 * s, y - 15 * s, 10 * s, 4 * s);
  ctx.fillRect(x - 5 * s, y + 11 * s, 10 * s, 4 * s);
  line(ctx, x, y + 15 * s, x, y + 23 * s, '#c94f3d', 2);
  if (lit) {
    const g = ctx.createRadialGradient(x, y, 2, x, y, 30 * s);
    g.addColorStop(0, 'rgba(255,214,130,0.45)');
    g.addColorStop(1, 'rgba(255,214,130,0)');
    ctx.fillStyle = g;
    ctx.fillRect(x - 30 * s, y - 30 * s, 60 * s, 60 * s);
  }
}

export function pennant(ctx, x, y, s, color, dir = 1) {
  line(ctx, x, y - 26 * s, x, y + 14 * s, '#5a4030', 3 * s);
  poly(ctx, [[x, y - 26 * s], [x + 30 * s * dir, y - 18 * s], [x, y - 9 * s]], color);
  circle(ctx, x, y - 28 * s, 3 * s, '#e8b84b');
}

export function boat(ctx, x, y, s, hull, sail, stripe) {
  line(ctx, x, y - 58 * s, x, y - 6 * s, '#5a4030', 3.4 * s);
  poly(ctx, [[x + 3 * s, y - 56 * s], [x + 3 * s, y - 12 * s], [x + 34 * s, y - 12 * s]], sail);
  poly(ctx, [[x - 3 * s, y - 50 * s], [x - 3 * s, y - 12 * s], [x - 26 * s, y - 12 * s]], stripe || sail);
  poly(ctx, [[x - 38 * s, y - 8 * s], [x + 40 * s, y - 8 * s], [x + 28 * s, y + 9 * s], [x - 26 * s, y + 9 * s]], hull);
  ctx.fillStyle = 'rgba(255,255,255,0.75)';
  ctx.fillRect(x - 38 * s, y - 11 * s, 78 * s, 3.4 * s);
}

export function balloon(ctx, x, y, s, color, stripe) {
  ellipse(ctx, x, y, 17 * s, 21 * s, color);
  ctx.beginPath();
  ctx.ellipse(x, y, 7 * s, 21 * s, 0, 0, Math.PI * 2);
  ctx.fillStyle = stripe || 'rgba(255,255,255,0.55)';
  ctx.fill();
  poly(ctx, [[x - 4 * s, y + 20 * s], [x + 4 * s, y + 20 * s], [x, y + 27 * s]], color);
  ctx.beginPath();
  ctx.moveTo(x, y + 27 * s);
  ctx.quadraticCurveTo(x + 6 * s, y + 38 * s, x - 2 * s, y + 50 * s);
  ctx.strokeStyle = 'rgba(70,50,35,0.8)';
  ctx.lineWidth = 1.4;
  ctx.stroke();
}

export function fish(ctx, x, y, s, color, dir = 1) {
  ellipse(ctx, x, y, 20 * s, 10 * s, color);
  poly(ctx, [[x - 18 * s * dir, y], [x - 32 * s * dir, y - 11 * s], [x - 32 * s * dir, y + 11 * s]], color);
  poly(ctx, [[x - 2 * s, y - 8 * s], [x + 8 * s, y - 16 * s], [x + 10 * s, y - 6 * s]], color);
  circle(ctx, x + 11 * s * dir, y - 2 * s, 2.6 * s, '#17303a');
  ctx.beginPath();
  ctx.arc(x + 4 * s * dir, y, 8 * s, -1.1, 1.1);
  ctx.strokeStyle = 'rgba(255,255,255,0.6)';
  ctx.lineWidth = 2;
  ctx.stroke();
}

export function flower(ctx, x, y, s, petal, center = '#f6c453') {
  line(ctx, x, y, x, y - 16 * s, '#3f7a3a', 2.4 * s);
  ellipse(ctx, x - 6 * s, y - 8 * s, 6 * s, 3 * s, '#4c8a44', -0.6);
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2 - Math.PI / 2;
    circle(ctx, x + Math.cos(a) * 7 * s, y - 20 * s + Math.sin(a) * 7 * s, 5.4 * s, petal);
  }
  circle(ctx, x, y - 20 * s, 4.4 * s, center);
}

export function signBoard(ctx, x, y, s, board, mark) {
  ctx.fillStyle = '#6b4a2f';
  ctx.fillRect(x - 3 * s, y, 6 * s, 34 * s);
  rr(ctx, x - 26 * s, y - 34 * s, 52 * s, 34 * s, 6 * s);
  ctx.fillStyle = board;
  ctx.fill();
  ctx.strokeStyle = 'rgba(70,45,25,0.8)';
  ctx.lineWidth = 2.4;
  ctx.stroke();
  const cy = y - 17 * s;
  if (mark === 'arrow-r' || mark === 'arrow-l') {
    const d = mark === 'arrow-r' ? 1 : -1;
    line(ctx, x - 13 * s * d, cy, x + 10 * s * d, cy, '#fff6e3', 5 * s);
    poly(ctx, [[x + 18 * s * d, cy], [x + 6 * s * d, cy - 8 * s], [x + 6 * s * d, cy + 8 * s]], '#fff6e3');
  } else if (mark === 'diamond') {
    poly(ctx, [[x, cy - 11 * s], [x + 11 * s, cy], [x, cy + 11 * s], [x - 11 * s, cy]], '#fff6e3');
  } else if (mark === 'moon') {
    circle(ctx, x, cy, 11 * s, '#fff6e3');
    circle(ctx, x + 6 * s, cy - 3 * s, 9 * s, board);
  } else if (mark === 'wave') {
    ctx.beginPath();
    for (let i = 0; i <= 24; i++) {
      const px = x - 16 * s + (i / 24) * 32 * s;
      const py = cy + Math.sin(i / 3.8) * 5 * s;
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.strokeStyle = '#fff6e3';
    ctx.lineWidth = 4 * s;
    ctx.stroke();
  } else {
    circle(ctx, x, cy, 9 * s, '#fff6e3');
  }
}

export function clockFace(ctx, x, y, r, hourAngle, minuteAngle) {
  circle(ctx, x, y, r + 4, '#5a4030');
  circle(ctx, x, y, r, '#fff6e3');
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    line(ctx, x + Math.sin(a) * (r - 5), y - Math.cos(a) * (r - 5),
      x + Math.sin(a) * (r - 2), y - Math.cos(a) * (r - 2), '#5a4030', 2);
  }
  line(ctx, x, y, x + Math.sin(hourAngle) * r * 0.52, y - Math.cos(hourAngle) * r * 0.52, '#33302a', 4);
  line(ctx, x, y, x + Math.sin(minuteAngle) * r * 0.78, y - Math.cos(minuteAngle) * r * 0.78, '#c94f3d', 3);
  circle(ctx, x, y, 3.4, '#33302a');
}

export function catSilhouette(ctx, x, y, s, color) {
  ellipse(ctx, x, y - 12 * s, 13 * s, 15 * s, color);
  circle(ctx, x, y - 34 * s, 11 * s, color);
  poly(ctx, [[x - 10 * s, y - 40 * s], [x - 3 * s, y - 40 * s], [x - 9 * s, y - 52 * s]], color);
  poly(ctx, [[x + 3 * s, y - 40 * s], [x + 10 * s, y - 40 * s], [x + 9 * s, y - 52 * s]], color);
  ctx.beginPath();
  ctx.moveTo(x + 12 * s, y - 4 * s);
  ctx.quadraticCurveTo(x + 28 * s, y - 6 * s, x + 26 * s, y - 24 * s);
  ctx.strokeStyle = color;
  ctx.lineWidth = 5 * s;
  ctx.lineCap = 'round';
  ctx.stroke();
  circle(ctx, x - 4 * s, y - 35 * s, 1.8 * s, '#ffd97a');
  circle(ctx, x + 4 * s, y - 35 * s, 1.8 * s, '#ffd97a');
}

export function kite(ctx, x, y, s, color, stripe) {
  poly(ctx, [[x, y - 30 * s], [x + 20 * s, y], [x, y + 38 * s], [x - 20 * s, y]], color);
  poly(ctx, [[x, y - 30 * s], [x + 20 * s, y], [x, y]], stripe);
  line(ctx, x - 20 * s, y, x + 20 * s, y, 'rgba(70,45,25,0.55)', 1.6);
  ctx.beginPath();
  ctx.moveTo(x, y + 38 * s);
  ctx.quadraticCurveTo(x - 14 * s, y + 58 * s, x + 4 * s, y + 78 * s);
  ctx.strokeStyle = 'rgba(70,45,25,0.8)';
  ctx.lineWidth = 1.6;
  ctx.stroke();
  for (let i = 0; i < 3; i++) {
    const bx = x - 8 * s + i * 6 * s;
    const by = y + (48 + i * 12) * s;
    poly(ctx, [[bx - 6 * s, by], [bx + 6 * s, by], [bx, by + 7 * s]], i % 2 ? stripe : color);
  }
}

export function umbrella(ctx, x, y, s, color, stripe) {
  ctx.beginPath();
  ctx.arc(x, y, 34 * s, Math.PI, 0);
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(x, y - 34 * s);
  ctx.quadraticCurveTo(x + 12 * s, y - 18 * s, x + 12 * s, y);
  ctx.lineTo(x - 12 * s, y);
  ctx.quadraticCurveTo(x - 12 * s, y - 18 * s, x, y - 34 * s);
  ctx.fillStyle = stripe;
  ctx.fill();
  line(ctx, x, y - 36 * s, x, y + 34 * s, '#6b4a2f', 3.4 * s);
}

export function jar(ctx, x, y, s, color, lid) {
  rr(ctx, x - 13 * s, y - 30 * s, 26 * s, 32 * s, 7 * s);
  ctx.fillStyle = color;
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.35)';
  ctx.fillRect(x - 9 * s, y - 26 * s, 6 * s, 22 * s);
  rr(ctx, x - 14 * s, y - 38 * s, 28 * s, 9 * s, 4 * s);
  ctx.fillStyle = lid;
  ctx.fill();
}

export function mushroom(ctx, x, y, s, cap, spots) {
  ctx.fillStyle = '#f3e5cf';
  ctx.fillRect(x - 6 * s, y - 18 * s, 12 * s, 18 * s);
  ctx.beginPath();
  ctx.arc(x, y - 16 * s, 22 * s, Math.PI, 0);
  ctx.closePath();
  ctx.fillStyle = cap;
  ctx.fill();
  const rng = rngFrom(Math.floor(x * 3 + spots * 17));
  for (let i = 0; i < spots; i++) {
    circle(ctx, x + (rng() - 0.5) * 30 * s, y - (20 + rng() * 13) * s, 3.2 * s, '#fff6e3');
  }
}

export function planet(ctx, x, y, r, body, ring) {
  if (ring) {
    ctx.beginPath();
    ctx.ellipse(x, y, r * 1.85, r * 0.52, -0.28, 0, Math.PI * 2);
    ctx.strokeStyle = ring;
    ctx.lineWidth = r * 0.34;
    ctx.stroke();
  }
  circle(ctx, x, y, r, body);
  ctx.save();
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.clip();
  ctx.fillStyle = 'rgba(255,255,255,0.28)';
  ctx.fillRect(x - r, y - r * 0.45, r * 2, r * 0.3);
  ctx.fillRect(x - r, y + r * 0.18, r * 2, r * 0.22);
  ctx.restore();
  if (ring) {
    ctx.beginPath();
    ctx.ellipse(x, y, r * 1.85, r * 0.52, -0.28, 0.15, Math.PI - 0.15);
    ctx.strokeStyle = ring;
    ctx.lineWidth = r * 0.34;
    ctx.stroke();
  }
}

export function awning(ctx, x, y, w, s, colorA, colorB) {
  const stripes = 7;
  for (let i = 0; i < stripes; i++) {
    ctx.fillStyle = i % 2 ? colorB : colorA;
    const sx = x + (i / stripes) * w;
    ctx.beginPath();
    ctx.moveTo(sx, y);
    ctx.lineTo(sx + w / stripes, y);
    ctx.lineTo(sx + w / stripes - 4 * s, y + 22 * s);
    ctx.arc(sx + w / stripes / 2 - 2 * s, y + 22 * s, w / stripes / 2, 0, Math.PI);
    ctx.lineTo(sx - 4 * s, y + 22 * s);
    ctx.closePath();
    ctx.fill();
  }
}

export function bunting(ctx, x1, y1, x2, y2, sag, colors) {
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.quadraticCurveTo((x1 + x2) / 2, Math.max(y1, y2) + sag, x2, y2);
  ctx.strokeStyle = 'rgba(60,40,28,0.75)';
  ctx.lineWidth = 2;
  ctx.stroke();
  const n = 9;
  for (let i = 1; i < n; i++) {
    const t = i / n;
    const px = (1 - t) * (1 - t) * x1 + 2 * (1 - t) * t * ((x1 + x2) / 2) + t * t * x2;
    const py = (1 - t) * (1 - t) * y1 + 2 * (1 - t) * t * (Math.max(y1, y2) + sag) + t * t * y2;
    poly(ctx, [[px - 9, py], [px + 9, py], [px, py + 20]], colors[i % colors.length]);
  }
}

export function grain(ctx, w, h, seed, alpha = 0.05) {
  const rng = rngFrom(seed);
  ctx.fillStyle = `rgba(255,250,235,${alpha})`;
  for (let i = 0; i < 260; i++) ctx.fillRect(rng() * w, rng() * h, 1.6, 1.6);
  ctx.fillStyle = `rgba(40,26,18,${alpha * 0.8})`;
  for (let i = 0; i < 200; i++) ctx.fillRect(rng() * w, rng() * h, 1.4, 1.4);
}
