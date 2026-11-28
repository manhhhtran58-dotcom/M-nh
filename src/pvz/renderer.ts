import { GRID_COLS, GRID_ROWS, PLANT_CONFIGS } from './constants';
import { gridToCenter } from './rules';
import {
  BoardRect,
  FloatingBanner,
  LawnMower,
  LawnPickup,
  PlantEntity,
  PlantType,
  Projectile,
  SparkleParticle,
  ToolMode,
  ZombieEntity,
} from './types';

export interface RenderContextState {
  width: number;
  height: number;
  time: number;
  board: BoardRect;
  plants: PlantEntity[];
  zombies: ZombieEntity[];
  projectiles: Projectile[];
  pickups: LawnPickup[];
  particles: SparkleParticle[];
  banners: FloatingBanner[];
  mowers: LawnMower[];
  hoverCell: { row: number; col: number } | null;
  selectedSeed: PlantType | null;
  toolMode: ToolMode;
  plantFoodStock: number;
  shakeX: number;
  shakeY: number;
  isTitleBackdrop: boolean;
}

export class GardenRenderer {
  private bgCache: HTMLCanvasElement | null = null;
  private cachedW = 0;
  private cachedH = 0;

  private ensureBgCache(width: number, height: number, board: BoardRect): HTMLCanvasElement {
    if (this.bgCache && this.cachedW === width && this.cachedH === height) {
      return this.bgCache;
    }
    const canvas = this.bgCache ?? document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      this.drawStaticBackdrop(ctx, width, height, board);
    }
    this.bgCache = canvas;
    this.cachedW = width;
    this.cachedH = height;
    return canvas;
  }

  private drawStaticBackdrop(
    ctx: CanvasRenderingContext2D,
    width: number,
    height: number,
    board: BoardRect
  ) {
    const bgGrad = ctx.createLinearGradient(0, 0, 0, height);
    bgGrad.addColorStop(0, '#132a1a');
    bgGrad.addColorStop(0.5, '#193722');
    bgGrad.addColorStop(1, '#102215');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, width, height);

    const beamGrad = ctx.createRadialGradient(
      width * 0.14,
      height * 0.1,
      10,
      width * 0.3,
      height * 0.35,
      width * 0.7
    );
    beamGrad.addColorStop(0, 'rgba(253, 224, 71, 0.10)');
    beamGrad.addColorStop(1, 'rgba(253, 224, 71, 0)');
    ctx.fillStyle = beamGrad;
    ctx.fillRect(0, 0, width, height);

    // House porch stone edge on the left
    const porchLeft = Math.max(0, board.left - 84);
    const porchW = board.left - porchLeft;
    const porchGrad = ctx.createLinearGradient(porchLeft, 0, board.left, 0);
    porchGrad.addColorStop(0, '#443d34');
    porchGrad.addColorStop(1, '#6a5e4e');
    ctx.fillStyle = porchGrad;
    ctx.fillRect(porchLeft, board.top - 10, porchW, board.height + 20);

    ctx.strokeStyle = 'rgba(20, 15, 10, 0.3)';
    ctx.lineWidth = 2;
    for (let r = 0; r <= GRID_ROWS; r++) {
      const y = board.top + r * board.cellH;
      ctx.beginPath();
      ctx.moveTo(porchLeft, y);
      ctx.lineTo(board.left, y);
      ctx.stroke();
    }

    // Right zombie approach gravel road
    const roadLeft = board.left + board.width;
    const roadGrad = ctx.createLinearGradient(roadLeft, 0, width, 0);
    roadGrad.addColorStop(0, '#5a4e3f');
    roadGrad.addColorStop(0.35, '#463d31');
    roadGrad.addColorStop(1, '#2a241d');
    ctx.fillStyle = roadGrad;
    ctx.fillRect(roadLeft, board.top - 10, Math.max(0, width - roadLeft), board.height + 20);

    // Wooden borders
    ctx.fillStyle = '#3c2a1e';
    ctx.fillRect(porchLeft, board.top - 12, width - porchLeft, 12);
    ctx.fillRect(porchLeft, board.top + board.height, width - porchLeft, 12);

    // 5x9 Checkerboard Grass
    for (let r = 0; r < GRID_ROWS; r++) {
      for (let c = 0; c < GRID_COLS; c++) {
        const x = board.left + c * board.cellW;
        const y = board.top + r * board.cellH;
        const isEven = (r + c) % 2 === 0;
        ctx.fillStyle = isEven ? '#2f8a3c' : '#267532';
        ctx.fillRect(x, y, board.cellW + 0.5, board.cellH + 0.5);

        ctx.fillStyle = isEven ? 'rgba(134, 239, 172, 0.08)' : 'rgba(20, 83, 45, 0.14)';
        ctx.fillRect(x + 4, y + board.cellH - 7, board.cellW - 8, 3);
      }

      ctx.strokeStyle = 'rgba(255, 255, 255, 0.06)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(board.left, board.top + r * board.cellH);
      ctx.lineTo(board.left + board.width, board.top + r * board.cellH);
      ctx.stroke();
    }

    ctx.strokeStyle = 'rgba(253, 224, 71, 0.15)';
    ctx.lineWidth = 2;
    ctx.strokeRect(board.left, board.top, board.width, board.height);
  }

  public render(ctx: CanvasRenderingContext2D, state: RenderContextState) {
    const { width, height, board, time } = state;
    const bg = this.ensureBgCache(width, height, board);

    ctx.save();
    ctx.drawImage(bg, 0, 0, width, height);
    ctx.translate(state.shakeX, state.shakeY);

    // Lane skill overlays (Snapdragon inferno & Snow Pea blizzard)
    drawLaneOverlays(ctx, board, state.plants);

    // Lawnmowers
    for (const mower of state.mowers) {
      if (!mower.used || mower.active) {
        drawLawnMower(ctx, mower, board, time);
      }
    }

    // Hover highlight & Plant Food target reticle
    if (!state.isTitleBackdrop && state.hoverCell) {
      drawHoverReticle(ctx, state);
    }

    // Plants
    for (const plant of state.plants) {
      if (plant.hp > 0) {
        drawPlant(ctx, plant, board, time);
      }
    }

    // Zombies
    const sortedZombies = [...state.zombies].sort((a, b) => a.row - b.row || a.x - b.x);
    for (const z of sortedZombies) {
      drawZombie(ctx, z, board, time);
    }

    // Projectiles
    for (const proj of state.projectiles) {
      drawProjectile(ctx, proj, board, time);
    }

    // Pooled Sparkles & VFX
    drawParticles(ctx, state.particles);

    // Pickups (Sun & Plant Food leaves)
    for (const p of state.pickups) {
      drawPickup(ctx, p, time);
    }

    // Floating Vietnamese Skill Banners
    for (const banner of state.banners) {
      drawBanner(ctx, banner);
    }

    ctx.restore();
  }
}

