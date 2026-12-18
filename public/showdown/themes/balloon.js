import { makeRng } from '../fx.js';

export default {
  id: "balloon",
  name: "Balloon to the Cactus",
  bg: "#f8d8b0",
  laneBg: "#fff4e6",
  laneAlt: "#fde9d2",
  ink: "#3a1f0b",
  limitColor: "#15803d",
  hazardBg: "#14532d",
  hazardLabel: "CACTUS POP",
  tokenColor: "#e11d48",
  winnerColor: "#a7ff9c",
  bustColor: "#ff6831",
  shape: "balloon",
  trail: "none",

  drawScenery(ctx, { trackX, trackW, limitX, headerH, laneH, count, totalH, tick, laneCheer, subwayCrowds, laneTrains, seed, themeRng }) {
    // Rich desert canyon with randomized per-lane mesas, sagebrush, sun & saguaro arm heights!
    const rightW = trackX + trackW - limitX;
    for (let i = 0; i < count; i++) {
      const r = makeRng(seed + i * 7919 + 41);
      const yTop = headerH + i * laneH;
      const groundY = yTop + laneH - 12;
      const span = limitX - trackX;

      // Distant canyon ridge (randomized plateaus per lane)
      const d1 = 26 + r() * 14;
      const d2 = 28 + r() * 14;
      const dx1 = trackX + span * (0.1 + r() * 0.12);
      const dx2 = trackX + span * (0.5 + r() * 0.15);
      ctx.fillStyle = 'rgba(154, 52, 18, 0.1)';
      ctx.beginPath();
      ctx.moveTo(trackX, groundY);
      ctx.lineTo(dx1, groundY - d1);
      ctx.lineTo(dx1 + 55 + r() * 35, groundY - d1);
      ctx.lineTo(dx1 + 95 + r() * 25, groundY - 12 - r() * 8);
      ctx.lineTo(dx2, groundY - d2);
      ctx.lineTo(dx2 + 55 + r() * 40, groundY - d2);
      ctx.lineTo(Math.min(limitX + 20, dx2 + 115 + r() * 30), groundY);
      ctx.closePath();
      ctx.fill();

      // Foreground terracotta mesas (randomized shapes & positions)
      const f1 = 18 + r() * 12;
      const f2 = 20 + r() * 14;
      const fx1 = trackX + span * (0.06 + r() * 0.12);
      const fx2 = trackX + span * (0.44 + r() * 0.16);
      ctx.fillStyle = 'rgba(180, 83, 9, 0.18)';
      ctx.beginPath();
      ctx.moveTo(trackX, groundY);
      ctx.lineTo(fx1, groundY - f1);
      ctx.lineTo(fx1 + 40 + r() * 35, groundY - f1);
      ctx.lineTo(fx1 + 75 + r() * 20, groundY - 8 - r() * 6);
      ctx.lineTo(fx2, groundY - f2);
      ctx.lineTo(fx2 + 45 + r() * 35, groundY - f2);
      ctx.lineTo(Math.min(limitX, fx2 + 95 + r() * 25), groundY);
      ctx.closePath();
      ctx.fill();

      // Randomized desert sagebrush tufts along the sand
      ctx.strokeStyle = '#65a30d';
      ctx.lineWidth = 1.3;
      const bushCount = 2 + Math.floor(r() * 3);
      for (let b = 0; b < bushCount; b++) {
        const bx = trackX + 24 + r() * Math.max(40, span - 60);
        const bh = 5 + r() * 4;
        ctx.beginPath();
        ctx.moveTo(bx, groundY);
        ctx.lineTo(bx - 3 - r() * 2, groundY - bh);
        ctx.moveTo(bx, groundY);
        ctx.lineTo(bx + (r() - 0.5) * 2, groundY - bh - 2);
        ctx.moveTo(bx, groundY);
        ctx.lineTo(bx + 3 + r() * 2, groundY - bh);
        ctx.stroke();
      }

      // Red finish pennant on a wooden stake just before the cactus needles
      ctx.strokeStyle = '#78350f';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(limitX - 4, groundY);
      ctx.lineTo(limitX - 4, groundY - 18);
      ctx.stroke();
      ctx.fillStyle = '#dc2626';
      const wave = Math.sin(tick * 0.012 + i) * 2;
      ctx.beginPath();
      ctx.moveTo(limitX - 4, groundY - 18);
      ctx.lineTo(limitX - 14, groundY - 16 + wave);
      ctx.lineTo(limitX - 4, groundY - 13);
      ctx.closePath();
      ctx.fill();

      // Animated wind-gust ribbons
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.65)';
      ctx.lineWidth = 1.2;
      for (let w = 0; w < 2; w++) {
        const wx = trackX + ((tick * 0.04 + w * 190 + i * 70) % Math.max(40, span - 40));
        const wy = yTop + 14 + w * 20 + r() * 6;
        ctx.beginPath();
        ctx.moveTo(wx, wy);
        ctx.quadraticCurveTo(wx + 16, wy - 4, wx + 32, wy);
        ctx.stroke();
      }

      // Warm desert sand floor
      ctx.fillStyle = '#eab676';
      ctx.fillRect(trackX, groundY, trackW, 12);
      ctx.fillStyle = '#d49a56';
      ctx.fillRect(trackX, groundY, trackW, 2.5);

      // Detailed ribbed green Saguaro cactus right at limitX + 14 (randomized arm heights!)
      const cx = limitX + 14;
      const lArmY = yTop + 24 + r() * 12;
      const rArmY = yTop + 28 + r() * 14;
      ctx.fillStyle = '#15803d';
      ctx.strokeStyle = '#052e16';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.roundRect(cx - 7.5, yTop + 12, 15, groundY - (yTop + 12), [7.5, 7.5, 0, 0]);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.roundRect(cx - 19, lArmY, 12, 7, 3.5);
      ctx.roundRect(cx - 19, lArmY - 12, 7, 17, 3.5);
      ctx.roundRect(cx + 6.5, rArmY, 12, 7, 3.5);
      ctx.roundRect(cx + 11.5, rArmY - 13, 7, 18, 3.5);
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = 'rgba(5, 46, 22, 0.35)';
      ctx.lineWidth = 1;
      [-3, 0, 3].forEach((rx) => {
        ctx.beginPath();
        ctx.moveTo(cx + rx, yTop + 16);
        ctx.lineTo(cx + rx, groundY - 2);
        ctx.stroke();
      });
      // Pink desert blossom on top of saguaro
      ctx.fillStyle = r() > 0.5 ? '#f43f5e' : '#fb923c';
      ctx.beginPath();
      ctx.arc(cx, yTop + 11, 3.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fef08a';
      ctx.beginPath();
      ctx.arc(cx, yTop + 11, 1.3, 0, Math.PI * 2);
      ctx.fill();
      // Sharp black cactus needles facing left along limitX
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 1.2;
      for (let ny = yTop + 16; ny < groundY - 4; ny += 7) {
        ctx.beginPath();
        ctx.moveTo(cx - 7.5, ny);
        ctx.lineTo(cx - 14, ny - 2);
        ctx.moveTo(cx - 7.5, ny + 3);
        ctx.lineTo(cx - 14, ny + 5);
        ctx.stroke();
      }
      // Sun disc at randomized position & size
      ctx.fillStyle = '#fde047';
      ctx.beginPath();
      ctx.arc(limitX + Math.min(rightW - 18, 48 + r() * 28), yTop + 15 + r() * 10, 8 + r() * 4, 0, Math.PI * 2);
      ctx.fill();
    }
  },

  drawToken(ctx, { n, color, strokeColor, busted, progress, isWinner, exactLimit, bustT }) {
    if (bustT > 0) {
      ctx.strokeStyle = '#475569';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(0, 6);
      ctx.quadraticCurveTo(-5, 14, 2, 22);
      ctx.stroke();
    } else {
      const bColors = ['#e11d48', '#2563eb', '#f59e0b', '#16a34a', '#9333ea', '#06b6d4', '#f97316', '#ec4899'];
      const bob = Math.sin(progress * 24) * 2.5;
      ctx.save();
      ctx.translate(0, bob);
      ctx.strokeStyle = '#64748b';
      ctx.lineWidth = 1;
      for (let i = 0; i < n; i++) {
        const angle = ((i - (n - 1) / 2) / Math.max(1, n - 1)) * 1.1;
        const bx = Math.sin(angle) * 14 - (i % 2) * 3;
        const by = -14 - Math.cos(angle) * 7 + (i % 2) * 4;
        ctx.beginPath();
        ctx.moveTo(0, 14);
        ctx.lineTo(bx, by + 8);
        ctx.stroke();
      }
      for (let i = 0; i < n; i++) {
        const angle = ((i - (n - 1) / 2) / Math.max(1, n - 1)) * 1.1;
        const bx = Math.sin(angle) * 14 - (i % 2) * 3;
        const by = -14 - Math.cos(angle) * 7 + (i % 2) * 4;
        ctx.fillStyle = bColors[i % bColors.length];
        ctx.strokeStyle = '#0f172a';
        ctx.lineWidth = 1.1;
        ctx.beginPath();
        ctx.ellipse(bx, by, 7.5, 9.2, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = 'rgba(255,255,255,0.65)';
        ctx.beginPath();
        ctx.ellipse(bx - 2.6, by - 3.2, 1.6, 3.2, -0.3, 0, Math.PI * 2);
        ctx.fill();
      }
      if (exactLimit && progress > 0.85) {
        ctx.fillStyle = '#38bdf8';
        ctx.beginPath();
        ctx.moveTo(13, -18);
        ctx.quadraticCurveTo(17, -11, 13, -10);
        ctx.quadraticCurveTo(9, -11, 13, -18);
        ctx.fill();
      }
      ctx.restore();
    }
  },

  drawBustFx(ctx, { id, limitX, drawX, drawY, cy, bustT, tick }) {

    const p = Math.min(1, bustT * 1.3);
    const popColors = ['#e11d48', '#2563eb', '#f59e0b', '#16a34a', '#9333ea', '#fef08a'];
    for (let i = 0; i < 14; i++) {
      const a = (i / 14) * Math.PI * 2;
      const dist = p * (22 + (i % 3) * 14);
      ctx.save();
      ctx.translate(limitX + 2 + Math.cos(a) * dist, cy - 8 + Math.sin(a) * dist);
      ctx.rotate(a + p * 3);
      ctx.globalAlpha = Math.max(0, 1 - p);
      ctx.fillStyle = popColors[i % popColors.length];
      ctx.fillRect(-3.5, -1.8, 7, 3.6);
      ctx.restore();
    }
    for (let i = 0; i < 6; i++) {
      ctx.fillStyle = popColors[i % popColors.length];
      ctx.fillRect(limitX - 10 + i * 7, cy + 25 + (i % 2) * 2, 4.5, 2.2);
    }
    if (bustT < 0.55) {
      ctx.fillStyle = '#fef08a';
      ctx.strokeStyle = '#dc2626';
      ctx.lineWidth = 1.6;
      ctx.font = '700 13px Chillax, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('POP!', limitX + 4, cy - 16 - bustT * 16);
    }
  },
};
