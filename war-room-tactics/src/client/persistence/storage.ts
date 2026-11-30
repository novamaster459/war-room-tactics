import { get, set, del } from 'idb-keyval';
import type { WorldSnapshot } from '@core/sim/types';

const KEY_SAVE = 'wrt:save:current';
const KEY_SETTINGS = 'wrt:settings';
const KEY_STATS = 'wrt:stats';

export async function saveSkirmish(snapshot: WorldSnapshot): Promise<void> {
  await set(KEY_SAVE, { ts: Date.now(), snapshot });
}

export async function loadSkirmish(): Promise<WorldSnapshot | null> {
  const v = await get<{ ts: number; snapshot: WorldSnapshot }>(KEY_SAVE);
  return v?.snapshot ?? null;
}

export async function clearSkirmish(): Promise<void> {
  await del(KEY_SAVE);
}

export interface GameSettings {
  masterVolume: number;
  sfxVolume: number;
  musicVolume: number;
  graphics: 'low' | 'medium' | 'high' | 'ultra';
  shadows: boolean;
}

const DEFAULT_SETTINGS: GameSettings = {
  masterVolume: 0.8,
  sfxVolume: 1.0,
  musicVolume: 0.6,
  graphics: 'high',
  shadows: true,
};

export async function loadSettings(): Promise<GameSettings> {
  const v = await get<GameSettings>(KEY_SETTINGS);
  return { ...DEFAULT_SETTINGS, ...(v ?? {}) };
}

export async function saveSettings(s: GameSettings): Promise<void> {
  await set(KEY_SETTINGS, s);
}

export interface MatchStats {
  played: number;
  wins: number;
  losses: number;
  unitsDestroyed: number;
  nodesCaptured: number;
}

export async function loadStats(): Promise<MatchStats> {
  const v = await get<MatchStats>(KEY_STATS);
  return v ?? { played: 0, wins: 0, losses: 0, unitsDestroyed: 0, nodesCaptured: 0 };
}

export async function saveStats(s: MatchStats): Promise<void> {
  await set(KEY_STATS, s);
}

export async function recordMatch(result: 'win' | 'loss', destroyed: number, captured: number): Promise<void> {
  const s = await loadStats();
  s.played += 1;
  if (result === 'win') s.wins += 1; else s.losses += 1;
  s.unitsDestroyed += destroyed;
  s.nodesCaptured += captured;
  await saveStats(s);
}
