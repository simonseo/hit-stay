export default {
  id: "sled",
  name: "Sled to the Cliff",
  bg: "#c7dff2",
  laneBg: "#f4faff",
  laneAlt: "#e6f2fb",
  ink: "#0c2033",
  limitColor: "#ea580c",
  hazardBg: "#0f172a",
  hazardLabel: "CLIFF DROP",
  tokenColor: "#2563eb",
  winnerColor: "#a7ff9c",
  bustColor: "#ff6831",
  shape: "sled",
  trail: "snow",

  drawScenery(ctx, { trackX, trackW, limitX, headerH, laneH, count, totalH, tick, laneCheer, subwayCrowds, laneTrains, seed, themeRng }) {
    // Crisp graphic alpine cliff: deep slate valley, distant jagged peaks, faceted cel-shaded rock ledges, sharp snow cornice
    const chasmW = trackX + trackW - limitX;
    ctx.fillStyle = '#1b2b40';
    ctx.fillRect(limitX, headerH, chasmW, totalH);

    // Distant backlit alpine peak silhouettes (randomized ridge heights per round)
    const pk1 = headerH + totalH * (0.16 + themeRng() * 0.16);
    const pk2 = headerH + totalH * (0.44 + themeRng() * 0.18);
    const pk3 = headerH + totalH * (0.12 + themeRng() * 0.18);
    ctx.fillStyle = '#2c415e';
    ctx.beginPath();
    ctx.moveTo(limitX + 18, headerH + totalH);
    ctx.lineTo(limitX + chasmW * (0.4 + themeRng() * 0.12), pk1);
    ctx.lineTo(limitX + chasmW * 0.68, pk2);
    ctx.lineTo(limitX + chasmW * (0.86 + themeRng() * 0.08), pk3);
    ctx.lineTo(limitX + chasmW, headerH + totalH);
    ctx.closePath();
    ctx.fill();

    // Sunlit snow facets on distant peaks
    ctx.fillStyle = '#476589';
    ctx.beginPath();
    ctx.moveTo(limitX + chasmW * 0.46, pk1);
    ctx.lineTo(limitX + chasmW * 0.34, pk1 + totalH * 0.28);
    ctx.lineTo(limitX + chasmW * 0.49, pk1 + totalH * 0.22);
    ctx.closePath();
    ctx.fill();

    // Randomized evergreen pine silhouettes deep on the valley floor
    for (let i = 0; i < 10; i++) {
      const tx = limitX + 38 + themeRng() * Math.max(24, chasmW - 46);
      const ty = headerH + 18 + themeRng() * Math.max(24, totalH - 30);
      const ts = 0.75 + themeRng() * 0.6;
      ctx.fillStyle = '#173832';
      ctx.beginPath();
      ctx.moveTo(tx, ty - 8 * ts);
      ctx.lineTo(tx - 4.5 * ts, ty + 2 * ts);
      ctx.lineTo(tx + 4.5 * ts, ty + 2 * ts);
      ctx.closePath();
      ctx.fill();
    }

    // Faceted low-poly granite cliff wall (alternating sunlit & shadowed geometric triangles/quads)
    const step = 22;
    for (let y = headerH; y < headerH + totalH; y += step) {
      const y2 = Math.min(headerH + totalH, y + step);
      const midY = (y + y2) / 2;
      const out1 = 22 + ((y / step) % 2 === 0 ? 6 : 0);
      const out2 = 16 + ((y / step) % 2 === 0 ? 0 : 7);

      // Shadowed lower rock facet
      ctx.fillStyle = '#334155';
      ctx.beginPath();
      ctx.moveTo(limitX - 2, y);
      ctx.lineTo(limitX + out1, midY);
      ctx.lineTo(limitX + out2, y2);
      ctx.lineTo(limitX - 2, y2);
      ctx.closePath();
      ctx.fill();

      // Sunlit upper rock facet
      ctx.fillStyle = '#64748b';
      ctx.beginPath();
      ctx.moveTo(limitX - 2, y);
      ctx.lineTo(limitX + out2 + 2, y);
      ctx.lineTo(limitX + out1, midY);
      ctx.closePath();
      ctx.fill();

      // Crisp facet crease line
      ctx.strokeStyle = '#1e293b';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(limitX - 1, y);
      ctx.lineTo(limitX + out1, midY);
      ctx.lineTo(limitX + out2, y2);
      ctx.stroke();
    }

    // Crisp cast shadow under overhanging snow cornice
    ctx.fillStyle = 'rgba(15, 23, 42, 0.45)';
    ctx.fillRect(limitX + 1, headerH, 6, totalH);

    // Crisp flat-shaded snow cornice lip
    ctx.fillStyle = '#ffffff';
    ctx.strokeStyle = '#93c5fd';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(limitX - 8, headerH);
    for (let y = headerH; y <= headerH + totalH; y += 14) {
      ctx.lineTo(limitX + 3 + ((y / 14) % 2 === 0 ? 2.5 : -1), y);
    }
    ctx.lineTo(limitX - 8, headerH + totalH);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Subtle snow flurries
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    for (let i = 0; i < 24; i++) {
      const sx = trackX + ((i * 83 + tick * 0.02) % Math.max(1, limitX - trackX));
      const sy = headerH + ((i * 47 + tick * 0.03) % Math.max(1, totalH));
      ctx.fillRect(sx, sy, 2, 2);
    }
  },

  drawToken(ctx, { n, color, strokeColor, busted, progress, isWinner, exactLimit, bustT }) {
    // Crisp wooden toboggan/sled with curved runners & n bundled riders (torso + head + knit beanies + trailing scarf)
    const rearX = -12 - n * 6.5;
    const deckW = 18 - rearX;

    // Steel runners underneath
    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(rearX - 2, 11);
    ctx.lineTo(17, 11);
    ctx.quadraticCurveTo(25, 11, 23, 2);
    ctx.stroke();
    // Runner struts
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(rearX + 6, 6);
    ctx.lineTo(rearX + 6, 11);
    ctx.moveTo(10, 6);
    ctx.lineTo(10, 11);
    ctx.stroke();

    // Wooden sled deck (cel-shaded flat timber slats)
    ctx.fillStyle = color;
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.roundRect(rearX, -2, deckW, 8.5, 2.5);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.28)';
    ctx.fillRect(rearX + 2, -1, deckW - 4, 2.5);

    // n riders sitting along the sled with colorful knit beanies
    const hats = ['#ef4444', '#f59e0b', '#10b981', '#3b82f6', '#8b5cf6', '#ec4899', '#14b8a6', '#eab308'];
    for (let i = 0; i < n; i++) {
      const rx = 8 - i * 6.5;
      // Coat torso
      ctx.fillStyle = '#1e293b';
      ctx.beginPath();
      ctx.roundRect(rx - 3.2, -7.5, 6.4, 6.5, 2);
      ctx.fill();
      // Head
      ctx.fillStyle = '#fde68a';
      ctx.beginPath();
      ctx.arc(rx, -11, 3.3, 0, Math.PI * 2);
      ctx.fill();
      // Knit beanie
      ctx.fillStyle = hats[i % hats.length];
      ctx.beginPath();
      ctx.arc(rx, -12, 3.4, Math.PI, 0);
      ctx.fill();
      // Trailing scarf on rear rider
      if (i === n - 1) {
        ctx.strokeStyle = '#ff6831';
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.moveTo(rx - 2, -7);
        ctx.quadraticCurveTo(rx - 10, -11 + Math.sin(progress * 45) * 3, rx - 17, -8);
        ctx.stroke();
      }
    }
  },
};
