// Core showdown animation engine: UI wrapper, canvas loop, token framing, and post-limit physics
import { makeRng, suspenseEase, drawTrail } from './fx.js';
import { SHOWDOWN_THEMES, pickTheme } from './themes/index.js';

const OMIT_HAZARD_WASH = new Set([
  'archery',
  'harbor',
  'rocket',
  'sled',
  'chicken',
  'game-of-chicken',
  'pitching-pennies',
  'curling',
  'sushi',
  'diner-mug',
  'golf-putt',
  'pizza-oven',
  'laser-vault',
  'balloon',
  'cat-table',
  'paper-plane',
]);

const OMIT_LIMIT_LINE = new Set([
  'archery',
  'pitching-pennies',
  'chicken',
  'rocket',
  'harbor',
  'sled',
  'game-of-chicken',
  'sushi',
  'diner-mug',
  'golf-putt',
  'pizza-oven',
  'laser-vault',
  'balloon',
  'cat-table',
  'paper-plane',
]);

function applyBustTransform(ctx, shape, bustT) {
  if (shape === 'chicken' || shape === 'sled' || shape === 'puck' || shape === 'mug' || shape === 'cat-cup') {
    const sc = Math.max(0.28, 1 - bustT * 0.65);
    ctx.scale(sc, sc);
    ctx.rotate(bustT * (shape === 'chicken' || shape === 'mug' || shape === 'cat-cup' ? 4.2 : 2.1));
    ctx.globalAlpha = Math.max(0.18, 1 - bustT * 0.78);
  } else if (shape === 'golf') {
    ctx.globalAlpha = Math.max(0, 1 - bustT * 1.6);
  } else if (shape === 'coin' || shape === 'sushi') {
    ctx.rotate(shape === 'coin' ? -bustT * 14 : bustT * 7);
    ctx.globalAlpha = Math.max(0, 1 - Math.max(0, bustT - 0.65) * 2.8);
  } else if (shape === 'stone' || shape === 'plane') {
    ctx.rotate(bustT * (shape === 'plane' ? 11 : 9));
    ctx.globalAlpha = Math.max(0, 1 - Math.max(0, bustT - 0.7) * 3);
  } else if (shape === 'car') {
    const sc = Math.max(0.55, 1 - bustT * 0.35);
    ctx.scale(sc, sc);
    ctx.rotate(bustT * 1.45);
  } else if (shape === 'rocket') {
    ctx.rotate(bustT * 0.55);
    ctx.globalAlpha = Math.max(0.45, 1 - bustT * 0.45);
  } else if (shape === 'train') {
    ctx.rotate(-bustT * 0.42);
  } else if (shape === 'barge') {
    ctx.rotate(bustT * 0.32);
  }
}

function computeBustPosition(shape, limitX, cy, bustT) {
  if (shape === 'chicken' || shape === 'sled' || shape === 'puck' || shape === 'mug' || shape === 'cat-cup') {
    return { x: limitX + 14 + bustT * 24, y: cy + bustT * bustT * 44 };
  }
  if (shape === 'balloon') {
    return { x: limitX + 2, y: cy + bustT * 16 };
  }
  if (shape === 'plane') {
    return {
      x: limitX + 8 + bustT * 210 + Math.cos(bustT * Math.PI * 3) * 18,
      y: cy - bustT * 65 + Math.sin(bustT * Math.PI * 3) * 24,
    };
  }
  if (shape === 'golf') {
    return { x: limitX + 10 + bustT * 18, y: cy + bustT * 12 };
  }
  if (shape === 'pizza' || shape === 'burglar') {
    return { x: limitX + 18 + bustT * (shape === 'pizza' ? 10 : 12), y: cy };
  }
  if (shape === 'coin') {
    return { x: limitX - 6 - bustT * 155, y: cy - bustT * 115 + bustT * bustT * 18 };
  }
  if (shape === 'sushi') {
    return { x: limitX + 10 + bustT * 160, y: cy - Math.sin(bustT * Math.PI) * 18 };
  }
  if (shape === 'stone') {
    return { x: limitX + 12 + bustT * 190, y: cy - bustT * 78 };
  }
  if (shape === 'arrow') {
    return { x: limitX + bustT * 260, y: cy - Math.sin(bustT * Math.PI) * 12 };
  }
  if (shape === 'car') {
    return { x: limitX + 16 + bustT * 34, y: cy + bustT * bustT * 36 };
  }
  if (shape === 'rocket') {
    return { x: limitX + 14 + bustT * 26, y: cy + bustT * 10 };
  }
  if (shape === 'train' || shape === 'barge') {
    return { x: limitX - 4 + bustT * 8, y: cy - (shape === 'train' ? bustT * 7 : 0) };
  }
  return { x: limitX + bustT * 24, y: cy };
}

