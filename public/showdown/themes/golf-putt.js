import { makeRng } from '../fx.js';

export default {
  id: "golf-putt",
  name: "Putt to the Cup",
  bg: "#bfe3c0",
  laneBg: "#eef8ee",
  laneAlt: "#e3f3e3",
  ink: "#102a14",
  limitColor: "#dc2626",
  hazardBg: "#0284c7",
  hazardLabel: "WATER HAZARD",
  tokenColor: "#ffffff",
  winnerColor: "#a7ff9c",
  bustColor: "#ff6831",
  shape: "golf",
  trail: "none",

  drawScenery(ctx, { trackX, trackW, limitX, headerH, laneH, count, totalH, tick, laneCheer, subwayCrowds, laneTrains, seed, themeRng }) {
    // Lush manicured golf course: distant pine hills, sand bunker, striped putting green, red flagstick cup right at limitX, and shimmering blue water hazard pond past limitX!
    const pondW = trackX + trackW - limitX;
    for (let i = 0; i < count; i++) {
      const r = makeRng(seed + i * 7919 + 71);
      const yTop = headerH + i * laneH;
      const greenY = yTop + laneH - 18;
      const exactP = Boolean(laneCheer[i]);
      const span = limitX - trackX;

      // Soft sunlit sky band & randomized rolling hills with pine silhouettes
      ctx.fillStyle = '#dcfce7';
      ctx.fillRect(trackX, yTop, trackW, greenY - yTop);
      const hill1Y = yTop + 10 + r() * 14;
      const hill2Y = yTop + 12 + r() * 14;
      ctx.fillStyle = '#bbf7d0';
      ctx.beginPath();
      ctx.moveTo(trackX, greenY);
      ctx.quadraticCurveTo(trackX + span * (0.2 + r() * 0.12), hill1Y, trackX + span * 0.55, greenY - 10 - r() * 6);
      ctx.quadraticCurveTo(trackX + span * (0.74 + r() * 0.1), hill2Y, limitX + 10, greenY);
      ctx.closePath();
      ctx.fill();

      // Randomized pine trees on the hillside (count, positions & heights)
      const treeCount = 2 + Math.floor(r() * 3);
      for (let t = 0; t < treeCount; t++) {
        const tx = trackX + 26 + ((t + 0.2 + r() * 0.5) / treeCount) * Math.max(40, span - 70);
        const ty = greenY - 10 - r() * 4;
        const th = 11 + r() * 8;
        ctx.fillStyle = r() > 0.4 ? '#15803d' : '#166534';
        ctx.beginPath();
        ctx.moveTo(tx, ty - th);
        ctx.lineTo(tx - 4.5 - r() * 2.5, ty - 2);
        ctx.lineTo(tx + 4.5 + r() * 2.5, ty - 2);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = '#78350f';
        ctx.fillRect(tx - 1, ty - 2, 2, 4);
      }

      // Randomized sand bunker position & width
      ctx.fillStyle = '#fde68a';
      ctx.beginPath();
      ctx.ellipse(trackX + span * (0.25 + r() * 0.45), greenY - 3, 18 + r() * 14, 4 + r() * 2, 0, 0, Math.PI * 2);
      ctx.fill();

      // Manicured mowed-stripe putting green up to limitX + 8
      ctx.fillStyle = '#16a34a';
      ctx.fillRect(trackX, greenY, limitX - trackX + 8, 18);
      ctx.fillStyle = '#22c55e';
      for (let gx = trackX; gx < limitX; gx += 28) {
        ctx.fillRect(gx, greenY, 14, 18);
      }
      ctx.fillStyle = '#14532d';
      ctx.fillRect(trackX, greenY, limitX - trackX + 8, 2);

      // Shimmering blue water hazard pond starting right after the cup (limitX + 8)!
      ctx.fillStyle = '#0284c7';
      ctx.fillRect(limitX + 8, greenY, pondW - 8, 18);
      ctx.fillStyle = '#38bdf8';
      ctx.fillRect(limitX + 8, greenY, pondW - 8, 4);
      // Animated water shimmer lines + floating lily pad!
      ctx.strokeStyle = 'rgba(255,255,255,0.65)';
      ctx.lineWidth = 1.2;
      for (let w = 0; w < 3; w++) {
        const wx = limitX + 18 + ((tick * 0.015 + w * 28 + i * 12) % Math.max(16, pondW - 36));
        ctx.beginPath();
        ctx.moveTo(wx, greenY + 7 + (w % 2) * 5);
        ctx.lineTo(wx + 12, greenY + 7 + (w % 2) * 5);
        ctx.stroke();
      }
      // Little green lily pad on the far right of the pond
      if (pondW > 46) {
        ctx.fillStyle = '#16a34a';
        ctx.beginPath();
        ctx.ellipse(limitX + pondW - 22, greenY + 11, 7, 3, 0, 0.25, Math.PI * 1.9);
        ctx.lineTo(limitX + pondW - 22, greenY + 11);
        ctx.fill();
      }

      // The golf cup (dark hole) right at limitX!
      ctx.fillStyle = '#0f172a';
      ctx.beginPath();
      ctx.ellipse(limitX, greenY + 4, 6.5, 2.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1;
      ctx.stroke();

      // Tall white flagstick + fluttering red pennant (bounces happily on exact limit!)
      const flagLift = exactP ? Math.sin(tick * 0.025) * 2.5 : 0;
      ctx.strokeStyle = '#f8fafc';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(limitX, greenY + 4);
      ctx.lineTo(limitX, yTop + 10 - flagLift);
      ctx.stroke();
      const wave = Math.sin(tick * 0.012 + i) * 2.2;
      ctx.fillStyle = '#dc2626';
      ctx.beginPath();
      ctx.moveTo(limitX, yTop + 10 - flagLift);
      ctx.lineTo(limitX + 18, yTop + 15 + wave - flagLift);
      ctx.lineTo(limitX, yTop + 21 - flagLift);
      ctx.closePath();
      ctx.fill();
      // Little white star on the flag when ball drops in exact cup!
      if (exactP) {
        ctx.fillStyle = '#fef08a';
        ctx.beginPath();
        ctx.arc(limitX + 6, yTop + 15.5 - flagLift, 2.2, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  },

  drawToken(ctx, { n, color, strokeColor, busted, progress, isWinner, exactLimit, bustT }) {
    // Crisp dimpled golf ball rolling on the green with n shot-tracer distance pips trailing behind!
    // On exact limit, ball drops neatly into the cup!
    const sunk = exactLimit && progress > 0.88 && bustT === 0;
    const dropY = sunk ? 7 : 10;

    // n colorful golf tee / shot-tracer pips right behind the ball!
    const pipCols = ['#dc2626', '#f59e0b', '#2563eb', '#16a34a', '#9333ea', '#06b6d4', '#f97316', '#ec4899'];
    for (let i = 0; i < n; i++) {
      const px = -14 - i * 6.5;
      ctx.fillStyle = pipCols[i % pipCols.length];
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 0.7;
      ctx.beginPath();
      ctx.arc(px, 12, 2.3, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }

    if (!sunk) {
      ctx.save();
      ctx.translate(0, dropY);
      // Soft contact shadow on the green
      ctx.fillStyle = 'rgba(0,0,0,0.22)';
      ctx.beginPath();
      ctx.ellipse(0, 6.5, 6.5, 2.2, 0, 0, Math.PI * 2);
      ctx.fill();
      // Rolling dimpled golf ball
      ctx.rotate(progress * 28);
      ctx.fillStyle = '#ffffff';
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.arc(0, 0, 6.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Crisp dimple dots
      ctx.fillStyle = '#94a3b8';
      [
        [-2.2, -2],
        [2.2, -1.8],
        [0, 1.5],
        [-2.4, 2.2],
        [2.5, 2],
      ].forEach(([dx, dy]) => {
        ctx.beginPath();
        ctx.arc(dx, dy, 0.9, 0, Math.PI * 2);
        ctx.fill();
      });
      ctx.restore();
    }
  },

  drawBustFx(ctx, { id, limitX, drawX, drawY, cy, bustT, tick }) {

    // Big white water SPLASH crown + expanding concentric ripples in the pond!
    const pondX = limitX + 26;
    const pondY = cy + 18;
    // Persistent concentric ripples
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.85)';
    ctx.lineWidth = 1.4;
    for (let r = 0; r < 2; r++) {
      const rr = 6 + ((bustT * 24 + r * 10) % 20);
      ctx.beginPath();
      ctx.ellipse(pondX, pondY + 4, rr, rr * 0.3, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    // Splash water droplets flying up!
    if (bustT < 0.85) {
      const p = bustT / 0.85;
      ctx.fillStyle = '#e0f2fe';
      for (let d = -2; d <= 2; d++) {
        const dx = pondX + d * 6 * (1 + p * 0.8);
        const dy = pondY - Math.sin(p * Math.PI) * (20 - Math.abs(d) * 3);
        ctx.beginPath();
        ctx.arc(dx, dy, 2.6 * (1 - p * 0.4), 0, Math.PI * 2);
        ctx.fill();
      }
      if (bustT < 0.55) {
        ctx.fillStyle = '#ffffff';
        ctx.font = '700 10px Chillax, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('SPLASH!', pondX, pondY - 18 - bustT * 10);
      }
    }
  },
};
