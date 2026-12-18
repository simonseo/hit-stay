import { drawFlamesAndSmoke } from '../fx.js';

export default {
  id: "subway",
  name: "Platform Stop",
  bg: "#cbd2d9",
  laneBg: "#f1f5f9",
  laneAlt: "#e2e8f0",
  ink: "#0f172a",
  limitColor: "#f59e0b",
  hazardBg: "#1e293b",
  hazardLabel: "BUFFER",
  tokenColor: "#2563eb",
  winnerColor: "#a7ff9c",
  bustColor: "#ff6831",
  shape: "train",
  trail: "rail",

  drawScenery(ctx, { trackX, trackW, limitX, headerH, laneH, count, totalH, tick, laneCheer, subwayCrowds, laneTrains, seed, themeRng }) {
    const commuterColors = ['#ef4444', '#2563eb', '#16a34a', '#9333ea', '#f59e0b', '#0d9488'];
    for (let i = 0; i < count; i++) {
      const yTop = headerH + i * laneH;
      const cy = yTop + laneH / 2 + 8;

      // Compact raised tiled train station platform near limitX!
      const platX = trackX + (limitX - trackX) * 0.68;
      const platW = limitX - platX + 6;
      const platH = 22;
      ctx.fillStyle = '#cbd5e1';
      ctx.fillRect(platX, yTop + 2, platW, platH);
      // Platform tile seams
      ctx.strokeStyle = 'rgba(71, 85, 105, 0.25)';
      ctx.lineWidth = 1;
      for (let tx = platX + 18; tx < platX + platW; tx += 18) {
        ctx.beginPath();
        ctx.moveTo(tx, yTop + 2);
        ctx.lineTo(tx, yTop + 2 + platH);
        ctx.stroke();
      }
      // Yellow tactile safety strip along the platform edge facing the tracks
      ctx.fillStyle = '#facc15';
      ctx.fillRect(platX, yTop + platH - 2, platW, 4);
      ctx.fillStyle = '#ca8a04';
      for (let dx = platX + 4; dx < platX + platW - 3; dx += 6) {
        ctx.fillRect(dx, yTop + platH - 1, 2, 2);
      }

      // Randomized side-view stick-figure commuters standing on the platform — boarding when the train stops safely!
      const tInfo = laneTrains[i] || { stopX: trackX, busted: false, boardT: 0, carCount: 1, laneT: 0 };
      const trainFront = tInfo.stopX + 16;
      const trainBack = tInfo.stopX - Math.max(1, tInfo.carCount) * 18;
      const canBoard = !tInfo.busted && tInfo.boardT > 0 && trainFront >= platX + 4;
      const crashed = tInfo.busted && tInfo.laneT > 0.72;

      const crowd = subwayCrowds[i] || [];
      crowd.forEach((person, pIdx) => {
        const basePx = platX + 8 + person.f * (platW - 16);
        let px = basePx;
        let footY = yTop + platH - 2;
        let alpha = 1;
        let stride = 0;

        if (canBoard) {
          const delay = (pIdx / Math.max(1, crowd.length)) * 0.34;
          const pBoard = Math.max(0, Math.min(1, (tInfo.boardT - delay) / 0.58));
          if (pBoard >= 1) return; // Fully boarded inside the train!

          const doorMin = Math.max(platX + 6, trainBack + 6);
          const doorMax = Math.min(limitX - 6, trainFront - 6);
          const doorX = Math.max(doorMin, Math.min(doorMax, basePx));

          if (pBoard < 0.55) {
            const walkT = pBoard / 0.55;
            px = basePx + (doorX - basePx) * walkT;
            footY = yTop + platH - 2 + walkT * 4;
            stride = Math.sin(pBoard * 36 + pIdx) * 2.4;
          } else {
            const stepT = (pBoard - 0.55) / 0.45;
            px = doorX;
            footY = yTop + platH + 2 + stepT * 11;
            stride = Math.sin(pBoard * 36 + pIdx) * 1.6;
            alpha = Math.max(0, 1 - stepT);
          }
        } else if (crashed) {
          // Step back slightly in alarm when the train crashes in flames!
          footY = yTop + platH - 4;
        }

        const hScale = person.hScale;
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.strokeStyle = '#0f172a';
        ctx.fillStyle = commuterColors[person.colorIdx % commuterColors.length];
        ctx.lineWidth = 1.35;
        ctx.lineCap = 'round';
        // Head
        ctx.beginPath();
        ctx.arc(px, footY - 13.5 * hScale, 2.2 * hScale, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        // Torso
        ctx.beginPath();
        ctx.moveTo(px, footY - 11.2 * hScale);
        ctx.lineTo(px, footY - 5 * hScale);
        // Legs (striding when walking to board!)
        ctx.moveTo(px, footY - 5 * hScale);
        ctx.lineTo(px - 2.3 - stride, footY);
        ctx.moveTo(px, footY - 5 * hScale);
        ctx.lineTo(px + 2.3 + stride, footY);
        // Arms (raised in alarm if crashed!)
        if (crashed) {
          ctx.moveTo(px - 3, footY - 13 * hScale);
          ctx.lineTo(px, footY - 9 * hScale);
          ctx.lineTo(px + 3, footY - 13 * hScale);
        } else {
          ctx.moveTo(px - 2.8, footY - 9 * hScale);
          ctx.lineTo(px + 2.8, person.pose === 0 ? footY - 8 * hScale : person.pose === 1 ? footY - 11 * hScale : footY - 6.5 * hScale);
        }
        ctx.stroke();
        ctx.restore();
      });

      // Gravel track bed + concrete sleepers + steel rails
      ctx.fillStyle = '#94a3b8';
      for (let x = trackX; x < limitX; x += 16) {
        ctx.fillRect(x, cy - 12, 4, 24);
      }
      ctx.strokeStyle = '#475569';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(trackX, cy - 8);
      ctx.lineTo(limitX, cy - 8);
      ctx.moveTo(trackX, cy + 8);
      ctx.lineTo(limitX, cy + 8);
      ctx.stroke();

      // Hydraulic railway buffer stop at limitX
      ctx.fillStyle = '#dc2626';
      ctx.fillRect(limitX - 2, cy - 12, 10, 24);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(limitX, cy - 8, 5, 5.5);
      ctx.fillRect(limitX, cy + 2.5, 5, 5.5);
    }
    ctx.fillStyle = 'rgba(245, 158, 11, 0.35)';
    ctx.fillRect(limitX - 10, headerH, 8, totalH);
  },

  drawToken(ctx, { n, color, strokeColor, busted, progress, isWinner, exactLimit, bustT }) {
    // Crisp coupled metro train: n rectangular cars with coupler bellows, roof AC units, driver cab windshield
    const carW = 15;
    const gap = 3;
    for (let i = 0; i < n; i++) {
      const cx = 8 - i * (carW + gap);
      if (i > 0) {
        ctx.fillStyle = '#334155';
        ctx.fillRect(cx + carW, -4, gap, 8);
      }
      ctx.fillStyle = color;
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.roundRect(cx, -10, carW, 20, i === 0 ? [2, 6, 6, 2] : 2);
      ctx.fill();
      ctx.stroke();

      // White roof accent stripe + central AC unit
      ctx.fillStyle = '#e2e8f0';
      ctx.fillRect(cx + 2, -6.5, carW - 5, 13);
      ctx.fillStyle = '#64748b';
      ctx.fillRect(cx + 4.5, -3.5, carW - 10, 7);

      // Lead car driver windshield
      if (i === 0) {
        ctx.fillStyle = '#0f172a';
        ctx.fillRect(cx + carW - 4, -7, 3, 14);
        ctx.fillStyle = '#fef08a';
        ctx.fillRect(cx + carW - 1, -6, 1.5, 3);
        ctx.fillRect(cx + carW - 1, 3, 1.5, 3);
      }
    }
  },

  drawBustFx(ctx, { id, limitX, drawX, drawY, cy, bustT, tick }) {

    const fireX = id === 'subway' || id === 'harbor' ? limitX - 2 : drawX;
    const fireY = id === 'subway' || id === 'harbor' ? cy - 2 : drawY;
    const intensity = Math.min(1.2, 0.45 + bustT * 0.9);
    drawFlamesAndSmoke(ctx, fireX, fireY, intensity, tick);

    // Flying sparks & debris burst on impact
    if (bustT < 0.85) {
      const p = bustT / 0.85;
      for (let i = 0; i < 14; i++) {
        const a = (i / 14) * Math.PI * 2 + 0.2;
        const d = p * (id === 'rocket' ? 42 : 34);
        ctx.fillStyle = id === 'harbor' && i % 3 === 0 ? '#b45309' : i % 2 === 0 ? '#fef08a' : '#ff6831';
        ctx.globalAlpha = 1 - p;
        if (id === 'harbor' && i % 3 === 0) {
          ctx.fillRect(limitX + Math.cos(a) * d, cy + Math.sin(a) * d, 7, 2.5);
        } else {
          ctx.beginPath();
          ctx.arc(fireX + Math.cos(a) * d, fireY + Math.sin(a) * d, 2.8 * (1 - p * 0.5), 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }
  },
};
