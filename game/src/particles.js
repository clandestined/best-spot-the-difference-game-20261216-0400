// Twin Atlas particles: sparkle bursts on a find, drifting confetti on a
// clear, and the soft ring that answers a wrong guess. Pure canvas, pooled
// in one array, updated with the frame delta.

const parts = [];

export function burst(x, y, colors, n = 26, power = 190) {
  for (let i = 0; i < n; i++) {
    const a = Math.random() * Math.PI * 2;
    const sp = power * (0.35 + Math.random() * 0.85);
    parts.push({
      kind: 'spark', x, y,
      vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 60,
      life: 0, ttl: 0.55 + Math.random() * 0.5,
      size: 2 + Math.random() * 3.6,
      color: colors[i % colors.length], rot: Math.random() * 3,
    });
  }
}

export function confettiRain(w, colors, n = 130) {
  for (let i = 0; i < n; i++) {
    parts.push({
      kind: 'confetti',
      x: Math.random() * w, y: -20 - Math.random() * 220,
      vx: (Math.random() - 0.5) * 60, vy: 90 + Math.random() * 130,
      life: 0, ttl: 2.6 + Math.random() * 1.6,
      size: 5 + Math.random() * 6,
      color: colors[i % colors.length], rot: Math.random() * 3,
      spin: (Math.random() - 0.5) * 7,
    });
  }
}

export function missRing(x, y) {
  parts.push({ kind: 'ring', x, y, vx: 0, vy: 0, life: 0, ttl: 0.45, size: 8, color: '#e4572e', rot: 0 });
}

export function floatText(x, y, text, color = '#fff6e3') {
  parts.push({ kind: 'text', x, y, vx: 0, vy: -46, life: 0, ttl: 1.05, size: 21, color, rot: 0, text });
}

export function updateParticles(dt) {
  for (let i = parts.length - 1; i >= 0; i--) {
    const p = parts[i];
    p.life += dt;
    if (p.life >= p.ttl) { parts.splice(i, 1); continue; }
    if (p.kind === 'spark') {
      p.vy += 340 * dt;
      p.vx *= 0.985;
    } else if (p.kind === 'confetti') {
      p.rot += p.spin * dt;
      p.vx += Math.sin(p.life * 5 + p.rot) * 26 * dt;
    }
    p.x += p.vx * dt;
    p.y += p.vy * dt;
  }
}

export function drawParticles(ctx, onlyKinds = null) {
  for (const p of parts) {
    if (onlyKinds && !onlyKinds.includes(p.kind)) continue;
    const k = 1 - p.life / p.ttl;
    ctx.save();
    ctx.globalAlpha = Math.min(1, k * 1.6);
    if (p.kind === 'spark') {
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot + p.life * 6);
      ctx.fillStyle = p.color;
      const s = p.size * (0.5 + k * 0.7);
      ctx.beginPath();
      ctx.moveTo(0, -s * 1.7);
      ctx.lineTo(s * 0.45, -s * 0.45);
      ctx.lineTo(s * 1.7, 0);
      ctx.lineTo(s * 0.45, s * 0.45);
      ctx.lineTo(0, s * 1.7);
      ctx.lineTo(-s * 0.45, s * 0.45);
      ctx.lineTo(-s * 1.7, 0);
      ctx.lineTo(-s * 0.45, -s * 0.45);
      ctx.closePath();
      ctx.fill();
    } else if (p.kind === 'confetti') {
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.fillStyle = p.color;
      ctx.fillRect(-p.size / 2, -p.size / 4, p.size, p.size / 2);
    } else if (p.kind === 'ring') {
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size + (1 - k) * 34, 0, Math.PI * 2);
      ctx.strokeStyle = p.color;
      ctx.lineWidth = 3.4 * k + 0.6;
      ctx.stroke();
      const r = 9;
      ctx.beginPath();
      ctx.moveTo(p.x - r, p.y - r);
      ctx.lineTo(p.x + r, p.y + r);
      ctx.moveTo(p.x + r, p.y - r);
      ctx.lineTo(p.x - r, p.y + r);
      ctx.lineWidth = 3.4;
      ctx.lineCap = 'round';
      ctx.stroke();
    } else if (p.kind === 'text') {
      ctx.font = `800 ${p.size}px Georgia, 'Times New Roman', serif`;
      ctx.textAlign = 'center';
      ctx.lineWidth = 4;
      ctx.strokeStyle = 'rgba(46,32,24,0.75)';
      ctx.strokeText(p.text, p.x, p.y);
      ctx.fillStyle = p.color;
      ctx.fillText(p.text, p.x, p.y);
    }
    ctx.restore();
  }
}

export function clearParticles() { parts.length = 0; }
