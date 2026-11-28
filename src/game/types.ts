export type GamePhase = 'title' | 'playing' | 'paused' | 'gameover';

export type GraphicsQuality = 'low' | 'medium' | 'high';

export type WeatherType = 'clear' | 'rain' | 'fog';

export type ResourceId =
  | 'wood'
  | 'stone'
  | 'berry'
  | 'herb'
  | 'iron'
  | 'pelt'
  | 'crystal'
  | 'potion'
  | 'shelter_kit';

export type WeaponId = 'wooden_spear' | 'stone_sword' | 'iron_blade';

export interface InventoryCounts {
  wood: number;
  stone: number;
  berry: number;
  herb: number;
  iron: number;
  pelt: number;
  crystal: number;
  potion: number;
  shelter_kit: number;
}

export interface CraftRecipe {
  id: string;
  name: string;
  description: string;
  category: 'item' | 'weapon' | 'armor' | 'building';
  cost: Partial<Record<ResourceId, number>>;
  outputItem?: ResourceId;
  outputAmount?: number;
  unlockWeapon?: WeaponId;
  unlockArmorBonus?: number;
}

export type EnemyArchetype = 'wolf' | 'golem' | 'shaman';

export interface QuestObjective {
  id: string;
  title: string;
  description: string;
  type: 'main' | 'side';
  targetCount: number;
  currentCount: number;
  completed: boolean;
  rewardXp: number;
  rewardText: string;
}

export interface ShelterRecord {
  id: string;
  x: number;
  y: number;
  z: number;
  rotY: number;
}

export interface GraphicsSettings {
  quality: GraphicsQuality;
  shadows: boolean;
  particles: boolean;
  drawDistance: number; // 80 - 180
  touchControlsMode: 'auto' | 'on' | 'off';
  fov: number;
}

export interface HudSnapshot {
  hp: number;
  maxHp: number;
  stamina: number;
  maxStamina: number;
  xp: number;
  xpToNext: number;
  level: number;
  attackDamage: number;
  armor: number;
  equippedWeapon: WeaponId;
  unlockedWeapons: WeaponId[];
  weaponName: string;
  dayCount: number;
  timeOfDay: number; // 0..1 (0.25 = dawn, 0.5 = noon, 0.75 = sunset, 0/1 = midnight)
  weather: WeatherType;
  regionName: string;
  isCrouching: boolean;
  isSprinting: boolean;
  interactPrompt: string | null;
  interactType: 'gather' | 'chest' | 'shelter' | 'shrine' | null;
  inventory: InventoryCounts;
  quests: QuestObjective[];
  kills: number;
  sheltersBuilt: number;
  playerX: number;
  playerZ: number;
  playerYaw: number;
  minimapEntities: Array<{
    x: number;
    z: number;
    kind: 'enemy' | 'resource' | 'shelter' | 'village' | 'cave' | 'shrine';
  }>;
  fps: number;
  isSoftwareGl: boolean;
  statusToast: string | null;
  outcome: 'none' | 'defeat' | 'victory';
}

export interface SaveGamePayload {
  version: number;
  savedAt: string;
  playerX: number;
  playerY: number;
  playerZ: number;
  playerYaw: number;
  hp: number;
  maxHp: number;
  stamina: number;
  xp: number;
  level: number;
  armor: number;
  equippedWeapon: WeaponId;
  unlockedWeapons: WeaponId[];
  inventory: InventoryCounts;
  quests: QuestObjective[];
  shelters: ShelterRecord[];
  kills: number;
  dayCount: number;
  timeOfDay: number;
  weather: WeatherType;
  discoveredRegions: string[];
  openedChests: string[];
}
