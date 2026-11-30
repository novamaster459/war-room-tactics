import { create } from 'zustand';
import type { WorldSnapshot, UnitId, PlayerId, Faction, PlayerCommand, Vec2 } from '@core/sim/types';

interface GameState {
  // Match state
  isPlaying: boolean;
  isOnline: boolean;
  localPlayerId: PlayerId;
  localFaction: Faction;

  // Current simulation snapshot (updated every tick, interpolated at 60fps)
  snapshot: WorldSnapshot | null;
  previousSnapshot: WorldSnapshot | null;
  interpolationAlpha: number;

  // Selection
  selectedUnitIds: Set<UnitId>;
  hoveredUnitId: UnitId | null;

  // Control groups
  controlGroups: Map<number, UnitId[]>;

  // Commands queue (outgoing)
  pendingCommands: PlayerCommand[];

  // Actions
  setSnapshot: (snapshot: WorldSnapshot) => void;
  setInterpolationAlpha: (alpha: number) => void;
  selectUnits: (unitIds: UnitId[]) => void;
  addToSelection: (unitIds: UnitId[]) => void;
  clearSelection: () => void;
  setHoveredUnit: (unitId: UnitId | null) => void;
  setControlGroup: (group: number, unitIds: UnitId[]) => void;
  recallControlGroup: (group: number) => void;
  enqueueCommand: (command: PlayerCommand) => void;
  flushCommands: () => PlayerCommand[];
  startGame: (playerId: PlayerId, faction: Faction, isOnline: boolean) => void;
  endGame: () => void;
}

export const useGameStore = create<GameState>((set, get) => ({
  isPlaying: false,
  isOnline: false,
  localPlayerId: 0 as PlayerId,
  localFaction: 'vanguard',

  snapshot: null,
  previousSnapshot: null,
  interpolationAlpha: 0,

  selectedUnitIds: new Set(),
  hoveredUnitId: null,
  controlGroups: new Map(),
  pendingCommands: [],

  setSnapshot: (snapshot) =>
    set((state) => ({
      previousSnapshot: state.snapshot,
      snapshot,
      interpolationAlpha: 0,
    })),

  setInterpolationAlpha: (alpha) => set({ interpolationAlpha: alpha }),

  selectUnits: (unitIds) =>
    set({ selectedUnitIds: new Set(unitIds) }),

  addToSelection: (unitIds) =>
    set((state) => {
      const newSet = new Set(state.selectedUnitIds);
      unitIds.forEach((id) => newSet.add(id));
      return { selectedUnitIds: newSet };
    }),

  clearSelection: () => set({ selectedUnitIds: new Set() }),

  setHoveredUnit: (unitId) => set({ hoveredUnitId: unitId }),

  setControlGroup: (group, unitIds) =>
    set((state) => {
      const newGroups = new Map(state.controlGroups);
      newGroups.set(group, unitIds);
      return { controlGroups: newGroups };
    }),

  recallControlGroup: (group) =>
    set((state) => {
      const unitIds = state.controlGroups.get(group);
      if (unitIds) {
        return { selectedUnitIds: new Set(unitIds) };
      }
      return {};
    }),

  enqueueCommand: (command) =>
    set((state) => ({
      pendingCommands: [...state.pendingCommands, command],
    })),

  flushCommands: () => {
    const cmds = get().pendingCommands;
    set({ pendingCommands: [] });
    return cmds;
  },

  startGame: (playerId, faction, isOnline) =>
    set({
      isPlaying: true,
      isOnline,
      localPlayerId: playerId,
      localFaction: faction,
      snapshot: null,
      previousSnapshot: null,
      selectedUnitIds: new Set(),
      controlGroups: new Map(),
      pendingCommands: [],
    }),

  endGame: () =>
    set({
      isPlaying: false,
      snapshot: null,
      previousSnapshot: null,
      selectedUnitIds: new Set(),
      pendingCommands: [],
    }),
}));
