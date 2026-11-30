// AI Web Worker — Utility/GOAP-style commander (tick-throttled)
// Runs off the main thread to avoid blocking render/sim.

import type { WorldSnapshot, PlayerCommand } from '@core/sim/types';

export interface AITickInput {
  snapshot: WorldSnapshot;
  playerId: string;
  difficulty: 'skirmish' | 'veteran' | 'brutal';
  tick: number;
}

export interface AIOutput {
  commands: PlayerCommand[];
}

const DIFFICULTY_MULTIPLIER: Record<AITickInput['difficulty'], number> = {
  skirmish: 0.6,
  veteran: 1.0,
  brutal: 1.4,
};

self.onmessage = (e: MessageEvent<AITickInput>) => {
  const { snapshot, playerId, difficulty, tick } = e.data;
  const mult = DIFFICULTY_MULTIPLIER[difficulty];
  const commands: PlayerCommand[] = [];

  const myUnits = snapshot.units.filter((u) => u.owner === playerId && u.health > 0);
  const enemies = snapshot.units.filter((u) => u.owner !== playerId && u.health > 0);
  const nodes = snapshot.supplyNodes ?? [];

  // 1. Capture nearest uncaptured supply node
  for (const node of nodes) {
    if (node.owner === playerId) continue;
    const capturers = myUnits.filter((u) => u.type === 'infantry');
    if (capturers.length === 0) continue;
    // pick closest
    let best: any = null;
    let bestD = Infinity;
    for (const u of capturers) {
      const d = Math.hypot(u.position.x - node.position.x, u.position.z - node.position.z);
      if (d < bestD) { bestD = d; best = u; }
    }
    if (best && bestD > 1.5) {
      commands.push({ type: 'move', unitIds: [best.id], target: node.position, tick });
    }
  }

  // 2. Combat: each unit attacks nearest enemy within range, else move toward
  for (const u of myUnits) {
    if (enemies.length === 0) continue;
    let nearest: any = null;
    let nd = Infinity;
    for (const en of enemies) {
      const d = Math.hypot(u.position.x - en.position.x, u.position.z - en.position.z);
      if (d < nd) { nd = d; nearest = en; }
    }
    if (!nearest) continue;
    const range = (u.range ?? 8) * mult;
    if (nd <= range) {
      commands.push({ type: 'attack', unitIds: [u.id], targetId: nearest.id, tick });
    } else {
      // flank: offset approach angle based on difficulty
      const dx = nearest.position.x - u.position.x;
      const dz = nearest.position.z - u.position.z;
      const len = Math.hypot(dx, dz) || 1;
      const flank = difficulty === 'brutal' ? 0.3 : 0;
      const tx = nearest.position.x - (dx / len) * Math.min(6, nd - range) + flank * dz / len * 4;
      const tz = nearest.position.z - (dz / len) * Math.min(6, nd - range) - flank * dx / len * 4;
      commands.push({ type: 'move', unitIds: [u.id], target: { x: tx, y: 0, z: tz }, tick });
    }
  }

  // 3. General powers when XP threshold met
  const playerState = (snapshot.players ?? []).find((p: any) => p.id === playerId);
  const xp = playerState?.xp ?? 0;
  if (difficulty !== 'skirmish' && xp > 50 && enemies.length > 0) {
    const target = enemies[Math.floor(Math.random() * enemies.length)];
    commands.push({ type: 'generalPower', power: 'airstrike', target: target.position, tick });
  }

  (self as any).postMessage({ commands } as AIOutput);
};
