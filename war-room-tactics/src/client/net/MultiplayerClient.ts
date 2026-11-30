// ============================================================
// Multiplayer Client — Socket.io connection to game server
// Phase 5: Full implementation
// ============================================================

import { io, Socket } from 'socket.io-client';
import type { ServerToClientEvents, ClientToServerEvents } from '@core/net/protocol';

export class MultiplayerClient {
  private socket: Socket<ServerToClientEvents, ClientToServerEvents> | null = null;

  connect(serverUrl?: string): void {
    this.socket = io(serverUrl ?? window.location.origin, {
      transports: ['websocket'],
      autoConnect: true,
    });

    this.socket.on('connect', () => {
      console.log('[MP] Connected to server:', this.socket?.id);
    });

    this.socket.on('disconnect', (reason) => {
      console.log('[MP] Disconnected:', reason);
    });
  }

  disconnect(): void {
    this.socket?.disconnect();
    this.socket = null;
  }

  isConnected(): boolean {
    return this.socket?.connected ?? false;
  }

  getSocketId(): string | undefined {
    return this.socket?.id;
  }

  /**
   * Send a player command to the server.
   */
  sendCommand(command: unknown): void {
    // Phase 5: this.socket?.emit('player_command', command);
  }

  /**
   * Join a game room by code.
   */
  joinRoom(roomCode: string): void {
    // Phase 5: this.socket?.emit('join_room', roomCode);
  }

  /**
   * Create a new game room.
   */
  createRoom(): void {
    // Phase 5: this.socket?.emit('create_room');
  }
}
