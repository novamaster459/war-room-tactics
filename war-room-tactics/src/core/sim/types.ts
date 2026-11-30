// ============================================================
// War Room Tactics — Shared Simulation Type Contracts
// These types are used identically on client, server, and AI worker
// ============================================================

export type PlayerId = 0 | 1 | 2 | 3;
export type UnitId = string;
export type BuildingId = string;
export type NodeId = string;

export type Faction = 'vanguard' | 'iron_syndicate' | 'shadow_cell';

export type UnitType = 'infantry' | 'recon' | 'tank' | 'artillery' | 'helicopter';

export type UnitStatus =
  | 'idle'
  | 'moving'
  | 'attacking'
  | 'garrison'
  | 'patrolling'
  | 'dead'
  | 'retreating';

export type TerrainType =
  | 'open'
  | 'road'
  | 'forest'
  | 'urban'
  | 'water'
  | 'hill'
  | 'ruins';

export type GeneralPowerType =
  | 'a10_strafe'
  | 'tactical_emp'
  | 'paradrop'
  | 'fuel_air_bomb'
  | 'artillery_barrage'
  | 'drone_swarm'
  | 'smoke_screen'
  | 'ambush_mines';

export type FogState = 'unexplored' | 'shrouded' | 'visible';

// ---- Vector types ----

export interface Vec2 {
  x: number;
  y: number;
}

export interface Vec3 {
  x: number;
  y: number;
  z: number; // elevation
}

// ---- Unit ----

export interface Unit {
  id: UnitId;
  owner: PlayerId;
  type: UnitType;
  faction: Faction;
  position: Vec3;
  facing: number; // radians
  turretFacing: number; // radians, independent of hull
  hp: number;
  maxHp: number;
  armor: number;
  speed: number;
  attackDamage: number;
  attackRange: number;
  attackCooldown: number; // ticks remaining
  attackCooldownMax: number; // ticks between attacks
  visionRange: number;
  status: UnitStatus;
  targetId: UnitId | null;
  moveTarget: Vec2 | null;
  waypoints: Vec2[];
  garrisonBuildingId: BuildingId | null;
  stealthed: boolean;
  xpValue: number; // XP awarded on kill
  controlGroup: number | null; // 0-9
}

// ---- Projectile ----

export interface Projectile {
  id: string;
  owner: PlayerId;
  origin: Vec3;
  target: Vec3;
  targetUnitId: UnitId | null;
  damage: number;
  speed: number;
  position: Vec3;
  alive: boolean;
  armorPiercing: boolean;
}

// ---- Terrain ----

export interface TerrainCell {
  type: TerrainType;
  elevation: number; // 0.0 – 1.0
  moveCost: number; // 1.0 = normal, >1 = slow, Infinity = impassable
  cover: number; // 0.0 – 1.0 damage reduction
  concealment: boolean; // grants stealth to infantry/light
  destructible: boolean;
  hp: number;
  maxHp: number;
}

export interface GarrisonableBuilding {
  id: BuildingId;
  position: Vec3;
  gridCell: Vec2;
  hp: number;
  maxHp: number;
  maxOccupants: number;
  occupants: UnitId[];
  owner: PlayerId | null;
  firingPorts: number; // number of units that can fire simultaneously
}

export interface SupplyNode {
  id: NodeId;
  position: Vec3;
  gridCell: Vec2;
  type: 'depot' | 'derrick';
  owner: PlayerId | null;
  incomeRate: number; // supplies per tick
  captureProgress: number; // 0-100
  capturingPlayer: PlayerId | null;
}

// ---- General Powers ----

export interface GeneralPower {
  type: GeneralPowerType;
  name: string;
  description: string;
  xpCost: number;
  cooldownTicks: number;
  cooldownRemaining: number;
  unlocked: boolean;
  targetingMode: 'point' | 'area' | 'global';
  radius: number; // area of effect radius
}

// ---- Player State ----

