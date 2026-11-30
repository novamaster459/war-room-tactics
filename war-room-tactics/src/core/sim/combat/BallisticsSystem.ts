// ============================================================
// Ballistics System — projectile flight, hit detection
// Filled in during Phase 3
// ============================================================

import type { Projectile, Unit, Vec3 } from '../types.js';

export class BallisticsSystem {
  /**
   * Create a new projectile from attacker to target.
   */
  createProjectile(
    id: string,
    attacker: Unit,
    targetPos: Vec3,
    targetUnitId: string | null
  ): Projectile {
    return {
      id,
      owner: attacker.owner,
      origin: { ...attacker.position },
      target: { ...targetPos },
      targetUnitId,
      damage: attacker.attackDamage,
      speed: attacker.type === 'artillery' ? 8 : 15,
      position: { ...attacker.position },
      alive: true,
      armorPiercing: attacker.type === 'tank',
    };
  }

  /**
   * Advance a projectile one tick toward its target.
   * Returns true if it has reached/hit.
   */
  updateProjectile(projectile: Projectile): boolean {
    const dx = projectile.target.x - projectile.position.x;
    const dy = projectile.target.y - projectile.position.y;
    const dz = projectile.target.z - projectile.position.z;
    const dist = Math.sqrt(dx * dx + dy * dy + dz * dz);

    if (dist < projectile.speed * 0.05) {
      projectile.position = { ...projectile.target };
      projectile.alive = false;
      return true; // hit
    }

    const step = projectile.speed * 0.05;
    projectile.position.x += (dx / dist) * step;
    projectile.position.y += (dy / dist) * step;
    projectile.position.z += (dz / dist) * step;
    return false;
  }
}
