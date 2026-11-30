import React from 'react';
import { useGameStore } from '../stores/gameStore';

export function Minimap() {
  const snapshot = useGameStore((s) => s.snapshot);

  return (
    <div className="hud-panel w-48 h-48 relative overflow-hidden">
      {/* Minimap header */}
      <div className="absolute top-0 left-0 right-0 bg-war-bg/80 px-2 py-0.5 text-[10px] text-hud-dim tracking-widest z-10">
        TACTICAL MAP
      </div>

      {/* Minimap canvas - Phase 2 */}
      <div className="w-full h-full bg-war-bg flex items-center justify-center">
        <span className="text-xs text-hud-dim">PHASE 2</span>
      </div>

      {/* Border glow */}
      <div className="absolute inset-0 border border-vanguard/20 pointer-events-none" />
    </div>
  );
}
