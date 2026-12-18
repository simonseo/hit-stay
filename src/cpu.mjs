import { DEFAULT_DECK_SPEC } from './config.mjs';
import { handSum } from './cards.mjs';
import { revealCard, placeBet, hitOrStay } from './engine.mjs';

function cardKey(c) {
  const vals = Array.isArray(c.values) && c.values.length > 0 ? c.values : [Number(c.value) || 0];
  return `${c.label ?? vals[0]}|${vals.join(',')}`;
}

function getUnseenCardPool(state, selfPlayer) {
  const counts = new Map();
  const templates = new Map();
  for (const entry of state.config.deckSpec || DEFAULT_DECK_SPEC) {
    const values = Array.isArray(entry.values) && entry.values.length > 0 ? [...entry.values] : [0];
    const tpl = { label: String(entry.label ?? values[0]), value: values[0], values };
    const k = cardKey(tpl);
    templates.set(k, tpl);
    counts.set(k, (counts.get(k) || 0) + (entry.count || 0));
  }

  for (const p of state.players) {
    if (p.eliminated) continue;
    for (const c of p.cards) {
      if (p.id === selfPlayer.id || c.public) {
        const k = cardKey(c);
        const cur = counts.get(k) || 0;
        if (cur > 0) counts.set(k, cur - 1);
      }
    }
  }

  const pool = [];
  const groups = [];
  for (const [k, cnt] of counts.entries()) {
    if (cnt <= 0) continue;
    const tpl = templates.get(k);
    groups.push({ card: tpl, count: cnt });
    for (let i = 0; i < cnt; i++) pool.push(tpl);
  }
  return { pool, groups, total: pool.length };
}

function pickRevealIndex(player, state, level, rng) {
  if (level === 'weak' || player.cards.length <= 1) {
    return Math.floor(rng() * player.cards.length);
  }
  const spec = state.config.deckSpec || DEFAULT_DECK_SPEC;
  let totalWeight = 0;
  let weightedSum = 0;
  for (const e of spec) {
    const v = e.values[0] ?? 0;
    weightedSum += v * (e.count || 0);
    totalWeight += e.count || 0;
  }
  const deckMid = totalWeight > 0 ? weightedSum / totalWeight : 2;

  let bestIdx = 0;
  let bestScore = Infinity;
  player.cards.forEach((c, idx) => {
    const vals = c.values || [c.value];
    const isFlexible = vals.length > 1;
    const isNegative = Math.max(...vals) < 0;
    const dist = Math.abs(vals[0] - deckMid);
    const penalty = (isNegative ? 12 : 0) + (isFlexible ? 10 : 0) + dist;
    const jitter = level === 'medium' ? rng() * 0.8 : rng() * 0.15;
    if (penalty + jitter < bestScore) {
      bestScore = penalty + jitter;
      bestIdx = idx;
    }
  });
  return bestIdx;
}

