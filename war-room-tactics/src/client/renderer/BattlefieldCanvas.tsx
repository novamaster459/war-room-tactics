import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { TerrainMesh } from './TerrainMesh';
import { UnitRenderer } from './UnitRenderer';
import { RTSCameraRig } from './camera/RTSCameraRig';
import { PostProcessingEffects } from './effects/PostProcessing';
import { useGameStore } from '../stores/gameStore';

export function BattlefieldCanvas() {
  return (
    <>
      {/* Lighting */}
      <ambientLight intensity={0.3} color="#8899bb" />
      <directionalLight
        position={[100, 150, 80]}
        intensity={1.2}
        color="#fff5e0"
        castShadow
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
        shadow-camera-far={300}
        shadow-camera-left={-100}
        shadow-camera-right={100}
        shadow-camera-top={100}
        shadow-camera-bottom={-100}
        shadow-bias={-0.001}
      />
      <hemisphereLight
        args={['#87CEEB', '#3A5A2A', 0.4]}
      />

      {/* Fog */}
      <fog attach="fog" args={['#0B0F17', 100, 250]} />

      {/* Camera Controller */}
      <RTSCameraRig />

      {/* Terrain */}
      <TerrainMesh />

      {/* Units */}
      <UnitRenderer />

      {/* Post-Processing */}
      <PostProcessingEffects />
    </>
  );
}
