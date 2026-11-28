import { gardenAudio } from './audio';
import {
  GRID_COLS,
  GRID_ROWS,
  MAX_PLANT_FOOD,
  PLANT_CONFIGS,
  PLANT_ORDER,
  STARTING_PLANT_FOOD,
  STARTING_SUN,
  WAVE_DEFINITIONS,
} from './constants';
import { GardenRenderer } from './renderer';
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
import {
  BoardRect,
  FloatingBanner,
  GamePhase,
  HudSnapshot,
  LawnMower,
  LawnPickup,
  PlantEntity,
  PlantType,
  Projectile,
  SparkleParticle,
  ToolMode,
  ZombieEntity,
  ZombieType,
} from './types';

const PARTICLE_POOL_SIZE = 380;

export class GardenEngine {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private renderer = new GardenRenderer();
  private onHudUpdate: (snapshot: HudSnapshot) => void;

  private width = 1280;
  private height = 720;
  private dpr = 1;
  private board: BoardRect = computeBoardRect(1280, 720);

  private rafId: number | null = null;
  private lastTimestamp = 0;
  private elapsedTime = 0;
  private hudEmitTimer = 0;
  private resizeObserver: ResizeObserver | null = null;

  private phase: GamePhase = 'title';
  private sun = STARTING_SUN;
  private plantFood = STARTING_PLANT_FOOD;
  private plantFoodUsed = 0;
  private score = 0;
  private waveIndex = 0;
  private waveElapsed = 0;
  private waveSpawnCursor = 0;
  private zombiesDefeated = 0;

  private selectedSeed: PlantType | null = null;
  private toolMode: ToolMode = 'none';
  private seedCooldowns: Record<PlantType, number> = {
    sunflower: 0,
    peashooter: 0,
    snowpea: 0,
    wallnut: 0,
    snapdragon: 0,
  };

  private plants: PlantEntity[] = [];
  private zombies: ZombieEntity[] = [];
  private projectiles: Projectile[] = [];
  private pickups: LawnPickup[] = [];
  private banners: FloatingBanner[] = [];
  private mowers: LawnMower[] = [];

  private particles: SparkleParticle[] = Array.from({ length: PARTICLE_POOL_SIZE }, () => ({
    active: false,
    kind: 'star',
    x: 0,
    y: 0,
    vx: 0,
    vy: 0,
    size: 4,
    maxSize: 8,
    alpha: 1,
    rotation: 0,
    vRot: 0,
    life: 0,
    maxLife: 1,
    color: '#ffffff',
    twinklePhase: 0,
    additive: true,
  }));
  private particleCursor = 0;

  private hoverCell: { row: number; col: number } | null = null;
  private skySunTimer = 5.5;
  private hitstopTimer = 0;
  private trauma = 0;
  private idCounter = 1;
  private statusMessage: string | null = null;
  private statusTimer = 0;
  private lastTriggeredSkill: HudSnapshot['lastTriggeredSkill'] = null;

  constructor(canvas: HTMLCanvasElement, onHudUpdate: (snapshot: HudSnapshot) => void) {
    this.canvas = canvas;
    const context = canvas.getContext('2d');
    if (!context) {
      throw new Error('Could not initialize 2D canvas context');
    }
    this.ctx = context;
    this.onHudUpdate = onHudUpdate;

    this.setupTitleShowcase();
    this.handleResize();

    this.resizeObserver = new ResizeObserver(() => this.handleResize());
    if (canvas.parentElement) {
      this.resizeObserver.observe(canvas.parentElement);
    }

    this.startLoop();
  }

  private nextId(prefix: string): string {
    this.idCounter += 1;
    return `${prefix}-${this.idCounter}`;
  }

  private handleResize() {
    const parent = this.canvas.parentElement;
    const rect = parent ? parent.getBoundingClientRect() : { width: window.innerWidth, height: window.innerHeight };
    this.width = Math.max(320, Math.floor(rect.width));
    this.height = Math.max(320, Math.floor(rect.height));
    this.dpr = Math.min(2, window.devicePixelRatio || 1);

    this.canvas.width = Math.floor(this.width * this.dpr);
    this.canvas.height = Math.floor(this.height * this.dpr);
    this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    this.board = computeBoardRect(this.width, this.height);
  }

  private setupTitleShowcase() {
    this.phase = 'title';
    this.plants = [
      createPlantEntity('demo-1', 'sunflower', 1, 6),
      createPlantEntity('demo-2', 'peashooter', 2, 6),
      createPlantEntity('demo-3', 'snowpea', 3, 7),
      createPlantEntity('demo-4', 'wallnut', 2, 8),
      createPlantEntity('demo-5', 'snapdragon', 1, 7),
    ];
    this.zombies = [];
    this.projectiles = [];
    this.pickups = [];
    this.banners = [];
    this.resetMowers();
    this.emitHud();
  }

  private resetMowers() {
    this.mowers = Array.from({ length: GRID_ROWS }, (_, row) => ({
      row,
      x: -0.45,
      active: false,
      used: false,
    }));
  }

