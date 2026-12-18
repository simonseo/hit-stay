import { makeRng } from '../fx.js';

export default {
  id: "paper-plane",
  name: "Paper Plane to the Window",
  bg: "#cfe0c8",
  laneBg: "#f3f7f0",
  laneAlt: "#e9f0e4",
  ink: "#172815",
  limitColor: "#0284c7",
  hazardBg: "#0369a1",
  hazardLabel: "OUT THE WINDOW",
  tokenColor: "#ffffff",
  winnerColor: "#a7ff9c",
  bustColor: "#ff6831",
  shape: "plane",
  trail: "dotted",

  drawScenery(ctx, { trackX, trackW, limitX, headerH, laneH, count, totalH, tick, laneCheer, subwayCrowds, laneTrains, seed, themeRng }) {
    // Sunlit classroom with randomized chalkboard diagrams, wall clock position/time, desk book colors & outdoor hill curve!
    const winW = trackX + trackW - limitX;
    for (let i = 0; i < count; i++) {
      const r = makeRng(seed + i * 7919 + 67);
      const yTop = headerH + i * laneH;
      const span = limitX - trackX;

      const boardW = span * (0.48 + r() * 0.12);
      ctx.fillStyle = '#14532d';
      ctx.fillRect(trackX + 18, yTop + 8, boardW, 34);
      ctx.strokeStyle = '#92400e';
      ctx.lineWidth = 2.5;
      ctx.strokeRect(trackX + 18, yTop + 8, boardW, 34);
      ctx.fillStyle = '#78350f';
      ctx.fillRect(trackX + 16, yTop + 42, boardW + 4, 3);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(trackX + 26 + r() * 20, yTop + 40, 8, 2);
      ctx.fillStyle = '#f59e0b';
      ctx.fillRect(trackX + 54 + r() * 20, yTop + 39, 9, 3);

      // Randomized chalk diagram (geometry triangle vs parabola curve vs bar chart)
      ctx.strokeStyle = 'rgba(255,255,255,0.55)';
      ctx.lineWidth = 1.2;
      const diag = Math.floor(r() * 3);
      if (diag === 0) {
        ctx.beginPath();
        ctx.moveTo(trackX + 30, yTop + 34);
        ctx.lineTo(trackX + 52, yTop + 34);
        ctx.lineTo(trackX + 30, yTop + 16);
        ctx.closePath();
        ctx.stroke();
      } else if (diag === 1) {
        ctx.beginPath();
        ctx.moveTo(trackX + 28, yTop + 34);
        ctx.quadraticCurveTo(trackX + 42, yTop + 12, trackX + 56, yTop + 34);
        ctx.stroke();
      } else {
        ctx.beginPath();
        ctx.arc(trackX + 42, yTop + 25, 8, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.beginPath();
      ctx.moveTo(trackX + 66, yTop + 19);
      ctx.lineTo(trackX + 94 + r() * 28, yTop + 19);
      ctx.moveTo(trackX + 66, yTop + 27);
      ctx.lineTo(trackX + 86 + r() * 24, yTop + 27);
      ctx.stroke();

      // Round classroom wall clock with randomized time & position
      const clkX = trackX + 18 + boardW + 18 + r() * 18;
      if (clkX < limitX - 24) {
        const ang1 = r() * Math.PI * 2;
        const ang2 = r() * Math.PI * 2;
        ctx.fillStyle = '#ffffff';
        ctx.strokeStyle = '#1e293b';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.arc(clkX, yTop + 22, 9, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(clkX, yTop + 22);
        ctx.lineTo(clkX + Math.cos(ang1) * 5.5, yTop + 22 + Math.sin(ang1) * 5.5);
        ctx.moveTo(clkX, yTop + 22);
        ctx.lineTo(clkX + Math.cos(ang2) * 4, yTop + 22 + Math.sin(ang2) * 4);
        ctx.stroke();
      }

      // Wooden student desks & chairs with randomized textbook colors
      const txtCols = ['#2563eb', '#dc2626', '#16a34a', '#9333ea', '#f59e0b'];
      for (let dx = trackX + 24; dx < limitX - 54; dx += 78) {
        ctx.strokeStyle = '#475569';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(dx - 8, yTop + laneH - 18);
        ctx.lineTo(dx - 8, yTop + laneH - 4);
        ctx.moveTo(dx - 8, yTop + laneH - 10);
        ctx.lineTo(dx + 2, yTop + laneH - 10);
        ctx.lineTo(dx + 2, yTop + laneH - 4);
        ctx.stroke();
        ctx.fillStyle = '#b45309';
        ctx.fillRect(dx, yTop + laneH - 14, 42, 4);
        if (r() > 0.25) {
          ctx.fillStyle = txtCols[Math.floor(r() * txtCols.length)];
          ctx.fillRect(dx + 6 + r() * 16, yTop + laneH - 16.5, 11 + r() * 4, 2.5);
        }
        ctx.fillStyle = '#64748b';
        ctx.fillRect(dx + 4, yTop + laneH - 10, 3, 10);
        ctx.fillRect(dx + 35, yTop + laneH - 10, 3, 10);
      }

      // Open window sky, randomized rolling green hills, clouds & bird
      ctx.fillStyle = '#38bdf8';
      ctx.fillRect(limitX, yTop + 4, winW, laneH - 14);
      ctx.fillStyle = '#7dd3fc';
      ctx.fillRect(limitX, yTop + laneH * 0.48, winW, laneH * 0.36);
      const h1 = 18 + r() * 14;
      const h2 = 14 + r() * 14;
      ctx.fillStyle = '#22c55e';
      ctx.beginPath();
      ctx.moveTo(limitX, yTop + laneH - 10);
      ctx.quadraticCurveTo(limitX + winW * 0.35, yTop + laneH - h1, limitX + winW * 0.7, yTop + laneH - 14);
      ctx.quadraticCurveTo(limitX + winW * 0.88, yTop + laneH - h2, limitX + winW, yTop + laneH - 10);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = '#ffffff';
      const cloudX = limitX + 18 + ((tick * 0.012 + i * 25 + r() * 30) % Math.max(20, winW - 36));
      const cloudY = yTop + 18 + r() * 10;
      ctx.beginPath();
      ctx.arc(cloudX, cloudY, 7 + r() * 2, 0, Math.PI * 2);
      ctx.arc(cloudX + 9, cloudY - 2, 9 + r() * 2, 0, Math.PI * 2);
      ctx.arc(cloudX + 18, cloudY + 1, 6.5, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = '#0c4a6e';
      ctx.lineWidth = 1.2;
      const birdY = yTop + 12 + r() * 12;
      ctx.beginPath();
      ctx.moveTo(limitX + winW - 26, birdY);
      ctx.quadraticCurveTo(limitX + winW - 22, birdY - 4, limitX + winW - 18, birdY);
      ctx.quadraticCurveTo(limitX + winW - 14, birdY - 4, limitX + winW - 10, birdY);
      ctx.stroke();

      ctx.fillStyle = 'rgba(255, 255, 255, 0.25)';
      ctx.fillRect(limitX, yTop + 4, winW, 18);
      ctx.strokeStyle = '#f8fafc';
      ctx.lineWidth = 2.4;
      ctx.strokeRect(limitX, yTop + 4, winW, 18);
      ctx.fillStyle = '#f8fafc';
      ctx.strokeStyle = '#334155';
      ctx.lineWidth = 1.4;
      ctx.fillRect(limitX - 4, yTop + 2, 6, laneH - 12);
      ctx.strokeRect(limitX - 4, yTop + 2, 6, laneH - 12);
      ctx.fillStyle = '#d97706';
      ctx.fillRect(limitX - 24, yTop + laneH - 13, 38, 6);
      ctx.strokeRect(limitX - 24, yTop + laneH - 13, 38, 6);
    }
  },

  drawToken(ctx, { n, color, strokeColor, busted, progress, isWinner, exactLimit, bustT }) {
    const pitch = bustT > 0 ? Math.sin(bustT * Math.PI * 4) * 1.1 : progress < 0.9 ? Math.sin(progress * Math.PI) * -0.14 : 0.05;
    ctx.save();
    ctx.rotate(pitch);
    const tagColors = ['#facc15', '#f472b6', '#38bdf8', '#4ade80', '#fb923c', '#c084fc', '#f87171', '#2dd4bf'];
    for (let i = 0; i < n; i++) {
      const tx = -14 - i * 5.5;
      const flutter = Math.sin(progress * 38 + i * 1.3) * 2.5;
      ctx.fillStyle = tagColors[i % tagColors.length];
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 0.7;
      ctx.fillRect(tx - 4, flutter - 2, 4.5, 4.5);
      ctx.strokeRect(tx - 4, flutter - 2, 4.5, 4.5);
    }
    ctx.fillStyle = '#ffffff';
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(22, 0);
    ctx.lineTo(-14, -10);
    ctx.lineTo(-9, 0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#cbd5e1';
    ctx.beginPath();
    ctx.moveTo(22, 0);
    ctx.lineTo(-9, 0);
    ctx.lineTo(-12, 8);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#e2e8f0';
    ctx.beginPath();
    ctx.moveTo(22, 0);
    ctx.lineTo(-12, 8);
    ctx.lineTo(-14, 3);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  },

  drawBustFx(ctx, { id, limitX, drawX, drawY, cy, bustT, tick }) {

    ctx.strokeStyle = 'rgba(255, 255, 255, 0.85)';
    ctx.lineWidth = 1.6;
    for (let w = 0; w < 3; w++) {
      const wy = cy - 12 + w * 12;
      const wx = limitX + 10 + w * 14 + bustT * 28;
      ctx.beginPath();
      ctx.moveTo(wx, wy);
      ctx.bezierCurveTo(wx + 16, wy - 10, wx + 28, wy + 10, wx + 44, wy - 4);
      ctx.stroke();
    }
  },
};
