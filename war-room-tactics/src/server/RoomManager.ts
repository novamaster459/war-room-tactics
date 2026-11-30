// ============================================================
// Room Manager — lobby, room codes, player tracking
// ============================================================

import { GameRoom } from './GameRoom.js';
import type {
  RoomInfo,
  CreateRoomPayload,
  JoinRoomPayload,
  RoomJoinedPayload,
} from '../core/net/protocol.js';
import type { PlayerId, Faction } from '../core/sim/types.js';

interface RoomPlayer {
  socketId: string;
  playerId: PlayerId;
  name: string;
  faction: Faction;
  ready: boolean;
}

interface Room {
  code: string;
  hostSocketId: string;
  mapId: string;
  maxPlayers: number;
  status: 'waiting' | 'playing' | 'finished';
  players: RoomPlayer[];
  gameRoom: GameRoom | null;
  createdAt: number;
}

export class RoomManager {
  private rooms: Map<string, Room> = new Map();
  private socketToRoom: Map<string, string> = new Map();

  /**
   * Generate a unique 4-letter room code.
   */
  private generateCode(): string {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ'; // No I, O (ambiguous)
    let code: string;
    do {
      code = '';
      for (let i = 0; i < 4; i++) {
        code += chars[Math.floor(Math.random() * chars.length)];
      }
    } while (this.rooms.has(code));
    return code;
  }

  createRoom(socketId: string, payload: CreateRoomPayload): string {
    const code = this.generateCode();
    const room: Room = {
      code,
      hostSocketId: socketId,
      mapId: payload.mapId,
      maxPlayers: Math.min(payload.maxPlayers, 4),
      status: 'waiting',
      players: [
        {
          socketId,
          playerId: 0 as PlayerId,
          name: payload.playerName,
          faction: payload.faction,
          ready: false,
        },
      ],
      gameRoom: null,
      createdAt: Date.now(),
    };

    this.rooms.set(code, room);
    this.socketToRoom.set(socketId, code);
    return code;
  }

  joinRoom(socketId: string, payload: JoinRoomPayload): RoomJoinedPayload | null {
    const room = this.rooms.get(payload.code);
    if (!room) return null;
    if (room.status !== 'waiting') return null;
    if (room.players.length >= room.maxPlayers) return null;

    const playerId = room.players.length as PlayerId;
    room.players.push({
      socketId,
      playerId,
      name: payload.playerName,
      faction: payload.faction,
      ready: false,
    });

    this.socketToRoom.set(socketId, payload.code);

    return {
      code: payload.code,
      playerId,
      players: room.players.map((p) => ({
        id: p.playerId,
        name: p.name,
        faction: p.faction,
        ready: p.ready,
      })),
      mapId: room.mapId,
    };
  }

  handleDisconnect(socketId: string): void {
    const code = this.socketToRoom.get(socketId);
    if (!code) return;

    const room = this.rooms.get(code);
    if (!room) return;

    room.players = room.players.filter((p) => p.socketId !== socketId);
    this.socketToRoom.delete(socketId);

    if (room.players.length === 0) {
      // Clean up empty room
      room.gameRoom?.stop();
      this.rooms.delete(code);
    } else if (room.hostSocketId === socketId) {
      // Transfer host
      room.hostSocketId = room.players[0].socketId;
    }
  }

  getRoomBySocket(socketId: string): Room | undefined {
    const code = this.socketToRoom.get(socketId);
    return code ? this.rooms.get(code) : undefined;
  }

  getPlayerIdBySocket(socketId: string): PlayerId | undefined {
    const room = this.getRoomBySocket(socketId);
    return room?.players.find((p) => p.socketId === socketId)?.playerId;
  }

  getPublicRooms(): RoomInfo[] {
    return Array.from(this.rooms.values())
      .filter((r) => r.status === 'waiting')
      .map((r) => ({
        code: r.code,
        hostName: r.players[0]?.name ?? 'Unknown',
        mapId: r.mapId,
        playerCount: r.players.length,
        maxPlayers: r.maxPlayers,
        status: r.status,
      }));
  }

  getRoomCount(): number {
    return this.rooms.size;
  }

  shutdownAll(): void {
    for (const room of this.rooms.values()) {
      room.gameRoom?.stop();
    }
    this.rooms.clear();
    this.socketToRoom.clear();
  }
}