  public startNewGame() {
    this.phase = 'playing';
    this.sun = STARTING_SUN;
    this.plantFood = STARTING_PLANT_FOOD;
    this.plantFoodUsed = 0;
    this.score = 0;
    this.waveIndex = 0;
    this.waveElapsed = 0;
    this.waveSpawnCursor = 0;
    this.zombiesDefeated = 0;
    this.selectedSeed = null;
    this.toolMode = 'none';
    this.skySunTimer = 5.0;
    this.hitstopTimer = 0;
    this.trauma = 0;
    this.statusMessage = 'Click vào cây bất kỳ (hoặc nhấn [F]) để kích hoạt Plant Food!';
    this.statusTimer = 4.5;
    this.lastTriggeredSkill = null;

    for (const type of PLANT_ORDER) {
      this.seedCooldowns[type] = 0;
    }

    // Seed starter defenders so the garden feels responsive immediately
    this.plants = [
      createPlantEntity(this.nextId('p'), 'sunflower', 2, 0),
      createPlantEntity(this.nextId('p'), 'peashooter', 2, 2),
      createPlantEntity(this.nextId('p'), 'wallnut', 2, 4),
    ];
    this.zombies = [];
    this.projectiles = [];
    this.pickups = [];
    this.banners = [];
    this.resetMowers();

    for (const p of this.particles) p.active = false;
    document.body.dataset.state = 'playing';
    this.emitHud();
  }

  public pauseGame() {
    if (this.phase === 'playing') {
      this.phase = 'paused';
      document.body.dataset.state = 'paused';
      this.emitHud();
    }
  }

  public resumeGame() {
    if (this.phase === 'paused') {
      this.phase = 'playing';
      document.body.dataset.state = 'playing';
      this.emitHud();
    }
  }

  public returnToTitle() {
    this.setupTitleShowcase();
    document.body.dataset.state = 'title';
    this.emitHud();
  }

  public toggleMute(): boolean {
    gardenAudio.muted = !gardenAudio.muted;
    this.emitHud();
    return gardenAudio.muted;
  }

  public selectSeed(type: PlantType) {
    if (this.phase !== 'playing') return;
    if (this.selectedSeed === type) {
      this.selectedSeed = null;
    } else {
      this.selectedSeed = type;
      this.toolMode = 'none';
    }
    this.emitHud();
  }

  public togglePlantFoodMode() {
    if (this.phase !== 'playing') return;
    this.selectedSeed = null;
    this.toolMode = this.toolMode === 'plant_food' ? 'none' : 'plant_food';
    if (this.toolMode === 'plant_food' && this.plantFood <= 0) {
      this.setStatus('Hết Plant Food — hạ Zombie phát sáng xanh để nhận thêm!', 3.0);
    }
    this.emitHud();
  }

  public toggleShovelMode() {
    if (this.phase !== 'playing') return;
    this.selectedSeed = null;
    this.toolMode = this.toolMode === 'shovel' ? 'none' : 'shovel';
    this.emitHud();
  }

  public handlePointerMove(clientX: number, clientY: number) {
    if (this.phase !== 'playing') {
      if (this.hoverCell !== null) {
        this.hoverCell = null;
      }
      return;
    }
    const rect = this.canvas.getBoundingClientRect();
    const px = clientX - rect.left;
    const py = clientY - rect.top;
    const cell = screenToGrid(px, py, this.board);
    const changed =
      cell?.row !== this.hoverCell?.row || cell?.col !== this.hoverCell?.col;
    this.hoverCell = cell;
    if (changed) {
      this.emitHud();
    }
  }

  public handlePointerLeave() {
    if (this.hoverCell !== null) {
      this.hoverCell = null;
      this.emitHud();
    }
  }

  public handlePointerDown(clientX: number, clientY: number) {
    if (this.phase !== 'playing') return;
    const rect = this.canvas.getBoundingClientRect();
    const px = clientX - rect.left;
    const py = clientY - rect.top;

    // 1. Check pickups first (Sun & Plant Food leaves)
    for (const pickup of this.pickups) {
      if (pickup.collecting) continue;
      const dist = Math.hypot(px - pickup.x, py - pickup.y);
      if (dist <= 34) {
        this.collectPickup(pickup);
        return;
      }
    }

    // 2. Check grid cell
    const cell = screenToGrid(px, py, this.board);
    if (!cell) return;

    const existing = this.plants.find(
      (p) => p.row === cell.row && p.col === cell.col && p.hp > 0
    );

    // 3. Shovel removal
    if (this.toolMode === 'shovel') {
      if (existing) {
        const refund = Math.round(PLANT_CONFIGS[existing.type].cost * 0.25);
        this.sun += refund;
        existing.hp = 0;
        this.plants = this.plants.filter((p) => p.hp > 0);
        const center = gridToCenter(cell.row, cell.col, this.board);
        this.spawnSparkleBurst(center.x, center.y, ['#86efac', '#cbd5e1', '#ffffff'], 12, 'leaf');
        gardenAudio.playDig();
        this.toolMode = 'none';
        this.setStatus(`Đã đào cây (+${refund} Mặt Trời)`, 2.0);
        this.emitHud();
      }
      return;
    }

    // 4. Plant new seed if a seed packet is selected
    if (this.selectedSeed !== null) {
      const seed = this.selectedSeed;
      const check = canPlacePlant({
        sun: this.sun,
        seedType: seed,
        cooldownRemaining: this.seedCooldowns[seed],
        row: cell.row,
        col: cell.col,
        existingPlants: this.plants,
      });

      if (!check.ok) {
        this.setStatus(check.reason ?? 'Không thể trồng ở ô này.', 2.2);
        this.emitHud();
        return;
      }

      const cfg = PLANT_CONFIGS[seed];
      this.sun -= cfg.cost;
      this.seedCooldowns[seed] = cfg.cooldown;
      const planted = createPlantEntity(this.nextId('p'), seed, cell.row, cell.col);
      this.plants.push(planted);
      this.selectedSeed = null;

      const center = gridToCenter(cell.row, cell.col, this.board);
      this.spawnSparkleBurst(center.x, center.y, cfg.sparkleColors, 14, 'star');
      gardenAudio.playPlant();
      this.emitHud();
      return;
    }

    // 5. Direct click on a plant (with Plant Food mode armed OR default click) -> Trigger Plant Food!
    if (existing) {
      this.triggerPlantFoodOnPlant(existing);
    }
  }

