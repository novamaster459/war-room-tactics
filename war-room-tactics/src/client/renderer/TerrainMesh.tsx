import React, { useMemo } from 'react';
import * as THREE from 'three';
import { useGameStore } from '../stores/gameStore';
import { CELL_SIZE } from '@core/sim/constants';

/**
 * Renders the 3D heightmap terrain.
 * Phase 2 adds PBR materials, terrain type coloring, buildings, etc.
 */
export function TerrainMesh() {
  const snapshot = useGameStore((s) => s.snapshot);

  const geometry = useMemo(() => {
    if (!snapshot?.terrain) return null;

    const width = snapshot.mapWidth;
    const height = snapshot.mapHeight;
    const geo = new THREE.PlaneGeometry(
      width * CELL_SIZE,
      height * CELL_SIZE,
      width - 1,
      height - 1
    );
    geo.rotateX(-Math.PI / 2);

    const positions = geo.attributes.position;
    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        const idx = y * width + x;
        const elevation = snapshot.terrain[y]?.[x]?.elevation ?? 0;
        positions.setY(idx, elevation * CELL_SIZE * 8); // scale elevation
      }
    }
    positions.needsUpdate = true;
    geo.computeVertexNormals();

    return geo;
  }, [snapshot?.terrain, snapshot?.mapWidth, snapshot?.mapHeight]);

  if (!geometry) {
    // Fallback flat plane
    return (
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[512, 512, 64, 64]} />
        <meshStandardMaterial color="#2A3A25" roughness={0.9} metalness={0.1} />
      </mesh>
    );
  }

  return (
    <mesh geometry={geometry} receiveShadow>
      <meshStandardMaterial
        color="#3A4A30"
        roughness={0.85}
        metalness={0.05}
        flatShading
      />
    </mesh>
  );
}
