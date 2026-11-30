// ============================================================
// War Room Tactics — Simulation Constants
// ============================================================

/** Simulation ticks per second */
export const TICK_RATE = 20;

/** Milliseconds per simulation tick */
export const TICK_INTERVAL_MS = 1000 / TICK_RATE;

/** Default map dimensions (grid cells) */
export const DEFAULT_MAP_WIDTH = 128;
export const DEFAULT_MAP_HEIGHT = 128;

/** World unit scale (1 grid cell = this many world units) */
export const CELL_SIZE = 4;

/** Starting supplies for each player */
export const STARTING_SUPPLIES = 2000;

/** Maximum players per match */
export const MAX_PLAYERS = 4;

/** Control group slots */
export const MAX_CONTROL_GROUPS = 10;

/** Maximum units per player */
export const MAX_UNITS_PER_PLAYER = 60;

/** Supply income rates (per tick) */
export const SUPPLY_DEPOT_INCOME = 2;
export const SUPPLY_DERRICK_INCOME = 5;
export const SALVAGE_CRATE_VALUE = 200;

/** Capture speed (progress per tick per infantry unit) */
export const CAPTURE_RATE_PER_UNIT = 2;
export const CAPTURE_THRESHOLD = 100;

/** Flanking damage multipliers */
export const FLANK_SIDE_MULTIPLIER = 1.25;
export const FLANK_REAR_MULTIPLIER = 1.5;
export const FLANK_ARC_DEGREES = 60;

/** High ground bonuses */
export const HIGH_GROUND_RANGE_BONUS = 1.15;
export const HIGH_GROUND_ACCURACY_BONUS = 1.1;
export const HIGH_GROUND_VISION_BONUS = 1.2;

/** Garrison bonuses */
export const GARRISON_DAMAGE_REDUCTION = 0.5;
export const GARRISON_RANGE_BONUS = 1.1;

/** Forest/concealment */
export const FOREST_SPEED_PENALTY_HEAVY = 0.5;
export const FOREST_SPEED_PENALTY_LIGHT = 0.8;

/** Fog of war update interval (ticks) */
export const FOG_UPDATE_INTERVAL = 2;

/** Reinforcement call-in costs */
export const REINFORCE_COSTS: Record<string, number> = {
  infantry: 200,
  recon: 400,
  tank: 800,
  artillery: 600,
  helicopter: 1000,
};

/** Reinforcement call-in delay (ticks) */
export const REINFORCE_DELAY_TICKS = 60; // 3 seconds at 20Hz

/** XP thresholds for general power tiers */
export const XP_TIER_1 = 500;
export const XP_TIER_2 = 1500;
export const XP_TIER_3 = 3000;
