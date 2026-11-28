import * as THREE from 'three';
import { ProceduralTextureSet } from './textures';
import { EnemyArchetype } from './types';

export interface PlayerRig {
  group: THREE.Group;
  bodyPivot: THREE.Group;
  torso: THREE.Group;
  head: THREE.Group;
  leftArm: THREE.Group;
  rightArm: THREE.Group;
  leftLeg: THREE.Group;
  rightLeg: THREE.Group;
  cloak: THREE.Mesh;
  weaponBlade: THREE.Mesh;
  weaponGuard: THREE.Mesh;
  shadowDisc: THREE.Mesh;
}

export interface EnemyVisualRig {
  group: THREE.Group;
  bodyPivot: THREE.Group;
  limbs: THREE.Object3D[];
  telegraphRing: THREE.Mesh;
  flashMaterials: THREE.MeshStandardMaterial[];
  baseEmissives: THREE.Color[];
  shadowDisc: THREE.Mesh;
}

function makeShadowDisc(
  textures: ProceduralTextureSet,
  radius: number
): THREE.Mesh {
  const geo = new THREE.CircleGeometry(radius, 18);
  geo.rotateX(-Math.PI / 2);
  const mat = new THREE.MeshBasicMaterial({
    map: textures.contactShadow,
    transparent: true,
    opacity: 0.45,
    depthWrite: false
  });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.position.y = 0.03;
  return mesh;
}