  public triggerPlantFoodOnPlant(plant: PlantEntity): boolean {
    const check = canActivatePlantFood(plant, this.plantFood);
    if (!check.ok) {
      this.setStatus(check.reason ?? 'Không thể kích hoạt Plant Food.', 2.5);
      this.emitHud();
      return false;
    }

    this.plantFood -= 1;
    this.plantFoodUsed += 1;
    this.score += 120;
    this.toolMode = 'none';

    const cfg = PLANT_CONFIGS[plant.type];
    const outcome = applyPlantFoodActivation(plant);
    const center = gridToCenter(plant.row, plant.col, this.board);

    // Hitstop + subtle screen shake + Web Audio arpeggio
    this.hitstopTimer = 0.045;
    this.trauma = Math.min(0.65, this.trauma + 0.36);
    gardenAudio.playPlantFoodSkill(plant.type);

    // Core sparkling burst + expanding rings!
    this.spawnShockwaveRing(center.x, center.y, cfg.sparkleColors[0], this.board.cellW * 1.1);
    this.spawnShockwaveRing(center.x, center.y, '#ffffff', this.board.cellW * 0.72);
    this.spawnSparkleBurst(center.x, center.y, cfg.sparkleColors, 34, 'star');
    this.spawnSparkleBurst(center.x, center.y, cfg.sparkleColors, 18, 'orb');

    // Floating Vietnamese banner
    this.banners.push({
      id: this.nextId('b'),
      x: center.x,
      y: center.y - this.board.cellH * 0.45,
      text: `✦ ${cfg.plantFoodSkillName}!`,
      subtext: cfg.name,
      color: cfg.sparkleColors[0],
      life: 1.75,
      maxLife: 1.75,
    });

    this.lastTriggeredSkill = {
      plantName: cfg.name,
      skillName: cfg.plantFoodSkillName,
      accentColor: cfg.accentColor,
      timestamp: Date.now(),
    };

    // Immediate special skill effects per plant type
    if (plant.type === 'sunflower') {
      // Spawn 6 golden Sun orbs bursting radially (150 Sun total)
      for (let i = 0; i < 6; i++) {
        const angle = (i / 6) * Math.PI * 2 - Math.PI / 2;
        const ox = center.x + Math.cos(angle) * 44;
        const oy = center.y + Math.sin(angle) * 28;
        this.pickups.push({
          id: this.nextId('sun'),
          kind: 'sun',
          x: center.x,
          y: center.y - 10,
          targetY: Math.min(this.board.top + this.board.height - 22, Math.max(this.board.top + 22, oy)),
          vy: -110 + Math.sin(angle) * 45,
          value: 25,
          lifeTimer: 11,
          maxLife: 11,
          sparklePhase: i * 0.9,
          collecting: false,
          collectProgress: 0,
          startX: ox,
          startY: oy,
        });
        // Gently nudge x toward radial spread
        const last = this.pickups[this.pickups.length - 1];
        last.x = ox;
      }

      // Heal nearby plants by 30%
      for (const neighbor of this.plants) {
        if (neighbor.hp <= 0) continue;
        const d = Math.hypot(neighbor.row - plant.row, neighbor.col - plant.col);
        if (d <= outcome.healRadiusTiles) {
          neighbor.hp = Math.min(
            neighbor.maxHp,
            neighbor.hp + Math.round(neighbor.maxHp * outcome.healRatio)
          );
          const nc = gridToCenter(neighbor.row, neighbor.col, this.board);
          this.spawnSparkleBurst(nc.x, nc.y, ['#fde047', '#4ade80', '#ffffff'], 10, 'star');
        }
      }
      this.setStatus('Hướng Dương bùng nổ +150 Mặt Trời & hồi máu cây lân cận!', 3.2);
    } else if (plant.type === 'peashooter') {
      this.setStatus('Đậu Bắn Súng kích hoạt Liên Thanh Đậu Thần!', 3.0);
    } else if (plant.type === 'snowpea') {
      // Freeze all zombies in this row immediately + sweeping lane sparkles
      for (const z of this.zombies) {
        if (!z.isDead && z.row === plant.row && z.x >= plant.col - 0.3) {
          z.freezeTimer = Math.max(z.freezeTimer, outcome.freezeRowDuration);
          z.chillTimer = Math.max(z.chillTimer, 6.0);
          const zx = this.board.left + z.x * this.board.cellW;
          const zy = this.board.top + (z.row + 0.5) * this.board.cellH;
          this.spawnSparkleBurst(zx, zy, ['#bae6fd', '#38bdf8', '#ffffff'], 14, 'shard');
        }
      }
      for (let c = plant.col + 1; c < GRID_COLS; c++) {
        const lc = gridToCenter(plant.row, c, this.board);
        this.spawnSparkleBurst(lc.x, lc.y, ['#e0f2fe', '#38bdf8', '#ffffff'], 6, 'shard');
      }
      this.setStatus('Đậu Băng Giá đóng băng toàn hàng & phóng 16 mảnh băng!', 3.2);
    } else if (plant.type === 'wallnut') {
      // Shockwave pushback + diamond glints
      this.spawnShockwaveRing(center.x, center.y, '#60a5fa', this.board.cellW * 2.1);
      for (const z of this.zombies) {
        if (!z.isDead) {
          const d = Math.hypot(z.row - plant.row, z.x - plant.col);
          if (d <= outcome.knockbackRadiusTiles) {
            z.x = Math.min(9.2, z.x + outcome.knockbackTiles);
            this.damageZombieAndReward(z, 45);
          }
        }
      }
      this.spawnSparkleBurst(center.x, center.y, ['#60a5fa', '#e0f2fe', '#fde047'], 28, 'shard');
      this.setStatus('Hạt Óc Chó bọc Giáp Kim Cương +600 & đẩy lùi Zombie!', 3.2);
    } else if (plant.type === 'snapdragon') {
      // 3-lane Phoenix Inferno Wave
      for (const lane of outcome.infernoLanes) {
        for (let c = plant.col; c <= Math.min(GRID_COLS - 1, plant.col + 4); c++) {
          const fc = gridToCenter(lane, c, this.board);
          this.spawnSparkleBurst(fc.x, fc.y, ['#fb923c', '#ef4444', '#fef08a'], 10, 'flame');
          this.spawnSparkleBurst(fc.x, fc.y, ['#fef08a', '#ffffff', '#fb7185'], 5, 'star');
        }
      }
      for (const z of this.zombies) {
        if (
          !z.isDead &&
          outcome.infernoLanes.includes(z.row) &&
          z.x >= plant.col - 0.35 &&
          z.x <= outcome.infernoMaxCol
        ) {
          z.burnTimer = 4.0;
          z.freezeTimer = 0;
          this.damageZombieAndReward(z, outcome.infernoDamage);
        }
      }
      this.setStatus('Hoa Hỏa Long tung Phượng Hoàng Lửa thiêu rụi 3 hàng!', 3.2);
    }

    this.emitHud();
    return true;
  }

