// ============================================================
// War Room Tactics — Server Entry Point
// Serves static Vite build + Socket.io WebSocket on single port
// ============================================================

import express from 'express';
import { createServer } from 'http';
import { Server as SocketIOServer } from 'socket.io';
import path from 'path';
import { fileURLToPath } from 'url';
import { GameServer } from './GameServer.js';
import type { ServerToClientEvents, ClientToServerEvents } from '../core/net/protocol.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = parseInt(process.env.PORT ?? '3001', 10);
const NODE_ENV = process.env.NODE_ENV ?? 'development';

const app = express();
const httpServer = createServer(app);

// ---- Socket.io ----
const io = new SocketIOServer<ClientToServerEvents, ServerToClientEvents>(httpServer, {
  cors: {
    origin: NODE_ENV === 'development' ? ['http://localhost:5173', 'http://localhost:3001'] : false,
  },
  transports: ['websocket', 'polling'],
  pingInterval: 10000,
  pingTimeout: 5000,
});

// ---- Health Check ----
app.get('/api/health', (_req, res) => {
  const gameServer = GameServer.getInstance();
  res.json({
    status: 'ok',
    uptime: process.uptime(),
    rooms: gameServer.getRoomCount(),
    players: gameServer.getPlayerCount(),
    timestamp: new Date().toISOString(),
  });
});

// ---- API Routes ----
app.get('/api/version', (_req, res) => {
  res.json({
    version: '0.1.0',
    phase: 1,
    name: 'War Room Tactics',
  });
});

// ---- Static File Serving (Production) ----
if (NODE_ENV === 'production') {
  const distPath = path.resolve(__dirname, '../../dist');
  app.use(express.static(distPath, {
    maxAge: '1d',
    setHeaders: (res, filePath) => {
      // Ensure service worker is never cached
      if (filePath.endsWith('sw.js')) {
        res.setHeader('Cache-Control', 'no-cache');
      }
    },
  }));

  // SPA fallback
  app.get('*', (_req, res) => {
    res.sendFile(path.join(distPath, 'index.html'));
  });
}

// ---- Initialize Game Server ----
const gameServer = GameServer.getInstance();
gameServer.initialize(io);

// ---- Start Listening ----
httpServer.listen(PORT, () => {
  console.log(`
╔══════════════════════════════════════════════════╗
║           WAR ROOM TACTICS — SERVER              ║
║──────────────────────────────────────────────────║
║  Port:        ${String(PORT).padEnd(35)}║
║  Environment: ${NODE_ENV.padEnd(35)}║
║  Health:      http://localhost:${PORT}/api/health${' '.repeat(Math.max(0, 11 - String(PORT).length))}║
╚══════════════════════════════════════════════════╝
  `);
});

// ---- Graceful Shutdown ----
process.on('SIGTERM', () => {
  console.log('[Server] SIGTERM received, shutting down gracefully...');
  gameServer.shutdown();
  httpServer.close(() => {
    console.log('[Server] HTTP server closed.');
    process.exit(0);
  });
});

process.on('SIGINT', () => {
  console.log('[Server] SIGINT received, shutting down...');
  gameServer.shutdown();
  httpServer.close(() => {
    process.exit(0);
  });
});