export function createPlayerRig(textures: ProceduralTextureSet): PlayerRig {
  const group = new THREE.Group();
  const bodyPivot = new THREE.Group();
  group.add(bodyPivot);

  const shadowDisc = makeShadowDisc(textures, 0.72);
  group.add(shadowDisc);

  const tunicMat = new THREE.MeshStandardMaterial({
    color: 0x2f5d48,
    roughness: 0.82,
    metalness: 0.05
  });
  const leatherMat = new THREE.MeshStandardMaterial({
    color: 0x5c3c24,
    roughness: 0.72,
    metalness: 0.1
  });
  const skinMat = new THREE.MeshStandardMaterial({
    color: 0xe6b896,
    roughness: 0.65,
    metalness: 0.02
  });
  const cloakMat = new THREE.MeshStandardMaterial({
    color: 0x8c3b2b,
    roughness: 0.88,
    metalness: 0.02,
    side: THREE.DoubleSide
  });
  const metalMat = new THREE.MeshStandardMaterial({
    color: 0xcbd5e1,
    roughness: 0.25,
    metalness: 0.85
  });
  const brassMat = new THREE.MeshStandardMaterial({
    color: 0xd4a345,
    roughness: 0.28,
    metalness: 0.82
  });

  // Legs (pivoted at hip y = 0.78)
  const makeLeg = (xOffset: number) => {
    const legPivot = new THREE.Group();
    legPivot.position.set(xOffset, 0.78, 0);
    const thigh = new THREE.Mesh(
      new THREE.CylinderGeometry(0.13, 0.11, 0.44, 10),
      leatherMat
    );
    thigh.position.y = -0.22;
    thigh.castShadow = true;
    legPivot.add(thigh);

    const boot = new THREE.Mesh(
      new THREE.BoxGeometry(0.22, 0.36, 0.28),
      new THREE.MeshStandardMaterial({
        color: 0x3b2618,
        roughness: 0.75,
        metalness: 0.08
      })
    );
    boot.position.set(0, -0.58, 0.04);
    boot.castShadow = true;
    legPivot.add(boot);
    return legPivot;
  };

  const leftLeg = makeLeg(-0.17);
  const rightLeg = makeLeg(0.17);
  bodyPivot.add(leftLeg, rightLeg);

  // Torso group (hips at y = 0.78)
  const torso = new THREE.Group();
  torso.position.set(0, 0.78, 0);
  bodyPivot.add(torso);

  const chest = new THREE.Mesh(
    new THREE.CylinderGeometry(0.31, 0.25, 0.68, 12),
    tunicMat
  );
  chest.position.y = 0.36;
  chest.castShadow = true;
  chest.receiveShadow = true;
  torso.add(chest);

  // Leather belt & brass buckle
  const belt = new THREE.Mesh(
    new THREE.CylinderGeometry(0.27, 0.27, 0.11, 12),
    leatherMat
  );
  belt.position.y = 0.11;
  torso.add(belt);

  const buckle = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.1, 0.06), brassMat);
  buckle.position.set(0, 0.11, 0.26);
  torso.add(buckle);

  // Traveler backpack + bedroll
  const pack = new THREE.Mesh(
    new THREE.BoxGeometry(0.42, 0.46, 0.24),
    leatherMat
  );
  pack.position.set(0, 0.38, -0.27);
  pack.castShadow = true;
  torso.add(pack);

  const bedroll = new THREE.Mesh(
    new THREE.CylinderGeometry(0.09, 0.09, 0.46, 10),
    new THREE.MeshStandardMaterial({ color: 0xb89c6e, roughness: 0.9 })
  );
  bedroll.rotation.z = Math.PI / 2;
  bedroll.position.set(0, 0.63, -0.27);
  torso.add(bedroll);

  // Cloak hanging from shoulders
  const cloakGeo = new THREE.PlaneGeometry(0.62, 0.88, 2, 4);
  cloakGeo.translate(0, -0.44, 0);
  const cloak = new THREE.Mesh(cloakGeo, cloakMat);
  cloak.position.set(0, 0.66, -0.22);
  cloak.rotation.x = 0.16;
  cloak.castShadow = true;
  torso.add(cloak);

  // Head, Scarf & Ranger Hat (no intersecting faces)
  const head = new THREE.Group();
  head.position.set(0, 0.76, 0);
  torso.add(head);

  const scarf = new THREE.Mesh(
    new THREE.CylinderGeometry(0.24, 0.28, 0.14, 12),
    cloakMat
  );
  scarf.position.y = 0.04;
  head.add(scarf);

  const cranium = new THREE.Mesh(
    new THREE.SphereGeometry(0.21, 14, 12),
    skinMat
  );
  cranium.position.y = 0.22;
  cranium.castShadow = true;
  head.add(cranium);

  const hatBrim = new THREE.Mesh(
    new THREE.CylinderGeometry(0.32, 0.34, 0.05, 14),
    cloakMat
  );
  hatBrim.position.set(0, 0.36, 0);
  hatBrim.castShadow = true;
  head.add(hatBrim);

  const hood = new THREE.Mesh(
    new THREE.ConeGeometry(0.24, 0.36, 12),
    cloakMat
  );
  hood.position.set(0, 0.54, -0.02);
  hood.rotation.x = -0.14;
  hood.castShadow = true;
  head.add(hood);

  // Eyes / visor detail facing +Z forward
  const eyeMat = new THREE.MeshStandardMaterial({
    color: 0x1e293b,
    roughness: 0.3
  });
  const leftEye = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.04, 0.04), eyeMat);
  leftEye.position.set(-0.08, 0.23, 0.19);
  const rightEye = leftEye.clone();
  rightEye.position.x = 0.08;
  head.add(leftEye, rightEye);

  // Arms
  const makeArm = (xOffset: number) => {
    const armPivot = new THREE.Group();
    armPivot.position.set(xOffset, 0.62, 0);
    const sleeve = new THREE.Mesh(
      new THREE.CylinderGeometry(0.095, 0.08, 0.48, 8),
      tunicMat
    );
    sleeve.position.y = -0.22;
    sleeve.castShadow = true;
    armPivot.add(sleeve);

    const hand = new THREE.Mesh(
      new THREE.SphereGeometry(0.085, 8, 8),
      skinMat
    );
    hand.position.y = -0.48;
    armPivot.add(hand);
    return armPivot;
  };

  const leftArm = makeArm(-0.37);
  const rightArm = makeArm(0.37);
  torso.add(leftArm, rightArm);

  // Weapon held in right hand
  const weaponGroup = new THREE.Group();
  weaponGroup.position.set(0, -0.48, 0.06);
  weaponGroup.rotation.x = Math.PI / 2.2;
  rightArm.add(weaponGroup);

  const hilt = new THREE.Mesh(
    new THREE.CylinderGeometry(0.032, 0.035, 0.42, 8),
    leatherMat
  );
  hilt.position.y = 0.08;
  weaponGroup.add(hilt);

  const weaponGuard = new THREE.Mesh(
    new THREE.BoxGeometry(0.22, 0.045, 0.07),
    brassMat
  );
  weaponGuard.position.y = 0.28;
  weaponGroup.add(weaponGuard);

  const weaponBlade = new THREE.Mesh(
    new THREE.ConeGeometry(0.065, 0.85, 4),
    metalMat
  );
  weaponBlade.scale.set(0.55, 1, 1.3);
  weaponBlade.position.y = 0.72;
  weaponBlade.castShadow = true;
  weaponGroup.add(weaponBlade);

  return {
    group,
    bodyPivot,
    torso,
    head,
    leftArm,
    rightArm,
    leftLeg,
    rightLeg,
    cloak,
    weaponBlade,
    weaponGuard,
    shadowDisc
  };
}

