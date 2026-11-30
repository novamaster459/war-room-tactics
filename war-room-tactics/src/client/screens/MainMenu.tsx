import React from 'react';
import { useUIStore } from '../stores/uiStore';

export function MainMenu() {
  const setScreen = useUIStore((s) => s.setScreen);

  return (
    <div className="w-full h-full flex flex-col items-center justify-center relative overflow-hidden">
      {/* Background grid pattern */}
      <div className="absolute inset-0 opacity-10">
        <div
          className="w-full h-full"
          style={{
            backgroundImage: `
              linear-gradient(rgba(0,240,255,0.1) 1px, transparent 1px),
              linear-gradient(90deg, rgba(0,240,255,0.1) 1px, transparent 1px)
            `,
            backgroundSize: '40px 40px',
          }}
        />
      </div>

      {/* Scanline overlay */}
      <div className="scanline-overlay" />

      {/* Logo */}
      <div className="relative z-10 mb-12 text-center">
        <h1 className="text-6xl font-bold tracking-wider text-white mb-2">
          WAR ROOM
        </h1>
        <h2 className="text-3xl font-medium tracking-[0.5em] text-vanguard/80 uppercase">
          Tactics
        </h2>
        <div className="mt-4 h-px w-80 mx-auto bg-gradient-to-r from-transparent via-vanguard/60 to-transparent" />
      </div>

      {/* Menu buttons */}
      <div className="relative z-10 flex flex-col gap-3 w-72">
        <MenuButton
          label="SKIRMISH"
          subtitle="vs AI Commander"
          onClick={() => setScreen('skirmish_setup')}
          accent="vanguard"
        />
        <MenuButton
          label="MULTIPLAYER"
          subtitle="Online PvP"
          onClick={() => setScreen('lobby_browser')}
          accent="syndicate"
        />
        <MenuButton
          label="SETTINGS"
          subtitle="Graphics & Audio"
          onClick={() => {/* Phase 5: Settings screen */}}
          accent="shadow"
          disabled
        />
      </div>

      {/* Version */}
      <div className="absolute bottom-4 right-4 text-xs text-hud-dim font-mono z-10">
        v0.1.0 — PHASE 1
      </div>
    </div>
  );
}

function MenuButton({
  label,
  subtitle,
  onClick,
  accent = 'vanguard',
  disabled = false,
}: {
  label: string;
  subtitle: string;
  onClick: () => void;
  accent?: 'vanguard' | 'syndicate' | 'shadow';
  disabled?: boolean;
}) {
  const accentColors = {
    vanguard: 'border-vanguard/40 hover:border-vanguard hover:shadow-holo',
    syndicate: 'border-syndicate/40 hover:border-syndicate hover:shadow-holo-red',
    shadow: 'border-shadow/40 hover:border-shadow hover:shadow-holo-amber',
  };

  const textColors = {
    vanguard: 'text-vanguard',
    syndicate: 'text-syndicate',
    shadow: 'text-shadow',
  };

  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={`
        hud-panel px-6 py-4 text-left transition-all duration-200
        ${accentColors[accent]}
        ${disabled ? 'opacity-40 cursor-not-allowed' : 'cursor-pointer hover:bg-war-panel'}
      `}
    >
      <div className="text-lg font-semibold tracking-wider">{label}</div>
      <div className={`text-xs ${textColors[accent]} opacity-70`}>{subtitle}</div>
    </button>
  );
}
