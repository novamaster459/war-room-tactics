import React, { useState } from 'react';
import { MainMenu } from './screens/MainMenu';
import { SkirmishSetup } from './screens/SkirmishSetup';
import { LobbyBrowser } from './screens/LobbyBrowser';
import { GameScreen } from './screens/GameScreen';
import { useUIStore } from './stores/uiStore';

export type Screen = 'main_menu' | 'skirmish_setup' | 'lobby_browser' | 'game';

export function App() {
  const screen = useUIStore((s) => s.currentScreen);

  return (
    <div className="w-full h-full bg-war-bg text-white font-tactical">
      {screen === 'main_menu' && <MainMenu />}
      {screen === 'skirmish_setup' && <SkirmishSetup />}
      {screen === 'lobby_browser' && <LobbyBrowser />}
      {screen === 'game' && <GameScreen />}
    </div>
  );
}
