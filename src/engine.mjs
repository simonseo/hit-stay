import { buildDeck } from './cards.mjs';
import {
  activePlayers,
  nonFoldedPlayers,
  pushLog,
  finishRoundEliminations,
  resolveShowdown,
} from './showdown.mjs';

export {
  DEFAULT_DECK_SPEC,
  BLACKJACK_DECK_SPEC,
  PRESET_CONFIGS,
  DEFAULT_CONFIG,
  sanitizeConfig,
} from './config.mjs';
export { buildDeck, handSum } from './cards.mjs';
export {
  createInitialState,
  addPlayer,
  removePlayer,
  updateConfig,
  resetToLobby,
  getPublicView,
} from './lobby.mjs';
export { resolveShowdown } from './showdown.mjs';
export { performNextCpuStep } from './cpu.mjs';

function nextIndexWhere(state, fromIndex, predicate, includeFrom = false) {
  const n = state.players.length;
  if (n === 0) return -1;
  const start = includeFrom ? 0 : 1;
  const end = includeFrom ? n - 1 : n;
  for (let offset = start; offset <= end; offset++) {
    const idx = (fromIndex + offset) % n;
    if (predicate(state.players[idx], idx)) return idx;
  }
  return -1;
}

export function startGame(state, rng = Math.random) {
  if (state.players.length < 2) {
    throw new Error('Need at least 2 players to start.');
  }
  for (const p of state.players) {
    p.chips = state.config.startingChips;
    p.eliminated = false;
  }
  state.round = 0;
  state.winnerId = null;
  state.log = [];
  state.lastRoundResult = null;
  state.firstPlayerIndex =
    state.config.firstPlayerMode === 'random'
      ? Math.floor(rng() * state.players.length)
      : 0;
  return startRound(state, rng);
}

export function startRound(state, rng = Math.random) {
  const alive = activePlayers(state);
  if (alive.length <= 1) {
    state.phase = 'game_over';
    state.winnerId = alive[0]?.id ?? null;
    return state;
  }

  state.round += 1;
  if (state.round > 1) {
    state.firstPlayerIndex = nextIndexWhere(
      state,
      state.firstPlayerIndex,
      (p) => !p.eliminated,
      false
    );
  } else if (state.players[state.firstPlayerIndex]?.eliminated) {
    state.firstPlayerIndex = nextIndexWhere(
      state,
      state.firstPlayerIndex,
      (p) => !p.eliminated,
      true
    );
  }

  const { startingAnte, anteIncreaseEvery, anteIncrement, limitMin, limitMax, initialCards } =
    state.config;
  state.ante =
    startingAnte +
    (anteIncreaseEvery > 0
      ? Math.floor((state.round - 1) / anteIncreaseEvery) * anteIncrement
      : 0);

  state.roundCap = Math.min(...alive.map((p) => p.chips));
  state.pot = 0;
  state.limitNumber = limitMin + Math.floor(rng() * (limitMax - limitMin + 1));
  state.deck = buildDeck(state.config.deckSpec, rng);
  state.lastRoundResult = null;

  if (state.deck.length < alive.length * initialCards) {
    throw new Error('Deck does not have enough cards for all players.');
  }

  for (const p of state.players) {
    p.cards = [];
    p.roundBet = 0;
    p.folded = p.eliminated;
    p.stayed = p.eliminated;
    p.actedInBetRound = false;
    p.lastAction = null;
    if (!p.eliminated) {
      const paid = Math.min(state.ante, state.roundCap, p.chips);
      p.chips -= paid;
      p.roundBet = paid;
      state.pot += paid;
      p.lastAction = `ANTE ${paid}`;
    }
  }

  state.currentHighBet = Math.max(...alive.map((p) => p.roundBet));

  // Deal initial cards clockwise from firstPlayerIndex
  for (let c = 0; c < initialCards; c++) {
    for (let offset = 0; offset < state.players.length; offset++) {
      const idx = (state.firstPlayerIndex + offset) % state.players.length;
      const p = state.players[idx];
      if (!p.eliminated) {
        p.cards.push(state.deck.pop());
      }
    }
  }

  pushLog(
    state,
    `Round ${state.round} started — Limit ${state.limitNumber}, Ante ${state.ante}, Cap ${state.roundCap}, First: ${state.players[state.firstPlayerIndex].name}`
  );

  if (state.config.revealMode === 'random') {
    for (const p of alive) {
      if (p.cards.length > 0) {
        const idx = Math.floor(rng() * p.cards.length);
        p.cards[idx].public = true;
        p.lastAction = `OPEN ${p.cards[idx].label ?? p.cards[idx].value}`;
      }
    }
    beginBettingRound(state, 'bet1');
  } else if (state.config.revealMode === 'none') {
    beginBettingRound(state, 'bet1');
  } else {
    state.phase = 'reveal';
    state.currentTurnIndex = -1;
  }
  return state;
}

