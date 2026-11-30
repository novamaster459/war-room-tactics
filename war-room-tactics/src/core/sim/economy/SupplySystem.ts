// ============================================================
// Supply System — income, reinforcements, salvage
// ============================================================

import type { PlayerId, PlayerState, SupplyNode, UnitType } from '../types.js';
import { REINFORCE_COSTS, CAPTURE_RATE_PER_UNIT, CAPTURE_THRESHOLD } from '../constants.js';

export class SupplySystem {
  /**
   * Process income from all supply nodes owned by a player.
   */
  static processIncome(player: PlayerState, nodes: SupplyNode[]): void {
    for (const node of nodes) {
      if (node.owner === player.id) {
        player.supplies += node.incomeRate;
      }
    }
  }

  /**
   * Check if a player can afford a reinforcement.
   */
  static canAfford(player: PlayerState, unitType: UnitType): boolean {
    return player.supplies >= (REINFORCE_COSTS[unitType] ?? Infinity);
  }

  /**
   * Deduct cost for a reinforcement.
   */
  static deductCost(player: PlayerState, unitType: UnitType): boolean {
    const cost = REINFORCE_COSTS[unitType];
    if (cost === undefined || player.supplies < cost) return false;
    player.supplies -= cost;
    return true;
  }

  /**
   * Process capture progress for a supply node.
   */
  static updateCapture(
    node: SupplyNode,
    nearbyPlayerUnits: { playerId: PlayerId; count: number }[]
  ): PlayerId | null {
    if (nearbyPlayerUnits.length === 0) {
      // Decay capture progress when no units nearby
      if (node.captureProgress > 0) {
        node.captureProgress = Math.max(0, node.captureProgress - 1);
        if (node.captureProgress === 0) {
          node.capturingPlayer = null;
        }
      }
      return null;
    }

    // Find dominant player (most units)
    nearbyPlayerUnits.sort((a, b) => b.count - a.count);
    const dominant = nearbyPlayerUnits[0];

    // If a different player is capturing, reset
    if (node.capturingPlayer !== null && node.capturingPlayer !== dominant.playerId) {
      node.captureProgress = Math.max(0, node.captureProgress - dominant.count * CAPTURE_RATE_PER_UNIT);
      if (node.captureProgress === 0) {
        node.capturingPlayer = dominant.playerId;
      }
      return null;
    }

    node.capturingPlayer = dominant.playerId;
    node.captureProgress += dominant.count * CAPTURE_RATE_PER_UNIT;

    if (node.captureProgress >= CAPTURE_THRESHOLD) {
      node.owner = dominant.playerId;
      node.captureProgress = CAPTURE_THRESHOLD;
      return dominant.playerId; // newly captured
    }

    return null;
  }
}
