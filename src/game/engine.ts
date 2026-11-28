import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import {
  CraftRecipe,
  EnemyArchetype,
  GamePhase,
  GraphicsQuality,
  GraphicsSettings,
  HudSnapshot,
  InventoryCounts,
  QuestObjective,
  ResourceId,
  SaveGamePayload,
  ShelterRecord,
  WeaponId,
  WeatherType
} from './types';
import {
  BRIDGE_CENTER,
  CRAFT_RECIPES,
  WATER_LEVEL,
  WEAPON_CATALOG,
  WORLD_PLAYABLE_RADIUS,
  CircleCollider,
  applyCraftRecipe,
  computeDamageAfterArmor,
  createInitialInventory,
  createInitialQuests,
  getRegionNameAt,
  groundHeightAt,
  resolveCircleCollisions,
  riverCenterX,
  walkableHeightAt,
  xpRequiredForLevel
} from './worldMath';
import { ProceduralTextureSet, createProceduralTextures } from './textures';
import {
  EnemyVisualRig,
  PlayerRig,
  createAncientShrine,
  createCaveEntrance,
  createEnemyVisualRig,
  createPlayerRig,
  createShelterWithCampfire,
  createTimberBridge,
  createVillageHouse
} from './models';
import { gameAudio } from './audio';

export const SAVE_STORAGE_KEY = 'dai_ngan_sinh_ton_save_v1';

// Pre-allocated scratch math objects (zero GC in render loop)
const _v1 = new THREE.Vector3();
const _v2 = new THREE.Vector3();
const _v3 = new THREE.Vector3();
const _colorA = new THREE.Color();
const _colorB = new THREE.Color();
const _dummy = new THREE.Object3D();
const _raycaster = new THREE.Raycaster();

interface GatherNode {
  id: string;
  kind: 'tree' | 'stone' | 'iron' | 'berry' | 'herb' | 'chest' | 'shrine';
  x: number;
  y: number;
  z: number;
  mesh: THREE.Group;
  hp: number;
  maxHp: number;
  respawnTimer: number;
  active: boolean;
  label: string;
}

interface EnemyActor {
  id: string;
  archetype: EnemyArchetype;
  name: string;
  x: number;
  y: number;
  z: number;
  vx: number;
  vz: number;
  yaw: number;
  homeX: number;
  homeZ: number;
  hp: number;
  maxHp: number;
  damage: number;
  speed: number;
  radius: number;
  state: 'patrol' | 'chase' | 'windup' | 'attack' | 'recover' | 'ko';
  stateTimer: number;
  flashTimer: number;
  koTimer: number;
  respawnTimer: number;
  alive: boolean;
  chargeDirX: number;
  chargeDirZ: number;
  rig: EnemyVisualRig;
}

interface Projectile {
  active: boolean;
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  life: number;
  damage: number;
  mesh: THREE.Mesh;
}

interface PooledParticle {
  active: boolean;
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  life: number;
  maxLife: number;
  size: number;
  gravity: number;
  color: THREE.Color;
}

export class SurvivalWorldEngine {
  private container: HTMLElement;
  private renderer: THREE.WebGLRenderer;
  private scene: THREE.Scene;
  private camera: THREE.PerspectiveCamera;
  private composer: EffectComposer | null = null;
  private bloomPass: UnrealBloomPass | null = null;
  private isSoftwareGl: boolean;
  private textures: ProceduralTextureSet;

  private phase: GamePhase = 'title';
  private settings: GraphicsSettings = {
    quality: 'medium',
    shadows: true,
    particles: true,
    drawDistance: 140,
    touchControlsMode: 'auto',
    fov: 58
  };

  // Loop & lifecycle
  private frameId = 0;
  private isDisposed = false;
  private lastTime = performance.now();
  private fpsAccum = 0;
  private fpsFrames = 0;
  private currentFps = 60;
  private hudSyncTimer = 0;
  private elapsed = 0;
  private onHudUpdate: (snapshot: HudSnapshot) => void;
  private onPhaseChange: (phase: GamePhase) => void;

  // Lighting & Sky
  private sunLight!: THREE.DirectionalLight;
  private hemiLight!: THREE.HemisphereLight;
  private skyDome!: THREE.Mesh;
  private sunMesh!: THREE.Mesh;
  private moonMesh!: THREE.Mesh;
  private starPoints!: THREE.Points;
  private waterMaterial!: THREE.MeshStandardMaterial;
  private waterfallMat!: THREE.MeshStandardMaterial;
  private villageLights: THREE.PointLight[] = [];
  private chimneyAnchors: THREE.Vector3[] = [];
  private windUniforms: Array<{ value: number }> = [];

  // Clouds & Foliage InstancedMeshes
  private cloudMesh!: THREE.InstancedMesh;
  private cloudData: Array<{ x: number; y: number; z: number; sx: number; sy: number; sz: number; speed: number }> = [];
  private treeTrunks!: THREE.InstancedMesh;
  private treeCanopies!: THREE.InstancedMesh;
  private treeCanopiesUpper!: THREE.InstancedMesh;
  private rockInstances!: THREE.InstancedMesh;
  private grassInstances!: THREE.InstancedMesh;
  private maxTreeCount = 120;
  private maxRockCount = 85;
  private maxGrassCount = 320;

  // Rain system
  private rainPoints!: THREE.Points;
  private rainPositions!: Float32Array;
  private readonly rainCount = 650;

  // Pooled particles
  private particleMesh!: THREE.InstancedMesh;
  private particles: PooledParticle[] = [];
  private readonly maxParticles = 180;
  private particleCursor = 0;

  // World colliders & raycast targets
  private staticColliders: CircleCollider[] = [];
  private cameraObstacles: THREE.Object3D[] = [];
  private gatherNodes: GatherNode[] = [];
  private enemies: EnemyActor[] = [];
  private projectiles: Projectile[] = [];
  private shelters: Array<{
    record: ShelterRecord;
    group: THREE.Group;
    fireLight: THREE.PointLight;
    fireMesh: THREE.Mesh;
  }> = [];
  private shrineObj!: { group: THREE.Group; orb: THREE.Mesh; light: THREE.PointLight };
  private shrineActivated = false;

  // Player state
  private playerRig!: PlayerRig;
  private playerX = 0;
  private playerY = 1.0;
  private playerZ = 22;
  private playerVy = 0;
  private playerYaw = Math.PI; // facing north (-Z) toward bridge & waterfall
  private isGrounded = true;
  private coyoteTimer = 0;
  private jumpBufferTimer = 0;
  private walkDistance = 0;
  private squashY = 1;
  private squashXZ = 1;

  // Combat & Stats
  private hp = 100;
  private maxHp = 100;
  private stamina = 100;
  private maxStamina = 100;
  private xp = 0;
  private level = 1;
  private armor = 0;
  private equippedWeapon: WeaponId = 'wooden_spear';
  private unlockedWeapons: WeaponId[] = ['wooden_spear'];
  private inventory: InventoryCounts = createInitialInventory();
  private quests: QuestObjective[] = createInitialQuests();
  private kills = 0;
  private discoveredRegions = new Set<string>(['Thảo Nguyên Khởi Đầu']);
  private openedChests = new Set<string>();
  private outcome: 'none' | 'defeat' | 'victory' = 'none';

  // Combat timers
  private attackTimer = 0; // >0 while swinging
  private attackDuration = 0.38;
  private attackCooldown = 0;
  private attackHitApplied = false;
  private hitstopTimer = 0;
  private playerHurtCooldown = 0;
  private cameraTrauma = 0;

  // Day/Night & Weather
  private dayCount = 1;
  private timeOfDay = 0.36; // morning sunlight
  private weather: WeatherType = 'clear';
  private weatherTimer = 55;
  private statusToast: string | null = null;
  private toastTimer = 0;

  // Camera state
  private camYaw = Math.PI; // behind player looking north (-Z)
  private camPitch = 0.32;
  private camDistance = 7.4;
  private camCurrentPos = new THREE.Vector3(0, 6, 30);
  private camCurrentLook = new THREE.Vector3(0, 2, 18);
  private titleOrbitAngle = 0;

  // Input state
  private keys = new Set<string>();
  private isCrouching = false;
  private joyX = 0;
  private joyY = 0;
  private touchSprint = false;
  private isDraggingCam = false;
  private dragStartX = 0;
  private dragStartY = 0;
  private dragMoved = false;
  private lastPointerX = 0;
  private lastPointerY = 0;

