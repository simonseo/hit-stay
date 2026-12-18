import { NF, nf, escapeHtml } from '/ui-utils.js';

export function isFirstHuman(state, me) {
  const first = state.players.find((p) => !p.isCpu);
  return Boolean(first && first.id === me.id);
}

export function renderRulesDialogHtml() {
  return `
    <dialog id="play-rules-dialog" class="rules-dialog">
      <div style="display:flex; justify-content:space-between; align-items:center; gap:10px;">
        <h3 style="font-size:1.15rem;">How to play HIT, STAY</h3>
        <button id="close-play-rules-btn" class="btn-surface" type="button" style="padding:6px 12px; font-size:0.82rem;">Close</button>
      </div>
      <ol class="rules-list-mobile">
        <li><strong>Min Bet &amp; Limit:</strong> Pay the min bet. The limit die (default 5–12) sets the ceiling for the round.</li>
        <li><strong>Reveal:</strong> Get 3 face-down cards (7×1, 6×2, 5×3, 4×4, 3×5, 2×6, 1×7, -1×7) and tap 1 to reveal.</li>
        <li><strong>First Bets:</strong> Fold, Check/Call, or Raise up to the max bet (set to the fewest chips any player starts the round with).</li>
        <li>
          <strong>HIT or STAY:</strong> Take turns drawing 1 open card (HIT) or stopping (STAY). Non-stayed players keep going around until everyone chooses to STAY or the deck empties.
          <div class="mini-sample-box tabular">
            <div class="mini-sample-line">
              <span class="pill-tag mint">Alice HIT</span>
              <span>A <span class="mini-card open">3</span><span class="mini-card">?</span><span class="mini-card">?</span><span class="mini-card open is-new">3</span> · B <span class="mini-card open">2</span><span class="mini-card">?</span><span class="mini-card">?</span></span>
            </div>
            <div class="mini-sample-line">
              <span class="pill-tag">Bob HIT</span>
              <span>A <span class="mini-card open">3</span><span class="mini-card">?</span><span class="mini-card">?</span><span class="mini-card open">3</span> · B <span class="mini-card open">2</span><span class="mini-card">?</span><span class="mini-card">?</span><span class="mini-card open is-new">1</span></span>
            </div>
            <div class="mini-sample-line">
              <span class="pill-tag mint">Alice HIT</span>
              <span>A <span class="mini-card open">3</span><span class="mini-card">?</span><span class="mini-card">?</span><span class="mini-card open">3</span><span class="mini-card open is-new">2</span> · B <span class="mini-card open">2</span><span class="mini-card">?</span><span class="mini-card">?</span><span class="mini-card open">1</span></span>
            </div>
            <div class="mini-sample-line">
              <span class="pill-tag">Bob STAY</span>
              <span>Bob locks in (4 cards)</span>
            </div>
            <div class="mini-sample-line">
              <span class="pill-tag mint">Alice HIT</span>
              <span>A <span class="mini-card open">3</span><span class="mini-card">?</span><span class="mini-card">?</span><span class="mini-card open">3</span><span class="mini-card open">2</span><span class="mini-card open is-new">1</span></span>
            </div>
            <div class="mini-sample-line">
              <span class="pill-tag">Alice STAY</span>
              <span>Everyone chose STAY → Second Bets</span>
            </div>
          </div>
        </li>
        <li><strong>Second Bets:</strong> One more betting round before cards are flipped (same max bet as round start).</li>
        <li>
          <strong>Showdown:</strong> Reveal all cards. Closest sum ≤ limit wins; ties go to more cards, then split. If everyone goes over the limit, the pot is split evenly.
          <div class="mini-sample-box tabular">
            <div class="mini-sample-line">
              <span>Alice <span class="mini-card open">3</span><span class="mini-card open">1</span><span class="mini-card neg">-1</span><span class="mini-card open">3</span><span class="mini-card open">2</span><span class="mini-card open">1</span> = <strong>9</strong></span>
              <span class="pill-tag mint">${nf(NF.trophy)}Alice (6 cards)</span>
            </div>
            <div class="mini-sample-line">
              <span>Bob <span class="mini-card open">2</span><span class="mini-card open">4</span><span class="mini-card open">2</span><span class="mini-card open">1</span> = <strong>9</strong></span>
              <span>4 cards (loses tie)</span>
            </div>
          </div>
        </li>
        <li><strong>Elimination:</strong> 0 chips = out. Last player standing wins.</li>
      </ol>
    </dialog>
  `;
}

