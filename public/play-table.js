import { NF, nf, escapeHtml, isNegativeCard } from '/ui-utils.js';
import { isFirstHuman, renderRulesDialogHtml, bindRulesDialog } from '/play-lobby.js';

function renderStageStrip(phase) {
  const stages = [
    { id: 'reveal', label: 'Reveal card' },
    { id: 'bet1', label: 'First bets' },
    { id: 'hit_stay', label: 'Hit / Stay' },
    { id: 'bet2', label: 'Second bets' },
    { id: 'showdown', label: 'Showdown' },
  ];
  const order = ['reveal', 'bet1', 'hit_stay', 'bet2', 'showdown', 'game_over'];
  const currentIdx = order.indexOf(phase);
  return `
    <div class="stage-strip" aria-label="Round stages">
      ${stages
        .map((st, idx) => {
          const cls = idx === currentIdx ? 'active' : idx < currentIdx ? 'done' : '';
          return `<div class="stage-step ${cls}">${st.label}</div>`;
        })
        .join('')}
    </div>
  `;
}

function describeWaiting(state, turnPlayer) {
  if (state.phase === 'reveal') {
    const pending = state.players
      .filter((p) => !p.eliminated && !p.folded && !p.cards.some((c) => c.public))
      .map((p) => p.name);
    if (pending.length > 0) {
      return `Waiting on ${escapeHtml(pending.join(', '))} to reveal a card.`;
    }
    return 'Waiting for reveal stage to finish...';
  }
  const name = turnPlayer ? escapeHtml(turnPlayer.name) : 'next player';
  if (state.phase === 'bet1') return `Waiting on ${name} to place first bet.`;
  if (state.phase === 'hit_stay') return `Waiting on ${name} to choose HIT or STAY.`;
  if (state.phase === 'bet2') return `Waiting on ${name} to place second bet.`;
  return `Waiting on ${name}...`;
}

