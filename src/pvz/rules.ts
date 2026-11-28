import { GRID_COLS, GRID_ROWS, MAX_PLANT_FOOD, PLANT_CONFIGS } from './constants';
import { BoardRect, PlantEntity, PlantType, ZombieEntity, ZombieType } from './types';

export function computeBoardRect(canvasWidth: number, canvasHeight: number): BoardRect {
  const hudReservedTop = Math.max(102, Math.min(126, canvasHeight * 0.145));
  const bottomPad = Math.max(18, canvasHeight * 0.035);
  const sidePad = Math.max(68, canvasWidth * 0.07);

  const availW = Math.max(320, canvasWidth - sidePad * 2);
  const availH = Math.max(220, canvasHeight - hudReservedTop - bottomPad);

  const aspect = 1.15; // cellW / cellH
  let cellH = availH / GRID_ROWS;
  let cellW = cellH * aspect;

  if (cellW * GRID_COLS > availW) {
    cellW = availW / GRID_COLS;
    cellH = cellW / aspect;
  }

  const width = cellW * GRID_COLS;
  const height = cellH * GRID_ROWS;
  const left = (canvasWidth - width) * 0.5 + 18;
  const top = hudReservedTop + (availH - height) * 0.5;

  return { left, top, width, height, cellW, cellH };
}

export function screenToGrid(
  px: number,
  py: number,
  board: BoardRect
): { row: number; col: number } | null {
  if (
    px < board.left ||
    px >= board.left + board.width ||
    py < board.top ||
    py >= board.top + board.height
  ) {
    return null;
  }
  const col = Math.floor((px - board.left) / board.cellW);
  const row = Math.floor((py - board.top) / board.cellH);
  if (row < 0 || row >= GRID_ROWS || col < 0 || col >= GRID_COLS) {
    return null;
  }
  return { row, col };
}

export function gridToCenter(
  row: number,
  col: number,
  board: BoardRect
): { x: number; y: number } {
  return {
    x: board.left + (col + 0.5) * board.cellW,
    y: board.top + (row + 0.5) * board.cellH,
  };
}

export function createPlantEntity(id: string, type: PlantType, row: number, col: number): PlantEntity {
  const cfg = PLANT_CONFIGS[type];
  return {
    id,
    type,
    row,
    col,
    hp: cfg.maxHp,
    maxHp: cfg.maxHp,
    diamondArmor: 0,
    maxDiamondArmor: 0,
    attackTimer: type === 'sunflower' ? 4.5 : 0.9,
    recoil: 0,
    hitFlash: 0,
    plantFoodTimer: 0,
    plantFoodDuration: cfg.plantFoodDuration,
    plantFoodShotsRemaining: 0,
    plantFoodSubTimer: 0,
    plantFoodMegaFired: false,
    sparklePhase: Math.random() * Math.PI * 2,
    activationCount: 0,
  };
}

export function createZombieEntity(id: string, type: ZombieType, row: number, x = 9.35): ZombieEntity {
  const stats = getZombieStats(type);
  return {
    id,
    type,
    row,
    x,
    hp: stats.hp,
    maxHp: stats.hp,
    armorHp: stats.armorHp,
    maxArmorHp: stats.armorHp,
    speed: stats.speed,
    damagePerSec: stats.damagePerSec,
    freezeTimer: 0,
    chillTimer: 0,
    burnTimer: 0,
    hitFlash: 0,
    hasVaulted: false,
    carriesPlantFood: type === 'glowing',
    walkPhase: Math.random() * Math.PI * 2,
    koTimer: 0,
    isDead: false,
  };
}

export function getZombieStats(type: ZombieType): {
  hp: number;
  armorHp: number;
  speed: number;
  damagePerSec: number;
} {
  switch (type) {
    case 'buckethead':
      return { hp: 160, armorHp: 220, speed: 0.24, damagePerSec: 42 };
    case 'runner':
      return { hp: 135, armorHp: 0, speed: 0.48, damagePerSec: 36 };
    case 'glowing':
      return { hp: 170, armorHp: 40, speed: 0.28, damagePerSec: 38 };
    case 'walker':
    default:
      return { hp: 130, armorHp: 0, speed: 0.27, damagePerSec: 34 };
  }
}

export function canPlacePlant(params: {
  sun: number;
  seedType: PlantType;
  cooldownRemaining: number;
  row: number;
  col: number;
  existingPlants: PlantEntity[];
}): { ok: boolean; reason?: string } {
  const { sun, seedType, cooldownRemaining, row, col, existingPlants } = params;
  if (row < 0 || row >= GRID_ROWS || col < 0 || col >= GRID_COLS) {
    return { ok: false, reason: 'Ngoài phạm vi khu vườn.' };
  }
  const occupied = existingPlants.some((p) => p.row === row && p.col === col && p.hp > 0);
  if (occupied) {
    return { ok: false, reason: 'Ô này đã có cây trồng.' };
  }
  if (cooldownRemaining > 0) {
    return { ok: false, reason: 'Hạt giống đang hồi chiêu.' };
  }
  const cost = PLANT_CONFIGS[seedType].cost;
  if (sun < cost) {
    return { ok: false, reason: `Cần ${cost} Mặt Trời.` };
  }
  return { ok: true };
}

export function canActivatePlantFood(plant: PlantEntity, plantFoodStock: number): {
  ok: boolean;
  reason?: string;
} {
  if (plant.hp <= 0) {
    return { ok: false, reason: 'Cây không còn hiệu lực.' };
  }
  if (plantFoodStock <= 0) {
    return { ok: false, reason: 'Hết Plant Food! Hạ Zombie phát sáng xanh để nhận thêm.' };
  }
  if (plant.plantFoodTimer > 0) {
    return { ok: false, reason: 'Kỹ năng Plant Food đang kích hoạt.' };
  }
  return { ok: true };
}

