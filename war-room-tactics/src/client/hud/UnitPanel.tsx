import React from 'react';
import { useGameStore } from '../stores/gameStore';
import type { Unit } from '@core/sim/types';

export function UnitPanel() {
  const snapshot = useGameStore((s) => s.snapshot);
  const selectedIds = useGameStore((s) => s.selectedUnitIds);

  if (!snapshot || selectedIds.size === 0) return null;

  const selectedUnits = snapshot.units.filter((u) => selectedIds.has(u.id));
  if (selectedUnits.length === 0) return null;

  return (
    <div className="hud-panel w-64 p-3">
      <div className="text-[10px] text-hud-dim tracking-widest mb-2">
        SELECTED — {selectedUnits.length} UNIT{selectedUnits.length !== 1 ? 'S' : ''}
      </div>

      {selectedUnits.length === 1 ? (
        <SingleUnitInfo unit={selectedUnits[0]} />
      ) : (
        <MultiUnitInfo units={selectedUnits} />
      )}
    </div>
  );
}

function SingleUnitInfo({ unit }: { unit: Unit }) {
  const hpPercent = Math.round((unit.hp / unit.maxHp) * 100);
  const hpColor = hpPercent > 50 ? 'text-hud-green' : hpPercent > 25 ? 'text-shadow' : 'text-syndicate';

  return (
    <div>
      <div className="text-sm font-semibold uppercase tracking-wider">
        {unit.type}
      </div>
      <div className="text-xs text-hud-dim mb-2">{unit.faction.replace('_', ' ')}</div>

      {/* HP Bar */}
      <div className="mb-2">
        <div className="flex justify-between text-[10px] mb-0.5">
          <span className="text-hud-dim">HP</span>
          <span className={hpColor}>{unit.hp}/{unit.maxHp}</span>
        </div>
        <div className="w-full h-1.5 bg-war-bg rounded-full overflow-hidden">
          <div
            className="h-full transition-all duration-200"
            style={{
              width: `${hpPercent}%`,
              backgroundColor: hpPercent > 50 ? '#00FF88' : hpPercent > 25 ? '#FFB800' : '#FF2A4B',
            }}
          />
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 gap-1 text-[10px]">
        <Stat label="DMG" value={unit.attackDamage} />
        <Stat label="RNG" value={unit.attackRange} />
        <Stat label="ARM" value={unit.armor} />
        <Stat label="SPD" value={unit.speed.toFixed(1)} />
      </div>

      <div className="mt-2 text-[10px] text-hud-dim">
        STATUS: <span className="text-vanguard uppercase">{unit.status}</span>
      </div>
    </div>
  );
}

function MultiUnitInfo({ units }: { units: Unit[] }) {
  const typeCounts: Record<string, number> = {};
  for (const u of units) {
    typeCounts[u.type] = (typeCounts[u.type] ?? 0) + 1;
  }

  return (
    <div className="grid grid-cols-2 gap-1">
      {Object.entries(typeCounts).map(([type, count]) => (
        <div key={type} className="text-xs flex justify-between">
          <span className="uppercase text-hud-dim">{type}</span>
          <span className="text-vanguard font-mono">×{count}</span>
        </div>
      ))}
    </div>
  );
}

function Stat({ label, value }: { label: string; value: number | string }) {
  return (
    <div className="flex justify-between">
      <span className="text-hud-dim">{label}</span>
      <span className="text-white font-mono">{value}</span>
    </div>
  );
}
