export default {
  id: "shuffleboard",
  name: "Shuffleboard",
  bg: "#b58453",
  laneBg: "#e8c99e",
  laneAlt: "#deb987",
  ink: "#261708",
  limitColor: "#b91c1c",
  hazardBg: "#1f1207",
  hazardLabel: "GUTTER",
  tokenColor: "#1d4ed8",
  winnerColor: "#a7ff9c",
  bustColor: "#ff6831",
  shape: "puck",
  trail: "wax",

  drawScenery(ctx, { trackX, trackW, limitX, headerH, laneH, count, totalH, tick, laneCheer, subwayCrowds, laneTrains, seed, themeRng }) {
    // Rich maple planks + randomized wood grain knots + numbered scoring zones + recessed gutter
    ctx.strokeStyle = 'rgba(70, 38, 10, 0.09)';
    ctx.lineWidth = 1;
    for (let y = headerH + 8; y < headerH + totalH; y += 9) {
      ctx.beginPath();
      ctx.moveTo(trackX, y);
      ctx.lineTo(limitX, y);
      ctx.stroke();
    }
    ctx.fillStyle = 'rgba(120, 53, 15, 0.1)';
    for (let k = 0; k < 12; k++) {
      const kx = trackX + 20 + themeRng() * Math.max(40, limitX - trackX - 40);
      const ky = headerH + 10 + themeRng() * Math.max(20, totalH - 20);
      ctx.beginPath();
      ctx.ellipse(kx, ky, 4 + themeRng() * 5, 1.5 + themeRng() * 1.2, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.strokeStyle = 'rgba(120, 40, 12, 0.32)';
    ctx.lineWidth = 1.5;
    [0.35, 0.65, 0.85].forEach((f, idx) => {
      const lx = trackX + (limitX - trackX) * f;
      ctx.beginPath();
      ctx.moveTo(lx, headerH);
      ctx.lineTo(lx, headerH + totalH);
      ctx.stroke();
      ctx.fillStyle = 'rgba(120, 40, 12, 0.42)';
      ctx.font = '600 12px Chillax, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(String(idx + 1), lx + 14, headerH + 16);
    });
    const gGrad = ctx.createLinearGradient(limitX, headerH, limitX + 26, headerH);
    gGrad.addColorStop(0, '#140b04');
    gGrad.addColorStop(0.5, '#2b180a');
    gGrad.addColorStop(1, '#1c0f06');
    ctx.fillStyle = gGrad;
    ctx.fillRect(limitX, headerH, trackX + trackW - limitX, totalH);
    ctx.fillStyle = '#d97706';
    ctx.fillRect(limitX - 3, headerH, 4, totalH);
  },

  drawToken(ctx, { n, color, strokeColor, busted, progress, isWinner, exactLimit, bustT }) {
    // Crisp isometric chrome-and-cap shuffleboard weights stacked n high (flat graphic cel-shading, no black smudge)
    for (let i = 0; i < n; i++) {
      const dy = -i * 3;
      // Chrome lower rim cylinder
      ctx.fillStyle = '#94a3b8';
      ctx.strokeStyle = '#1e293b';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.ellipse(0, dy + 2, 15.5, 10.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Polished steel top bevel
      ctx.fillStyle = '#e2e8f0';
      ctx.beginPath();
      ctx.ellipse(0, dy, 15, 10, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Colored plastic center cap
      ctx.fillStyle = i === n - 1 ? color : '#d97706';
      ctx.beginPath();
      ctx.ellipse(0, dy, 10.5, 6.8, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
    // Crisp specular arc on top cap
    ctx.strokeStyle = 'rgba(255,255,255,0.75)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.ellipse(0, -(n - 1) * 3, 6.5, 4, 0, Math.PI * 1.1, Math.PI * 1.75);
    ctx.stroke();
  },
};
