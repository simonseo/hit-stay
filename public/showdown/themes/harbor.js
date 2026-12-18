import { makeRng, drawFlamesAndSmoke } from '../fx.js';

export default {
  id: "harbor",
  name: "Dock the Ship",
  bg: "#b8d8eb",
  laneBg: "#e0f2fe",
  laneAlt: "#d0eafc",
  ink: "#0c2033",
  limitColor: "#d97706",
  hazardBg: "#451a03",
  hazardLabel: "PIER CRASH",
  tokenColor: "#ef4444",
  winnerColor: "#a7ff9c",
  bustColor: "#ff6831",
  shape: "barge",
  trail: "wake",

  drawScenery(ctx, { trackX, trackW, limitX, headerH, laneH, count, totalH, tick, laneCheer, subwayCrowds, laneTrains, seed, themeRng }) {
    // Side-view harbor: calm sea waterline in every lane + side-view pier on timber pilings with rubber bumper, red bollard & port crane at limitX!
    const pierW = trackX + trackW - limitX;
    for (let i = 0; i < count; i++) {
      const r = makeRng(seed + i * 7919 + 19);
      const yTop = headerH + i * laneH;
      const waterY = yTop + laneH * 0.68;
      const waterH = yTop + laneH - waterY;

      // Randomized fluffy harbor clouds & distant seagulls per lane
      ctx.fillStyle = 'rgba(255,255,255,0.65)';
      const clX = trackX + 30 + r() * Math.max(40, limitX - trackX - 90);
      const clY = yTop + 12 + r() * 10;
      const clS = 0.8 + r() * 0.45;
      ctx.beginPath();
      ctx.arc(clX, clY, 6 * clS, 0, Math.PI * 2);
      ctx.arc(clX + 7 * clS, clY - 2, 7.5 * clS, 0, Math.PI * 2);
      ctx.arc(clX + 14 * clS, clY, 5.5 * clS, 0, Math.PI * 2);
      ctx.fill();
      if (r() > 0.35) {
        const bx = trackX + 20 + r() * Math.max(40, limitX - trackX - 60);
        const by = yTop + 10 + r() * 14;
        ctx.strokeStyle = '#334155';
        ctx.lineWidth = 1.1;
        ctx.beginPath();
        ctx.moveTo(bx - 5, by);
        ctx.quadraticCurveTo(bx - 2.5, by - 3, bx, by);
        ctx.quadraticCurveTo(bx + 2.5, by - 3, bx + 5, by);
        ctx.stroke();
      }

      // Deep ocean water below waterline
      ctx.fillStyle = '#0369a1';
      ctx.fillRect(trackX, waterY, trackW, waterH);
      ctx.fillStyle = '#0284c7';
      ctx.fillRect(trackX, waterY, trackW, 5);

      // Subtle animated wave crests along the waterline
      ctx.strokeStyle = 'rgba(224, 242, 254, 0.7)';
      ctx.lineWidth = 1.4;
      for (let wx = trackX + 12; wx < limitX - 10; wx += 34) {
        const shift = (tick * 0.015 + i * 11) % 34;
        const x0 = trackX + ((wx - trackX + shift) % Math.max(20, limitX - trackX - 14));
        ctx.beginPath();
        ctx.moveTo(x0, waterY + 2);
        ctx.quadraticCurveTo(x0 + 6, waterY - 1.5, x0 + 12, waterY + 2);
        ctx.stroke();
      }

      // Vertical timber pier pilings standing in the water
      ctx.fillStyle = '#451a03';
      for (let px = limitX + 8; px < limitX + pierW - 6; px += 22) {
        ctx.fillRect(px, waterY - 12, 6, waterH + 12);
      }

      // Side-view concrete/timber pier deck slab overhanging the pilings
      ctx.fillStyle = '#92400e';
      ctx.fillRect(limitX, waterY - 16, pierW, 8);
      ctx.fillStyle = '#cbd5e1';
      ctx.fillRect(limitX, waterY - 21, pierW, 6);
      ctx.strokeStyle = '#334155';
      ctx.lineWidth = 1;
      ctx.strokeRect(limitX, waterY - 21, pierW, 6);

      // Black & yellow rubber dock bumper on the pier's left impact face
      ctx.fillStyle = '#111827';
      ctx.fillRect(limitX - 4, waterY - 19, 5, 16);
      ctx.fillStyle = '#facc15';
      ctx.fillRect(limitX - 4, waterY - 15, 5, 4);
      ctx.fillRect(limitX - 4, waterY - 8, 5, 4);

      // Red mooring bollard on top of the pier
      ctx.fillStyle = '#dc2626';
      ctx.fillRect(limitX + 10, waterY - 26, 6, 5);
      ctx.fillRect(limitX + 9, waterY - 28, 8, 2.5);

      // Stylized orange port cargo crane silhouette in background on the pier
      const cx = limitX + Math.min(pierW - 22, 46);
      ctx.strokeStyle = '#ea580c';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(cx - 8, waterY - 21);
      ctx.lineTo(cx - 4, waterY - 46);
      ctx.lineTo(cx + 8, waterY - 46);
      ctx.lineTo(cx + 12, waterY - 21);
      // Crane boom extending toward ship
      ctx.moveTo(cx - 22, waterY - 40);
      ctx.lineTo(cx + 16, waterY - 40);
      ctx.lineTo(cx + 2, waterY - 50);
      ctx.lineTo(cx - 18, waterY - 40);
      ctx.stroke();
    }
  },

  drawToken(ctx, { n, color, strokeColor, busted, progress, isWinner, exactLimit, bustT }) {
    // Side-view Container Ship! Classic raked steel hull, red-oxide waterline, tall white stern bridge + funnel, n colorful stacked containers on deck!
    const bob = Math.sin(progress * 26) * 0.8;
    ctx.save();
    ctx.translate(0, bob);

    // Tall white multi-tier bridge superstructure at stern
    ctx.fillStyle = '#f8fafc';
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 1.1;
    ctx.fillRect(-32, -19, 11, 21);
    ctx.strokeRect(-32, -19, 11, 21);
    // Bridge top wing overhanging
    ctx.fillRect(-33, -21, 14, 3.5);
    ctx.strokeRect(-33, -21, 14, 3.5);
    // Dark navigation bridge windows + cabin portholes
    ctx.fillStyle = '#0284c7';
    ctx.fillRect(-28, -19.8, 7.5, 2);
    ctx.fillStyle = '#334155';
    [-13, -8].forEach((wy) => {
      ctx.fillRect(-29, wy, 2.2, 2);
      ctx.fillRect(-25, wy, 2.2, 2);
    });
    // Red-and-black smokestack funnel behind bridge
    ctx.fillStyle = '#dc2626';
    ctx.fillRect(-36.5, -18, 4.5, 11);
    ctx.strokeRect(-36.5, -18, 4.5, 11);
    ctx.fillStyle = '#111827';
    ctx.fillRect(-36.5, -18, 4.5, 3);
    // Radar mast
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.moveTo(-25, -21);
    ctx.lineTo(-25, -27);
    ctx.moveTo(-28, -24.5);
    ctx.lineTo(-22, -24.5);
    ctx.stroke();

    // n colorful corrugated shipping containers stacked on deck (unloading onto the pier when exactLimit!)
    const palette = ['#dc2626', '#f59e0b', '#16a34a', '#2563eb', '#9333ea', '#db2777', '#0d9488', '#eab308'];
    const cW = 10.5;
    const cH = 5.4;
    const drawBox = (bx, by, colIdx) => {
      ctx.fillStyle = palette[colIdx % palette.length];
      ctx.fillRect(bx, by, cW, cH);
      ctx.strokeStyle = 'rgba(0,0,0,0.28)';
      ctx.lineWidth = 0.6;
      for (let rx = bx + 2.6; rx < bx + cW - 1; rx += 2.6) {
        ctx.beginPath();
        ctx.moveTo(rx, by);
        ctx.lineTo(rx, by + cH);
        ctx.stroke();
      }
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 0.85;
      ctx.strokeRect(bx, by, cW, cH);
    };

    const unloadT = exactLimit && !busted && progress > 0.82 ? Math.min(1, (progress - 0.82) / 0.18) : 0;
    const unloadCount = unloadT > 0 ? Math.min(n, Math.max(1, Math.floor(unloadT * Math.min(3, n)))) : 0;
    const onDeck = n - unloadCount;

    for (let i = 0; i < onDeck; i++) {
      const col = i % 3;
      const row = Math.floor(i / 3);
      drawBox(-19 + col * (cW + 1), -3.4 - row * (cH + 0.6), i);
    }

    // Animated gantry crane cable & containers unloaded onto the pier when docked right at limit!
    if (unloadCount > 0) {
      for (let u = 0; u < unloadCount; u++) {
        const idx = n - 1 - u;
        if (u < unloadCount - 1 || unloadT >= 0.99) {
          // Stacked neatly on the pier deck to the right of the ship
          drawBox(38 + (u % 2) * (cW + 1.5), -14.5 - Math.floor(u / 2) * (cH + 0.6), idx);
        } else {
          // Currently dangling from the crane cable moving from ship deck to pier!
          const subT = (unloadT * Math.min(3, n)) % 1;
          const liftX = -6 + subT * 46;
          const liftY = -12 - Math.sin(subT * Math.PI) * 14;
          ctx.strokeStyle = '#334155';
          ctx.lineWidth = 1.2;
          ctx.beginPath();
          ctx.moveTo(liftX + cW / 2, -32);
          ctx.lineTo(liftX + cW / 2, liftY);
          ctx.stroke();
          drawBox(liftX, liftY, idx);
        }
      }
    }

    // Main raked steel container-ship hull (dark slate-navy upper hull + red-oxide waterline + white deck rail!)
    ctx.fillStyle = '#1e293b';
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(-36, 1);
    ctx.lineTo(24, 1);
    ctx.lineTo(29, -2.5); // raised forecastle bow
    ctx.lineTo(31, 0);
    ctx.lineTo(25, 11);
    ctx.lineTo(-33, 11);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Red-oxide anti-fouling lower waterline stripe
    ctx.fillStyle = '#b91c1c';
    ctx.beginPath();
    ctx.moveTo(-34, 7.5);
    ctx.lineTo(27.5, 7.5);
    ctx.lineTo(25, 11);
    ctx.lineTo(-33, 11);
    ctx.closePath();
    ctx.fill();

    // Crisp white waterline plimsoll accent + bow anchor hawsepipe
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(-33.5, 6.6, 61, 1.1);
    ctx.fillStyle = '#94a3b8';
    ctx.beginPath();
    ctx.arc(21.5, 4, 1.4, 0, Math.PI * 2);
    ctx.fill();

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
