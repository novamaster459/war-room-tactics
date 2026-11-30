// ============================================================
// Input Manager — keyboard, mouse, and touch input handling
// Phase 2: Full RTS input implementation
// ============================================================

import type { PlayerCommand, PlayerId, UnitId, Vec2 } from '@core/sim/types';

export class InputManager {
  private controlGroups: Map<number, UnitId[]> = new Map();

  /**
   * Handle keyboard shortcut for control groups.
   * Ctrl+N = set, N = recall.
   */
  handleControlGroup(key: number, ctrlHeld: boolean, selectedUnitIds: UnitId[]): UnitId[] | null {
    if (ctrlHeld) {
      // Assign selected units to control group
      this.controlGroups.set(key, [...selectedUnitIds]);
      return null;
    } else {
      // Recall control group
      return this.controlGroups.get(key) ?? null;
    }
  }

  /**
   * Create a move command from a right-click on terrain.
   */
  createMoveCommand(playerId: PlayerId, unitIds: UnitId[], target: Vec2): PlayerCommand {
    return { type: 'move', playerId, unitIds, target };
  }

  /**
   * Create an attack command.
   */
  createAttackCommand(playerId: PlayerId, unitIds: UnitId[], targetId: UnitId): PlayerCommand {
    return { type: 'attack', playerId, unitIds, targetId };
  }
}
