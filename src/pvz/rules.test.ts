import test from 'node:test';
import assert from 'node:assert/strict';
import {
  addPlantFoodStock,
  applyDamageToPlant,
  applyDamageToZombie,
  applyPlantFoodActivation,
  canActivatePlantFood,
  canPlacePlant,
  computeBoardRect,
  createPlantEntity,
  createZombieEntity,
  getZombieEffectiveSpeed,
  gridToCenter,
  screenToGrid,
} from './rules';
import { MAX_PLANT_FOOD } from './constants';

test('board rect and grid coordinate conversion round-trip cleanly', () => {
  const board = computeBoardRect(1440, 900);
  assert.ok(board.cellW > 60 && board.cellH > 60);
  const center = gridToCenter(2, 4, board);
  const cell = screenToGrid(center.x, center.y, board);
  assert.deepEqual(cell, { row: 2, col: 4 });
  assert.equal(screenToGrid(5, 5, board), null);
});

test('canPlacePlant validates sun, occupancy, and cooldown', () => {
  const existing = [createPlantEntity('p1', 'sunflower', 1, 2)];

  assert.equal(
    canPlacePlant({
      sun: 100,
      seedType: 'peashooter',
      cooldownRemaining: 0,
      row: 1,
      col: 2,
      existingPlants: existing,
    }).ok,
    false
  );

  assert.equal(
    canPlacePlant({
      sun: 50,
      seedType: 'peashooter',
      cooldownRemaining: 0,
      row: 1,
      col: 3,
      existingPlants: existing,
    }).ok,
    false
  );

  assert.equal(
    canPlacePlant({
      sun: 150,
      seedType: 'peashooter',
      cooldownRemaining: 2,
      row: 1,
      col: 3,
      existingPlants: existing,
    }).ok,
    false
  );

  assert.equal(
    canPlacePlant({
      sun: 150,
      seedType: 'peashooter',
      cooldownRemaining: 0,
      row: 1,
      col: 3,
      existingPlants: existing,
    }).ok,
    true
  );
});

test('Plant Food activation triggers distinct special skills per plant type', () => {
  const sunflower = createPlantEntity('sf', 'sunflower', 0, 0);
  assert.equal(canActivatePlantFood(sunflower, 0).ok, false);
  assert.equal(canActivatePlantFood(sunflower, 1).ok, true);
  const sfOutcome = applyPlantFoodActivation(sunflower);
  assert.equal(sfOutcome.instantSunBonus, 150);
  assert.ok(sfOutcome.healRadiusTiles > 1);
  assert.equal(canActivatePlantFood(sunflower, 1).ok, false); // active timer prevents double click

  const peashooter = createPlantEntity('ps', 'peashooter', 1, 1);
  const psOutcome = applyPlantFoodActivation(peashooter);
  assert.equal(psOutcome.shotsQueued, 30);
  assert.equal(peashooter.plantFoodShotsRemaining, 30);

  const snowpea = createPlantEntity('sp', 'snowpea', 2, 1);
  const spOutcome = applyPlantFoodActivation(snowpea);
  assert.ok(spOutcome.freezeRowDuration >= 3);
  assert.equal(spOutcome.shotsQueued, 16);

  const wallnut = createPlantEntity('wn', 'wallnut', 3, 4);
  wallnut.hp = 120;
  const wnOutcome = applyPlantFoodActivation(wallnut);
  assert.equal(wallnut.hp, wallnut.maxHp);
  assert.equal(wallnut.diamondArmor, 600);
  assert.ok(wnOutcome.knockbackTiles > 1);

  const snapdragon = createPlantEntity('sd', 'snapdragon', 0, 3);
  const sdOutcome = applyPlantFoodActivation(snapdragon);
  assert.deepEqual(sdOutcome.infernoLanes, [0, 1]);
  assert.ok(sdOutcome.infernoDamage >= 200);
});

test('armor, freeze, chill, and Plant Food cap behave deterministically', () => {
  const bucketZombie = createZombieEntity('z1', 'buckethead', 2);
  const hit1 = applyDamageToZombie(bucketZombie, 100);
  assert.equal(hit1.absorbedByArmor, 100);
  assert.equal(hit1.hpDamage, 0);
  assert.equal(hit1.killed, false);

  bucketZombie.chillTimer = 2;
  assert.ok(getZombieEffectiveSpeed(bucketZombie) < bucketZombie.speed);
  bucketZombie.freezeTimer = 2;
  assert.equal(getZombieEffectiveSpeed(bucketZombie), 0);

  const wallnut = createPlantEntity('wn2', 'wallnut', 2, 3);
  applyPlantFoodActivation(wallnut);
  const bite = applyDamageToPlant(wallnut, 250);
  assert.equal(bite.absorbedByDiamond, 250);
  assert.equal(bite.hpDamage, 0);
  assert.equal(bite.destroyed, false);

  assert.equal(addPlantFoodStock(MAX_PLANT_FOOD - 1, 4), MAX_PLANT_FOOD);
});
