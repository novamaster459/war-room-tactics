import React from 'react';
import { useGameStore } from '../stores/gameStore';

export function ResourceBar() {
  const snapshot = useGameStore((s) => s.snapshot);
  const localPlayerId = useGameStore((s) => s.localPlayerId);

  const player = snapshot?.players.find((p) => p.id === localPlayerId);
  if (!player) return null;

  return (
    <div className="hud-panel px-4 py-2 flex gap-6 items-center">
      {/* Supplies */}
      <div className="flex items-center gap-2">
        <span className="text-hud-green text-lg">$</span>
        <div>
          <div className="text-xs text-hud-dim tracking-widest">SUPPLIES</div>
          <div className="text-lg font-mono font-bold text-hud-green">
            {Math.floor(player.supplies).toLocaleString()}
          </div>
        </div>
      </div>

      {/* Divider */}
      <div className="w-px h-8 bg-war-border" />

      {/* XP */}
      <div className="flex items-center gap-2">
        <span className="text-vanguard text-lg">★</span>
        <div>
          <div className="text-xs text-hud-dim tracking-widest">XP</div>
          <div className="text-lg font-mono font-bold text-vanguard">
            {player.totalXp}
          </div>
        </div>
      </div>

      {/* Divider */}
      <div className="w-px h-8 bg-war-border" />

      {/* K/D */}
      <div>
        <div className="text-xs text-hud-dim tracking-widest">K / D</div>
        <div className="text-sm font-mono">
          <span className="text-hud-green">{player.unitsKilled}</span>
          <span className="text-hud-dim"> / </span>
          <span className="text-syndicate">{player.unitsLost}</span>
        </div>
      </div>
    </div>
  );
}
