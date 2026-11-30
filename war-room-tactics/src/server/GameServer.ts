// ============================================================
// Game Server — orchestrates lobby, rooms, and connections
// ============================================================

import { Server as SocketIOServer, Socket } from 'socket.io';
import { RoomManager } from './RoomManager.js';
import type {
  ServerToClientEvents,
  ClientToServerEvents,
  CreateRoomPayload,
  JoinRoomPayload,
} from '../core/net/protocol.js';

type GameSocket = Socket<ClientToServerEvents, ServerToClientEvents>;

export class GameServer {
  private static instance: GameServer;
  private io: SocketIOServer<ClientToServerEvents, ServerToClientEvents> | null = null;
  private roomManager: RoomManager;
  private connectedPlayers: number = 0;

  private constructor() {
    this.roomManager = new RoomManager();
  }

  static getInstance(): GameServer {
    if (!GameServer.instance) {
      GameServer.instance = new GameServer();
    }
    return GameServer.instance;
  }

  initialize(io: SocketIOServer<ClientToServerEvents, ServerToClientEvents>): void {
    this.io = io;

    io.on('connection', (socket: GameSocket) => {
      this.connectedPlayers++;
      console.log(`[Server] Player connected: ${socket.id} (${this.connectedPlayers} total)`);

      this.registerSocketHandlers(socket);

      socket.on('disconnect', (reason) => {
        this.connectedPlayers--;
        console.log(`[Server] Player disconnected: ${socket.id} (${reason})`);
        this.roomManager.handleDisconnect(socket.id);
      });
    });

    console.log('[Server] GameServer initialized and listening for connections.');
  }

  private registerSocketHandlers(socket: GameSocket): void {
    // ---- Lobby ----
    socket.on('lobby:list', () => {
      const rooms = this.roomManager.getPublicRooms();
      socket.emit('lobby:rooms', rooms);
    });

    socket.on('room:create', (payload: CreateRoomPayload) => {
      const code = this.roomManager.createRoom(socket.id, payload);
      socket.emit('room:created', { code });
      socket.join(code);
      console.log(`[Server] Room ${code} created by ${socket.id}`);
    });

    socket.on('room:join', (payload: JoinRoomPayload) => {
      const result = this.roomManager.joinRoom(socket.id, payload);
      if (result) {
        socket.join(payload.code);
        socket.emit('room:joined', result);

        // Notify other players in the room
        socket.to(payload.code).emit('room:player_joined', {
          id: result.playerId,
          name: payload.playerName,
          faction: payload.faction,
        });

        console.log(`[Server] ${socket.id} joined room ${payload.code}`);
      } else {
        socket.emit('error', { message: 'Failed to join room. Room may be full or not found.' });
      }
    });

    socket.on('room:leave', () => {
      this.roomManager.handleDisconnect(socket.id);
    });

    socket.on('room:ready', (payload) => {
      const room = this.roomManager.getRoomBySocket(socket.id);
      if (room) {
        this.io?.to(room.code).emit('room:player_ready', {
          id: this.roomManager.getPlayerIdBySocket(socket.id)!,
          ready: payload.ready,
        });

        // Check if all players are ready → start game
        // Phase 5: Game start logic
      }
    });

    // ---- In-Game ----
    socket.on('game:command', (payload) => {
      const room = this.roomManager.getRoomBySocket(socket.id);
      if (room?.gameRoom) {
        const playerId = this.roomManager.getPlayerIdBySocket(socket.id);
        if (playerId !== undefined) {
          room.gameRoom.handleCommands(playerId, payload.tick, payload.commands);
        }
      }
    });

    socket.on('player:reconnect', (payload) => {
      // Phase 5: Reconnection logic
      console.log(`[Server] Reconnect request from ${socket.id} for room ${payload.code}`);
    });
  }

  getRoomCount(): number {
    return this.roomManager.getRoomCount();
  }

  getPlayerCount(): number {
    return this.connectedPlayers;
  }

  shutdown(): void {
    this.roomManager.shutdownAll();
    this.io?.close();
    console.log('[Server] GameServer shut down.');
  }
}
