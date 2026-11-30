import { useEffect, useRef } from 'react';
import type { WorldSnapshot, PlayerCommand } from '@core/sim/types';

export interface AIControllerOptions {
  difficulty: 'skirmish' | 'veteran' | 'brutal';
  playerId: string;
  onCommands: (cmds: PlayerCommand[]) => void;
}

export function useAIController(snapshot: WorldSnapshot | null, opts: AIControllerOptions) {
  const workerRef = useRef<Worker | null>(null);
  const lastTickRef = useRef<number>(-1);

  useEffect(() => {
    const w = new Worker(new URL('./ai.worker.ts', import.meta.url), { type: 'module' });
    workerRef.current = w;
    w.onmessage = (e: MessageEvent<{ commands: PlayerCommand[] }>) => {
      opts.onCommands(e.data.commands);
    };
    return () => { w.terminate(); workerRef.current = null; };
  }, []);

  useEffect(() => {
    if (!snapshot || !workerRef.current) return;
    if (snapshot.tick === lastTickRef.current) return;
    lastTickRef.current = snapshot.tick;
    workerRef.current.postMessage({
      snapshot,
      playerId: opts.playerId,
      difficulty: opts.difficulty,
      tick: snapshot.tick,
    });
  }, [snapshot, opts.playerId, opts.difficulty]);
}
