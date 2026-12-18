import { NF, nf, escapeHtml } from '/ui-utils.js';
import { renderHostRulesDialog } from '/host-rules.js';

function tip(text) {
  return `<span class="tip-badge" tabindex="0" data-tip="${escapeHtml(text)}" title="${escapeHtml(text)}" aria-label="${escapeHtml(text)}"><span class="nf" aria-hidden="true">${NF.help}</span></span>`;
}

export function cpuLevelLabel(level) {
  if (level === 'strong') return 'Strong';
  if (level === 'medium') return 'Med';
  return 'Weak';
}

function readConfigFromForm() {
  const form = document.getElementById('params-form');
  if (!form) return null;
  const deckSpec = [...form.querySelectorAll('.deck-spec-row')]
    .map((row) => {
      const label = row.querySelector('[data-field="label"]').value.trim();
      const rawVals = row.querySelector('[data-field="values"]').value;
      const values = rawVals
        .split(/[,/\s]+/)
        .map((s) => Number(s.trim()))
        .filter((n) => Number.isFinite(n));
      const count = Number(row.querySelector('[data-field="count"]').value);
      return { label: label || String(values[0] ?? '0'), values, count };
    })
    .filter((entry) => entry.values.length > 0);

  return {
    startingChips: Number(form.querySelector('[name="startingChips"]').value),
    startingAnte: Number(form.querySelector('[name="startingAnte"]').value),
    anteIncreaseEvery: Number(form.querySelector('[name="anteIncreaseEvery"]').value),
    anteIncrement: Number(form.querySelector('[name="anteIncrement"]').value),
    limitMin: Number(form.querySelector('[name="limitMin"]').value),
    limitMax: Number(form.querySelector('[name="limitMax"]').value),
    initialCards: Number(form.querySelector('[name="initialCards"]').value),
    revealMode: form.querySelector('[name="revealMode"]').value,
    tieBreakMode: form.querySelector('[name="tieBreakMode"]').value,
    firstPlayerMode: form.querySelector('[name="firstPlayerMode"]').value,
    deckSpec,
  };
}

function renderPlayersList(players) {
  if (players.length === 0) {
    return '<p class="lobby-empty-hint">Scan the QR code on a phone to join.</p>';
  }
  return players
    .map(
      (p, idx) => `
      <div class="player-row">
        <span>${idx + 1}. ${escapeHtml(p.name)} ${
        p.isCpu ? `<span class="pill-tag mint">CPU · ${cpuLevelLabel(p.cpuLevel)}</span>` : ''
      } ${p.connected ? '' : '<span class="pill-tag grey">Offline</span>'}</span>
        <button class="btn-ghost" data-kick="${escapeHtml(p.id)}" type="button">Remove</button>
      </div>`
    )
    .join('');
}

