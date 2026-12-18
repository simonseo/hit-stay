import test from 'node:test';
import assert from 'node:assert/strict';
import {
  createInitialState,
  addPlayer,
  startGame,
  startRound,
  revealCard,
  placeBet,
  hitOrStay,
  buildDeck,
  DEFAULT_CONFIG,
  PRESET_CONFIGS,
  handSum,
  getPublicView,
  performNextCpuStep,
} from './engine.mjs';

test('standard deck has 35 cards with exact official counts', () => {
  const deck = buildDeck(DEFAULT_CONFIG.deckCounts);
  assert.equal(deck.length, 35);
  const counts = {};
  for (const c of deck) counts[c.value] = (counts[c.value] || 0) + 1;
  assert.deepEqual(counts, { 7: 1, 6: 2, 5: 3, 4: 4, 3: 5, 2: 6, 1: 7, '-1': 7 });
});

test('full round flow: reveal -> bet1 -> hit_stay -> bet2 -> showdown', () => {
  const state = createInitialState({ firstPlayerMode: 'seat', startingChips: 30, startingAnte: 1 });
  addPlayer(state, { id: 'p1', name: 'Alice' });
  addPlayer(state, { id: 'p2', name: 'Bob' });
  addPlayer(state, { id: 'p3', name: 'Carol' });

  startGame(state, () => 0.5); // limitMin=5, max=12 => 5 + floor(0.5*8) = 9
  assert.equal(state.phase, 'reveal');
  assert.equal(state.round, 1);
  assert.equal(state.limitNumber, 9);
  assert.equal(state.pot, 3);
  assert.equal(state.roundCap, 30);

  // Host view hides private cards
  const hostView = getPublicView(state, null);
  assert.equal(hostView.players[0].cards.every((c) => c.value === null), true);
  // Player view shows own cards
  const p1View = getPublicView(state, 'p1');
  assert.equal(p1View.players[0].cards.every((c) => typeof c.value === 'number'), true);

  // All 3 players reveal 1 card
  revealCard(state, 'p1', 0);
  revealCard(state, 'p2', 1);
  assert.equal(state.phase, 'reveal');
  revealCard(state, 'p3', 2);
  assert.equal(state.phase, 'bet1');
  assert.equal(state.players[state.currentTurnIndex].id, 'p1');

  // 1st betting: p1 raises to 5, p2 folds, p3 calls 5
  placeBet(state, 'p1', 'raise', 5);
  assert.equal(state.currentHighBet, 5);
  placeBet(state, 'p2', 'fold');
  assert.equal(state.players[1].folded, true);
  placeBet(state, 'p3', 'call');
  assert.equal(state.phase, 'hit_stay');
  assert.equal(state.pot, 11); // 3 antes + 4 from p1 + 4 from p3

  // HIT/STAY: p1 hits once then stays, p3 stays
  assert.equal(state.players[state.currentTurnIndex].id, 'p1');
  hitOrStay(state, 'p1', 'hit');
  assert.equal(state.players[0].cards.length, 4);
  assert.equal(state.players[0].cards[3].public, true);
  assert.equal(state.players[state.currentTurnIndex].id, 'p3');
  hitOrStay(state, 'p3', 'stay');
  assert.equal(state.players[state.currentTurnIndex].id, 'p1');
  hitOrStay(state, 'p1', 'stay');

  // Moves to bet2
  assert.equal(state.phase, 'bet2');
  placeBet(state, 'p1', 'call'); // check
  placeBet(state, 'p3', 'call'); // check

  assert.equal(state.phase, 'showdown');
  assert.ok(state.lastRoundResult);
  assert.equal(state.players.reduce((s, p) => s + p.chips, 0), 90);
});

test('fold win ends round immediately without revealing hidden cards', () => {
  const state = createInitialState({ firstPlayerMode: 'seat', startingChips: 20 });
  addPlayer(state, { id: 'p1', name: 'A' });
  addPlayer(state, { id: 'p2', name: 'B' });
  startGame(state, () => 0);
  revealCard(state, 'p1', 0);
  revealCard(state, 'p2', 0);

  placeBet(state, 'p1', 'raise', 4);
  placeBet(state, 'p2', 'fold');

  assert.equal(state.phase, 'showdown');
  assert.equal(state.lastRoundResult.type, 'fold_win');
  assert.equal(state.players[0].chips, 21);
  assert.equal(state.players[1].chips, 19);
  // Private cards of winner were not forced public
  assert.equal(state.players[0].cards.filter((c) => !c.public).length, 2);
});

