import { drawFlamesAndSmoke } from '../fx.js';

export default {
  id: "game-of-chicken",
  name: "Game of Chicken",
  bg: "#0d1321",
  laneBg: "#1b2434",
  laneAlt: "#161f2d",
  ink: "#f8fafc",
  limitColor: "#f97316",
  hazardBg: "#061529",
  hazardLabel: "SEA CLIFF",
  tokenColor: "#38bdf8",
  winnerColor: "#a7ff9c",
  bustColor: "#ff6831",
  shape: "car",
  trail: "skid",

  drawScenery(ctx, { trackX, trackW, limitX, headerH, laneH, count, totalH, tick, laneCheer, subwayCrowds, laneTrains, seed, themeRng }) {
    // Highway lane dashes + faceted coastal headland cliff + crisp ocean surf + steel guardrail
    ctx.save();
    ctx.strokeStyle = 'rgba(250, 204, 21, 0.65)';
    ctx.setLineDash([16, 12]);
    ctx.lineWidth = 2;
    for (let i = 1; i < count; i++) {
      const ly = headerH + i * laneH;
      ctx.beginPath();
      ctx.moveTo(trackX, ly);
      ctx.lineTo(limitX - 6, ly);
      ctx.stroke();
    }
    ctx.restore();

    const dropW = trackX + trackW - limitX;
    // Layered flat deep ocean bands
    ctx.fillStyle = '#071c36';
    ctx.fillRect(limitX, headerH, dropW, totalH);
    ctx.fillStyle = '#0b294d';
    ctx.fillRect(limitX + 26, headerH, Math.max(0, dropW - 26), totalH);
    ctx.fillStyle = '#0f3661';
    ctx.fillRect(limitX + 64, headerH, Math.max(0, dropW - 64), totalH);

    // Multiple rows of crisp animated ocean waves & surf foam across the sea!
    for (let col = 0; col < 3; col++) {
      const baseX = limitX + 32 + col * 36;
      if (baseX > limitX + dropW - 8) break;
      ctx.strokeStyle = col === 0 ? 'rgba(224, 242, 254, 0.72)' : 'rgba(186, 230, 253, 0.42)';
      ctx.lineWidth = col === 0 ? 2.2 : 1.5;
      for (let y = headerH + 8 + col * 7; y < headerH + totalH - 6; y += 20) {
        const waveOff = Math.sin(tick * 0.0025 + y * 0.12 + col * 1.4) * 3.5;
        ctx.beginPath();
        ctx.moveTo(baseX + waveOff, y);
        ctx.quadraticCurveTo(baseX + 8 + waveOff, y + 6, baseX + 1 + waveOff, y + 12);
        ctx.stroke();
      }
    }

    // Floating shark fin patrolling through the ocean waves with crisp V-wake trailing strictly behind its back edge
    const sharkPhase = tick * 0.0012;
    const sharkX = limitX + Math.min(dropW - 26, 76) + Math.sin(sharkPhase) * 14;
    const sharkY = headerH + totalH * 0.48 + Math.cos(tick * 0.0016) * (totalH * 0.22);
    const dir = Math.cos(sharkPhase) >= 0 ? 1 : -1; // +1 swimming right, -1 swimming left
    ctx.save();
    ctx.translate(sharkX, sharkY);
    ctx.scale(dir, 1);
    // White V-ripple wake trailing strictly BEHIND the fin (negative X in local space)
    ctx.strokeStyle = 'rgba(224, 242, 254, 0.72)';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(-4, 4);
    ctx.lineTo(-18, 0.5);
    ctx.moveTo(-4, 4);
    ctx.lineTo(-17, 7.5);
    ctx.stroke();
    // Crisp curved shark dorsal fin (swept leading edge on +X, notched trailing edge on -X)
    ctx.fillStyle = '#334155';
    ctx.strokeStyle = '#cbd5e1';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(7, 4);
    ctx.quadraticCurveTo(2, -9, -5, -8.5);
    ctx.quadraticCurveTo(-2, -1, -5, 4);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    // Faceted coastal basalt cliff wall (randomized rock protrusion per facet)
    const step = 20;
    for (let y = headerH; y < headerH + totalH; y += step) {
      const y2 = Math.min(headerH + totalH, y + step);
      const midY = (y + y2) / 2;
      const out = 19 + themeRng() * 11;
      ctx.fillStyle = '#1e293b';
      ctx.beginPath();
      ctx.moveTo(limitX - 2, y);
      ctx.lineTo(limitX + out, midY);
      ctx.lineTo(limitX + out - 6, y2);
      ctx.lineTo(limitX - 2, y2);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = '#475569';
      ctx.beginPath();
      ctx.moveTo(limitX - 2, y);
      ctx.lineTo(limitX + out - 4, y);
      ctx.lineTo(limitX + out, midY);
      ctx.closePath();
      ctx.fill();
    }

    // Steel W-beam guardrail + chevron hazard posts
    ctx.fillStyle = '#94a3b8';
    ctx.fillRect(limitX - 6, headerH, 4, totalH);
    for (let y = headerH + 4; y < headerH + totalH; y += 16) {
      ctx.fillStyle = ((y - headerH) / 16) % 2 === 0 ? '#f97316' : '#f8fafc';
      ctx.fillRect(limitX - 7, y, 6, 6);
    }
  },

  drawToken(ctx, { n, color, strokeColor, busted, progress, isWinner, exactLimit, bustT }) {
    // Crisp top-down stretch sports car: tapered hood, rear spoiler, n cabin windows, twin headlight cones
    const rearX = -16 - n * 5;
    const bodyW = 22 - rearX;

    // Flat translucent headlight beams
    ctx.fillStyle = 'rgba(254, 240, 138, 0.22)';
    ctx.beginPath();
    ctx.moveTo(22, -8);
    ctx.lineTo(78, -20);
    ctx.lineTo(78, 20);
    ctx.lineTo(22, 8);
    ctx.closePath();
    ctx.fill();

    // Tires
    ctx.fillStyle = '#09090b';
    [
      [rearX + 5, -12.5],
      [9, -12.5],
      [rearX + 5, 9],
      [9, 9],
    ].forEach(([wx, wy]) => ctx.fillRect(wx, wy, 9, 3.5));

    // Tapered car chassis (flat cel-shaded body + hood stripe)
    ctx.fillStyle = color;
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.roundRect(rearX, -10.5, bodyW, 21, [4, 7, 7, 4]);
    ctx.fill();
    ctx.stroke();

    // Subtle roof highlight band
    ctx.fillStyle = 'rgba(255,255,255,0.22)';
    ctx.fillRect(rearX + 4, -8.5, bodyW - 10, 4);

    // Rear wing spoiler
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(rearX + 1, -10, 3, 20);

    // Sloped front windshield + n cabin windows
    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.roundRect(10, -7.5, 5, 15, 2);
    ctx.fill();
    for (let i = 0; i < n; i++) {
      const wx = 4.5 - i * 5;
      ctx.fillStyle = '#1e293b';
      ctx.strokeStyle = '#94a3b8';
      ctx.lineWidth = 0.7;
      ctx.beginPath();
      ctx.roundRect(wx, -7, 3.6, 14, 1.2);
      ctx.fill();
      ctx.stroke();
    }

    // Headlights & brake lights
    ctx.fillStyle = '#fef08a';
    ctx.fillRect(20, -8.5, 2.5, 4);
    ctx.fillRect(20, 4.5, 2.5, 4);
    if (progress > 0.45) {
      ctx.fillStyle = '#ef4444';
      ctx.fillRect(rearX - 1, -9, 3, 5);
      ctx.fillRect(rearX - 1, 4, 3, 5);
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
