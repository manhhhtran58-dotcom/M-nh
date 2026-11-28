import {
  CraftRecipe,
  InventoryCounts,
  QuestObjective,
  ResourceId,
  WeaponId
} from './types';

export const WORLD_PLAYABLE_RADIUS = 104;
export const WORLD_EXTENT_RADIUS = 175;

export const WEAPON_CATALOG: Record<
  WeaponId,
  { name: string; damage: number; range: number; cooldown: number }
> = {
  wooden_spear: {
    name: 'Giáo Gỗ Rừng',
    damage: 18,
    range: 2.8,
    cooldown: 0.45
  },
  stone_sword: {
    name: 'Kiếm Đá Cổ',
    damage: 28,
    range: 3.1,
    cooldown: 0.42
  },
  iron_blade: {
    name: 'Trường Kiếm Sắt',
    damage: 42,
    range: 3.4,
    cooldown: 0.38
  }
};

export const RESOURCE_LABELS: Record<ResourceId, string> = {
  wood: 'Gỗ thông',
  stone: 'Đá tảng',
  berry: 'Quả rừng',
  herb: 'Thảo mộc',
  iron: 'Quặng sắt',
  pelt: 'Da sói',
  crystal: 'Pha lê tím',
  potion: 'Bình hồi máu',
  shelter_kit: 'Bộ dựng lều'
};

export const CRAFT_RECIPES: CraftRecipe[] = [
  {
    id: 'craft_potion',
    name: 'Bình Hồi Máu',
    description: 'Pha chế từ thảo mộc và quả rừng. Hồi ngay +45 Máu.',
    category: 'item',
    cost: { herb: 2, berry: 2 },
    outputItem: 'potion',
    outputAmount: 1
  },
  {
    id: 'craft_shelter_kit',
    name: 'Bộ Dựng Lều Trú Ẩn',
    description: 'Dựng lều gỗ kèm lửa trại giúp hồi máu và trú mưa đêm.',
    category: 'building',
    cost: { wood: 5, stone: 3 },
    outputItem: 'shelter_kit',
    outputAmount: 1
  },
  {
    id: 'craft_stone_sword',
    name: 'Kiếm Đá Cổ',
    description: 'Vũ khí cận chiến chắc chắn (+28 Sát thương).',
    category: 'weapon',
    cost: { wood: 3, stone: 4 },
    unlockWeapon: 'stone_sword'
  },
  {
    id: 'craft_iron_blade',
    name: 'Trường Kiếm Sắt',
    description: 'Rèn từ quặng sắt hang động (+42 Sát thương).',
    category: 'weapon',
    cost: { wood: 2, iron: 4, crystal: 1 },
    unlockWeapon: 'iron_blade'
  },
  {
    id: 'craft_wolf_armor',
    name: 'Áo Giáp Da Sói',
    description: 'Tăng +12 Giáp và +30 Máu tối đa khi mặc.',
    category: 'armor',
    cost: { pelt: 3, wood: 2 },
    unlockArmorBonus: 12
  }
];

export function createInitialInventory(): InventoryCounts {
  return {
    wood: 2,
    stone: 1,
    berry: 2,
    herb: 1,
    iron: 0,
    pelt: 0,
    crystal: 0,
    potion: 1,
    shelter_kit: 0
  };
}