function drawLaneOverlays(ctx: CanvasRenderingContext2D, board: BoardRect, plants: PlantEntity[]) {
  for (const plant of plants) {
    if (plant.type === 'snapdragon' && plant.plantFoodTimer > 0) {
      const progress = plant.plantFoodTimer / plant.plantFoodDuration;
      const minR = Math.max(0, plant.row - 1);
      const maxR = Math.min(GRID_ROWS - 1, plant.row + 1);
      const flameX = board.left + plant.col * board.cellW;
      const flameW = Math.min(board.width - plant.col * board.cellW, board.cellW * 4.6);

      ctx.fillStyle = `rgba(251, 146, 60, ${0.28 * progress})`;
      for (let r = minR; r <= maxR; r++) {
        const ly = board.top + r * board.cellH;
        ctx.fillRect(flameX, ly + 4, flameW, board.cellH - 8);
      }
    }

    if (plant.type === 'snowpea' && plant.plantFoodTimer > 0) {
      const progress = plant.plantFoodTimer / plant.plantFoodDuration;
      const ly = board.top + plant.row * board.cellH;
      const lx = board.left + plant.col * board.cellW;
      ctx.fillStyle = `rgba(56, 189, 248, ${0.24 * progress})`;
      ctx.fillRect(lx, ly + 3, board.left + board.width - lx, board.cellH - 6);
    }
  }
}

