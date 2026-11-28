import test from 'node:test';
import assert from 'node:assert/strict';
import {
  BRIDGE_CENTER,
  CRAFT_RECIPES,
  WATER_LEVEL,
  applyCraftRecipe,
  canAffordRecipe,
  computeDamageAfterArmor,
  createInitialInventory,
  getRegionNameAt,
  groundHeightAt,
  resolveCircleCollisions,
  walkableHeightAt,
  xpRequiredForLevel
} from './worldMath';

test('terrain spawn pad and village pad are above water and gently flat', () => {
  const spawnY = groundHeightAt(0, 22);
  assert.ok(spawnY > WATER_LEVEL + 0.5, `spawnY=${spawnY} should be dry`);
  const villageY = groundHeightAt(-24, 14);
  assert.ok(villageY > WATER_LEVEL + 0.5, `villageY=${villageY} should be dry`);
});

test('river channel dips below water level while bridge deck stays dry above it', () => {
  const underBridgeTerrain = groundHeightAt(BRIDGE_CENTER.x, BRIDGE_CENTER.z);
  const bridgeDeckY = walkableHeightAt(BRIDGE_CENTER.x, BRIDGE_CENTER.z);
  assert.ok(
    underBridgeTerrain < WATER_LEVEL,
    `river bed (${underBridgeTerrain}) should be submerged below ${WATER_LEVEL}`
  );
  assert.ok(
    bridgeDeckY > WATER_LEVEL + 1.0,
    `bridge deck (${bridgeDeckY}) should span safely above water`
  );
});

test('outer mountain rim rises steeply beyond playable radius', () => {
  const centerY = groundHeightAt(0, 22);
  const mountainY = groundHeightAt(0, -135);
  assert.ok(mountainY > centerY + 12, `mountainY=${mountainY} should rise high`);
});

test('circle collision solver pushes player out of obstacles and clamps world perimeter', () => {
  const res = resolveCircleCollisions(10.2, 10, 0.6, [
    { x: 10, z: 10, radius: 1.0 }
  ]);
  assert.equal(res.collided, true);
  const dist = Math.hypot(res.x - 10, res.z - 10);
  assert.ok(dist >= 1.59, `dist=${dist} should push player outside radius 1.6`);

  const clamped = resolveCircleCollisions(250, 0, 0.6, [], 104);
  assert.equal(clamped.collided, true);
  assert.ok(Math.hypot(clamped.x, clamped.z) <= 104.001);
});

test('crafting checks affordability, deducts costs, and unlocks weapons/armor', () => {
  const inv = createInitialInventory();
  inv.wood = 5;
  inv.stone = 4;
  const swordRecipe = CRAFT_RECIPES.find((r) => r.id === 'craft_stone_sword')!;
  assert.equal(canAffordRecipe(inv, swordRecipe), true);

  const result = applyCraftRecipe(inv, swordRecipe, ['wooden_spear'], 0);
  assert.equal(result.success, true);
  assert.equal(result.inventory.wood, 2);
  assert.equal(result.inventory.stone, 0);
  assert.ok(result.unlockedWeapons.includes('stone_sword'));
  assert.equal(result.equippedWeapon, 'stone_sword');

  // Cannot craft already-unlocked weapon twice
  const duplicate = applyCraftRecipe(
    result.inventory,
    swordRecipe,
    result.unlockedWeapons,
    0
  );
  assert.equal(duplicate.success, false);
});

test('region names, armor mitigation, and XP progression scale properly', () => {
  assert.equal(getRegionNameAt(0, 22), 'Thảo Nguyên Khởi Đầu');
  assert.equal(getRegionNameAt(-24, 14), 'Làng Gỗ Cổ');
  assert.equal(getRegionNameAt(36, -22), 'Hang Động Pha Lê');
  assert.equal(getRegionNameAt(42, 26), 'Đền Cổ Rừng Sâu');
  assert.ok(computeDamageAfterArmor(20, 12) < 20);
  assert.ok(xpRequiredForLevel(3) > xpRequiredForLevel(1));
});
