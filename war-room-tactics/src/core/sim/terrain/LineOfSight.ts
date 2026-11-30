// ============================================================
// Line of Sight — Bresenham/raycast LoS over elevation grid
// Filled in during Phase 3
// ============================================================

import type { Vec2, Vec3 } from '../types.js';
import { TerrainGrid } from './TerrainGrid.js';

export class LineOfSight {
  /**
   * Check if there is clear line of sight from origin to target,
   * accounting for terrain elevation blocking.
   */
  static check(
    from: Vec3,
    to: Vec3,
    terrainGrid: TerrainGrid
  ): boolean {
    // Bresenham line walk checking elevation
    const dx = Math.abs(to.x - from.x);
    const dy = Math.abs(to.y - from.y);
    const steps = Math.max(Math.ceil(dx), Math.ceil(dy), 1);

    for (let i = 1; i < steps; i++) {
      const t = i / steps;
      const x = from.x + (to.x - from.x) * t;
      const y = from.y + (to.y - from.y) * t;
      const losHeight = from.z + (to.z - from.z) * t;
      const terrainElevation = terrainGrid.getElevation(x, y);

      if (terrainElevation > losHeight) {
        return false; // terrain blocks LoS
      }
    }
    return true;
  }

  /**
   * Get all visible cells from a position with a given vision range.
   */
  static getVisibleCells(
    from: Vec3,
    visionRange: number,
    terrainGrid: TerrainGrid
  ): Vec2[] {
    const visible: Vec2[] = [];
    const range = Math.ceil(visionRange);

    for (let dy = -range; dy <= range; dy++) {
      for (let dx = -range; dx <= range; dx++) {
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist > visionRange) continue;

        const tx = Math.floor(from.x) + dx;
        const ty = Math.floor(from.y) + dy;

        if (tx < 0 || tx >= terrainGrid.getWidth() || ty < 0 || ty >= terrainGrid.getHeight()) continue;

        const targetZ = terrainGrid.getElevation(tx, ty);
        if (this.check(from, { x: tx, y: ty, z: targetZ }, terrainGrid)) {
          visible.push({ x: tx, y: ty });
        }
      }
    }
    return visible;
  }
}
