// ============================================================
// Terrain Grid — heightmap queries, movement costs, cover
// Filled in during Phase 3
// ============================================================

import type { TerrainCell, TerrainType, Vec2 } from '../types.js';

export class TerrainGrid {
  private grid: TerrainCell[][];
  private width: number;
  private height: number;

  constructor(grid: TerrainCell[][], width: number, height: number) {
    this.grid = grid;
    this.width = width;
    this.height = height;
  }

  getCell(x: number, y: number): TerrainCell | null {
    const gx = Math.floor(x);
    const gy = Math.floor(y);
    if (gx < 0 || gx >= this.width || gy < 0 || gy >= this.height) return null;
    return this.grid[gy][gx];
  }

  getElevation(x: number, y: number): number {
    const cell = this.getCell(x, y);
    return cell?.elevation ?? 0;
  }

  getMoveCost(x: number, y: number): number {
    const cell = this.getCell(x, y);
    return cell?.moveCost ?? Infinity;
  }

  isPassable(x: number, y: number): boolean {
    return this.getMoveCost(x, y) < Infinity;
  }

  getTerrainType(x: number, y: number): TerrainType {
    const cell = this.getCell(x, y);
    return cell?.type ?? 'open';
  }

  getCover(x: number, y: number): number {
    const cell = this.getCell(x, y);
    return cell?.cover ?? 0;
  }

  hasConcealment(x: number, y: number): boolean {
    const cell = this.getCell(x, y);
    return cell?.concealment ?? false;
  }

  getWidth(): number { return this.width; }
  getHeight(): number { return this.height; }
}