  private collectPickup(pickup: LawnPickup) {
    pickup.collecting = true;
    pickup.collectProgress = 0;
    pickup.startX = pickup.x;
    pickup.startY = pickup.y;

    if (pickup.kind === 'sun') {
      this.sun += pickup.value;
      this.score += 15;
      gardenAudio.playPickup(false);
      this.spawnSparkleBurst(pickup.x, pickup.y, ['#fde047', '#f59e0b', '#ffffff'], 12, 'star');
    } else {
      const prev = this.plantFood;
      this.plantFood = addPlantFoodStock(this.plantFood, 1);
      this.score += 50;
      gardenAudio.playPickup(true);
      this.spawnSparkleBurst(pickup.x, pickup.y, ['#4ade80', '#fde047', '#ffffff'], 18, 'star');
      this.banners.push({
        id: this.nextId('b'),
        x: pickup.x,
        y: pickup.y - 14,
        text: prev < MAX_PLANT_FOOD ? '+1 Plant Food ✦' : 'Plant Food đã đầy!',
        color: '#86efac',
        life: 1.2,
        maxLife: 1.2,
      });
    }
    this.emitHud();
  }

  private setStatus(msg: string, duration = 2.6) {
    this.statusMessage = msg;
    this.statusTimer = duration;
  }

  private startLoop() {
    this.lastTimestamp = performance.now();
    const isHeadless = typeof navigator !== 'undefined' && Boolean(navigator.webdriver);
    let timeoutId: number | null = null;

    const tick = (now: number) => {
      const rawDt = Math.max(0, (now - this.lastTimestamp) / 1000);
      this.lastTimestamp = now;
      const dt = Math.min(rawDt, 0.05);

      this.update(dt);
      this.render();

      if (this.rafId === null) return;
      if (isHeadless) {
        timeoutId = window.setTimeout(() => {
          if (this.rafId !== null) {
            this.rafId = requestAnimationFrame(tick);
          }
        }, 28);
      } else {
        this.rafId = requestAnimationFrame(tick);
      }
    };
    this.rafId = requestAnimationFrame(tick);

    const origDestroy = this.destroy.bind(this);
    this.destroy = () => {
      if (timeoutId !== null) clearTimeout(timeoutId);
      origDestroy();
    };
  }