export function revealCard(state, playerId, cardIndex) {
  if (state.phase !== 'reveal') {
    throw new Error('Not in card reveal phase.');
  }
  const p = state.players.find((pl) => pl.id === playerId);
  if (!p || p.eliminated || p.folded) {
    throw new Error('Player is not active in this round.');
  }
  if (p.cards.some((c) => c.public)) {
    throw new Error('You already revealed a card.');
  }
  if (cardIndex < 0 || cardIndex >= p.cards.length) {
    throw new Error('Invalid card index.');
  }
  p.cards[cardIndex].public = true;
  p.lastAction = `OPEN ${p.cards[cardIndex].label ?? p.cards[cardIndex].value}`;

  const allRevealed = nonFoldedPlayers(state).every((pl) => pl.cards.some((c) => c.public));
  if (allRevealed) {
    beginBettingRound(state, 'bet1');
  }
  return state;
}

function beginBettingRound(state, betPhase) {
  for (const p of nonFoldedPlayers(state)) {
    p.actedInBetRound = false;
  }
  // If everyone is already at roundCap (e.g. ante == roundCap), skip betting
  const canAnyoneAct = nonFoldedPlayers(state).some((p) => p.roundBet < state.roundCap);
  if (!canAnyoneAct) {
    pushLog(state, `${betPhase === 'bet1' ? '1st' : '2nd'} betting skipped (max bet cap ${state.roundCap} reached)`);
    if (betPhase === 'bet1') {
      beginHitStay(state);
    } else {
      resolveShowdown(state);
    }
    return;
  }
  state.phase = betPhase;
  state.currentTurnIndex = nextIndexWhere(
    state,
    state.firstPlayerIndex,
    (p) => !p.eliminated && !p.folded && p.roundBet < state.roundCap,
    true
  );
}

function beginHitStay(state) {
  if (state.deck.length === 0) {
    beginBettingRound(state, 'bet2');
    return;
  }
  for (const p of nonFoldedPlayers(state)) {
    p.stayed = false;
  }
  state.phase = 'hit_stay';
  state.currentTurnIndex = nextIndexWhere(
    state,
    state.firstPlayerIndex,
    (p) => !p.eliminated && !p.folded && !p.stayed,
    true
  );
}

