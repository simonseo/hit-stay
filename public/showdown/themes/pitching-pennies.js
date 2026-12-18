export default {
  id: "pitching-pennies",
  name: "Pitching Pennies",
  bg: "#c3cbc3",
  laneBg: "#e5eae5",
  laneAlt: "#d9e0d9",
  ink: "#172017",
  limitColor: "#7f1d1d",
  hazardBg: "#5c1818",
  hazardLabel: "WALL HIT",
  tokenColor: "#b45309",
  winnerColor: "#a7ff9c",
  bustColor: "#ff6831",
  shape: "coin",
  trail: "arc",

  drawScenery(ctx, { trackX, trackW, limitX, headerH, laneH, count, totalH, tick, laneCheer, subwayCrowds, laneTrains, seed, themeRng }) {
    // Concrete sidewalk slabs + randomized hairline cracks & weeds + THICK full-depth red-brick wall!
    ctx.strokeStyle = 'rgba(0,0,0,0.14)';
    ctx.lineWidth = 1.5;
    for (let x = trackX + 80; x < limitX; x += 80) {
      ctx.beginPath();
      ctx.moveTo(x, headerH);
      ctx.lineTo(x, headerH + totalH);
      ctx.stroke();
    }
    // Randomized tiny sidewalk pebbles & cracks
    for (let c = 0; c < 14; c++) {
      const cx = trackX + 18 + themeRng() * Math.max(40, limitX - trackX - 36);
      const cy = headerH + 12 + themeRng() * Math.max(20, totalH - 24);
      ctx.strokeStyle = 'rgba(0,0,0,0.12)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(cx + 6 + themeRng() * 8, cy + (themeRng() - 0.5) * 6);
      ctx.stroke();
    }
    // Mortar base for thick brick wall
    const wallX = limitX - 4;
    const wallW = trackX + trackW - wallX;
    ctx.fillStyle = '#d6d3d1';
    ctx.fillRect(wallX, headerH, wallW, totalH);

    // Running-bond red-brick courses across the full wall thickness
    const brickW = 20;
    const brickH = 10;
    for (let row = 0; row * brickH < totalH; row++) {
      const by = headerH + row * brickH;
      const offset = row % 2 === 0 ? 0 : -brickW / 2;
      for (let bx = wallX + offset; bx < wallX + wallW; bx += brickW) {
        const rx = Math.max(wallX + 1, bx + 1);
        const rw = Math.min(wallX + wallW - rx - 1, bx + brickW - rx - 1);
        if (rw <= 1) continue;
        ctx.fillStyle = (row + Math.floor(bx / brickW)) % 3 === 0 ? '#991b1b' : '#b91c1c';
        ctx.fillRect(rx, by + 1, rw, brickH - 2);
      }
    }
    // Crisp stone coping trim along the left impact edge of the brick wall + shadow cast onto sidewalk
    ctx.fillStyle = 'rgba(0,0,0,0.18)';
    ctx.fillRect(wallX - 6, headerH, 6, totalH);
    ctx.fillStyle = '#78716c';
    ctx.fillRect(wallX, headerH, 4, totalH);
    ctx.fillStyle = '#e7e5e4';
    ctx.fillRect(wallX, headerH, 1.5, totalH);
  },

  drawToken(ctx, { n, color, strokeColor, busted, progress, isWinner, exactLimit, bustT }) {
    // Crisp copper penny with milled rim & embossed emblem; spin speed = n
    const spinFreq = 4 + n * 3.5;
    const squash = progress < 0.92 ? 0.32 + 0.68 * Math.abs(Math.cos(progress * Math.PI * spinFreq)) : 0.72;
    if (progress < 0.9 && bustT === 0) {
      ctx.save();
      ctx.strokeStyle = 'rgba(217, 119, 6, 0.55)';
      ctx.lineWidth = 1.4;
      for (let i = 0; i < n; i++) {
        const r = 17 + i * 2.2;
        const a0 = progress * spinFreq * 1.4 + i * 0.9;
        ctx.beginPath();
        ctx.arc(0, 0, r, a0, a0 + 0.85);
        ctx.stroke();
      }
      ctx.restore();
    }
    // Coin edge thickness
    ctx.fillStyle = '#78350f';
    ctx.beginPath();
    ctx.ellipse(0, 2.2, 15.5, 14 * squash, 0, 0, Math.PI * 2);
    ctx.fill();
    // Copper face
    ctx.fillStyle = color;
    ctx.strokeStyle = '#451a03';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.ellipse(0, 0, 15.5, 14 * squash, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // Inner milled ring + central star/emblem
    ctx.strokeStyle = '#fde68a';
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.ellipse(0, 0, 11.5, 10 * squash, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = '#fde68a';
    ctx.beginPath();
    ctx.ellipse(0, 0, 4.5, 4 * squash, 0, 0, Math.PI * 2);
    ctx.fill();
  },
};
