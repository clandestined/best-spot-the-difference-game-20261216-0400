// Difference variants: each kind knows how to draw both of its states at a
// panel position. The backdrop never draws these spots, so the only thing
// that can differ between the twin panels is a declared difference.

import {
  circle, ellipse, poly, line, star4, bird, lantern, pennant, balloon, fish,
  flower, signBoard, clockFace, catSilhouette, kite, umbrella, jar, mushroom,
  planet, awning, litWindow, cloud, rr,
} from './primitives.js';

function drawKind(ctx, kind, x, y, v, t) {
  switch (kind) {
    case 'birds': {
      const spots = [[-26, 6, 1], [4, -8, 1.15], [0, 4, 0.9], [28, 14, 0.8]];
      for (let i = 0; i < v; i++) bird(ctx, x + spots[i][0], y + spots[i][1], spots[i][2], 'rgba(52,40,34,0.85)');
      break;
    }
    case 'balloon': balloon(ctx, x, y, 1, v); break;
    case 'sail': {
      line(ctx, x, y - 62, x, y + 26, '#5a4030', 4);
      poly(ctx, [[x + 4, y - 60], [x + 4, y + 16], [x + 46, y + 16]], v);
      poly(ctx, [[x - 4, y - 52], [x - 4, y + 16], [x - 34, y + 16]], '#f6e7c8');
      poly(ctx, [[x - 48, y + 20], [x + 52, y + 20], [x + 38, y + 42], [x - 34, y + 42]], '#7a3b2e');
      ctx.fillStyle = 'rgba(255,255,255,0.8)';
      ctx.fillRect(x - 48, y + 17, 100, 4);
      break;
    }
    case 'flag': pennant(ctx, x - 14, y, 1.15, v, 1); break;
    case 'tentflag': pennant(ctx, x - 12, y, 0.95, v, 1); break;
    case 'buoy': {
      poly(ctx, [[x - 16, y + 18], [x + 16, y + 18], [x + 9, y - 12], [x - 9, y - 12]], v);
      ctx.fillStyle = '#fff6e3';
      ctx.fillRect(x - 13, y + 2, 26, 7);
      circle(ctx, x, y - 18, 6, '#ffd97a');
      ellipse(ctx, x, y + 24, 26, 5, 'rgba(255,255,255,0.4)');
      break;
    }
    case 'fish': fish(ctx, x, y, 1.1, v[0], v[1]); break;
    case 'sign': signBoard(ctx, x, y + 16, 1, '#8a5f3a', v); break;
    case 'lantern': lantern(ctx, x, y, 1.15, v); break;
    case 'awning': awning(ctx, x - 78, y - 18, 156, 1, v, '#f6e7c8'); break;
    case 'jar': jar(ctx, x, y + 20, 1.1, v, '#5a4030'); break;
    case 'cat': if (v) { catSilhouette(ctx, x, y + 26, 1, '#191222'); circle(ctx, x, y - 4, 4, '#e8b84b'); } break;
    case 'flower': flower(ctx, x, y + 22, 1.15, v); break;
    case 'moon': {
      const off = document.createElement('canvas');
      off.width = off.height = 64;
      const g = off.getContext('2d');
      circle(g, 32, 32, 26, '#f6e7c8');
      g.globalCompositeOperation = 'destination-out';
      circle(g, 32 + 13 * v, 26, 22, '#000');
      ctx.drawImage(off, x - 32, y - 32);
      star4(ctx, x - 38 * v, y + 18, 7, '#ffe9a8');
      break;
    }
    case 'fireflies': {
      const spots = [[-20, 6], [-6, -12], [10, 2], [20, -12], [2, 14]];
      for (let i = 0; i < v; i++) {
        const fx = x + spots[i][0];
        const fy = y + spots[i][1];
        const g = ctx.createRadialGradient(fx, fy, 1, fx, fy, 10);
        g.addColorStop(0, 'rgba(255,233,168,0.95)');
        g.addColorStop(1, 'rgba(255,233,168,0)');
        ctx.fillStyle = g;
        ctx.fillRect(fx - 10, fy - 10, 20, 20);
        circle(ctx, fx, fy, 3, '#ffe9a8');
      }
      break;
    }
    case 'cratecount': {
      ctx.fillStyle = '#96683a';
      ctx.fillRect(x - 30, y - 6, 60, 30);
      ctx.strokeStyle = 'rgba(70,45,25,0.65)';
      ctx.lineWidth = 2;
      ctx.strokeRect(x - 30, y - 6, 60, 30);
      line(ctx, x - 30, y + 9, x + 30, y + 9, 'rgba(70,45,25,0.5)', 2);
      for (let i = 0; i < v; i++) {
        circle(ctx, x - 20 + i * 10, y - 10 - (i % 2) * 4, 6.4, i % 2 ? '#c94f3d' : '#e4572e');
      }
      break;
    }
    case 'constellation': {
      const pts = [[-28, 14], [-12, -8], [4, 6], [18, -16], [30, 10]];
      ctx.strokeStyle = 'rgba(255,233,168,0.75)';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      for (let i = 0; i < v; i++) {
        if (i === 0) ctx.moveTo(x + pts[i][0], y + pts[i][1]);
        else ctx.lineTo(x + pts[i][0], y + pts[i][1]);
      }
      ctx.stroke();
      for (let i = 0; i < v; i++) star4(ctx, x + pts[i][0], y + pts[i][1], 8, '#ffe9a8');
      break;
    }
    case 'rune': {
      ctx.fillStyle = '#7d7468';
      rr(ctx, x - 20, y - 34, 40, 62, 14);
      ctx.fill();
      ctx.strokeStyle = 'rgba(60,50,40,0.7)';
      ctx.lineWidth = 2.4;
      ctx.stroke();
      if (v === 'diamond') {
        poly(ctx, [[x, y - 20], [x + 12, y - 4], [x, y + 12], [x - 12, y - 4]], '#ffd94d');
      } else {
        circle(ctx, x, y - 4, 12, '#ffd94d');
        circle(ctx, x + 6, y - 8, 10, '#7d7468');
      }
      break;
    }
    case 'star': if (v) star4(ctx, x, y, 13, v); break;
    case 'window': litWindow(ctx, x - 13, y - 16, 26, 32, !!v); break;
    case 'clock': {
      const [h, m] = v;
      clockFace(ctx, x, y, 27, ((h % 12) + m / 60) / 12 * Math.PI * 2, m / 60 * Math.PI * 2);
      break;
    }
    case 'snowman': {
      circle(ctx, x, y + 22, 24, '#f4f9fc');
      circle(ctx, x, y - 12, 16, '#f4f9fc');
      circle(ctx, x - 5, y - 16, 2.4, '#26303a');
      circle(ctx, x + 5, y - 16, 2.4, '#26303a');
      poly(ctx, [[x, y - 12], [x + 18, y - 9], [x, y - 6]], '#e2703a');
      ctx.fillStyle = v;
      rr(ctx, x - 15, y - 2, 30, 9, 4); ctx.fill();
      rr(ctx, x + 6, y + 4, 10, 24, 4); ctx.fill();
      line(ctx, x - 20, y + 12, x - 40, y - 6, '#6e4a2f', 4);
      line(ctx, x + 20, y + 12, x + 40, y - 2, '#6e4a2f', 4);
      circle(ctx, x, y + 16, 2.6, '#26303a');
      circle(ctx, x, y + 27, 2.6, '#26303a');
      break;
    }
    case 'kite': kite(ctx, x, y, 1, v, '#f6e7c8'); break;
    case 'cactusflower': flower(ctx, x, y + 14, 1, v, '#f6c453'); break;
    case 'footprints': {
      for (let i = 0; i < v; i++) {
        ellipse(ctx, x - 44 + i * 22, y + (i % 2 ? 8 : -6), 8, 4.6, 'rgba(150,100,50,0.65)', 0.5);
      }
      break;
    }
    case 'umbrella': umbrella(ctx, x, y, 1, v, '#f6e7c8'); break;
    case 'cloudpuff': if (v) cloud(ctx, x, y, 0.62, 'rgba(255,250,238,0.95)'); break;
    case 'bubbles': {
      const ys = [24, 8, -22, 16, -4, -14];
      for (let i = 0; i < v; i++) {
        const bx = x + Math.sin(i * 2.4) * 16;
        const by = y + ys[i];
        ctx.beginPath();
        ctx.arc(bx, by, 4 + (i % 3) * 2.4, 0, Math.PI * 2);
        ctx.strokeStyle = 'rgba(225,248,255,0.9)';
        ctx.lineWidth = 1.8;
        ctx.stroke();
        circle(ctx, bx - 2, by - 2, 1.6, 'rgba(255,255,255,0.9)');
      }
      break;
    }
    case 'coral': {
      for (let i = -3; i <= 3; i++) {
        ctx.beginPath();
        ctx.moveTo(x, y + 34);
        ctx.quadraticCurveTo(x + i * 10, y + 2, x + i * 16, y - 26 + Math.abs(i) * 5);
        ctx.strokeStyle = v;
        ctx.lineWidth = 8;
        ctx.lineCap = 'round';
        ctx.stroke();
        circle(ctx, x + i * 16, y - 28 + Math.abs(i) * 5, 5.4, v);
      }
      break;
    }
    case 'turtle': {
      if (!v) break;
      ellipse(ctx, x, y, 38, 24, '#4c8a6e');
      ellipse(ctx, x, y - 4, 30, 18, '#5da07e');
      ctx.strokeStyle = 'rgba(30,70,50,0.55)';
      ctx.lineWidth = 2;
      for (const dx of [-18, 0, 18]) {
        ctx.beginPath();
        ctx.ellipse(x + dx, y - 4, 11, 15, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
      circle(ctx, x + 44, y - 6, 10, '#7fb069');
      circle(ctx, x + 47, y - 9, 2.2, '#17303a');
      ellipse(ctx, x - 30, y + 22, 14, 7, '#5da07e', 0.7);
      ellipse(ctx, x + 28, y + 22, 14, 7, '#5da07e', -0.7);
      break;
    }
    case 'shell': {
      ctx.beginPath();
      ctx.arc(x, y + 10, 24, Math.PI, 0);
      ctx.closePath();
      ctx.fillStyle = v;
      ctx.fill();
      ctx.strokeStyle = 'rgba(150,100,80,0.6)';
      ctx.lineWidth = 2;
      for (let i = -2; i <= 2; i++) line(ctx, x, y + 10, x + i * 11, y - 12 + Math.abs(i) * 4, 'rgba(150,100,80,0.6)', 2);
      break;
    }
    case 'starfish': {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(0.4);
      for (let i = 0; i < 5; i++) {
        const a = (i / 5) * Math.PI * 2 - Math.PI / 2;
        ellipse(ctx, Math.cos(a) * 15, Math.sin(a) * 15, 15, 7.5, v, a);
      }
      circle(ctx, 0, 0, 10, v);
      for (let i = 0; i < 5; i++) {
        const a = (i / 5) * Math.PI * 2 - Math.PI / 2;
        circle(ctx, Math.cos(a) * 17, Math.sin(a) * 17, 2.2, 'rgba(255,246,227,0.8)');
      }
      ctx.restore();
      break;
    }
    case 'crab': {
      if (!v) break;
      ellipse(ctx, x, y, 22, 14, '#e4572e');
      circle(ctx, x - 7, y - 15, 3.4, '#e4572e');
      circle(ctx, x + 7, y - 15, 3.4, '#e4572e');
      circle(ctx, x - 7, y - 16, 1.8, '#26303a');
      circle(ctx, x + 7, y - 16, 1.8, '#26303a');
      circle(ctx, x - 30, y - 8, 10, '#e4572e');
      circle(ctx, x + 30, y - 8, 10, '#e4572e');
      for (const s of [-1, 1]) for (let i = 0; i < 3; i++) {
        line(ctx, x + s * 18, y + 6 + i * 4, x + s * 34, y + 14 + i * 5, '#c94f3d', 3.4);
      }
      break;
    }
    case 'seahorse': {
      ctx.beginPath();
      ctx.moveTo(x + 8, y - 30);
      ctx.quadraticCurveTo(x + 24, y - 22, x + 14, y - 8);
      ctx.quadraticCurveTo(x - 8, y + 2, x + 2, y + 20);
      ctx.quadraticCurveTo(x + 12, y + 36, x - 8, y + 34);
      ctx.strokeStyle = v;
      ctx.lineWidth = 11;
      ctx.lineCap = 'round';
      ctx.stroke();
      poly(ctx, [[x + 8, y - 34], [x + 26, y - 28], [x + 10, y - 20]], v);
      circle(ctx, x + 12, y - 27, 2.4, '#17303a');
      poly(ctx, [[x - 4, y - 6], [x - 20, y - 16], [x - 16, y + 2]], v);
      break;
    }
    case 'fruitcluster': {
      const spots = [[-24, -10], [0, -22], [24, -8], [-12, 12], [14, 14], [0, 2]];
      for (let i = 0; i < v; i++) {
        circle(ctx, x + spots[i][0], y + spots[i][1], 9, i % 2 ? '#c94f3d' : '#e4572e');
        ellipse(ctx, x + spots[i][0] + 5, y + spots[i][1] - 9, 6, 3.4, '#4c8a44', -0.6);
        circle(ctx, x + spots[i][0] - 3, y + spots[i][1] - 3, 2.6, 'rgba(255,255,255,0.55)');
      }
      break;
    }
    case 'mushroom': mushroom(ctx, x, y + 22, 1.05, '#c94f3d', v); break;
    case 'comet': {
      if (!v) break;
      const hx = x + 26;
      const hy = y - 12;
      const g = ctx.createLinearGradient(hx, hy, x - 36, y + 16);
      g.addColorStop(0, 'rgba(255,240,200,0.95)');
      g.addColorStop(1, 'rgba(255,240,200,0)');
      ctx.strokeStyle = g;
      ctx.lineWidth = 9;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(hx, hy);
      ctx.lineTo(x - 36, y + 16);
      ctx.stroke();
      star4(ctx, hx, hy, 14, '#fff3cf');
      break;
    }
    case 'planet': planet(ctx, x, y, 26, '#d98e63', v || null); break;
    case 'telescope': {
      line(ctx, x, y + 28, x - 24, y + 72, '#8a6a52', 5);
      line(ctx, x, y + 28, x + 26, y + 72, '#8a6a52', 5);
      line(ctx, x, y + 28, x + 2, y + 74, '#8a6a52', 5);
      ctx.save();
      ctx.translate(x, y + 20);
      ctx.rotate(v);
      rr(ctx, -12, -52, 24, 66, 9);
      ctx.fillStyle = '#b57f47';
      ctx.fill();
      ctx.fillStyle = '#8a5f3a';
      ctx.fillRect(-12, -34, 24, 8);
      ctx.fillRect(-12, -6, 24, 8);
      ellipse(ctx, 0, -52, 12, 5, '#9fd8ef');
      ctx.restore();
      break;
    }
    case 'waterfall': {
      // mossy outlet ledge on the cliff edge
      ellipse(ctx, x, y - 34, 34, 9, '#5c9a4e');
      for (let i = 0; i < v; i++) {
        const sx = x - (v - 1) * 6 + i * 12;
        const g = ctx.createLinearGradient(0, y - 32, 0, y + 36);
        g.addColorStop(0, 'rgba(46,160,190,0.98)');
        g.addColorStop(0.75, 'rgba(120,205,230,0.92)');
        g.addColorStop(1, 'rgba(255,255,255,0.85)');
        ctx.fillStyle = g;
        rr(ctx, sx - 5, y - 32, 10, 68, 5);
        ctx.fill();
        line(ctx, sx - 2, y - 26, sx - 2, y + 28, 'rgba(255,255,255,0.85)', 2.2);
      }
      ellipse(ctx, x, y + 40, 44, 9, 'rgba(255,255,255,0.9)');
      ellipse(ctx, x - 18, y + 34, 16, 6, 'rgba(255,255,255,0.8)');
      ellipse(ctx, x + 20, y + 35, 14, 6, 'rgba(255,255,255,0.8)');
      break;
    }
    case 'sundial': {
      // brass sundial on a stone pedestal; the shadow flips side
      ctx.fillStyle = '#8a7a68';
      rr(ctx, x - 8, y + 8, 16, 28, 4);
      ctx.fill();
      ellipse(ctx, x, y + 4, 31, 12, '#d9c9a8');
      ellipse(ctx, x, y + 2, 31, 12, '#e8dcc0');
      ctx.strokeStyle = 'rgba(90,64,48,0.7)';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.ellipse(x, y + 2, 31, 12, 0, 0, Math.PI * 2);
      ctx.stroke();
      for (let i = -3; i <= 3; i++) {
        line(ctx, x + i * 8, y - 2, x + i * 9, y + 6, 'rgba(90,64,48,0.55)', 1.6);
      }
      poly(ctx, [[x, y + 2], [x + 16 * v, y + 8], [x, y - 16]], '#b57f47');
      line(ctx, x, y + 2, x + 24 * v, y + 10, 'rgba(46,32,24,0.55)', 4);
      circle(ctx, x, y + 2, 3, '#8a5f3a');
      break;
    }
    default: circle(ctx, x, y, 12, '#e4572e');
  }
}

// Draw every difference of a scene for one panel side (0 = left, 1 = right).
export function drawDifferences(ctx, scene, side, t) {
  for (const d of scene.diffs) {
    const [x, y, , kind, a, b] = d;
    drawKind(ctx, kind, x, y, side === 0 ? a : b, t);
  }
}
