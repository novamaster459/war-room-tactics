import React from 'react';
import { useGameStore } from '../stores/gameStore';
import type { GeneralPower } from '@core/sim/types';
import { TICK_RATE } from '@core/sim/constants';

export function GeneralPowersBar() {
  const snapshot = useGameStore((s) => s.snapshot);
  const localPlayerId = useGameStore((s) => s.localPlayerId);

  const player = snapshot?.players.find((p) => p.id === localPlayerId);
  if (!player || player.generalPowers.length === 0) return null;

  return (
    <div className="hud-panel px-3 py-2 flex gap-2 items-center">
      <span className="text-[10px] text-hud-dim tracking-widest mr-2">POWERS</span>
      {player.generalPowers.map((power) => (
        <PowerButton key={power.type} power={power} />
      ))}
    </div>
  );
}

function PowerButton({ power }: { power: GeneralPower }) {
  const cooldownSec = Math.ceil(power.cooldownRemaining / TICK_RATE);
  const isReady = power.unlocked && power.cooldownRemaining === 0;
  const isOnCooldown = power.unlocked && power.cooldownRemaining > 0;

  return (
    <button
      disabled={!isReady}
      className={`
        relative w-12 h-12 rounded border text-center transition-all duration-200
        ${!power.unlocked
          ? 'border-war-border opacity-30 cursor-not-allowed'
          : isOnCooldown
            ? 'border-shadow/50 cursor-not-allowed'
            : 'border-vanguard cursor-pointer hover:bg-vanguard/10 hover:shadow-holo'
        }
      `}
      title={`${power.name}: ${power.description}`}
    >
      <div className="text-[10px] font-mono leading-tight mt-1">
        {power.type.split('_').map(w => w[0]).join('').toUpperCase()}
      </div>
      {isOnCooldown && (
        <div className="absolute inset-0 flex items-center justify-center bg-war-bg/60 text-shadow text-xs font-mono">
          {cooldownSec}s
        </div>
      )}
      {!power.unlocked && (
        <div className="absolute inset-0 flex items-center justify-center text-[8px] text-hud-dim">
          🔒
        </div>
      )}
    </button>
  );
}