function drawHoverReticle(ctx: CanvasRenderingContext2D, state: RenderContextState) {
  const { hoverCell, board, plants, selectedSeed, toolMode, plantFoodStock, time } = state;
  if (!hoverCell) return;
  const { row, col } = hoverCell;
  const x = board.left + col * board.cellW;
  const y = board.top + row * board.cellH;
  const cx = x + board.cellW * 0.5;
  const cy = y + board.cellH * 0.5;

  const existing = plants.find((p) => p.row === row && p.col === col && p.hp > 0);

  ctx.save();
  if (toolMode === 'shovel') {
    ctx.strokeStyle = existing ? '#f87171' : 'rgba(248, 113, 113, 0.45)';
    ctx.lineWidth = 2.5;
    ctx.fillStyle = existing ? 'rgba(239, 68, 68, 0.18)' : 'rgba(239, 68, 68, 0.06)';
    ctx.fillRect(x + 3, y + 3, board.cellW - 6, board.cellH - 6);
    ctx.strokeRect(x + 3, y + 3, board.cellW - 6, board.cellH - 6);
  } else if (existing && (toolMode === 'plant_food' || !selectedSeed)) {
    const canFeed = plantFoodStock > 0 && existing.plantFoodTimer <= 0;
    const ringRadius = Math.min(board.cellW, board.cellH) * 0.44;
    ctx.translate(cx, cy);
    ctx.rotate(time * 1.4);
    ctx.setLineDash([7, 5]);
    ctx.lineWidth = 3;
    ctx.strokeStyle = canFeed ? '#fde047' : 'rgba(255,255,255,0.35)';
    ctx.beginPath();
    ctx.arc(0, 0, ringRadius, 0, Math.PI * 2);
    ctx.stroke();

    if (canFeed) {
      for (let i = 0; i < 4; i++) {
        const a = (i * Math.PI) / 2;
        drawFourPointStar(
          ctx,
          Math.cos(a) * ringRadius,
          Math.sin(a) * ringRadius,
          6 + Math.sin(time * 6 + i) * 1.5,
          '#fef08a',
          0.95
        );
      }
    }
  } else if (selectedSeed && !existing) {
    ctx.fillStyle = 'rgba(253, 224, 71, 0.14)';
    ctx.strokeStyle = 'rgba(253, 224, 71, 0.72)';
    ctx.lineWidth = 2;
    ctx.fillRect(x + 3, y + 3, board.cellW - 6, board.cellH - 6);
    ctx.strokeRect(x + 3, y + 3, board.cellW - 6, board.cellH - 6);
  }
  ctx.restore();
}

