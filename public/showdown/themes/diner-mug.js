import { makeRng } from '../fx.js';

export default {
  id: 'diner-mug',
  name: 'Slide the Mug',
  bg: '#d9b99b',
  laneBg: '#f8efe6',
  laneAlt: '#f0e2d3',
  ink: '#2c1808',
  limitColor: '#b45309',
  hazardBg: '#1c1410',
  hazardLabel: 'FLOOR DROP',
  tokenColor: '#d97706',
  winnerColor: '#a7ff9c',
  bustColor: '#ff6831',
  shape: 'mug',
  trail: 'wax',

  drawScenery(ctx, { trackX, trackW, limitX, headerH, laneH, count, tick, laneCheer, seed }) {
    const dropW = trackX + trackW - limitX;
    const jacketCols = ['#0284c7', '#be123c', '#15803d', '#7e22ce', '#c2410c', '#0f766e'];
    const hairCols = ['#451a03', '#1e293b', '#92400e', '#b45309', '#3f3f46'];
    const bottleCols = ['#16a34a', '#d97706', '#dc2626', '#2563eb', '#9333ea', '#0d9488', '#7c2d12'];

    for (let i = 0; i < count; i++) {
      const r = makeRng(seed + i * 7919 + 37);
      const yTop = headerH + i * laneH;
      const barY = yTop + laneH * 0.62;
      const floorY = yTop + laneH - 8;
      const span = limitX - trackX;
      const cheers = Boolean(laneCheer[i]);

      // Warm cream diner wall & retro checkered tile backsplash along the upper wall
      for (let row = 0; row < 2; row++) {
        for (let tx = trackX; tx < limitX; tx += 12) {
          ctx.fillStyle = (((tx / 12) | 0) + row) % 2 === 0 ? 'rgba(180, 83, 9, 0.15)' : 'rgba(255, 255, 255, 0.5)';
          ctx.fillRect(tx, yTop + 2 + row * 8, 12, 8);
        }
      }

      // Bartender standing behind the left end of the bar who slid the tray!
      const btX = trackX + 12;
      const btY = barY;
      // Brass draft tap tower right next to the bartender
      ctx.fillStyle = '#d97706';
      ctx.fillRect(btX + 13, btY - 12, 4, 12);
      ctx.fillStyle = '#111827';
      ctx.fillRect(btX + 13.5, btY - 17, 3, 5);
      // Bartender white shirt + bow tie + apron
      ctx.fillStyle = '#ffffff';
      ctx.strokeStyle = '#334155';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.roundRect(btX - 5, btY - 16, 10, 16, [3, 3, 0, 0]);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#dc2626';
      ctx.fillRect(btX - 2, btY - 14.5, 4, 2); // red bow tie
      // Head & slicked hair
      ctx.fillStyle = '#fde68a';
      ctx.beginPath();
      ctx.arc(btX, btY - 21.5, 4.8, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#1e293b';
      ctx.beginPath();
      ctx.arc(btX - 0.5, btY - 23.5, 4.8, Math.PI * 0.9, Math.PI * 2.1);
      ctx.fill();
      // Outstretched arm pointing down the bar
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(btX + 4, btY - 11);
      ctx.lineTo(btX + 13, btY - 8);
      ctx.stroke();

      // Randomized back-bar wooden bottle shelf with varied bottle shapes & paper labels!
      const shelfStart = trackX + 42 + r() * 26;
      const shelfLen = span * (0.3 + r() * 0.14);
      ctx.fillStyle = '#78350f';
      ctx.fillRect(shelfStart, yTop + 26, shelfLen, 3);
      // Shelf brackets
      ctx.fillStyle = '#451a03';
      ctx.fillRect(shelfStart + 6, yTop + 29, 2.5, 4);
      ctx.fillRect(shelfStart + shelfLen - 9, yTop + 29, 2.5, 4);

      const numBottles = 5 + Math.floor(r() * 4);
      for (let b = 0; b < numBottles; b++) {
        const bx = shelfStart + 5 + b * (10 + r() * 3.5);
        if (bx > shelfStart + shelfLen - 10) break;
        const bh = 7 + Math.floor(r() * 6);
        const bw = r() > 0.65 ? 6 : 4.5;
        ctx.fillStyle = bottleCols[Math.floor(r() * bottleCols.length)];
        ctx.fillRect(bx, yTop + 26 - bh, bw, bh);
        ctx.fillRect(bx + (bw - 2) / 2, yTop + 26 - bh - 4, 2, 4);
        // Tiny cream bottle label
        ctx.fillStyle = '#fef3c7';
        ctx.fillRect(bx + 0.8, yTop + 26 - bh * 0.65, bw - 1.6, 3);
      }

      // Randomized retro wall sign (neon framed plaque or diner menu board)
      const signX = shelfStart + shelfLen + 14 + r() * 22;
      if (signX + 34 < limitX - 42) {
        const signType = Math.floor(r() * 2);
        ctx.fillStyle = signType === 0 ? '#1e293b' : '#7f1d1d';
        ctx.strokeStyle = signType === 0 ? '#38bdf8' : '#facc15';
        ctx.lineWidth = 1.6;
        ctx.fillRect(signX, yTop + 10, 34, 15);
        ctx.strokeRect(signX, yTop + 10, 34, 15);
        ctx.fillStyle = signType === 0 ? '#7dd3fc' : '#fef08a';
        ctx.font = '700 7.5px Chillax, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(signType === 0 ? 'SODA' : 'OPEN', signX + 17, yTop + 20);
      }

      // Hanging warm brass pendant lamp with glowing light cone at randomized X
      const lampX = trackX + span * (0.68 + r() * 0.18);
      ctx.strokeStyle = '#451a03';
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.moveTo(lampX, yTop);
      ctx.lineTo(lampX, yTop + 11);
      ctx.stroke();
      ctx.fillStyle = '#f59e0b';
      ctx.strokeStyle = '#78350f';
      ctx.lineWidth = 0.9;
      ctx.beginPath();
      ctx.moveTo(lampX - 10, yTop + 18);
      ctx.lineTo(lampX + 10, yTop + 18);
      ctx.lineTo(lampX + 5, yTop + 11);
      ctx.lineTo(lampX - 5, yTop + 11);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Glowing bulb tip
      ctx.fillStyle = '#fef9c3';
      ctx.beginPath();
      ctx.arc(lampX, yTop + 18.5, 2.5, 0, Math.PI);
      ctx.fill();
      // Soft light cone
      ctx.fillStyle = 'rgba(254, 240, 138, 0.18)';
      ctx.beginPath();
      ctx.moveTo(lampX - 9, yTop + 18);
      ctx.lineTo(lampX - 28, barY);
      ctx.lineTo(lampX + 28, barY);
      ctx.lineTo(lampX + 9, yTop + 18);
      ctx.closePath();
      ctx.fill();

      // Randomized countertop diner props (ketchup/mustard bottles or chrome napkin holder)
      const propX = trackX + span * (0.35 + r() * 0.28);
      if (r() > 0.45) {
        // Red ketchup & yellow mustard squeeze bottles
        ctx.fillStyle = '#dc2626';
        ctx.fillRect(propX, barY - 8, 3.5, 8);
        ctx.fillRect(propX + 1, barY - 10.5, 1.5, 2.5);
        ctx.fillStyle = '#eab308';
        ctx.fillRect(propX + 5, barY - 7.5, 3.5, 7.5);
        ctx.fillRect(propX + 6, barY - 10, 1.5, 2.5);
      } else {
        // Chrome diner napkin dispenser
        ctx.fillStyle = '#cbd5e1';
        ctx.strokeStyle = '#475569';
        ctx.lineWidth = 0.8;
        ctx.fillRect(propX, barY - 9, 8, 9);
        ctx.strokeRect(propX, barY - 9, 8, 9);
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(propX + 1.5, barY - 7, 5, 5);
      }

      // Diner room floor area past the end of the bar + retro glowing Wurlitzer jukebox!
      ctx.fillStyle = '#261c15';
      ctx.fillRect(limitX, yTop, dropW, laneH);
      // Framed vintage vinyl record on the dark diner wall
      if (dropW > 75) {
        const recX = limitX + dropW - 18;
        ctx.fillStyle = '#0f172a';
        ctx.strokeStyle = '#64748b';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.arc(recX, yTop + 16, 7, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#ef4444';
        ctx.beginPath();
        ctx.arc(recX, yTop + 16, 2.5, 0, Math.PI * 2);
        ctx.fill();
      }
      // Retro glowing jukebox with rainbow neon arch & speaker slats
      const jx = limitX + Math.min(dropW - 28, 50 + r() * 8);
      if (jx + 22 < limitX + dropW) {
        ctx.fillStyle = '#7c2d12';
        ctx.beginPath();
        ctx.roundRect(jx, floorY - 38, 22, 38, [11, 11, 0, 0]);
        ctx.fill();
        // Glowing rainbow neon trim
        ctx.strokeStyle = Math.floor(tick / 400) % 2 === 0 ? '#f59e0b' : '#fb7185';
        ctx.lineWidth = 2.2;
        ctx.stroke();
        // Illuminated song-selector glass window
        ctx.fillStyle = '#38bdf8';
        ctx.fillRect(jx + 4, floorY - 27, 14, 10);
        ctx.fillStyle = '#e0f2fe';
        ctx.fillRect(jx + 5, floorY - 25, 12, 2);
        ctx.fillRect(jx + 5, floorY - 21, 12, 2);
        // Chrome speaker grille slats
        ctx.fillStyle = '#facc15';
        ctx.fillRect(jx + 4, floorY - 13, 14, 9);
        ctx.fillStyle = '#78350f';
        for (let sy = floorY - 11; sy < floorY - 4; sy += 2.5) {
          ctx.fillRect(jx + 5, sy, 12, 1);
        }
        // Drifting musical note above jukebox
        const noteY = floorY - 42 - ((tick * 0.014 + i * 9) % 14);
        ctx.fillStyle = 'rgba(254, 240, 138, 0.75)';
        ctx.font = '700 9px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('♪', jx + 11 + Math.sin(tick * 0.006 + i) * 3, noteY);
      }

      // Checkered diner floor tiles at bottom
      for (let tx = limitX; tx < limitX + dropW; tx += 12) {
        ctx.fillStyle = (((tx - limitX) / 12) | 0) % 2 === 0 ? '#57463a' : '#3a2d24';
        ctx.fillRect(tx, floorY, 12, 8);
      }

      // Polished mahogany bar top + carved wainscoted wood front + brass footrail!
      ctx.fillStyle = '#78350f';
      ctx.fillRect(trackX, barY, limitX - trackX, 8);
      ctx.fillStyle = '#d97706';
      ctx.fillRect(trackX, barY, limitX - trackX, 2.5);
      // Crisp specular polish streak on bar top
      ctx.fillStyle = 'rgba(255, 255, 255, 0.35)';
      ctx.fillRect(trackX + 18, barY + 0.6, limitX - trackX - 36, 1);
      // Target cork coaster waiting right at limitX - 16!
      ctx.fillStyle = '#fef3c7';
      ctx.strokeStyle = '#92400e';
      ctx.lineWidth = 0.8;
      ctx.fillRect(limitX - 20, barY - 1.5, 16, 2);
      ctx.strokeRect(limitX - 20, barY - 1.5, 16, 2);

      // Carved wood front with recessed vertical panels
      ctx.fillStyle = '#451a03';
      ctx.fillRect(trackX, barY + 8, limitX - trackX - 3, floorY - (barY + 8));
      ctx.strokeStyle = '#78350f';
      ctx.lineWidth = 1;
      for (let px = trackX + 10; px < limitX - 26; px += 34) {
        ctx.strokeRect(px, barY + 11, 24, floorY - barY - 18);
      }
      // Brass footrail
      ctx.fillStyle = '#facc15';
      ctx.fillRect(trackX, floorY - 5, limitX - trackX - 3, 2.5);

      // Red-vinyl chrome diner barstool grounded on the floor
      const sx = limitX + 26;
      ctx.strokeStyle = '#cbd5e1';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(sx - 6, floorY);
      ctx.lineTo(sx - 3, barY + 10);
      ctx.moveTo(sx + 6, floorY);
      ctx.lineTo(sx + 3, barY + 10);
      ctx.moveTo(sx - 6, floorY - 7);
      ctx.lineTo(sx + 6, floorY - 7);
      ctx.stroke();
      ctx.fillStyle = '#dc2626';
      ctx.strokeStyle = '#7f1d1d';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.roundRect(sx - 9, barY + 6, 18, 5, 2.5);
      ctx.fill();
      ctx.stroke();

      // Expressive patron with per-lane randomized jacket & hair color!
      const jacketCol = jacketCols[Math.floor(r() * jacketCols.length)];
      const hairCol = hairCols[Math.floor(r() * hairCols.length)];
      const py = barY + 6;
      // Legs bent on stool
      ctx.strokeStyle = '#1e3a8a';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(sx - 2, py);
      ctx.lineTo(sx - 8, py + 8);
      ctx.lineTo(sx - 6, floorY - 6);
      ctx.stroke();
      // Jacket torso
      ctx.fillStyle = jacketCol;
      ctx.beginPath();
      ctx.roundRect(sx - 5, py - 15, 10, 15, 3);
      ctx.fill();
      // Head, hair & expressive eye
      ctx.fillStyle = '#fde68a';
      ctx.beginPath();
      ctx.arc(sx, py - 21, 5.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = hairCol;
      ctx.beginPath();
      ctx.arc(sx + 1, py - 23, 5.2, Math.PI * 0.9, Math.PI * 2.1);
      ctx.fill();
      if (cheers) {
        ctx.strokeStyle = '#111827';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.arc(sx - 2, py - 20.5, 1.4, Math.PI, 0);
        ctx.stroke();
      } else {
        ctx.fillStyle = '#111827';
        ctx.beginPath();
        ctx.arc(sx - 2.2, py - 21, 1.0, 0, Math.PI * 2);
        ctx.fill();
      }
      // Outstretched arm (raises frothy mug in celebratory toast on exact limit!)
      ctx.strokeStyle = jacketCol;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(sx - 3, py - 11);
      ctx.lineTo(sx - 16, cheers ? py - 20 : py - 7);
      ctx.stroke();
      if (cheers) {
        ctx.fillStyle = '#d97706';
        ctx.fillRect(sx - 21, py - 27, 6, 8);
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(sx - 21, py - 29, 6, 2.5);
        ctx.fillStyle = '#facc15';
        ctx.beginPath();
        ctx.arc(sx - 18, py - 33, 2.2, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  },

  drawToken(ctx, { n, progress, bustT }) {
    // Sliding wooden tray carrying n frothy amber root-beer mugs with sloshing foam & rising bubbles!
    const mugW = 10;
    const spacing = 11;
    const totalW = Math.max(24, n * spacing + 6);
    const leftX = -totalW / 2;
    const slosh = bustT === 0 && progress < 0.85 ? -1.4 : 0;

    // Polished wooden serving tray with brass rim
    ctx.fillStyle = '#78350f';
    ctx.strokeStyle = '#29150a';
    ctx.lineWidth = 1.1;
    ctx.fillRect(leftX, 8, totalW, 3.8);
    ctx.strokeRect(leftX, 8, totalW, 3.8);
    ctx.fillStyle = '#f59e0b';
    ctx.fillRect(leftX + 1, 8.5, totalW - 2, 1);

    // n ribbed glass mugs with amber liquid, carbonation bubbles, white foam cap & glass handle
    for (let i = 0; i < n; i++) {
      const mx = leftX + 4 + i * spacing;
      // Glass handle
      ctx.strokeStyle = '#e2e8f0';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(mx + mugW - 1, 0, 3.2, -Math.PI / 2, Math.PI / 2);
      ctx.stroke();
      // Amber glass body
      ctx.fillStyle = '#d97706';
      ctx.strokeStyle = '#451a03';
      ctx.lineWidth = 1;
      ctx.fillRect(mx, -7, mugW - 1, 15);
      ctx.strokeRect(mx, -7, mugW - 1, 15);
      // Darker amber depth + crisp glass highlight
      ctx.fillStyle = '#b45309';
      ctx.fillRect(mx + 5, -6, 3, 13);
      ctx.fillStyle = 'rgba(255,255,255,0.42)';
      ctx.fillRect(mx + 1.5, -5, 1.8, 11);
      // Tiny rising soda bubbles
      ctx.fillStyle = '#fef3c7';
      const by = 5 - ((progress * 40 + i * 3) % 10);
      ctx.fillRect(mx + 4.2, by, 1.2, 1.2);
      // Frothy white foam cap (trailing slightly while sliding fast!) + overflow drip
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(mx + 2.5 + slosh * 0.5, -7.5, 3, 0, Math.PI * 2);
      ctx.arc(mx + 6.5 + slosh * 0.4, -8, 3.2, 0, Math.PI * 2);
      ctx.fill();
      if (i % 2 === 0) {
        ctx.fillRect(mx + 1.5, -6.5, 1.8, 3.5); // foam drip down glass
      }
    }
  },

  drawBustFx(ctx, { limitX, cy, bustT }) {
    // Impact splash droplets + persistent amber root-beer puddle with white foam & sparkling glass shards!
    const floorY = cy + 27;
    if (bustT > 0.25 && bustT < 0.85) {
      const p = (bustT - 0.25) / 0.6;
      ctx.fillStyle = '#f59e0b';
      for (let d = -2; d <= 2; d++) {
        const dx = limitX + 22 + d * 7 * (1 + p);
        const dy = floorY - Math.sin(p * Math.PI) * (16 - Math.abs(d) * 2.5);
        ctx.beginPath();
        ctx.arc(dx, dy, 2.1 * (1 - p * 0.4), 0, Math.PI * 2);
        ctx.fill();
      }
    }
    if (bustT > 0.35) {
      const spillW = Math.min(38, (bustT - 0.35) * 60);
      ctx.fillStyle = 'rgba(217, 119, 6, 0.88)';
      ctx.beginPath();
      ctx.ellipse(limitX + 24, floorY, spillW * 0.6, 3.4, 0, 0, Math.PI * 2);
      ctx.fill();
      // White foam rim inside the spill
      ctx.fillStyle = 'rgba(255, 255, 255, 0.72)';
      ctx.beginPath();
      ctx.ellipse(limitX + 21, floorY - 0.5, spillW * 0.28, 1.4, 0, 0, Math.PI * 2);
      ctx.fill();
      // Sparkling shattered glass shards
      ctx.fillStyle = '#e2e8f0';
      for (let s = 0; s < 6; s++) {
        ctx.beginPath();
        ctx.moveTo(limitX + 10 + s * 5.5, floorY - 1);
        ctx.lineTo(limitX + 14 + s * 5.5, floorY - 4.2);
        ctx.lineTo(limitX + 13 + s * 5.5, floorY + 1);
        ctx.closePath();
        ctx.fill();
      }
    }
  },
};
