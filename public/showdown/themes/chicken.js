export default {
  id: "chicken",
  name: "Chicken to the Nest",
  bg: "#d9ead3",
  laneBg: "#eef7e8",
  laneAlt: "#e3f0da",
  ink: "#1f2e16",
  limitColor: "#b45309",
  hazardBg: "#1c120c",
  hazardLabel: "RAVINE CRACK",
  tokenColor: "#f59e0b",
  winnerColor: "#a7ff9c",
  bustColor: "#ff6831",
  shape: "chicken",
  trail: "dust",

  drawScenery(ctx, { trackX, trackW, limitX, headerH, laneH, count, totalH, tick, laneCheer, subwayCrowds, laneTrains, seed, themeRng }) {
    // Randomized meadow grass tufts + wildflowers + jagged ravine crack + woven straw nest
    const flowerCols = ['#fde047', '#ffffff', '#f472b6', '#fb923c'];
    for (let i = 0; i < 34; i++) {
      const gx = trackX + 18 + themeRng() * Math.max(40, limitX - trackX - 56);
      const gy = headerH + 10 + themeRng() * Math.max(20, totalH - 20);
      const gh = 4 + themeRng() * 4;
      ctx.strokeStyle = 'rgba(22, 101, 52, 0.26)';
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.moveTo(gx, gy);
      ctx.lineTo(gx - 2 - themeRng() * 2.5, gy - gh);
      ctx.moveTo(gx, gy);
      ctx.lineTo(gx + 2 + themeRng() * 2.5, gy - gh * 0.85);
      ctx.stroke();
      if (themeRng() > 0.72) {
        ctx.fillStyle = flowerCols[Math.floor(themeRng() * flowerCols.length)];
        ctx.beginPath();
        ctx.arc(gx + (themeRng() - 0.5) * 4, gy - gh, 1.5, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // 3D Ravine crack past limitX (sunlit dirt lip -> shadowed stratified rock walls -> pitch black fissure)
    const chasmW = trackX + trackW - limitX;
    const crackGrad = ctx.createLinearGradient(limitX, headerH, limitX + chasmW, headerH);
    crackGrad.addColorStop(0, '#451a03');
    crackGrad.addColorStop(0.22, '#1c1008');
    crackGrad.addColorStop(0.65, '#090604');
    crackGrad.addColorStop(1, '#29150a');
    ctx.fillStyle = crackGrad;
    ctx.fillRect(limitX + 12, headerH, Math.max(0, chasmW - 12), totalH);

    // Jagged 3D earthen cliff rim along limitX + 12
    ctx.fillStyle = '#78350f';
    ctx.beginPath();
    ctx.moveTo(limitX + 8, headerH);
    for (let y = headerH; y <= headerH + totalH; y += 14) {
      ctx.lineTo(limitX + 16 + ((y / 14) % 2 === 0 ? 5 : -3), y);
    }
    ctx.lineTo(limitX + 8, headerH + totalH);
    ctx.closePath();
    ctx.fill();

    // Grassy overhang lip casting shadow into the crack
    ctx.fillStyle = '#65a30d';
    ctx.beginPath();
    ctx.moveTo(limitX + 4, headerH);
    for (let y = headerH; y <= headerH + totalH; y += 12) {
      ctx.lineTo(limitX + 11 + ((y / 12) % 2 === 0 ? 3 : -1), y);
    }
    ctx.lineTo(limitX + 4, headerH + totalH);
    ctx.closePath();
    ctx.fill();

    // Woven 3D straw nest perched right at limitX - 20 (where sum === limit lands!) in every lane
    for (let i = 0; i < count; i++) {
      const cy = headerH + i * laneH + laneH / 2 + 6;
      const nx = limitX - 20;
      // Ground shadow
      ctx.fillStyle = 'rgba(0,0,0,0.22)';
      ctx.beginPath();
      ctx.ellipse(nx + 2, cy + 10, 19, 6, 0, 0, Math.PI * 2);
      ctx.fill();
      // Outer woven straw bowl
      const nGrad = ctx.createLinearGradient(nx, cy - 4, nx, cy + 12);
      nGrad.addColorStop(0, '#eab308');
      nGrad.addColorStop(0.55, '#b45309');
      nGrad.addColorStop(1, '#713f12');
      ctx.fillStyle = nGrad;
      ctx.beginPath();
      ctx.ellipse(nx, cy + 4, 18, 9, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#78350f';
      ctx.lineWidth = 1.2;
      ctx.stroke();
      // Dark cozy inner hollow of nest
      ctx.fillStyle = '#78350f';
      ctx.beginPath();
      ctx.ellipse(nx, cy + 2, 12, 5, 0, 0, Math.PI * 2);
      ctx.fill();
      // Straw wisps
      ctx.strokeStyle = '#fde047';
      ctx.lineWidth = 1.2;
      for (let s = -2; s <= 2; s++) {
        ctx.beginPath();
        ctx.moveTo(nx + s * 6 - 3, cy + 5);
        ctx.lineTo(nx + s * 6 + 4, cy + 9);
        ctx.stroke();
      }
    }
  },

  drawToken(ctx, { n, color, strokeColor, busted, progress, isWinner, exactLimit, bustT }) {
    // Crisp graphic hen running to her nest; n cream eggs trail behind her
    const running = progress < 0.88 && !busted;
    const settled = exactLimit && progress >= 0.85 && !busted;
    const bob = running ? Math.abs(Math.sin(progress * 42)) * -4 : settled ? 4.5 : 0;

    // n adorable bright-yellow baby chicks toddling behind Mama Hen!
    for (let i = 0; i < n; i++) {
      const cx = -18 - i * 9.5;
      const hop = running ? Math.abs(Math.sin(progress * 48 + i * 1.1)) * -3 : 0;
      const cyChick = 4.5 + hop;
      // Tiny orange feet
      ctx.strokeStyle = '#ea580c';
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.moveTo(cx - 1, cyChick + 4);
      ctx.lineTo(cx - 1.5, cyChick + 7);
      ctx.moveTo(cx + 1.5, cyChick + 4);
      ctx.lineTo(cx + 2, cyChick + 7);
      ctx.stroke();
      // Fluffy yellow chick body
      ctx.fillStyle = '#fde047';
      ctx.strokeStyle = '#a16207';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.ellipse(cx, cyChick + 1, 4.3, 3.6, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Round yellow chick head
      ctx.fillStyle = '#fef08a';
      ctx.beginPath();
      ctx.arc(cx + 2.8, cyChick - 2.4, 3, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Tiny orange beak
      ctx.fillStyle = '#f97316';
      ctx.beginPath();
      ctx.moveTo(cx + 5.5, cyChick - 3);
      ctx.lineTo(cx + 8, cyChick - 2);
      ctx.lineTo(cx + 5.5, cyChick - 1);
      ctx.closePath();
      ctx.fill();
      // Tiny black eye
      ctx.fillStyle = '#111827';
      ctx.beginPath();
      ctx.arc(cx + 3.8, cyChick - 2.9, 0.9, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.save();
    ctx.translate(0, bob);

    // Legs & 3-toed feet
    if (!settled) {
      const stride = running ? Math.sin(progress * 42) * 5 : 0;
      ctx.strokeStyle = '#d97706';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-3, 7);
      ctx.lineTo(-3 - stride, 13.5);
      ctx.lineTo(-6 - stride, 14.5);
      ctx.moveTo(-3 - stride, 13.5);
      ctx.lineTo(0 - stride, 14.5);
      ctx.moveTo(3, 7);
      ctx.lineTo(3 + stride, 13.5);
      ctx.lineTo(0 + stride, 14.5);
      ctx.moveTo(3 + stride, 13.5);
      ctx.lineTo(6 + stride, 14.5);
      ctx.stroke();
    }

    // Upright fanned tail feathers
    ctx.fillStyle = '#fde68a';
    ctx.strokeStyle = '#78350f';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(-9, 0);
    ctx.lineTo(-19, -10);
    ctx.lineTo(-14, -3);
    ctx.lineTo(-20, -1);
    ctx.lineTo(-14, 3);
    ctx.lineTo(-17, 7);
    ctx.lineTo(-9, 6);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Crisp cel-shaded hen body (white upper, warm cream belly)
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.ellipse(0, 1, 12.5, 9.2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fef3c7';
    ctx.beginPath();
    ctx.ellipse(0, 4.5, 10.5, 5.2, 0, 0, Math.PI);
    ctx.fill();
    ctx.strokeStyle = '#78350f';
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.ellipse(0, 1, 12.5, 9.2, 0, 0, Math.PI * 2);
    ctx.stroke();

    // Scalloped feathered wing
    const wingTilt = running || busted ? Math.sin(progress * 55) * 0.35 : 0;
    ctx.save();
    ctx.translate(-1, 1);
    ctx.rotate(wingTilt);
    ctx.fillStyle = '#fde68a';
    ctx.beginPath();
    ctx.moveTo(6, -2);
    ctx.quadraticCurveTo(0, -5, -7, -1);
    ctx.quadraticCurveTo(-8, 4, -3, 5);
    ctx.quadraticCurveTo(2, 5, 6, 1);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    // Neck & head
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(10, -6, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Scalloped red comb + red wattle under beak
    ctx.fillStyle = '#dc2626';
    ctx.beginPath();
    ctx.arc(8.2, -11.8, 2.2, 0, Math.PI * 2);
    ctx.arc(11.2, -12.4, 2.4, 0, Math.PI * 2);
    ctx.arc(13.6, -10.5, 1.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(14.8, -2, 1.6, 2.3, 0.2, 0, Math.PI * 2);
    ctx.fill();

    // Sharp triangular orange beak
    ctx.fillStyle = '#f97316';
    ctx.strokeStyle = '#9a3412';
    ctx.lineWidth = 0.9;
    ctx.beginPath();
    ctx.moveTo(15.2, -7.2);
    ctx.lineTo(21.5, -5.2);
    ctx.lineTo(15.2, -3.2);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Eye
    ctx.fillStyle = '#111827';
    if (settled) {
      ctx.strokeStyle = '#111827';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(12, -6.5, 1.8, Math.PI, 0);
      ctx.stroke();
    } else {
      ctx.beginPath();
      ctx.arc(12.2, -7.2, 1.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(12.7, -7.7, 0.5, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  },

  drawBustFx(ctx, { id, limitX, drawX, drawY, cy, bustT, tick }) {

    // Puff of white/gold feathers floating up out of the ravine crack!
    for (let i = 0; i < 9; i++) {
      const a = -Math.PI * 0.85 + (i / 8) * Math.PI * 0.7;
      const dist = bustT * (22 + (i % 3) * 10);
      const fx = limitX + 16 + Math.cos(a) * dist;
      const fy = cy + Math.sin(a) * dist - bustT * 8;
      ctx.save();
      ctx.translate(fx, fy);
      ctx.rotate(bustT * 4 + i);
      ctx.globalAlpha = Math.max(0, 1 - bustT * 0.85);
      ctx.fillStyle = i % 2 === 0 ? '#ffffff' : '#fde68a';
      ctx.beginPath();
      ctx.ellipse(0, 0, 5, 2.1, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  },
};
