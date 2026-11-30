import React from 'react';
import * as THREE from 'three';
import { useGameStore } from '../stores/gameStore';
import { CELL_SIZE } from '@core/sim/constants';
import type { Unit } from '@core/sim/types';

/**
 * Renders all units as placeholder 3D boxes.
 * Phase 2 replaces with procedural stylized military meshes.
 */
export function UnitRenderer() {
  const snapshot = useGameStore((s) => s.snapshot);
  const selectedIds = useGameStore((s) => s.selectedUnitIds);

  if (!snapshot) return null;

  return (
    <group>
      {snapshot.units.map((unit) => (
        <UnitMesh key={unit.id} unit={unit} selected={selectedIds.has(unit.id)} />
      ))}
    </group>
  );
}

function UnitMesh({ unit, selected }: { unit: Unit; selected: boolean }) {
  const factionColors: Record<string, string> = {
    vanguard: '#00F0FF',
    iron_syndicate: '#FF2A4B',
    shadow_cell: '#FFB800',
  };

  const unitScales: Record<string, [number, number, number]> = {
    infantry: [0.3, 0.5, 0.3],
    recon: [0.6, 0.4, 1.0],
    tank: [0.8, 0.5, 1.2],
    artillery: [0.7, 0.6, 1.4],
    helicopter: [0.6, 0.3, 0.8],
  };

  const color = factionColors[unit.faction] ?? '#ffffff';
  const scale = unitScales[unit.type] ?? [0.5, 0.5, 0.5];
  const isAir = unit.type === 'helicopter';

  return (
    <group
      position={[
        unit.position.x * CELL_SIZE,
        unit.position.z * CELL_SIZE * 8 + (isAir ? 8 : scale[1] * CELL_SIZE * 0.5),
        unit.position.y * CELL_SIZE,
      ]}
      rotation={[0, -unit.facing, 0]}
    >
      {/* Hull */}
      <mesh castShadow>
        <boxGeometry args={[scale[0] * CELL_SIZE, scale[1] * CELL_SIZE, scale[2] * CELL_SIZE]} />
        <meshStandardMaterial
          color={unit.hp > 0 ? '#4A5A4A' : '#2A2A2A'}
          roughness={0.6}
          metalness={0.4}
        />
      </mesh>

      {/* Turret (for tanks and recon) */}
      {(unit.type === 'tank' || unit.type === 'recon') && (
        <group rotation={[0, unit.turretFacing - unit.facing, 0]}>
          <mesh position={[0, scale[1] * CELL_SIZE * 0.5, 0]} castShadow>
            <boxGeometry args={[scale[0] * CELL_SIZE * 0.6, scale[1] * CELL_SIZE * 0.4, scale[2] * CELL_SIZE * 0.4]} />
            <meshStandardMaterial color="#3A4A3A" roughness={0.5} metalness={0.5} />
          </mesh>
          {/* Barrel */}
          <mesh position={[0, scale[1] * CELL_SIZE * 0.5, scale[2] * CELL_SIZE * 0.5]} castShadow>
            <cylinderGeometry args={[0.08, 0.08, scale[2] * CELL_SIZE * 0.6, 6]} />
            <meshStandardMaterial color="#2A2A2A" roughness={0.3} metalness={0.7} />
          </mesh>
        </group>
      )}

      {/* Selection ring */}
      {selected && (
        <mesh position={[0, 0.1, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[scale[2] * CELL_SIZE * 0.6, scale[2] * CELL_SIZE * 0.7, 32]} />
          <meshBasicMaterial color={color} transparent opacity={0.8} side={THREE.DoubleSide} />
        </mesh>
      )}

      {/* Health bar */}
      <group position={[0, scale[1] * CELL_SIZE + 1, 0]}>
        {/* Background */}
        <mesh>
          <planeGeometry args={[2, 0.2]} />
          <meshBasicMaterial color="#1a1a1a" transparent opacity={0.8} />
        </mesh>
        {/* Health fill */}
        <mesh position={[(unit.hp / unit.maxHp - 1) * 1, 0, 0.01]}>
          <planeGeometry args={[2 * (unit.hp / unit.maxHp), 0.15]} />
          <meshBasicMaterial
            color={unit.hp / unit.maxHp > 0.5 ? '#00FF88' : unit.hp / unit.maxHp > 0.25 ? '#FFB800' : '#FF2A4B'}
          />
        </mesh>
      </group>
    </group>
  );
}
