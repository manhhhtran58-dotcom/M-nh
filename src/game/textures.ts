import * as THREE from 'three';

export interface ProceduralTextureSet {
  grassColor: THREE.CanvasTexture;
  grassBump: THREE.CanvasTexture;
  rockColor: THREE.CanvasTexture;
  rockBump: THREE.CanvasTexture;
  woodColor: THREE.CanvasTexture;
  woodBump: THREE.CanvasTexture;
  barkColor: THREE.CanvasTexture;
  thatchColor: THREE.CanvasTexture;
  contactShadow: THREE.CanvasTexture;
  waterNormal: THREE.CanvasTexture;
  dispose: () => void;
}

function makeNoiseCanvas(
  size: number,
  drawFn: (ctx: CanvasRenderingContext2D, size: number) => void
): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  drawFn(ctx, size);
  return canvas;
}

function configureTexture(
  canvas: HTMLCanvasElement,
  isColor: boolean,
  repeatX: number,
  repeatY: number,
  maxAnisotropy: number
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.colorSpace = isColor ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  tex.anisotropy = Math.min(8, maxAnisotropy);
  tex.needsUpdate = true;
  return tex;
}

// Deterministic pseudo-random for repeatable surface grain
function seeded(i: number): number {
  const x = Math.sin(i * 19.371 + 4.13) * 43758.5453;
  return x - Math.floor(x);
}