function estimateShowdownEquity(state, selfPlayer, myCards, unseenPool, rng, trials = 72) {
  const limit = state.limitNumber;
  const mySum = handSum(myCards, limit);
  const myBusted = mySum > limit;
  const myCount = myCards.length;
  const opponents = state.players.filter(
    (p) => p.id !== selfPlayer.id && !p.eliminated && !p.folded
  );
  if (opponents.length === 0) return 1;

  const oppSpecs = opponents.map((opp) => {
    const publicCards = opp.cards.filter((c) => c.public);
    const hiddenCount = opp.cards.length - publicCards.length;
    const aggressive = opp.lastAction && (opp.lastAction.startsWith('RAISE') || opp.lastAction.startsWith('ALL-IN'));
    const stayed = Boolean(opp.stayed) || state.phase === 'bet2';
    return { publicCards, hiddenCount, totalCards: opp.cards.length, aggressive, stayed };
  });

  const pool = unseenPool.pool;
  const nPool = pool.length;
  let totalWeight = 0;
  let weightedWin = 0;
  const tieSplit = state.config.tieBreakMode === 'split';

  for (let t = 0; t < trials; t++) {
    const used = new Map();
    const drawAt = (i) => (used.has(i) ? used.get(i) : pool[i]);
    let cursor = 0;
    let sampleWeight = 1;

    let allOppBusted = true;
    let bestOppSum = -Infinity;
    let bestOppCount = 0;
    let tiedOppWithMe = 0;

    for (const opp of oppSpecs) {
      const oppCards = opp.publicCards.slice();
      for (let h = 0; h < opp.hiddenCount && cursor < nPool; h++) {
        const j = cursor + Math.floor(rng() * (nPool - cursor));
        const picked = drawAt(j);
        used.set(j, drawAt(cursor));
        used.set(cursor, picked);
        cursor++;
        oppCards.push(picked);
      }
      const oSum = handSum(oppCards, limit);
      const oBusted = oSum > limit;
      const oCount = oppCards.length;

      if (opp.aggressive) {
        if (!oBusted && limit - oSum <= 1) sampleWeight *= 3.0;
        else if (!oBusted && limit - oSum === 2) sampleWeight *= 1.4;
        else if (oBusted) sampleWeight *= 0.35;
      }
      if (opp.stayed) {
        if (!oBusted && limit - oSum <= 1) sampleWeight *= 3.2;
        else if (!oBusted && limit - oSum === 2) sampleWeight *= 1.8;
        else if (!oBusted && limit - oSum >= 3) sampleWeight *= 0.3;
        else if (oBusted && oSum - limit >= 3) sampleWeight *= 0.45;
      }

      if (!oBusted) {
        allOppBusted = false;
        if (oSum > bestOppSum) {
          bestOppSum = oSum;
          bestOppCount = oCount;
          tiedOppWithMe = !myBusted && oSum === mySum && (tieSplit || oCount === myCount) ? 1 : 0;
        } else if (oSum === bestOppSum) {
          if (tieSplit) {
            if (!myBusted && oSum === mySum) tiedOppWithMe++;
          } else if (oCount > bestOppCount) {
            bestOppCount = oCount;
            tiedOppWithMe = !myBusted && oSum === mySum && oCount === myCount ? 1 : 0;
          } else if (oCount === bestOppCount && !myBusted && oSum === mySum && oCount === myCount) {
            tiedOppWithMe++;
          }
        }
      }
    }

    let share = 0;
    if (myBusted) {
      share = allOppBusted ? 1 / (opponents.length + 1) : 0;
    } else if (allOppBusted) {
      share = 1;
    } else if (mySum > bestOppSum) {
      share = 1;
    } else if (mySum === bestOppSum) {
      if (tieSplit) {
        share = 1 / (tiedOppWithMe + 1);
      } else if (myCount > bestOppCount) {
        share = 1;
      } else if (myCount === bestOppCount) {
        share = 1 / (tiedOppWithMe + 1);
      } else {
        share = 0;
      }
    }

    weightedWin += share * sampleWeight;
    totalWeight += sampleWeight;
  }

  return totalWeight > 0 ? weightedWin / totalWeight : 0.5;
}

function getBetBounds(state, current) {
  const toCall = Math.max(
    0,
    Math.min(state.currentHighBet - current.roundBet, current.chips, state.roundCap - current.roundBet)
  );
  const maxRaiseTotal = Math.min(state.roundCap, current.roundBet + current.chips);
  const canRaise = state.currentHighBet < state.roundCap && maxRaiseTotal > state.currentHighBet;
  const potOdds = toCall > 0 ? toCall / (state.pot + toCall) : 0;
  return { toCall, maxRaiseTotal, canRaise, potOdds };
}

function cpuBetWeak(state, current, rng) {
  const diff = state.limitNumber - handSum(current.cards, state.limitNumber);
  const { toCall, maxRaiseTotal, canRaise } = getBetBounds(state, current);

  if (diff === 0 || (diff === 1 && state.phase === 'bet2')) {
    if (canRaise && rng() < 0.65) {
      const bump = Math.min(maxRaiseTotal - state.currentHighBet, 1 + Math.floor(rng() * 3));
      placeBet(state, current.id, 'raise', state.currentHighBet + bump);
    } else {
      placeBet(state, current.id, 'call');
    }
    return true;
  }

  if (diff < 0) {
    if (toCall === 0) {
      if (canRaise && rng() < 0.15) {
        const bump = Math.min(maxRaiseTotal - state.currentHighBet, 1 + Math.floor(rng() * 2));
        placeBet(state, current.id, 'raise', state.currentHighBet + bump);
      } else {
        placeBet(state, current.id, 'call');
      }
    } else if (diff === -1 && state.phase === 'bet1' && toCall <= 3) {
      placeBet(state, current.id, 'call');
    } else {
      placeBet(state, current.id, 'fold');
    }
    return true;
  }

  if (toCall === 0 || toCall <= Math.max(3, Math.floor(current.chips * 0.25))) {
    placeBet(state, current.id, 'call');
  } else {
    placeBet(state, current.id, 'fold');
  }
  return true;
}