export function placeBet(state, playerId, action, raiseToTotal = 0) {
  if (state.phase !== 'bet1' && state.phase !== 'bet2') {
    throw new Error('Not in a betting phase.');
  }
  const current = state.players[state.currentTurnIndex];
  if (!current || current.id !== playerId) {
    throw new Error('Not your turn.');
  }

  if (action === 'fold') {
    current.folded = true;
    current.actedInBetRound = true;
    current.lastAction = 'FOLD';
    pushLog(state, `${current.name} folded.`);

    const remaining = nonFoldedPlayers(state);
    if (remaining.length === 1) {
      const winner = remaining[0];
      winner.chips += state.pot;
      const wonPot = state.pot;
      state.lastRoundResult = {
        type: 'fold_win',
        winners: [{ id: winner.id, name: winner.name, share: wonPot }],
        pot: wonPot,
        standings: [],
      };
      pushLog(state, `${winner.name} won ${wonPot} chips (all others folded).`);
      finishRoundEliminations(state);
      return state;
    }
  } else if (action === 'call') {
    const toPay = Math.max(
      0,
      Math.min(state.currentHighBet - current.roundBet, current.chips, state.roundCap - current.roundBet)
    );
    current.chips -= toPay;
    current.roundBet += toPay;
    state.pot += toPay;
    current.actedInBetRound = true;
    current.lastAction = toPay === 0 ? 'CHECK' : `CALL ${current.roundBet}`;
    pushLog(state, `${current.name} ${toPay === 0 ? 'checked' : `called to ${current.roundBet}`}.`);
  } else if (action === 'raise') {
    const target = Math.floor(Number(raiseToTotal));
    if (!Number.isFinite(target) || target <= state.currentHighBet) {
      throw new Error(`Raise must be greater than ${state.currentHighBet}.`);
    }
    if (target > state.roundCap) {
      throw new Error(`Raise cannot exceed round cap (${state.roundCap}).`);
    }
    const toPay = target - current.roundBet;
    if (toPay > current.chips) {
      throw new Error('Not enough chips.');
    }
    current.chips -= toPay;
    current.roundBet += toPay;
    state.pot += toPay;
    state.currentHighBet = current.roundBet;
    current.actedInBetRound = true;
    current.lastAction =
      current.chips === 0 ? `ALL-IN ${current.roundBet}` : `RAISE ${current.roundBet}`;
    pushLog(state, `${current.name} raised to ${current.roundBet}.`);
  } else {
    throw new Error('Invalid bet action.');
  }

  // Find next player who needs to act in this betting round
  const nextIdx = nextIndexWhere(
    state,
    state.currentTurnIndex,
    (p) =>
      !p.eliminated &&
      !p.folded &&
      p.roundBet < state.roundCap &&
      (!p.actedInBetRound || p.roundBet < state.currentHighBet),
    false
  );

  if (nextIdx !== -1) {
    state.currentTurnIndex = nextIdx;
  } else if (state.phase === 'bet1') {
    beginHitStay(state);
  } else {
    resolveShowdown(state);
  }
  return state;
}

export function hitOrStay(state, playerId, action) {
  if (state.phase !== 'hit_stay') {
    throw new Error('Not in HIT / STAY phase.');
  }
  const current = state.players[state.currentTurnIndex];
  if (!current || current.id !== playerId) {
    throw new Error('Not your turn.');
  }

  if (action === 'stay') {
    current.stayed = true;
    current.lastAction = 'STAY';
    pushLog(state, `${current.name} stayed.`);
  } else if (action === 'hit') {
    if (state.deck.length === 0) {
      throw new Error('Deck is empty.');
    }
    const card = state.deck.pop();
    card.public = true;
    current.cards.push(card);
    const cardLabel = card.label ?? String(card.value);
    const isNumericPositive = /^-?\d+$/.test(cardLabel) && Number(cardLabel) > 0;
    current.lastAction = `HIT ${isNumericPositive ? '+' + cardLabel : cardLabel}`;
    pushLog(state, `${current.name} hit and drew ${cardLabel}.`);
  } else {
    throw new Error('Invalid action.');
  }

  const nextIdx = nextIndexWhere(
    state,
    state.currentTurnIndex,
    (p) => !p.eliminated && !p.folded && !p.stayed,
    false
  );

  if (state.deck.length === 0 || nextIdx === -1) {
    if (state.deck.length === 0) {
      pushLog(state, 'Deck exhausted — moving to 2nd betting.');
    }
    beginBettingRound(state, 'bet2');
  } else {
    state.currentTurnIndex = nextIdx;
  }
  return state;
}
