import { sanitizeConfig } from './config.mjs';
import { handSum } from './cards.mjs';

export function createInitialState(config = {}) {
  return {
    phase: 'lobby', // lobby | reveal | bet1 | hit_stay | bet2 | showdown | game_over
    config: sanitizeConfig(config),
    players: [],
    round: 0,
    firstPlayerIndex: 0,
    currentTurnIndex: -1,
    ante: 1,
    roundCap: 0,
    pot: 0,
    currentHighBet: 0,
    limitNumber: 8,
    deck: [],
    lastRoundResult: null,
    winnerId: null,
    log: [],
  };
}

export function addPlayer(state, { id, name, isCpu = false, cpuLevel = 'weak' }) {
  if (state.phase !== 'lobby') {
    throw new Error('Cannot join after the game has started.');
  }
  const cleanName = String(name || '').trim().slice(0, 20);
  if (!cleanName) throw new Error('Name is required.');
  const existing = state.players.find((p) => p.id === id);
  if (existing) {
    existing.name = cleanName;
    existing.connected = true;
    return existing;
  }
  if (state.players.length >= 10) {
    throw new Error('Table is full (max 10 players).');
  }
  const normalizedLevel =
    cpuLevel === 'strong' || cpuLevel === 'medium' ? cpuLevel : 'weak';
  const player = {
    id,
    name: cleanName,
    seat: state.players.length,
    isCpu: Boolean(isCpu),
    cpuLevel: isCpu ? normalizedLevel : null,
    chips: state.config.startingChips,
    eliminated: false,
    connected: true,
    cards: [],
    roundBet: 0,
    folded: false,
    stayed: false,
    actedInBetRound: false,
    lastAction: null,
  };
  state.players.push(player);
  return player;
}

export function removePlayer(state, playerId) {
  if (state.phase !== 'lobby') return;
  state.players = state.players.filter((p) => p.id !== playerId);
  state.players.forEach((p, i) => {
    p.seat = i;
  });
}

export function updateConfig(state, rawConfig) {
  if (state.phase !== 'lobby') {
    throw new Error('Parameters can only be changed in the lobby.');
  }
  state.config = sanitizeConfig(rawConfig);
  for (const p of state.players) {
    p.chips = state.config.startingChips;
  }
}

export function resetToLobby(state) {
  state.phase = 'lobby';
  state.round = 0;
  state.pot = 0;
  state.currentHighBet = 0;
  state.currentTurnIndex = -1;
  state.deck = [];
  state.lastRoundResult = null;
  state.winnerId = null;
  state.log = [];
  for (const p of state.players) {
    p.chips = state.config.startingChips;
    p.eliminated = false;
    p.cards = [];
    p.roundBet = 0;
    p.folded = false;
    p.stayed = false;
    p.actedInBetRound = false;
    p.lastAction = null;
  }
  return state;
}

export function getPublicView(state, viewerPlayerId = null) {
  const currentTurnPlayerId =
    state.currentTurnIndex >= 0 ? state.players[state.currentTurnIndex]?.id ?? null : null;
  return {
    phase: state.phase,
    config: state.config,
    round: state.round,
    firstPlayerId: state.players[state.firstPlayerIndex]?.id ?? null,
    currentTurnPlayerId,
    ante: state.ante,
    roundCap: state.roundCap,
    pot: state.pot,
    currentHighBet: state.currentHighBet,
    limitNumber: state.limitNumber,
    deckRemaining: state.deck.length,
    lastRoundResult: state.lastRoundResult,
    winnerId: state.winnerId,
    log: state.log,
    players: state.players.map((p) => {
      const isSelf = viewerPlayerId && p.id === viewerPlayerId;
      const cards = p.cards.map((c) =>
        c.public || isSelf
          ? {
              id: c.id,
              label: c.label ?? String(c.value),
              value: c.value,
              values: c.values ?? [c.value],
              public: c.public,
            }
          : { id: c.id, label: null, value: null, values: null, public: false }
      );
      return {
        id: p.id,
        name: p.name,
        seat: p.seat,
        isCpu: Boolean(p.isCpu),
        cpuLevel: p.isCpu ? p.cpuLevel || 'weak' : null,
        chips: p.chips,
        eliminated: p.eliminated,
        connected: p.connected,
        roundBet: p.roundBet,
        folded: p.folded,
        stayed: p.stayed,
        lastAction: p.lastAction,
        cards,
        privateSum: isSelf ? handSum(p.cards, state.limitNumber) : null,
      };
    }),
  };
}