function cpuBetMedium(state, current, rng) {
  const limit = state.limitNumber;
  const diff = limit - handSum(current.cards, limit);
  const unseen = getUnseenCardPool(state, current);
  const opps = Math.max(
    1,
    state.players.filter((p) => p.id !== current.id && !p.eliminated && !p.folded).length
  );
  const { toCall, maxRaiseTotal, canRaise, potOdds } = getBetBounds(state, current);

  let winProb = 0.25;
  if (diff === 0) {
    winProb = Math.max(0.55, 0.9 - (opps - 1) * 0.08);
  } else if (diff > 0) {
    winProb =
      state.phase === 'bet1'
        ? Math.max(0.28, (0.62 - Math.min(diff, 6) * 0.04) / Math.sqrt(opps))
        : Math.max(0.1, (0.72 - diff * 0.14) / Math.sqrt(opps));
  } else {
    const rescueCount =
      state.phase === 'bet1'
        ? unseen.pool.filter((c) => handSum([...current.cards, c], limit) <= limit).length
        : 0;
    winProb = (unseen.total > 0 ? rescueCount / unseen.total : 0) * 0.65;
  }

  if (winProb >= 0.62 && canRaise && rng() < 0.72) {
    const desired = Math.max(1, Math.min(maxRaiseTotal - state.currentHighBet, Math.ceil(state.pot * 0.5)));
    placeBet(state, current.id, 'raise', state.currentHighBet + desired);
    return true;
  }

  if (toCall === 0) {
    if (diff < 0 && canRaise && rng() < 0.12) {
      const bump = Math.min(maxRaiseTotal - state.currentHighBet, 1 + Math.floor(rng() * 2));
      placeBet(state, current.id, 'raise', state.currentHighBet + bump);
    } else {
      placeBet(state, current.id, 'call');
    }
    return true;
  }

  placeBet(state, current.id, winProb >= potOdds ? 'call' : 'fold');
  return true;
}

function cpuBetStrong(state, current, rng) {
  const limit = state.limitNumber;
  const diff = limit - handSum(current.cards, limit);
  const unseen = getUnseenCardPool(state, current);
  const opps = state.players.filter((p) => p.id !== current.id && !p.eliminated && !p.folded).length;
  const { toCall, maxRaiseTotal, canRaise, potOdds } = getBetBounds(state, current);

  let equity = estimateShowdownEquity(state, current, current.cards, unseen, rng, 72);

  if (state.phase === 'bet1') {
    // Opponents still get to draw in hit_stay, so current-hand showdown equity overstates bet1 strength.
    equity *= diff === 0 ? 0.88 : diff > 0 ? 0.75 : 1;
    if (state.deck.length > 0 && unseen.total > 0 && diff < 0) {
      const rescueCount = unseen.pool.filter((c) => handSum([...current.cards, c], limit) <= limit).length;
      equity = Math.max(equity, (rescueCount / unseen.total) * 0.55);
    }
  }

  if (state.phase === 'bet2' && equity >= 0.66 && canRaise && rng() < 0.85) {
    const scale = equity >= 0.82 ? 0.85 : 0.5;
    const desired = Math.max(
      1,
      Math.min(maxRaiseTotal - state.currentHighBet, Math.ceil(Math.max(2, state.pot * scale)))
    );
    placeBet(state, current.id, 'raise', state.currentHighBet + desired);
    return true;
  }

  if (state.phase === 'bet1' && diff === 0 && equity >= 0.68 && canRaise && rng() < 0.65) {
    const desired = Math.max(
      1,
      Math.min(maxRaiseTotal - state.currentHighBet, 3, Math.ceil(state.pot * 0.4))
    );
    placeBet(state, current.id, 'raise', state.currentHighBet + desired);
    return true;
  }

  if (toCall === 0 && canRaise) {
    const looksSafePublic = current.cards
      .filter((c) => c.public)
      .every((c) => (c.values ? c.values[0] : c.value) <= Math.ceil(limit * 0.45));
    if (state.phase === 'bet2' && opps === 1 && diff < 0 && looksSafePublic && rng() < 0.08) {
      const bump = Math.min(maxRaiseTotal - state.currentHighBet, 2);
      placeBet(state, current.id, 'raise', state.currentHighBet + bump);
      return true;
    }
    placeBet(state, current.id, 'call');
    return true;
  }

  placeBet(state, current.id, equity >= potOdds + 0.02 ? 'call' : 'fold');
  return true;
}

function cpuHitStayWeak(state, current, rng) {
  const diff = state.limitNumber - handSum(current.cards, state.limitNumber);
  const avgDraw =
    state.deck.reduce((acc, c) => acc + Math.min(...(c.values ?? [c.value])), 0) /
    Math.max(1, state.deck.length);
  const safeGap = Math.max(3, Math.ceil(avgDraw * 0.85));

  if (diff >= safeGap || (diff >= 1 && rng() < 0.45) || (diff === -1 && rng() < 0.6)) {
    hitOrStay(state, current.id, 'hit');
  } else {
    hitOrStay(state, current.id, 'stay');
  }
  return true;
}

