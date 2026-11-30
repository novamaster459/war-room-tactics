// ============================================================
// A* Pathfinding on the terrain grid
// Filled in with optimizations in Phase 3
// ============================================================

import type { Vec2 } from '../types.js';
import { TerrainGrid } from '../terrain/TerrainGrid.js';

interface AStarNode {
  x: number;
  y: number;
  g: number;
  h: number;
  f: number;
  parent: AStarNode | null;
}

export class AStar {
  /**
   * Find a path from start to goal on the terrain grid.
   * Returns array of waypoints, or empty array if no path exists.
   */
  static findPath(
    start: Vec2,
    goal: Vec2,
    terrainGrid: TerrainGrid,
    maxIterations: number = 1000
  ): Vec2[] {
    const startX = Math.floor(start.x);
    const startY = Math.floor(start.y);
    const goalX = Math.floor(goal.x);
    const goalY = Math.floor(goal.y);

    if (!terrainGrid.isPassable(goalX, goalY)) return [];

    const openSet: AStarNode[] = [];
    const closedSet = new Set<string>();
    const key = (x: number, y: number) => `${x},${y}`;

    const startNode: AStarNode = {
      x: startX, y: startY,
      g: 0,
      h: this.heuristic(startX, startY, goalX, goalY),
      f: 0,
      parent: null,
    };
    startNode.f = startNode.g + startNode.h;
    openSet.push(startNode);

    let iterations = 0;

    while (openSet.length > 0 && iterations < maxIterations) {
      iterations++;

      // Find lowest f score
      openSet.sort((a, b) => a.f - b.f);
      const current = openSet.shift()!;

      if (current.x === goalX && current.y === goalY) {
        return this.reconstructPath(current);
      }

      closedSet.add(key(current.x, current.y));

      // Check 8 neighbors
      const neighbors = [
        [-1, -1], [0, -1], [1, -1],
        [-1, 0],           [1, 0],
        [-1, 1],  [0, 1],  [1, 1],
      ];

      for (const [dx, dy] of neighbors) {
        const nx = current.x + dx;
        const ny = current.y + dy;

        if (closedSet.has(key(nx, ny))) continue;
        if (!terrainGrid.isPassable(nx, ny)) continue;

        const moveCost = terrainGrid.getMoveCost(nx, ny);
        const diagPenalty = (dx !== 0 && dy !== 0) ? 1.414 : 1.0;
        const g = current.g + moveCost * diagPenalty;

        const existing = openSet.find(n => n.x === nx && n.y === ny);
        if (existing && g >= existing.g) continue;

        const h = this.heuristic(nx, ny, goalX, goalY);
        const node: AStarNode = { x: nx, y: ny, g, h, f: g + h, parent: current };

        if (existing) {
          existing.g = g;
          existing.f = g + h;
          existing.parent = current;
        } else {
          openSet.push(node);
        }
      }
    }

    return []; // no path found
  }

  private static heuristic(x1: number, y1: number, x2: number, y2: number): number {
    // Octile distance
    const dx = Math.abs(x1 - x2);
    const dy = Math.abs(y1 - y2);
    return Math.max(dx, dy) + (Math.SQRT2 - 1) * Math.min(dx, dy);
  }

  private static reconstructPath(node: AStarNode): Vec2[] {
    const path: Vec2[] = [];
    let current: AStarNode | null = node;
    while (current) {
      path.unshift({ x: current.x + 0.5, y: current.y + 0.5 });
      current = current.parent;
    }
    return path;
  }
}