  private update(dt: number) {
    this.elapsedTime += dt;

    // Always update particles, banners, and trauma in real dt even during hitstop
    this.updateParticles(dt);
    this.updateBanners(dt);
    this.trauma = Math.max(0, this.trauma - dt * 1.6);

    if (this.statusTimer > 0) {
      this.statusTimer -= dt;
      if (this.statusTimer <= 0) {
        this.statusMessage = null;
      }
    }

    if (this.phase === 'title') {
      // Gentle ambient sparkles on title backdrop
      if (Math.random() < dt * 4.5 && this.plants.length > 0) {
        const p = this.plants[Math.floor(Math.random() * this.plants.length)];
        const c = gridToCenter(p.row, p.col, this.board);
        const cfg = PLANT_CONFIGS[p.type];
        this.spawnSparkleBurst(
          c.x + (Math.random() - 0.5) * 26,
          c.y + (Math.random() - 0.5) * 26,
          cfg.sparkleColors,
          2,
          'star'
        );
      }
      return;
    }

    if (this.phase !== 'playing') return;

    if (this.hitstopTimer > 0) {
      this.hitstopTimer = Math.max(0, this.hitstopTimer - dt);
      return;
    }

    // Seed cooldowns
    for (const type of PLANT_ORDER) {
      if (this.seedCooldowns[type] > 0) {
        this.seedCooldowns[type] = Math.max(0, this.seedCooldowns[type] - dt);
      }
    }

    // Sky Sun drops
    this.skySunTimer -= dt;
    if (this.skySunTimer <= 0) {
      this.skySunTimer = 7.5 + Math.random() * 2.5;
      const col = Math.floor(Math.random() * GRID_COLS);
      const row = Math.floor(Math.random() * GRID_ROWS);
      const center = gridToCenter(row, col, this.board);
      this.pickups.push({
        id: this.nextId('sun'),
        kind: 'sun',
        x: center.x,
        y: this.board.top - 12,
        targetY: center.y,
        vy: 56,
        value: 25,
        lifeTimer: 10,
        maxLife: 10,
        sparklePhase: Math.random() * Math.PI * 2,
        collecting: false,
        collectProgress: 0,
        startX: center.x,
        startY: center.y,
      });
    }

    // Wave spawning
    this.updateWaveSpawner(dt);

    // Update plants & Plant Food sustained skills
    this.updatePlants(dt);

    // Update projectiles
    this.updateProjectiles(dt);

    // Update zombies
    this.updateZombies(dt);

    // Update lawnmowers
    this.updateMowers(dt);

    // Update pickups
    this.updatePickups(dt);

    // Check victory
    const waveDef = WAVE_DEFINITIONS[this.waveIndex];
    const waveDoneSpawning = waveDef ? this.waveSpawnCursor >= waveDef.spawns.length : true;
    const anyAliveZombie = this.zombies.some((z) => !z.isDead);
    if (waveDoneSpawning && !anyAliveZombie && this.zombies.length === 0) {
      if (this.waveIndex < WAVE_DEFINITIONS.length - 1) {
        this.waveIndex += 1;
        this.waveElapsed = 0;
        this.waveSpawnCursor = 0;
        this.setStatus(WAVE_DEFINITIONS[this.waveIndex].title, 3.2);
        this.emitHud();
      } else {
        this.phase = 'victory';
        document.body.dataset.state = 'gameover';
        gardenAudio.playVictory();
        this.emitHud();
        return;
      }
    }

    this.hudEmitTimer += dt;
    if (this.hudEmitTimer >= 0.12) {
      this.hudEmitTimer = 0;
      this.emitHud();
    }
  }

  private updateWaveSpawner(dt: number) {
    const wave = WAVE_DEFINITIONS[this.waveIndex];
    if (!wave) return;
    this.waveElapsed += dt;
    while (
      this.waveSpawnCursor < wave.spawns.length &&
      this.waveElapsed >= wave.spawns[this.waveSpawnCursor].delay
    ) {
      const spawn = wave.spawns[this.waveSpawnCursor];
      this.zombies.push(
        createZombieEntity(this.nextId('z'), spawn.type as ZombieType, spawn.row, 9.35)
      );
      this.waveSpawnCursor += 1;
    }
  }