export function createInitialQuests(): QuestObjective[] {
  return [
    {
      id: 'main_gather',
      title: 'Khởi đầu sinh tồn',
      description: 'Thu thập gỗ và đá quanh thảo nguyên (0/5 tài nguyên).',
      type: 'main',
      targetCount: 5,
      currentCount: 0,
      completed: false,
      rewardXp: 60,
      rewardText: '+60 XP'
    },
    {
      id: 'main_shelter',
      title: 'Dựng nơi trú ẩn',
      description: 'Chế tạo Bộ dựng lều và xây 1 Lều Trú Ẩn ngoài trời (phím B).',
      type: 'main',
      targetCount: 1,
      currentCount: 0,
      completed: false,
      rewardXp: 100,
      rewardText: '+100 XP'
    },
    {
      id: 'main_cave',
      title: 'Bí mật Hang Pha Lê',
      description: 'Khám phá Hang Động phía Đông Bắc và mở Rương Pha Lê.',
      type: 'main',
      targetCount: 1,
      currentCount: 0,
      completed: false,
      rewardXp: 150,
      rewardText: '+150 XP'
    },
    {
      id: 'main_shrine',
      title: 'Thanh tẩy Đền Cổ',
      description: 'Đánh bại quái vật canh giữ và kích hoạt Đền Cổ Rừng Sâu.',
      type: 'main',
      targetCount: 1,
      currentCount: 0,
      completed: false,
      rewardXp: 250,
      rewardText: 'Hoàn thành Đại Ngàn'
    },
    {
      id: 'side_wolves',
      title: 'Săn bầy Sói Hoang',
      description: 'Hạ gục 3 quái vật hoang dã bảo vệ làng gỗ.',
      type: 'side',
      targetCount: 3,
      currentCount: 0,
      completed: false,
      rewardXp: 90,
      rewardText: '+90 XP'
    },
    {
      id: 'side_village',
      title: 'Thăm Làng Gỗ & Thác Bạc',
      description: 'Đặt chân tới Làng Gỗ Cổ và Hồ Thác Bạc.',
      type: 'side',
      targetCount: 2,
      currentCount: 0,
      completed: false,
      rewardXp: 70,
      rewardText: '+70 XP'
    }
  ];
}

// Smooth deterministic 2D value noise for terrain heightfield
function hash2(ix: number, iz: number): number {
  const n = Math.sin(ix * 127.1 + iz * 311.7) * 43758.5453123;
  return n - Math.floor(n);
}

function smoothNoise2(x: number, z: number): number {
  const ix = Math.floor(x);
  const iz = Math.floor(z);
  const fx = x - ix;
  const fz = z - iz;
  const ux = fx * fx * (3 - 2 * fx);
  const uz = fz * fz * (3 - 2 * fz);
  const a = hash2(ix, iz);
  const b = hash2(ix + 1, iz);
  const c = hash2(ix, iz + 1);
  const d = hash2(ix + 1, iz + 1);
  return a + (b - a) * ux + (c - a) * uz + (a - b - c + d) * ux * uz;
}

function fbm2(x: number, z: number): number {
  let sum = 0;
  let amp = 0.5;
  let freq = 1;
  for (let i = 0; i < 4; i++) {
    sum += amp * smoothNoise2(x * freq, z * freq);
    freq *= 2.05;
    amp *= 0.48;
  }
  return sum;
}

export const WATER_LEVEL = -0.65;

/**
 * River centerline X coordinate as a function of Z.
 * Flows from the highland lake at (-22, -24) down past the bridge at (2, 0) toward (18, 85).
 */
export function riverCenterX(z: number): number {
  return 2 + z * 0.24 + Math.sin(z * 0.06) * 7.5;
}

export function riverHalfWidth(z: number): number {
  if (z < -14) return 8.5; // widens near highland lake
  return 4.6 + Math.sin(z * 0.09) * 0.8;
}

/**
 * Deterministic terrain heightfield at world (x, z).
 * Guarantees flat pads for Spawn Meadow, Village, Cave Plaza, Bridge approaches,
 * and a dramatic Highland Waterfall Cliff + Outer Mountain Rim.
 */