export function createEnemyVisualRig(
  archetype: EnemyArchetype,
  textures: ProceduralTextureSet
): EnemyVisualRig {
  const group = new THREE.Group();
  const bodyPivot = new THREE.Group();
  group.add(bodyPivot);

  const flashMaterials: THREE.MeshStandardMaterial[] = [];
  const baseEmissives: THREE.Color[] = [];
  const limbs: THREE.Object3D[] = [];

  const registerMat = (mat: THREE.MeshStandardMaterial) => {
    flashMaterials.push(mat);
    baseEmissives.push(mat.emissive.clone());
    return mat;
  };

  // Ground telegraph ring (hidden until attack windup)
  const ringGeo = new THREE.RingGeometry(0.9, 1.28, 28);
  ringGeo.rotateX(-Math.PI / 2);
  const ringMat = new THREE.MeshBasicMaterial({
    color: archetype === 'shaman' ? 0xc084fc : 0xf97316,
    transparent: true,
    opacity: 0,
    side: THREE.DoubleSide,
    depthWrite: false
  });
  const telegraphRing = new THREE.Mesh(ringGeo, ringMat);
  telegraphRing.position.y = 0.06;
  group.add(telegraphRing);

  let shadowRadius = 0.8;

  if (archetype === 'wolf') {
    shadowRadius = 0.85;
    const furMat = registerMat(
      new THREE.MeshStandardMaterial({
        color: 0x4b5563,
        roughness: 0.9,
        metalness: 0.05
      })
    );
    const bellyMat = registerMat(
      new THREE.MeshStandardMaterial({
        color: 0x9ca3af,
        roughness: 0.88
      })
    );
    const eyeMat = new THREE.MeshStandardMaterial({
      color: 0xfbbf24,
      emissive: 0xf59e0b,
      emissiveIntensity: 1.5
    });

    const torso = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.48, 1.15), furMat);
    torso.position.set(0, 0.62, 0);
    torso.castShadow = true;
    bodyPivot.add(torso);

    const chestMane = new THREE.Mesh(
      new THREE.DodecahedronGeometry(0.36, 0),
      bellyMat
    );
    chestMane.position.set(0, 0.68, 0.35);
    chestMane.castShadow = true;
    bodyPivot.add(chestMane);

    const head = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.34, 0.42), furMat);
    head.position.set(0, 0.82, 0.68);
    head.castShadow = true;
    bodyPivot.add(head);

    const snout = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.16, 0.3), bellyMat);
    snout.position.set(0, 0.74, 0.96);
    bodyPivot.add(snout);

    const earL = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.2, 4), furMat);
    earL.position.set(-0.13, 1.06, 0.62);
    const earR = earL.clone();
    earR.position.x = 0.13;
    bodyPivot.add(earL, earR);

    const eyeL = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.05, 0.04), eyeMat);
    eyeL.position.set(-0.1, 0.87, 0.89);
    const eyeR = eyeL.clone();
    eyeR.position.x = 0.1;
    bodyPivot.add(eyeL, eyeR);

    const tail = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.09, 0.55, 6), furMat);
    tail.position.set(0, 0.65, -0.74);
    tail.rotation.x = -0.9;
    bodyPivot.add(tail);
    limbs.push(tail);

    const legCoords = [
      [-0.2, 0.46, 0.38],
      [0.2, 0.46, 0.38],
      [-0.2, 0.46, -0.4],
      [0.2, 0.46, -0.4]
    ];
    for (const [lx, ly, lz] of legCoords) {
      const leg = new THREE.Mesh(
        new THREE.CylinderGeometry(0.075, 0.06, 0.48, 6),
        furMat
      );
      leg.position.set(lx, ly - 0.22, lz);
      leg.castShadow = true;
      bodyPivot.add(leg);
      limbs.push(leg);
    }
  } else if (archetype === 'golem') {
    shadowRadius = 1.25;
    const stoneMat = registerMat(
      new THREE.MeshStandardMaterial({
        map: textures.rockColor,
        bumpMap: textures.rockBump,
        bumpScale: 0.08,
        color: 0xb6bec4,
        roughness: 0.85,
        metalness: 0.12
      })
    );
    const coreMat = registerMat(
      new THREE.MeshStandardMaterial({
        color: 0xff6b2b,
        emissive: 0xea580c,
        emissiveIntensity: 1.6,
        roughness: 0.2
      })
    );

    const torso = new THREE.Mesh(new THREE.DodecahedronGeometry(0.76, 0), stoneMat);
    torso.scale.set(1.2, 1.1, 0.9);
    torso.position.set(0, 1.45, 0);
    torso.castShadow = true;
    bodyPivot.add(torso);

    const core = new THREE.Mesh(new THREE.OctahedronGeometry(0.28, 0), coreMat);
    core.position.set(0, 1.42, 0.56);
    bodyPivot.add(core);

    const head = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.46, 0.48), stoneMat);
    head.position.set(0, 2.25, 0.08);
    head.castShadow = true;
    bodyPivot.add(head);

    const shoulderL = new THREE.Mesh(new THREE.DodecahedronGeometry(0.42, 0), stoneMat);
    shoulderL.position.set(-0.98, 1.82, 0);
    const shoulderR = shoulderL.clone();
    shoulderR.position.x = 0.98;
    bodyPivot.add(shoulderL, shoulderR);

    const armL = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.95, 0.36), stoneMat);
    armL.position.set(-1.02, 1.15, 0.12);
    armL.castShadow = true;
    const armR = armL.clone();
    armR.position.x = 1.02;
    bodyPivot.add(armL, armR);
    limbs.push(armL, armR);

    const legL = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.72, 0.42), stoneMat);
    legL.position.set(-0.4, 0.36, 0);
    legL.castShadow = true;
    const legR = legL.clone();
    legR.position.x = 0.4;
    bodyPivot.add(legL, legR);
    limbs.push(legL, legR);
  } else {
    // 'shaman' - Ranged Kiter
    shadowRadius = 0.78;
    const robeMat = registerMat(
      new THREE.MeshStandardMaterial({
        color: 0x31234a,
        roughness: 0.85,
        metalness: 0.08
      })
    );
    const runeMat = registerMat(
      new THREE.MeshStandardMaterial({
        color: 0xc084fc,
        emissive: 0x9333ea,
        emissiveIntensity: 1.5,
        roughness: 0.25
      })
    );
    const boneMat = registerMat(
      new THREE.MeshStandardMaterial({
        color: 0xe7dfd1,
        roughness: 0.65
      })
    );

    const robe = new THREE.Mesh(new THREE.ConeGeometry(0.55, 1.45, 10), robeMat);
    robe.position.y = 0.72;
    robe.castShadow = true;
    bodyPivot.add(robe);

    const shoulders = new THREE.Mesh(
      new THREE.CylinderGeometry(0.36, 0.42, 0.35, 8),
      robeMat
    );
    shoulders.position.y = 1.38;
    bodyPivot.add(shoulders);

    const hood = new THREE.Mesh(new THREE.ConeGeometry(0.28, 0.48, 8), robeMat);
    hood.position.set(0, 1.75, -0.02);
    bodyPivot.add(hood);

    const mask = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.26, 0.16), boneMat);
    mask.position.set(0, 1.62, 0.14);
    bodyPivot.add(mask);

    // Floating staff
    const staffGroup = new THREE.Group();
    staffGroup.position.set(0.58, 1.15, 0.24);
    const shaft = new THREE.Mesh(
      new THREE.CylinderGeometry(0.035, 0.045, 1.85, 6),
      new THREE.MeshStandardMaterial({ color: 0x452b19, roughness: 0.8 })
    );
    staffGroup.add(shaft);

    const orb = new THREE.Mesh(new THREE.OctahedronGeometry(0.18, 0), runeMat);
    orb.position.y = 1.02;
    staffGroup.add(orb);
    bodyPivot.add(staffGroup);
    limbs.push(staffGroup, orb);
  }

  const shadowDisc = makeShadowDisc(textures, shadowRadius);
  group.add(shadowDisc);

  return {
    group,
    bodyPivot,
    limbs,
    telegraphRing,
    flashMaterials,
    baseEmissives,
    shadowDisc
  };
}