  private updatePlants(dt: number) {
    for (const plant of this.plants) {
      if (plant.hp <= 0) continue;

      plant.recoil = Math.max(0, plant.recoil - dt * 5);
      plant.hitFlash = Math.max(0, plant.hitFlash - dt);

      const center = gridToCenter(plant.row, plant.col, this.board);
      const cfg = PLANT_CONFIGS[plant.type];

      // Plant Food active skill choreography
      if (plant.plantFoodTimer > 0) {
        plant.plantFoodTimer = Math.max(0, plant.plantFoodTimer - dt);

        // Continuous ambient sparkles while active
        if (Math.random() < dt * 24) {
          this.spawnSparkleBurst(
            center.x + (Math.random() - 0.5) * this.board.cellW * 0.75,
            center.y + (Math.random() - 0.5) * this.board.cellH * 0.75,
            cfg.sparkleColors,
            1,
            'star'
          );
        }

        if (plant.type === 'peashooter' || plant.type === 'snowpea') {
          plant.plantFoodSubTimer -= dt;
          if (plant.plantFoodShotsRemaining > 0 && plant.plantFoodSubTimer <= 0) {
            plant.plantFoodSubTimer = plant.type === 'peashooter' ? 0.055 : 0.095;
            plant.plantFoodShotsRemaining -= 1;
            plant.recoil = 0.75;

            this.projectiles.push({
              id: this.nextId('proj'),
              kind: plant.type === 'peashooter' ? 'pea' : 'ice_shard',
              row: plant.row,
              x: plant.col + 0.42,
              speed: plant.type === 'peashooter' ? 6.8 : 6.4,
              damage: plant.type === 'peashooter' ? 24 : 34,
              pierce: plant.type === 'snowpea' ? 3 : 1,
              chills: plant.type === 'snowpea',
              knockback: 0,
              hitIds: [],
            });
            if (plant.plantFoodShotsRemaining % 3 === 0) {
              gardenAudio.playShoot(plant.type === 'snowpea');
            }
          } else if (
            plant.type === 'peashooter' &&
            plant.plantFoodShotsRemaining === 0 &&
            !plant.plantFoodMegaFired
          ) {
            plant.plantFoodMegaFired = true;
            plant.recoil = 1;
            this.projectiles.push({
              id: this.nextId('proj'),
              kind: 'mega_pea',
              row: plant.row,
              x: plant.col + 0.45,
              speed: 5.5,
              damage: 145,
              pierce: 2,
              chills: false,
              knockback: 0.95,
              hitIds: [],
            });
            this.spawnSparkleBurst(center.x + 22, center.y - 6, cfg.sparkleColors, 14, 'star');
          }
        }
        continue;
      }

      // Regular plant behavior
      plant.attackTimer -= dt;
      if (plant.type === 'sunflower') {
        if (plant.attackTimer <= 0) {
          plant.attackTimer = 9.5;
          plant.recoil = 0.8;
          this.pickups.push({
            id: this.nextId('sun'),
            kind: 'sun',
            x: center.x + (Math.random() - 0.5) * 18,
            y: center.y - 12,
            targetY: center.y + 18,
            vy: -75,
            value: 25,
            lifeTimer: 10,
            maxLife: 10,
            sparklePhase: Math.random() * Math.PI * 2,
            collecting: false,
            collectProgress: 0,
            startX: center.x,
            startY: center.y,
          });
          this.spawnSparkleBurst(center.x, center.y - 10, cfg.sparkleColors, 6, 'star');
        }
      } else if (plant.type === 'peashooter' || plant.type === 'snowpea') {
        const hasTargetInLane = this.zombies.some(
          (z) => !z.isDead && z.row === plant.row && z.x >= plant.col - 0.1 && z.x <= 9.4
        );
        if (hasTargetInLane && plant.attackTimer <= 0) {
          plant.attackTimer = plant.type === 'peashooter' ? 1.45 : 1.55;
          plant.recoil = 0.7;
          this.projectiles.push({
            id: this.nextId('proj'),
            kind: plant.type === 'snowpea' ? 'snow_pea' : 'pea',
            row: plant.row,
            x: plant.col + 0.4,
            speed: 4.9,
            damage: plant.type === 'snowpea' ? 24 : 22,
            pierce: 1,
            chills: plant.type === 'snowpea',
            knockback: 0,
            hitIds: [],
          });
          gardenAudio.playShoot(plant.type === 'snowpea');
        }
      } else if (plant.type === 'snapdragon') {
        const hasCloseTarget = this.zombies.some(
          (z) =>
            !z.isDead &&
            Math.abs(z.row - plant.row) <= 1 &&
            z.x >= plant.col - 0.15 &&
            z.x <= plant.col + 2.65
        );
        if (hasCloseTarget && plant.attackTimer <= 0) {
          plant.attackTimer = 1.85;
          plant.recoil = 0.9;
          for (const z of this.zombies) {
            if (
              !z.isDead &&
              Math.abs(z.row - plant.row) <= 1 &&
              z.x >= plant.col - 0.15 &&
              z.x <= plant.col + 2.65
            ) {
              z.burnTimer = Math.max(z.burnTimer, 1.5);
              z.freezeTimer = 0;
              this.damageZombieAndReward(z, 32);
            }
          }
          this.spawnSparkleBurst(center.x + 36, center.y, ['#fb923c', '#ef4444', '#fef08a'], 12, 'flame');
        }
      }
    }

    this.plants = this.plants.filter((p) => p.hp > 0);
  }

  private updateProjectiles(dt: number) {
    const remaining: Projectile[] = [];
    for (const proj of this.projectiles) {
      proj.x += proj.speed * dt;
      if (proj.x > 9.7) continue;

      if (proj.kind === 'mega_pea' || proj.kind === 'ice_shard') {
        if (Math.random() < dt * 28) {
          const px = this.board.left + proj.x * this.board.cellW;
          const py = this.board.top + (proj.row + 0.42) * this.board.cellH;
          this.spawnSparkleBurst(
            px,
            py,
            proj.kind === 'mega_pea'
              ? ['#4ade80', '#fde047', '#ffffff']
              : ['#bae6fd', '#38bdf8', '#ffffff'],
            1,
            'star'
          );
        }
      }

      let consumed = false;
      for (const z of this.zombies) {
        if (z.isDead || z.row !== proj.row) continue;
        if (proj.hitIds.includes(z.id)) continue;
        if (Math.abs(z.x - proj.x) <= 0.34) {
          proj.hitIds.push(z.id);
          const hadArmor = z.armorHp > 0;
          this.damageZombieAndReward(z, proj.damage);
          if (proj.chills) {
            z.chillTimer = Math.max(z.chillTimer, 3.2);
          }
          if (proj.knockback > 0) {
            z.x = Math.min(9.2, z.x + proj.knockback);
          }
          const hx = this.board.left + proj.x * this.board.cellW;
          const hy = this.board.top + (proj.row + 0.45) * this.board.cellH;
          this.spawnSparkleBurst(
            hx,
            hy,
            proj.chills ? ['#38bdf8', '#e0f2fe', '#ffffff'] : ['#4ade80', '#fef08a', '#ffffff'],
            proj.kind === 'mega_pea' ? 14 : 6,
            'star'
          );
          gardenAudio.playHit(hadArmor);

          proj.pierce -= 1;
          if (proj.pierce <= 0) {
            consumed = true;
            break;
          }
        }
      }
      if (!consumed) {
        remaining.push(proj);
      }
    }
    this.projectiles = remaining;
  }

