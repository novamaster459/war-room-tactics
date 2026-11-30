import React, { useState } from 'react';
import { useUIStore } from '../stores/uiStore';
import { useGameStore } from '../stores/gameStore';
import type { Faction, AIDifficulty, PlayerId } from '@core/sim/types';

export function SkirmishSetup() {
  const setScreen = useUIStore((s) => s.setScreen);
  const startGame = useGameStore((s) => s.startGame);
  const [faction, setFaction] = useState<Faction>('vanguard');
  const [difficulty, setDifficulty] = useState<AIDifficulty>('veteran');

  const factions: { id: Faction; name: string; desc: string; color: string }[] = [
    { id: 'vanguard', name: 'VANGUARD COALITION', desc: 'Precision • Drones • Railguns', color: 'vanguard' },
    { id: 'iron_syndicate', name: 'IRON SYNDICATE', desc: 'Heavy Armor • Artillery • Firepower', color: 'syndicate' },
    { id: 'shadow_cell', name: 'SHADOW CELL', desc: 'Stealth • Speed • Guerrilla', color: 'shadow' },
  ];

  const difficulties: { id: AIDifficulty; name: string; desc: string }[] = [
    { id: 'skirmish', name: 'SKIRMISH', desc: 'Learning the ropes' },
    { id: 'veteran', name: 'VETERAN', desc: 'Experienced commander' },
    { id: 'brutal', name: 'BRUTAL', desc: 'No mercy' },
  ];

  const handleStart = () => {
    startGame(0 as PlayerId, faction, false);
    setScreen('game');
  };

  return (
    <div className="w-full h-full flex flex-col items-center justify-center relative">
      <div className="scanline-overlay" />

      <div className="relative z-10 w-full max-w-2xl px-8">
        <button
          onClick={() => setScreen('main_menu')}
          className="mb-6 text-sm text-hud-dim hover:text-vanguard transition-colors"
        >
          ← BACK TO MENU
        </button>

        <h2 className="text-3xl font-bold tracking-wider mb-8">SKIRMISH SETUP</h2>

        {/* Faction Selection */}
        <div className="mb-8">
          <h3 className="text-sm text-hud-dim tracking-widest mb-3">SELECT FACTION</h3>
          <div className="grid grid-cols-3 gap-3">
            {factions.map((f) => (
              <button
                key={f.id}
                onClick={() => setFaction(f.id)}
                className={`
                  hud-panel p-4 text-left transition-all duration-200 cursor-pointer
                  ${faction === f.id
                    ? `border-${f.color} shadow-holo`
                    : `border-war-border hover:border-${f.color}/50`
                  }
                `}
              >
                <div className={`text-sm font-semibold text-${f.color}`}>{f.name}</div>
                <div className="text-xs text-hud-dim mt-1">{f.desc}</div>
              </button>
            ))}
          </div>
        </div>

        {/* Difficulty Selection */}
        <div className="mb-8">
          <h3 className="text-sm text-hud-dim tracking-widest mb-3">AI DIFFICULTY</h3>
          <div className="flex gap-3">
            {difficulties.map((d) => (
              <button
                key={d.id}
                onClick={() => setDifficulty(d.id)}
                className={`
                  hud-panel px-6 py-3 flex-1 text-center transition-all duration-200 cursor-pointer
                  ${difficulty === d.id
                    ? 'border-vanguard shadow-holo'
                    : 'border-war-border hover:border-vanguard/50'
                  }
                `}
              >
                <div className="text-sm font-semibold">{d.name}</div>
                <div className="text-xs text-hud-dim mt-1">{d.desc}</div>
              </button>
            ))}
          </div>
        </div>

        {/* Launch Button */}
        <button
          onClick={handleStart}
          className="w-full hud-panel border-vanguard py-4 text-center text-lg font-bold tracking-widest
                     hover:bg-vanguard/10 hover:shadow-holo transition-all duration-200 cursor-pointer"
        >
          ⚡ DEPLOY FORCES
        </button>
      </div>
    </div>
  );
}
