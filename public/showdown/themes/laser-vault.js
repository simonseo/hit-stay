import { makeRng } from '../fx.js';

export default {
  id: "laser-vault",
  name: "Museum Heist",
  bg: "#d6dce8",
  laneBg: "#eef0f6",
  laneAlt: "#e4e7f0",
  ink: "#111827",
  limitColor: "#dc2626",
  hazardBg: "#450a0a",
  hazardLabel: "LASER ALARM",
  tokenColor: "#1e293b",
  winnerColor: "#a7ff9c",
  bustColor: "#ff6831",
  shape: "burglar",
  trail: "none",

  drawScenery(ctx, { trackX, trackW, limitX, headerH, laneH, count, totalH, tick, laneCheer, subwayCrowds, laneTrains, seed, themeRng }) {
    // Sleek nighttime museum gallery: dark wainscot & framed portrait, velvet stanchion ropes, marble pedestal with sparkling blue diamond right at limitX, and glowing crimson laser alarm grid past limitX!
    const vaultW = trackX + trackW - limitX;
    for (let i = 0; i < count; i++) {
      const r = makeRng(seed + i * 7919 + 83);
      const yTop = headerH + i * laneH;
      const floorY = yTop + laneH - 12;
      const exactP = Boolean(laneCheer[i]);
      const bustP = false;
      const span = limitX - trackX;

      // Gallery wall panels + randomized spotlight cones & gold-framed museum artwork!
      ctx.fillStyle = '#1e2436';
      ctx.fillRect(trackX, yTop, trackW, floorY - yTop);
      const sp1 = 0.18 + r() * 0.18;
      const sp2 = 0.5 + r() * 0.22;
      ctx.fillStyle = 'rgba(255, 255, 255, 0.05)';
      [sp1, sp2].forEach((sf) => {
        const sx = trackX + span * sf;
        ctx.beginPath();
        ctx.moveTo(sx - 12, yTop);
        ctx.lineTo(sx + 12, yTop);
        ctx.lineTo(sx + 28, floorY);
        ctx.lineTo(sx - 28, floorY);
        ctx.closePath();
        ctx.fill();
      });

      // Ornate gold-framed museum painting (randomized X, size & motif!)
      const artW = 24 + r() * 14;
      const artH = 18 + r() * 6;
      const artX = trackX + span * sp1 - artW / 2;
      const artMotif = Math.floor(r() * 3);
      ctx.fillStyle = '#334155';
      ctx.strokeStyle = '#d97706';
      ctx.lineWidth = 2;
      ctx.fillRect(artX, yTop + 9, artW, artH);
      ctx.strokeRect(artX, yTop + 9, artW, artH);
      if (artMotif === 0) {
        ctx.fillStyle = '#fbbf24';
        ctx.beginPath();
        ctx.arc(artX + artW * 0.5, yTop + 9 + artH * 0.5, 5, 0, Math.PI * 2);
        ctx.fill();
      } else if (artMotif === 1) {
        ctx.fillStyle = '#38bdf8';
        ctx.fillRect(artX + 4, yTop + 13, artW * 0.35, artH - 8);
        ctx.fillStyle = '#f43f5e';
        ctx.fillRect(artX + artW * 0.5, yTop + 15, artW * 0.35, artH - 10);
      } else {
        ctx.fillStyle = '#34d399';
        ctx.beginPath();
        ctx.moveTo(artX + 4, yTop + 9 + artH - 3);
        ctx.lineTo(artX + artW * 0.5, yTop + 12);
        ctx.lineTo(artX + artW - 4, yTop + 9 + artH - 3);
        ctx.closePath();
        ctx.fill();
      }

      // Polished marble gallery floor
      ctx.fillStyle = '#cbd5e1';
      ctx.fillRect(trackX, floorY, trackW, 12);
      ctx.fillStyle = '#94a3b8';
      for (let mx = trackX; mx < trackX + trackW; mx += 32) {
        ctx.fillRect(mx, floorY, 16, 12);
      }

      // Marble display pedestal right at limitX!
      const pedX = limitX + 4;
      ctx.fillStyle = '#f8fafc';
      ctx.strokeStyle = '#475569';
      ctx.lineWidth = 1.2;
      ctx.fillRect(pedX - 9, floorY - 22, 18, 22);
      ctx.strokeRect(pedX - 9, floorY - 22, 18, 22);
      // Red velvet cushion on top of pedestal
      ctx.fillStyle = '#991b1b';
      ctx.fillRect(pedX - 8, floorY - 25, 16, 4);

      // Sparkling blue diamond sitting on pedestal (disappears into burglar's hand on exact limit!)
      if (!exactP) {
        const dY = floorY - 31 + Math.sin(tick * 0.01 + i) * 1.2;
        ctx.fillStyle = '#38bdf8';
        ctx.strokeStyle = '#e0f2fe';
        ctx.lineWidth = 1.1;
        ctx.beginPath();
        ctx.moveTo(pedX, dY - 6);
        ctx.lineTo(pedX + 6, dY);
        ctx.lineTo(pedX, dY + 6);
        ctx.lineTo(pedX - 6, dY);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }

      // Red laser emitter nodes + criss-crossing laser security grid right past the pedestal!
      const laserStart = limitX + 18;
      // Flashing red alarm wash if busted!
      if (bustP && Math.floor(tick / 140) % 2 === 0) {
        ctx.fillStyle = 'rgba(239, 68, 68, 0.28)';
        ctx.fillRect(limitX, yTop, vaultW, laneH);
      }
      ctx.strokeStyle = bustP ? '#ff2a2a' : 'rgba(239, 68, 68, 0.85)';
      ctx.lineWidth = bustP ? 2 : 1.3;
      for (let l = 0; l < 4; l++) {
        const lx1 = laserStart + l * 18;
        if (lx1 < trackX + trackW - 4) {
          ctx.beginPath();
          ctx.moveTo(lx1, yTop + 4);
          ctx.lineTo(lx1 + (l % 2 === 0 ? 14 : -10), floorY);
          ctx.stroke();
        }
      }
      // Wall-mounted red siren beacon on the far right
      const sirenX = limitX + Math.min(vaultW - 14, 72);
      ctx.fillStyle = '#334155';
      ctx.fillRect(sirenX - 6, yTop + 2, 12, 5);
      ctx.fillStyle = bustP && Math.floor(tick / 140) % 2 === 0 ? '#ff3b3b' : '#991b1b';
      ctx.beginPath();
      ctx.arc(sirenX, yTop + 9, 5, 0, Math.PI);
      ctx.fill();
    }
  },

  drawToken(ctx, { n, color, strokeColor, busted, progress, isWinner, exactLimit, bustT }) {
    // Sleek cat-burglar sneaking across the museum floor with a loot backpack holding n glowing gems!
    const sneaking = progress < 0.88 && bustT === 0;
    const step = sneaking ? Math.sin(progress * 38) * 3.5 : 0;
    const gotDiamond = exactLimit && progress > 0.85 && bustT === 0;

    ctx.save();
    ctx.translate(0, 4);

    // Loot sack on back with n colorful stolen gems peeking out!
    ctx.fillStyle = '#475569';
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.ellipse(-10, -2, 6.5, 7.5, -0.25, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    const gemCols = ['#facc15', '#38bdf8', '#f43f5e', '#4ade80', '#c084fc', '#fb923c', '#2dd4bf', '#fde047'];
    for (let i = 0; i < n; i++) {
      const gx = -14 + (i % 4) * 3.2;
      const gy = -9.5 - Math.floor(i / 4) * 3.4;
      ctx.fillStyle = gemCols[i % gemCols.length];
      ctx.beginPath();
      ctx.arc(gx, gy, 1.8, 0, Math.PI * 2);
      ctx.fill();
    }

    // Sneaking legs
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 2.6;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-1, 5);
    ctx.lineTo(-4 - step, 14);
    ctx.moveTo(2, 5);
    ctx.lineTo(5 + step, 14);
    ctx.stroke();

    // Turtleneck torso
    ctx.fillStyle = '#1e293b';
    ctx.beginPath();
    ctx.roundRect(-4, -6, 9, 12, 3);
    ctx.fill();

    // Head + knit beanie + black domino mask + eye
    ctx.fillStyle = '#fde68a';
    ctx.beginPath();
    ctx.arc(2, -11, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.arc(2, -13, 5.2, Math.PI, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(1, -12.5, 6.2, 2.4);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(4.2, -11.9, 1.6, 1.2);

    // Arm reaching forward — or holding the snatched sparkling diamond overhead on exact limit!
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(4, -3);
    if (gotDiamond) {
      ctx.lineTo(10, -14);
      ctx.stroke();
      ctx.fillStyle = '#38bdf8';
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(11, -22);
      ctx.lineTo(16, -17);
      ctx.lineTo(11, -12);
      ctx.lineTo(6, -17);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    } else if (bustT > 0) {
      ctx.lineTo(9, -12);
      ctx.moveTo(-2, -3);
      ctx.lineTo(-7, -12);
      ctx.stroke();
    } else {
      ctx.lineTo(13, -1);
      ctx.stroke();
    }
    ctx.restore();
  },

  drawBustFx(ctx, { id, limitX, drawX, drawY, cy, bustT, tick }) {

    // Tripped laser alarm — flashing red alarm wash, bright siren glow & ALARM!
    const pulse = 0.25 + 0.15 * Math.sin(bustT * 24);
    ctx.fillStyle = `rgba(239, 68, 68, ${pulse})`;
    ctx.fillRect(limitX, cy - 30, 120, 62);
    ctx.fillStyle = '#fef08a';
    ctx.strokeStyle = '#dc2626';
    ctx.lineWidth = 1.6;
    ctx.font = '700 11px Chillax, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('ALARM!', limitX + 42, cy - 12);
  },
};