export function bindRulesDialog() {
  const dlg = document.getElementById('play-rules-dialog');
  document.getElementById('open-play-rules-btn')?.addEventListener('click', () => dlg?.showModal());
  document.getElementById('close-play-rules-btn')?.addEventListener('click', () => dlg?.close());
  dlg?.addEventListener('click', (e) => {
    if (e.target === dlg) dlg.close();
  });
}

export function renderJoin(app, ctx) {
  document.title = 'HIT, STAY — Join';
  app.innerHTML = `
    <main class="join-screen">
      <h1 style="font-size: 14vw; line-height: 0.85;">
        <span class="mask-line"><span>HIT,</span></span>
        <span class="mask-line delay-1"><span>STAY</span></span>
      </h1>
      ${ctx.errorMessage ? `<div class="error-banner">${escapeHtml(ctx.errorMessage)}</div>` : ''}
      <form id="join-form" style="display:flex; flex-direction:column; gap:14px;">
        <label for="name-input" style="font-weight:600;">${nf(NF.user)}Your name</label>
        <input id="name-input" type="text" maxlength="20" placeholder="Enter your name" value="${escapeHtml(ctx.savedName)}" required />
        <button class="btn-accent" type="submit">Join Table</button>
      </form>
    </main>
  `;

  document.getElementById('join-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const name = document.getElementById('name-input').value.trim();
    if (!name) return;
    ctx.savedName = name;
    localStorage.setItem('hitstay_player_name', name);
    if (!ctx.selfId) {
      ctx.selfId = crypto.randomUUID
        ? crypto.randomUUID()
        : `p_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
      localStorage.setItem('hitstay_player_id', ctx.selfId);
    }
    ctx.joined = true;
    ctx.send({ type: 'join_player', playerId: ctx.selfId, name: ctx.savedName });
  });
}

export function renderPlayLobby(app, state, me, ctx) {
  document.title = 'HIT, STAY — Lobby';
  const cfg = state.config;
  const isLeader = isFirstHuman(state, me);
  app.innerHTML = `
    <div class="phone-wrap">
      <header class="phone-top">
        <div class="top-left-group">
          <strong>${nf(NF.user)}${escapeHtml(me.name)}</strong>
          <button id="open-play-rules-btn" class="btn-rules-mini" type="button">${nf(NF.info)}How to Play</button>
        </div>
        <span class="pill-tag mint">Lobby</span>
      </header>
      ${renderRulesDialogHtml()}
      <main class="phone-body">
        ${ctx.errorMessage ? `<div class="error-banner">${escapeHtml(ctx.errorMessage)}</div>` : ''}
        <div class="hand-panel">
          <h2>${isLeader ? 'Ready to start' : 'Waiting for host'}</h2>
          <p style="color: var(--muted);">
            Seated #${me.seat + 1} with ${cfg.startingChips} chips.
          </p>
          <p class="tabular" style="font-size: var(--step-small);">
            ${nf(NF.ante)}Min Bet ${cfg.startingAnte} · ${nf(NF.limit)}Limit ${cfg.limitMin === cfg.limitMax ? cfg.limitMin : `${cfg.limitMin}–${cfg.limitMax}`} · ${cfg.initialCards} cards
          </p>
        </div>

        <div class="mini-table">
          ${state.players
            .map(
              (p, i) => `
            <div class="mini-row">
              <strong>${i + 1}. ${escapeHtml(p.name)}</strong>
              <span>${p.id === me.id ? 'You' : p.connected ? 'Ready' : 'Offline'}</span>
            </div>`
            )
            .join('')}
        </div>

        <div style="margin-top:auto; display:grid; gap:8px;">
          ${
            isLeader
              ? `<button id="start-game-btn" class="btn-accent" type="button" ${
                  state.players.length < 2 ? 'disabled' : ''
                }>${nf(NF.play)}Start Game (${state.players.length})</button>`
              : ''
          }
          <button id="leave-btn" class="btn-surface" type="button">Change Name</button>
        </div>
      </main>
    </div>
  `;

  document.getElementById('start-game-btn')?.addEventListener('click', () => ctx.send({ type: 'start_game' }));
  document.getElementById('leave-btn').addEventListener('click', () => {
    ctx.joined = false;
    ctx.render();
  });
  bindRulesDialog();
}