export function createVillageHouse(
  textures: ProceduralTextureSet,
  variant = 0
): { group: THREE.Group; chimneyTopLocal: THREE.Vector3; lanternLight: THREE.PointLight } {
  const group = new THREE.Group();

  const stoneMat = new THREE.MeshStandardMaterial({
    map: textures.rockColor,
    bumpMap: textures.rockBump,
    bumpScale: 0.05,
    color: 0xffffff,
    roughness: 0.9
  });
  const wallMat = new THREE.MeshStandardMaterial({
    map: textures.woodColor,
    bumpMap: textures.woodBump,
    bumpScale: 0.04,
    color: variant % 2 === 0 ? 0xf5ece0 : 0xe4d5c1,
    roughness: 0.82
  });
  const beamMat = new THREE.MeshStandardMaterial({
    color: 0x462e1c,
    roughness: 0.85
  });
  const roofMat = new THREE.MeshStandardMaterial({
    map: textures.thatchColor,
    color: variant % 2 === 0 ? 0xffffff : 0xd4b68c,
    roughness: 0.92
  });
  const windowGlowMat = new THREE.MeshStandardMaterial({
    color: 0xfde68a,
    emissive: 0xf59e0b,
    emissiveIntensity: 0.85,
    roughness: 0.3
  });

  // 1. Stone foundation plinth
  const foundation = new THREE.Mesh(
    new THREE.BoxGeometry(5.6, 0.6, 4.8),
    stoneMat
  );
  foundation.position.y = 0.3;
  foundation.castShadow = true;
  foundation.receiveShadow = true;
  group.add(foundation);

  // 2. Main cabin walls
  const walls = new THREE.Mesh(
    new THREE.BoxGeometry(5.1, 2.7, 4.3),
    wallMat
  );
  walls.position.y = 1.95;
  walls.castShadow = true;
  walls.receiveShadow = true;
  group.add(walls);

  // 3. Corner timber posts
  for (const px of [-2.56, 2.56]) {
    for (const pz of [-2.16, 2.16]) {
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.24, 2.8, 0.24), beamMat);
      post.position.set(px, 1.95, pz);
      post.castShadow = true;
      group.add(post);
    }
  }

  // 4. Doorway with solid jambs & door panel
  const doorFrameL = new THREE.Mesh(new THREE.BoxGeometry(0.18, 2.0, 0.22), beamMat);
  doorFrameL.position.set(-0.58, 1.6, 2.18);
  const doorFrameR = doorFrameL.clone();
  doorFrameR.position.x = 0.58;
  const doorLintel = new THREE.Mesh(new THREE.BoxGeometry(1.36, 0.2, 0.24), beamMat);
  doorLintel.position.set(0, 2.6, 2.18);
  const doorPanel = new THREE.Mesh(
    new THREE.BoxGeometry(1.0, 1.88, 0.12),
    new THREE.MeshStandardMaterial({ color: 0x5d3921, roughness: 0.78 })
  );
  doorPanel.position.set(0, 1.54, 2.14);
  group.add(doorFrameL, doorFrameR, doorLintel, doorPanel);

  // 5. Glowing windows
  const win1 = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.75, 0.14), windowGlowMat);
  win1.position.set(-1.55, 2.05, 2.15);
  const win2 = win1.clone();
  win2.position.set(1.55, 2.05, 2.15);
  const winSide = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.75, 0.9), windowGlowMat);
  winSide.position.set(2.55, 2.05, 0);
  group.add(win1, win2, winSide);

  // 6. Pitched Gable Roof using ExtrudeGeometry
  const roofShape = new THREE.Shape();
  roofShape.moveTo(-3.2, 0);
  roofShape.lineTo(0, 2.25);
  roofShape.lineTo(3.2, 0);
  roofShape.lineTo(2.9, -0.18);
  roofShape.lineTo(0, 1.86);
  roofShape.lineTo(-2.9, -0.18);
  roofShape.closePath();

  const roofGeo = new THREE.ExtrudeGeometry(roofShape, {
    depth: 5.2,
    bevelEnabled: true,
    bevelThickness: 0.08,
    bevelSize: 0.06,
    bevelSegments: 2
  });
  roofGeo.translate(0, 0, -2.6);
  const roof = new THREE.Mesh(roofGeo, roofMat);
  roof.position.y = 3.25;
  roof.castShadow = true;
  roof.receiveShadow = true;
  group.add(roof);

  // 7. Stone chimney
  const chimney = new THREE.Mesh(new THREE.BoxGeometry(0.82, 2.4, 0.82), stoneMat);
  chimney.position.set(-1.55, 4.4, -0.9);
  chimney.castShadow = true;
  group.add(chimney);

  // 8. Porch lantern
  const lanternPost = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.1, 0.5), beamMat);
  lanternPost.position.set(0.85, 2.65, 2.38);
  const lanternBulb = new THREE.Mesh(
    new THREE.SphereGeometry(0.13, 8, 8),
    windowGlowMat
  );
  lanternBulb.position.set(0.85, 2.48, 2.58);
  group.add(lanternPost, lanternBulb);

  const lanternLight = new THREE.PointLight(0xffa94d, 0, 14, 1.8);
  lanternLight.position.set(0.85, 2.45, 2.75);
  group.add(lanternLight);

  return {
    group,
    chimneyTopLocal: new THREE.Vector3(-1.55, 5.7, -0.9),
    lanternLight
  };
}

