// ============================================================
// War Room Tactics — Deterministic Simulation Engine
// Runs identically on client, server, and AI web worker
// ============================================================

import {
  WorldSnapshot,
  PlayerCommand,
  MatchConfig,
  Unit,
  Projectile,
  GameEvent,
  PlayerId,
  MapDefinition,
  FogState,
  TerrainCell,
  GarrisonableBuilding,
  SupplyNode,
  PlayerState,
  Vec2,
  Vec3,
  Faction,
} from './types.js';
import { TICK_RATE, TICK_INTERVAL_MS, STARTING_SUPPLIES } from './constants.js';

export class SimulationEngine {
  private tick: number = 0;
  private units: Map<string, Unit> = new Map();
  private projectiles: Map<string, Projectile> = new Map();
  private buildings: Map<string, GarrisonableBuilding> = new Map();
  private supplyNodes: Map<string, SupplyNode> = new Map();
  private players: Map<PlayerId, PlayerState> = new Map();
  private terrain: TerrainCell[][] = [];
  private fog: Map<PlayerId, FogState[][]> = new Map();
  private events: GameEvent[] = [];
  private mapWidth: number = 0;
  private mapHeight: number = 0;
  private pendingCommands: PlayerCommand[] = [];
  private nextUnitId: number = 0;
  private nextProjectileId: number = 0;

  /**
   * Initialize the simulation from a match configuration and map definition.
   */
  initialize(config: MatchConfig, map: MapDefinition): WorldSnapshot {
    this.tick = 0;
    this.mapWidth = map.width;
    this.mapHeight = map.height;
    this.events = [];
    this.units.clear();
    this.projectiles.clear();
    this.buildings.clear();
    this.supplyNodes.clear();
    this.players.clear();
    this.fog.clear();

    // Build terrain grid from map definition
    this.terrain = [];
    for (let y = 0; y < map.height; y++) {
      this.terrain[y] = [];
      for (let x = 0; x < map.width; x++) {
        const elevation = map.heightmap[y]?.[x] ?? 0;
        const type = map.terrainTypes[y]?.[x] ?? 'open';
        this.terrain[y][x] = this.createTerrainCell(type, elevation);
      }
    }

    // Place buildings
    for (const bDef of map.buildings) {
      const building: GarrisonableBuilding = {
        ...bDef,
        occupants: [],
        owner: null,
      };
      this.buildings.set(building.id, building);
    }

    // Place supply nodes
    for (const nDef of map.supplyNodes) {
      const node: SupplyNode = {
        ...nDef,
        owner: null,
        captureProgress: 0,
        capturingPlayer: null,
      };
      this.supplyNodes.set(node.id, node);
    }

    // Initialize players
    for (const pConfig of config.players) {
      const playerState: PlayerState = {
        id: pConfig.id,
        faction: pConfig.faction,
        supplies: config.startingSupplies ?? STARTING_SUPPLIES,
        xp: 0,
        totalXp: 0,
        generalPowers: [], // Populated by faction definitions
        controlGroups: {},
        deployZone: map.spawnPoints[pConfig.id] ?? { x: 0, y: 0 },
        alive: true,
        unitsLost: 0,
        unitsKilled: 0,
      };
      this.players.set(pConfig.id, playerState);

      // Initialize fog of war
      const playerFog: FogState[][] = [];
      for (let y = 0; y < map.height; y++) {
        playerFog[y] = [];
        for (let x = 0; x < map.width; x++) {
          playerFog[y][x] = 'unexplored';
        }
      }
      this.fog.set(pConfig.id, playerFog);

      // Spawn initial units near deploy zone
      this.spawnStartingUnits(pConfig.id, pConfig.faction, playerState.deployZone);
    }

    return this.getSnapshot();
  }

  /**
   * Enqueue a player command to be processed on the next tick.
   */
  enqueueCommand(command: PlayerCommand): void {
    this.pendingCommands.push(command);
  }

  /**
   * Enqueue multiple commands.
   */
  enqueueCommands(commands: PlayerCommand[]): void {
    this.pendingCommands.push(...commands);
  }

  /**
   * Advance the simulation by one tick.
   * This is the core deterministic update loop.
   */
  update(): WorldSnapshot {
    this.tick++;
    this.events = [];

    // 1. Process pending commands
    this.processCommands();

    // 2. Update unit movement & pathfinding
    this.updateMovement();

    // 3. Update turret tracking
    this.updateTurrets();

    // 4. Resolve combat & spawn projectiles
    this.updateCombat();

    // 5. Update projectiles
    this.updateProjectiles();

    // 6. Update supply economy
    this.updateEconomy();

    // 7. Update capture progress
    this.updateCaptures();

    // 8. Update fog of war
    this.updateFogOfWar();

    // 9. Check win/loss conditions
    this.checkVictoryConditions();

    // 10. Clear dead entities
    this.cleanup();

    return this.getSnapshot();
  }