export function createProceduralTextures(
  renderer: THREE.WebGLRenderer
): ProceduralTextureSet {
  const maxAniso = renderer.capabilities.getMaxAnisotropy();

  // 1. Grass & meadow soil micro-detail
  const grassCanvas = makeNoiseCanvas(256, (ctx, s) => {
    ctx.fillStyle = '#5c7c41';
    ctx.fillRect(0, 0, s, s);
    for (let i = 0; i < 2400; i++) {
      const x = seeded(i * 3) * s;
      const y = seeded(i * 3 + 1) * s;
      const tone = seeded(i * 3 + 2);
      ctx.fillStyle =
        tone > 0.65
          ? 'rgba(116, 152, 72, 0.35)'
          : tone > 0.3
            ? 'rgba(72, 102, 46, 0.32)'
            : 'rgba(98, 86, 56, 0.22)';
      ctx.fillRect(x, y, 2 + (tone * 3) | 0, 4 + (tone * 5) | 0);
    }
  });
  const grassBumpCanvas = makeNoiseCanvas(256, (ctx, s) => {
    ctx.fillStyle = '#808080';
    ctx.fillRect(0, 0, s, s);
    for (let i = 0; i < 2200; i++) {
      const x = seeded(i * 5 + 7) * s;
      const y = seeded(i * 5 + 8) * s;
      const v = Math.floor(90 + seeded(i * 5 + 9) * 110);
      ctx.fillStyle = `rgb(${v},${v},${v})`;
      ctx.fillRect(x, y, 3, 4);
    }
  });

  // 2. Rock & masonry detail
  const rockCanvas = makeNoiseCanvas(256, (ctx, s) => {
    ctx.fillStyle = '#6c706b';
    ctx.fillRect(0, 0, s, s);
    for (let i = 0; i < 1400; i++) {
      const x = seeded(i * 7 + 1) * s;
      const y = seeded(i * 7 + 2) * s;
      const w = 4 + seeded(i * 7 + 3) * 14;
      const h = 3 + seeded(i * 7 + 4) * 10;
      const shade = Math.floor(78 + seeded(i * 7 + 5) * 58);
      ctx.fillStyle = `rgba(${shade}, ${shade + 2}, ${shade - 2}, 0.45)`;
      ctx.fillRect(x, y, w, h);
    }
    ctx.strokeStyle = 'rgba(35, 38, 36, 0.35)';
    ctx.lineWidth = 1.5;
    for (let i = 0; i < 45; i++) {
      ctx.beginPath();
      const x = seeded(i * 11) * s;
      const y = seeded(i * 11 + 1) * s;
      ctx.moveTo(x, y);
      ctx.lineTo(x + (seeded(i * 11 + 2) - 0.5) * 40, y + (seeded(i * 11 + 3) - 0.5) * 40);
      ctx.stroke();
    }
  });
  const rockBumpCanvas = makeNoiseCanvas(256, (ctx, s) => {
    ctx.fillStyle = '#808080';
    ctx.fillRect(0, 0, s, s);
    for (let i = 0; i < 1200; i++) {
      const x = seeded(i * 4 + 21) * s;
      const y = seeded(i * 4 + 22) * s;
      const v = Math.floor(60 + seeded(i * 4 + 23) * 140);
      ctx.fillStyle = `rgb(${v},${v},${v})`;
      ctx.fillRect(x, y, 6, 5);
    }
  });

  // 3. Timber planks (bridges, cabins, shelters)
  const woodCanvas = makeNoiseCanvas(256, (ctx, s) => {
    ctx.fillStyle = '#7b5536';
    ctx.fillRect(0, 0, s, s);
    const plankCount = 8;
    const ph = s / plankCount;
    for (let p = 0; p < plankCount; p++) {
      const y0 = p * ph;
      const tint = Math.floor((seeded(p * 17) - 0.5) * 22);
      ctx.fillStyle = `rgb(${120 + tint}, ${84 + tint}, ${52 + Math.floor(tint * 0.6)})`;
      ctx.fillRect(0, y0 + 1, s, ph - 2);
      ctx.fillStyle = 'rgba(42, 26, 15, 0.55)';
      ctx.fillRect(0, y0, s, 2);
      for (let g = 0; g < 18; g++) {
        const gy = y0 + 3 + seeded(p * 50 + g) * (ph - 6);
        ctx.fillStyle = 'rgba(55, 34, 18, 0.25)';
        ctx.fillRect(0, gy, s, 1);
      }
    }
  });
  const woodBumpCanvas = makeNoiseCanvas(256, (ctx, s) => {
    ctx.fillStyle = '#909090';
    ctx.fillRect(0, 0, s, s);
    const plankCount = 8;
    const ph = s / plankCount;
    for (let p = 0; p < plankCount; p++) {
      ctx.fillStyle = '#303030';
      ctx.fillRect(0, p * ph, s, 2);
      for (let g = 0; g < 14; g++) {
        const gy = p * ph + 3 + seeded(p * 33 + g) * (ph - 6);
        ctx.fillStyle = '#707070';
        ctx.fillRect(0, gy, s, 1);
      }
    }
  });

  // 4. Tree bark
  const barkCanvas = makeNoiseCanvas(128, (ctx, s) => {
    ctx.fillStyle = '#4e3827';
    ctx.fillRect(0, 0, s, s);
    for (let i = 0; i < 400; i++) {
      const x = seeded(i * 6) * s;
      const y = seeded(i * 6 + 1) * s;
      const h = 10 + seeded(i * 6 + 2) * 26;
      ctx.fillStyle =
        seeded(i * 6 + 3) > 0.5
          ? 'rgba(32, 20, 12, 0.45)'
          : 'rgba(98, 72, 48, 0.35)';
      ctx.fillRect(x, y, 2.5, h);
    }
  });

  // 5. Roof thatch / shingle
  const thatchCanvas = makeNoiseCanvas(256, (ctx, s) => {
    ctx.fillStyle = '#9c7844';
    ctx.fillRect(0, 0, s, s);
    for (let i = 0; i < 1600; i++) {
      const x = seeded(i * 8) * s;
      const y = seeded(i * 8 + 1) * s;
      ctx.fillStyle =
        seeded(i * 8 + 2) > 0.5
          ? 'rgba(182, 145, 82, 0.45)'
          : 'rgba(92, 66, 34, 0.4)';
      ctx.fillRect(x, y, 2, 12);
    }
  });

  // 6. Soft radial contact shadow
  const shadowCanvas = makeNoiseCanvas(128, (ctx, s) => {
    const g = ctx.createRadialGradient(s / 2, s / 2, 4, s / 2, s / 2, s / 2);
    g.addColorStop(0, 'rgba(0, 0, 0, 0.62)');
    g.addColorStop(0.55, 'rgba(0, 0, 0, 0.25)');
    g.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, s, s);
  });

  // 7. Water surface ripple detail
  const waterCanvas = makeNoiseCanvas(256, (ctx, s) => {
    ctx.fillStyle = 'rgb(128, 128, 255)';
    ctx.fillRect(0, 0, s, s);
    for (let i = 0; i < 900; i++) {
      const x = seeded(i * 9) * s;
      const y = seeded(i * 9 + 1) * s;
      const r = 100 + Math.floor(seeded(i * 9 + 2) * 56);
      const g = 100 + Math.floor(seeded(i * 9 + 3) * 56);
      ctx.fillStyle = `rgba(${r}, ${g}, 255, 0.35)`;
      ctx.beginPath();
      ctx.ellipse(x, y, 10, 4, 0.2, 0, Math.PI * 2);
      ctx.fill();
    }
  });

  const grassColor = configureTexture(grassCanvas, true, 16, 16, maxAniso);
  const grassBump = configureTexture(grassBumpCanvas, false, 16, 16, maxAniso);
  const rockColor = configureTexture(rockCanvas, true, 3, 3, maxAniso);
  const rockBump = configureTexture(rockBumpCanvas, false, 3, 3, maxAniso);
  const woodColor = configureTexture(woodCanvas, true, 2, 2, maxAniso);
  const woodBump = configureTexture(woodBumpCanvas, false, 2, 2, maxAniso);
  const barkColor = configureTexture(barkCanvas, true, 1, 2, maxAniso);
  const thatchColor = configureTexture(thatchCanvas, true, 3, 3, maxAniso);

  const contactShadow = new THREE.CanvasTexture(shadowCanvas);
  contactShadow.colorSpace = THREE.NoColorSpace;
  contactShadow.needsUpdate = true;

  const waterNormal = configureTexture(waterCanvas, false, 8, 8, maxAniso);

  return {
    grassColor,
    grassBump,
    rockColor,
    rockBump,
    woodColor,
    woodBump,
    barkColor,
    thatchColor,
    contactShadow,
    waterNormal,
    dispose: () => {
      grassColor.dispose();
      grassBump.dispose();
      rockColor.dispose();
      rockBump.dispose();
      woodColor.dispose();
      woodBump.dispose();
      barkColor.dispose();
      thatchColor.dispose();
      contactShadow.dispose();
      waterNormal.dispose();
    }
  };
}