  constructor(
    container: HTMLElement,
    onHudUpdate: (snapshot: HudSnapshot) => void,
    onPhaseChange: (phase: GamePhase) => void
  ) {
    this.container = container;
    this.onHudUpdate = onHudUpdate;
    this.onPhaseChange = onPhaseChange;

    // Detect software WebGL cleanly without touching userAgent
    this.isSoftwareGl = (() => {
      const probe = document.createElement('canvas');
      const gl = probe.getContext('webgl2');
      if (!gl) return true;
      const ext = gl.getExtension('WEBGL_debug_renderer_info');
      const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
      const gpu = String(gl.getParameter(param));
      gl.getExtension('WEBGL_lose_context')?.loseContext();
      return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
    })();

    this.renderer = new THREE.WebGLRenderer({
      antialias: !this.isSoftwareGl,
      powerPreference: 'high-performance'
    });
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.08;
    this.renderer.setPixelRatio(
      this.isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 1.5)
    );
    this.renderer.shadowMap.enabled = !this.isSoftwareGl;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.setSize(
      container.clientWidth || window.innerWidth,
      container.clientHeight || window.innerHeight
    );
    this.renderer.domElement.style.display = 'block';
    this.renderer.domElement.style.width = '100%';
    this.renderer.domElement.style.height = '100%';
    container.appendChild(this.renderer.domElement);

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x88b4d8);
    this.scene.fog = new THREE.FogExp2(0x96bcd6, 0.0075);

    const w = container.clientWidth || window.innerWidth;
    const h = container.clientHeight || window.innerHeight;
    this.camera = new THREE.PerspectiveCamera(this.settings.fov, w / h, 0.2, 340);

    // Environment reflection map for PBR metals & surfaces
    const pmrem = new THREE.PMREMGenerator(this.renderer);
    this.scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    pmrem.dispose();

    this.textures = createProceduralTextures(this.renderer);

    this.buildSkyAndLights();
    this.buildTerrain();
    this.buildWaterAndWaterfall();
    this.buildLandmarks();
    this.buildFoliageAndClouds();
    this.buildParticlesAndRain();
    this.buildPlayer();
    this.spawnGatherables();
    this.spawnEnemies();
    this.setupPostProcessing();

    if (!this.isSoftwareGl) {
      this.renderer.compile(this.scene, this.camera);
    }

    this.bindEvents();
    this.applyGraphicsSettings(this.settings);
    this.updateAtmosphere(0);
    this.updateTitleCamera(0);
    this.renderer.render(this.scene, this.camera);
    this.pushHudSnapshot();
    this.scheduleNextTick();
  }

  private setupPostProcessing(): void {
    if (this.isSoftwareGl) return;
    const w = this.container.clientWidth || window.innerWidth;
    const h = this.container.clientHeight || window.innerHeight;
    this.composer = new EffectComposer(this.renderer);
    this.composer.addPass(new RenderPass(this.scene, this.camera));
    this.bloomPass = new UnrealBloomPass(
      new THREE.Vector2(w, h),
      0.28,
      0.45,
      0.92
    );
    this.composer.addPass(this.bloomPass);
    this.composer.addPass(new OutputPass());
  }

  private buildSkyAndLights(): void {
    // Sky dome gradient shader
    const skyGeo = new THREE.SphereGeometry(260, 24, 16);
    const skyMat = new THREE.ShaderMaterial({
      side: THREE.BackSide,
      depthWrite: false,
      uniforms: {
        topColor: { value: new THREE.Color(0x3a7bd5) },
        horizonColor: { value: new THREE.Color(0xb8d8eb) }
      },
      vertexShader: `
        varying vec3 vWorldPos;
        void main() {
          vec4 wp = modelMatrix * vec4(position, 1.0);
          vWorldPos = wp.xyz;
          gl_Position = projectionMatrix * viewMatrix * wp;
        }
      `,
      fragmentShader: `
        uniform vec3 topColor;
        uniform vec3 horizonColor;
        varying vec3 vWorldPos;
        void main() {
          float h = normalize(vWorldPos).y;
          float t = clamp(pow(max(h, 0.0), 0.6), 0.0, 1.0);
          gl_FragColor = vec4(mix(horizonColor, topColor, t), 1.0);
        }
      `
    });
    this.skyDome = new THREE.Mesh(skyGeo, skyMat);
    this.scene.add(this.skyDome);

    // Sun & Moon orbs
    this.sunMesh = new THREE.Mesh(
      new THREE.SphereGeometry(8, 16, 12),
      new THREE.MeshBasicMaterial({ color: 0xfff3c4, fog: false })
    );
    this.moonMesh = new THREE.Mesh(
      new THREE.SphereGeometry(5.5, 14, 10),
      new THREE.MeshBasicMaterial({ color: 0xdbeafe, fog: false })
    );
    this.scene.add(this.sunMesh, this.moonMesh);

    // Stars for night sky
    const starCount = 320;
    const starPos = new Float32Array(starCount * 3);
    for (let i = 0; i < starCount; i++) {
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.random() * Math.PI * 0.45;
      const r = 230;
      starPos[i * 3] = Math.cos(theta) * Math.sin(phi) * r;
      starPos[i * 3 + 1] = Math.cos(phi) * r + 10;
      starPos[i * 3 + 2] = Math.sin(theta) * Math.sin(phi) * r;
    }
    const starGeo = new THREE.BufferGeometry();
    starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
    this.starPoints = new THREE.Points(
      starGeo,
      new THREE.PointsMaterial({
        color: 0xf8fafc,
        size: 1.5,
        transparent: true,
        opacity: 0,
        fog: false
      })
    );
    this.scene.add(this.starPoints);

    // Warm/Cool Lighting Rig
    this.hemiLight = new THREE.HemisphereLight(0x9bd1ff, 0x3b4d2b, 0.72);
    this.scene.add(this.hemiLight);

    this.sunLight = new THREE.DirectionalLight(0xfff1d6, 1.85);
    this.sunLight.position.set(45, 75, 35);
    this.sunLight.castShadow = !this.isSoftwareGl;
    this.sunLight.shadow.mapSize.set(1024, 1024);
    const d = 55;
    this.sunLight.shadow.camera.left = -d;
    this.sunLight.shadow.camera.right = d;
    this.sunLight.shadow.camera.top = d;
    this.sunLight.shadow.camera.bottom = -d;
    this.sunLight.shadow.camera.near = 5;
    this.sunLight.shadow.camera.far = 210;
    this.sunLight.shadow.bias = -0.0005;
    this.sunLight.shadow.normalBias = 0.02;
    this.scene.add(this.sunLight);
    this.scene.add(this.sunLight.target);
  }

  private buildTerrain(): void {
    const size = 340;
    const segs = 136;
    const geo = new THREE.PlaneGeometry(size, size, segs, segs);
    geo.rotateX(-Math.PI / 2);

    const pos = geo.attributes.position;
    const colors = new Float32Array(pos.count * 3);

    const grassCol = new THREE.Color(0x6b8f47);
    const meadowCol = new THREE.Color(0x88ab54);
    const rockCol = new THREE.Color(0x747770);
    const sandCol = new THREE.Color(0xb8a378);
    const pathCol = new THREE.Color(0x8e7251);

    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const z = pos.getZ(i);
      const y = groundHeightAt(x, z);
      pos.setY(i, y);

      // Compute approximate slope for rock vs grass tinting
      const hx = groundHeightAt(x + 1.2, z);
      const hz = groundHeightAt(x, z + 1.2);
      const slope = Math.hypot(hx - y, hz - y) / 1.2;

      const c = _colorA.copy(grassCol);
      const rX = riverCenterX(z);
      const dRiver = Math.abs(x - rX);

      // Trail path from Spawn (0,22) -> Bridge (2,0) -> Village (-24,14) & Shrine (42,26)
      const distSpawnToBridge = this.distToSegment(x, z, 0, 22, BRIDGE_CENTER.x, 0);
      const distBridgeToVillage = this.distToSegment(x, z, -6, 0, -24, 14);
      const distBridgeToCave = this.distToSegment(x, z, 8, 0, 36, -16);
      const minPath = Math.min(distSpawnToBridge, distBridgeToVillage, distBridgeToCave);

      if (y < WATER_LEVEL + 0.55 || (dRiver < 7.2 && z > -25)) {
        c.lerp(sandCol, 0.78);
      } else if (slope > 0.55 || y > 9.5) {
        c.lerp(rockCol, Math.min(1, (slope - 0.35) * 1.4));
      } else if (minPath < 2.6 && y > WATER_LEVEL + 0.3) {
        c.lerp(pathCol, Math.max(0, 1 - minPath / 2.6) * 0.85);
      } else {
        const patch = 0.5 + 0.5 * Math.sin(x * 0.08) * Math.cos(z * 0.08);
        c.lerp(meadowCol, patch * 0.55);
      }

      colors[i * 3] = c.r;
      colors[i * 3 + 1] = c.g;
      colors[i * 3 + 2] = c.b;
    }

    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    geo.computeVertexNormals();

    const terrainMat = new THREE.MeshStandardMaterial({
      map: this.textures.grassColor,
      bumpMap: this.textures.grassBump,
      bumpScale: 0.08,
      vertexColors: true,
      roughness: 0.92,
      metalness: 0.02
    });

    const terrainMesh = new THREE.Mesh(geo, terrainMat);
    terrainMesh.receiveShadow = true;
    this.scene.add(terrainMesh);
    this.cameraObstacles.push(terrainMesh);
  }

  private distToSegment(
    px: number,
    pz: number,
    ax: number,
    az: number,
    bx: number,
    bz: number
  ): number {
    const abx = bx - ax;
    const abz = bz - az;
    const lenSq = abx * abx + abz * abz;
    if (lenSq < 0.0001) return Math.hypot(px - ax, pz - az);
    const t = Math.max(0, Math.min(1, ((px - ax) * abx + (pz - az) * abz) / lenSq));
    return Math.hypot(px - (ax + abx * t), pz - (az + abz * t));
  }

  private buildWaterAndWaterfall(): void {
    // Water surface covering river channel & highland lake
    const waterGeo = new THREE.PlaneGeometry(240, 240, 24, 24);
    waterGeo.rotateX(-Math.PI / 2);

    this.waterMaterial = new THREE.MeshStandardMaterial({
      color: 0x26859e,
      normalMap: this.textures.waterNormal,
      normalScale: new THREE.Vector2(0.5, 0.5),
      roughness: 0.14,
      metalness: 0.15,
      transparent: true,
      opacity: 0.84
    });

    const waterMesh = new THREE.Mesh(waterGeo, this.waterMaterial);
    waterMesh.position.y = WATER_LEVEL;
    waterMesh.receiveShadow = true;
    this.scene.add(waterMesh);

    // Waterfall cascading down cliff at (-22, -33) into Highland Lake (-22, -23)
    const wfGeo = new THREE.PlaneGeometry(7.5, 16.5, 6, 12);
    const pos = wfGeo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const y = pos.getY(i);
      const t = (8.25 - y) / 16.5; // 0 at top, 1 at bottom
      pos.setZ(i, t * t * 3.8);
    }
    wfGeo.computeVertexNormals();

    this.waterfallMat = new THREE.MeshStandardMaterial({
      color: 0xdbeafe,
      emissive: 0x38bdf8,
      emissiveIntensity: 0.28,
      normalMap: this.textures.waterNormal,
      roughness: 0.2,
      transparent: true,
      opacity: 0.86,
      side: THREE.DoubleSide
    });
    const waterfallMesh = new THREE.Mesh(wfGeo, this.waterfallMat);
    waterfallMesh.position.set(-22, 7.2, -33.5);
    this.scene.add(waterfallMesh);
  }

  private buildLandmarks(): void {
    // 1. Timber Bridge over River at BRIDGE_CENTER
    const bridge = createTimberBridge(this.textures);
    bridge.position.set(BRIDGE_CENTER.x, 0, BRIDGE_CENTER.z);
    this.scene.add(bridge);
    this.cameraObstacles.push(bridge);

    // 2. Forest Village Houses around (-24, 14)
    const houseConfigs = [
      { x: -24, z: 10, rot: 0.35, v: 0 },
      { x: -32, z: 18, rot: 1.15, v: 1 },
      { x: -17, z: 21, rot: -0.65, v: 0 }
    ];
    for (const cfg of houseConfigs) {
      const y = groundHeightAt(cfg.x, cfg.z);
      const house = createVillageHouse(this.textures, cfg.v);
      house.group.position.set(cfg.x, y - 0.1, cfg.z);
      house.group.rotation.y = cfg.rot;
      this.scene.add(house.group);
      this.cameraObstacles.push(house.group);
      this.staticColliders.push({ x: cfg.x, z: cfg.z, radius: 3.1 });
      this.villageLights.push(house.lanternLight);

      const chimneyWorld = house.chimneyTopLocal
        .clone()
        .applyAxisAngle(new THREE.Vector3(0, 1, 0), cfg.rot)
        .add(new THREE.Vector3(cfg.x, y - 0.1, cfg.z));
      this.chimneyAnchors.push(chimneyWorld);
    }

    // Village central campfire
    const vfY = groundHeightAt(-24, 16.5);
    const villageCamp = createShelterWithCampfire(this.textures);
    villageCamp.group.position.set(-24, vfY, 16.5);
    this.scene.add(villageCamp.group);
    this.staticColliders.push({ x: -24, z: 16.5, radius: 1.5 });
    this.shelters.push({
      record: { id: 'village_camp', x: -24, y: vfY, z: 16.5, rotY: 0 },
      group: villageCamp.group,
      fireLight: villageCamp.fireLight,
      fireMesh: villageCamp.fireMesh
    });

    // 3. Crystal Cave Entrance at (36, -24)
    const caveY = groundHeightAt(36, -24);
    const cave = createCaveEntrance(this.textures);
    cave.group.position.set(36, caveY - 0.2, -24);
    cave.group.rotation.y = -0.35;
    this.scene.add(cave.group);
    this.cameraObstacles.push(cave.group);
    this.staticColliders.push({ x: 32.8, z: -23, radius: 2.0 });
    this.staticColliders.push({ x: 39.2, z: -25, radius: 2.0 });

    // 4. Ancient Shrine at (42, 26)
    const shrineY = groundHeightAt(42, 26);
    this.shrineObj = createAncientShrine(this.textures);
    this.shrineObj.group.position.set(42, shrineY - 0.05, 26);
    this.scene.add(this.shrineObj.group);
    this.staticColliders.push({ x: 42, z: 26, radius: 1.3 });
    this.gatherNodes.push({
      id: 'ancient_shrine',
      kind: 'shrine',
      x: 42,
      y: shrineY,
      z: 26,
      mesh: this.shrineObj.group,
      hp: 1,
      maxHp: 1,
      respawnTimer: 0,
      active: true,
      label: 'Kích hoạt Đền Cổ'
    });
  }

  private buildFoliageAndClouds(): void {
    // 1. Instanced Pine Trees with vertex wind sway via onBeforeCompile
    const windTimeUniform = { value: 0 };
    this.windUniforms.push(windTimeUniform);

    const trunkGeo = new THREE.CylinderGeometry(0.24, 0.42, 3.6, 7);
    trunkGeo.translate(0, 1.8, 0);
    const trunkMat = new THREE.MeshStandardMaterial({
      map: this.textures.barkColor,
      color: 0xffffff,
      roughness: 0.92
    });

    const canopyGeo = new THREE.ConeGeometry(2.35, 3.6, 8);
    canopyGeo.translate(0, 3.9, 0);
    const canopyUpperGeo = new THREE.ConeGeometry(1.55, 3.4, 8);
    canopyUpperGeo.translate(0, 5.9, 0);
    const canopyMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      roughness: 0.88,
      metalness: 0.02
    });
    canopyMat.onBeforeCompile = (shader) => {
      shader.uniforms.uWindTime = windTimeUniform;
      shader.vertexShader = 'uniform float uWindTime;\n' + shader.vertexShader;
      shader.vertexShader = shader.vertexShader.replace(
        '#include <begin_vertex>',
        `
        #include <begin_vertex>
        float swayWeight = clamp((position.y - 2.0) / 4.5, 0.0, 1.0);
        vec4 instPos = instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0);
        transformed.x += sin(uWindTime * 1.9 + instPos.x * 0.35 + instPos.z * 0.25) * 0.22 * swayWeight;
        transformed.z += cos(uWindTime * 1.4 + instPos.z * 0.35) * 0.14 * swayWeight;
        `
      );
    };

    this.treeTrunks = new THREE.InstancedMesh(trunkGeo, trunkMat, this.maxTreeCount);
    this.treeCanopies = new THREE.InstancedMesh(canopyGeo, canopyMat, this.maxTreeCount);
    this.treeCanopiesUpper = new THREE.InstancedMesh(canopyUpperGeo, canopyMat, this.maxTreeCount);
    this.treeTrunks.castShadow = !this.isSoftwareGl;
    this.treeCanopies.castShadow = !this.isSoftwareGl;
    this.treeCanopiesUpper.castShadow = !this.isSoftwareGl;
    this.treeCanopies.receiveShadow = true;

    let treeIdx = 0;
    for (let i = 0; i < 260 && treeIdx < this.maxTreeCount; i++) {
      const angle = i * 2.39996; // golden angle
      const radius = 16 + Math.sqrt(i / 260) * 92;
      const x = Math.cos(angle) * radius;
      const z = Math.sin(angle) * radius;
      const y = groundHeightAt(x, z);

      // Keep clear of spawn, river, bridge, village, cave, shrine
      if (y < WATER_LEVEL + 0.5 || y > 13.5) continue;
      if (Math.hypot(x - 0, z - 22) < 9) continue;
      if (Math.hypot(x - -24, z - 14) < 16) continue;
      if (Math.hypot(x - 36, z - -20) < 12) continue;
      if (Math.hypot(x - 42, z - 26) < 10) continue;
      if (Math.abs(x - riverCenterX(z)) < 7.5 && z > -24) continue;

      const scale = 0.85 + ((i * 37) % 30) * 0.013;
      _dummy.position.set(x, y - 0.1, z);
      _dummy.rotation.set(0, (i * 1.1) % (Math.PI * 2), 0);
      _dummy.scale.set(scale, scale * (0.95 + ((i * 13) % 20) * 0.01), scale);
      _dummy.updateMatrix();
      this.treeTrunks.setMatrixAt(treeIdx, _dummy.matrix);
      this.treeCanopies.setMatrixAt(treeIdx, _dummy.matrix);
      this.treeCanopiesUpper.setMatrixAt(treeIdx, _dummy.matrix);

      const shade = 0.85 + ((i * 29) % 20) * 0.015;
      _colorA.setRGB(0.11 * shade, 0.29 * shade, 0.14 * shade);
      this.treeCanopies.setColorAt(treeIdx, _colorA);
      _colorA.setRGB(0.14 * shade, 0.34 * shade, 0.16 * shade);
      this.treeCanopiesUpper.setColorAt(treeIdx, _colorA);

      if (treeIdx < 75) {
        this.staticColliders.push({ x, z, radius: 0.65 * scale });
      }
      treeIdx++;
    }
    this.treeTrunks.count = treeIdx;
    this.treeCanopies.count = treeIdx;
    this.treeCanopiesUpper.count = treeIdx;
    this.treeTrunks.instanceMatrix.needsUpdate = true;
    this.treeCanopies.instanceMatrix.needsUpdate = true;
    this.treeCanopiesUpper.instanceMatrix.needsUpdate = true;
    if (this.treeCanopies.instanceColor) {
      this.treeCanopies.instanceColor.needsUpdate = true;
    }
    if (this.treeCanopiesUpper.instanceColor) {
      this.treeCanopiesUpper.instanceColor.needsUpdate = true;
    }
    this.treeTrunks.computeBoundingSphere();
    this.treeCanopies.computeBoundingSphere();
    this.treeCanopiesUpper.computeBoundingSphere();
    this.scene.add(this.treeTrunks, this.treeCanopies, this.treeCanopiesUpper);

    // 2. Instanced Decorative Boulders
    const rockGeo = new THREE.DodecahedronGeometry(1.0, 0);
    const rockMat = new THREE.MeshStandardMaterial({
      map: this.textures.rockColor,
      bumpMap: this.textures.rockBump,
      bumpScale: 0.07,
      color: 0xffffff,
      roughness: 0.9
    });
    this.rockInstances = new THREE.InstancedMesh(rockGeo, rockMat, this.maxRockCount);
    this.rockInstances.castShadow = !this.isSoftwareGl;
    this.rockInstances.receiveShadow = true;

    let rockIdx = 0;
    for (let i = 0; i < 160 && rockIdx < this.maxRockCount; i++) {
      const a = i * 1.97;
      const r = 12 + ((i * 23) % 94);
      const x = Math.cos(a) * r;
      const z = Math.sin(a) * r;
      const y = groundHeightAt(x, z);
      if (Math.hypot(x - 0, z - 22) < 8) continue;
      if (Math.hypot(x - -24, z - 14) < 12) continue;

      const s = 0.6 + ((i * 17) % 14) * 0.1;
      _dummy.position.set(x, y + s * 0.25, z);
      _dummy.rotation.set(i * 0.5, i * 1.2, i * 0.3);
      _dummy.scale.set(s * 1.2, s * 0.85, s);
      _dummy.updateMatrix();
      this.rockInstances.setMatrixAt(rockIdx, _dummy.matrix);
      const t = 0.72 + ((i * 11) % 15) * 0.02;
      _colorA.setRGB(t, t * 0.98, t * 0.95);
      this.rockInstances.setColorAt(rockIdx, _colorA);
      rockIdx++;
    }
    this.rockInstances.count = rockIdx;
    this.rockInstances.instanceMatrix.needsUpdate = true;
    if (this.rockInstances.instanceColor) this.rockInstances.instanceColor.needsUpdate = true;
    this.rockInstances.computeBoundingSphere();
    this.scene.add(this.rockInstances);

    // 3. Instanced Wind-Swaying Grass Tufts (slender natural meadow blades)
    const bladeGeo = new THREE.ConeGeometry(0.065, 0.52, 3);
    bladeGeo.translate(0, 0.26, 0);
    const bladeMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      roughness: 0.9
    });
    bladeMat.onBeforeCompile = (shader) => {
      shader.uniforms.uWindTime = windTimeUniform;
      shader.vertexShader = 'uniform float uWindTime;\n' + shader.vertexShader;
      shader.vertexShader = shader.vertexShader.replace(
        '#include <begin_vertex>',
        `
        #include <begin_vertex>
        float tip = clamp(position.y / 0.52, 0.0, 1.0);
        vec4 instPos = instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0);
        transformed.x += sin(uWindTime * 2.6 + instPos.x * 0.6 + instPos.z * 0.4) * 0.14 * tip;
        `
      );
    };
    this.grassInstances = new THREE.InstancedMesh(bladeGeo, bladeMat, this.maxGrassCount);
    let grassIdx = 0;
    for (let i = 0; i < 500 && grassIdx < this.maxGrassCount; i++) {
      const a = i * 2.13;
      const r = 4 + ((i * 19) % 78);
      const x = Math.cos(a) * r;
      const z = Math.sin(a) * r;
      const y = groundHeightAt(x, z);
      if (y < WATER_LEVEL + 0.45 || y > 7.5) continue;
      _dummy.position.set(x, y, z);
      _dummy.rotation.set(0, i * 0.7, 0);
      const gs = 0.75 + ((i * 7) % 10) * 0.05;
      _dummy.scale.set(gs, gs, gs);
      _dummy.updateMatrix();
      this.grassInstances.setMatrixAt(grassIdx, _dummy.matrix);
      const gShade = 0.8 + ((i * 13) % 10) * 0.025;
      _colorA.setRGB(0.2 * gShade, 0.42 * gShade, 0.15 * gShade);
      this.grassInstances.setColorAt(grassIdx, _colorA);
      grassIdx++;
    }
    this.grassInstances.count = grassIdx;
    this.grassInstances.instanceMatrix.needsUpdate = true;
    if (this.grassInstances.instanceColor) this.grassInstances.instanceColor.needsUpdate = true;
    this.grassInstances.computeBoundingSphere();
    this.scene.add(this.grassInstances);

    // 4. Drifting 3D Cloud Clusters
    const cloudGeo = new THREE.DodecahedronGeometry(1, 1);
    const cloudMat = new THREE.MeshStandardMaterial({
      color: 0xf8fafc,
      roughness: 0.95,
      metalness: 0.0
    });
    const cloudCount = 36;
    this.cloudMesh = new THREE.InstancedMesh(cloudGeo, cloudMat, cloudCount);
    this.cloudMesh.frustumCulled = false;
    for (let i = 0; i < cloudCount; i++) {
      const cluster = Math.floor(i / 3);
      const cx = ((cluster * 47) % 240) - 120 + (i % 3) * 4.5;
      const cy = 48 + (cluster % 4) * 4.5 + (i % 2) * 1.4;
      const cz = ((cluster * 73) % 240) - 120;
      const sx = 6.5 + (i % 3) * 2.2;
      const sy = 2.6 + (i % 2) * 1.0;
      const sz = 4.5 + (i % 3) * 1.5;
      this.cloudData.push({
        x: cx,
        y: cy,
        z: cz,
        sx,
        sy,
        sz,
        speed: 0.9 + (cluster % 3) * 0.35
      });
      _dummy.position.set(cx, cy, cz);
      _dummy.rotation.set(0, cluster * 0.6, 0);
      _dummy.scale.set(sx, sy, sz);
      _dummy.updateMatrix();
      this.cloudMesh.setMatrixAt(i, _dummy.matrix);
    }
    this.cloudMesh.instanceMatrix.needsUpdate = true;
    this.scene.add(this.cloudMesh);
  }

  private buildParticlesAndRain(): void {
    // Pooled particle InstancedMesh
    const pGeo = new THREE.DodecahedronGeometry(0.18, 0);
    const pMat = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.85
    });
    this.particleMesh = new THREE.InstancedMesh(pGeo, pMat, this.maxParticles);
    this.particleMesh.frustumCulled = false;
    for (let i = 0; i < this.maxParticles; i++) {
      this.particles.push({
        active: false,
        x: 0,
        y: -100,
        z: 0,
        vx: 0,
        vy: 0,
        vz: 0,
        life: 0,
        maxLife: 1,
        size: 1,
        gravity: 0,
        color: new THREE.Color(0xffffff)
      });
      _dummy.position.set(0, -100, 0);
      _dummy.scale.setScalar(0.001);
      _dummy.updateMatrix();
      this.particleMesh.setMatrixAt(i, _dummy.matrix);
      this.particleMesh.setColorAt(i, _colorA.setHex(0xffffff));
    }
    this.particleMesh.instanceMatrix.needsUpdate = true;
    if (this.particleMesh.instanceColor) this.particleMesh.instanceColor.needsUpdate = true;
    this.scene.add(this.particleMesh);

    // Rain particle system (points following player area)
    const rainGeo = new THREE.BufferGeometry();
    this.rainPositions = new Float32Array(this.rainCount * 3);
    for (let i = 0; i < this.rainCount; i++) {
      this.rainPositions[i * 3] = (Math.random() - 0.5) * 48;
      this.rainPositions[i * 3 + 1] = Math.random() * 24;
      this.rainPositions[i * 3 + 2] = (Math.random() - 0.5) * 48;
    }
    rainGeo.setAttribute('position', new THREE.BufferAttribute(this.rainPositions, 3));
    this.rainPoints = new THREE.Points(
      rainGeo,
      new THREE.PointsMaterial({
        color: 0xcbd5e1,
        size: 0.22,
        transparent: true,
        opacity: 0.68
      })
    );
    this.rainPoints.visible = false;
    this.rainPoints.frustumCulled = false;
    this.scene.add(this.rainPoints);
  }

  private spawnParticle(
    x: number,
    y: number,
    z: number,
    vx: number,
    vy: number,
    vz: number,
    life: number,
    size: number,
    gravity: number,
    hex: number
  ): void {
    if (!this.settings.particles) return;
    const p = this.particles[this.particleCursor];
    this.particleCursor = (this.particleCursor + 1) % this.maxParticles;
    p.active = true;
    p.x = x;
    p.y = y;
    p.z = z;
    p.vx = vx;
    p.vy = vy;
    p.vz = vz;
    p.life = life;
    p.maxLife = life;
    p.size = size;
    p.gravity = gravity;
    p.color.setHex(hex);
  }

  private buildPlayer(): void {
    this.playerRig = createPlayerRig(this.textures);
    this.playerY = walkableHeightAt(this.playerX, this.playerZ);
    this.playerRig.group.position.set(this.playerX, this.playerY, this.playerZ);
    this.playerRig.group.rotation.y = this.playerYaw;
    this.scene.add(this.playerRig.group);
    this.updateWeaponVisual();
  }

  private updateWeaponVisual(): void {
    const blade = this.playerRig.weaponBlade;
    const mat = blade.material as THREE.MeshStandardMaterial;
    if (this.equippedWeapon === 'wooden_spear') {
      mat.color.setHex(0xb48a5a);
      mat.metalness = 0.15;
      blade.scale.set(0.42, 1.05, 0.7);
    } else if (this.equippedWeapon === 'stone_sword') {
      mat.color.setHex(0x94a3b8);
      mat.metalness = 0.35;
      blade.scale.set(0.65, 1.0, 1.3);
    } else {
      mat.color.setHex(0xe2e8f0);
      mat.metalness = 0.92;
      blade.scale.set(0.72, 1.2, 1.45);
    }
  }

  private spawnGatherables(): void {
    const makeNodeMesh = (kind: GatherNode['kind']): THREE.Group => {
      const g = new THREE.Group();
      if (kind === 'tree') {
        const trunk = new THREE.Mesh(
          new THREE.CylinderGeometry(0.26, 0.38, 2.8, 7),
          new THREE.MeshStandardMaterial({ map: this.textures.barkColor, roughness: 0.9 })
        );
        trunk.position.y = 1.4;
        trunk.castShadow = true;
        const crown = new THREE.Mesh(
          new THREE.ConeGeometry(1.65, 3.6, 8),
          new THREE.MeshStandardMaterial({ color: 0x3b6e3c, roughness: 0.85 })
        );
        crown.position.y = 3.6;
        crown.castShadow = true;
        const marker = new THREE.Mesh(
          new THREE.TorusGeometry(0.4, 0.05, 6, 16),
          new THREE.MeshBasicMaterial({ color: 0xd97706 })
        );
        marker.rotation.x = Math.PI / 2;
        marker.position.y = 0.95;
        g.add(trunk, crown, marker);
      } else if (kind === 'stone' || kind === 'iron') {
        const isIron = kind === 'iron';
        const rock = new THREE.Mesh(
          new THREE.DodecahedronGeometry(0.95, 0),
          new THREE.MeshStandardMaterial({
            map: this.textures.rockColor,
            color: isIron ? 0x64748b : 0xbdbcb5,
            roughness: 0.85
          })
        );
        rock.scale.set(1.2, 0.8, 1.0);
        rock.position.y = 0.55;
        rock.castShadow = true;
        g.add(rock);
        if (isIron) {
          for (let k = 0; k < 3; k++) {
            const ore = new THREE.Mesh(
              new THREE.OctahedronGeometry(0.26, 0),
              new THREE.MeshStandardMaterial({
                color: 0xf59e0b,
                emissive: 0xb45309,
                emissiveIntensity: 0.6,
                metalness: 0.8,
                roughness: 0.25
              })
            );
            ore.position.set((k - 1) * 0.45, 0.85, (k % 2 === 0 ? 0.3 : -0.25));
            g.add(ore);
          }
        }
      } else if (kind === 'berry' || kind === 'herb') {
        const bush = new THREE.Mesh(
          new THREE.DodecahedronGeometry(0.65, 1),
          new THREE.MeshStandardMaterial({
            color: kind === 'berry' ? 0x2e6f40 : 0x4d8b55,
            roughness: 0.85
          })
        );
        bush.position.y = 0.48;
        bush.castShadow = true;
        g.add(bush);
        const dotMat = new THREE.MeshStandardMaterial({
          color: kind === 'berry' ? 0xef4444 : 0x38bdf8,
          emissive: kind === 'berry' ? 0x7f1d1d : 0x0369a1,
          emissiveIntensity: 0.45
        });
        for (let b = 0; b < 5; b++) {
          const a = (b / 5) * Math.PI * 2;
          const orb = new THREE.Mesh(new THREE.SphereGeometry(0.11, 6, 6), dotMat);
          orb.position.set(Math.cos(a) * 0.48, 0.52 + (b % 2) * 0.16, Math.sin(a) * 0.48);
          g.add(orb);
        }
      } else if (kind === 'chest') {
        const base = new THREE.Mesh(
          new THREE.BoxGeometry(1.1, 0.6, 0.78),
          new THREE.MeshStandardMaterial({ map: this.textures.woodColor, roughness: 0.78 })
        );
        base.position.y = 0.3;
        base.castShadow = true;
        const lid = new THREE.Mesh(
          new THREE.CylinderGeometry(0.39, 0.39, 1.12, 8, 1, false, 0, Math.PI),
          new THREE.MeshStandardMaterial({ color: 0xf59e0b, metalness: 0.75, roughness: 0.3 })
        );
        lid.rotation.z = Math.PI / 2;
        lid.position.y = 0.6;
        g.add(base, lid);
      }
      return g;
    };

    const specs: Array<{ kind: GatherNode['kind']; x: number; z: number; label: string }> = [
      // Near Spawn Meadow (easy first gather!)
      { kind: 'tree', x: -5.5, z: 16, label: 'Chặt Gỗ Thông' },
      { kind: 'tree', x: 6.5, z: 15, label: 'Chặt Gỗ Thông' },
      { kind: 'stone', x: -4.2, z: 26, label: 'Đập Đá Tảng' },
      { kind: 'stone', x: 5.5, z: 24, label: 'Đập Đá Tảng' },
      { kind: 'berry', x: 3.2, z: 18, label: 'Hái Quả Rừng' },
      { kind: 'herb', x: -6.8, z: 21, label: 'Hái Thảo Mộc' },
      // Across Bridge & Around Village
      { kind: 'tree', x: -12, z: 8, label: 'Chặt Gỗ Thông' },
      { kind: 'tree', x: -30, z: 6, label: 'Chặt Gỗ Thông' },
      { kind: 'berry', x: -16, z: 12, label: 'Hái Quả Rừng' },
      { kind: 'herb', x: -22, z: 25, label: 'Hái Thảo Mộc' },
      { kind: 'stone', x: -15, z: -6, label: 'Đập Đá Tảng' },
      { kind: 'iron', x: 18, z: -12, label: 'Khai Thác Quặng Sắt' },
      { kind: 'iron', x: 28, z: -18, label: 'Khai Thác Quặng Sắt' },
      { kind: 'iron', x: 35, z: -20, label: 'Khai Thác Quặng Sắt' },
      { kind: 'herb', x: 24, z: 10, label: 'Hái Thảo Mộc' },
      { kind: 'berry', x: 32, z: 18, label: 'Hái Quả Rừng' },
      { kind: 'tree', x: 26, z: 24, label: 'Chặt Gỗ Thông' },
      { kind: 'stone', x: 36, z: 32, label: 'Đập Đá Tảng' },
      // Secret Crystal Cave Chest
      { kind: 'chest', x: 36, z: -26, label: 'Mở Rương Pha Lê' }
    ];

    specs.forEach((sp, idx) => {
      const y = groundHeightAt(sp.x, sp.z);
      const mesh = makeNodeMesh(sp.kind);
      mesh.position.set(sp.x, y, sp.z);
      this.scene.add(mesh);
      this.gatherNodes.push({
        id: `node_${idx}`,
        kind: sp.kind,
        x: sp.x,
        y,
        z: sp.z,
        mesh,
        hp: sp.kind === 'tree' || sp.kind === 'iron' ? 2 : 1,
        maxHp: sp.kind === 'tree' || sp.kind === 'iron' ? 2 : 1,
        respawnTimer: 0,
        active: true,
        label: sp.label
      });
    });
  }

  private spawnEnemies(): void {
    const enemyConfigs: Array<{
      archetype: EnemyArchetype;
      name: string;
      x: number;
      z: number;
      hp: number;
      damage: number;
      speed: number;
      radius: number;
    }> = [
      {
        archetype: 'wolf',
        name: 'Sói Hoang',
        x: -10,
        z: -10,
        hp: 55,
        damage: 11,
        speed: 5.4,
        radius: 0.75
      },
      {
        archetype: 'wolf',
        name: 'Sói Hoang Đầu Đàn',
        x: 16,
        z: 10,
        hp: 65,
        damage: 13,
        speed: 5.7,
        radius: 0.8
      },
      {
        archetype: 'wolf',
        name: 'Sói Rừng Bắc',
        x: -36,
        z: -4,
        hp: 60,
        damage: 12,
        speed: 5.5,
        radius: 0.75
      },
      {
        archetype: 'golem',
        name: 'Người Đá Hang Động',
        x: 31,
        z: -14,
        hp: 130,
        damage: 22,
        speed: 3.1,
        radius: 1.15
      },
      {
        archetype: 'golem',
        name: 'Vệ Thần Đá Cổ',
        x: 38,
        z: 20,
        hp: 150,
        damage: 25,
        speed: 3.2,
        radius: 1.2
      },
      {
        archetype: 'shaman',
        name: 'Pháp Sư Rừng Sâu',
        x: 45,
        z: 30,
        hp: 95,
        damage: 17,
        speed: 3.8,
        radius: 0.75
      }
    ];

    enemyConfigs.forEach((cfg, i) => {
      const y = groundHeightAt(cfg.x, cfg.z);
      const rig = createEnemyVisualRig(cfg.archetype, this.textures);
      rig.group.position.set(cfg.x, y, cfg.z);
      this.scene.add(rig.group);
      this.enemies.push({
        id: `enemy_${i}`,
        archetype: cfg.archetype,
        name: cfg.name,
        x: cfg.x,
        y,
        z: cfg.z,
        vx: 0,
        vz: 0,
        yaw: 0,
        homeX: cfg.x,
        homeZ: cfg.z,
        hp: cfg.hp,
        maxHp: cfg.hp,
        damage: cfg.damage,
        speed: cfg.speed,
        radius: cfg.radius,
        state: 'patrol',
        stateTimer: Math.random() * 2,
        flashTimer: 0,
        koTimer: 0,
        respawnTimer: 0,
        alive: true,
        chargeDirX: 0,
        chargeDirZ: 0,
        rig
      });
    });

    // Pool of enemy projectiles (Shaman arcane orbs)
    for (let i = 0; i < 10; i++) {
      const orb = new THREE.Mesh(
        new THREE.SphereGeometry(0.28, 10, 10),
        new THREE.MeshBasicMaterial({ color: 0xc084fc })
      );
      orb.visible = false;
      this.scene.add(orb);
      this.projectiles.push({
        active: false,
        x: 0,
        y: -50,
        z: 0,
        vx: 0,
        vy: 0,
        vz: 0,
        life: 0,
        damage: 15,
        mesh: orb
      });
    }
  }

  private bindEvents(): void {
    window.addEventListener('resize', this.handleResize);
    window.addEventListener('keydown', this.handleKeyDown);
    window.addEventListener('keyup', this.handleKeyUp);
    window.addEventListener('blur', this.handleWindowBlur);
    document.addEventListener('visibilitychange', this.handleVisibilityChange);

    const dom = this.renderer.domElement;
    dom.addEventListener('pointerdown', this.handlePointerDown);
    window.addEventListener('pointermove', this.handlePointerMove);
    window.addEventListener('pointerup', this.handlePointerUp);
    dom.addEventListener('wheel', this.handleWheel, { passive: true });
    dom.addEventListener('contextmenu', this.handleContextMenu);
  }

  private handleContextMenu = (e: MouseEvent): void => {
    e.preventDefault();
  };

  private handleResize = (): void => {
    if (this.isDisposed) return;
    const w = this.container.clientWidth || window.innerWidth;
    const h = this.container.clientHeight || window.innerHeight;
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h);
    if (this.composer) {
      this.composer.setSize(w, h);
    }
    if (this.bloomPass) {
      this.bloomPass.resolution.set(w, h);
    }
  };

  private handleWindowBlur = (): void => {
    this.keys.clear();
    this.isDraggingCam = false;
    this.joyX = 0;
    this.joyY = 0;
  };

  private handleVisibilityChange = (): void => {
    if (document.hidden) {
      this.keys.clear();
      this.isDraggingCam = false;
    }
  };

  private handleKeyDown = (e: KeyboardEvent): void => {
    const target = e.target as HTMLElement | null;
    const tag = target?.tagName?.toLowerCase();
    if (tag === 'input' || tag === 'textarea' || tag === 'select') return;

    if (this.phase === 'title') {
      if (e.code === 'Enter' || e.code === 'Space') {
        e.preventDefault();
        this.startNewOrResume();
      }
      return;
    }

    if (this.phase === 'gameover') {
      if (e.code === 'Enter' || e.code === 'Space') {
        e.preventDefault();
        this.restartGame();
      }
      return;
    }

    if (e.code === 'Escape' || e.code === 'KeyP') {
      e.preventDefault();
      this.setPhase(this.phase === 'playing' ? 'paused' : 'playing');
      return;
    }

    if (this.phase !== 'playing') return;

    if (
      e.code === 'Space' ||
      e.code === 'ArrowUp' ||
      e.code === 'ArrowDown' ||
      e.code === 'ArrowLeft' ||
      e.code === 'ArrowRight'
    ) {
      e.preventDefault();
    }

    this.keys.add(e.code);

    if (e.repeat) return;

    if (e.code === 'Space') {
      this.jumpBufferTimer = 0.14;
    } else if (e.code === 'KeyC') {
      this.isCrouching = !this.isCrouching;
    } else if (e.code === 'KeyE') {
      this.triggerInteract();
    } else if (e.code === 'KeyF') {
      this.triggerAttack();
    } else if (e.code === 'KeyH') {
      this.useHealingPotion();
    } else if (e.code === 'KeyB') {
      this.buildShelterInFront();
    }
  };

  private handleKeyUp = (e: KeyboardEvent): void => {
    this.keys.delete(e.code);
    if (e.code === 'Space' && this.playerVy > 0) {
      this.playerVy *= 0.5;
    }
  };

  private handlePointerDown = (e: PointerEvent): void => {
    if (this.phase !== 'playing') return;
    gameAudio.init();
    this.isDraggingCam = true;
    this.dragMoved = false;
    this.dragStartX = e.clientX;
    this.dragStartY = e.clientY;
    this.lastPointerX = e.clientX;
    this.lastPointerY = e.clientY;
  };

  private handlePointerMove = (e: PointerEvent): void => {
    if (!this.isDraggingCam || this.phase !== 'playing') return;
    const dx = e.clientX - this.lastPointerX;
    const dy = e.clientY - this.lastPointerY;
    this.lastPointerX = e.clientX;
    this.lastPointerY = e.clientY;

    if (
      Math.hypot(e.clientX - this.dragStartX, e.clientY - this.dragStartY) > 5
    ) {
      this.dragMoved = true;
    }

    this.camYaw -= dx * 0.0065;
    this.camPitch = THREE.MathUtils.clamp(
      this.camPitch + dy * 0.0045,
      -0.12,
      1.15
    );
  };

  private handlePointerUp = (e: PointerEvent): void => {
    if (!this.isDraggingCam) return;
    this.isDraggingCam = false;
    if (this.phase === 'playing' && !this.dragMoved && e.button === 0) {
      this.triggerAttack();
    }
  };

  private handleWheel = (e: WheelEvent): void => {
    if (this.phase !== 'playing') return;
    this.camDistance = THREE.MathUtils.clamp(
      this.camDistance + e.deltaY * 0.005,
      4.2,
      12.5
    );
  };

  // --- Public API for React UI & Touch Controls ---

  public setPhase(next: GamePhase): void {
    this.phase = next;
    document.body.dataset.state = next;
    if (next !== 'playing') {
      this.keys.clear();
      this.isDraggingCam = false;
      this.joyX = 0;
      this.joyY = 0;
    } else {
      gameAudio.init();
    }
    this.onPhaseChange(next);
    this.pushHudSnapshot();
  }

  public startNewOrResume(): void {
    gameAudio.init();
    this.setPhase('playing');
  }

  public restartGame(): void {
    this.playerX = 0;
    this.playerZ = 22;
    this.playerY = walkableHeightAt(0, 22);
    this.playerVy = 0;
    this.playerYaw = Math.PI;
    this.camYaw = Math.PI;
    this.camPitch = 0.32;
    this.hp = 100;
    this.maxHp = 100;
    this.stamina = 100;
    this.xp = 0;
    this.level = 1;
    this.armor = 0;
    this.equippedWeapon = 'wooden_spear';
    this.unlockedWeapons = ['wooden_spear'];
    this.inventory = createInitialInventory();
    this.quests = createInitialQuests();
    this.kills = 0;
    this.dayCount = 1;
    this.timeOfDay = 0.36;
    this.weather = 'clear';
    this.discoveredRegions = new Set(['Thảo Nguyên Khởi Đầu']);
    this.openedChests.clear();
    this.shrineActivated = false;
    this.outcome = 'none';
    this.isCrouching = false;
    this.updateWeaponVisual();

    // Reset gatherables
    for (const node of this.gatherNodes) {
      node.active = true;
      node.hp = node.maxHp;
      node.respawnTimer = 0;
      node.mesh.visible = true;
    }

    // Reset enemies
    for (const en of this.enemies) {
      en.x = en.homeX;
      en.z = en.homeZ;
      en.y = groundHeightAt(en.x, en.z);
      en.hp = en.maxHp;
      en.alive = true;
      en.state = 'patrol';
      en.koTimer = 0;
      en.rig.group.visible = true;
      en.rig.bodyPivot.rotation.set(0, 0, 0);
    }

    // Remove player-built shelters
    for (let i = this.shelters.length - 1; i >= 0; i--) {
      if (this.shelters[i].record.id !== 'village_camp') {
        this.scene.remove(this.shelters[i].group);
        this.shelters.splice(i, 1);
      }
    }

    this.showToast('Bắt đầu hành trình sinh tồn mới!');
    this.setPhase('playing');
  }

  public setTouchMove(x: number, y: number): void {
    this.joyX = THREE.MathUtils.clamp(x, -1, 1);
    this.joyY = THREE.MathUtils.clamp(y, -1, 1);
  }

  public addTouchLookDelta(dx: number, dy: number): void {
    this.camYaw -= dx * 0.0075;
    this.camPitch = THREE.MathUtils.clamp(this.camPitch + dy * 0.005, -0.12, 1.15);
  }

  public setTouchSprint(active: boolean): void {
    this.touchSprint = active;
  }

  public toggleCrouch(): void {
    this.isCrouching = !this.isCrouching;
    this.pushHudSnapshot();
  }

  public triggerJump(): void {
    if (this.phase !== 'playing') return;
    this.jumpBufferTimer = 0.14;
  }

  public triggerAttack(): void {
    if (this.phase !== 'playing') return;
    if (this.attackCooldown > 0 || this.attackTimer > 0) return;
    if (this.stamina < 8) {
      this.showToast('Thể lực quá thấp để tấn công!');
      return;
    }
    const weapon = WEAPON_CATALOG[this.equippedWeapon];
    this.stamina = Math.max(0, this.stamina - 8);
    this.attackDuration = weapon.cooldown * 0.72;
    this.attackTimer = this.attackDuration;
    this.attackCooldown = weapon.cooldown;
    this.attackHitApplied = false;
    gameAudio.playSwing();
  }

  public triggerInteract(): void {
    if (this.phase !== 'playing') return;
    const nearest = this.findNearestInteractable();
    if (!nearest) return;

    if (nearest.type === 'shelter') {
      this.hp = Math.min(this.maxHp, this.hp + 35);
      this.stamina = this.maxStamina;
      gameAudio.playCraft();
      this.showToast('Nghỉ ngơi bên lửa trại: Hồi +35 Máu & đầy Thể lực!');
      this.pushHudSnapshot();
      return;
    }

    const node = nearest.node;
    if (!node) return;

    if (node.kind === 'shrine') {
      if (this.shrineActivated) {
        this.showToast('Đền Cổ Rừng Sâu đã được thanh tẩy.');
        return;
      }
      this.shrineActivated = true;
      (this.shrineObj.orb.material as THREE.MeshStandardMaterial).emissive.setHex(0x22c55e);
      this.shrineObj.light.color.setHex(0x22c55e);
      this.advanceQuest('main_shrine', 1);
      this.gainXp(250);
      gameAudio.playLevelUp();
      this.showToast('Bạn đã thanh tẩy Đền Cổ Rừng Sâu! (+250 XP)');
      for (let i = 0; i < 24; i++) {
        this.spawnParticle(
          node.x,
          node.y + 2.5,
          node.z,
          (Math.random() - 0.5) * 6,
          2 + Math.random() * 5,
          (Math.random() - 0.5) * 6,
          0.9,
          0.9,
          -4,
          0x38bdf8
        );
      }
      this.pushHudSnapshot();
      return;
    }

    if (node.kind === 'chest') {
      node.active = false;
      node.mesh.visible = false;
      this.openedChests.add(node.id);
      this.inventory.crystal += 2;
      this.inventory.iron += 3;
      this.inventory.potion += 1;
      this.advanceQuest('main_cave', 1);
      this.gainXp(120);
      gameAudio.playLevelUp();
      this.showToast('Mở Rương Pha Lê: +2 Pha lê tím, +3 Quặng sắt, +1 Bình máu!');
      this.pushHudSnapshot();
      return;
    }

    // Standard gatherable resource
    node.hp -= 1;
    gameAudio.playGather();
    const chipColor =
      node.kind === 'tree'
        ? 0x7c5332
        : node.kind === 'iron'
          ? 0xf59e0b
          : node.kind === 'berry'
            ? 0xef4444
            : 0x9ca3af;

    for (let i = 0; i < 8; i++) {
      this.spawnParticle(
        node.x,
        node.y + 0.8,
        node.z,
        (Math.random() - 0.5) * 3.5,
        2 + Math.random() * 3,
        (Math.random() - 0.5) * 3.5,
        0.55,
        0.7,
        -9.8,
        chipColor
      );
    }

    if (node.hp <= 0) {
      node.active = false;
      node.mesh.visible = false;
      node.respawnTimer = 42;
      if (node.kind === 'tree') {
        this.inventory.wood += 2;
        this.advanceQuest('main_gather', 2);
        this.gainXp(18);
        this.showToast('Thu hoạch +2 Gỗ thông');
      } else if (node.kind === 'stone') {
        this.inventory.stone += 2;
        this.advanceQuest('main_gather', 2);
        this.gainXp(18);
        this.showToast('Khai thác +2 Đá tảng');
      } else if (node.kind === 'iron') {
        this.inventory.iron += 2;
        this.advanceQuest('main_gather', 1);
        this.gainXp(30);
        this.showToast('Khai thác +2 Quặng sắt');
      } else if (node.kind === 'berry') {
        this.inventory.berry += 2;
        this.hp = Math.min(this.maxHp, this.hp + 8);
        this.gainXp(14);
        this.showToast('Hái +2 Quả rừng (+8 Máu)');
      } else if (node.kind === 'herb') {
        this.inventory.herb += 2;
        this.gainXp(16);
        this.showToast('Hái +2 Thảo mộc');
      }
    } else {
      this.showToast('Tiếp tục bấm [E] để thu thập...');
    }
    this.pushHudSnapshot();
  }

  public useHealingPotion(): void {
    if (this.inventory.potion <= 0) {
      this.showToast('Bạn đã hết Bình hồi máu! Hãy chế tạo thêm.');
      return;
    }
    if (this.hp >= this.maxHp) {
      this.showToast('Máu đã đầy!');
      return;
    }
    this.inventory.potion -= 1;
    this.hp = Math.min(this.maxHp, this.hp + 45);
    gameAudio.playCraft();
    this.showToast('Đã dùng Bình Hồi Máu (+45 HP)');
    this.pushHudSnapshot();
  }

  public craftItem(recipeId: string): boolean {
    const recipe: CraftRecipe | undefined = CRAFT_RECIPES.find((r) => r.id === recipeId);
    if (!recipe) return false;

    const result = applyCraftRecipe(
      this.inventory,
      recipe,
      this.unlockedWeapons,
      this.armor
    );
    if (!result.success) {
      this.showToast('Chưa đủ nguyên liệu hoặc đã sở hữu trang bị này.');
      return false;
    }

    this.inventory = result.inventory;
    this.unlockedWeapons = result.unlockedWeapons;
    if (result.equippedWeapon) {
      this.equippedWeapon = result.equippedWeapon;
      this.updateWeaponVisual();
    }
    if (result.armor > this.armor) {
      const deltaArmor = result.armor - this.armor;
      this.armor = result.armor;
      if (deltaArmor > 0) {
        this.maxHp += 30;
        this.hp = Math.min(this.maxHp, this.hp + 30);
      }
    }
    this.gainXp(25);
    gameAudio.playCraft();
    this.showToast(`Chế tạo thành công: ${recipe.name}!`);
    this.pushHudSnapshot();
    return true;
  }

  public equipWeapon(weaponId: WeaponId): void {
    if (!this.unlockedWeapons.includes(weaponId)) return;
    this.equippedWeapon = weaponId;
    this.updateWeaponVisual();
    this.showToast(`Đã trang bị: ${WEAPON_CATALOG[weaponId].name}`);
    this.pushHudSnapshot();
  }

  public buildShelterInFront(): boolean {
    // Allow building if player has shelter_kit OR directly spends 5 wood + 3 stone
    if (this.inventory.shelter_kit > 0) {
      this.inventory.shelter_kit -= 1;
    } else if (this.inventory.wood >= 5 && this.inventory.stone >= 3) {
      this.inventory.wood -= 5;
      this.inventory.stone -= 3;
    } else {
      this.showToast('Cần 1 Bộ dựng lều (hoặc 5 Gỗ + 3 Đá) để dựng lều!');
      return false;
    }

    const forwardX = Math.sin(this.playerYaw);
    const forwardZ = Math.cos(this.playerYaw);
    const bx = this.playerX + forwardX * 4.2;
    const bz = this.playerZ + forwardZ * 4.2;
    const by = groundHeightAt(bx, bz);

    if (by < WATER_LEVEL + 0.25) {
      this.inventory.shelter_kit += 1;
      this.showToast('Không thể xây dựng dưới nước!');
      return false;
    }

    const record: ShelterRecord = {
      id: `shelter_${Date.now()}`,
      x: bx,
      y: by,
      z: bz,
      rotY: this.playerYaw + Math.PI
    };
    const built = createShelterWithCampfire(this.textures);
    built.group.position.set(record.x, record.y, record.z);
    built.group.rotation.y = record.rotY;
    this.scene.add(built.group);
    this.shelters.push({
      record,
      group: built.group,
      fireLight: built.fireLight,
      fireMesh: built.fireMesh
    });
    this.staticColliders.push({ x: bx, z: bz, radius: 1.5 });

    this.advanceQuest('main_shelter', 1);
    this.gainXp(60);
    gameAudio.playBuild();
    this.showToast('Đã xây dựng Lều Trú Ẩn & Lửa Trại!');
    this.pushHudSnapshot();
    return true;
  }

  public applyGraphicsSettings(next: GraphicsSettings): void {
    this.settings = { ...next };
    const q: GraphicsQuality = next.quality;

    const pixelCap = q === 'low' ? 1.0 : q === 'medium' ? 1.4 : 2.0;
    this.renderer.setPixelRatio(
      this.isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, pixelCap)
    );
    this.renderer.shadowMap.enabled = !this.isSoftwareGl && next.shadows && q !== 'low';
    this.sunLight.castShadow = this.renderer.shadowMap.enabled;

    // LOD / Instancing budget scaling for 4GB RAM Android optimization
    const treeRatio = q === 'low' ? 0.45 : q === 'medium' ? 0.78 : 1.0;
    const rockRatio = q === 'low' ? 0.45 : q === 'medium' ? 0.75 : 1.0;
    const grassRatio = q === 'low' ? 0.25 : q === 'medium' ? 0.65 : 1.0;

    this.treeTrunks.count = Math.floor(this.maxTreeCount * treeRatio);
    this.treeCanopies.count = Math.floor(this.maxTreeCount * treeRatio);
    this.treeCanopiesUpper.count = Math.floor(this.maxTreeCount * treeRatio);
    this.rockInstances.count = Math.floor(this.maxRockCount * rockRatio);
    this.grassInstances.count = Math.floor(this.maxGrassCount * grassRatio);

    this.camera.fov = next.fov;
    this.camera.far = Math.max(120, next.drawDistance + 120);
    this.camera.updateProjectionMatrix();
    this.handleResize();
    this.pushHudSnapshot();
  }

  public setWeather(w: WeatherType): void {
    this.weather = w;
    this.weatherTimer = 60;
    this.rainPoints.visible = w === 'rain' && this.settings.particles;
    this.showToast(
      w === 'rain'
        ? 'Thời tiết: Mưa rào rừng núi'
        : w === 'fog'
          ? 'Thời tiết: Sương mù dày đặc'
          : 'Thời tiết: Trời quang nắng ấm'
    );
    this.pushHudSnapshot();
  }

  public setTimeOfDay(t: number): void {
    this.timeOfDay = ((t % 1) + 1) % 1;
    this.updateAtmosphere(0);
    this.pushHudSnapshot();
  }

  public saveProgress(): boolean {
    try {
      const payload: SaveGamePayload = {
        version: 1,
        savedAt: new Date().toISOString(),
        playerX: this.playerX,
        playerY: this.playerY,
        playerZ: this.playerZ,
        playerYaw: this.playerYaw,
        hp: this.hp,
        maxHp: this.maxHp,
        stamina: this.stamina,
        xp: this.xp,
        level: this.level,
        armor: this.armor,
        equippedWeapon: this.equippedWeapon,
        unlockedWeapons: [...this.unlockedWeapons],
        inventory: { ...this.inventory },
        quests: this.quests.map((q) => ({ ...q })),
        shelters: this.shelters
          .filter((s) => s.record.id !== 'village_camp')
          .map((s) => ({ ...s.record })),
        kills: this.kills,
        dayCount: this.dayCount,
        timeOfDay: this.timeOfDay,
        weather: this.weather,
        discoveredRegions: Array.from(this.discoveredRegions),
        openedChests: Array.from(this.openedChests)
      };
      localStorage.setItem(SAVE_STORAGE_KEY, JSON.stringify(payload));
      this.showToast('Đã lưu tiến trình sinh tồn thành công!');
      this.pushHudSnapshot();
      return true;
    } catch {
      this.showToast('Không thể lưu vào bộ nhớ trình duyệt.');
      return false;
    }
  }

  public loadProgress(): boolean {
    try {
      const raw = localStorage.getItem(SAVE_STORAGE_KEY);
      if (!raw) return false;
      const data = JSON.parse(raw) as SaveGamePayload;
      if (!data || typeof data.playerX !== 'number') return false;

      this.playerX = data.playerX;
      this.playerZ = data.playerZ;
      this.playerY = data.playerY ?? walkableHeightAt(data.playerX, data.playerZ);
      this.playerYaw = data.playerYaw ?? Math.PI;
      this.hp = data.hp ?? 100;
      this.maxHp = data.maxHp ?? 100;
      this.stamina = data.stamina ?? 100;
      this.xp = data.xp ?? 0;
      this.level = data.level ?? 1;
      this.armor = data.armor ?? 0;
      this.equippedWeapon = data.equippedWeapon ?? 'wooden_spear';
      this.unlockedWeapons = data.unlockedWeapons ?? ['wooden_spear'];
      this.inventory = { ...createInitialInventory(), ...data.inventory };
      this.quests = data.quests ?? createInitialQuests();
      this.kills = data.kills ?? 0;
      this.dayCount = data.dayCount ?? 1;
      this.timeOfDay = data.timeOfDay ?? 0.36;
      this.weather = data.weather ?? 'clear';
      this.discoveredRegions = new Set(data.discoveredRegions ?? []);
      this.openedChests = new Set(data.openedChests ?? []);
      this.updateWeaponVisual();

      for (const node of this.gatherNodes) {
        if (node.kind === 'chest' && this.openedChests.has(node.id)) {
          node.active = false;
          node.mesh.visible = false;
        }
      }

      // Restore built shelters
      for (const rec of data.shelters ?? []) {
        if (this.shelters.some((s) => s.record.id === rec.id)) continue;
        const built = createShelterWithCampfire(this.textures);
        built.group.position.set(rec.x, rec.y, rec.z);
        built.group.rotation.y = rec.rotY;
        this.scene.add(built.group);
        this.shelters.push({
          record: rec,
          group: built.group,
          fireLight: built.fireLight,
          fireMesh: built.fireMesh
        });
        this.staticColliders.push({ x: rec.x, z: rec.z, radius: 1.5 });
      }

      this.playerRig.group.position.set(this.playerX, this.playerY, this.playerZ);
      this.playerRig.group.rotation.y = this.playerYaw;
      this.showToast('Đã tải lại tiến trình đã lưu!');
      this.setPhase('playing');
      return true;
    } catch {
      return false;
    }
  }

  // --- Core Simulation Loop ---

  private scheduleNextTick(): void {
    if (this.isDisposed) return;
    if (this.isSoftwareGl) {
      this.afterDraw(this.tick);
    } else {
      this.frameId = requestAnimationFrame(this.tick);
    }
  }

  private afterDraw(cb: () => void): void {
    const gl = this.renderer.getContext() as WebGL2RenderingContext;
    const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
    gl.flush();
    const poll = () => {
      if (this.isDisposed) {
        if (sync) gl.deleteSync(sync);
        return;
      }
      const state = sync ? gl.getSyncParameter(sync, gl.SYNC_STATUS) : gl.SIGNALED;
      if (state === gl.UNSIGNALED) {
        this.frameId = window.setTimeout(poll, 5);
      } else {
        if (sync) gl.deleteSync(sync);
        this.frameId = window.setTimeout(cb, 80);
      }
    };
    this.frameId = window.setTimeout(poll, 5);
  }

  private tick = (): void => {
    if (this.isDisposed) return;
    const now = performance.now();
    const rawDt = (now - this.lastTime) / 1000;
    this.lastTime = now;
    const dt = Math.min(Math.max(rawDt, 0.001), 0.05);

    this.fpsAccum += rawDt;
    this.fpsFrames += 1;
    if (this.fpsAccum >= 0.5) {
      this.currentFps = Math.round(this.fpsFrames / this.fpsAccum);
      this.fpsAccum = 0;
      this.fpsFrames = 0;
    }

    this.elapsed += dt;
    for (const u of this.windUniforms) {
      u.value = this.elapsed;
    }

    if (this.toastTimer > 0) {
      this.toastTimer -= dt;
      if (this.toastTimer <= 0) {
        this.statusToast = null;
      }
    }

    if (this.phase === 'title') {
      this.updateAtmosphere(dt * 0.4);
      this.updateCloudsAndWater(dt);
      this.updateTitleCamera(dt);
      this.updateParticles(dt);
    } else if (this.phase === 'playing') {
      this.updateAtmosphere(dt);
      this.updateCloudsAndWater(dt);

      if (this.hitstopTimer > 0) {
        this.hitstopTimer -= dt;
      } else {
        this.updatePlayer(dt);
        this.updateEnemies(dt);
        this.updateProjectiles(dt);
        this.updateGatherableRespawns(dt);
      }

      this.updatePlayCamera(dt);
      this.updateParticles(dt);
      this.updateRain(dt);
    }

    // Render frame (skip EffectComposer on software GL or low/medium quality)
    if (
      this.composer &&
      !this.isSoftwareGl &&
      this.settings.quality === 'high'
    ) {
      this.composer.render();
    } else {
      this.renderer.render(this.scene, this.camera);
    }

    this.hudSyncTimer += dt;
    if (this.hudSyncTimer >= 0.1) {
      this.hudSyncTimer = 0;
      this.pushHudSnapshot();
    }

    this.scheduleNextTick();
  };

  private updateAtmosphere(dt: number): void {
    // 1 game day = 140 real seconds
    this.timeOfDay += dt / 140;
    if (this.timeOfDay >= 1) {
      this.timeOfDay -= 1;
      this.dayCount += 1;
    }

    // Auto weather cycle
    this.weatherTimer -= dt;
    if (this.weatherTimer <= 0 && this.phase === 'playing') {
      this.weatherTimer = 45 + Math.random() * 35;
      const roll = Math.random();
      this.weather = roll < 0.6 ? 'clear' : roll < 0.84 ? 'rain' : 'fog';
      this.rainPoints.visible = this.weather === 'rain' && this.settings.particles;
    }

    const sunAngle = (this.timeOfDay - 0.25) * Math.PI * 2;
    const sunHeight = Math.sin(sunAngle);
    const sunX = Math.cos(sunAngle) * 145;
    const sunY = sunHeight * 135;
    const sunZ = -40;

    this.sunMesh.position.set(sunX, sunY, sunZ);
    this.moonMesh.position.set(-sunX, -sunY, -sunZ);
    this.sunMesh.visible = sunY > -15;
    this.moonMesh.visible = -sunY > -15;

    // Follow player for sharp shadows
    this.sunLight.target.position.set(this.playerX, 0, this.playerZ);
    if (sunHeight > 0.05) {
      this.sunLight.position.set(
        this.playerX + Math.cos(sunAngle) * 75,
        Math.max(15, sunHeight * 85),
        this.playerZ - 25
      );
    } else {
      // Moonlight from above
      this.sunLight.position.set(
        this.playerX - Math.cos(sunAngle) * 65,
        45,
        this.playerZ + 20
      );
    }

    const daylight = THREE.MathUtils.clamp((sunHeight + 0.15) / 0.65, 0, 1);
    const sunsetFactor = Math.exp(-Math.pow((sunHeight - 0.08) * 4.5, 2));

    // Sky & Fog colors
    const skyMat = this.skyDome.material as THREE.ShaderMaterial;
    _colorA.setHex(0x0b132b).lerp(_colorB.setHex(0x3a7bd5), daylight);
    if (this.weather === 'rain') _colorA.lerp(_colorB.setHex(0x475569), 0.55);
    skyMat.uniforms.topColor.value.copy(_colorA);

    _colorA.setHex(0x16213e).lerp(_colorB.setHex(0xb8d8eb), daylight);
    if (sunsetFactor > 0.25) {
      _colorA.lerp(_colorB.setHex(0xf97316), sunsetFactor * 0.45);
    }
    if (this.weather === 'fog') _colorA.lerp(_colorB.setHex(0xcbd5e1), 0.55);
    if (this.weather === 'rain') _colorA.lerp(_colorB.setHex(0x64748b), 0.5);

    skyMat.uniforms.horizonColor.value.copy(_colorA);
    (this.scene.background as THREE.Color).copy(_colorA);
    const fog = this.scene.fog as THREE.FogExp2;
    fog.color.copy(_colorA);
    const baseFog = this.weather === 'fog' ? 0.022 : this.weather === 'rain' ? 0.013 : 0.0068;
    const distScale = 140 / Math.max(80, this.settings.drawDistance);
    fog.density = baseFog * distScale;

    this.sunLight.intensity = 0.42 + daylight * 1.65 * (this.weather === 'rain' ? 0.55 : 1);
    this.sunLight.color
      .setHex(0x93c5fd)
      .lerp(_colorB.setHex(0xfff1d6), daylight);
    if (sunsetFactor > 0.25) {
      this.sunLight.color.lerp(_colorB.setHex(0xfdba74), sunsetFactor * 0.5);
    }

    this.hemiLight.intensity = 0.32 + daylight * 0.48;
    (this.starPoints.material as THREE.PointsMaterial).opacity = Math.max(
      0,
      1 - daylight * 1.7
    );

    // Village lanterns & shelter campfires glow stronger at dusk/night
    const nightBoost = 1 - daylight * 0.7;
    for (const vl of this.villageLights) {
      vl.intensity = nightBoost * 2.4;
    }
    for (const sh of this.shelters) {
      const flicker = 0.85 + Math.sin(this.elapsed * 11 + sh.record.x) * 0.15;
      sh.fireLight.intensity = (1.8 + nightBoost * 2.5) * flicker;
      sh.fireMesh.scale.set(1, flicker * 1.15, 1);
    }
  }

  private updateCloudsAndWater(dt: number): void {
    // Animate water normal scroll
    this.textures.waterNormal.offset.x += dt * 0.04;
    this.textures.waterNormal.offset.y += dt * 0.07;
    this.waterfallMat.emissiveIntensity = 0.24 + Math.sin(this.elapsed * 4) * 0.06;

    // Waterfall splash mist & campfire/chimney smoke
    if (Math.random() < 0.55) {
      this.spawnParticle(
        -22 + (Math.random() - 0.5) * 6,
        WATER_LEVEL + 0.3,
        -29.5 + (Math.random() - 0.5) * 2.5,
        (Math.random() - 0.5) * 1.8,
        1.2 + Math.random() * 1.5,
        1.2 + Math.random() * 1.5,
        0.9,
        1.2,
        -1.5,
        0xe0f2fe
      );
    }

    for (const c of this.chimneyAnchors) {
      if (Math.random() < 0.18) {
        this.spawnParticle(
          c.x + (Math.random() - 0.5) * 0.2,
          c.y,
          c.z + (Math.random() - 0.5) * 0.2,
          0.35,
          1.4 + Math.random() * 0.6,
          0.1,
          1.8,
          1.1,
          0.2,
          0xcbd5e1
        );
      }
    }

    for (const sh of this.shelters) {
      if (Math.random() < 0.22) {
        this.spawnParticle(
          sh.record.x,
          sh.record.y + 0.8,
          sh.record.z + 2.4,
          (Math.random() - 0.5) * 0.4,
          1.6 + Math.random() * 0.8,
          (Math.random() - 0.5) * 0.4,
          1.3,
          0.75,
          0.3,
          0xfdba74
        );
      }
    }

    // Drift 3D clouds
    for (let i = 0; i < this.cloudData.length; i++) {
      const cd = this.cloudData[i];
      cd.x += cd.speed * dt;
      if (cd.x > 130) cd.x = -130;
      _dummy.position.set(cd.x, cd.y, cd.z);
      _dummy.rotation.set(0, (i * 0.3) % Math.PI, 0);
      _dummy.scale.set(cd.sx, cd.sy, cd.sz);
      _dummy.updateMatrix();
      this.cloudMesh.setMatrixAt(i, _dummy.matrix);
    }
    this.cloudMesh.instanceMatrix.needsUpdate = true;

    // Spin ancient shrine orb
    if (this.shrineObj) {
      this.shrineObj.orb.rotation.y += dt * 1.4;
      this.shrineObj.orb.position.y = 2.65 + Math.sin(this.elapsed * 2.4) * 0.18;
    }
  }

  private updateTitleCamera(dt: number): void {
    this.titleOrbitAngle += dt * 0.1;
    const baseAngle = 0.45 + this.titleOrbitAngle;
    const r = 42;
    const cx = Math.sin(baseAngle) * r;
    const cz = Math.cos(baseAngle) * r + 4;
    this.camera.position.set(cx, 18 + Math.sin(this.titleOrbitAngle * 2) * 2.2, cz);
    this.camera.lookAt(-10, 3.5, -10);
  }

  private updatePlayer(dt: number): void {
    if (this.attackCooldown > 0) this.attackCooldown -= dt;
    if (this.playerHurtCooldown > 0) this.playerHurtCooldown -= dt;
    if (this.jumpBufferTimer > 0) this.jumpBufferTimer -= dt;

    // Input direction relative to camera yaw
    let inForward = 0;
    let inRight = 0;
    if (this.keys.has('KeyW') || this.keys.has('ArrowUp')) inForward += 1;
    if (this.keys.has('KeyS') || this.keys.has('ArrowDown')) inForward -= 1;
    if (this.keys.has('KeyD') || this.keys.has('ArrowRight')) inRight += 1;
    if (this.keys.has('KeyA') || this.keys.has('ArrowLeft')) inRight -= 1;

    inRight += this.joyX;
    inForward -= this.joyY; // joystick up is negative Y

    const inputMag = Math.hypot(inForward, inRight);
    const wantsMove = inputMag > 0.08;
    const wantsSprint =
      (this.keys.has('ShiftLeft') ||
        this.keys.has('ShiftRight') ||
        this.touchSprint) &&
      wantsMove &&
      !this.isCrouching &&
      this.stamina > 2;

    if (wantsSprint) {
      this.stamina = Math.max(0, this.stamina - 18 * dt);
    } else {
      const regen = this.isCrouching ? 22 : 15;
      this.stamina = Math.min(this.maxStamina, this.stamina + regen * dt);
    }

    const baseSpeed = this.isCrouching ? 3.4 : wantsSprint ? 9.6 : 5.9;
    let moveX = 0;
    let moveZ = 0;

    if (wantsMove) {
      const normF = inForward / Math.max(1, inputMag);
      const normR = inRight / Math.max(1, inputMag);
      // Camera forward vector in XZ plane: (-sin(camYaw), -cos(camYaw))
      const fwdX = -Math.sin(this.camYaw);
      const fwdZ = -Math.cos(this.camYaw);
      const rightX = Math.cos(this.camYaw);
      const rightZ = -Math.sin(this.camYaw);

      moveX = (fwdX * normF + rightX * normR) * baseSpeed;
      moveZ = (fwdZ * normF + rightZ * normR) * baseSpeed;

      const targetYaw = Math.atan2(moveX, moveZ);
      let diff = targetYaw - this.playerYaw;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      this.playerYaw += diff * (1 - Math.exp(-14 * dt));
    }

    // Apply horizontal motion & resolve terrain/structure collisions
    const nextX = this.playerX + moveX * dt;
    const nextZ = this.playerZ + moveZ * dt;
    const resolved = resolveCircleCollisions(
      nextX,
      nextZ,
      0.55,
      this.staticColliders,
      WORLD_PLAYABLE_RADIUS
    );

    // Prevent walking up sheer vertical cliffs (> 2.3m step in 0.8m)
    const currGround = walkableHeightAt(this.playerX, this.playerZ);
    const nextGround = walkableHeightAt(resolved.x, resolved.z);
    if (nextGround - currGround < 1.35 || !this.isGrounded) {
      this.playerX = resolved.x;
      this.playerZ = resolved.z;
    }

    // Vertical gravity, coyote time & jump buffer
    if (this.isGrounded) {
      this.coyoteTimer = 0.11;
    } else {
      this.coyoteTimer = Math.max(0, this.coyoteTimer - dt);
    }

    if (this.jumpBufferTimer > 0 && this.coyoteTimer > 0 && this.stamina >= 10) {
      this.playerVy = 8.4;
      this.isGrounded = false;
      this.coyoteTimer = 0;
      this.jumpBufferTimer = 0;
      this.stamina = Math.max(0, this.stamina - 10);
      this.squashY = 1.22;
      this.squashXZ = 0.84;
      gameAudio.playJump();
    }

    this.playerVy -= 22.0 * dt;
    this.playerY += this.playerVy * dt;

    const floorY = walkableHeightAt(this.playerX, this.playerZ);
    if (this.playerY <= floorY) {
      if (!this.isGrounded && this.playerVy < -4) {
        this.squashY = 0.78;
        this.squashXZ = 1.2;
        gameAudio.playFootstep(false);
      }
      this.playerY = floorY;
      this.playerVy = 0;
      this.isGrounded = true;
    } else if (this.playerY > floorY + 0.08) {
      this.isGrounded = false;
    }

    // Attack swing curve (windup -> active hit check -> recovery)
    if (this.attackTimer > 0) {
      this.attackTimer -= dt;
      const progress = 1 - Math.max(0, this.attackTimer) / this.attackDuration;
      if (progress >= 0.35 && !this.attackHitApplied) {
        this.attackHitApplied = true;
        this.resolvePlayerMeleeHit();
      }
    }

    // Squash & stretch damping + limb animations
    this.squashY = THREE.MathUtils.damp(this.squashY, 1, 14, dt);
    this.squashXZ = THREE.MathUtils.damp(this.squashXZ, 1, 14, dt);

    const horizSpeed = Math.hypot(moveX, moveZ);
    if (wantsMove && this.isGrounded) {
      this.walkDistance += horizSpeed * dt;
      gameAudio.playFootstep(wantsSprint);
    }

    const crouchHeightScale = this.isCrouching ? 0.74 : 1.0;
    this.playerRig.bodyPivot.scale.set(
      this.squashXZ,
      this.squashY * crouchHeightScale,
      this.squashXZ
    );

    const gait = Math.sin(this.walkDistance * 2.1);
    const swingAmp = wantsMove ? (wantsSprint ? 0.85 : 0.55) : 0.04;
    this.playerRig.leftLeg.rotation.x = gait * swingAmp;
    this.playerRig.rightLeg.rotation.x = -gait * swingAmp;
    this.playerRig.leftArm.rotation.x = -gait * swingAmp * 0.85;

    if (this.attackTimer > 0) {
      const p = 1 - this.attackTimer / this.attackDuration;
      if (p < 0.28) {
        // Windup back
        this.playerRig.rightArm.rotation.x = -2.1 * (p / 0.28);
        this.playerRig.rightArm.rotation.y = -0.5;
      } else if (p < 0.65) {
        // Active slash forward
        const sp = (p - 0.28) / 0.37;
        this.playerRig.rightArm.rotation.x = THREE.MathUtils.lerp(-2.1, 0.9, sp);
        this.playerRig.rightArm.rotation.y = THREE.MathUtils.lerp(-0.5, 0.7, sp);
      } else {
        // Recovery
        const rp = (p - 0.65) / 0.35;
        this.playerRig.rightArm.rotation.x = THREE.MathUtils.lerp(0.9, 0, rp);
        this.playerRig.rightArm.rotation.y = THREE.MathUtils.lerp(0.7, 0, rp);
      }
    } else {
      this.playerRig.rightArm.rotation.x = gait * swingAmp * 0.85;
      this.playerRig.rightArm.rotation.y = 0;
    }

    this.playerRig.torso.rotation.x = wantsSprint ? 0.16 : this.isCrouching ? 0.25 : 0.03;
    this.playerRig.cloak.rotation.x = 0.14 + (wantsSprint ? 0.45 : 0.08) + Math.sin(this.elapsed * 4) * 0.04;

    this.playerRig.group.position.set(this.playerX, this.playerY, this.playerZ);
    this.playerRig.group.rotation.y = this.playerYaw;

    // Region discovery & Side Quest progress
    const reg = getRegionNameAt(this.playerX, this.playerZ);
    if (!this.discoveredRegions.has(reg)) {
      this.discoveredRegions.add(reg);
      this.gainXp(30);
      this.showToast(`Khám phá khu vực mới: ${reg} (+30 XP)`);
      if (reg === 'Làng Gỗ Cổ' || reg === 'Hồ Thác Bạc') {
        this.advanceQuest('side_village', 1);
      }
    }

    // Campfire warmth healing when standing close at night or injured
    for (const sh of this.shelters) {
      if (Math.hypot(this.playerX - sh.record.x, this.playerZ - (sh.record.z + 2.4)) < 3.4) {
        if (this.hp < this.maxHp) {
          this.hp = Math.min(this.maxHp, this.hp + 2.5 * dt);
        }
      }
    }
  }

  private resolvePlayerMeleeHit(): void {
    const weapon = WEAPON_CATALOG[this.equippedWeapon];
    const dmg = weapon.damage + (this.level - 1) * 4;
    const forwardX = Math.sin(this.playerYaw);
    const forwardZ = Math.cos(this.playerYaw);

    let hitSomething = false;
    for (const en of this.enemies) {
      if (!en.alive) continue;
      const dx = en.x - this.playerX;
      const dz = en.z - this.playerZ;
      const dist = Math.hypot(dx, dz);
      if (dist <= weapon.range + en.radius) {
        const dot = (dx * forwardX + dz * forwardZ) / Math.max(0.01, dist);
        if (dot > -0.1 || dist < 1.7) {
          hitSomething = true;
          en.hp -= dmg;
          en.flashTimer = 0.09;
          // Knockback impulse
          const nx = dx / Math.max(0.1, dist);
          const nz = dz / Math.max(0.1, dist);
          en.vx = nx * 7.5;
          en.vz = nz * 7.5;

          for (let p = 0; p < 12; p++) {
            this.spawnParticle(
              en.x,
              en.y + 1.0,
              en.z,
              (Math.random() - 0.5) * 5,
              1.5 + Math.random() * 4,
              (Math.random() - 0.5) * 5,
              0.45,
              0.8,
              -9.8,
              0xfbbf24
            );
          }

          if (en.hp <= 0) {
            en.alive = false;
            en.state = 'ko';
            en.koTimer = 0.45;
            en.respawnTimer = 30;
            this.kills += 1;
            this.advanceQuest('side_wolves', 1);
            this.gainXp(en.archetype === 'golem' ? 75 : en.archetype === 'shaman' ? 95 : 40);

            if (en.archetype === 'wolf') {
              this.inventory.pelt += 1;
              this.showToast(`Hạ ${en.name}! (+1 Da sói)`);
            } else if (en.archetype === 'golem') {
              this.inventory.iron += 2;
              this.showToast(`Hạ ${en.name}! (+2 Quặng sắt)`);
            } else {
              this.inventory.crystal += 1;
              this.inventory.potion += 1;
              this.showToast(`Hạ ${en.name}! (+1 Pha lê tím, +1 Bình máu)`);
            }
          }
        }
      }
    }

    if (hitSomething) {
      this.hitstopTimer = 0.045;
      this.cameraTrauma = Math.min(1, this.cameraTrauma + 0.35);
      gameAudio.playHit(true);
    }
  }

  private updateEnemies(dt: number): void {
    // Crowd attack token pool (max 3 simultaneous attackers)
    let activeAttackers = 0;
    for (const e of this.enemies) {
      if (e.alive && (e.state === 'windup' || e.state === 'attack')) {
        activeAttackers++;
      }
    }

    for (const en of this.enemies) {
      // Flash decay
      if (en.flashTimer > 0) {
        en.flashTimer -= dt;
        const flashOn = en.flashTimer > 0;
        for (let m = 0; m < en.rig.flashMaterials.length; m++) {
          const mat = en.rig.flashMaterials[m];
          if (flashOn) {
            mat.emissive.setHex(0xffffff);
            mat.emissiveIntensity = 1.4;
          } else {
            mat.emissive.copy(en.rig.baseEmissives[m]);
            mat.emissiveIntensity = 1.0;
          }
        }
      }

      if (!en.alive) {
        if (en.koTimer > 0) {
          en.koTimer -= dt;
          en.rig.bodyPivot.rotation.z = THREE.MathUtils.lerp(
            en.rig.bodyPivot.rotation.z,
            Math.PI / 2,
            10 * dt
          );
          if (en.koTimer <= 0) {
            en.rig.group.visible = false;
          }
        } else {
          en.respawnTimer -= dt;
          if (en.respawnTimer <= 0) {
            en.x = en.homeX;
            en.z = en.homeZ;
            en.y = groundHeightAt(en.x, en.z);
            en.hp = en.maxHp;
            en.alive = true;
            en.state = 'patrol';
            en.rig.bodyPivot.rotation.set(0, 0, 0);
            en.rig.group.visible = true;
          }
        }
        continue;
      }

      // Apply knockback decay
      en.x += en.vx * dt;
      en.z += en.vz * dt;
      en.vx *= Math.exp(-9 * dt);
      en.vz *= Math.exp(-9 * dt);

      const dx = this.playerX - en.x;
      const dz = this.playerZ - en.z;
      const dist = Math.hypot(dx, dz);
      const detectRange = this.isCrouching ? 11.5 : 17.5;

      const ringMat = en.rig.telegraphRing.material as THREE.MeshBasicMaterial;
      ringMat.opacity = 0;

      if (en.state === 'patrol') {
        en.stateTimer -= dt;
        const patrolX = en.homeX + Math.cos(this.elapsed * 0.5 + en.homeZ) * 4.5;
        const patrolZ = en.homeZ + Math.sin(this.elapsed * 0.5 + en.homeX) * 4.5;
        const pdx = patrolX - en.x;
        const pdz = patrolZ - en.z;
        const pDist = Math.hypot(pdx, pdz);
        if (pDist > 0.4) {
          en.x += (pdx / pDist) * en.speed * 0.42 * dt;
          en.z += (pdz / pDist) * en.speed * 0.42 * dt;
          en.yaw = Math.atan2(pdx, pdz);
        }
        if (dist < detectRange) {
          en.state = 'chase';
        }
      } else if (en.state === 'chase') {
        if (dist > 28) {
          en.state = 'patrol';
        } else {
          en.yaw = Math.atan2(dx, dz);
          if (en.archetype === 'wolf') {
            // Chaser / Flanker
            const flankAngle = Math.sin(this.elapsed * 2 + en.homeX) * 0.45;
            const dirX = Math.sin(en.yaw + flankAngle);
            const dirZ = Math.cos(en.yaw + flankAngle);
            if (dist > 2.0) {
              en.x += dirX * en.speed * dt;
              en.z += dirZ * en.speed * dt;
            }
            if (dist < 2.4 && activeAttackers < 3) {
              en.state = 'windup';
              en.stateTimer = 0.38;
              activeAttackers++;
            }
          } else if (en.archetype === 'golem') {
            // Telegraph Charger
            if (dist > 6.5) {
              en.x += (dx / dist) * en.speed * dt;
              en.z += (dz / dist) * en.speed * dt;
            } else if (activeAttackers < 3) {
              en.state = 'windup';
              en.stateTimer = 0.65;
              en.chargeDirX = dx / Math.max(0.1, dist);
              en.chargeDirZ = dz / Math.max(0.1, dist);
              activeAttackers++;
            }
          } else {
            // Shaman Ranged Kiter: keeps 9-13m range
            if (dist < 7.5) {
              en.x -= (dx / Math.max(0.1, dist)) * en.speed * 0.85 * dt;
              en.z -= (dz / Math.max(0.1, dist)) * en.speed * 0.85 * dt;
            } else if (dist > 13.5) {
              en.x += (dx / dist) * en.speed * dt;
              en.z += (dz / dist) * en.speed * dt;
            }
            if (dist <= 15 && activeAttackers < 3) {
              en.state = 'windup';
              en.stateTimer = 0.6;
              activeAttackers++;
            }
          }
        }
      } else if (en.state === 'windup') {
        en.stateTimer -= dt;
        en.yaw = Math.atan2(dx, dz);
        ringMat.opacity = 0.78;
        const pulse = 1 + (1 - Math.max(0, en.stateTimer) / 0.65) * 0.5;
        en.rig.telegraphRing.scale.setScalar(pulse);
        if (en.stateTimer <= 0) {
          en.state = 'attack';
          en.stateTimer = en.archetype === 'golem' ? 0.35 : 0.18;
          if (en.archetype === 'shaman') {
            this.fireEnemyProjectile(en);
          }
        }
      } else if (en.state === 'attack') {
        en.stateTimer -= dt;
        if (en.archetype === 'golem') {
          en.x += en.chargeDirX * 11.5 * dt;
          en.z += en.chargeDirZ * 11.5 * dt;
        }
        if (en.archetype !== 'shaman' && dist < en.radius + 1.45) {
          this.damagePlayer(en.damage, en.x, en.z);
        }
        if (en.stateTimer <= 0) {
          en.state = 'recover';
          en.stateTimer = en.archetype === 'shaman' ? 1.5 : 0.9;
        }
      } else if (en.state === 'recover') {
        en.stateTimer -= dt;
        if (en.stateTimer <= 0) {
          en.state = 'chase';
        }
      }

      // Ground enemy on terrain
      const res = resolveCircleCollisions(
        en.x,
        en.z,
        en.radius,
        this.staticColliders,
        WORLD_PLAYABLE_RADIUS
      );
      en.x = res.x;
      en.z = res.z;
      en.y = groundHeightAt(en.x, en.z);
      en.rig.group.position.set(en.x, en.y, en.z);
      en.rig.group.rotation.y = en.yaw;

      // Subtle limb animation
      const bob = Math.sin(this.elapsed * (en.state === 'chase' ? 9 : 3) + en.homeX);
      if (en.archetype === 'shaman' && en.rig.limbs[1]) {
        en.rig.limbs[1].rotation.y += dt * 3.5;
      } else if (en.rig.limbs.length >= 4) {
        en.rig.limbs[1].rotation.x = bob * 0.45;
        en.rig.limbs[2].rotation.x = -bob * 0.45;
      }
    }
  }

  private fireEnemyProjectile(en: EnemyActor): void {
    const slot = this.projectiles.find((p) => !p.active);
    if (!slot) return;
    const dx = this.playerX - en.x;
    const dy = this.playerY + 1.0 - (en.y + 1.5);
    const dz = this.playerZ - en.z;
    const len = Math.max(0.1, Math.hypot(dx, dy, dz));
    slot.active = true;
    slot.x = en.x;
    slot.y = en.y + 1.5;
    slot.z = en.z;
    slot.vx = (dx / len) * 14;
    slot.vy = (dy / len) * 14;
    slot.vz = (dz / len) * 14;
    slot.life = 2.6;
    slot.damage = en.damage;
    slot.mesh.position.set(slot.x, slot.y, slot.z);
    slot.mesh.visible = true;
  }

  private updateProjectiles(dt: number): void {
    for (const p of this.projectiles) {
      if (!p.active) continue;
      p.life -= dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.z += p.vz * dt;
      p.mesh.position.set(p.x, p.y, p.z);

      const dPlayer = Math.hypot(p.x - this.playerX, p.z - this.playerZ);
      if (dPlayer < 0.9 && Math.abs(p.y - (this.playerY + 1.0)) < 1.2) {
        this.damagePlayer(p.damage, p.x, p.z);
        p.active = false;
        p.mesh.visible = false;
        continue;
      }

      if (p.life <= 0 || p.y < groundHeightAt(p.x, p.z)) {
        p.active = false;
        p.mesh.visible = false;
      }
    }
  }

  private damagePlayer(rawDmg: number, srcX: number, srcZ: number): void {
    if (this.playerHurtCooldown > 0 || this.phase !== 'playing') return;
    const finalDmg = computeDamageAfterArmor(rawDmg, this.armor);
    this.hp = Math.max(0, this.hp - finalDmg);
    this.playerHurtCooldown = 0.75;
    this.cameraTrauma = Math.min(1, this.cameraTrauma + 0.5);
    gameAudio.playHurt();

    // Knockback away from attacker
    const dx = this.playerX - srcX;
    const dz = this.playerZ - srcZ;
    const d = Math.max(0.1, Math.hypot(dx, dz));
    this.playerX += (dx / d) * 0.7;
    this.playerZ += (dz / d) * 0.7;

    for (let i = 0; i < 10; i++) {
      this.spawnParticle(
        this.playerX,
        this.playerY + 1.0,
        this.playerZ,
        (Math.random() - 0.5) * 4,
        1.5 + Math.random() * 3,
        (Math.random() - 0.5) * 4,
        0.4,
        0.75,
        -9.8,
        0xef4444
      );
    }

    if (this.hp <= 0) {
      this.outcome = 'defeat';
      this.setPhase('gameover');
    } else {
      this.showToast(`Bị tấn công! -${finalDmg} Máu`);
    }
    this.pushHudSnapshot();
  }

  private updateGatherableRespawns(dt: number): void {
    for (const node of this.gatherNodes) {
      if (!node.active && node.kind !== 'chest' && node.kind !== 'shrine') {
        node.respawnTimer -= dt;
        if (node.respawnTimer <= 0) {
          node.active = true;
          node.hp = node.maxHp;
          node.mesh.visible = true;
        }
      }
    }
  }

  private updatePlayCamera(dt: number): void {
    const targetPos = _v1.set(
      this.playerX,
      this.playerY + (this.isCrouching ? 1.15 : 1.55),
      this.playerZ
    );

    const horizDist = Math.cos(this.camPitch) * this.camDistance;
    const vertDist = Math.sin(this.camPitch) * this.camDistance;
    const desiredCam = _v2.set(
      targetPos.x + Math.sin(this.camYaw) * horizDist,
      targetPos.y + vertDist,
      targetPos.z + Math.cos(this.camYaw) * horizDist
    );

    // Raycast camera wall pull-in
    _v3.copy(desiredCam).sub(targetPos);
    const maxLen = _v3.length();
    if (maxLen > 0.1) {
      _v3.divideScalar(maxLen);
      _raycaster.set(targetPos, _v3);
      _raycaster.far = maxLen;
      const hits = _raycaster.intersectObjects(this.cameraObstacles, true);
      if (hits.length > 0 && hits[0].distance < maxLen) {
        const pullDist = Math.max(2.1, hits[0].distance - 0.45);
        desiredCam.copy(targetPos).addScaledVector(_v3, pullDist);
      }
    }

    // Clamp above terrain
    const camGround = groundHeightAt(desiredCam.x, desiredCam.z) + 0.65;
    if (desiredCam.y < camGround) desiredCam.y = camGround;

    const k = 1 - Math.exp(-12 * dt);
    this.camCurrentPos.lerp(desiredCam, k);
    this.camCurrentLook.lerp(targetPos, k);

    this.camera.position.copy(this.camCurrentPos);
    this.camera.lookAt(this.camCurrentLook);

    if (this.cameraTrauma > 0) {
      const shake = this.cameraTrauma * this.cameraTrauma * 0.25;
      this.camera.position.x += (Math.random() - 0.5) * shake;
      this.camera.position.y += (Math.random() - 0.5) * shake;
      this.cameraTrauma = Math.max(0, this.cameraTrauma - dt * 2.1);
    }
  }

  private updateParticles(dt: number): void {
    let anyActive = false;
    for (let i = 0; i < this.maxParticles; i++) {
      const p = this.particles[i];
      if (!p.active) continue;
      anyActive = true;
      p.life -= dt;
      if (p.life <= 0) {
        p.active = false;
        _dummy.position.set(0, -100, 0);
        _dummy.scale.setScalar(0.001);
        _dummy.updateMatrix();
        this.particleMesh.setMatrixAt(i, _dummy.matrix);
        continue;
      }
      p.vy += p.gravity * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.z += p.vz * dt;
      const lifeRatio = p.life / p.maxLife;
      _dummy.position.set(p.x, p.y, p.z);
      _dummy.rotation.set(p.life * 3, p.life * 2, 0);
      _dummy.scale.setScalar(p.size * lifeRatio);
      _dummy.updateMatrix();
      this.particleMesh.setMatrixAt(i, _dummy.matrix);
      this.particleMesh.setColorAt(i, p.color);
    }
    if (anyActive) {
      this.particleMesh.instanceMatrix.needsUpdate = true;
      if (this.particleMesh.instanceColor) {
        this.particleMesh.instanceColor.needsUpdate = true;
      }
    }
  }

  private updateRain(dt: number): void {
    if (!this.rainPoints.visible) return;
    const attr = this.rainPoints.geometry.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < this.rainCount; i++) {
      let rx = this.rainPositions[i * 3];
      let ry = this.rainPositions[i * 3 + 1] - 24 * dt;
      let rz = this.rainPositions[i * 3 + 2];
      if (ry < this.playerY - 2) {
        rx = this.playerX + (Math.random() - 0.5) * 44;
        ry = this.playerY + 18 + Math.random() * 8;
        rz = this.playerZ + (Math.random() - 0.5) * 44;
      }
      this.rainPositions[i * 3] = rx;
      this.rainPositions[i * 3 + 1] = ry;
      this.rainPositions[i * 3 + 2] = rz;
    }
    attr.needsUpdate = true;
  }

  private findNearestInteractable(): {
    type: 'gather' | 'chest' | 'shelter' | 'shrine';
    label: string;
    node?: GatherNode;
  } | null {
    let bestDist = 3.7;
    let best: {
      type: 'gather' | 'chest' | 'shelter' | 'shrine';
      label: string;
      node?: GatherNode;
    } | null = null;

    for (const node of this.gatherNodes) {
      if (!node.active) continue;
      const d = Math.hypot(this.playerX - node.x, this.playerZ - node.z);
      if (d < bestDist) {
        bestDist = d;
        best = {
          type:
            node.kind === 'chest'
              ? 'chest'
              : node.kind === 'shrine'
                ? 'shrine'
                : 'gather',
          label: node.label,
          node
        };
      }
    }

    for (const sh of this.shelters) {
      const d = Math.hypot(
        this.playerX - sh.record.x,
        this.playerZ - (sh.record.z + 2.4)
      );
      if (d < 3.0 && d < bestDist) {
        bestDist = d;
        best = { type: 'shelter', label: 'Nghỉ ngơi bên Lửa Trại' };
      }
    }

    return best;
  }

  private gainXp(amount: number): void {
    this.xp += amount;
    let req = xpRequiredForLevel(this.level);
    while (this.xp >= req) {
      this.xp -= req;
      this.level += 1;
      this.maxHp += 15;
      this.maxStamina += 10;
      this.hp = this.maxHp;
      this.stamina = this.maxStamina;
      req = xpRequiredForLevel(this.level);
      gameAudio.playLevelUp();
      this.showToast(`Thăng cấp ${this.level}! Máu & Thể lực tối đa tăng!`);
    }
  }

  private advanceQuest(questId: string, delta: number): void {
    const q = this.quests.find((item) => item.id === questId);
    if (!q || q.completed) return;
    q.currentCount = Math.min(q.targetCount, q.currentCount + delta);
    if (q.currentCount >= q.targetCount) {
      q.completed = true;
      this.gainXp(q.rewardXp);
      this.showToast(`Hoàn thành nhiệm vụ: ${q.title} (${q.rewardText})`);
      if (questId === 'main_shrine') {
        this.outcome = 'victory';
        this.setPhase('gameover');
      }
    }
  }

  private showToast(msg: string): void {
    this.statusToast = msg;
    this.toastTimer = 3.4;
  }

  private pushHudSnapshot(): void {
    const weapon = WEAPON_CATALOG[this.equippedWeapon];
    const interact = this.findNearestInteractable();
    const minimapEntities: HudSnapshot['minimapEntities'] = [
      { x: -24, z: 14, kind: 'village' },
      { x: 36, z: -24, kind: 'cave' },
      { x: 42, z: 26, kind: 'shrine' }
    ];
    for (const en of this.enemies) {
      if (en.alive) {
        minimapEntities.push({ x: en.x, z: en.z, kind: 'enemy' });
      }
    }
    for (const node of this.gatherNodes) {
      if (node.active && node.kind !== 'shrine') {
        minimapEntities.push({ x: node.x, z: node.z, kind: 'resource' });
      }
    }
    for (const sh of this.shelters) {
      minimapEntities.push({ x: sh.record.x, z: sh.record.z, kind: 'shelter' });
    }

    this.onHudUpdate({
      hp: Math.round(this.hp),
      maxHp: this.maxHp,
      stamina: Math.round(this.stamina),
      maxStamina: this.maxStamina,
      xp: Math.round(this.xp),
      xpToNext: xpRequiredForLevel(this.level),
      level: this.level,
      attackDamage: weapon.damage + (this.level - 1) * 4,
      armor: this.armor,
      equippedWeapon: this.equippedWeapon,
      unlockedWeapons: [...this.unlockedWeapons],
      weaponName: weapon.name,
      dayCount: this.dayCount,
      timeOfDay: this.timeOfDay,
      weather: this.weather,
      regionName: getRegionNameAt(this.playerX, this.playerZ),
      isCrouching: this.isCrouching,
      isSprinting:
        (this.keys.has('ShiftLeft') ||
          this.keys.has('ShiftRight') ||
          this.touchSprint) &&
        !this.isCrouching,
      interactPrompt: interact ? `[E] ${interact.label}` : null,
      interactType: interact ? interact.type : null,
      inventory: { ...this.inventory },
      quests: this.quests.map((q) => ({ ...q })),
      kills: this.kills,
      sheltersBuilt: this.shelters.filter((s) => s.record.id !== 'village_camp').length,
      playerX: this.playerX,
      playerZ: this.playerZ,
      playerYaw: this.playerYaw,
      minimapEntities,
      fps: this.currentFps,
      isSoftwareGl: this.isSoftwareGl,
      statusToast: this.statusToast,
      outcome: this.outcome
    });
  }

  public dispose(): void {
    this.isDisposed = true;
    cancelAnimationFrame(this.frameId);
    clearTimeout(this.frameId);

    window.removeEventListener('resize', this.handleResize);
    window.removeEventListener('keydown', this.handleKeyDown);
    window.removeEventListener('keyup', this.handleKeyUp);
    window.removeEventListener('blur', this.handleWindowBlur);
    document.removeEventListener('visibilitychange', this.handleVisibilityChange);

    const dom = this.renderer.domElement;
    dom.removeEventListener('pointerdown', this.handlePointerDown);
    window.removeEventListener('pointermove', this.handlePointerMove);
    window.removeEventListener('pointerup', this.handlePointerUp);
    dom.removeEventListener('wheel', this.handleWheel);
    dom.removeEventListener('contextmenu', this.handleContextMenu);

    this.textures.dispose();
    this.composer?.dispose();
    this.renderer.dispose();
    if (dom.parentElement === this.container) {
      this.container.removeChild(dom);
    }
  }
}
