import { renderJoin, renderPlayLobby } from '/play-lobby.js';
import { renderPlayTable } from '/play-table.js';

const app = document.getElementById('app');

let ws = null;
let gameState = null;
let lastTurnKey = '';

function notifyMyTurn() {
  try {
    if (navigator.vibrate) navigator.vibrate([90, 45, 90]);
  } catch {
    // ignore
  }
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const now = ctx.currentTime;
    [587.33, 880].forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + idx * 0.09);
      gain.gain.setValueAtTime(0.08, now + idx * 0.09);
      gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.09 + 0.18);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + idx * 0.09);
      osc.stop(now + idx * 0.09 + 0.19);
    });
  } catch {
    // ignore if audio blocked before gesture
  }
}

const ctx = {
  selfId: localStorage.getItem('hitstay_player_id') || '',
  savedName: localStorage.getItem('hitstay_player_name') || '',
  joined: false,
  errorMessage: '',
  raiseDelta: 0,
  wasMyTurn: false,
  notifyMyTurn,
  render,
  send(msg) {
    if (ws && ws.readyState === 1) {
      ws.send(JSON.stringify(msg));
    }
  },
};

function connect() {
  const proto = location.protocol === 'https:' ? 'wss:' : 'ws:';
  ws = new WebSocket(`${proto}//${location.host}/ws`);

  ws.addEventListener('open', () => {
    if (ctx.selfId && ctx.savedName) {
      ws.send(JSON.stringify({ type: 'join_player', playerId: ctx.selfId, name: ctx.savedName }));
      ctx.joined = true;
    } else {
      render();
    }
  });

  ws.addEventListener('message', (ev) => {
    const msg = JSON.parse(ev.data);
    if (msg.type === 'state') {
      gameState = msg.state;
      if (msg.selfId) {
        ctx.selfId = msg.selfId;
        localStorage.setItem('hitstay_player_id', ctx.selfId);
      }
      ctx.errorMessage = '';
      const turnKey = `${gameState.round}:${gameState.phase}:${gameState.currentTurnPlayerId}`;
      if (turnKey !== lastTurnKey) {
        ctx.raiseDelta = 0;
        lastTurnKey = turnKey;
      }
      render();
    } else if (msg.type === 'error') {
      ctx.errorMessage = msg.message;
      if (ctx.errorMessage.includes('Cannot join after')) {
        ctx.joined = false;
      }
      render();
    }
  });

  ws.addEventListener('close', () => {
    setTimeout(connect, 1200);
  });
}

function render() {
  if (!ctx.joined || !gameState) {
    renderJoin(app, ctx);
    return;
  }
  const me = gameState.players.find((p) => p.id === ctx.selfId);
  if (!me) {
    renderJoin(app, ctx);
    return;
  }
  if (gameState.phase === 'lobby') {
    renderPlayLobby(app, gameState, me, ctx);
  } else {
    renderPlayTable(app, gameState, me, ctx);
  }
}

connect();
