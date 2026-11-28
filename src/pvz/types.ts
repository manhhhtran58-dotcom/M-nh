export type GamePhase = 'title' | 'playing' | 'paused' | 'victory' | 'defeat';

export type PlantType =
  | 'sunflower'
  | 'peashooter'
  | 'snowpea'
  | 'wallnut'
  | 'snapdragon';

export type ZombieType = 'walker' | 'buckethead' | 'runner' | 'glowing';

export type ToolMode = 'none' | 'plant_food' | 'shovel';

export interface PlantConfig {
  id: PlantType;
  name: string;
  shortName: string;
  cost: number;
  cooldown: number;
  maxHp: number;
  hotkey: string;
  roleClue: string;
  accentColor: string;
  secondaryColor: string;
  plantFoodSkillName: string;
  plantFoodSkillDesc: string;
  plantFoodDuration: number;
  sparkleColors: [string, string, string];
}

export interface PlantEntity {
  id: string;
  type: PlantType;
  row: number;
  col: number;
  hp: number;
  maxHp: number;
  diamondArmor: number;
  maxDiamondArmor: number;
  attackTimer: number;
  recoil: number;
  hitFlash: number;
  plantFoodTimer: number;
  plantFoodDuration: number;
  plantFoodShotsRemaining: number;
  plantFoodSubTimer: number;
  plantFoodMegaFired: boolean;
  sparklePhase: number;
  activationCount: number;
}

export interface ZombieEntity {
  id: string;
  type: ZombieType;
  row: number;
  x: number; // grid column space (0..9.6)
  hp: number;
  maxHp: number;
  armorHp: number;
  maxArmorHp: number;
  speed: number;
  damagePerSec: number;
  freezeTimer: number;
  chillTimer: number;
  burnTimer: number;
  hitFlash: number;
  hasVaulted: boolean;
  carriesPlantFood: boolean;
  walkPhase: number;
  koTimer: number;
  isDead: boolean;
}

export interface Projectile {
  id: string;
  kind: 'pea' | 'snow_pea' | 'mega_pea' | 'ice_shard';
  row: number;
  x: number; // grid column units
  speed: number;
  damage: number;
  pierce: number;
  chills: boolean;
  knockback: number;
  hitIds: string[];
}

export interface LawnPickup {
  id: string;
  kind: 'sun' | 'plant_food';
  x: number; // normalized board col space or pixel space
  y: number;
  targetY: number;
  vy: number;
  value: number;
  lifeTimer: number;
  maxLife: number;
  sparklePhase: number;
  collecting: boolean;
  collectProgress: number;
  startX: number;
  startY: number;
}

export interface SparkleParticle {
  active: boolean;
  kind: 'star' | 'orb' | 'ring' | 'flame' | 'shard' | 'leaf';
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  maxSize: number;
  alpha: number;
  rotation: number;
  vRot: number;
  life: number;
  maxLife: number;
  color: string;
  twinklePhase: number;
  additive: boolean;
}

export interface FloatingBanner {
  id: string;
  x: number;
  y: number;
  text: string;
  subtext?: string;
  color: string;
  life: number;
  maxLife: number;
}

export interface LawnMower {
  row: number;
  x: number; // grid col (-0.55 at rest, moves right when triggered)
  active: boolean;
  used: boolean;
}

export interface BoardRect {
  left: number;
  top: number;
  width: number;
  height: number;
  cellW: number;
  cellH: number;
}

export interface WaveDefinition {
  waveNumber: number;
  title: string;
  spawns: Array<{
    delay: number;
    type: ZombieType;
    row: number;
  }>;
}

export interface HudSnapshot {
  phase: GamePhase;
  sun: number;
  plantFood: number;
  maxPlantFood: number;
  plantFoodUsed: number;
  score: number;
  wave: number;
  totalWaves: number;
  waveProgress: number; // 0..1
  zombiesDefeated: number;
  plantsAlive: number;
  selectedSeed: PlantType | null;
  toolMode: ToolMode;
  seedCooldowns: Record<PlantType, number>;
  hoveredPlant: {
    id: string;
    type: PlantType;
    name: string;
    skillName: string;
    skillDesc: string;
    hp: number;
    maxHp: number;
    diamondArmor: number;
    isActivating: boolean;
  } | null;
  lastTriggeredSkill: {
    plantName: string;
    skillName: string;
    accentColor: string;
    timestamp: number;
  } | null;
  statusMessage: string | null;
  muted: boolean;
}