test('showdown tiebreak: more cards wins, and equal sum+count splits pot with odd chip to first player', () => {
  const state = createInitialState({ firstPlayerMode: 'seat', startingChips: 30 });
  addPlayer(state, { id: 'p1', name: 'A' });
  addPlayer(state, { id: 'p2', name: 'B' });
  startGame(state, () => 0.5); // limit = 9
  // Force deterministic hands
  state.phase = 'bet2';
  state.pot = 11;
  state.players[0].chips = 25;
  state.players[1].chips = 24;
  state.players[0].roundBet = 5;
  state.players[1].roundBet = 6;
  state.currentHighBet = 6;
  state.currentTurnIndex = 0;

  // Same sum (9), p2 has 4 cards vs p1's 3 cards -> p2 wins
  state.players[0].cards = [
    { id: '1', value: 4, public: true },
    { id: '2', value: 3, public: false },
    { id: '3', value: 2, public: false },
  ];
  state.players[1].cards = [
    { id: '4', value: 3, public: true },
    { id: '5', value: 3, public: false },
    { id: '6', value: 2, public: false },
    { id: '7', value: 1, public: false },
  ];
  placeBet(state, 'p1', 'call');
  placeBet(state, 'p2', 'call');
  assert.equal(state.lastRoundResult.winners.length, 1);
  assert.equal(state.lastRoundResult.winners[0].id, 'p2');

  // Now test exact tie (same sum & same card count) -> split 11 as 6 to firstPlayer (p2 in round 2) and 5 to p1
  startRound(state, () => 0.5);
  assert.equal(state.firstPlayerIndex, 1); // p2 is now first player
  state.phase = 'bet2';
  state.pot = 11;
  state.players[0].roundBet = 1;
  state.players[1].roundBet = 1;
  state.currentHighBet = 1;
  state.currentTurnIndex = 1;
  state.players[0].cards = [
    { id: 'a', value: 3, public: true },
    { id: 'b', value: 3, public: false },
    { id: 'c', value: 2, public: false },
  ];
  state.players[1].cards = [
    { id: 'd', value: 4, public: true },
    { id: 'e', value: 2, public: false },
    { id: 'f', value: 2, public: false },
  ];
  placeBet(state, 'p2', 'call');
  placeBet(state, 'p1', 'call');
  assert.equal(state.lastRoundResult.type, 'draw');
  const wP2 = state.lastRoundResult.winners.find((w) => w.id === 'p2');
  const wP1 = state.lastRoundResult.winners.find((w) => w.id === 'p1');
  assert.equal(wP2.share, 6); // odd chip goes to p2 (first player)
  assert.equal(wP1.share, 5);
});

test('all players busting results in draw, and roundCap enforces lowest stack', () => {
  const state = createInitialState({ firstPlayerMode: 'seat', startingChips: 30 });
  addPlayer(state, { id: 'p1', name: 'A' });
  addPlayer(state, { id: 'p2', name: 'B' });
  startGame(state, () => 0); // limit = 5
  state.players[0].chips = 4;
  state.players[1].chips = 30;
  startRound(state, () => 0);
  assert.equal(state.roundCap, 4);

  revealCard(state, 'p1', 0);
  revealCard(state, 'p2', 0);
  assert.throws(() => placeBet(state, 'p2', 'raise', 5), /exceed round cap/);

  // Force all-bust showdown
  state.phase = 'bet2';
  state.currentTurnIndex = 1;
  state.players[0].cards = [
    { id: '1', value: 5, public: true },
    { id: '2', value: 5, public: false },
    { id: '3', value: 1, public: false },
  ];
  state.players[1].cards = [
    { id: '4', value: 4, public: true },
    { id: '5', value: 4, public: false },
    { id: '6', value: 1, public: false },
  ];
  placeBet(state, 'p2', 'call');
  placeBet(state, 'p1', 'call');
  assert.equal(state.lastRoundResult.type, 'all_bust_draw');
  assert.equal(state.lastRoundResult.winners.length, 2);
});

