import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import crypto from 'node:crypto';
import express from 'express';
import { WebSocketServer } from 'ws';
import QRCode from 'qrcode';
import {
  createInitialState,
  addPlayer,
  removePlayer,
  updateConfig,
  startGame,
  startRound,
  revealCard,
  placeBet,
  hitOrStay,
  resetToLobby,
  getPublicView,
  performNextCpuStep,
  PRESET_CONFIGS,
} from './engine.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PUBLIC_DIR = path.resolve(__dirname, '../public');
const PORT = Number(process.env.PORT) || 3000;

function getLocalWifiIP() {
  const nets = os.networkInterfaces();
  const candidates = [];
  for (const [name, addrs] of Object.entries(nets)) {
    for (const addr of addrs || []) {
      if (addr.family === 'IPv4' && !addr.internal) {
        let score = 0;
        if (addr.address.startsWith('192.168.')) score += 30;
        else if (addr.address.startsWith('172.')) score += 20;
        else if (addr.address.startsWith('10.')) score += 10;
        if (name === 'en0' || name.startsWith('wlan') || name.startsWith('wl')) score += 15;
        candidates.push({ address: addr.address, score });
      }
    }
  }
  candidates.sort((a, b) => b.score - a.score);
  return candidates[0]?.address || 'localhost';
}

const app = express();
app.use(express.static(PUBLIC_DIR));

app.get('/', (_req, res) => {
  res.sendFile(path.join(PUBLIC_DIR, 'host.html'));
});

app.get('/play', (_req, res) => {
  res.sendFile(path.join(PUBLIC_DIR, 'play.html'));
});

app.get('/api/info', async (req, res) => {
  const ip = getLocalWifiIP();
  const hostHeader = req.headers.host;
  const portPart = hostHeader && hostHeader.includes(':') ? hostHeader.split(':')[1] : String(PORT);
  const joinUrl = `http://${ip}:${portPart}/play`;
  const qrSvg = await QRCode.toString(joinUrl, {
    type: 'svg',
    margin: 1,
    color: { dark: '#000000', light: '#ffffff' },
  });
  res.json({ joinUrl, qrSvg, presets: PRESET_CONFIGS });
});

const server = http.createServer(app);
const wss = new WebSocketServer({ server, path: '/ws' });

const state = createInitialState();
let cpuTimer = null;

function clearCpuTimer() {
  if (cpuTimer) {
    clearTimeout(cpuTimer);
    cpuTimer = null;
  }
}

function hasPendingCpuStep() {
  if (state.phase === 'reveal') {
    return state.players.some(
      (p) => p.isCpu && !p.eliminated && !p.folded && !p.cards.some((c) => c.public)
    );
  }
  if (state.phase === 'bet1' || state.phase === 'bet2' || state.phase === 'hit_stay') {
    const cur = state.players[state.currentTurnIndex];
    return Boolean(cur && cur.isCpu);
  }
  return false;
}

function scheduleCpuIfNeeded() {
  clearCpuTimer();
  if (!hasPendingCpuStep()) return;
  cpuTimer = setTimeout(() => {
    cpuTimer = null;
    try {
      const acted = performNextCpuStep(state);
      if (acted) {
        broadcastState();
        scheduleCpuIfNeeded();
      }
    } catch {
      // ignore
    }
  }, 550);
}

function sendState(ws) {
  if (ws.readyState !== 1) return;
  const view = getPublicView(state, ws.role === 'player' ? ws.playerId : null);
  ws.send(JSON.stringify({ type: 'state', state: view, selfId: ws.playerId || null }));
}

function isFirstHuman(gameState, playerId) {
  const first = gameState.players.find((p) => !p.isCpu);
  return Boolean(first && first.id === playerId);
}

function canControlStartOrNext(ws) {
  return ws.role === 'host' || (ws.role === 'player' && isFirstHuman(state, ws.playerId));
}

function canResetLobby(ws) {
  return (
    ws.role === 'host' ||
    (ws.role === 'player' && isFirstHuman(state, ws.playerId) && state.phase === 'game_over')
  );
}

function broadcastState() {
  for (const client of wss.clients) {
    sendState(client);
  }
}

