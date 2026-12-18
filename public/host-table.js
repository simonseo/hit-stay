import { playShowdownAnimation } from '/showdown-anim.js';
import { NF, nf, escapeHtml, isNegativeCard } from '/ui-utils.js';
import { cpuLevelLabel } from '/host-lobby.js';

const PHASE_LABELS = {
  lobby: 'Lobby',
  reveal: 'Reveal Card',
  bet1: 'First Bets',
  hit_stay: 'Hit / Stay',
  bet2: 'Second Bets',
  showdown: 'Showdown',
  game_over: 'Game Over',
};

function renderCardTile(c) {
  if (!c.public && c.value === null) {
    return '<div class="card-tile hidden-card">?</div>';
  }
  const cls = isNegativeCard(c) ? 'negative-card' : 'public-card';
  return `<div class="card-tile ${cls}">${escapeHtml(c.label ?? c.value)}</div>`;
}

export function renderHostTable(app, state, ctx) {
  const result = state.lastRoundResult;
  const winnerPlayer = state.winnerId ? state.players.find((p) => p.id === state.winnerId) : null;

  let bannerHtml = '';
  if (state.phase === 'game_over') {
    bannerHtml = `
      <div class="banner-result gameover">
        <div>
          <h2>${nf(NF.trophy)}${winnerPlayer ? `${escapeHtml(winnerPlayer.name)} wins the game` : 'Game over'}</h2>
          <p>Final round ${state.round} complete.</p>
        </div>
        <button id="back-lobby-btn" type="button">${nf(NF.reset)}Back to Lobby</button>
      </div>`;
  } else if (state.phase === 'showdown' && result) {
    const winText = result.winners.map((w) => `${escapeHtml(w.name)} (+${w.share})`).join(', ');
    const reasonLabel =
      result.type === 'fold_win'
        ? 'All others folded'
        : result.type === 'all_bust_draw'
        ? 'All players busted — draw'
        : result.type === 'draw'
        ? 'Draw — pot split'
        : 'Showdown winner';
    bannerHtml = `
      <div class="banner-result">
        <div>
          <h2>${nf(NF.trophy)}${winText}</h2>
          <p>${reasonLabel} · Pot ${result.pot} · Limit ${state.limitNumber}</p>
        </div>
        <button id="next-round-btn" type="button">${nf(NF.next)}Next Round</button>
      </div>`;
  }

  app.innerHTML = `
    <div class="table-wrap">
      <header class="table-bar">
        <div style="display:flex; align-items:center; gap:18px; flex-wrap:wrap;">
          <div class="wordmark">HIT, STAY</div>
          <span class="pill-tag mint">Round ${state.round} · ${PHASE_LABELS[state.phase] || state.phase}</span>
        </div>

        <div class="bar-stats tabular">
          <div class="stat-block">
            <span class="stat-label">${nf(NF.limit)}Limit</span>
            <span class="stat-val">${state.limitNumber}</span>
          </div>
          <div class="stat-block">
            <span class="stat-label">${nf(NF.pot)}Pot</span>
            <span class="stat-val">${state.pot}</span>
          </div>
          <div class="stat-block">
            <span class="stat-label">${nf(NF.deck)}Deck</span>
            <span class="stat-val">${state.deckRemaining}</span>
          </div>
          <div class="stat-block">
            <span class="stat-label">${nf(NF.ante)}Min Bet</span>
            <span class="stat-val">${state.ante}</span>
          </div>
          <div class="stat-block">
            <span class="stat-label">${nf(NF.ante)}Max Bet</span>
            <span class="stat-val">${state.roundCap}</span>
          </div>
        </div>

        <button id="reset-lobby-btn" class="btn-surface" type="button">${nf(NF.reset)}End to Lobby</button>
      </header>

      <main class="table-main">
        ${ctx.errorMessage ? `<div class="error-banner" role="alert">${escapeHtml(ctx.errorMessage)}</div>` : ''}
        ${bannerHtml}
        ${
          (state.phase === 'showdown' || state.phase === 'game_over') &&
          result &&
          result.standings &&
          result.standings.length > 0
            ? `<section id="showdown-stage"></section>`
            : ''
        }

        <section class="seats-grid">
          ${state.players
            .map((p) => {
              const isTurn = state.currentTurnPlayerId === p.id;
              const isFirst = state.firstPlayerId === p.id;
              const standing = result?.standings?.find((s) => s.id === p.id);
              const isWinner = result?.winners?.some((w) => w.id === p.id);
              const classes = [
                'seat-card',
                isTurn ? 'is-turn' : '',
                p.folded ? 'is-folded' : '',
                p.eliminated ? 'is-eliminated' : '',
              ]
                .filter(Boolean)
                .join(' ');

              const tags = [];
              if (p.isCpu) tags.push(`<span class="pill-tag grey">CPU · ${cpuLevelLabel(p.cpuLevel)}</span>`);
              if (isFirst) tags.push('<span class="pill-tag">FIRST</span>');
              if (isTurn) tags.push('<span class="pill-tag orange">TURN</span>');
              if (p.eliminated) tags.push('<span class="pill-tag">OUT</span>');
              else if (p.folded) tags.push('<span class="pill-tag grey">FOLD</span>');
              else if (p.stayed && state.phase === 'hit_stay') tags.push('<span class="pill-tag">STAY</span>');
              if (!p.connected) tags.push('<span class="pill-tag grey">OFFLINE</span>');
              if (isWinner) tags.push('<span class="pill-tag mint">WIN</span>');

              return `
                <article class="${classes}">
                  <div class="seat-top">
                    <div class="seat-name">${escapeHtml(p.name)}</div>
                    <div style="display:flex; gap:4px; flex-wrap:wrap;">${tags.join('')}</div>
                  </div>
                  <div class="seat-meta tabular">
                    <span title="Chips" aria-label="Chips">${nf(NF.chips)}${p.chips}</span>
                    <span title="Current bet" aria-label="Current bet">${nf(NF.bet)}${p.roundBet}</span>
                    ${
                      standing
                        ? `<span title="Hand sum" aria-label="Hand sum">${nf(NF.sigma)}${standing.sum}</span><span title="Number of cards" aria-label="Number of cards">${nf(NF.cards)}${standing.cardCount}</span>${
                            standing.busted ? '<span class="pill-tag orange">BUST</span>' : ''
                          }`
                        : ''
                    }
                    ${p.lastAction ? `<span class="seat-action">${escapeHtml(p.lastAction)}</span>` : ''}
                  </div>
                  <div class="cards-row">
                    ${p.cards.map(renderCardTile).join('')}
                  </div>
                </article>`;
            })
            .join('')}
        </section>

        <section class="log-panel">
          <h3>Table log</h3>
          ${state.log
            .map((entry) => `<div class="log-item tabular">R${entry.round} · ${escapeHtml(entry.text)}</div>`)
            .join('')}
        </section>
      </main>
    </div>
  `;

  document.getElementById('reset-lobby-btn')?.addEventListener('click', () => ctx.send({ type: 'reset_lobby' }));
  document.getElementById('next-round-btn')?.addEventListener('click', () => ctx.send({ type: 'next_round' }));
  document.getElementById('back-lobby-btn')?.addEventListener('click', () => ctx.send({ type: 'reset_lobby' }));

  if (ctx.activeShowdownAnim) {
    ctx.activeShowdownAnim.stop();
    ctx.activeShowdownAnim = null;
  }
  const stageEl = document.getElementById('showdown-stage');
  if (stageEl && result && result.standings && result.standings.length > 0) {
    const roundKey = `${state.round}`;
    const savedTheme = ctx.showdownThemeByRound.get(roundKey) || 'random';
    const winnerIds = new Set((result.winners || []).map((w) => w.id));
    const animPlayers = result.standings.map((s) => ({
      name: s.name,
      cardCount: s.cardCount,
      sum: s.sum,
      busted: s.busted,
      isWinner: winnerIds.has(s.id),
    }));
    ctx.activeShowdownAnim = playShowdownAnimation(stageEl, {
      players: animPlayers,
      limit: state.limitNumber,
      theme: savedTheme,
    });
    ctx.showdownThemeByRound.set(roundKey, ctx.activeShowdownAnim.themeId);
  }
}