test('sole remaining non-stayed player can HIT multiple times before choosing STAY', () => {
  const state = createInitialState({ firstPlayerMode: 'seat', startingChips: 30 });
  addPlayer(state, { id: 'p1', name: 'A' });
  addPlayer(state, { id: 'p2', name: 'B' });
  startGame(state, () => 0.5);
  revealCard(state, 'p1', 0);
  revealCard(state, 'p2', 0);
  placeBet(state, 'p1', 'call');
  placeBet(state, 'p2', 'call');

  assert.equal(state.phase, 'hit_stay');
  hitOrStay(state, 'p1', 'hit'); // p1 -> 4 cards
  hitOrStay(state, 'p2', 'stay'); // p2 stays
  // Turn must return to p1, who can keep hitting
  assert.equal(state.phase, 'hit_stay');
  assert.equal(state.players[state.currentTurnIndex].id, 'p1');
  hitOrStay(state, 'p1', 'hit'); // p1 -> 5 cards
  assert.equal(state.phase, 'hit_stay');
  assert.equal(state.players[state.currentTurnIndex].id, 'p1');
  hitOrStay(state, 'p1', 'hit'); // p1 -> 6 cards
  assert.equal(state.players[0].cards.length, 6);
  hitOrStay(state, 'p1', 'stay');
  assert.equal(state.phase, 'bet2');
});

test('CPU players can complete a full round via performNextCpuStep', () => {
  const state = createInitialState({ firstPlayerMode: 'seat', startingChips: 30 });
  addPlayer(state, { id: 'cpu1', name: 'CPU 1', isCpu: true });
  addPlayer(state, { id: 'cpu2', name: 'CPU 2', isCpu: true });
  startGame(state, () => 0.5);

  let steps = 0;
  while (state.phase !== 'showdown' && state.phase !== 'game_over' && steps < 50) {
    assert.equal(performNextCpuStep(state, () => 0.5), true);
    steps++;
  }
  assert.ok(state.phase === 'showdown' || state.phase === 'game_over');
  assert.equal(state.players.reduce((s, p) => s + p.chips, 0), 60);
});

test('handSum evaluates multi-value Ace cards (1 or 11) optimally against limit', () => {
  const ace = { label: 'A', value: 1, values: [1, 11] };
  const king = { label: 'K', value: 10, values: [10] };
  const queen = { label: 'Q', value: 10, values: [10] };
  const nine = { label: '9', value: 9, values: [9] };
  const five = { label: '5', value: 5, values: [5] };

  assert.equal(handSum([ace, king], 21), 21);
  assert.equal(handSum([ace, ace, nine], 21), 21);
  assert.equal(handSum([ace, king, five], 21), 16);
  assert.equal(handSum([king, queen, five], 21), 25);
});

test('Blackjack preset: 52-card deck with J/Q/K/A, limit 21, 2 initial cards, random reveal, split ties', () => {
  const deck = buildDeck(PRESET_CONFIGS.blackjack.deckSpec);
  assert.equal(deck.length, 52);
  assert.equal(deck.filter((c) => c.label === 'J' && c.value === 10).length, 4);
  assert.equal(deck.filter((c) => c.label === 'Q' && c.value === 10).length, 4);
  assert.equal(deck.filter((c) => c.label === 'K' && c.value === 10).length, 4);
  assert.equal(deck.filter((c) => c.label === 'A' && c.values[0] === 1 && c.values[1] === 11).length, 4);

  const state = createInitialState(PRESET_CONFIGS.blackjack);
  addPlayer(state, { id: 'p1', name: 'Alice' });
  addPlayer(state, { id: 'p2', name: 'Bob' });
  startGame(state, () => 0.4);

  assert.equal(state.limitNumber, 21);
  // revealMode: 'random' skips reveal phase directly to bet1 with 1 public card each
  assert.equal(state.phase, 'bet1');
  assert.equal(state.players[0].cards.length, 2);
  assert.equal(state.players[1].cards.length, 2);
  assert.equal(state.players[0].cards.filter((c) => c.public).length, 1);
  assert.equal(state.players[1].cards.filter((c) => c.public).length, 1);

  // Force a 21 tie with different card counts (2 cards vs 3 cards) — tieBreakMode: 'split' splits pot
  placeBet(state, 'p1', 'call');
  placeBet(state, 'p2', 'call');
  hitOrStay(state, 'p1', 'stay');
  hitOrStay(state, 'p2', 'stay');
  state.players[0].cards = [
    { id: '1', label: 'A', value: 1, values: [1, 11], public: true },
    { id: '2', label: 'K', value: 10, values: [10], public: false },
  ];
  state.players[1].cards = [
    { id: '3', label: '7', value: 7, values: [7], public: true },
    { id: '4', label: '7', value: 7, values: [7], public: false },
    { id: '5', label: '7', value: 7, values: [7], public: false },
  ];
  placeBet(state, 'p1', 'call');
  placeBet(state, 'p2', 'call');
  assert.equal(state.phase, 'showdown');
  assert.equal(state.lastRoundResult.type, 'draw');
  assert.equal(state.lastRoundResult.winners.length, 2);
});

