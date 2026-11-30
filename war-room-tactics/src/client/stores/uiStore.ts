import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import type { Screen } from '../App';

interface UIState {
  currentScreen: Screen;
  showMinimap: boolean;
  showFPS: boolean;
  graphicsQuality: 'low' | 'medium' | 'high';
  masterVolume: number;
  sfxVolume: number;
  musicVolume: number;
  playerName: string;

  // Actions
  setScreen: (screen: Screen) => void;
  toggleMinimap: () => void;
  toggleFPS: () => void;
  setGraphicsQuality: (q: 'low' | 'medium' | 'high') => void;
  setMasterVolume: (v: number) => void;
  setSfxVolume: (v: number) => void;
  setMusicVolume: (v: number) => void;
  setPlayerName: (name: string) => void;
}

export const useUIStore = create<UIState>()(
  persist(
    (set) => ({
      currentScreen: 'main_menu',
      showMinimap: true,
      showFPS: false,
      graphicsQuality: 'high',
      masterVolume: 0.8,
      sfxVolume: 0.7,
      musicVolume: 0.5,
      playerName: 'Commander',

      setScreen: (screen) => set({ currentScreen: screen }),
      toggleMinimap: () => set((s) => ({ showMinimap: !s.showMinimap })),
      toggleFPS: () => set((s) => ({ showFPS: !s.showFPS })),
      setGraphicsQuality: (q) => set({ graphicsQuality: q }),
      setMasterVolume: (v) => set({ masterVolume: v }),
      setSfxVolume: (v) => set({ sfxVolume: v }),
      setMusicVolume: (v) => set({ musicVolume: v }),
      setPlayerName: (name) => set({ playerName: name }),
    }),
    {
      name: 'wrt-ui-settings',
      partialize: (state) => ({
        showMinimap: state.showMinimap,
        showFPS: state.showFPS,
        graphicsQuality: state.graphicsQuality,
        masterVolume: state.masterVolume,
        sfxVolume: state.sfxVolume,
        musicVolume: state.musicVolume,
        playerName: state.playerName,
      }),
    }
  )
);