export function renderHostLobby(app, state, ctx) {
  const activeElement = document.activeElement;
  const editingParams =
    ctx.renderedPhase === 'lobby' &&
    activeElement &&
    activeElement.matches('input, select') &&
    activeElement.closest('#params-form');

  if (editingParams) {
    const listEl = document.getElementById('players-container');
    const startBtn = document.getElementById('start-btn');
    if (listEl) listEl.innerHTML = renderPlayersList(state.players);
    if (startBtn) {
      startBtn.disabled = state.players.length < 2;
      startBtn.textContent = `Start Game (${state.players.length} players)`;
    }
    return;
  }

  const cfg = state.config;
  const deckSpec = Array.isArray(cfg.deckSpec) && cfg.deckSpec.length > 0 ? cfg.deckSpec : [];
  const totalDeck = deckSpec.reduce((s, entry) => s + (entry.count || 0), 0);

  app.innerHTML = `
    <div id="lobby-viewport" class="lobby-viewport ${ctx.paramsOpen ? 'params-open' : ''}">
      <div class="lobby-track">
        <aside id="params-drawer" class="params-drawer" aria-label="Game parameters" ${ctx.paramsOpen ? '' : 'inert aria-hidden="true"'}>
          <form id="params-form" class="params-panel">
            <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px;">
              <h2>Game parameters</h2>
              <div style="display:flex; gap:8px; align-items:center;">
                <button id="reset-defaults-btn" class="btn-surface btn-compact" type="button">${nf(NF.reset)}Reset</button>
                <button id="close-params-btn" class="btn-surface btn-compact" type="button">Close</button>
              </div>
            </div>

            <div class="preset-bar" aria-label="Rule presets">
              <button id="preset-classic-btn" class="btn-surface btn-compact" type="button">Preset: HIT, STAY</button>
              <button id="preset-blackjack-btn" class="btn-surface btn-compact" type="button">Preset: Blackjack (21)</button>
              <button id="preset-party-btn" class="btn-surface btn-compact" type="button">Preset: Party</button>
            </div>

            <div class="params-grid">
              <div class="field-group">
                <label for="startingChips">Starting chips ${tip('Number of chips each player begins the game with.')}</label>
                <input id="startingChips" name="startingChips" type="number" min="5" max="500" value="${cfg.startingChips}" />
              </div>
              <div class="field-group">
                <label for="startingAnte">Starting min bet ${tip('Mandatory base bet every active player pays at the start of Round 1.')}</label>
                <input id="startingAnte" name="startingAnte" type="number" min="1" max="50" value="${cfg.startingAnte}" />
              </div>
              <div class="field-group">
                <label for="anteIncreaseEvery">Min bet +every N rounds ${tip('How many rounds pass before the min bet increases. Set to 0 to keep it fixed.')}</label>
                <input id="anteIncreaseEvery" name="anteIncreaseEvery" type="number" min="0" max="50" value="${cfg.anteIncreaseEvery}" />
              </div>
              <div class="field-group">
                <label for="anteIncrement">Min bet increment ${tip('Chips added to the min bet each time the round interval triggers.')}</label>
                <input id="anteIncrement" name="anteIncrement" type="number" min="0" max="20" value="${cfg.anteIncrement}" />
              </div>
              <div class="field-group">
                <label for="limitMin">Limit die min ${tip('Lowest target number rolled on the limit die. Set equal to max (e.g. 21) for a fixed target.')}</label>
                <input id="limitMin" name="limitMin" type="number" min="1" max="99" value="${cfg.limitMin}" />
              </div>
              <div class="field-group">
                <label for="limitMax">Limit die max ${tip('Highest target number rolled on the limit die (set min = max = 21 for Blackjack).')}</label>
                <input id="limitMax" name="limitMax" type="number" min="1" max="99" value="${cfg.limitMax}" />
              </div>
              <div class="field-group">
                <label for="initialCards">Initial cards dealt ${tip('Cards dealt to each player at round start (e.g. 3 for HIT, STAY; 2 for Blackjack).')}</label>
                <input id="initialCards" name="initialCards" type="number" min="1" max="7" value="${cfg.initialCards}" />
              </div>
              <div class="field-group">
                <label for="revealMode">Card revealed ${tip('Players choose 1 card to reveal, auto-reveal 1 random card, or keep all initial cards hidden.')}</label>
                <select id="revealMode" name="revealMode">
                  <option value="choose" ${cfg.revealMode === 'choose' ? 'selected' : ''}>Player chooses 1</option>
                  <option value="random" ${cfg.revealMode === 'random' ? 'selected' : ''}>Random 1</option>
                  <option value="none" ${cfg.revealMode === 'none' ? 'selected' : ''}>None</option>
                </select>
              </div>
              <div class="field-group">
                <label for="tieBreakMode">Tie breaker ${tip('When players tie on the best sum: More cards wins (HIT, STAY) or Split pot evenly (Blackjack).')}</label>
                <select id="tieBreakMode" name="tieBreakMode">
                  <option value="more_cards" ${cfg.tieBreakMode === 'more_cards' ? 'selected' : ''}>More cards wins</option>
                  <option value="split" ${cfg.tieBreakMode === 'split' ? 'selected' : ''}>Split pot</option>
                </select>
              </div>
              <div class="field-group">
                <label for="firstPlayerMode">First player ${tip('Random draw picks a random seat for Round 1; Seat order starts with Player 1. Rotates clockwise each round.')}</label>
                <select id="firstPlayerMode" name="firstPlayerMode">
                  <option value="random" ${cfg.firstPlayerMode === 'random' ? 'selected' : ''}>Random draw</option>
                  <option value="seat" ${cfg.firstPlayerMode === 'seat' ? 'selected' : ''}>Seat order</option>
                </select>
              </div>
            </div>

            <div>
              <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; margin-bottom: 10px;">
                <h3 style="display:flex; align-items:center; gap:6px;">
                  Deck composition (${totalDeck} cards)
                  ${tip('Each row defines a card label (e.g. A, K, Q, J, -1), its value or comma-separated flexible values (e.g. 1, 11), and how many copies go into the deck.')}
                </h3>
                <button id="add-card-type-btn" class="btn-surface btn-compact" type="button">+ Add card</button>
              </div>
              <div class="deck-spec-head">
                <span>Label</span>
                <span>Value(s)</span>
                <span>Count</span>
                <span></span>
              </div>
              <div class="deck-spec-list">
                ${deckSpec
                  .map(
                    (entry, idx) => `
                  <div class="deck-spec-row" data-card-row="${idx}">
                    <input type="text" maxlength="6" data-field="label" aria-label="Card label" value="${escapeHtml(entry.label)}" />
                    <input type="text" data-field="values" aria-label="Card values" placeholder="e.g. 1, 11" value="${escapeHtml((entry.values || []).join(', '))}" />
                    <input type="number" min="0" max="52" data-field="count" aria-label="Card count" value="${entry.count ?? 0}" />
                    <button class="btn-surface btn-remove-card" type="button" data-remove-card="${idx}" aria-label="Remove card ${escapeHtml(entry.label)}" ${deckSpec.length <= 1 ? 'disabled' : ''}>×</button>
                  </div>`
                  )
                  .join('')}
              </div>
            </div>
          </form>
        </aside>

        <div class="lobby-wrap">
      <main class="lobby-right">
        ${ctx.errorMessage ? `<div class="error-banner" role="alert">${escapeHtml(ctx.errorMessage)}</div>` : ''}
        <div class="lobby-hero">
          <h1 class="hero-title">
            <span class="mask-line"><span>HIT,</span></span>
            <span class="mask-line delay-1"><span>STAY</span></span>
          </h1>

          <div class="lobby-actions">
            <button id="open-rules-btn" class="btn-surface" type="button">${nf(NF.info)}How to Play</button>
            <button id="toggle-params-btn" class="btn-surface" type="button" aria-controls="params-drawer" aria-expanded="${ctx.paramsOpen ? 'true' : 'false'}">${nf(NF.tune)}Game parameters</button>
          </div>
        </div>

        <div class="qr-panel">
          <div class="qr-box" role="img" aria-label="${escapeHtml(ctx.qrInfo.joinUrl ? `QR code to join at ${ctx.qrInfo.joinUrl}` : 'QR code to join HIT, STAY')}">${ctx.qrInfo.qrSvg || ''}</div>
          <div class="qr-meta">
            <div class="join-url tabular">${escapeHtml(ctx.qrInfo.joinUrl || 'Loading local Wi-Fi URL...')}</div>
            <p style="font-size: var(--step-small); color: var(--muted); max-width: 28ch; line-height: 1.45;">
              Connect phones to the same Wi-Fi network and scan to join.
            </p>
          </div>
        </div>

        ${renderHostRulesDialog()}
      </main>

      <aside class="lobby-left" aria-label="Players">
        <div class="lobby-players-group">
          <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom: 14px; gap:8px; flex-wrap:wrap;">
            <h2 class="rail-heading">${nf(NF.user)}Players</h2>
            <div class="cpu-add-group">
              <select id="cpu-level-select" aria-label="CPU difficulty">
                <option value="weak" ${ctx.selectedCpuLevel === 'weak' ? 'selected' : ''}>Weak</option>
                <option value="medium" ${ctx.selectedCpuLevel === 'medium' ? 'selected' : ''}>Medium</option>
                <option value="strong" ${ctx.selectedCpuLevel === 'strong' ? 'selected' : ''}>Strong</option>
              </select>
              <button id="add-cpu-btn" class="btn-surface btn-compact" type="button">+ Add CPU</button>
            </div>
          </div>
          <div id="players-container" class="player-list" aria-live="polite">
            ${renderPlayersList(state.players)}
          </div>
        </div>

        <button id="start-btn" class="btn-accent" type="button" style="margin-top: auto; width: 100%;" ${
          state.players.length < 2 ? 'disabled' : ''
        }>
          ${nf(NF.play)}Start Game (${state.players.length} players)
        </button>
      </aside>
    </div>
      </div>
    </div>
  `;

  const lobbyViewport = document.getElementById('lobby-viewport');
  const paramsDrawer = document.getElementById('params-drawer');
  const toggleParamsBtn = document.getElementById('toggle-params-btn');
  const closeParamsBtn = document.getElementById('close-params-btn');
  const setParamsOpen = (next, { restoreFocus = false } = {}) => {
    ctx.paramsOpen = next;
    lobbyViewport?.classList.toggle('params-open', ctx.paramsOpen);
    toggleParamsBtn?.setAttribute('aria-expanded', ctx.paramsOpen ? 'true' : 'false');
    if (paramsDrawer) {
      paramsDrawer.inert = !ctx.paramsOpen;
      if (ctx.paramsOpen) {
        paramsDrawer.removeAttribute('aria-hidden');
        closeParamsBtn?.focus();
      } else {
        paramsDrawer.setAttribute('aria-hidden', 'true');
        if (restoreFocus) toggleParamsBtn?.focus();
      }
    }
  };
  toggleParamsBtn?.addEventListener('click', () => setParamsOpen(!ctx.paramsOpen, { restoreFocus: true }));
  closeParamsBtn?.addEventListener('click', () => setParamsOpen(false, { restoreFocus: true }));
  paramsDrawer?.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && ctx.paramsOpen) {
      e.preventDefault();
      setParamsOpen(false, { restoreFocus: true });
    }
  });

  document.getElementById('start-btn').addEventListener('click', () => ctx.send({ type: 'start_game' }));
  document.getElementById('cpu-level-select')?.addEventListener('change', (e) => {
    ctx.selectedCpuLevel = e.target.value;
  });
  document.getElementById('add-cpu-btn')?.addEventListener('click', () => {
    ctx.send({ type: 'add_cpu', cpuLevel: ctx.selectedCpuLevel });
  });

  const rulesDialog = document.getElementById('rules-dialog');
  document.getElementById('open-rules-btn')?.addEventListener('click', () => rulesDialog?.showModal());
  document.getElementById('close-rules-btn')?.addEventListener('click', () => rulesDialog?.close());
  rulesDialog?.addEventListener('click', (e) => {
    if (e.target === rulesDialog) rulesDialog.close();
  });

  const applyPreset = (key) => {
    const preset = ctx.qrInfo.presets?.[key];
    if (preset) ctx.send({ type: 'update_config', config: structuredClone(preset) });
  };
  document.getElementById('reset-defaults-btn').addEventListener('click', () => applyPreset('classic'));
  document.getElementById('preset-classic-btn')?.addEventListener('click', () => applyPreset('classic'));
  document.getElementById('preset-blackjack-btn')?.addEventListener('click', () => applyPreset('blackjack'));
  document.getElementById('preset-party-btn')?.addEventListener('click', () => applyPreset('party'));

  document.getElementById('add-card-type-btn')?.addEventListener('click', () => {
    const config = readConfigFromForm();
    if (!config) return;
    config.deckSpec.push({ label: '10', values: [10], count: 4 });
    ctx.send({ type: 'update_config', config });
  });

  app.querySelectorAll('[data-remove-card]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const idx = Number(btn.getAttribute('data-remove-card'));
      const config = readConfigFromForm();
      if (!config || config.deckSpec.length <= 1) return;
      config.deckSpec.splice(idx, 1);
      ctx.send({ type: 'update_config', config });
    });
  });

  document.getElementById('params-form').addEventListener('change', () => {
    const config = readConfigFromForm();
    if (config) ctx.send({ type: 'update_config', config });
  });

  app.querySelectorAll('[data-kick]').forEach((btn) => {
    btn.addEventListener('click', () => {
      ctx.send({ type: 'kick_player', playerId: btn.getAttribute('data-kick') });
    });
  });
}