export function createTimberBridge(textures: ProceduralTextureSet): THREE.Group {
  const group = new THREE.Group();
  const woodMat = new THREE.MeshStandardMaterial({
    map: textures.woodColor,
    bumpMap: textures.woodBump,
    bumpScale: 0.06,
    color: 0xffffff,
    roughness: 0.85
  });
  const postMat = new THREE.MeshStandardMaterial({
    color: 0x4b3220,
    roughness: 0.88
  });
  const stoneMat = new THREE.MeshStandardMaterial({
    map: textures.rockColor,
    color: 0xffffff,
    roughness: 0.92
  });

  // Stone abutments at both riverbanks
  for (const sx of [-8.4, 8.4]) {
    const abutment = new THREE.Mesh(new THREE.BoxGeometry(2.0, 2.2, 5.4), stoneMat);
    abutment.position.set(sx, 0.1, 0);
    abutment.castShadow = true;
    abutment.receiveShadow = true;
    group.add(abutment);
  }

  // Arched deck planks
  const plankCount = 18;
  for (let i = 0; i < plankCount; i++) {
    const t = i / (plankCount - 1);
    const x = -7.8 + t * 15.6;
    const norm = x / 8.2;
    const y = 1.05 + (1 - norm * norm) * 0.85;
    const slopeAngle = Math.atan2((-2 * x) / (8.2 * 8.2) * 0.85, 1);

    const plank = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.22, 4.6), woodMat);
    plank.position.set(x, y - 0.1, 0);
    plank.rotation.z = slopeAngle;
    plank.castShadow = true;
    plank.receiveShadow = true;
    group.add(plank);
  }

  // Underwater support pilings
  for (const px of [-4.5, 0, 4.5]) {
    for (const pz of [-1.9, 1.9]) {
      const piling = new THREE.Mesh(
        new THREE.CylinderGeometry(0.22, 0.25, 4.2, 8),
        postMat
      );
      piling.position.set(px, -0.3, pz);
      piling.castShadow = true;
      group.add(piling);
    }
  }

  // Side railing posts + top rail
  for (const pz of [-2.15, 2.15]) {
    for (let i = 0; i < 7; i++) {
      const x = -7.2 + i * 2.4;
      const norm = x / 8.2;
      const y = 1.05 + (1 - norm * norm) * 0.85;
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.2, 1.15, 0.2), postMat);
      post.position.set(x, y + 0.55, pz);
      post.castShadow = true;
      group.add(post);
    }
  }

  return group;
}

