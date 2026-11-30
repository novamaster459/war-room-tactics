import React from 'react';
import { useUIStore } from '../stores/uiStore';

export function LobbyBrowser() {
  const setScreen = useUIStore((s) => s.setScreen);

  return (
    <div className="w-full h-full flex flex-col items-center justify-center relative">
      <div className="scanline-overlay" />
      <div className="relative z-10 w-full max-w-3xl px-8">
        <button
          onClick={() => setScreen('main_menu')}
          className="mb-6 text-sm text-hud-dim hover:text-vanguard transition-colors"
        >
          ← BACK TO MENU
        </button>

        <div className="flex justify-between items-center mb-6">
          <h2 className="text-3xl font-bold tracking-wider">MULTIPLAYER LOBBY</h2>
          <button className="hud-panel px-4 py-2 border-hud-green text-hud-green text-sm font-semibold hover:bg-hud-green/10 transition-colors cursor-pointer">
            + CREATE ROOM
          </button>
        </div>

        {/* Room code join */}
        <div className="hud-panel p-4 mb-6 flex gap-3 items-center">
          <span className="text-sm text-hud-dim">JOIN BY CODE:</span>
          <input
            type="text"
            maxLength={4}
            placeholder="ABCD"
            className="bg-war-bg border border-war-border px-3 py-1 w-24 text-center font-mono text-lg tracking-[0.3em] uppercase focus:border-vanguard focus:outline-none transition-colors"
          />
          <button className="hud-panel px-4 py-1 border-vanguard text-vanguard text-sm hover:bg-vanguard/10 transition-colors cursor-pointer">
            JOIN
          </button>
        </div>

        {/* Room list placeholder */}
        <div className="hud-panel p-8 text-center text-hud-dim">
          <p className="text-lg mb-2">🛰️ Scanning for active rooms...</p>
          <p className="text-xs">Connect to a server to browse available matches</p>
          <p className="text-xs text-vanguard/50 mt-4 font-mono">[ Phase 5: Multiplayer Implementation ]</p>
        </div>
      </div>
    </div>
  );
}