function sendError(ws, message) {
  if (ws.readyState === 1) {
    ws.send(JSON.stringify({ type: 'error', message }));
  }
}

wss.on('connection', (ws) => {
  ws.role = null;
  ws.playerId = null;

  ws.on('message', (raw) => {
    let msg;
    try {
      msg = JSON.parse(raw.toString());
    } catch {
      return sendError(ws, 'Invalid JSON message.');
    }

    try {
      switch (msg.type) {
        case 'join_host': {
          ws.role = 'host';
          ws.playerId = null;
          sendState(ws);
          break;
        }
        case 'join_player': {
          const id = msg.playerId || crypto.randomUUID();
          const existing = state.players.find((p) => p.id === id);
          if (existing) {
            existing.connected = true;
            if (msg.name && state.phase === 'lobby') {
              existing.name = String(msg.name).trim().slice(0, 20) || existing.name;
            }
          } else {
            addPlayer(state, { id, name: msg.name });
          }
          ws.role = 'player';
          ws.playerId = id;
          broadcastState();
          break;
        }
        case 'update_config': {
          if (ws.role !== 'host') throw new Error('Only host can update parameters.');
          updateConfig(state, msg.config);
          broadcastState();
          break;
        }
        case 'kick_player': {
          if (ws.role !== 'host') throw new Error('Only host can remove players.');
          removePlayer(state, msg.playerId);
          broadcastState();
          break;
        }
        case 'add_cpu': {
          if (ws.role !== 'host') throw new Error('Only host can add CPU players.');
          const cpuCount = state.players.filter((p) => p.isCpu).length + 1;
          addPlayer(state, {
            id: `cpu_${crypto.randomUUID().slice(0, 8)}`,
            name: `CPU ${cpuCount}`,
            isCpu: true,
            cpuLevel: msg.cpuLevel || 'medium',
          });
          broadcastState();
          break;
        }
        case 'start_game': {
          if (!canControlStartOrNext(ws)) throw new Error('Only host or first player can start the game.');
          startGame(state);
          broadcastState();
          scheduleCpuIfNeeded();
          break;
        }
        case 'next_round': {
          if (!canControlStartOrNext(ws)) throw new Error('Only host or first player can advance rounds.');
          if (state.phase !== 'showdown') throw new Error('Round is not at showdown.');
          startRound(state);
          broadcastState();
          scheduleCpuIfNeeded();
          break;
        }
        case 'reset_lobby': {
          if (!canResetLobby(ws)) throw new Error('Only host (or first player after game over) can reset to lobby.');
          clearCpuTimer();
          resetToLobby(state);
          broadcastState();
          break;
        }
        case 'reveal_card': {
          if (ws.role !== 'player') throw new Error('Only players can reveal cards.');
          revealCard(state, ws.playerId, Number(msg.cardIndex));
          broadcastState();
          scheduleCpuIfNeeded();
          break;
        }
        case 'bet': {
          if (ws.role !== 'player') throw new Error('Only players can bet.');
          placeBet(state, ws.playerId, msg.action, msg.raiseToTotal);
          broadcastState();
          scheduleCpuIfNeeded();
          break;
        }
        case 'hit_stay': {
          if (ws.role !== 'player') throw new Error('Only players can HIT or STAY.');
          hitOrStay(state, ws.playerId, msg.action);
          broadcastState();
          scheduleCpuIfNeeded();
          break;
        }
        default:
          sendError(ws, `Unknown message type: ${msg.type}`);
      }
    } catch (err) {
      sendError(ws, err.message || 'Action failed.');
    }
  });

  ws.on('close', () => {
    if (ws.role === 'player' && ws.playerId) {
      const stillConnected = [...wss.clients].some(
        (c) => c !== ws && c.readyState === 1 && c.playerId === ws.playerId
      );
      if (!stillConnected) {
        const p = state.players.find((pl) => pl.id === ws.playerId);
        if (p) {
          p.connected = false;
          broadcastState();
        }
      }
    }
  });
});

server.listen(PORT, '0.0.0.0', () => {
  const ip = getLocalWifiIP();
  console.log(`HIT, STAY host running at: http://localhost:${PORT}`);
  console.log(`Players on local Wi-Fi scan QR or open: http://${ip}:${PORT}/play`);
});