export function createCaveEntrance(
  textures: ProceduralTextureSet
): { group: THREE.Group; light: THREE.PointLight } {
  const group = new THREE.Group();
  const rockMat = new THREE.MeshStandardMaterial({
    map: textures.rockColor,
    bumpMap: textures.rockBump,
    bumpScale: 0.1,
    color: 0x8c9296,
    roughness: 0.92
  });
  const crystalMat = new THREE.MeshStandardMaterial({
    color: 0xc084fc,
    emissive: 0x9333ea,
    emissiveIntensity: 1.4,
    roughness: 0.15,
    metalness: 0.25
  });

  // Left & Right cave mouth rock pillars
  const pillarL = new THREE.Mesh(new THREE.DodecahedronGeometry(2.6, 1), rockMat);
  pillarL.scale.set(1.1, 1.6, 1.3);
  pillarL.position.set(-3.4, 2.2, 0);
  pillarL.castShadow = true;
  pillarL.receiveShadow = true;

  const pillarR = pillarL.clone();
  pillarR.position.set(3.4, 2.2, 0);

  // Arch lintel boulders
  const archTop = new THREE.Mesh(new THREE.DodecahedronGeometry(3.3, 1), rockMat);
  archTop.scale.set(1.8, 0.95, 1.4);
  archTop.position.set(0, 4.9, -0.5);
  archTop.castShadow = true;

  // Dark inner recess
  const recess = new THREE.Mesh(
    new THREE.BoxGeometry(5.6, 4.6, 6.2),
    new THREE.MeshStandardMaterial({
      color: 0x0d0b14,
      roughness: 1.0,
      side: THREE.BackSide
    })
  );
  recess.position.set(0, 2.2, -3.5);

  // Back wall rocks
  const backRock = new THREE.Mesh(new THREE.DodecahedronGeometry(4.2, 1), rockMat);
  backRock.scale.set(1.6, 1.5, 1.2);
  backRock.position.set(0, 2.8, -6.5);

  group.add(pillarL, pillarR, archTop, recess, backRock);

  // Glowing amethyst crystals flanking the cave interior
  const crystalPositions = [
    [-2.1, 1.2, -1.8, 0.25],
    [2.1, 1.1, -2.0, -0.3],
    [-1.4, 0.9, -4.2, 0.15],
    [1.6, 1.3, -4.4, -0.2]
  ];
  for (const [cx, cy, cz, rz] of crystalPositions) {
    const shard = new THREE.Mesh(new THREE.ConeGeometry(0.32, 1.4, 5), crystalMat);
    shard.position.set(cx, cy, cz);
    shard.rotation.z = rz;
    group.add(shard);
  }

  const light = new THREE.PointLight(0xc084fc, 2.4, 18, 1.5);
  light.position.set(0, 2.6, -2.6);
  group.add(light);

  return { group, light };
}

