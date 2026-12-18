import { makeRng } from '../fx.js';

export default {
  id: "archery",
  name: "Bullseye Draw",
  bg: "#cde89e",
  laneBg: "#f4fce3",
  laneAlt: "#e9f7cc",
  ink: "#1a2e05",
  limitColor: "#dc2626",
  hazardBg: "#2f4b10",
  hazardLabel: "OVERSHOOT",
  tokenColor: "#15803d",
  winnerColor: "#a7ff9c",
  bustColor: "#ff6831",
  shape: "arrow",
  trail: "arc",

  drawScenery(ctx, { trackX, trackW, limitX, headerH, laneH, count, totalH, tick, laneCheer, subwayCrowds, laneTrains, seed, themeRng }) {
    for (let i = 0; i < count; i++) {
      const r = makeRng(seed + i * 7919 + 23);
      const yTop = headerH + i * laneH;
      // Randomized archery meadow grass tufts & wildflowers
      for (let g = 0; g < 6; g++) {
        const gx = trackX + 20 + r() * Math.max(40, limitX - trackX - 50);
        const gy = yTop + 14 + r() * (laneH - 20);
        ctx.strokeStyle = 'rgba(22, 101, 52, 0.25)';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(gx, gy);
        ctx.lineTo(gx - 2.5, gy - 4 - r() * 3);
        ctx.moveTo(gx, gy);
        ctx.lineTo(gx + 2.5, gy - 3 - r() * 3);
        ctx.stroke();
      }
      const cy = headerH + i * laneH + laneH / 2;
      const tx = limitX;
      ctx.strokeStyle = '#78350f';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(tx + 4, cy + 10);
      ctx.lineTo(tx + 18, cy + 30);
      ctx.moveTo(tx - 2, cy + 14);
      ctx.lineTo(tx - 10, cy + 30);
      ctx.stroke();

      ctx.fillStyle = '#d97706';
      ctx.beginPath();
      ctx.ellipse(tx + 6, cy, 13, 28, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#92400e';
      ctx.lineWidth = 1.2;
      ctx.stroke();

      [
        [13, 28, '#ffffff', '#94a3b8'],
        [10.5, 22.5, '#111827', '#111827'],
        [8, 17, '#2563eb', '#2563eb'],
        [5.5, 11.5, '#dc2626', '#dc2626'],
        [2.8, 6, '#facc15', '#b45309'],
      ].forEach(([rx, ry, fill, stroke]) => {
        ctx.beginPath();
        ctx.ellipse(tx, cy, rx, ry, 0, 0, Math.PI * 2);
        ctx.fillStyle = fill;
        ctx.fill();
        ctx.strokeStyle = stroke;
        ctx.lineWidth = 1;
        ctx.stroke();
      });
    }
  },

  drawToken(ctx, { n, color, strokeColor, busted, progress, isWinner, exactLimit, bustT }) {
    // Bullseye Draw: arrow length scales with n
    if (progress < 0.92) {
      ctx.rotate((progress - 0.45) * 0.22);
    }
    const tailX = -16 - n * 6;
    ctx.strokeStyle = '#78350f';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(tailX, 0);
    ctx.lineTo(14, 0);
    ctx.stroke();
    ctx.strokeStyle = '#d97706';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(tailX, -0.8);
    ctx.lineTo(14, -0.8);
    ctx.stroke();

    // Backward-swept fletching vanes at the tail
    ctx.fillStyle = '#dc2626';
    ctx.beginPath();
    ctx.moveTo(tailX + 14, -1);
    ctx.lineTo(tailX + 6, -8);
    ctx.lineTo(tailX - 1, -8);
    ctx.lineTo(tailX + 3, -1);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.moveTo(tailX + 14, 1);
    ctx.lineTo(tailX + 6, 8);
    ctx.lineTo(tailX - 1, 8);
    ctx.lineTo(tailX + 3, 1);
    ctx.closePath();
    ctx.fill();
    // Nock at very tail
    ctx.fillStyle = '#111827';
    ctx.fillRect(tailX - 2, -2, 3, 4);

    // Metallic steel arrowhead
    const tipGrad = ctx.createLinearGradient(10, -6, 24, 6);
    tipGrad.addColorStop(0, '#f8fafc');
    tipGrad.addColorStop(0.5, '#94a3b8');
    tipGrad.addColorStop(1, '#334155');
    ctx.fillStyle = tipGrad;
    ctx.beginPath();
    ctx.moveTo(24, 0);
    ctx.lineTo(11, -5.5);
    ctx.lineTo(14, 0);
    ctx.lineTo(11, 5.5);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 1;
    ctx.stroke();
  },
};
