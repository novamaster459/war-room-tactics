// ============================================================
// General Powers — XP unlocks, cooldowns, activation
// Filled in during Phase 3
// ============================================================

import type { GeneralPower, GeneralPowerType, PlayerState } from '../types.js';
import { XP_TIER_1, XP_TIER_2, XP_TIER_3 } from '../constants.js';

export class GeneralPowersSystem {
  /**
   * Award XP to a player and check for new unlocks.
   */
  static awardXP(player: PlayerState, amount: number): GeneralPowerType[] {
    player.xp += amount;
    player.totalXp += amount;
    const newlyUnlocked: GeneralPowerType[] = [];

    for (const power of player.generalPowers) {
      if (!power.unlocked && player.totalXp >= power.xpCost) {
        power.unlocked = true;
        newlyUnlocked.push(power.type);
      }
    }

    return newlyUnlocked;
  }

  /**
   * Attempt to activate a general power.
   */
  static activatePower(
    player: PlayerState,
    powerType: GeneralPowerType
  ): GeneralPower | null {
    const power = player.generalPowers.find(p => p.type === powerType);
    if (!power) return null;
    if (!power.unlocked) return null;
    if (power.cooldownRemaining > 0) return null;

    // Start cooldown
    power.cooldownRemaining = power.cooldownTicks;
    return power;
  }

  /**
   * Tick down all cooldowns for a player.
   */
  static updateCooldowns(player: PlayerState): void {
    for (const power of player.generalPowers) {
      if (power.cooldownRemaining > 0) {
        power.cooldownRemaining--;
      }
    }
  }
}
