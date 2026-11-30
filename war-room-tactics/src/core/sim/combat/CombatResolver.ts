// ============================================================
// Combat Resolver — handles damage calculation, flanking, LoS
// Filled in during Phase 3
// ============================================================

import type { Unit, Vec3 } from '../types.js';
import { FLANK_SIDE_MULTIPLIER, FLANK_REAR_MULTIPLIER, FLANK_ARC_DEGREES } from '../constants.js';

export class CombatResolver {
  /**
   * Calculate damage from attacker to defender, considering flanking angles.
   */
  calculateDamage(attacker: Unit, defender: Unit): number {
    const baseDamage = attacker.attackDamage;
    const flankMultiplier = this.getFlankMultiplier(attacker, defender);
    const armorReduction = Math.max(0, defender.armor - (attacker.type === 'tank' ? 3 : 0));
    return Math.max(1, Math.round((baseDamage * flankMultiplier) - armorReduction));
  }

  /**
   * Determine flanking bonus based on attack angle relative to defender facing.
   */
  getFlankMultiplier(attacker: Unit, defender: Unit): number {
    const attackAngle = Math.atan2(
      attacker.position.y - defender.position.y,
      attacker.position.x - defender.position.x
    );
    const relativeAngle = this.normalizeAngle(attackAngle - defender.facing);
    const absAngle = Math.abs(relativeAngle) * (180 / Math.PI);

    if (absAngle > 180 - FLANK_ARC_DEGREES / 2) {
      return FLANK_REAR_MULTIPLIER; // rear attack
    } else if (absAngle > 90 - FLANK_ARC_DEGREES / 2) {
      return FLANK_SIDE_MULTIPLIER; // side attack
    }
    return 1.0; // frontal attack
  }

  /**
   * Check if attacker has line of sight to target position.
   */
  hasLineOfSight(_from: Vec3, _to: Vec3, _terrainGrid: unknown): boolean {
    // Phase 3: Raycast through terrain elevation grid
    return true;
  }

  /**
   * Check if target is within weapon range, with elevation bonuses.
   */
  isInRange(attacker: Unit, target: Unit): boolean {
    const dx = target.position.x - attacker.position.x;
    const dy = target.position.y - attacker.position.y;
    const dist = Math.sqrt(dx * dx + dy * dy);
    return dist <= attacker.attackRange;
  }

  private normalizeAngle(angle: number): number {
    while (angle > Math.PI) angle -= 2 * Math.PI;
    while (angle < -Math.PI) angle += 2 * Math.PI;
    return angle;
  }
}
