// ============================================================
// Command Buffer — deterministic command queue with tick tracking
// ============================================================

import type { PlayerCommand, PlayerId } from '../sim/types.js';

interface TickCommands {
  tick: number;
  commands: PlayerCommand[];
}

export class CommandBuffer {
  private buffer: Map<number, PlayerCommand[]> = new Map();
  private lastProcessedTick: number = 0;

  /**
   * Add commands for a specific tick.
   */
  addCommands(tick: number, commands: PlayerCommand[]): void {
    const existing = this.buffer.get(tick) ?? [];
    existing.push(...commands);
    this.buffer.set(tick, existing);
  }

  /**
   * Get and consume commands for the given tick.
   */
  consumeForTick(tick: number): PlayerCommand[] {
    const commands = this.buffer.get(tick) ?? [];
    this.buffer.delete(tick);
    this.lastProcessedTick = tick;
    return commands;
  }

  /**
   * Check if there are pending commands for a tick.
   */
  hasTick(tick: number): boolean {
    return this.buffer.has(tick);
  }

  /**
   * Get all buffered tick numbers (sorted).
   */
  getBufferedTicks(): number[] {
    return Array.from(this.buffer.keys()).sort((a, b) => a - b);
  }

  /**
   * Get the last processed tick number.
   */
  getLastProcessedTick(): number {
    return this.lastProcessedTick;
  }

  /**
   * Clear all buffered commands.
   */
  clear(): void {
    this.buffer.clear();
  }

  /**
   * Prune old commands before a certain tick.
   */
  pruneBeforeTick(tick: number): void {
    for (const key of this.buffer.keys()) {
      if (key < tick) this.buffer.delete(key);
    }
  }
}