export interface PlantFoodActivationOutcome {
  instantSunBonus: number;
  healRadiusTiles: number;
  healRatio: number;
  freezeRowDuration: number;
  wallnutDiamondArmor: number;
  knockbackTiles: number;
  knockbackRadiusTiles: number;
  infernoLanes: number[];
  infernoMaxCol: number;
  infernoDamage: number;
  shotsQueued: number;
}

export function applyPlantFoodActivation(plant: PlantEntity): PlantFoodActivationOutcome {
  const cfg = PLANT_CONFIGS[plant.type];
  plant.plantFoodTimer = cfg.plantFoodDuration;
  plant.plantFoodDuration = cfg.plantFoodDuration;
  plant.plantFoodSubTimer = 0;
  plant.plantFoodMegaFired = false;
  plant.activationCount += 1;
  plant.recoil = 1;

  switch (plant.type) {
    case 'sunflower':
      return {
        instantSunBonus: 150,
        healRadiusTiles: 1.6,
        healRatio: 0.3,
        freezeRowDuration: 0,
        wallnutDiamondArmor: 0,
        knockbackTiles: 0,
        knockbackRadiusTiles: 0,
        infernoLanes: [],
        infernoMaxCol: 0,
        infernoDamage: 0,
        shotsQueued: 0,
      };
    case 'peashooter':
      plant.plantFoodShotsRemaining = 30;
      return {
        instantSunBonus: 0,
        healRadiusTiles: 0,
        healRatio: 0,
        freezeRowDuration: 0,
        wallnutDiamondArmor: 0,
        knockbackTiles: 0,
        knockbackRadiusTiles: 0,
        infernoLanes: [],
        infernoMaxCol: 0,
        infernoDamage: 0,
        shotsQueued: 30,
      };
    case 'snowpea':
      plant.plantFoodShotsRemaining = 16;
      return {
        instantSunBonus: 0,
        healRadiusTiles: 0,
        healRatio: 0,
        freezeRowDuration: 3.6,
        wallnutDiamondArmor: 0,
        knockbackTiles: 0,
        knockbackRadiusTiles: 0,
        infernoLanes: [],
        infernoMaxCol: 0,
        infernoDamage: 0,
        shotsQueued: 16,
      };
    case 'wallnut':
      plant.hp = plant.maxHp;
      plant.diamondArmor = 600;
      plant.maxDiamondArmor = 600;
      return {
        instantSunBonus: 0,
        healRadiusTiles: 0,
        healRatio: 0,
        freezeRowDuration: 0,
        wallnutDiamondArmor: 600,
        knockbackTiles: 1.35,
        knockbackRadiusTiles: 2.2,
        infernoLanes: [],
        infernoMaxCol: 0,
        infernoDamage: 0,
        shotsQueued: 0,
      };
    case 'snapdragon':
      return {
        instantSunBonus: 0,
        healRadiusTiles: 0,
        healRatio: 0,
        freezeRowDuration: 0,
        wallnutDiamondArmor: 0,
        knockbackTiles: 0,
        knockbackRadiusTiles: 0,
        infernoLanes: [plant.row - 1, plant.row, plant.row + 1].filter(
          (r) => r >= 0 && r < GRID_ROWS
        ),
        infernoMaxCol: plant.col + 4.4,
        infernoDamage: 240,
        shotsQueued: 0,
      };
  }
}

export function applyDamageToZombie(zombie: ZombieEntity, rawDamage: number): {
  absorbedByArmor: number;
  hpDamage: number;
  killed: boolean;
} {
  if (zombie.isDead) {
    return { absorbedByArmor: 0, hpDamage: 0, killed: false };
  }
  let remaining = Math.max(0, rawDamage);
  let absorbedByArmor = 0;

  if (zombie.armorHp > 0) {
    absorbedByArmor = Math.min(zombie.armorHp, remaining);
    zombie.armorHp -= absorbedByArmor;
    remaining -= absorbedByArmor;
  }

  const hpDamage = Math.min(zombie.hp, remaining);
  zombie.hp -= hpDamage;
  zombie.hitFlash = 0.08;

  if (zombie.hp <= 0) {
    zombie.hp = 0;
    zombie.isDead = true;
    zombie.koTimer = 0.35;
    return { absorbedByArmor, hpDamage, killed: true };
  }
  return { absorbedByArmor, hpDamage, killed: false };
}

export function applyDamageToPlant(plant: PlantEntity, rawDamage: number): {
  absorbedByDiamond: number;
  hpDamage: number;
  destroyed: boolean;
} {
  let remaining = Math.max(0, rawDamage);
  let absorbedByDiamond = 0;

  if (plant.diamondArmor > 0) {
    absorbedByDiamond = Math.min(plant.diamondArmor, remaining);
    plant.diamondArmor -= absorbedByDiamond;
    remaining -= absorbedByDiamond;
  }

  const hpDamage = Math.min(plant.hp, remaining);
  plant.hp -= hpDamage;
  plant.hitFlash = 0.07;

  return {
    absorbedByDiamond,
    hpDamage,
    destroyed: plant.hp <= 0,
  };
}

export function addPlantFoodStock(current: number, amount = 1): number {
  return Math.min(MAX_PLANT_FOOD, Math.max(0, current + amount));
}

export function getZombieEffectiveSpeed(zombie: ZombieEntity): number {
  if (zombie.isDead || zombie.freezeTimer > 0) return 0;
  return zombie.chillTimer > 0 ? zombie.speed * 0.52 : zombie.speed;
}