  private damageZombieAndReward(z: ZombieEntity, damage: number) {
    const res = applyDamageToZombie(z, damage);
    if (res.killed) {
      this.zombiesDefeated += 1;
      this.score += z.type === 'buckethead' ? 80 : z.carriesPlantFood ? 90 : 50;
      const zx = this.board.left + z.x * this.board.cellW;
      const zy = this.board.top + (z.row + 0.5) * this.board.cellH;

      if (z.carriesPlantFood) {
        // Drop collectible Plant Food Leaf on the lawn!
        this.pickups.push({
          id: this.nextId('pf'),
          kind: 'plant_food',
          x: Math.min(this.board.left + this.board.width - 28, Math.max(this.board.left + 28, zx)),
          y: zy - 12,
          targetY: zy + 10,
          vy: -85,
          value: 1,
          lifeTimer: 12,
          maxLife: 12,
          sparklePhase: 0,
          collecting: false,
          collectProgress: 0,
          startX: zx,
          startY: zy,
        });
        this.spawnSparkleBurst(zx, zy, ['#4ade80', '#fde047', '#ffffff'], 22, 'star');
      }
    }
  }

  private updateZombies(dt: number) {
    const alive: ZombieEntity[] = [];
    for (const z of this.zombies) {
      z.hitFlash = Math.max(0, z.hitFlash - dt);
      if (z.isDead) {
        z.koTimer -= dt;
        if (z.koTimer > 0) alive.push(z);
        continue;
      }

      if (z.freezeTimer > 0) z.freezeTimer = Math.max(0, z.freezeTimer - dt);
      if (z.chillTimer > 0) z.chillTimer = Math.max(0, z.chillTimer - dt);
      if (z.burnTimer > 0) {
        z.burnTimer = Math.max(0, z.burnTimer - dt);
        this.damageZombieAndReward(z, 18 * dt);
        if (z.isDead) {
          alive.push(z);
          continue;
        }
      }

      // Check plant collision in lane
      const blocker = this.plants.find(
        (p) => p.hp > 0 && p.row === z.row && Math.abs(z.x - (p.col + 0.15)) <= 0.36
      );

      if (blocker && z.freezeTimer <= 0) {
        if (z.type === 'runner' && !z.hasVaulted && blocker.diamondArmor <= 0) {
          z.hasVaulted = true;
          z.x = blocker.col - 0.55;
        } else {
          const bite = applyDamageToPlant(blocker, z.damagePerSec * dt);
          if (bite.destroyed) {
            this.plants = this.plants.filter((p) => p.hp > 0);
          }
          alive.push(z);
          continue;
        }
      }

      const speed = getZombieEffectiveSpeed(z);
      z.x -= speed * dt;
      z.walkPhase += speed * dt * 11;

      // Trigger Lawnmower or Defeat
      if (z.x <= -0.15) {
        const mower = this.mowers.find((m) => m.row === z.row);
        if (mower && !mower.used) {
          mower.active = true;
          mower.used = true;
          gardenAudio.playMower();
        } else if (z.x <= -0.45) {
          this.phase = 'defeat';
          document.body.dataset.state = 'gameover';
          gardenAudio.playDefeat();
          this.emitHud();
          return;
        }
      }

      alive.push(z);
    }
    this.zombies = alive;
  }

  private updateMowers(dt: number) {
    for (const mower of this.mowers) {
      if (!mower.active) continue;
      mower.x += 7.2 * dt;
      for (const z of this.zombies) {
        if (!z.isDead && z.row === mower.row && Math.abs(z.x - mower.x) <= 0.55) {
          this.damageZombieAndReward(z, 9999);
          const zx = this.board.left + z.x * this.board.cellW;
          const zy = this.board.top + (z.row + 0.5) * this.board.cellH;
          this.spawnSparkleBurst(zx, zy, ['#fde047', '#ef4444', '#ffffff'], 12, 'star');
        }
      }
      if (mower.x > 9.8) {
        mower.active = false;
      }
    }
  }

  private updatePickups(dt: number) {
    const remaining: LawnPickup[] = [];
    for (const p of this.pickups) {
      p.sparklePhase += dt * 4;
      if (p.collecting) {
        p.collectProgress = Math.min(1, p.collectProgress + dt * 3.8);
        const destX = p.kind === 'plant_food' ? this.width * 0.28 : 96;
        const destY = 42;
        p.x = p.startX + (destX - p.startX) * p.collectProgress;
        p.y = p.startY + (destY - p.startY) * p.collectProgress;
        if (p.collectProgress < 1) {
          remaining.push(p);
        }
        continue;
      }

      if (p.y < p.targetY) {
        p.vy += 190 * dt;
        p.y = Math.min(p.targetY, p.y + p.vy * dt);
      }

      if (p.kind === 'plant_food' && Math.random() < dt * 7) {
        this.spawnSparkleBurst(p.x, p.y, ['#4ade80', '#fef08a', '#ffffff'], 1, 'star');
      }

      p.lifeTimer -= dt;
      if (p.lifeTimer <= 0) {
        // Auto-collect Plant Food leaves smoothly so players never lose hard-earned drops!
        if (p.kind === 'plant_food') {
          this.collectPickup(p);
          remaining.push(p);
        }
        continue;
      }
      remaining.push(p);
    }
    this.pickups = remaining;
  }

