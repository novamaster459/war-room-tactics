import React from 'react';
import { Minimap } from './Minimap';
import { UnitPanel } from './UnitPanel';
import { ResourceBar } from './ResourceBar';
import { GeneralPowersBar } from './GeneralPowersBar';
import { useGameStore } from '../stores/gameStore';

export function HUD({ onExit }: { onExit: () => void }) {
  const snapshot = useGameStore((s) => s.snapshot);

  return (
    <div className="absolute inset-0 pointer-events-none z-40 flex flex-col">
      {/* Top Bar */}
      <div className="flex justify-between items-start p-3 pointer-events-auto">
        <ResourceBar />
        <div className="flex gap-2">
          <div className="hud-panel px-3 py-1 font-mono text-xs text-hud-dim">
            TICK: {snapshot?.tick ?? 0}
          </div>
          <button
            onClick={onExit}
            className="hud-panel px-3 py-1 text-xs text-syndicate hover:bg-syndicate/10 transition-colors cursor-pointer"
          >
            ✕ EXIT
          </button>
        </div>
      </div>

      {/* Spacer */}
      <div className="flex-1" />

      {/* Bottom Bar */}
      <div className="flex justify-between items-end p-3 pointer-events-auto">
        {/* Minimap (bottom-left) */}
        <Minimap />

        {/* General Powers (bottom-center) */}
        <GeneralPowersBar />

        {/* Selected Unit Panel (bottom-right) */}
        <UnitPanel />
      </div>
    </div>
  );
}
