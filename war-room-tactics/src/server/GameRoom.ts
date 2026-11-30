// ============================================================
// Game Room — per-match authoritative simulation on server
// Phase 5: Full authoritative simulation loop
// ============================================================

import { SimulationEngine } from '../core/sim/SimulationEngine.js';
import { CommandBuffer } from '../core/net/CommandBuffer.js';
import type { PlayerCommand, PlayerId, WorldSnapshot } from '../core/sim/types.js';
import { TICK_RATE, TICK_INTERVAL_MS } from '../core/sim/constants.js';

export class GameRoom {
  private simulation: SimulationEngine;
  private commandBuffer: CommandBuffer;
  private tickInterval: ReturnType<typeof setInterval> | null = null;
  private running: boolean = false;
  private onSnapshot: ((snapshot: WorldSnapshot) => void) | null = null;

  constructor() {
    this.simulation = new SimulationEngine();
    this.commandBuffer = new CommandBuffer();
  }

  /**
   * Register a callback for when a new snapshot is produced.
   */
  setSnapshotCallback(callback: (snapshot: WorldSnapshot) => void): void {
    this.onSnapshot = callback;
  }

  /**
   * Start the authoritative 20Hz simulation loop.
   */
  start(): void {
    if (this.running) return;
    this.running = true;

    this.tickInterval = setInterval(() => {
      this.tick();
    }, TICK_INTERVAL_MS);

    console.log(`[GameRoom] Started simulation at ${TICK_RATE}Hz`);
  }

  /**
   * Process one simulation tick.
   */
  private tick(): void {
    const currentTick = this.simulation.getCurrentTick() + 1;

    // Consume buffered commands for this tick
    const commands = this.commandBuffer.consumeForTick(currentTick);
    this.simulation.enqueueCommands(commands);

    // Advance simulation
    const snapshot = this.simulation.update();

    // Broadcast snapshot
    this.onSnapshot?.(snapshot);
  }

  /**
   * Handle incoming player commands.
   */
  handleCommands(playerId: PlayerId, tick: number, commands: PlayerCommand[]): void {
    // Validate that commands belong to the claimed player
    const validated = commands.filter((cmd) => cmd.playerId === playerId);
    this.commandBuffer.addCommands(tick, validated);
  }

  /**
   * Stop the simulation loop.
   */
  stop(): void {
    if (this.tickInterval) {
      clearInterval(this.tickInterval);
      this.tickInterval = null;
    }
    this.running = false;
    console.log('[GameRoom] Simulation stopped.');
  }

  /**
   * Get current simulation snapshot for reconnection.
   */
  getCurrentSnapshot(): WorldSnapshot {
    return this.simulation.getSnapshot();
  }

  isRunning(): boolean {
    return this.running;
  }
}
