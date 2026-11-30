import React, { useState, useCallback } from 'react';

interface SelectionBoxProps {
  onSelectionComplete: (rect: { x1: number; y1: number; x2: number; y2: number }) => void;
}

/**
 * Drag-box selection overlay.
 * Phase 2: Integrate with 3D raycasting for unit selection.
 */
export function SelectionBox({ onSelectionComplete }: SelectionBoxProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [start, setStart] = useState({ x: 0, y: 0 });
  const [current, setCurrent] = useState({ x: 0, y: 0 });

  const handleMouseDown = useCallback((e: React.MouseEvent) => {
    if (e.button !== 0) return; // left click only
    setIsDragging(true);
    setStart({ x: e.clientX, y: e.clientY });
    setCurrent({ x: e.clientX, y: e.clientY });
  }, []);

  const handleMouseMove = useCallback((e: React.MouseEvent) => {
    if (!isDragging) return;
    setCurrent({ x: e.clientX, y: e.clientY });
  }, [isDragging]);

  const handleMouseUp = useCallback((e: React.MouseEvent) => {
    if (!isDragging) return;
    setIsDragging(false);
    const rect = {
      x1: Math.min(start.x, e.clientX),
      y1: Math.min(start.y, e.clientY),
      x2: Math.max(start.x, e.clientX),
      y2: Math.max(start.y, e.clientY),
    };
    // Only trigger if box is large enough (not a simple click)
    if (Math.abs(rect.x2 - rect.x1) > 5 || Math.abs(rect.y2 - rect.y1) > 5) {
      onSelectionComplete(rect);
    }
  }, [isDragging, start, onSelectionComplete]);

  return (
    <div
      className="absolute inset-0 z-30"
      onMouseDown={handleMouseDown}
      onMouseMove={handleMouseMove}
      onMouseUp={handleMouseUp}
    >
      {isDragging && (
        <div
          className="selection-box"
          style={{
            left: Math.min(start.x, current.x),
            top: Math.min(start.y, current.y),
            width: Math.abs(current.x - start.x),
            height: Math.abs(current.y - start.y),
          }}
        />
      )}
    </div>
  );
}