function drawLawnMower(
  ctx: CanvasRenderingContext2D,
  mower: LawnMower,
  board: BoardRect,
  time: number
) {
  const cx = board.left + mower.x * board.cellW;
  const cy = board.top + (mower.row + 0.55) * board.cellH;
  const scale = Math.min(board.cellW, board.cellH) / 86;

  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(scale, scale);

  ctx.fillStyle = 'rgba(0,0,0,0.28)';
  ctx.beginPath();
  ctx.ellipse(0, 16, 22, 8, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#dc2626';
  ctx.strokeStyle = '#7f1d1d';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(-20, -6, 36, 18, 5);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#e2e8f0';
  ctx.beginPath();
  ctx.roundRect(-8, -14, 16, 10, 3);
  ctx.fill();

  ctx.strokeStyle = '#cbd5e1';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-16, -4);
  ctx.lineTo(-26, -24);
  ctx.stroke();

  const spin = mower.active ? time * 18 : 0;
  for (const wx of [-12, 10]) {
    ctx.save();
    ctx.translate(wx, 12);
    ctx.rotate(spin);
    ctx.fillStyle = '#1e293b';
    ctx.beginPath();
    ctx.arc(0, 0, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#94a3b8';
    ctx.fillRect(-2, -2, 4, 4);
    ctx.restore();
  }

  ctx.restore();
}

function drawPlant(
  ctx: CanvasRenderingContext2D,
  plant: PlantEntity,
  board: BoardRect,
  time: number
) {
  const { x, y } = gridToCenter(plant.row, plant.col, board);
  const unit = Math.min(board.cellW, board.cellH);
  const s = unit / 86;
  const isPF = plant.plantFoodTimer > 0;
  const cfg = PLANT_CONFIGS[plant.type];

  ctx.save();
  ctx.translate(x, y + 4 * s);

  const sway = Math.sin(time * 2.8 + plant.sparklePhase) * 0.04;
  const pfBoost = isPF ? 1.15 + Math.sin(time * 18) * 0.05 : 1;
  const recoilScaleX = 1 + plant.recoil * 0.14;
  const recoilScaleY = 1 - plant.recoil * 0.1;

  ctx.fillStyle = 'rgba(0, 0, 0, 0.25)';
  ctx.beginPath();
  ctx.ellipse(0, 24 * s, 24 * s, 8 * s, 0, 0, Math.PI * 2);
  ctx.fill();

  if (isPF) {
    const auraR = (38 + Math.sin(time * 12) * 5) * s;
    ctx.fillStyle = hexToRgba(cfg.accentColor, 0.34);
    ctx.beginPath();
    ctx.arc(0, -4 * s, auraR, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = 'rgba(255, 255, 255, 0.45)';
    ctx.beginPath();
    ctx.arc(0, -4 * s, auraR * 0.56, 0, Math.PI * 2);
    ctx.fill();

    for (let i = 0; i < 4; i++) {
      const angle = time * 4.5 + (i * Math.PI) / 2;
      const ox = Math.cos(angle) * 30 * s;
      const oy = Math.sin(angle) * 24 * s - 4 * s;
      drawFourPointStar(ctx, ox, oy, 6 * s, cfg.sparkleColors[i % 3], 0.95);
    }
  }

  ctx.scale(s * pfBoost * recoilScaleX, s * pfBoost * recoilScaleY);
  ctx.rotate(sway);

  switch (plant.type) {
    case 'sunflower':
      drawSunflowerGraphic(ctx, time, isPF);
      break;
    case 'peashooter':
      drawPeashooterGraphic(ctx, isPF);
      break;
    case 'snowpea':
      drawSnowPeaGraphic(ctx, time, isPF);
      break;
    case 'wallnut':
      drawWallnutGraphic(ctx, plant, time, isPF);
      break;
    case 'snapdragon':
      drawSnapdragonGraphic(ctx, time, isPF);
      break;
  }

  if (plant.hitFlash > 0) {
    ctx.fillStyle = 'rgba(255, 255, 255, 0.35)';
    ctx.beginPath();
    ctx.arc(0, -4, 22, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();

  const showHp = plant.hp < plant.maxHp || plant.diamondArmor > 0;
  if (showHp) {
    const barW = board.cellW * 0.62;
    const barH = 5;
    const bx = x - barW * 0.5;
    const by = y + board.cellH * 0.37;

    ctx.fillStyle = 'rgba(15, 23, 42, 0.78)';
    ctx.beginPath();
    ctx.roundRect(bx - 1, by - 1, barW + 2, barH + 2, 3);
    ctx.fill();

    const hpPct = Math.max(0, Math.min(1, plant.hp / plant.maxHp));
    ctx.fillStyle = hpPct > 0.45 ? '#4ade80' : hpPct > 0.2 ? '#fbbf24' : '#ef4444';
    ctx.fillRect(bx, by, barW * hpPct, barH);

    if (plant.diamondArmor > 0 && plant.maxDiamondArmor > 0) {
      const armPct = Math.max(0, Math.min(1, plant.diamondArmor / plant.maxDiamondArmor));
      ctx.fillStyle = '#60a5fa';
      ctx.fillRect(bx, by - 4, barW * armPct, 3);
    }
  }
}

function drawSunflowerGraphic(ctx: CanvasRenderingContext2D, time: number, isPF: boolean) {
  ctx.fillStyle = '#15803d';
  ctx.beginPath();
  ctx.ellipse(-12, 18, 12, 5, -0.35, 0, Math.PI * 2);
  ctx.ellipse(12, 18, 12, 5, 0.35, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = '#16a34a';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(0, 18);
  ctx.quadraticCurveTo(3, 4, 0, -6);
  ctx.stroke();

  ctx.save();
  ctx.translate(0, -10);
  if (isPF) ctx.rotate(time * 2.5);
  const petals = 12;
  for (let i = 0; i < petals; i++) {
    ctx.save();
    ctx.rotate((i * Math.PI * 2) / petals);
    ctx.fillStyle = isPF ? '#fef08a' : i % 2 === 0 ? '#facc15' : '#f59e0b';
    ctx.strokeStyle = '#b45309';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.ellipse(0, -19, 6.5, 10, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }
  ctx.restore();

  ctx.fillStyle = isPF ? '#fbbf24' : '#78350f';
  ctx.strokeStyle = '#451a03';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(0, -10, 14, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = isPF ? '#ffffff' : '#fef3c7';
  ctx.beginPath();
  ctx.arc(-5, -13, 2.2, 0, Math.PI * 2);
  ctx.arc(5, -13, 2.2, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = isPF ? '#ffffff' : '#fef3c7';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(0, -9, 6, 0.2, Math.PI - 0.2);
  ctx.stroke();
}

function drawPeashooterGraphic(ctx: CanvasRenderingContext2D, isPF: boolean) {
  ctx.fillStyle = '#15803d';
  ctx.beginPath();
  ctx.ellipse(-13, 18, 12, 5, -0.3, 0, Math.PI * 2);
  ctx.ellipse(13, 18, 12, 5, 0.3, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = '#16a34a';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(0, 18);
  ctx.quadraticCurveTo(-4, 5, -2, -8);
  ctx.stroke();

  ctx.fillStyle = isPF ? '#4ade80' : '#22c55e';
  ctx.strokeStyle = '#14532d';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(-2, -10, 15, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = isPF ? '#86efac' : '#22c55e';
  ctx.beginPath();
  ctx.roundRect(8, -17, 17, 13, 4);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#052e16';
  ctx.beginPath();
  ctx.ellipse(24, -10.5, 3, 5.5, 0, 0, Math.PI * 2);
  ctx.fill();

  if (isPF) {
    ctx.fillStyle = '#eab308';
    ctx.strokeStyle = '#713f12';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.arc(-2, -12, 16, Math.PI * 0.95, Math.PI * 2.05);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }

  ctx.fillStyle = '#0f172a';
  ctx.beginPath();
  ctx.arc(3, -14, 3.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(4, -15, 1.1, 0, Math.PI * 2);
  ctx.fill();
}

function drawSnowPeaGraphic(ctx: CanvasRenderingContext2D, time: number, isPF: boolean) {
  ctx.fillStyle = '#0284c7';
  ctx.beginPath();
  ctx.ellipse(-13, 18, 12, 5, -0.3, 0, Math.PI * 2);
  ctx.ellipse(13, 18, 12, 5, 0.3, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = '#0ea5e9';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(0, 18);
  ctx.quadraticCurveTo(-4, 5, -2, -8);
  ctx.stroke();

  ctx.fillStyle = '#bae6fd';
  ctx.strokeStyle = '#0369a1';
  ctx.lineWidth = 1.5;
  for (const angle of [-0.6, -0.1, 0.4]) {
    ctx.save();
    ctx.translate(-12, -14);
    ctx.rotate(angle);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(-10, -5);
    ctx.lineTo(-4, 4);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  ctx.fillStyle = isPF ? '#7dd3fc' : '#38bdf8';
  ctx.strokeStyle = '#0c4a6e';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(-2, -10, 15, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#7dd3fc';
  ctx.beginPath();
  ctx.roundRect(8, -17, 17, 13, 4);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#082f49';
  ctx.beginPath();
  ctx.ellipse(24, -10.5, 3, 5.5, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#0f172a';
  ctx.beginPath();
  ctx.arc(3, -14, 3.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e0f2fe';
  ctx.beginPath();
  ctx.arc(4, -15, 1.2, 0, Math.PI * 2);
  ctx.fill();

  if (isPF) {
    ctx.save();
    ctx.translate(-2, -32);
    ctx.rotate(time * 3);
    drawFourPointStar(ctx, 0, 0, 10, '#e0f2fe', 0.95);
    ctx.restore();
  }
}

function drawWallnutGraphic(
  ctx: CanvasRenderingContext2D,
  plant: PlantEntity,
  time: number,
  isPF: boolean
) {
  const hasDiamond = plant.diamondArmor > 0;
  const hpRatio = plant.hp / plant.maxHp;

  ctx.fillStyle = hasDiamond ? '#60a5fa' : '#b45309';
  ctx.strokeStyle = hasDiamond ? '#eff6ff' : '#451a03';
  ctx.lineWidth = hasDiamond ? 2.5 : 2;
  ctx.beginPath();
  ctx.ellipse(0, -2, 18, 22, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  if (hasDiamond) {
    ctx.fillStyle = 'rgba(219, 234, 254, 0.52)';
    ctx.beginPath();
    ctx.moveTo(0, -25);
    ctx.lineTo(18, -8);
    ctx.lineTo(14, 16);
    ctx.lineTo(-14, 16);
    ctx.lineTo(-18, -8);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 1.4;
    ctx.stroke();

    const glintX = Math.sin(time * 2.5) * 10;
    drawFourPointStar(ctx, glintX, -12, 6, '#ffffff', 0.9);
  } else if (hpRatio < 0.65) {
    ctx.strokeStyle = '#451a03';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-8, -18);
    ctx.lineTo(-3, -9);
    ctx.lineTo(-7, -3);
    ctx.stroke();
  }

  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(-6, -8, 3.8, 0, Math.PI * 2);
  ctx.arc(6, -8, 3.8, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#0f172a';
  ctx.beginPath();
  ctx.arc(-5.5, -8, 1.8, 0, Math.PI * 2);
  ctx.arc(6.5, -8, 1.8, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = hasDiamond ? '#eff6ff' : '#451a03';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-5, 2);
  ctx.quadraticCurveTo(0, isPF || hasDiamond ? 6 : 3, 5, 2);
  ctx.stroke();
}

function drawSnapdragonGraphic(ctx: CanvasRenderingContext2D, time: number, isPF: boolean) {
  ctx.fillStyle = '#166534';
  ctx.beginPath();
  ctx.ellipse(-12, 18, 13, 5, -0.3, 0, Math.PI * 2);
  ctx.ellipse(12, 18, 13, 5, 0.3, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = '#15803d';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(0, 18);
  ctx.quadraticCurveTo(-5, 6, 0, -6);
  ctx.stroke();

  ctx.fillStyle = isPF ? '#fde047' : '#f97316';
  for (let i = 0; i < 4; i++) {
    const wy = -20 + i * 7;
    ctx.beginPath();
    ctx.moveTo(-8, wy);
    ctx.lineTo(-22 - Math.sin(time * 8 + i) * 2, wy - 4);
    ctx.lineTo(-10, wy + 5);
    ctx.closePath();
    ctx.fill();
  }

  ctx.fillStyle = isPF ? '#ef4444' : '#dc2626';
  ctx.strokeStyle = '#7f1d1d';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.ellipse(3, -10, 17, 13, -0.1, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#fb923c';
  ctx.beginPath();
  ctx.moveTo(8, -10);
  ctx.lineTo(25, -14);
  ctx.lineTo(18, -5);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#fef08a';
  ctx.beginPath();
  ctx.arc(4, -13, 3.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#7f1d1d';
  ctx.beginPath();
  ctx.ellipse(4.5, -13, 1.2, 2.5, 0, 0, Math.PI * 2);
  ctx.fill();
}

function drawZombie(
  ctx: CanvasRenderingContext2D,
  z: ZombieEntity,
  board: BoardRect,
  time: number
) {
  const cx = board.left + z.x * board.cellW;
  const cy = board.top + (z.row + 0.5) * board.cellH;
  const s = Math.min(board.cellW, board.cellH) / 86;

  ctx.save();
  ctx.translate(cx, cy + 4 * s);

  if (z.isDead) {
    const koAlpha = Math.max(0, z.koTimer / 0.35);
    ctx.globalAlpha = koAlpha;
    ctx.rotate((1 - koAlpha) * 1.1);
  }

  const walkBob = z.freezeTimer > 0 ? 0 : Math.abs(Math.sin(z.walkPhase)) * 3 * s;

  ctx.fillStyle = 'rgba(0,0,0,0.28)';
  ctx.beginPath();
  ctx.ellipse(0, 25 * s, 18 * s, 6 * s, 0, 0, Math.PI * 2);
  ctx.fill();

  if (z.carriesPlantFood && !z.isDead) {
    const auraR = (32 + Math.sin(time * 8) * 3) * s;
    ctx.fillStyle = 'rgba(74, 222, 128, 0.32)';
    ctx.beginPath();
    ctx.arc(0, -6 * s, auraR, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.translate(0, -walkBob);
  ctx.scale(s, s);

  const skinColor =
    z.hitFlash > 0
      ? '#ffffff'
      : z.freezeTimer > 0 || z.chillTimer > 0
        ? '#7dd3fc'
        : z.carriesPlantFood
          ? '#86efac'
          : '#9ab88b';
  const coatColor =
    z.hitFlash > 0
      ? '#e2e8f0'
      : z.type === 'runner'
        ? '#991b1b'
        : z.type === 'buckethead'
          ? '#334155'
          : z.carriesPlantFood
            ? '#166534'
            : '#475569';

  const legSwing = z.freezeTimer > 0 ? 0 : Math.sin(z.walkPhase) * 6;
  ctx.strokeStyle = '#1e293b';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(-4, 8);
  ctx.lineTo(-4 + legSwing, 23);
  ctx.moveTo(4, 8);
  ctx.lineTo(4 - legSwing, 23);
  ctx.stroke();

  ctx.fillStyle = coatColor;
  ctx.strokeStyle = '#0f172a';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(-11, -11, 22, 22, 5);
  ctx.fill();
  ctx.stroke();

  ctx.strokeStyle = skinColor;
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(-6, -4);
  ctx.lineTo(-21, -2);
  ctx.stroke();

  ctx.fillStyle = skinColor;
  ctx.strokeStyle = '#1e293b';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(-1, -21, 12, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#fef08a';
  ctx.beginPath();
  ctx.arc(-6, -22, 2.5, 0, Math.PI * 2);
  ctx.arc(2, -22, 2.2, 0, Math.PI * 2);
  ctx.fill();

  if (z.type === 'runner') {
    ctx.fillStyle = '#ef4444';
    ctx.fillRect(-13, -29, 24, 5);
  }

  if (z.armorHp > 0 && z.type === 'buckethead') {
    ctx.fillStyle = '#94a3b8';
    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-13, -24);
    ctx.lineTo(-10, -40);
    ctx.lineTo(9, -40);
    ctx.lineTo(12, -24);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }

  if (z.freezeTimer > 0) {
    ctx.fillStyle = 'rgba(186, 230, 253, 0.45)';
    ctx.strokeStyle = '#e0f2fe';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(-18, -36, 36, 60, 6);
    ctx.fill();
    ctx.stroke();
  }

  if (z.burnTimer > 0) {
    drawFourPointStar(ctx, 8, -30 + Math.sin(time * 16) * 3, 5, '#fb923c', 0.9);
  }

  ctx.restore();

  if (!z.isDead && (z.hp < z.maxHp || z.armorHp > 0)) {
    const barW = 36 * s;
    const barH = 4;
    const bx = cx - barW * 0.5;
    const by = cy - 42 * s;
    ctx.fillStyle = 'rgba(15, 23, 42, 0.8)';
    ctx.fillRect(bx - 1, by - 1, barW + 2, barH + 2);
    ctx.fillStyle = z.carriesPlantFood ? '#4ade80' : '#ef4444';
    ctx.fillRect(bx, by, barW * Math.max(0, z.hp / z.maxHp), barH);
    if (z.armorHp > 0 && z.maxArmorHp > 0) {
      ctx.fillStyle = '#cbd5e1';
      ctx.fillRect(bx, by - 4, barW * Math.max(0, z.armorHp / z.maxArmorHp), 3);
    }
  }
}

function drawProjectile(
  ctx: CanvasRenderingContext2D,
  proj: Projectile,
  board: BoardRect,
  time: number
) {
  const px = board.left + proj.x * board.cellW;
  const py = board.top + (proj.row + 0.42) * board.cellH;
  const s = Math.min(board.cellW, board.cellH) / 86;

  ctx.save();
  ctx.translate(px, py);

  if (proj.kind === 'mega_pea') {
    const r = 16 * s;
    ctx.fillStyle = 'rgba(74, 222, 128, 0.35)';
    ctx.beginPath();
    ctx.arc(0, 0, r * 1.45, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#22c55e';
    ctx.strokeStyle = '#dcfce7';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  } else if (proj.kind === 'ice_shard') {
    ctx.rotate(time * 8);
    drawFourPointStar(ctx, 0, 0, 11 * s, '#e0f2fe', 0.95);
    ctx.fillStyle = '#38bdf8';
    ctx.beginPath();
    ctx.moveTo(11 * s, 0);
    ctx.lineTo(-6 * s, -5 * s);
    ctx.lineTo(-6 * s, 5 * s);
    ctx.closePath();
    ctx.fill();
  } else if (proj.kind === 'snow_pea') {
    ctx.fillStyle = '#38bdf8';
    ctx.strokeStyle = '#e0f2fe';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 0, 7.5 * s, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  } else {
    ctx.fillStyle = '#4ade80';
    ctx.strokeStyle = '#14532d';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.arc(0, 0, 7.2 * s, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  ctx.restore();
}

function drawParticles(ctx: CanvasRenderingContext2D, particles: SparkleParticle[]) {
  for (let i = 0; i < particles.length; i++) {
    const p = particles[i];
    if (!p.active || p.additive) continue;
    drawSingleParticle(ctx, p);
  }

  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  for (let i = 0; i < particles.length; i++) {
    const p = particles[i];
    if (!p.active || !p.additive) continue;
    drawSingleParticle(ctx, p);
  }
  ctx.restore();
}

function drawSingleParticle(ctx: CanvasRenderingContext2D, p: SparkleParticle) {
  const lifeRatio = Math.max(0, p.life / p.maxLife);
  const twinkle = 0.65 + 0.35 * Math.sin(p.twinklePhase);
  const alpha = Math.min(1, p.alpha * lifeRatio * twinkle);
  if (alpha <= 0.01) return;

  ctx.save();
  ctx.translate(p.x, p.y);
  ctx.rotate(p.rotation);
  ctx.globalAlpha = alpha;

  if (p.kind === 'star') {
    drawFourPointStar(ctx, 0, 0, p.size, p.color, 1);
  } else if (p.kind === 'ring') {
    ctx.strokeStyle = p.color;
    ctx.lineWidth = Math.max(1.5, 4 * lifeRatio);
    ctx.beginPath();
    ctx.arc(0, 0, p.size, 0, Math.PI * 2);
    ctx.stroke();
  } else if (p.kind === 'shard') {
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.moveTo(0, -p.size);
    ctx.lineTo(p.size * 0.55, 0);
    ctx.lineTo(0, p.size);
    ctx.lineTo(-p.size * 0.55, 0);
    ctx.closePath();
    ctx.fill();
  } else if (p.kind === 'leaf') {
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.ellipse(0, 0, p.size, p.size * 0.5, 0, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.arc(0, 0, p.size, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(0, 0, p.size * 0.45, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}

export function drawFourPointStar(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  radius: number,
  color: string,
  alpha: number
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.globalAlpha *= alpha;
  ctx.fillStyle = color;

  const inner = radius * 0.24;
  ctx.beginPath();
  ctx.moveTo(0, -radius);
  ctx.quadraticCurveTo(inner * 0.4, -inner * 0.4, radius, 0);
  ctx.quadraticCurveTo(inner * 0.4, inner * 0.4, 0, radius);
  ctx.quadraticCurveTo(-inner * 0.4, inner * 0.4, -radius, 0);
  ctx.quadraticCurveTo(-inner * 0.4, -inner * 0.4, 0, -radius);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(0, 0, Math.max(1.2, radius * 0.22), 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawPickup(ctx: CanvasRenderingContext2D, p: LawnPickup, time: number) {
  ctx.save();
  ctx.translate(p.x, p.y);
  const pulse = 1 + Math.sin(time * 5 + p.sparklePhase) * 0.08;
  ctx.scale(pulse, pulse);

  if (p.kind === 'plant_food') {
    ctx.fillStyle = 'rgba(74, 222, 128, 0.35)';
    ctx.beginPath();
    ctx.arc(0, 0, 24, 0, Math.PI * 2);
    ctx.fill();

    ctx.rotate(-0.35 + Math.sin(time * 3 + p.sparklePhase) * 0.12);
    ctx.fillStyle = '#22c55e';
    ctx.strokeStyle = '#fef08a';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(-14, 4);
    ctx.quadraticCurveTo(0, -16, 16, -2);
    ctx.quadraticCurveTo(2, 14, -14, 4);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.strokeStyle = '#dcfce7';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(-11, 3);
    ctx.quadraticCurveTo(1, 0, 13, -1);
    ctx.stroke();

    drawFourPointStar(ctx, 10, -10, 7, '#fef08a', 0.95);
  } else {
    ctx.fillStyle = 'rgba(253, 224, 71, 0.35)';
    ctx.beginPath();
    ctx.arc(0, 0, 22, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#fde047';
    ctx.strokeStyle = '#d97706';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 0, 13, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(-4, -4, 3.5, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}

function drawBanner(ctx: CanvasRenderingContext2D, banner: FloatingBanner) {
  const ratio = Math.max(0, banner.life / banner.maxLife);
  const alpha = ratio > 0.8 ? (1 - ratio) * 5 : Math.min(1, ratio * 2.2);

  ctx.save();
  ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
  ctx.textAlign = 'center';

  ctx.font = '700 17px "Bricolage Grotesque", sans-serif';
  ctx.lineWidth = 4;
  ctx.strokeStyle = 'rgba(9, 17, 11, 0.9)';
  ctx.strokeText(banner.text, banner.x, banner.y);
  ctx.fillStyle = banner.color;
  ctx.fillText(banner.text, banner.x, banner.y);

  if (banner.subtext) {
    ctx.font = '600 12px "Plus Jakarta Sans", sans-serif';
    ctx.lineWidth = 3;
    ctx.strokeText(banner.subtext, banner.x, banner.y + 18);
    ctx.fillStyle = '#f8fafc';
    ctx.fillText(banner.subtext, banner.x, banner.y + 18);
  }
  ctx.restore();
}

function hexToRgba(hex: string, alpha: number): string {
  const clean = hex.replace('#', '');
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}
