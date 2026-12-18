export default {
  id: "curling",
  name: "Curling",
  bg: "#d3e7f5",
  laneBg: "#f5fbff",
  laneAlt: "#e8f4fc",
  ink: "#091e33",
  limitColor: "#dc2626",
  hazardBg: "#b8c8d8",
  hazardLabel: "BACKLINE",
  tokenColor: "#e11d48",
  winnerColor: "#a7ff9c",
  bustColor: "#64748b",
  shape: "stone",
  trail: "ice",

  drawScenery(ctx, { trackX, trackW, limitX, headerH, laneH, count, totalH, tick, laneCheer, subwayCrowds, laneTrains, seed, themeRng }) {
    const iceGrad = ctx.createLinearGradient(trackX, headerH, limitX, headerH + totalH);
    iceGrad.addColorStop(0, 'rgba(255,255,255,0.28)');
    iceGrad.addColorStop(0.5, 'rgba(186,230,253,0.14)');
    iceGrad.addColorStop(1, 'rgba(255,255,255,0.28)');
    ctx.fillStyle = iceGrad;
    ctx.fillRect(trackX, headerH, limitX - trackX, totalH);

    // Arena stepped bleachers right behind the backline (limitX + 8 to trackX + trackW)
    const standX = limitX + 8;
    const standW = Math.max(40, trackX + trackW - standX);
    const fanColors = ['#ef4444', '#2563eb', '#16a34a', '#f59e0b', '#9333ea', '#ec4899', '#0ea5e9', '#eab308'];

    for (let i = 0; i < count; i++) {
      const yTop = headerH + i * laneH;
      const cy = yTop + laneH / 2;
      const cx = limitX - 24;

      // Center tee-line & Olympic house rings
      ctx.strokeStyle = 'rgba(37, 99, 235, 0.2)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(trackX, cy);
      ctx.lineTo(limitX, cy);
      ctx.stroke();

      [
        [30, 'rgba(37,99,235,0.22)'],
        [20, 'rgba(255,255,255,0.88)'],
        [11, 'rgba(220,38,38,0.32)'],
        [4, 'rgba(255,255,255,0.95)'],
      ].forEach(([r, col]) => {
        ctx.beginPath();
        ctx.arc(cx, cy, r, 0, Math.PI * 2);
        ctx.fillStyle = col;
        ctx.fill();
      });

      // Stepped stadium bleacher tiers behind the backline
      const cheering = Boolean(laneCheer[i]);
      const tiers = 3;
      const tierW = standW / tiers;
      for (let t = 0; t < tiers; t++) {
        const tx = standX + t * tierW;
        ctx.fillStyle = t === 0 ? '#cbd5e1' : t === 1 ? '#94a3b8' : '#64748b';
        ctx.fillRect(tx, yTop, tierW, laneH);
        ctx.fillStyle = '#475569';
        ctx.fillRect(tx, yTop, 2.5, laneH);

        // Crowd spectators sitting on each bleacher step!
        const fansPerTier = 4;
        for (let f = 0; f < fansPerTier; f++) {
          const fx = tx + tierW * 0.55;
          const fy = yTop + 13 + f * ((laneH - 22) / Math.max(1, fansPerTier - 1));
          const jump = cheering ? Math.abs(Math.sin(tick * 0.022 + i * 2 + t * 1.3 + f * 1.7)) * -7 : 0;
          const col = fanColors[(i * 7 + t * 3 + f * 2) % fanColors.length];

          ctx.save();
          ctx.translate(fx, fy + jump);
          // Torso
          ctx.fillStyle = col;
          ctx.beginPath();
          ctx.roundRect(-4, -2, 8, 7, 2);
          ctx.fill();
          // Head
          ctx.fillStyle = '#fde68a';
          ctx.strokeStyle = '#0f172a';
          ctx.lineWidth = 0.8;
          ctx.beginPath();
          ctx.arc(0, -5, 2.8, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();

          // Arms: resting calmly when watching, thrown WILDLY up in the air when cheering bullseye!
          ctx.strokeStyle = col;
          ctx.lineWidth = 1.6;
          ctx.lineCap = 'round';
          if (cheering) {
            const wave = Math.sin(tick * 0.03 + f * 2 + t) * 3;
            ctx.beginPath();
            ctx.moveTo(-3.5, -1);
            ctx.lineTo(-8, -8 + wave);
            ctx.moveTo(3.5, -1);
            ctx.lineTo(8, -8 - wave);
            ctx.stroke();
          } else {
            ctx.beginPath();
            ctx.moveTo(-4, 0);
            ctx.lineTo(-5.5, 4);
            ctx.moveTo(4, 0);
            ctx.lineTo(5.5, 4);
            ctx.stroke();
          }
          ctx.restore();
        }
      }

      // Burst of celebratory confetti over the bleachers when cheering bullseye!
      if (cheering) {
        for (let c = 0; c < 18; c++) {
          const cfX = standX + ((c * 19 + i * 13) % Math.max(20, standW - 6));
          const cfY = yTop + ((c * 29 + tick * 0.05) % (laneH - 6));
          ctx.fillStyle = fanColors[c % fanColors.length];
          ctx.fillRect(cfX, cfY, 3, 2);
        }
      }
    }
  },

  drawToken(ctx, { n, color, strokeColor, busted, progress, isWinner, exactLimit, bustT }) {
    // Accurate graphic Olympic curling stone: granite base, dark striking band, colored collar, curved gooseneck handle, n rim studs
    ctx.fillStyle = '#64748b';
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(0, 0, 18, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Lighter granite top shoulder
    ctx.fillStyle = '#cbd5e1';
    ctx.beginPath();
    ctx.arc(0, 0, 14.5, 0, Math.PI * 2);
    ctx.fill();

    // n weight studs around the striking rim
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2 + progress * 2.5;
      ctx.beginPath();
      ctx.arc(Math.cos(a) * 16.1, Math.sin(a) * 16.1, 1.8, 0, Math.PI * 2);
      ctx.fillStyle = '#facc15';
      ctx.fill();
    }

    // Colored top cap
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(0, 0, 9.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Curved gooseneck handle
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 3.2;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-6, 1.5);
    ctx.quadraticCurveTo(0, -3.5, 6.5, 0);
    ctx.stroke();
    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.arc(-6, 1.5, 2, 0, Math.PI * 2);
    ctx.fill();
  },
};