function cpuHitStayMedium(state, current) {
  const limit = state.limitNumber;
  const sum = handSum(current.cards, limit);
  const diff = limit - sum;
  const unseen = getUnseenCardPool(state, current);

  if (unseen.total === 0 || diff === 0) {
    hitOrStay(state, current.id, 'stay');
    return true;
  }

  if (diff < 0) {
    const rescueCount = unseen.pool.filter(
      (c) => handSum([...current.cards, c], limit) <= limit
    ).length;
    hitOrStay(state, current.id, rescueCount / unseen.total >= 0.14 ? 'hit' : 'stay');
    return true;
  }

  let bustCount = 0;
  let improveCount = 0;
  for (const c of unseen.pool) {
    const nextSum = handSum([...current.cards, c], limit);
    if (nextSum > limit) bustCount++;
    else if (nextSum > sum) improveCount++;
  }
  const pBust = bustCount / unseen.total;
  const pImprove = improveCount / unseen.total;
  const maxBustRisk =
    diff >= 6 ? 0.65 : diff >= 4 ? 0.52 : diff === 3 ? 0.42 : diff === 2 ? 0.32 : 0.16;
  hitOrStay(state, current.id, pBust <= maxBustRisk && pImprove >= 0.25 ? 'hit' : 'stay');
  return true;
}

function cpuHitStayStrong(state, current, rng) {
  const limit = state.limitNumber;
  const sum = handSum(current.cards, limit);
  const diff = limit - sum;
  const unseen = getUnseenCardPool(state, current);
  if (unseen.total === 0 || diff === 0) {
    hitOrStay(state, current.id, 'stay');
    return true;
  }

  if (diff < 0) {
    const rescueCount = unseen.pool.filter(
      (c) => handSum([...current.cards, c], limit) <= limit
    ).length;
    hitOrStay(state, current.id, rescueCount / unseen.total >= 0.16 ? 'hit' : 'stay');
    return true;
  }

  let bustCount = 0;
  let improveCount = 0;
  for (const c of unseen.pool) {
    const nextSum = handSum([...current.cards, c], limit);
    if (nextSum > limit) bustCount++;
    else if (nextSum > sum) improveCount++;
  }
  const pBust = bustCount / unseen.total;
  const pImprove = improveCount / unseen.total;

  // Strictly dominant: hitting cannot bust and can improve the hand (and allows future hits).
  if (pBust === 0 && pImprove > 0) {
    hitOrStay(state, current.id, 'hit');
    return true;
  }

  const stayEquity = estimateShowdownEquity(state, current, current.cards, unseen, rng, 64);
  // Large gap with low bust risk: 1-card lookahead undervalues multi-hit potential, so take the draw.
  if (pBust <= 0.28 && pImprove >= 0.25 && stayEquity < 0.85) {
    hitOrStay(state, current.id, 'hit');
    return true;
  }

  let hitEquity = 0;
  for (const g of unseen.groups) {
    const eq = estimateShowdownEquity(state, current, [...current.cards, g.card], unseen, rng, 28);
    hitEquity += (g.count / unseen.total) * eq;
  }

  hitOrStay(state, current.id, hitEquity > stayEquity + 0.015 ? 'hit' : 'stay');
  return true;
}

export function performNextCpuStep(state, rng = Math.random) {
  if (state.phase === 'reveal') {
    const pendingCpu = state.players.find(
      (p) => p.isCpu && !p.eliminated && !p.folded && !p.cards.some((c) => c.public)
    );
    if (!pendingCpu) return false;
    revealCard(state, pendingCpu.id, pickRevealIndex(pendingCpu, state, pendingCpu.cpuLevel || 'weak', rng));
    return true;
  }

  const current = state.players[state.currentTurnIndex];
  if (!current || !current.isCpu) return false;
  const level = current.cpuLevel || 'weak';

  if (state.phase === 'bet1' || state.phase === 'bet2') {
    if (level === 'strong') return cpuBetStrong(state, current, rng);
    if (level === 'medium') return cpuBetMedium(state, current, rng);
    return cpuBetWeak(state, current, rng);
  }

  if (state.phase === 'hit_stay') {
    if (state.deck.length === 0) {
      hitOrStay(state, current.id, 'stay');
      return true;
    }
    if (level === 'strong') return cpuHitStayStrong(state, current, rng);
    if (level === 'medium') return cpuHitStayMedium(state, current);
    return cpuHitStayWeak(state, current, rng);
  }

  return false;
}
