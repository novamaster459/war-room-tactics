export { VANGUARD_FACTION } from './vanguard.js';
export { IRON_SYNDICATE_FACTION } from './ironSyndicate.js';
export { SHADOW_CELL_FACTION } from './shadowCell.js';

import type { Faction, GeneralPower } from '../types.js';
import { VANGUARD_FACTION } from './vanguard.js';
import { IRON_SYNDICATE_FACTION } from './ironSyndicate.js';
import { SHADOW_CELL_FACTION } from './shadowCell.js';

export interface FactionDefinition {
  id: Faction;
  name: string;
  description: string;
  accentColor: string;
  generalPowers: GeneralPower[];
  unitStatModifiers: Record<string, Partial<{ hpMod: number; armorMod: number; speedMod: number; damageMod: number }>>;
}

export function getFactionDefinition(faction: Faction): FactionDefinition {
  switch (faction) {
    case 'vanguard': return VANGUARD_FACTION;
    case 'iron_syndicate': return IRON_SYNDICATE_FACTION;
    case 'shadow_cell': return SHADOW_CELL_FACTION;
  }
}
