import { drawFlamesAndSmoke } from '../fx.js';

export default {
  id: "rocket",
  name: "Orbital Burn",
  bg: "#050814",
  laneBg: "#0c1328",
  laneAlt: "#090f21",
  ink: "#ffffff",
  limitColor: "#38bdf8",
  hazardBg: "#0c4a6e",
  hazardLabel: "EARTH IMPACT",
  tokenColor: "#f97316",
  winnerColor: "#a7ff9c",
  bustColor: "#ff6831",
  shape: "rocket",
  trail: "flame",

  drawScenery(ctx, { trackX, trackW, limitX, headerH, laneH, count, totalH, tick, laneCheer, subwayCrowds, laneTrains, seed, themeRng }) {
    // Seeded randomized starfield + accurate stylized vector Earth on the right
    for (let i = 0; i < 85; i++) {
      const sx = trackX + themeRng() * Math.max(1, limitX - trackX + 20);
      const sy = headerH + themeRng() * Math.max(1, totalH);
      const sz = themeRng() > 0.8 ? 2.2 : themeRng() > 0.45 ? 1.5 : 1.0;
      const tint = themeRng();
      const alpha = 0.3 + 0.65 * (0.5 + 0.5 * Math.sin(tick * 0.0025 + i * 1.9));
      ctx.fillStyle =
        tint > 0.85
          ? `rgba(186,230,253,${alpha.toFixed(2)})`
          : tint > 0.72
            ? `rgba(254,240,138,${alpha.toFixed(2)})`
            : `rgba(255,255,255,${alpha.toFixed(2)})`;
      ctx.fillRect(sx, sy, sz, sz);
    }

    ctx.save();
    ctx.beginPath();
    ctx.rect(trackX, headerH, trackW, totalH);
    ctx.clip();

    const earthR = Math.max(210, totalH * 1.25);
    const earthCy = headerH + totalH * 0.5;
    const earthCx = limitX + earthR + 4;

    // Crisp layered atmospheric halo rings (flat translucent bands instead of muddy blur)
    [
      [earthR + 18, 'rgba(56, 189, 248, 0.12)'],
      [earthR + 10, 'rgba(56, 189, 248, 0.24)'],
      [earthR + 4, 'rgba(125, 211, 252, 0.55)'],
    ].forEach(([r, col]) => {
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.arc(earthCx, earthCy, r, 0, Math.PI * 2);
      ctx.fill();
    });

    // Deep ocean base disc
    ctx.fillStyle = '#0b4f8a';
    ctx.beginPath();
    ctx.arc(earthCx, earthCy, earthR, 0, Math.PI * 2);
    ctx.fill();

    // Clip all Earth surface features to the globe disc
    ctx.save();
    ctx.beginPath();
    ctx.arc(earthCx, earthCy, earthR, 0, Math.PI * 2);
    ctx.clip();

    // Subtle sunlit ocean shelf band along the left limb
    ctx.fillStyle = '#0e69b2';
    ctx.beginPath();
    ctx.arc(earthCx - 16, earthCy - 18, earthR * 0.96, 0, Math.PI * 2);
    ctx.fill();

    // Accurate jagged multi-point continent polygons (Americas / Greenland / Africa-Europe inspired)
    const drawPoly = (pts, fill, stroke) => {
      ctx.beginPath();
      pts.forEach(([px, py], i) => (i === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py)));
      ctx.closePath();
      ctx.fillStyle = fill;
      ctx.fill();
      if (stroke) {
        ctx.strokeStyle = stroke;
        ctx.lineWidth = 1;
        ctx.stroke();
      }
    };

    const ox = limitX + 6;
    const h = totalH;

    // Northern polar ice cap
    drawPoly(
      [
        [ox + 4, headerH - 4],
        [ox + 185, headerH - 4],
        [ox + 150, headerH + h * 0.1],
        [ox + 108, headerH + h * 0.08],
        [ox + 74, headerH + h * 0.13],
        [ox + 38, headerH + h * 0.09],
        [ox + 10, headerH + h * 0.12],
      ],
      '#e2f1fa',
      '#bae6fd'
    );

    // Rich Northern landmass (broad jagged continent spanning left-to-right)
    drawPoly(
      [
        [ox + 14, headerH + h * 0.16],
        [ox + 52, headerH + h * 0.12],
        [ox + 92, headerH + h * 0.16],
        [ox + 132, headerH + h * 0.13],
        [ox + 178, headerH + h * 0.22],
        [ox + 162, headerH + h * 0.36],
        [ox + 126, headerH + h * 0.41],
        [ox + 102, headerH + h * 0.35],
        [ox + 82, headerH + h * 0.46],
        [ox + 56, headerH + h * 0.49],
        [ox + 42, headerH + h * 0.4],
        [ox + 18, headerH + h * 0.36],
        [ox + 10, headerH + h * 0.24],
      ],
      '#2e8b57',
      '#1e663f'
    );
    // Mountain & arid plateau inside northern continent
    drawPoly(
      [
        [ox + 44, headerH + h * 0.21],
        [ox + 96, headerH + h * 0.2],
        [ox + 114, headerH + h * 0.3],
        [ox + 76, headerH + h * 0.35],
        [ox + 38, headerH + h * 0.31],
      ],
      '#a8b068'
    );
    drawPoly(
      [
        [ox + 122, headerH + h * 0.21],
        [ox + 158, headerH + h * 0.24],
        [ox + 146, headerH + h * 0.34],
        [ox + 118, headerH + h * 0.31],
      ],
      '#c7b370'
    );

    // Broad Equatorial / Southern landmass (spanning into the lower right)
    drawPoly(
      [
        [ox + 26, headerH + h * 0.53],
        [ox + 68, headerH + h * 0.51],
        [ox + 114, headerH + h * 0.48],
        [ox + 164, headerH + h * 0.55],
        [ox + 186, headerH + h * 0.68],
        [ox + 158, headerH + h * 0.84],
        [ox + 118, headerH + h * 0.92],
        [ox + 76, headerH + h * 0.97],
        [ox + 52, headerH + h * 0.87],
        [ox + 46, headerH + h * 0.75],
        [ox + 22, headerH + h * 0.67],
        [ox + 18, headerH + h * 0.58],
      ],
      '#2d8a4e',
      '#1b5e34'
    );
    // Sahara / desert ochre & highland bands
    drawPoly(
      [
        [ox + 48, headerH + h * 0.56],
        [ox + 118, headerH + h * 0.56],
        [ox + 142, headerH + h * 0.67],
        [ox + 92, headerH + h * 0.72],
        [ox + 44, headerH + h * 0.65],
      ],
      '#cfb66f'
    );
    drawPoly(
      [
        [ox + 76, headerH + h * 0.76],
        [ox + 116, headerH + h * 0.78],
        [ox + 102, headerH + h * 0.89],
        [ox + 66, headerH + h * 0.84],
      ],
      '#94a65e'
    );

    // Coastal islands
    drawPoly(
      [
        [ox + 10, headerH + h * 0.44],
        [ox + 24, headerH + h * 0.43],
        [ox + 20, headerH + h * 0.5],
      ],
      '#34a060'
    );
    drawPoly(
      [
        [ox + 12, headerH + h * 0.76],
        [ox + 28, headerH + h * 0.74],
        [ox + 34, headerH + h * 0.83],
        [ox + 18, headerH + h * 0.85],
      ],
      '#2e8b57'
    );

    // Crisp stylized cloud ribbons (thin sweeping atmospheric bands, not blobs)
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.78)';
    ctx.lineCap = 'round';
    [
      [0.2, 18, 86, 3.2],
      [0.36, 46, 118, 2.4],
      [0.51, 14, 72, 3.0],
      [0.68, 36, 112, 2.6],
      [0.84, 22, 84, 3.2],
    ].forEach(([yf, x1, x2, lw], idx) => {
      const drift = Math.sin(tick * 0.0004 + idx * 1.4) * 5;
      const cy = headerH + h * yf;
      ctx.lineWidth = lw;
      ctx.beginPath();
      ctx.moveTo(ox + x1 + drift, cy);
      ctx.quadraticCurveTo(ox + (x1 + x2) / 2 + drift, cy - 6, ox + x2 + drift, cy + 2);
      ctx.stroke();
    });

    // Curved night-side terminator shadow following Earth's spherical curvature
    ctx.fillStyle = 'rgba(5, 12, 30, 0.32)';
    ctx.beginPath();
    ctx.arc(earthCx + earthR * 0.42, earthCy + 12, earthR * 0.92, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();

    // Crisp sunlit cyan limb edge right at limitX
    ctx.strokeStyle = '#7dd3fc';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(earthCx, earthCy, earthR, Math.PI - 0.52, Math.PI + 0.52);
    ctx.stroke();

    ctx.restore();
  },

  drawToken(ctx, { n, color, strokeColor, busted, progress, isWinner, exactLimit, bustT }) {
    // SpaceX Falcon 9 Booster: only executes the 180° landing flip, leg deploy & retro-burn when actually reaching Earth (exactLimit)!
    // Short rockets coast nose-first in deep space; busted rockets slam nose-first into Earth without landing.
    const canLand = exactLimit && !busted;
    const flipRaw = canLand ? Math.max(0, Math.min(1, (progress - 0.44) / 0.26)) : 0;
    const flipEase = flipRaw < 0.5 ? 2 * flipRaw * flipRaw : 1 - Math.pow(-2 * flipRaw + 2, 2) / 2;
    const legDeploy = canLand ? Math.max(0, Math.min(1, (progress - 0.66) / 0.2)) : 0;
    const retroBurn = canLand && progress > 0.62 && progress < 0.96 && bustT === 0;

    ctx.save();
    // Smooth 180° SpaceX flip so engines face Earth on approach!
    ctx.rotate(flipEase * Math.PI);

    const rearX = -10 - n * 4.2;

    // Retro-propulsive braking flame firing out of the Merlin engines once flipped!
    if (retroBurn) {
      const flicker = 0.8 + 0.35 * Math.sin(progress * 110);
      const flameLen = (1 - (progress - 0.62) / 0.38) * 30 * flicker + 8;
      ctx.fillStyle = '#f97316';
      ctx.beginPath();
      ctx.moveTo(rearX - 4, -5.5);
      ctx.lineTo(rearX - 6 - flameLen, 0);
      ctx.lineTo(rearX - 4, 5.5);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#fef08a';
      ctx.beginPath();
      ctx.moveTo(rearX - 4, -3);
      ctx.lineTo(rearX - 5 - flameLen * 0.6, 0);
      ctx.lineTo(rearX - 4, 3);
      ctx.closePath();
      ctx.fill();
    }

    // Merlin engine cluster bell
    ctx.fillStyle = '#1e293b';
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.moveTo(rearX, -5);
    ctx.lineTo(rearX - 5, -6.5);
    ctx.lineTo(rearX - 5, 6.5);
    ctx.lineTo(rearX, 5);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // SpaceX carbon-fiber landing legs unfolding smoothly outward from the booster base!
    const legAngle = legDeploy * 0.95;
    [-1, 1].forEach((dir) => {
      ctx.save();
      ctx.translate(rearX + 2, dir * 6.5);
      ctx.rotate(dir * (Math.PI - legAngle));
      ctx.fillStyle = '#0f172a';
      ctx.strokeStyle = '#64748b';
      ctx.lineWidth = 0.8;
      ctx.beginPath();
      ctx.moveTo(0, -1.4);
      ctx.lineTo(15, -0.7);
      ctx.lineTo(15, 0.7);
      ctx.lineTo(0, 1.4);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    });

    // Sleek white Falcon 9 cylindrical booster body (upper white, lower cool grey cel-shadow)
    ctx.fillStyle = '#f8fafc';
    ctx.beginPath();
    ctx.moveTo(22, 0);
    ctx.quadraticCurveTo(15, -7.2, rearX, -6.8);
    ctx.lineTo(rearX, 6.8);
    ctx.quadraticCurveTo(15, 7.2, 22, 0);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#cbd5e1';
    ctx.beginPath();
    ctx.moveTo(22, 0);
    ctx.lineTo(rearX, 0);
    ctx.lineTo(rearX, 6.8);
    ctx.quadraticCurveTo(15, 7.2, 22, 0);
    ctx.closePath();
    ctx.fill();

    // Black carbon interstage & titanium grid fins near the nose/top
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(10, -6.8, 5, 13.6);
    // Grid fins sticking out slightly on top & bottom of interstage
    ctx.fillStyle = '#475569';
    ctx.fillRect(11.5, -10.5, 2.4, 3.8);
    ctx.fillRect(11.5, 6.7, 2.4, 3.8);

    // Colored nose fairing tip
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(22, 0);
    ctx.quadraticCurveTo(18, -5.2, 15, -6.2);
    ctx.lineTo(15, 6.2);
    ctx.quadraticCurveTo(18, 5.2, 22, 0);
    ctx.closePath();
    ctx.fill();

    // Crisp outer booster outline
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.moveTo(22, 0);
    ctx.quadraticCurveTo(15, -7.2, rearX, -6.8);
    ctx.lineTo(rearX, 6.8);
    ctx.quadraticCurveTo(15, 7.2, 22, 0);
    ctx.closePath();
    ctx.stroke();

    // n circular stage portholes / marker bands along the white booster
    for (let i = 0; i < n; i++) {
      const px = 6 - i * 4.2;
      ctx.beginPath();
      ctx.arc(px, 0, 1.9, 0, Math.PI * 2);
      ctx.fillStyle = '#38bdf8';
      ctx.fill();
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 0.9;
      ctx.stroke();
    }
    ctx.restore();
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