export interface PlayerState {
  id: PlayerId;
  faction: Faction;
  supplies: number;
  xp: number;
  totalXp: number;
  generalPowers: GeneralPower[];
  controlGroups: Record<number, UnitId[]>; // 0-9
  deployZone: Vec2;
  alive: boolean;
  unitsLost: number;
  unitsKilled: number;
}

// ---- Commands (Client → Simulation) ----

export type PlayerCommand =
  | { type: 'move'; playerId: PlayerId; unitIds: UnitId[]; target: Vec2 }
  | { type: 'attack_move'; playerId: PlayerId; unitIds: UnitId[]; target: Vec2 }
  | { type: 'attack'; playerId: PlayerId; unitIds: UnitId[]; targetId: UnitId }
  | { type: 'stop'; playerId: PlayerId; unitIds: UnitId[] }
  | { type: 'patrol'; playerId: PlayerId; unitIds: UnitId[]; waypoints: Vec2[] }
  | { type: 'garrison'; playerId: PlayerId; unitIds: UnitId[]; buildingId: BuildingId }
  | { type: 'ungarrison'; playerId: PlayerId; buildingId: BuildingId }
  | { type: 'capture'; playerId: PlayerId; unitIds: UnitId[]; nodeId: NodeId }
  | { type: 'use_power'; playerId: PlayerId; power: GeneralPowerType; target: Vec2 }
  | { type: 'call_reinforce'; playerId: PlayerId; unitType: UnitType; deployZone: Vec2 }
  | { type: 'set_rally'; playerId: PlayerId; point: Vec2 }
  | { type: 'set_control_group'; playerId: PlayerId; group: number; unitIds: UnitId[] };

// ---- World Snapshot (Simulation → Renderer / Client) ----

export interface WorldSnapshot {
  tick: number;
  tickRate: number;
  mapWidth: number;
  mapHeight: number;
  terrain: TerrainCell[][]; // only sent on initial state; omitted in deltas
  units: Unit[];
  projectiles: Projectile[];
  buildings: GarrisonableBuilding[];
  supplyNodes: SupplyNode[];
  players: PlayerState[];
  fog: FogState[][]; // per-player fog; server sends only requesting player's view
  events: GameEvent[]; // transient events for this tick (explosions, kills, captures)
}

// ---- Game Events (for rendering/audio triggers) ----

export type GameEvent =
  | { type: 'unit_killed'; unitId: UnitId; killerUnitId: UnitId | null; position: Vec3 }
  | { type: 'unit_spawned'; unitId: UnitId; position: Vec3; unitType: UnitType }
  | { type: 'projectile_impact'; position: Vec3; damage: number }
  | { type: 'building_destroyed'; buildingId: BuildingId; position: Vec3 }
  | { type: 'building_garrisoned'; buildingId: BuildingId; playerId: PlayerId }
  | { type: 'node_captured'; nodeId: NodeId; playerId: PlayerId }
  | { type: 'power_activated'; power: GeneralPowerType; playerId: PlayerId; target: Vec2; radius: number }
  | { type: 'power_unlocked'; power: GeneralPowerType; playerId: PlayerId };

// ---- Map Definition ----

export interface MapDefinition {
  id: string;
  name: string;
  width: number;
  height: number;
  heightmap: number[][]; // elevation values 0.0–1.0
  terrainTypes: TerrainType[][];
  buildings: Omit<GarrisonableBuilding, 'occupants' | 'owner'>[];
  supplyNodes: Omit<SupplyNode, 'owner' | 'captureProgress' | 'capturingPlayer'>[];
  spawnPoints: Vec2[]; // per-player spawn/deploy zones
}

// ---- Match Configuration ----

export interface MatchConfig {
  mapId: string;
  players: { id: PlayerId; faction: Faction; isAI: boolean; aiDifficulty?: AIDifficulty }[];
  startingSupplies: number;
  tickRate: number;
}

export type AIDifficulty = 'skirmish' | 'veteran' | 'brutal';
