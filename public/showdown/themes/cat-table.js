import { makeRng } from '../fx.js';

export default {
  id: "cat-table",
  name: "Cat & Teacups",
  bg: "#d8cfc4",
  laneBg: "#f7f3ed",
  laneAlt: "#eee7de",
  ink: "#231f1b",
  limitColor: "#b45309",
  hazardBg: "#1f1a17",
  hazardLabel: "TABLE EDGE",
  tokenColor: "#0284c7",
  winnerColor: "#a7ff9c",
  bustColor: "#ff6831",
  shape: "cat-cup",
  trail: "none",

  drawScenery(ctx, { trackX, trackW, limitX, headerH, laneH, count, totalH, tick, laneCheer, subwayCrowds, laneTrains, seed, themeRng }) {
    // Cozy living room with randomized wall art, bookshelf books, floor lamp & potted plant per lane!
    const dropW = trackX + trackW - limitX;
    for (let i = 0; i < count; i++) {
      const r = makeRng(seed + i * 7919 + 53);
      const yTop = headerH + i * laneH;
      const tableY = yTop + laneH * 0.66;
      const span = limitX - trackX;

      // Subtle vertical wallpaper stripes
      ctx.fillStyle = 'rgba(180, 160, 135, 0.14)';
      for (let sx = trackX + 12; sx < trackX + trackW; sx += 24) {
        ctx.fillRect(sx, yTop, 10, laneH - 10);
      }

      // Randomized framed picture (position, width, motif: mountain / sunset / abstract)
      const picX = trackX + span * (0.12 + r() * 0.24);
      const picW = 22 + r() * 12;
      const picH = 16 + r() * 6;
      const motif = Math.floor(r() * 3);
      ctx.fillStyle = '#fef3c7';
      ctx.strokeStyle = '#78350f';
      ctx.lineWidth = 1.8;
      ctx.fillRect(picX, yTop + 7, picW, picH);
      ctx.strokeRect(picX, yTop + 7, picW, picH);
      if (motif === 0) {
        ctx.fillStyle = '#16a34a';
        ctx.beginPath();
        ctx.moveTo(picX + 3, yTop + 7 + picH - 3);
        ctx.lineTo(picX + picW * 0.45, yTop + 11);
        ctx.lineTo(picX + picW - 3, yTop + 7 + picH - 3);
        ctx.closePath();
        ctx.fill();
      } else if (motif === 1) {
        ctx.fillStyle = '#f97316';
        ctx.beginPath();
        ctx.arc(picX + picW * 0.5, yTop + 7 + picH * 0.5, 4.5, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.fillStyle = '#2563eb';
        ctx.fillRect(picX + 4, yTop + 11, picW * 0.4, picH - 8);
        ctx.fillStyle = '#dc2626';
        ctx.fillRect(picX + picW * 0.5, yTop + 13, picW * 0.36, picH - 10);
      }

      // Randomized wall bookshelf (position, book count, heights & colors)
      const shelfX = trackX + span * (0.48 + r() * 0.22);
      const numBooks = 4 + Math.floor(r() * 4);
      const shelfW = numBooks * 6 + 8;
      ctx.fillStyle = '#92400e';
      ctx.fillRect(shelfX, yTop + 24, shelfW, 3);
      const bookCols = ['#dc2626', '#2563eb', '#16a34a', '#f59e0b', '#9333ea', '#0d9488', '#e11d48'];
      for (let b = 0; b < numBooks; b++) {
        const bh = 8 + Math.floor(r() * 8);
        ctx.fillStyle = bookCols[Math.floor(r() * bookCols.length)];
        ctx.fillRect(shelfX + 3 + b * 6, yTop + 24 - bh, 5, bh);
      }

      // Floor lamp at randomized corner X
      const flX = limitX + Math.min(dropW - 14, 72 + r() * 26);
      if (flX < limitX + dropW - 6) {
        ctx.strokeStyle = '#451a03';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(flX, yTop + laneH - 10);
        ctx.lineTo(flX, yTop + 20);
        ctx.stroke();
        ctx.fillStyle = r() > 0.5 ? '#fde68a' : '#fed7aa';
        ctx.strokeStyle = '#d97706';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(flX - 9, yTop + 24);
        ctx.lineTo(flX + 9, yTop + 24);
        ctx.lineTo(flX + 6, yTop + 12);
        ctx.lineTo(flX - 6, yTop + 12);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }

      // Floorboard & patterned living room rug
      ctx.fillStyle = '#c4b5a5';
      ctx.fillRect(trackX, yTop + laneH - 10, trackW, 10);
      ctx.fillStyle = r() > 0.5 ? '#991b1b' : '#1e3a8a';
      ctx.fillRect(limitX + 8, yTop + laneH - 9, Math.max(24, dropW - 18), 5);
      ctx.fillStyle = '#facc15';
      ctx.fillRect(limitX + 12, yTop + laneH - 7.5, Math.max(16, dropW - 26), 1.8);

      // Potted houseplant at randomized position & leaf spread
      const potX = limitX + Math.min(dropW - 18, 46 + r() * 24);
      const potY = yTop + laneH - 10;
      const leafSpread = 4 + r() * 3;
      ctx.fillStyle = '#c2410c';
      ctx.beginPath();
      ctx.moveTo(potX - 6, potY - 10);
      ctx.lineTo(potX + 6, potY - 10);
      ctx.lineTo(potX + 4.5, potY);
      ctx.lineTo(potX - 4.5, potY);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#15803d';
      ctx.beginPath();
      ctx.ellipse(potX - leafSpread, potY - 15, 5, 2.5, -0.5, 0, Math.PI * 2);
      ctx.ellipse(potX + leafSpread, potY - 15, 5, 2.5, 0.5, 0, Math.PI * 2);
      ctx.ellipse(potX, potY - 17 - r() * 3, 2.5, 5.5, 0, 0, Math.PI * 2);
      ctx.fill();

      // Oak tabletop ending cleanly at limitX
      ctx.fillStyle = '#b45309';
      ctx.fillRect(trackX, tableY, limitX - trackX, 7);
      ctx.fillStyle = '#d97706';
      ctx.fillRect(trackX, tableY, limitX - trackX, 2.5);
      ctx.strokeStyle = '#451a03';
      ctx.lineWidth = 1;
      ctx.strokeRect(trackX, tableY, limitX - trackX, 7);

      ctx.fillStyle = '#78350f';
      ctx.fillRect(limitX - 12, tableY + 7, 8, yTop + laneH - (tableY + 7) - 4);
      ctx.fillRect(trackX + 20, tableY + 7, 8, yTop + laneH - (tableY + 7) - 4);
    }
  },

  drawToken(ctx, { n, color, strokeColor, busted, progress, isWinner, exactLimit, bustT }) {
    const wobble = exactLimit && progress > 0.84 ? Math.sin(progress * 80) * (1 - progress) * 0.6 : 0;
    if (bustT === 0) {
      ctx.save();
      ctx.translate(-22, 0);
      ctx.strokeStyle = '#1f2937';
      ctx.lineWidth = 2.6;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-8, 6);
      ctx.quadraticCurveTo(-15, -4, -10, -10);
      ctx.stroke();
      ctx.fillStyle = '#1f2937';
      ctx.beginPath();
      ctx.ellipse(-1, 3, 9, 7, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(6, -6, 5.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(2, -10);
      ctx.lineTo(3, -16);
      ctx.lineTo(6.5, -11);
      ctx.moveTo(7, -11);
      ctx.lineTo(10, -16);
      ctx.lineTo(11, -9.5);
      ctx.fill();
      ctx.fillStyle = '#facc15';
      ctx.beginPath();
      ctx.arc(8.5, -6.5, exactLimit && progress > 0.84 ? 1.8 : 1.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 0.7;
      ctx.beginPath();
      ctx.moveTo(10, -4.5);
      ctx.lineTo(14.5, -5.2);
      ctx.moveTo(10, -3.5);
      ctx.lineTo(14.5, -3);
      ctx.stroke();
      ctx.strokeStyle = '#1f2937';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(6, 2);
      ctx.lineTo(16, 2);
      ctx.stroke();
      ctx.restore();
    }
    ctx.save();
    ctx.rotate(wobble);
    const cupColors = ['#ffffff', '#bae6fd', '#fde68a', '#fbcfe8', '#bbf7d0', '#ddd6fe', '#fed7aa', '#e2e8f0'];
    for (let i = 0; i < n; i++) {
      const cyCup = 4 - i * 5.2;
      ctx.fillStyle = '#cbd5e1';
      ctx.fillRect(-7, cyCup + 4, 14, 1.8);
      ctx.strokeStyle = '#334155';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.arc(5.5, cyCup + 1.5, 2.3, -Math.PI / 2, Math.PI / 2);
      ctx.stroke();
      ctx.fillStyle = cupColors[i % cupColors.length];
      ctx.strokeStyle = '#334155';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.roundRect(-5.5, cyCup - 1, 11, 5.2, [0, 0, 2.5, 2.5]);
      ctx.fill();
      ctx.stroke();
    }
    const topCupY = 4 - (n - 1) * 5.2 - 3;
    ctx.strokeStyle = 'rgba(255,255,255,0.75)';
    ctx.lineWidth = 1;
    for (let w = -1; w <= 1; w += 2) {
      const sway = Math.sin(progress * 26 + w) * 1.5;
      ctx.beginPath();
      ctx.moveTo(w * 2, topCupY);
      ctx.quadraticCurveTo(w * 2 + sway, topCupY - 4, w * 2 - sway, topCupY - 8);
      ctx.stroke();
    }
    ctx.restore();
  },

  drawBustFx(ctx, { id, limitX, drawX, drawY, cy, bustT, tick }) {

    const floorY = cy + 27;
    if (bustT > 0.35) {
      const spillW = Math.min(34, (bustT - 0.35) * 55);
      ctx.fillStyle = 'rgba(120, 53, 15, 0.72)';
      ctx.beginPath();
      ctx.ellipse(limitX + 24, floorY, spillW * 0.6, 3.2, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      for (let s = 0; s < 5; s++) {
        ctx.beginPath();
        ctx.moveTo(limitX + 12 + s * 6, floorY - 1);
        ctx.lineTo(limitX + 16 + s * 6, floorY - 4);
        ctx.lineTo(limitX + 15 + s * 6, floorY + 1);
        ctx.closePath();
        ctx.fill();
      }
    }
    ctx.save();
    ctx.translate(limitX - 16, cy + 4);
    ctx.strokeStyle = '#1f2937';
    ctx.lineWidth = 2.6;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-8, 6);
    ctx.quadraticCurveTo(-15, -4, -10, -10);
    ctx.stroke();
    ctx.fillStyle = '#1f2937';
    ctx.beginPath();
    ctx.ellipse(-1, 3, 9, 7, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(8, -2, 5.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(4, -6);
    ctx.lineTo(5, -12);
    ctx.lineTo(8.5, -7);
    ctx.moveTo(9, -7);
    ctx.lineTo(12, -12);
    ctx.lineTo(13, -5.5);
    ctx.fill();
    ctx.fillStyle = '#facc15';
    ctx.beginPath();
    ctx.arc(10.5, -0.5, 1.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  },
};