export function createAncientShrine(
  textures: ProceduralTextureSet
): { group: THREE.Group; orb: THREE.Mesh; light: THREE.PointLight } {
  const group = new THREE.Group();
  const stoneMat = new THREE.MeshStandardMaterial({
    map: textures.rockColor,
    bumpMap: textures.rockBump,
    bumpScale: 0.06,
    color: 0xd6d3cd,
    roughness: 0.8
  });

  // Stepped dais
  const step1 = new THREE.Mesh(new THREE.CylinderGeometry(4.6, 5.0, 0.45, 8), stoneMat);
  step1.position.y = 0.22;
  step1.receiveShadow = true;
  const step2 = new THREE.Mesh(new THREE.CylinderGeometry(3.2, 3.5, 0.45, 8), stoneMat);
  step2.position.y = 0.65;
  step2.receiveShadow = true;
  const altar = new THREE.Mesh(new THREE.BoxGeometry(1.4, 1.1, 1.4), stoneMat);
  altar.position.y = 1.4;
  altar.castShadow = true;
  group.add(step1, step2, altar);

  // 4 Obelisk pillars
  for (let i = 0; i < 4; i++) {
    const angle = (i / 4) * Math.PI * 2 + Math.PI / 4;
    const pillar = new THREE.Mesh(new THREE.BoxGeometry(0.65, 3.4, 0.65), stoneMat);
    pillar.position.set(Math.cos(angle) * 3.1, 2.1, Math.sin(angle) * 3.1);
    pillar.castShadow = true;
    group.add(pillar);
  }

  const orb = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.55, 0),
    new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      emissive: 0x0284c7,
      emissiveIntensity: 1.8,
      roughness: 0.15,
      metalness: 0.3
    })
  );
  orb.position.y = 2.65;
  group.add(orb);

  const light = new THREE.PointLight(0x38bdf8, 2.2, 16, 1.5);
  light.position.set(0, 2.8, 0);
  group.add(light);

  return { group, orb, light };
}