  private spawnSparkleBurst(
    x: number,
    y: number,
    colors: [string, string, string],
    count: number,
    kind: SparkleParticle['kind']
  ) {
    for (let i = 0; i < count; i++) {
      const p = this.particles[this.particleCursor];
      this.particleCursor = (this.particleCursor + 1) % PARTICLE_POOL_SIZE;

      const angle = Math.random() * Math.PI * 2;
      const speed = kind === 'flame' ? 40 + Math.random() * 140 : 35 + Math.random() * 185;
      p.active = true;
      p.kind = kind;
      p.x = x + (Math.random() - 0.5) * 14;
      p.y = y + (Math.random() - 0.5) * 14;
      p.vx = Math.cos(angle) * speed;
      p.vy = Math.sin(angle) * speed - (kind === 'flame' ? 50 : 28);
      p.size = kind === 'star' ? 5 + Math.random() * 7 : 4 + Math.random() * 6;
      p.maxSize = p.size;
      p.alpha = 1;
      p.rotation = Math.random() * Math.PI * 2;
      p.vRot = (Math.random() - 0.5) * 7;
      p.maxLife = 0.45 + Math.random() * 0.55;
      p.life = p.maxLife;
      p.color = colors[i % colors.length];
      p.twinklePhase = Math.random() * Math.PI * 2;
      p.additive = kind === 'star' || kind === 'orb' || kind === 'flame';
    }
  }

  private spawnShockwaveRing(x: number, y: number, color: string, maxRadius: number) {
    const p = this.particles[this.particleCursor];
    this.particleCursor = (this.particleCursor + 1) % PARTICLE_POOL_SIZE;

    p.active = true;
    p.kind = 'ring';
    p.x = x;
    p.y = y;
    p.vx = 0;
    p.vy = 0;
    p.size = 10;
    p.maxSize = maxRadius;
    p.alpha = 0.95;
    p.rotation = 0;
    p.vRot = 0;
    p.maxLife = 0.45;
    p.life = p.maxLife;
    p.color = color;
    p.twinklePhase = 0;
    p.additive = true;
  }

  private updateParticles(dt: number) {
    for (let i = 0; i < PARTICLE_POOL_SIZE; i++) {
      const p = this.particles[i];
      if (!p.active) continue;
      p.life -= dt;
      if (p.life <= 0) {
        p.active = false;
        continue;
      }
      if (p.kind === 'ring') {
        const progress = 1 - p.life / p.maxLife;
        p.size = 10 + (p.maxSize - 10) * (1 - Math.pow(1 - progress, 3));
      } else {
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.vx *= 0.94;
        p.vy *= 0.94;
        p.rotation += p.vRot * dt;
        p.twinklePhase += dt * 16;
      }
    }
  }

  private updateBanners(dt: number) {
    const next: FloatingBanner[] = [];
    for (const b of this.banners) {
      b.life -= dt;
      b.y -= 26 * dt;
      if (b.life > 0) next.push(b);
    }
    this.banners = next;
  }

  private render() {
    const shakeMag = this.trauma * this.trauma * 8;
    const shakeX = shakeMag > 0.1 ? (Math.random() - 0.5) * 2 * shakeMag : 0;
    const shakeY = shakeMag > 0.1 ? (Math.random() - 0.5) * 2 * shakeMag : 0;

    this.renderer.render(this.ctx, {
      width: this.width,
      height: this.height,
      time: this.elapsedTime,
      board: this.board,
      plants: this.plants,
      zombies: this.zombies,
      projectiles: this.projectiles,
      pickups: this.pickups,
      particles: this.particles,
      banners: this.banners,
      mowers: this.mowers,
      hoverCell: this.hoverCell,
      selectedSeed: this.selectedSeed,
      toolMode: this.toolMode,
      plantFoodStock: this.plantFood,
      shakeX,
      shakeY,
      isTitleBackdrop: this.phase === 'title',
    });
  }

  public emitHud() {
    const waveDef = WAVE_DEFINITIONS[this.waveIndex];
    const totalSpawns = waveDef ? waveDef.spawns.length : 1;
    const hovered = this.hoverCell
      ? this.plants.find(
          (p) => p.row === this.hoverCell!.row && p.col === this.hoverCell!.col && p.hp > 0
        ) ?? null
      : null;

    this.onHudUpdate({
      phase: this.phase,
      sun: this.sun,
      plantFood: this.plantFood,
      maxPlantFood: MAX_PLANT_FOOD,
      plantFoodUsed: this.plantFoodUsed,
      score: this.score,
      wave: this.waveIndex + 1,
      totalWaves: WAVE_DEFINITIONS.length,
      waveProgress: totalSpawns > 0 ? this.waveSpawnCursor / totalSpawns : 0,
      zombiesDefeated: this.zombiesDefeated,
      plantsAlive: this.plants.length,
      selectedSeed: this.selectedSeed,
      toolMode: this.toolMode,
      seedCooldowns: { ...this.seedCooldowns },
      hoveredPlant: hovered
        ? {
            id: hovered.id,
            type: hovered.type,
            name: PLANT_CONFIGS[hovered.type].name,
            skillName: PLANT_CONFIGS[hovered.type].plantFoodSkillName,
            skillDesc: PLANT_CONFIGS[hovered.type].plantFoodSkillDesc,
            hp: Math.round(hovered.hp),
            maxHp: hovered.maxHp,
            diamondArmor: Math.round(hovered.diamondArmor),
            isActivating: hovered.plantFoodTimer > 0,
          }
        : null,
      lastTriggeredSkill: this.lastTriggeredSkill,
      statusMessage: this.statusMessage,
      muted: gardenAudio.muted,
    });
  }

  public destroy() {
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
    this.resizeObserver?.disconnect();
  }
}
