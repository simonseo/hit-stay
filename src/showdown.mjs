import { handSum } from './cards.mjs';

export function pushLog(state, text) {
  state.log.unshift({ round: state.round, text });
  if (state.log.length > 40) state.log.length = 40;
}

export function activePlayers(state) {
  return state.players.filter((p) => !p.eliminated);
}

export function nonFoldedPlayers(state) {
  return state.players.filter((p) => !p.eliminated && !p.folded);
}

export function finishRoundEliminations(state) {
  for (const p of state.players) {
    if (!p.eliminated && p.chips <= 0) {
      p.chips = 0;
      p.eliminated = true;
      pushLog(state, `${p.name} ran out of chips and was eliminated.`);
    }
  }
  const alive = activePlayers(state);
  if (alive.length <= 1) {
    state.phase = 'game_over';
    state.winnerId = alive[0]?.id ?? null;
    if (alive[0]) {
      pushLog(state, `${alive[0].name} is the last player standing and wins the game!`);
    }
  } else {
    state.phase = 'showdown';
  }
  state.currentTurnIndex = -1;
}

export function resolveShowdown(state) {
  const contenders = nonFoldedPlayers(state);
  for (const p of contenders) {
    for (const c of p.cards) c.public = true;
  }

  const standings = contenders.map((p) => {
    const sum = handSum(p.cards, state.limitNumber);
    const busted = sum > state.limitNumber;
    return {
      id: p.id,
      name: p.name,
      seat: p.seat,
      sum,
      cardCount: p.cards.length,
      busted,
      cards: p.cards.map((c) => c.label ?? c.value),
    };
  });

  const nonBusted = standings.filter((s) => !s.busted);
  let winners = [];
  let type = 'win';

  if (nonBusted.length > 0) {
    const bestSum = Math.max(...nonBusted.map((s) => s.sum));
    const topSum = nonBusted.filter((s) => s.sum === bestSum);
    if (state.config.tieBreakMode === 'split') {
      winners = topSum;
    } else {
      const bestCount = Math.max(...topSum.map((s) => s.cardCount));
      winners = topSum.filter((s) => s.cardCount === bestCount);
    }
    type = winners.length > 1 ? 'draw' : 'win';
  } else {
    // Official rule: if all players bust, round is a draw among remaining contenders
    winners = standings;
    type = 'all_bust_draw';
  }

  // Sort winners clockwise from firstPlayerIndex for odd-chip distribution
  const n = state.players.length;
  winners.sort((a, b) => {
    const da = (a.seat - state.firstPlayerIndex + n) % n;
    const db = (b.seat - state.firstPlayerIndex + n) % n;
    return da - db;
  });

  const baseShare = Math.floor(state.pot / winners.length);
  const remainder = state.pot % winners.length;
  const winnerSummaries = winners.map((w, idx) => {
    const share = baseShare + (idx < remainder ? 1 : 0);
    const player = state.players.find((p) => p.id === w.id);
    player.chips += share;
    return { id: w.id, name: w.name, share, sum: w.sum, cardCount: w.cardCount };
  });

  state.lastRoundResult = {
    type,
    pot: state.pot,
    limitNumber: state.limitNumber,
    winners: winnerSummaries,
    standings,
  };

  const names = winnerSummaries.map((w) => `${w.name} (+${w.share})`).join(', ');
  pushLog(state, `Showdown (${type.replace(/_/g, ' ')}): ${names}`);

  finishRoundEliminations(state);
  return state;
}