export function createShelterWithCampfire(
  textures: ProceduralTextureSet
): { group: THREE.Group; fireLight: THREE.PointLight; fireMesh: THREE.Mesh } {
  const group = new THREE.Group();
  const woodMat = new THREE.MeshStandardMaterial({
    map: textures.woodColor,
    color: 0xffffff,
    roughness: 0.85
  });
  const canvasMat = new THREE.MeshStandardMaterial({
    map: textures.thatchColor,
    color: 0xe6d3b1,
    roughness: 0.92,
    side: THREE.DoubleSide
  });
  const stoneMat = new THREE.MeshStandardMaterial({
    map: textures.rockColor,
    color: 0xffffff,
    roughness: 0.9
  });

  // A-frame shelter poles
  for (const pz of [-1.4, 1.4]) {
    const poleL = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.09, 2.6, 6), woodMat);
    poleL.position.set(-0.75, 1.05, pz);
    poleL.rotation.z = -0.52;
    poleL.castShadow = true;
    const poleR = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.09, 2.6, 6), woodMat);
    poleR.position.set(0.75, 1.05, pz);
    poleR.rotation.z = 0.52;
    poleR.castShadow = true;
    group.add(poleL, poleR);
  }
  const ridgeBeam = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 3.2, 6), woodMat);
  ridgeBeam.rotation.x = Math.PI / 2;
  ridgeBeam.position.set(0, 2.1, 0);
  group.add(ridgeBeam);

  // Sloped roof panels
  const panelL = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.08, 3.0), canvasMat);
  panelL.position.set(-0.78, 1.15, 0);
  panelL.rotation.z = 0.98;
  panelL.castShadow = true;
  const panelR = panelL.clone();
  panelR.position.x = 0.78;
  panelR.rotation.z = -0.98;
  group.add(panelL, panelR);

  // Sleeping bedroll inside
  const bed = new THREE.Mesh(
    new THREE.BoxGeometry(1.0, 0.16, 2.1),
    new THREE.MeshStandardMaterial({ color: 0x7c3f2c, roughness: 0.9 })
  );
  bed.position.set(0, 0.08, 0);
  group.add(bed);

  // Campfire stone ring + logs + glowing flame in front (z = 2.4)
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const rock = new THREE.Mesh(new THREE.DodecahedronGeometry(0.18, 0), stoneMat);
    rock.position.set(Math.cos(a) * 0.55, 0.1, 2.4 + Math.sin(a) * 0.55);
    group.add(rock);
  }
  const log1 = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.9, 6), woodMat);
  log1.rotation.z = Math.PI / 2;
  log1.rotation.y = 0.4;
  log1.position.set(0, 0.12, 2.4);
  const log2 = log1.clone();
  log2.rotation.y = -0.5;
  group.add(log1, log2);

  const fireMesh = new THREE.Mesh(
    new THREE.ConeGeometry(0.28, 0.68, 7),
    new THREE.MeshBasicMaterial({ color: 0xff8a1c })
  );
  fireMesh.position.set(0, 0.42, 2.4);
  group.add(fireMesh);

  const fireLight = new THREE.PointLight(0xff7b29, 3.2, 16, 1.6);
  fireLight.position.set(0, 0.9, 2.4);
  group.add(fireLight);

  return { group, fireLight, fireMesh };
}
