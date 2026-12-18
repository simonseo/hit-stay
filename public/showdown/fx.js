// Shared animation math, deterministic PRNG, trails, and flame/smoke FX

export function makeRng(seed) {
  let s = (seed >>> 0) || 1;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

// Long slow friction crawl near the end for maximum suspense

export function suspenseEase(t) {
  return 1 - Math.pow(1 - t, 5);
}

export function drawTrail(ctx, trailType, startX, curX, y, progress, chosen, limitX) {
  if (trailType === 'none') return;
  const len = Math.max(0, curX - startX);
  if (len < 6) return;
  const endX = Math.min(curX - 14, limitX - 4);
  ctx.save();
  if (trailType === 'dotted') {
    ctx.strokeStyle = 'rgba(23, 40, 21, 0.35)';
    ctx.setLineDash([5, 6]);
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(startX, y);
    ctx.lineTo(endX, y);
    ctx.stroke();
  } else if (trailType === 'skid') {
    const skidStart = Math.min(startX + len * 0.45, endX);
    ctx.strokeStyle = 'rgba(0,0,0,0.55)';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(skidStart, y - 8);
    ctx.lineTo(endX, y - 8);
    ctx.moveTo(skidStart, y + 8);
    ctx.lineTo(endX, y + 8);
    ctx.stroke();
  } else if (trailType === 'wake') {
    // Crisp side-view white foam waterline wake behind the container ship
    const wakeTip = Math.min(curX - 24, limitX - 6);
    if (wakeTip > startX) {
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.85)';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(wakeTip, y + 11);
      ctx.lineTo(Math.max(startX, wakeTip - 58), y + 11);
      ctx.stroke();
      ctx.strokeStyle = 'rgba(224, 242, 254, 0.55)';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(wakeTip - 6, y + 14);
      ctx.lineTo(Math.max(startX, wakeTip - 44), y + 14);
      ctx.stroke();
    }
  } else if (trailType === 'dust') {
    // Little running dust puffs behind the chicken (stops at ravine edge)
    ctx.fillStyle = 'rgba(180, 140, 80, 0.28)';
    for (let x = startX; x < endX; x += 22) {
      ctx.beginPath();
      ctx.arc(x, y + 9, 3.2, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (trailType === 'snow' || trailType === 'ice') {
    ctx.strokeStyle = 'rgba(56,189,248,0.32)';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(startX, y - 6);
    ctx.lineTo(endX, y - 6);
    ctx.moveTo(startX, y + 6);
    ctx.lineTo(endX, y + 6);
    ctx.stroke();
  } else if (trailType === 'flame' && progress < 0.46 && curX <= limitX) {
    const flicker = 0.85 + 0.3 * Math.sin(progress * 90);
    const flameLen = (1 - progress * 0.65) * 48 * flicker;
    const grad = ctx.createLinearGradient(curX - 18, y, curX - 18 - flameLen, y);
    grad.addColorStop(0, '#ffffff');
    grad.addColorStop(0.25, '#fef08a');
    grad.addColorStop(0.6, '#f97316');
    grad.addColorStop(1, 'rgba(239,68,68,0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(curX - 16, y - 7);
    ctx.lineTo(curX - 18 - flameLen, y);
    ctx.lineTo(curX - 16, y + 7);
    ctx.closePath();
    ctx.fill();
  } else if (trailType !== 'flame') {
    ctx.strokeStyle = chosen.ink;
    ctx.globalAlpha = 0.12;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(startX, y);
    ctx.lineTo(endX, y);
    ctx.stroke();
  }
  ctx.restore();
}

export function drawFlamesAndSmoke(ctx, fx, fy, intensity, tick) {
  ctx.save();
  // Rising dark smoke puffs
  for (let i = 0; i < 6; i++) {
    const phase = ((tick * 0.0022 + i * 0.19) % 1);
    const sx = fx + Math.sin(tick * 0.005 + i * 2.1) * (6 + phase * 10);
    const sy = fy - 6 - phase * 34 * intensity;
    const sr = (4 + phase * 10) * intensity;
    ctx.fillStyle = `rgba(30, 30, 36, ${(0.55 * (1 - phase) * intensity).toFixed(2)})`;
    ctx.beginPath();
    ctx.arc(sx, sy, sr, 0, Math.PI * 2);
    ctx.fill();
  }
  // Flickering outer red/orange flame tongues
  for (let i = 0; i < 7; i++) {
    const angle = -Math.PI / 2 + (i - 3) * 0.34 + Math.sin(tick * 0.02 + i * 1.7) * 0.15;
    const len = (14 + (i % 3) * 7 + Math.sin(tick * 0.03 + i * 2.3) * 5) * intensity;
    const tx = fx + Math.cos(angle) * len;
    const ty = fy + Math.sin(angle) * len;
    ctx.fillStyle = i % 2 === 0 ? 'rgba(239, 68, 68, 0.92)' : 'rgba(249, 115, 22, 0.92)';
    ctx.beginPath();
    ctx.moveTo(fx - 7 * intensity, fy + 3);
    ctx.quadraticCurveTo(fx, fy - len * 0.6, tx, ty);
    ctx.quadraticCurveTo(fx + 7 * intensity, fy, fx + 7 * intensity, fy + 3);
    ctx.closePath();
    ctx.fill();
  }
  // Bright yellow/white core
  const core = ctx.createRadialGradient(fx, fy, 1, fx, fy, 14 * intensity);
  core.addColorStop(0, '#ffffff');
  core.addColorStop(0.45, '#fef08a');
  core.addColorStop(0.85, 'rgba(249, 115, 22, 0.85)');
  core.addColorStop(1, 'rgba(239, 68, 68, 0)');
  ctx.fillStyle = core;
  ctx.beginPath();
  ctx.arc(fx, fy, 14 * intensity, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}
