import React, { useEffect, useRef } from 'react';
import { Canvas } from '@react-three/fiber';
import { BattlefieldCanvas } from '../renderer/BattlefieldCanvas';
import { HUD } from '../hud/HUD';
import { useGameStore } from '../stores/gameStore';
import { useUIStore } from '../stores/uiStore';
import { SimulationEngine } from '@core/sim/SimulationEngine';
import type { MatchConfig, MapDefinition, PlayerId } from '@core/sim/types';
import { TICK_RATE, TICK_INTERVAL_MS, DEFAULT_MAP_WIDTH, DEFAULT_MAP_HEIGHT } from '@core/sim/constants';

// Placeholder map for Phase 1 — proper terrain generation in Phase 2
function createPlaceholderMap(): MapDefinition {
  const width = DEFAULT_MAP_WIDTH;
  const height = DEFAULT_MAP_HEIGHT;
  const heightmap: number[][] = [];
  const terrainTypes: Array<Array<'open' | 'forest' | 'hill' | 'road'>> = [];

  for (let y = 0; y < height; y++) {
    heightmap[y] = [];
    terrainTypes[y] = [];
    for (let x = 0; x < width; x++) {
      // Simple procedural heightmap with hills
      const nx = x / width - 0.5;
      const ny = y / height - 0.5;
      heightmap[y][x] = Math.max(0, 0.3 + 0.3 * Math.sin(nx * 10) * Math.cos(ny * 10));
      terrainTypes[y][x] = 'open';
    }
  }

  return {
    id: 'default',
    name: 'Training Grounds',
    width,
    height,
    heightmap,
    terrainTypes,
    buildings: [],
    supplyNodes: [
      { id: 'supply_1', position: { x: 32, y: 32, z: 0 }, gridCell: { x: 32, y: 32 }, type: 'depot', incomeRate: 2, hp: 500, maxHp: 500, maxOccupants: 0, firingPorts: 0 },
      { id: 'supply_2', position: { x: 96, y: 96, z: 0 }, gridCell: { x: 96, y: 96 }, type: 'depot', incomeRate: 2, hp: 500, maxHp: 500, maxOccupants: 0, firingPorts: 0 },
      { id: 'derrick_1', position: { x: 64, y: 64, z: 0 }, gridCell: { x: 64, y: 64 }, type: 'derrick', incomeRate: 5, hp: 300, maxHp: 300, maxOccupants: 0, firingPorts: 0 },
    ],
    spawnPoints: [
      { x: 16, y: 16 },
      { x: 112, y: 112 },
      { x: 16, y: 112 },
      { x: 112, y: 16 },
    ],
  };
}

export function GameScreen() {
  const setScreen = useUIStore((s) => s.setScreen);
  const { isPlaying, localPlayerId, localFaction, setSnapshot } = useGameStore();
  const simRef = useRef<SimulationEngine | null>(null);
  const tickIntervalRef = useRef<number | null>(null);

  useEffect(() => {
    if (!isPlaying) return;

    // Initialize simulation
    const sim = new SimulationEngine();
    simRef.current = sim;

    const map = createPlaceholderMap();
    const config: MatchConfig = {
      mapId: map.id,
      players: [
        { id: 0 as PlayerId, faction: localFaction, isAI: false },
        { id: 1 as PlayerId, faction: 'iron_syndicate', isAI: true, aiDifficulty: 'veteran' },
      ],
      startingSupplies: 2000,
      tickRate: TICK_RATE,
    };

    const initialSnapshot = sim.initialize(config, map);
    setSnapshot(initialSnapshot);

    // AI commander (Web Worker)
    const aiWorker = new Worker(new URL('../ai/ai.worker.ts', import.meta.url), { type: 'module' });
    aiWorker.onmessage = (e: MessageEvent<{ commands: any[] }>) => {
      if (e.data?.commands?.length) sim.enqueueCommands(e.data.commands);
    };

    // Start tick loop
    tickIntervalRef.current = window.setInterval(() => {
      // Flush player commands into simulation
      const commands = useGameStore.getState().flushCommands();
      sim.enqueueCommands(commands);

      // Advance simulation
      const snapshot = sim.update();
      setSnapshot(snapshot);

      // Feed AI worker
      aiWorker.postMessage({ snapshot, playerId: 1, difficulty: 'veteran', tick: snapshot.tick });
    }, TICK_INTERVAL_MS);

    // (worker terminated in effect cleanup)

    return () => {
      if (tickIntervalRef.current !== null) {
        clearInterval(tickIntervalRef.current);
      }
      aiWorker.terminate();
    };
  }, [isPlaying]);

  const handleExit = () => {
    if (tickIntervalRef.current !== null) {
      clearInterval(tickIntervalRef.current);
    }
    useGameStore.getState().endGame();
    setScreen('main_menu');
  };

  return (
    <div className="w-full h-full relative">
      {/* 3D Canvas */}
      <Canvas
        shadows
        gl={{
          antialias: true,
          alpha: false,
          powerPreference: 'high-performance',
        }}
        camera={{ position: [64, 80, 64], fov: 50 }}
        style={{ position: 'absolute', inset: 0 }}
      >
        <BattlefieldCanvas />
      </Canvas>

      {/* HUD Overlay */}
      <HUD onExit={handleExit} />

      {/* Scanline overlay */}
      <div className="scanline-overlay" />
    </div>
  );
}