function renderTokenWrapper(ctx, chosen, x, y, color, busted, progress, isWinner, cardCount, exactLimit, bustT) {
  const n = Math.max(1, Math.min(8, Number(cardCount) || 3));
  const shape = chosen.shape;

  ctx.save();
  const arcOffset =
    shape === 'coin' && progress < 0.88 && bustT === 0
      ? -Math.sin((progress / 0.88) * Math.PI) * 32
      : shape === 'arrow' && progress < 0.93 && bustT === 0
        ? -Math.sin(progress * Math.PI) * 14
        : 0;

  if (bustT === 0) {
    const shadowScale = Math.max(0.45, 1 - Math.abs(arcOffset) / 58);
    ctx.save();
    ctx.fillStyle = `rgba(0,0,0,${(0.22 * shadowScale).toFixed(2)})`;
    ctx.beginPath();
    ctx.ellipse(
      x,
      y + 14,
      (shape === 'train' || shape === 'barge' ? 14 + n * 6 : 16) * shadowScale,
      4.5 * shadowScale,
      0,
      0,
      Math.PI * 2
    );
    ctx.fill();
    ctx.restore();
  }

  ctx.translate(x, y + arcOffset);

  if (bustT > 0) {
    applyBustTransform(ctx, shape, bustT);
  }

  if (isWinner && !busted && progress > 0.85) {
    const pulse = (progress - 0.85) / 0.15;
    ctx.beginPath();
    ctx.arc(0, 0, 21 + pulse * 6, 0, Math.PI * 2);
    ctx.strokeStyle = '#a7ff9c';
    ctx.lineWidth = 3;
    ctx.stroke();
  }

  ctx.strokeStyle = chosen.ink;
  ctx.lineWidth = 1.8;

  chosen.drawToken(ctx, {
    n,
    color,
    strokeColor: chosen.ink,
    busted,
    progress,
    isWinner,
    exactLimit,
    bustT,
  });

  ctx.restore();
}

