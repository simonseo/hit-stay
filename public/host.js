import { renderHostLobby } from '/host-lobby.js';
import { renderHostTable } from '/host-table.js';

const app = document.getElementById('app');

let ws = null;
let gameState = null;

const ctx = {
  qrInfo: { joinUrl: '', qrSvg: '', presets: null },
  errorMessage: '',
  renderedPhase: null,
  paramsOpen: false,
  selectedCpuLevel: 'medium',
  activeShowdownAnim: null,
  showdownThemeByRound: new Map(),
  send(msg) {
    if (ws && ws.readyState === 1) {
      ws.send(JSON.stringify(msg));
    }
  },
};

async function loadQrInfo() {
  try {
    const res = await fetch('/api/info');
    ctx.qrInfo = await res.json();
    render();
  } catch {
    // ignore
  }
}

function connect() {
  const proto = location.protocol === 'https:' ? 'wss:' : 'ws:';
  ws = new WebSocket(`${proto}//${location.host}/ws`);

  ws.addEventListener('open', () => {
    ws.send(JSON.stringify({ type: 'join_host' }));
  });

  ws.addEventListener('message', (ev) => {
    const msg = JSON.parse(ev.data);
    if (msg.type === 'state') {
      gameState = msg.state;
      ctx.errorMessage = '';
      render();
    } else if (msg.type === 'error') {
      ctx.errorMessage = msg.message;
      render();
    }
  });

  ws.addEventListener('close', () => {
    setTimeout(connect, 1200);
  });
}

function render() {
  if (!gameState) {
    app.innerHTML = '<div style="padding:32px;">Connecting to HIT, STAY host...</div>';
    return;
  }
  if (gameState.phase === 'lobby') {
    renderHostLobby(app, gameState, ctx);
  } else {
    renderHostTable(app, gameState, ctx);
  }
  ctx.renderedPhase = gameState.phase;
}

loadQrInfo();
connect();