  /**
   * Get the current tick number.
   */
  getCurrentTick(): number {
    return this.tick;
  }

  /**
   * Serialize the full world state for snapshots/save.
   */
  getSnapshot(forPlayer?: PlayerId): WorldSnapshot {
    const snapshot: WorldSnapshot = {
      tick: this.tick,
      tickRate: TICK_RATE,
      mapWidth: this.mapWidth,
      mapHeight: this.mapHeight,
      terrain: this.terrain,
      units: Array.from(this.units.values()),
      projectiles: Array.from(this.projectiles.values()),
      buildings: Array.from(this.buildings.values()),
      supplyNodes: Array.from(this.supplyNodes.values()),
      players: Array.from(this.players.values()),
      fog: forPlayer !== undefined
        ? this.fog.get(forPlayer) ?? []
        : [],
      events: [...this.events],
    };
    return snapshot;
  }

  /**
   * Restore simulation state from a snapshot (for save/load & reconnection).
   */
  loadSnapshot(snapshot: WorldSnapshot): void {
    this.tick = snapshot.tick;
    this.mapWidth = snapshot.mapWidth;
    this.mapHeight = snapshot.mapHeight;
    this.terrain = snapshot.terrain;

    this.units.clear();
    for (const u of snapshot.units) this.units.set(u.id, { ...u });

    this.projectiles.clear();
    for (const p of snapshot.projectiles) this.projectiles.set(p.id, { ...p });

    this.buildings.clear();
    for (const b of snapshot.buildings) this.buildings.set(b.id, { ...b });

    this.supplyNodes.clear();
    for (const n of snapshot.supplyNodes) this.supplyNodes.set(n.id, { ...n });

    this.players.clear();
    for (const p of snapshot.players) this.players.set(p.id, { ...p });

    this.events = [];
  }

  // ---- Private implementation stubs (Phase 3 fills these in) ----

  private processCommands(): void {
    for (const cmd of this.pendingCommands) {
      this.applyCommand(cmd);
    }
    this.pendingCommands = [];
  }

  private applyCommand(cmd: PlayerCommand): void {
    // Phase 3: Full command processing
    switch (cmd.type) {
      case 'move':
        for (const uid of cmd.unitIds) {
          const unit = this.units.get(uid);
          if (unit && unit.owner === cmd.playerId) {
            unit.moveTarget = cmd.target;
            unit.status = 'moving';
            unit.waypoints = [];
          }
        }
        break;
      case 'stop':
        for (const uid of cmd.unitIds) {
          const unit = this.units.get(uid);
          if (unit && unit.owner === cmd.playerId) {
            unit.moveTarget = null;
            unit.status = 'idle';
            unit.targetId = null;
            unit.waypoints = [];
          }
        }
        break;
      case 'attack':
        for (const uid of cmd.unitIds) {
          const unit = this.units.get(uid);
          if (unit && unit.owner === cmd.playerId) {
            unit.targetId = cmd.targetId;
            unit.status = 'attacking';
          }
        }
        break;
      // Additional commands handled in Phase 3
      default:
        break;
    }
  }