export function playShowdownAnimation(container, { players = [], limit = 8, theme = 'random' } = {}) {
  const chosen = pickTheme(theme);
  container.innerHTML = '';

  const laneH = 74;
  const headerH = 40;
  const footerH = 16;
  const height = headerH + Math.max(1, players.length) * laneH + footerH;

  const wrap = document.createElement('div');
  wrap.className = 'showdown-anim-wrap';
  wrap.style.background = chosen.bg;
  wrap.style.color = chosen.ink;
  wrap.style.borderRadius = '2px';
  wrap.style.padding = '12px 16px 14px';

  const topBar = document.createElement('div');
  topBar.style.display = 'flex';
  topBar.style.justifyContent = 'space-between';
  topBar.style.alignItems = 'center';
  topBar.style.marginBottom = '8px';
  topBar.style.gap = '10px';
  topBar.style.flexWrap = 'wrap';

  const title = document.createElement('div');
  title.style.fontWeight = '600';
  title.style.fontSize = '1.05rem';
  title.textContent = `Showdown — ${chosen.name}`;
  topBar.appendChild(title);

  const controls = document.createElement('div');
  controls.style.display = 'flex';
  controls.style.gap = '8px';
  controls.style.alignItems = 'center';

  const select = document.createElement('select');
  select.style.padding = '4px 8px';
  select.style.fontSize = '0.82rem';
  for (const t of SHOWDOWN_THEMES) {
    const opt = document.createElement('option');
    opt.value = t.id;
    opt.textContent = t.name;
    if (t.id === chosen.id) opt.selected = true;
    select.appendChild(opt);
  }
  controls.appendChild(select);

  const replayBtn = document.createElement('button');
  replayBtn.type = 'button';
  replayBtn.textContent = 'Replay';
  replayBtn.style.padding = '5px 12px';
  replayBtn.style.fontSize = '0.82rem';
  replayBtn.style.background = 'var(--accent)';
  replayBtn.style.color = 'var(--accent-ink)';
  controls.appendChild(replayBtn);

  topBar.appendChild(controls);
  wrap.appendChild(topBar);

  const canvas = document.createElement('canvas');
  canvas.style.width = '100%';
  canvas.style.height = `${height}px`;
  canvas.style.display = 'block';
  wrap.appendChild(canvas);
  container.appendChild(wrap);

  let rafId = 0;
  let startTime = 0;
  const duration = 5600;
  const staggerMs = 240;

  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const cssWidth = Math.max(480, container.clientWidth - 32 || 780);
  canvas.width = Math.floor(cssWidth * dpr);
  canvas.height = Math.floor(height * dpr);

  const ctx = canvas.getContext('2d');
  ctx.scale(dpr, dpr);

  const nameColW = 122;
  const rightPad = 102;
  const trackX = nameColW;
  const trackW = cssWidth - nameColW - rightPad;
  const limitX = trackX + trackW * 0.77;
  const maxVal = Math.max(limit + 3, ...players.map((p) => p.sum + 1));

  const animSeed = (Math.random() * 0x7fffffff) | 0;
  const subwayCrowds = players.map(() => {
    const num = 7 + Math.floor(Math.random() * 4);
    return Array.from({ length: num }, () => ({
      f: Math.random(),
      colorIdx: Math.floor(Math.random() * 6),
      hScale: 0.88 + Math.random() * 0.24,
      pose: Math.floor(Math.random() * 3),
    })).sort((a, b) => a.f - b.f);
  });

  function xForSum(sum) {
    if (sum <= limit) {
      const ratio = Math.max(0, sum) / Math.max(1, limit);
      return trackX + 28 + ratio * (limitX - trackX - 50);
    }
    const overRatio = Math.min(1, (sum - limit) / Math.max(2, maxVal - limit));
    return limitX + 26 + overRatio * (trackX + trackW - limitX - 38);
  }

  function renderFrame(ts) {
    if (!startTime) startTime = ts;
    const elapsed = ts - startTime;

    ctx.clearRect(0, 0, cssWidth, height);

    ctx.fillStyle = chosen.ink;
    ctx.font = '600 12px Chillax, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('START (0)', trackX + 4, 24);
    ctx.textAlign = 'right';
    ctx.fillStyle = chosen.limitColor;
    ctx.fillText(`LIMIT ${limit}`, limitX - 8, 24);
    ctx.textAlign = 'left';
    ctx.fillStyle = chosen.ink;
    ctx.fillText(chosen.hazardLabel, limitX + 8, 24);

    // Base lane bands
    players.forEach((p, idx) => {
      const y = headerH + idx * laneH;
      ctx.fillStyle = idx % 2 === 0 ? chosen.laneBg : chosen.laneAlt;
      ctx.fillRect(0, y, cssWidth, laneH);

      if (p.isWinner && elapsed > duration * 0.88) {
        ctx.fillStyle = 'rgba(167, 255, 156, 0.22)';
        ctx.fillRect(0, y, cssWidth, laneH);
      }

      if (!OMIT_HAZARD_WASH.has(chosen.id)) {
        ctx.fillStyle = chosen.hazardBg;
        ctx.globalAlpha = 0.24;
        ctx.fillRect(limitX, y, trackX + trackW - limitX, laneH);
        ctx.globalAlpha = 1;
      }
    });

    const laneCheer = players.map((p, idx) => {
      const laneT = Math.max(0, Math.min(1, (elapsed - idx * staggerMs) / duration));
      return p.sum === limit && laneT > 0.82;
    });

    const laneTrains = players.map((p, idx) => {
      const laneT = Math.max(0, Math.min(1, (elapsed - idx * staggerMs) / duration));
      const busted = p.busted ?? p.sum > limit;
      return {
        stopX: xForSum(p.sum),
        busted,
        boardT: !busted && laneT > 0.72 ? Math.min(1, (laneT - 0.72) / 0.26) : 0,
        carCount: Math.max(1, Math.min(8, Number(p.cardCount) || 1)),
        laneT,
      };
    });

    const totalH = players.length * laneH;
    chosen.drawScenery(ctx, {
      trackX,
      trackW,
      limitX,
      headerH,
      laneH,
      count: players.length,
      totalH,
      tick: elapsed,
      laneCheer,
      subwayCrowds,
      laneTrains,
      seed: animSeed,
      themeRng: makeRng(animSeed + chosen.id.length * 997),
    });

    if (!OMIT_LIMIT_LINE.has(chosen.id)) {
      ctx.strokeStyle = chosen.limitColor;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(limitX, headerH - 6);
      ctx.lineTo(limitX, headerH + totalH);
      ctx.stroke();
    }

    let allDone = true;

    players.forEach((p, idx) => {
      const y = headerH + idx * laneH;
      const cy = y + laneH / 2 + (chosen.id === 'subway' ? 8 : 4);
      const localMs = Math.max(0, elapsed - idx * staggerMs);
      const rawT = Math.min(1, localMs / duration);
      if (rawT < 1) allDone = false;
      const t = suspenseEase(rawT);

      ctx.fillStyle = chosen.ink;
      ctx.font = '600 13px Chillax, sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText(p.name.slice(0, 14), 12, cy + 5);

      const startX = trackX + 28;
      const targetX = xForSum(p.sum);
      const curX = startX + (targetX - startX) * t;
      const busted = p.busted ?? p.sum > limit;
      const bustT = busted && curX > limitX ? Math.min(1, (curX - limitX) / Math.max(24, targetX - limitX)) : 0;

      let drawX = curX;
      let drawY = cy;
      if (bustT > 0) {
        const pos = computeBustPosition(chosen.shape, limitX, cy, bustT);
        drawX = pos.x;
        drawY = pos.y;
      }

      if (chosen.id === 'paper-plane' && p.sum === limit && bustT === 0 && rawT > 0.75) {
        const settle = Math.min(1, (rawT - 0.75) / 0.25);
        drawY = cy + settle * 20;
      }

      ctx.save();
      ctx.beginPath();
      ctx.rect(trackX - 8, headerH, trackW + 12, totalH);
      ctx.clip();

      drawTrail(ctx, chosen.trail, startX, curX, cy, rawT, chosen, limitX);

      const color =
        rawT > 0.86 && p.isWinner ? chosen.winnerColor : bustT > 0 ? chosen.bustColor : chosen.tokenColor;
      renderTokenWrapper(ctx, chosen, drawX, drawY, color, busted, rawT, Boolean(p.isWinner), p.cardCount, p.sum === limit, bustT);

      if (bustT > 0 && chosen.drawBustFx) {
        chosen.drawBustFx(ctx, { id: chosen.id, limitX, drawX, drawY, cy, bustT, tick: elapsed });
      }

      ctx.restore();

      ctx.textAlign = 'right';
      ctx.font = '600 13px Chillax, sans-serif';
      if (rawT > 0.82) {
        ctx.fillStyle = busted ? chosen.bustColor : chosen.ink;
        const label = busted ? `${p.sum} BUST` : `${p.sum} (${p.cardCount}c)${p.isWinner ? ' ★' : ''}`;
        ctx.fillText(label, cssWidth - 12, cy + 5);
      } else {
        ctx.fillStyle = chosen.ink;
        ctx.globalAlpha = 0.55;
        ctx.fillText(`${Math.round(p.sum * t)}`, cssWidth - 12, cy + 5);
        ctx.globalAlpha = 1;
      }
    });

    if (!allDone) {
      rafId = requestAnimationFrame(renderFrame);
    }
  }

  rafId = requestAnimationFrame(renderFrame);

  function stop() {
    if (rafId) cancelAnimationFrame(rafId);
  }

  replayBtn.addEventListener('click', () => {
    stop();
    playShowdownAnimation(container, { players, limit, theme: select.value });
  });

  select.addEventListener('change', () => {
    stop();
    playShowdownAnimation(container, { players, limit, theme: select.value });
  });

  return { stop, themeId: chosen.id };
}