export function groundHeightAt(x: number, z: number): number {
  // Base gentle rolling meadow & forest hills (kept safely above WATER_LEVEL)
  const n = fbm2(x * 0.022 + 12.3, z * 0.022 - 7.1);
  let h = 0.85 + (n - 0.42) * 5.8;

  // Outer mountain rim rising naturally beyond playable radius
  const distFromCenter = Math.hypot(x, z);
  if (distFromCenter > 88) {
    const t = Math.min(1, (distFromCenter - 88) / 72);
    const ridgeNoise = fbm2(x * 0.045 + 3.1, z * 0.045 + 9.4);
    h += t * t * (22 + ridgeNoise * 26);
  }

  // Waterfall Cliff Plateau at Northwest (-26, -44)
  const dxCliff = x - -26;
  const dzCliff = z - -44;
  const cliffDist = Math.hypot(dxCliff * 0.75, dzCliff);
  if (cliffDist < 26) {
    const t = 1 - cliffDist / 26;
    const smoothT = t * t * (3 - t * 2);
    h += smoothT * 16.5;
  }

  // Flatten Spawn Meadow around (0, 22)
  const spawnDist = Math.hypot(x - 0, z - 22);
  if (spawnDist < 14) {
    const blend = Math.max(0, 1 - spawnDist / 14);
    h = h * (1 - blend * 0.85) + 1.15 * (blend * 0.85);
  }

  // Flatten Village Plateau around (-24, 14)
  const villageDist = Math.hypot(x - -24, z - 14);
  if (villageDist < 20) {
    const blend = Math.max(0, 1 - villageDist / 20);
    h = h * (1 - blend * 0.9) + 1.55 * (blend * 0.9);
  }

  // Flatten Secret Shrine Clearing around (42, 26)
  const shrineDist = Math.hypot(x - 42, z - 26);
  if (shrineDist < 12) {
    const blend = Math.max(0, 1 - shrineDist / 12);
    h = h * (1 - blend * 0.9) + 1.85 * (blend * 0.9);
  }

  // Cave Mound & Entrance Plaza around (36, -24)
  const cavePlazaDist = Math.hypot(x - 36, z - -18);
  if (cavePlazaDist < 11) {
    const blend = Math.max(0, 1 - cavePlazaDist / 11);
    h = h * (1 - blend * 0.9) + 1.25 * (blend * 0.9);
  }
  const caveHillDist = Math.hypot(x - 36, z - -31);
  if (caveHillDist < 14) {
    const t = 1 - caveHillDist / 14;
    h += t * t * 9.5;
  }

  // Highland Lake Basin around (-20, -21)
  const lakeDist = Math.hypot(x - -20, z - -21);
  if (lakeDist < 14) {
    const t = 1 - lakeDist / 14;
    const smoothT = t * t * (3 - 2 * t);
    h = h * (1 - smoothT) + -2.4 * smoothT;
  }

  // Carve River Channel from Lake (-20, -21) through Bridge (2, 0) southeast
  if (z > -22 && z < 115) {
    const rX = riverCenterX(z);
    const rW = riverHalfWidth(z);
    const dRiver = Math.abs(x - rX);
    if (dRiver < rW + 4.2) {
      const t = Math.max(0, 1 - dRiver / (rW + 4.2));
      const carve = t * t * (3 - 2 * t);
      const bedDepth = dRiver < rW ? -2.2 : 0.25;
      h = h * (1 - carve) + bedDepth * carve;
    }
  }

  return h;
}

/**
 * Bridge deck height & bounds so player can walk cleanly over the river at z ≈ 0.
 */
export const BRIDGE_CENTER = { x: riverCenterX(0), z: 0 };
export const BRIDGE_HALF_LEN_X = 8.2;
export const BRIDGE_HALF_WIDTH_Z = 2.4;

export function walkableHeightAt(x: number, z: number): number {
  const terrainY = groundHeightAt(x, z);
  const dx = Math.abs(x - BRIDGE_CENTER.x);
  const dz = Math.abs(z - BRIDGE_CENTER.z);
  if (dx <= BRIDGE_HALF_LEN_X && dz <= BRIDGE_HALF_WIDTH_Z) {
    const archT = 1 - (dx / BRIDGE_HALF_LEN_X) * (dx / BRIDGE_HALF_LEN_X);
    const deckY = 1.05 + archT * 0.85;
    return Math.max(terrainY, deckY);
  }
  return terrainY;
}

export function getRegionNameAt(x: number, z: number): string {
  if (Math.hypot(x - -24, z - 14) < 22) return 'Làng Gỗ Cổ';
  if (Math.hypot(x - -20, z - -22) < 20) return 'Hồ Thác Bạc';
  if (Math.hypot(x - 36, z - -22) < 18) return 'Hang Động Pha Lê';
  if (Math.hypot(x - 42, z - 26) < 17) return 'Đền Cổ Rừng Sâu';
  if (Math.hypot(x - 0, z - 22) < 16) return 'Thảo Nguyên Khởi Đầu';
  if (z < -26) return 'Dãy Núi Phía Bắc';
  return 'Rừng Đại Ngàn';
}