  private updateMovement(): void {
    // Phase 3: A* pathfinding + movement along terrain
    for (const unit of this.units.values()) {
      if (unit.status === 'moving' && unit.moveTarget) {
        const dx = unit.moveTarget.x - unit.position.x;
        const dy = unit.moveTarget.y - unit.position.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < 0.1) {
          unit.moveTarget = null;
          unit.status = 'idle';
        } else {
          const step = Math.min(unit.speed / TICK_RATE, dist);
          unit.position.x += (dx / dist) * step;
          unit.position.y += (dy / dist) * step;
          unit.facing = Math.atan2(dy, dx);
        }
      }
    }
  }

  private updateTurrets(): void {
    // Phase 3: Independent turret rotation toward targets
  }

  private updateCombat(): void {
    // Phase 3: Range checks, LoS, flanking, projectile spawning
  }

  private updateProjectiles(): void {
    // Phase 3: Projectile movement, hit detection, damage application
  }

  private updateEconomy(): void {
    // Phase 3: Supply node income trickle
    for (const node of this.supplyNodes.values()) {
      if (node.owner !== null) {
        const player = this.players.get(node.owner);
        if (player) {
          player.supplies += node.incomeRate;
        }
      }
    }
  }

  private updateCaptures(): void {
    // Phase 3: Capture progress for supply nodes
  }

  private updateFogOfWar(): void {
    // Phase 3: Vision radius checks per unit
  }

  private checkVictoryConditions(): void {
    // Phase 3: Check if any player has lost all units
  }

  private cleanup(): void {
    // Remove dead units and expired projectiles
    for (const [id, unit] of this.units) {
      if (unit.hp <= 0) {
        this.units.delete(id);
      }
    }
    for (const [id, proj] of this.projectiles) {
      if (!proj.alive) {
        this.projectiles.delete(id);
      }
    }
  }

  private spawnStartingUnits(playerId: PlayerId, faction: Faction, deployZone: Vec2): void {
    // Spawn a basic starting army near the deploy zone
    const offsets: Vec2[] = [
      { x: -2, y: -2 }, { x: 0, y: -2 }, { x: 2, y: -2 },
      { x: -3, y: 0 }, { x: -1, y: 0 }, { x: 1, y: 0 }, { x: 3, y: 0 },
      { x: -2, y: 2 }, { x: 0, y: 2 }, { x: 2, y: 2 },
    ];

    const startingComp: Array<{ type: Unit['type']; count: number }> = [
      { type: 'infantry', count: 4 },
      { type: 'recon', count: 2 },
      { type: 'tank', count: 2 },
      { type: 'artillery', count: 1 },
    ];

    let idx = 0;
    for (const entry of startingComp) {
      for (let i = 0; i < entry.count && idx < offsets.length; i++, idx++) {
        const offset = offsets[idx];
        const unit = this.createUnit(
          playerId,
          faction,
          entry.type,
          {
            x: deployZone.x + offset.x,
            y: deployZone.y + offset.y,
            z: 0,
          }
        );
        this.units.set(unit.id, unit);
      }
    }
  }

  private createUnit(owner: PlayerId, faction: Faction, type: Unit['type'], position: Vec3): Unit {
    const id = `u_${this.nextUnitId++}`;
    // Base stats — overridden per faction in Phase 3
    const baseStats: Record<Unit['type'], Partial<Unit>> = {
      infantry: { maxHp: 60, armor: 1, speed: 3, attackDamage: 8, attackRange: 6, attackCooldownMax: 10, visionRange: 10, xpValue: 50 },
      recon: { maxHp: 80, armor: 2, speed: 6, attackDamage: 10, attackRange: 8, attackCooldownMax: 8, visionRange: 14, xpValue: 100 },
      tank: { maxHp: 200, armor: 8, speed: 3.5, attackDamage: 35, attackRange: 10, attackCooldownMax: 20, visionRange: 10, xpValue: 200 },
      artillery: { maxHp: 80, armor: 2, speed: 2, attackDamage: 50, attackRange: 20, attackCooldownMax: 40, visionRange: 8, xpValue: 150 },
      helicopter: { maxHp: 120, armor: 3, speed: 7, attackDamage: 25, attackRange: 10, attackCooldownMax: 12, visionRange: 16, xpValue: 250 },
    };

    const stats = baseStats[type];
    return {
      id,
      owner,
      type,
      faction,
      position: { ...position },
      facing: 0,
      turretFacing: 0,
      hp: stats.maxHp!,
      maxHp: stats.maxHp!,
      armor: stats.armor!,
      speed: stats.speed!,
      attackDamage: stats.attackDamage!,
      attackRange: stats.attackRange!,
      attackCooldown: 0,
      attackCooldownMax: stats.attackCooldownMax!,
      visionRange: stats.visionRange!,
      status: 'idle',
      targetId: null,
      moveTarget: null,
      waypoints: [],
      garrisonBuildingId: null,
      stealthed: false,
      xpValue: stats.xpValue!,
      controlGroup: null,
    };
  }

  private createTerrainCell(type: TerrainCell['type'], elevation: number): TerrainCell {
    const defaults: Record<TerrainCell['type'], Omit<TerrainCell, 'type' | 'elevation'>> = {
      open: { moveCost: 1.0, cover: 0, concealment: false, destructible: false, hp: 0, maxHp: 0 },
      road: { moveCost: 0.7, cover: 0, concealment: false, destructible: false, hp: 0, maxHp: 0 },
      forest: { moveCost: 1.5, cover: 0.3, concealment: true, destructible: true, hp: 100, maxHp: 100 },
      urban: { moveCost: 1.2, cover: 0.5, concealment: false, destructible: true, hp: 300, maxHp: 300 },
      water: { moveCost: Infinity, cover: 0, concealment: false, destructible: false, hp: 0, maxHp: 0 },
      hill: { moveCost: 1.4, cover: 0.1, concealment: false, destructible: false, hp: 0, maxHp: 0 },
      ruins: { moveCost: 1.3, cover: 0.4, concealment: true, destructible: false, hp: 0, maxHp: 0 },
    };
    return { type, elevation, ...defaults[type] };
  }
}