test('Weak, Medium, and Strong CPUs complete rounds in Classic and Blackjack presets', () => {
  for (const preset of [PRESET_CONFIGS.classic, PRESET_CONFIGS.blackjack]) {
    const state = createInitialState(preset);
    addPlayer(state, { id: 'c1', name: 'CPU 1', isCpu: true, cpuLevel: 'weak' });
    addPlayer(state, { id: 'c2', name: 'CPU 2', isCpu: true, cpuLevel: 'medium' });
    addPlayer(state, { id: 'c3', name: 'CPU 3', isCpu: true, cpuLevel: 'strong' });
    startGame(state, () => 0.42);

    let steps = 0;
    while (state.phase !== 'showdown' && state.phase !== 'game_over' && steps < 80) {
      assert.equal(performNextCpuStep(state, () => 0.42), true);
      steps++;
    }
    assert.ok(state.phase === 'showdown' || state.phase === 'game_over');
    assert.equal(
      state.players.reduce((s, p) => s + p.chips, 0),
      preset.startingChips * 3
    );
  }
});

test('Medium and Strong CPUs stay instead of hitting when busted in Blackjack (no negative cards)', () => {
  for (const cpuLevel of ['medium', 'strong']) {
    const state = createInitialState(PRESET_CONFIGS.blackjack);
    addPlayer(state, { id: 'c1', name: 'CPU 1', isCpu: true, cpuLevel });
    addPlayer(state, { id: 'p2', name: 'Human' });
    startGame(state, () => 0.5);
    placeBet(state, 'c1', 'call');
    placeBet(state, 'p2', 'call');
    assert.equal(state.phase, 'hit_stay');

    // Give CPU a busted 22 in Blackjack (no negative cards in deck)
    state.players[0].cards = [
      { id: 'x1', label: 'K', value: 10, values: [10], public: true },
      { id: 'x2', label: 'Q', value: 10, values: [10], public: false },
      { id: 'x3', label: '2', value: 2, values: [2], public: true },
    ];
    state.currentTurnIndex = 0;
    performNextCpuStep(state, () => 0.5);
    assert.equal(state.players[0].stayed, true);
    assert.equal(state.players[0].cards.length, 3);
  }
});

test('Strong CPU hits when there is a large gap between current sum and limit', () => {
  // Classic: sum 4 vs limit 12 (max card is 7 -> 0% bust risk)
  const classic = createInitialState({ ...PRESET_CONFIGS.classic, revealMode: 'none' });
  addPlayer(classic, { id: 'c1', name: 'CPU Strong', isCpu: true, cpuLevel: 'strong' });
  addPlayer(classic, { id: 'p2', name: 'Human' });
  startGame(classic, () => 0.99);
  classic.limitNumber = 12;
  placeBet(classic, classic.players[classic.currentTurnIndex].id, 'call');
  placeBet(classic, classic.players[classic.currentTurnIndex].id, 'call');
  classic.players[0].cards = [
    { id: 'a', label: '2', value: 2, values: [2], public: true },
    { id: 'b', label: '1', value: 1, values: [1], public: false },
    { id: 'c', label: '1', value: 1, values: [1], public: false },
  ];
  classic.currentTurnIndex = 0;
  performNextCpuStep(classic, () => 0.5);
  assert.equal(classic.players[0].cards.length, 4);

  // Blackjack: sum 6 vs limit 21 (gap 15 -> 0% bust risk; 1-card lookahead previously stayed)
  const bj = createInitialState(PRESET_CONFIGS.blackjack);
  addPlayer(bj, { id: 'c1', name: 'CPU Strong', isCpu: true, cpuLevel: 'strong' });
  addPlayer(bj, { id: 'p2', name: 'Human' });
  startGame(bj, () => 0.5);
  placeBet(bj, 'c1', 'call');
  placeBet(bj, 'p2', 'call');
  bj.players[0].cards = [
    { id: 'x1', label: '4', value: 4, values: [4], public: true },
    { id: 'x2', label: '2', value: 2, values: [2], public: false },
  ];
  bj.currentTurnIndex = 0;
  performNextCpuStep(bj, () => 0.5);
  assert.equal(bj.players[0].cards.length, 3);
});