export function renderPlayTable(app, state, me, ctx) {
  const isMyTurn = state.currentTurnPlayerId === me.id;
  const turnPlayer = state.players.find((p) => p.id === state.currentTurnPlayerId);
  const needsReveal =
    state.phase === 'reveal' && !me.eliminated && !me.folded && !me.cards.some((c) => c.public);
  const busted = me.privateSum !== null && me.privateSum > state.limitNumber;

  const actionableNow =
    !me.eliminated &&
    !me.folded &&
    (needsReveal ||
      ((state.phase === 'bet1' || state.phase === 'bet2' || state.phase === 'hit_stay') && isMyTurn));

  if (actionableNow && !ctx.wasMyTurn) {
    ctx.notifyMyTurn();
  }
  ctx.wasMyTurn = actionableNow;
  document.title = actionableNow ? 'YOUR TURN — HIT, STAY' : `R${state.round} — HIT, STAY`;

  let turnBannerHtml = '';
  if (actionableNow) {
    const ctaText = needsReveal
      ? 'YOUR TURN — Tap 1 card to reveal'
      : state.phase === 'bet1'
      ? 'YOUR TURN — Place first bet'
      : state.phase === 'bet2'
      ? 'YOUR TURN — Place second bet'
      : 'YOUR TURN — Choose HIT or STAY';
    turnBannerHtml = `
      <div class="turn-alert" role="status" aria-live="polite">
        <span>${nf(NF.bell)}${ctaText}</span>
      </div>`;
  }

  const isLeader = isFirstHuman(state, me);
  const showResult = state.phase === 'showdown' || state.phase === 'game_over';
  const winById = new Map(
    showResult ? (state.lastRoundResult?.winners || []).map((w) => [w.id, w.share]) : []
  );
  const winBadge = (id) =>
    winById.has(id)
      ? `<span class="pill-tag mint tabular" style="padding:2px 6px; font-size:0.68rem;">${nf(NF.trophy)}+${winById.get(id)}</span>`
      : '';

  let actionHtml = '';
  if (state.phase === 'game_over') {
    const winner = state.players.find((p) => p.id === state.winnerId);
    actionHtml = `
      <div style="display:grid; gap:8px;">
        <p style="font-weight:600;">${nf(NF.trophy)}Game over — ${winner ? escapeHtml(winner.name) : 'Winner'} takes it!</p>
        ${
          isLeader
            ? `<button id="reset-lobby-btn" class="btn-accent" type="button">${nf(NF.reset)}End to Lobby</button>`
            : ''
        }
      </div>`;
  } else if (state.phase === 'showdown') {
    const winners = state.lastRoundResult?.winners || [];
    const winText = winners.map((w) => `${escapeHtml(w.name)} +${w.share}`).join(', ');
    actionHtml = `
      <div style="display:grid; gap:8px;">
        <p style="font-weight:600;" class="tabular">
          ${winText ? `${nf(NF.trophy)}${winText}` : 'Showdown complete.'}${
            me.eliminated ? ' · You are out (0 chips).' : ''
          }
        </p>
        ${
          isLeader
            ? `<button id="next-round-btn" class="btn-accent" type="button">${nf(NF.next)}Next Round</button>`
            : ''
        }
      </div>`;
  } else if (me.eliminated) {
    actionHtml = `<p style="font-weight:600;">You are eliminated (0 chips).</p>`;
  } else if (me.folded) {
    actionHtml = `<p style="font-weight:600; color:var(--muted);">You folded this round. ${describeWaiting(state, turnPlayer)}</p>`;
  } else if (needsReveal) {
    actionHtml = `<p style="font-weight:600;">${nf(NF.eye)}Tap one of your cards above to reveal it to the table.</p>`;
  } else if ((state.phase === 'bet1' || state.phase === 'bet2') && isMyTurn) {
    const toCall = Math.max(
      0,
      Math.min(state.currentHighBet - me.roundBet, me.chips, state.roundCap - me.roundBet)
    );
    const maxRaiseTotal = Math.min(state.roundCap, me.roundBet + me.chips);
    const maxRaiseDelta = Math.max(0, maxRaiseTotal - state.currentHighBet);
    const canRaise = state.currentHighBet < state.roundCap && maxRaiseDelta > 0;
    if (ctx.raiseDelta > maxRaiseDelta) ctx.raiseDelta = maxRaiseDelta;
    if (ctx.raiseDelta < 0) ctx.raiseDelta = 0;

    actionHtml = `
      <div class="bet-row-1 tabular">
        <button id="r-minus5" class="btn-surface" type="button" ${!canRaise || ctx.raiseDelta === 0 ? 'disabled' : ''}>-5</button>
        <button id="r-minus1" class="btn-surface" type="button" ${!canRaise || ctx.raiseDelta === 0 ? 'disabled' : ''}>-1</button>
        <div class="raise-display" aria-label="Selected raise amount">
          <small>Raise</small>
          <span>+${ctx.raiseDelta}</span>
        </div>
        <button id="r-plus1" class="btn-surface" type="button" ${!canRaise || ctx.raiseDelta >= maxRaiseDelta ? 'disabled' : ''}>+1</button>
        <button id="r-plus5" class="btn-surface" type="button" ${!canRaise || ctx.raiseDelta >= maxRaiseDelta ? 'disabled' : ''}>+5</button>
      </div>
      <div class="bet-row-2 tabular">
        <button id="fold-btn" class="btn-orange" type="button">${nf(NF.fold)}Fold</button>
        <button id="call-btn" type="button">${nf(NF.check)}${toCall === 0 ? 'Check' : `Call ${state.currentHighBet}`}</button>
        <button id="r-reset" class="btn-surface" type="button" ${ctx.raiseDelta === 0 ? 'disabled' : ''}>${nf(NF.reset)}0</button>
        <button id="raise-btn" class="btn-accent" type="button" ${!canRaise || ctx.raiseDelta <= 0 ? 'disabled' : ''}>${nf(NF.raise)}Raise</button>
      </div>
    `;
  } else if (state.phase === 'hit_stay' && isMyTurn) {
    actionHtml = `
      <div class="btn-row">
        <button id="hit-btn" class="btn-accent" type="button" ${state.deckRemaining === 0 ? 'disabled' : ''}>${nf(NF.plus)}HIT (+1 card)</button>
        <button id="stay-btn" type="button">${nf(NF.pause)}STAY</button>
      </div>
    `;
  } else {
    actionHtml = `<p style="font-weight:600;">${describeWaiting(state, turnPlayer)}</p>`;
  }

  app.innerHTML = `
    <div class="phone-wrap">
      <header class="phone-top">
        <div class="top-left-group">
          <strong>${nf(NF.user)}${escapeHtml(me.name)}</strong>
          <button id="open-play-rules-btn" class="btn-rules-mini" type="button">${nf(NF.info)}How to Play</button>
        </div>
        <span class="pill-tag mint tabular">Round ${state.round}</span>
      </header>
      ${renderRulesDialogHtml()}
      ${renderStageStrip(state.phase)}
      ${turnBannerHtml}

      <div class="phone-stats tabular">
        <div class="p-stat dark">
          <span>${nf(NF.limit)}Limit</span>
          <span>${state.limitNumber}</span>
        </div>
        <div class="p-stat dark">
          <span>${nf(NF.pot)}Pot</span>
          <span>${state.pot}</span>
        </div>
        <div class="p-stat">
          <span>${nf(NF.chips)}My Chips</span>
          <span>${me.chips}</span>
        </div>
        <div class="p-stat">
          <span>${nf(NF.bet)}My Bet</span>
          <span>${me.roundBet}</span>
        </div>
      </div>

      <main class="phone-body">
        ${ctx.errorMessage ? `<div class="error-banner">${escapeHtml(ctx.errorMessage)}</div>` : ''}

        <section class="hand-panel">
          <div style="display:flex; justify-content:space-between; align-items:center; gap:8px;">
            <span style="display:inline-flex; align-items:center; gap:8px;">
              <h3>Your hand</h3>
              ${state.firstPlayerId === me.id ? '<span class="pill-tag" style="padding:2px 6px; font-size:0.68rem;">FIRST</span>' : ''}
              ${winBadge(me.id)}
            </span>
            <span class="pill-tag ${busted ? 'orange' : 'mint'} tabular">
              Sum ${me.privateSum ?? 0} / ${state.limitNumber} ${busted ? 'BUST' : ''}
            </span>
          </div>

          <div class="hand-cards">
            ${me.cards
              .map((c, idx) => {
                const cls = isNegativeCard(c) ? 'negative-card' : c.public ? 'public-card' : 'hidden-card';
                const sel = needsReveal ? 'selectable' : '';
                return `
                  <div class="hand-card-wrap">
                    <div class="card-tile ${cls} ${sel}" data-reveal="${idx}">${escapeHtml(c.label ?? c.value)}</div>
                    <span class="card-badge">${c.public ? `${nf(NF.eye)}OPEN` : 'HIDDEN'}</span>
                  </div>`;
              })
              .join('')}
          </div>
        </section>

        <section class="mini-table">
          ${state.players
            .filter((p) => p.id !== me.id)
            .map((p) => {
              const turn = state.currentTurnPlayerId === p.id;
              const isFirst = state.firstPlayerId === p.id;
              const cardsHtml = p.cards
                .map((c) => {
                  if (!c.public && c.value === null) {
                    return '<span class="mini-card">?</span>';
                  }
                  const cls = isNegativeCard(c) ? 'neg' : 'open';
                  return `<span class="mini-card ${cls}">${escapeHtml(c.label ?? c.value)}</span>`;
                })
                .join('');
              return `
                <div class="mini-row ${turn ? 'is-turn' : ''} tabular">
                  <span style="display:inline-flex; align-items:center; gap:6px; flex-wrap:wrap;">
                    <strong>${escapeHtml(p.name)}</strong>${isFirst ? '<span class="pill-tag" style="padding:2px 6px; font-size:0.65rem;">FIRST</span>' : ''}${winBadge(p.id)}${p.folded ? ' (Fold)' : p.eliminated ? ' (Out)' : ''}
                    <span class="mini-cards-inline">${cardsHtml}</span>
                  </span>
                  <span class="mini-stats">
                    <span title="Chips" aria-label="Chips">${nf(NF.chips)}${p.chips}</span>
                    <span title="Bet" aria-label="Bet">${nf(NF.bet)}${p.roundBet}</span>
                  </span>
                </div>`;
            })
            .join('')}
        </section>
      </main>

      <footer class="action-dock">
        ${actionHtml}
      </footer>
    </div>
  `;

  if (needsReveal) {
    app.querySelectorAll('[data-reveal]').forEach((el) => {
      el.addEventListener('click', () => {
        ctx.send({ type: 'reveal_card', cardIndex: Number(el.getAttribute('data-reveal')) });
      });
    });
  }

  const maxRaiseDelta = Math.max(0, Math.min(state.roundCap, me.roundBet + me.chips) - state.currentHighBet);
  const bumpRaise = (delta) => {
    ctx.raiseDelta = Math.max(0, Math.min(maxRaiseDelta, ctx.raiseDelta + delta));
    ctx.render();
  };

  document.getElementById('r-minus5')?.addEventListener('click', () => bumpRaise(-5));
  document.getElementById('r-minus1')?.addEventListener('click', () => bumpRaise(-1));
  document.getElementById('r-plus1')?.addEventListener('click', () => bumpRaise(1));
  document.getElementById('r-plus5')?.addEventListener('click', () => bumpRaise(5));
  document.getElementById('r-reset')?.addEventListener('click', () => {
    ctx.raiseDelta = 0;
    ctx.render();
  });

  document.getElementById('fold-btn')?.addEventListener('click', () => ctx.send({ type: 'bet', action: 'fold' }));
  document.getElementById('call-btn')?.addEventListener('click', () => ctx.send({ type: 'bet', action: 'call' }));
  document.getElementById('raise-btn')?.addEventListener('click', () =>
    ctx.send({ type: 'bet', action: 'raise', raiseToTotal: state.currentHighBet + ctx.raiseDelta })
  );
  document.getElementById('hit-btn')?.addEventListener('click', () => ctx.send({ type: 'hit_stay', action: 'hit' }));
  document.getElementById('stay-btn')?.addEventListener('click', () => ctx.send({ type: 'hit_stay', action: 'stay' }));
  document.getElementById('next-round-btn')?.addEventListener('click', () => ctx.send({ type: 'next_round' }));
  document.getElementById('reset-lobby-btn')?.addEventListener('click', () => ctx.send({ type: 'reset_lobby' }));
  bindRulesDialog();
}
