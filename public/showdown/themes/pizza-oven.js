import { makeRng, drawFlamesAndSmoke } from '../fx.js';

export default {
  id: "pizza-oven",
  name: "Wood-Fired Oven",
  bg: "#e7c4a5",
  laneBg: "#fdf4ea",
  laneAlt: "#f6e7d6",
  ink: "#2b1307",
  limitColor: "#d97706",
  hazardBg: "#7f1d1d",
  hazardLabel: "BACK FIRE",
  tokenColor: "#f59e0b",
  winnerColor: "#a7ff9c",
  bustColor: "#ff6831",
  shape: "pizza",
  trail: "none",

  drawScenery(ctx, { trackX, trackW, limitX, headerH, laneH, count, totalH, tick, laneCheer, subwayCrowds, laneTrains, seed, themeRng }) {
    // Authentic Italian wood-fired brick pizzeria: tiled wall, hanging copper pan & garlic braid, marble prep counter, arched red-brick dome oven cutaway, hot baking stone at limitX, roaring firewood logs past limitX!
    const ovenW = trackX + trackW - limitX;
    for (let i = 0; i < count; i++) {
      const r = makeRng(seed + i * 7919 + 79);
      const yTop = headerH + i * laneH;
      const counterY = yTop + laneH - 16;
      const span = limitX - trackX;

      // Subtle warm kitchen tile grid on the left wall
      ctx.strokeStyle = 'rgba(180, 120, 80, 0.14)';
      ctx.lineWidth = 0.8;
      for (let tx = trackX; tx < limitX - 30; tx += 18) {
        ctx.beginPath();
        ctx.moveTo(tx, yTop);
        ctx.lineTo(tx, counterY);
        ctx.stroke();
      }

      // Randomized hanging kitchen rack (position, width, copper skillet / garlic braid / red chili string!)
      const rackX = trackX + span * (0.1 + r() * 0.36);
      const rackW = 54 + r() * 24;
      ctx.fillStyle = '#78350f';
      ctx.fillRect(rackX, yTop + 10, rackW, 3);
      const items = [0, 1, 2].sort(() => r() - 0.5);
      items.forEach((item, idx) => {
        const ix = rackX + 12 + idx * (rackW * 0.32);
        if (item === 0) {
          // Copper skillet
          ctx.strokeStyle = '#92400e';
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.moveTo(ix, yTop + 13);
          ctx.lineTo(ix, yTop + 21);
          ctx.stroke();
          ctx.fillStyle = '#d97706';
          ctx.beginPath();
          ctx.arc(ix, yTop + 26, 5.5 + r() * 1.8, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#fef3c7';
          ctx.beginPath();
          ctx.arc(ix - 2, yTop + 24, 1.8, 0, Math.PI * 2);
          ctx.fill();
        } else if (item === 1) {
          // Garlic braid
          ctx.fillStyle = '#f5f5f4';
          ctx.strokeStyle = '#a8a29e';
          ctx.lineWidth = 0.8;
          for (let g = 0; g < 3; g++) {
            ctx.beginPath();
            ctx.arc(ix, yTop + 17 + g * 5.2, 2.8, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
          }
        } else {
          // Hanging red chili peppers / herbs
          ctx.fillStyle = '#dc2626';
          for (let c = 0; c < 3; c++) {
            ctx.beginPath();
            ctx.ellipse(ix + (c - 1) * 2.5, yTop + 17 + c * 4.5, 1.8, 3.8, (c - 1) * 0.3, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      });

      // Marble prep counter on the left, transitioning into hot hearth stone inside the oven!
      ctx.fillStyle = '#e7e5e4';
      ctx.fillRect(trackX, counterY, limitX - trackX - 36, 16);
      ctx.fillStyle = '#d6d3d1';
      ctx.fillRect(trackX, counterY, limitX - trackX - 36, 3);

      // Arched red-brick wood-fired oven cutaway starting at limitX - 36!
      const archX = limitX - 36;
      const archW = trackX + trackW - archX;
      // Dark brick dome exterior
      ctx.fillStyle = '#9a3412';
      ctx.fillRect(archX, yTop + 3, archW, counterY - yTop - 3);
      // Brick courses on top arch
      ctx.strokeStyle = 'rgba(254, 215, 170, 0.35)';
      ctx.lineWidth = 1;
      for (let by = yTop + 9; by < yTop + 22; by += 6) {
        ctx.beginPath();
        ctx.moveTo(archX, by);
        ctx.lineTo(trackX + trackW, by);
        ctx.stroke();
      }
      // Warm glowing vaulted oven chamber interior
      ctx.fillStyle = '#450a0a';
      ctx.beginPath();
      ctx.roundRect(archX + 6, yTop + 14, archW - 10, counterY - (yTop + 14), [22, 22, 0, 0]);
      ctx.fill();
      // Warm orange baking glow on the hot stone sweet spot at limitX
      ctx.fillStyle = 'rgba(251, 146, 60, 0.22)';
      ctx.beginPath();
      ctx.ellipse(limitX, counterY - 4, 26, 14, 0, Math.PI, Math.PI * 2);
      ctx.fill();

      // Hot baking hearth stone floor inside the oven
      ctx.fillStyle = '#78716c';
      ctx.fillRect(archX, counterY, archW, 16);
      ctx.fillStyle = '#f59e0b';
      ctx.fillRect(limitX - 18, counterY, 32, 3); // golden sweet-spot stone highlight!

      // Roaring back wood fire right past limitX + 18!
      const fireX = limitX + 26;
      // Charred oak firewood logs
      ctx.fillStyle = '#451a03';
      ctx.strokeStyle = '#1c1917';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.roundRect(fireX - 4, counterY - 7, 26, 6, 2);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.roundRect(fireX + 4, counterY - 12, 24, 5.5, 2);
      ctx.fill();
      ctx.stroke();
      // Flickering multi-tongue wood fire flames!
      const flick = Math.sin(tick * 0.02 + i * 2) * 3;
      ctx.fillStyle = '#ef4444';
      ctx.beginPath();
      ctx.moveTo(fireX - 2, counterY - 6);
      ctx.quadraticCurveTo(fireX + 6, yTop + 18 + flick, fireX + 14, counterY - 16);
      ctx.quadraticCurveTo(fireX + 22, yTop + 14 - flick, fireX + 30, counterY - 6);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#facc15';
      ctx.beginPath();
      ctx.moveTo(fireX + 4, counterY - 6);
      ctx.quadraticCurveTo(fireX + 12, yTop + 26 - flick, fireX + 22, counterY - 6);
      ctx.closePath();
      ctx.fill();
    }
  },

  drawToken(ctx, { n, color, strokeColor, busted, progress, isWinner, exactLimit, bustT }) {
    // Long wooden pizza peel sliding a round wood-fired pizza topped with n pepperoni slices!
    // Charred black if shoved into the back firewood (bustT > 0), golden & steaming on exact limit!
    const charred = bustT > 0;
    ctx.save();
    ctx.translate(0, 11);

    // Long wooden peel handle extending left
    ctx.fillStyle = '#92400e';
    ctx.strokeStyle = '#451a03';
    ctx.lineWidth = 1;
    ctx.fillRect(-44, 0, 34, 3.6);
    ctx.strokeRect(-44, 0, 34, 3.6);
    // Flat wooden paddle blade under the pizza
    ctx.fillStyle = '#b45309';
    ctx.beginPath();
    ctx.ellipse(0, 3, 18, 4.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Pizza crust (pale raw dough far left -> golden crust at limit -> charred black on bust!)
    ctx.fillStyle = charred ? '#1c1917' : exactLimit && progress > 0.8 ? '#d97706' : '#f3d5a5';
    ctx.strokeStyle = '#451a03';
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.ellipse(0, 0.5, 16, 6.2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Tomato sauce + melted mozzarella cheese layer
    ctx.fillStyle = charred ? '#292524' : '#dc2626';
    ctx.beginPath();
    ctx.ellipse(0, 0, 13.5, 4.8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = charred ? '#44403c' : '#fde047';
    ctx.beginPath();
    ctx.ellipse(0, -0.3, 12, 4, 0, 0, Math.PI * 2);
    ctx.fill();

    // n countable pepperoni slices arranged on the pizza!
    const pepPos = [
      [-6, -1.5],
      [6, -1.5],
      [0, 1.5],
      [-7, 1.4],
      [7, 1.4],
      [0, -2.2],
      [-3, 0],
      [3, 0],
    ];
    for (let i = 0; i < Math.min(n, pepPos.length); i++) {
      const [px, py] = pepPos[i];
      ctx.fillStyle = charred ? '#0c0a09' : '#b91c1c';
      ctx.beginPath();
      ctx.ellipse(px, py, 2.3, 1.3, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    // Delicious rising steam wisps when baked right on the exact hot stone!
    if (exactLimit && progress > 0.82 && !charred) {
      ctx.strokeStyle = 'rgba(255,255,255,0.85)';
      ctx.lineWidth = 1.1;
      for (let w = -1; w <= 1; w++) {
        const sway = Math.sin(progress * 26 + w) * 1.8;
        ctx.beginPath();
        ctx.moveTo(w * 6, -5);
        ctx.quadraticCurveTo(w * 6 + sway, -11, w * 6 - sway, -17);
        ctx.stroke();
      }
    }
    ctx.restore();
  },

  drawBustFx(ctx, { id, limitX, drawX, drawY, cy, bustT, tick }) {

    // Pizza shoved into the roaring back fire — black smoke & flames!
    drawFlamesAndSmoke(ctx, limitX + 24, cy + 4, bustT, 1.0);
  },
};