export interface CircleCollider {
  x: number;
  z: number;
  radius: number;
}

export function resolveCircleCollisions(
  x: number,
  z: number,
  playerRadius: number,
  colliders: CircleCollider[],
  maxWorldRadius = WORLD_PLAYABLE_RADIUS
): { x: number; z: number; collided: boolean } {
  let nx = x;
  let nz = z;
  let collided = false;

  for (let i = 0; i < colliders.length; i++) {
    const c = colliders[i];
    const dx = nx - c.x;
    const dz = nz - c.z;
    const minDist = playerRadius + c.radius;
    const distSq = dx * dx + dz * dz;
    if (distSq < minDist * minDist) {
      collided = true;
      const dist = Math.sqrt(distSq);
      if (dist > 0.0001) {
        const push = minDist - dist;
        nx += (dx / dist) * push;
        nz += (dz / dist) * push;
      } else {
        nx += minDist;
      }
    }
  }

  // Clamp to natural valley perimeter
  const r = Math.hypot(nx, nz);
  if (r > maxWorldRadius) {
    collided = true;
    const scale = maxWorldRadius / r;
    nx *= scale;
    nz *= scale;
  }

  return { x: nx, z: nz, collided };
}

export function canAffordRecipe(
  inventory: InventoryCounts,
  recipe: CraftRecipe
): boolean {
  for (const [resKey, needed] of Object.entries(recipe.cost)) {
    const key = resKey as ResourceId;
    if ((inventory[key] ?? 0) < (needed ?? 0)) {
      return false;
    }
  }
  return true;
}

export function applyCraftRecipe(
  inventory: InventoryCounts,
  recipe: CraftRecipe,
  unlockedWeapons: WeaponId[],
  currentArmor: number
): {
  success: boolean;
  inventory: InventoryCounts;
  unlockedWeapons: WeaponId[];
  equippedWeapon?: WeaponId;
  armor: number;
} {
  if (!canAffordRecipe(inventory, recipe)) {
    return {
      success: false,
      inventory,
      unlockedWeapons,
      armor: currentArmor
    };
  }

  if (recipe.unlockWeapon && unlockedWeapons.includes(recipe.unlockWeapon)) {
    return {
      success: false,
      inventory,
      unlockedWeapons,
      armor: currentArmor
    };
  }

  if (recipe.unlockArmorBonus && currentArmor >= recipe.unlockArmorBonus) {
    return {
      success: false,
      inventory,
      unlockedWeapons,
      armor: currentArmor
    };
  }

  const nextInv: InventoryCounts = { ...inventory };
  for (const [resKey, needed] of Object.entries(recipe.cost)) {
    const key = resKey as ResourceId;
    nextInv[key] = Math.max(0, (nextInv[key] ?? 0) - (needed ?? 0));
  }

  if (recipe.outputItem && recipe.outputAmount) {
    nextInv[recipe.outputItem] =
      (nextInv[recipe.outputItem] ?? 0) + recipe.outputAmount;
  }

  const nextWeapons = [...unlockedWeapons];
  let equippedWeapon: WeaponId | undefined;
  if (recipe.unlockWeapon && !nextWeapons.includes(recipe.unlockWeapon)) {
    nextWeapons.push(recipe.unlockWeapon);
    equippedWeapon = recipe.unlockWeapon;
  }

  const nextArmor = recipe.unlockArmorBonus
    ? Math.max(currentArmor, recipe.unlockArmorBonus)
    : currentArmor;

  return {
    success: true,
    inventory: nextInv,
    unlockedWeapons: nextWeapons,
    equippedWeapon,
    armor: nextArmor
  };
}

export function computeDamageAfterArmor(rawDamage: number, armor: number): number {
  const mitigated = rawDamage - armor * 0.45;
  return Math.max(2, Math.round(mitigated));
}

export function xpRequiredForLevel(level: number): number {
  return 80 + (level - 1) * 55;
}
