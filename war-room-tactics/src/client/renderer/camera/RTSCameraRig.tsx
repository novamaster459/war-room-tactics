import React, { useRef, useEffect } from 'react';
import { useThree, useFrame } from '@react-three/fiber';
import * as THREE from 'three';

/**
 * RTS Camera Controller
 * - WASD / Arrow keys: Pan
 * - Mouse wheel: Zoom (with dynamic tilt)
 * - Middle mouse: Orbit
 * - Edge-of-screen panning
 * Phase 2 adds touch gestures
 */
export function RTSCameraRig() {
  const { camera, gl } = useThree();
  const target = useRef(new THREE.Vector3(64 * 4, 0, 64 * 4)); // center of 128-cell map
  const zoom = useRef(1);
  const keys = useRef(new Set<string>());
  const isMiddleMouse = useRef(false);
  const lastMouse = useRef({ x: 0, y: 0 });

  const PAN_SPEED = 2;
  const ZOOM_SPEED = 0.1;
  const MIN_ZOOM = 0.3;
  const MAX_ZOOM = 3;
  const EDGE_PAN_ZONE = 30; // pixels from edge

  useEffect(() => {
    const canvas = gl.domElement;

    const onKeyDown = (e: KeyboardEvent) => keys.current.add(e.key.toLowerCase());
    const onKeyUp = (e: KeyboardEvent) => keys.current.delete(e.key.toLowerCase());

    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      zoom.current = Math.max(MIN_ZOOM, Math.min(MAX_ZOOM, zoom.current + e.deltaY * 0.001));
    };

    const onMouseDown = (e: MouseEvent) => {
      if (e.button === 1) {
        isMiddleMouse.current = true;
        lastMouse.current = { x: e.clientX, y: e.clientY };
      }
    };

    const onMouseUp = (e: MouseEvent) => {
      if (e.button === 1) isMiddleMouse.current = false;
    };

    const onMouseMove = (e: MouseEvent) => {
      lastMouse.current = { x: e.clientX, y: e.clientY };
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    canvas.addEventListener('wheel', onWheel, { passive: false });
    canvas.addEventListener('mousedown', onMouseDown);
    canvas.addEventListener('mouseup', onMouseUp);
    canvas.addEventListener('mousemove', onMouseMove);

    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      canvas.removeEventListener('wheel', onWheel);
      canvas.removeEventListener('mousedown', onMouseDown);
      canvas.removeEventListener('mouseup', onMouseUp);
      canvas.removeEventListener('mousemove', onMouseMove);
    };
  }, [gl]);

  useFrame(() => {
    const panDelta = new THREE.Vector3();

    // WASD panning
    if (keys.current.has('w') || keys.current.has('arrowup')) panDelta.z -= PAN_SPEED;
    if (keys.current.has('s') || keys.current.has('arrowdown')) panDelta.z += PAN_SPEED;
    if (keys.current.has('a') || keys.current.has('arrowleft')) panDelta.x -= PAN_SPEED;
    if (keys.current.has('d') || keys.current.has('arrowright')) panDelta.x += PAN_SPEED;

    // Edge panning
    const { innerWidth, innerHeight } = window;
    const { x: mx, y: my } = lastMouse.current;
    if (mx < EDGE_PAN_ZONE) panDelta.x -= PAN_SPEED * 0.5;
    if (mx > innerWidth - EDGE_PAN_ZONE) panDelta.x += PAN_SPEED * 0.5;
    if (my < EDGE_PAN_ZONE) panDelta.z -= PAN_SPEED * 0.5;
    if (my > innerHeight - EDGE_PAN_ZONE) panDelta.z += PAN_SPEED * 0.5;

    target.current.add(panDelta);

    // Dynamic zoom → tilt: high zoom = steep angle, low zoom = more top-down
    const zoomFactor = zoom.current;
    const height = 40 + zoomFactor * 60; // 40–100 units high
    const tiltAngle = 0.6 + zoomFactor * 0.4; // 0.6–1.0 radians from forward

    const offset = new THREE.Vector3(
      0,
      height,
      height * Math.tan(tiltAngle) * 0.6
    );

    camera.position.lerp(target.current.clone().add(offset), 0.1);
    camera.lookAt(target.current);
  });

  return null;
}
