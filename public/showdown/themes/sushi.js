import { makeRng } from '../fx.js';

export default {
  id: "sushi",
  name: "Sushi Express",
  bg: "#e5d1b8",
  laneBg: "#fbf6ef",
  laneAlt: "#f4ebdf",
  ink: "#291d12",
  limitColor: "#dc2626",
  hazardBg: "#334155",
  hazardLabel: "RETURN CHUTE",
  tokenColor: "#ea580c",
  winnerColor: "#a7ff9c",
  bustColor: "#ff6831",
  shape: "sushi",
  trail: "none",

  drawScenery(ctx, { trackX, trackW, limitX, headerH, laneH, count, totalH, tick, laneCheer, subwayCrowds, laneTrains, seed, themeRng }) {
    // Rich side-view kaiten-zushi bar: wooden wall slats, hanging red chochin lanterns, menu plaques, cypress counter, animated conveyor rollers, expressive seated diner, and stainless-steel dish-return chute!
    const chuteW = trackX + trackW - limitX;
    for (let i = 0; i < count; i++) {
      const r = makeRng(seed + i * 7919 + 31);
      const yTop = headerH + i * laneH;
      const beltY = yTop + laneH * 0.68;
      const span = limitX - trackX;

      // Subtle warm wooden wall paneling + randomized hanging menu plaques
      ctx.fillStyle = '#e7d5be';
      const plaqueCount = 3 + Math.floor(r() * 3);
      for (let pIdx = 0; pIdx < plaqueCount; pIdx++) {
        const wx = trackX + 20 + (pIdx + 0.15 + r() * 0.55) * ((span - 90) / plaqueCount);
        const ph = 18 + Math.floor(r() * 7);
        ctx.fillRect(wx, yTop + 10, 12, ph);
        ctx.strokeStyle = '#92400e';
        ctx.lineWidth = 0.9;
        ctx.strokeRect(wx, yTop + 10, 12, ph);
        ctx.fillStyle = '#451a03';
        ctx.fillRect(wx + 4.5, yTop + 13, 3, ph - 7);
        ctx.fillStyle = '#e7d5be';
      }

      // Indigo noren curtain & 1–2 randomized hanging red chochin lanterns
      ctx.fillStyle = '#1e3a8a';
      ctx.fillRect(trackX, yTop, limitX - trackX, 8);
      ctx.fillStyle = '#f8fafc';
      for (let nx = trackX + 16; nx < limitX - 24; nx += 48) {
        ctx.fillRect(nx, yTop + 2, 18, 4);
      }
      const lanternCount = r() > 0.45 ? 2 : 1;
      for (let lIdx = 0; lIdx < lanternCount; lIdx++) {
        const lx = trackX + span * (lIdx === 0 ? 0.22 + r() * 0.22 : 0.56 + r() * 0.2);
        const lScale = 0.85 + r() * 0.3;
        ctx.fillStyle = r() > 0.2 ? '#dc2626' : '#ea580c';
        ctx.beginPath();
        ctx.ellipse(lx, yTop + 16, 6.2 * lScale, 8.2 * lScale, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#111827';
        ctx.fillRect(lx - 4, yTop + 7, 8, 2);
        ctx.fillRect(lx - 4, yTop + 23.5, 8, 2);
      }

      // Cypress wood counter below conveyor belt
      ctx.fillStyle = '#d4a373';
      ctx.fillRect(trackX, beltY + 7, limitX - trackX, yTop + laneH - (beltY + 7));
      ctx.fillStyle = '#a98467';
      ctx.fillRect(trackX, beltY + 7, limitX - trackX, 3);

      // Metallic conveyor belt track + animated rollers
      ctx.fillStyle = '#334155';
      ctx.fillRect(trackX, beltY, limitX - trackX, 7);
      ctx.fillStyle = '#94a3b8';
      const shift = (tick * 0.04) % 14;
      for (let sx = trackX + shift; sx < limitX - 2; sx += 14) {
        ctx.fillRect(sx, beltY + 1, 6, 5);
      }

      // Expressive waiting diner standing/leaning clearly to the upper-left of the chute (not hidden behind plates!)
      const dx = limitX - 42;
      const dy = beltY - 16;
      const happy = Boolean(laneCheer[i]);
      // Hair & head
      ctx.fillStyle = '#fde68a';
      ctx.strokeStyle = '#1f2937';
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.arc(dx, dy - 16, 6.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#1e293b';
      ctx.beginPath();
      ctx.arc(dx, dy - 18, 6.2, Math.PI, 0);
      ctx.fill();
      // Face (happy closed eyes on exact limit, eager dot eyes otherwise)
      if (happy) {
        ctx.strokeStyle = '#111827';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.arc(dx + 2.2, dy - 15.5, 1.5, Math.PI, 0);
        ctx.stroke();
        ctx.fillStyle = '#facc15';
        ctx.beginPath();
        ctx.arc(dx - 11, dy - 23, 2.2, 0, Math.PI * 2);
        ctx.arc(dx + 10, dy - 23, 2.2, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.fillStyle = '#111827';
        ctx.beginPath();
        ctx.arc(dx + 2.5, dy - 16, 1.1, 0, Math.PI * 2);
        ctx.fill();
      }
      // Kimono/jacket torso
      ctx.fillStyle = '#0f766e';
      ctx.beginPath();
      ctx.roundRect(dx - 7, dy - 9, 14, 15, [4, 4, 0, 0]);
      ctx.fill();
      ctx.strokeStyle = '#134e4a';
      ctx.stroke();
      // Chopsticks reaching toward the limit spot (lifting a piece of salmon nigiri when happy!)
      ctx.strokeStyle = '#92400e';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(dx + 6, dy - 4);
      ctx.lineTo(dx + 20, happy ? dy - 10 : dy + 4);
      ctx.moveTo(dx + 6, dy - 2);
      ctx.lineTo(dx + 20, happy ? dy - 6 : dy + 7);
      ctx.stroke();
      if (happy) {
        ctx.fillStyle = '#f97316';
        ctx.fillRect(dx + 17, dy - 11, 7, 3.5);
      }

      // Small soy sauce dish & green tea cup (yunomi) sitting on the counter in front of the diner
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(dx + 6, beltY - 3, 9, 3);
      ctx.fillStyle = '#166534';
      ctx.fillRect(dx - 16, beltY - 7, 6.5, 7);
      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(dx - 16, beltY - 7, 6.5, 1.8);

      // Cutaway Japanese kitchen past limitX: tiled wall, dishwashing sink, rising soap bubbles, stacked dirty plates, and chef in hachimaki!
      ctx.fillStyle = '#e2e8f0';
      ctx.fillRect(limitX, yTop, chuteW, laneH);
      // Kitchen tile grid lines
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.4)';
      ctx.lineWidth = 0.8;
      for (let kx = limitX + 12; kx < limitX + chuteW; kx += 12) {
        ctx.beginPath();
        ctx.moveTo(kx, yTop);
        ctx.lineTo(kx, yTop + laneH);
        ctx.stroke();
      }
      for (let ky = yTop + 12; ky < yTop + laneH; ky += 12) {
        ctx.beginPath();
        ctx.moveTo(limitX, ky);
        ctx.lineTo(limitX + chuteW, ky);
        ctx.stroke();
      }

      // Stainless-steel partition wall + rubber-curtained return slot
      ctx.fillStyle = '#64748b';
      ctx.fillRect(limitX, yTop, 5, laneH);
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(limitX + 5, beltY - 24, 22, 31);
      ctx.strokeStyle = '#475569';
      ctx.lineWidth = 1.5;
      for (let rx = limitX + 9; rx < limitX + 25; rx += 5) {
        ctx.beginPath();
        ctx.moveTo(rx, beltY - 24);
        ctx.lineTo(rx, beltY + 5);
        ctx.stroke();
      }
      ctx.fillStyle = '#dc2626';
      ctx.fillRect(limitX + 5, beltY - 29, 22, 5);

      // Kitchen dishwashing sink & chef silhouette on the right
      const sinkX = limitX + 36;
      if (sinkX + 28 < limitX + chuteW) {
        // Steel sink basin & faucet
        ctx.fillStyle = '#94a3b8';
        ctx.fillRect(sinkX, beltY, 34, 10);
        ctx.strokeStyle = '#334155';
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(sinkX + 28, beltY);
        ctx.lineTo(sinkX + 28, beltY - 10);
        ctx.arc(sinkX + 24, beltY - 10, 4, 0, Math.PI, true);
        ctx.stroke();
        // Rising soap bubbles
        ctx.strokeStyle = 'rgba(56, 189, 248, 0.75)';
        ctx.lineWidth = 1;
        for (let b = 0; b < 3; b++) {
          const by = beltY - 3 - ((tick * 0.015 + b * 9 + i * 5) % 18);
          ctx.beginPath();
          ctx.arc(sinkX + 8 + b * 7, by, 2 + (b % 2), 0, Math.PI * 2);
          ctx.stroke();
        }
        // Sushi chef in white coat & hachimaki headband
        const chefX = sinkX + 16;
        const chefY = beltY - 18;
        ctx.fillStyle = '#ffffff';
        ctx.strokeStyle = '#334155';
        ctx.lineWidth = 1.1;
        ctx.beginPath();
        ctx.roundRect(chefX - 7, chefY, 14, 14, [4, 4, 0, 0]);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#fde68a';
        ctx.beginPath();
        ctx.arc(chefX, chefY - 6, 5.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        // White hachimaki headband
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(chefX - 5.5, chefY - 9.5, 11, 2.6);
      }
    }
  },

  drawToken(ctx, { n, busted, progress, exactLimit }) {
    // Wooden geta sushi tray carrying n stacked colorful ceramic sushi plates + nigiri on top!
    // When reaching the limit line perfectly (exactLimit), the diner unloads the plates one-by-one onto the cypress counter!
    const plateColors = ['#dc2626', '#f97316', '#facc15', '#16a34a', '#2563eb', '#9333ea', '#0d9488', '#db2777'];
    const drawPlate = (px, py, colorIdx, withNigiri = false) => {
      ctx.fillStyle = '#ffffff';
      ctx.strokeStyle = plateColors[colorIdx % plateColors.length];
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.roundRect(px - 14, py, 28, 3.2, 1.5);
      ctx.fill();
      ctx.stroke();

      if (withNigiri) {
        ctx.fillStyle = '#ffffff';
        ctx.strokeStyle = '#cbd5e1';
        ctx.lineWidth = 0.8;
        ctx.beginPath();
        ctx.roundRect(px - 7, py - 4.5, 14, 4.5, 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#f97316';
        ctx.beginPath();
        ctx.roundRect(px - 8.5, py - 7, 17, 3.6, 2);
        ctx.fill();
        ctx.strokeStyle = 'rgba(255,255,255,0.65)';
        ctx.lineWidth = 1;
        [-4, 0, 4].forEach((sx) => {
          ctx.beginPath();
          ctx.moveTo(px + sx, py - 7);
          ctx.lineTo(px + sx + 2, py - 3.6);
          ctx.stroke();
        });
      }
    };

    // Wooden geta feet & board on the conveyor belt
    ctx.fillStyle = '#92400e';
    ctx.fillRect(-13, 8, 4, 4);
    ctx.fillRect(9, 8, 4, 4);
    ctx.fillStyle = '#d97706';
    ctx.strokeStyle = '#451a03';
    ctx.lineWidth = 1.1;
    ctx.fillRect(-16, 4, 32, 4.5);
    ctx.strokeRect(-16, 4, 32, 4.5);

    const unloadT = exactLimit && !busted && progress > 0.76 ? Math.min(1, (progress - 0.76) / 0.24) : 0;
    const totalSteps = unloadT * n;
    const fullyUnloaded = unloadT >= 0.99 ? n : Math.floor(totalSteps);
    const hasFlying = unloadT > 0 && fullyUnloaded < n;
    const onTray = n - fullyUnloaded - (hasFlying ? 1 : 0);

    // Remaining plates still sitting on the wooden geta tray
    for (let i = 0; i < onTray; i++) {
      drawPlate(0, 1 - i * 3.6, i, i === onTray - 1 && !hasFlying && fullyUnloaded === 0);
    }

    // Unloaded plates stacked neatly on the diner's cypress counter to the left!
    const counterX = -42;
    const counterBaseY = 18;
    for (let u = 0; u < fullyUnloaded; u++) {
      const origIdx = n - 1 - u;
      drawPlate(counterX, counterBaseY - u * 3.4, origIdx, u === fullyUnloaded - 1 && !hasFlying);
    }

    // Currently flying plate arcing smoothly from the tray onto the diner's counter!
    if (hasFlying) {
      const subT = totalSteps - fullyUnloaded;
      const origIdx = n - 1 - fullyUnloaded;
      const startY = 1 - onTray * 3.6;
      const endY = counterBaseY - fullyUnloaded * 3.4;
      const fx = counterX * subT;
      const fy = startY + (endY - startY) * subT - Math.sin(subT * Math.PI) * 16;
      drawPlate(fx, fy, origIdx, true);
    }
  },
};
