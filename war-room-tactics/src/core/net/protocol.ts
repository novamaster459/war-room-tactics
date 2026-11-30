// ============================================================
// Network Protocol — Socket.io event types & payloads
// ============================================================

import type {
  PlayerCommand,
  WorldSnapshot,
  Faction,
  PlayerId,
  MatchConfig,
  AIDifficulty,
} from '../sim/types.js';

// ---- Lobby ----

export interface RoomInfo {
  code: string;
  hostName: string;
  mapId: string;
  playerCount: number;
  maxPlayers: number;
  status: 'waiting' | 'playing' | 'finished';
}

export interface CreateRoomPayload {
  playerName: string;
  faction: Faction;
  mapId: string;
  maxPlayers: number;
}

export interface JoinRoomPayload {
  code: string;
  playerName: string;
  faction: Faction;
}

export interface RoomJoinedPayload {
  code: string;
  playerId: PlayerId;
  players: { id: PlayerId; name: string; faction: Faction; ready: boolean }[];
  mapId: string;
}

// ---- In-Game ----

export interface GameCommandPayload {
  tick: number;
  commands: PlayerCommand[];
}

export interface GameSnapshotPayload {
  snapshot: WorldSnapshot;
  serverTick: number;
  timestamp: number;
}

export interface GameStartPayload {
  initialState: WorldSnapshot;
  config: MatchConfig;
  yourPlayerId: PlayerId;
}

export interface GameEndPayload {
  winner: PlayerId;
  stats: {
    playerId: PlayerId;
    unitsKilled: number;
    unitsLost: number;
    suppliesGathered: number;
    xpEarned: number;
  }[];
}

export interface ReconnectPayload {
  code: string;
  playerId: PlayerId;
  lastTick: number;
}

// ---- Socket.io Event Map ----

export interface ServerToClientEvents {
  'lobby:rooms': (rooms: RoomInfo[]) => void;
  'room:created': (payload: { code: string }) => void;
  'room:joined': (payload: RoomJoinedPayload) => void;
  'room:player_joined': (payload: { id: PlayerId; name: string; faction: Faction }) => void;
  'room:player_left': (payload: { id: PlayerId }) => void;
  'room:player_ready': (payload: { id: PlayerId; ready: boolean }) => void;
  'game:start': (payload: GameStartPayload) => void;
  'game:snapshot': (payload: GameSnapshotPayload) => void;
  'game:end': (payload: GameEndPayload) => void;
  'player:reconnected': (payload: { snapshot: WorldSnapshot }) => void;
  'error': (payload: { message: string }) => void;
}

export interface ClientToServerEvents {
  'lobby:list': () => void;
  'room:create': (payload: CreateRoomPayload) => void;
  'room:join': (payload: JoinRoomPayload) => void;
  'room:leave': () => void;
  'room:ready': (payload: { ready: boolean }) => void;
  'game:command': (payload: GameCommandPayload) => void;
  'player:reconnect': (payload: ReconnectPayload) => void;
}
