import React, { useEffect, useRef, useState } from 'react';
import {
  DOCUMENTARY_SCENES,
  DocumentaryScene,
  DocumentarySubtitle,
  VisualGradingPreset,
  getCurrentScene,
  getActiveSubtitle,
  getCameraTransform
} from '../video/timeline';
import { DOCUMENTARY_IMAGES } from '../video/imageAssets';

interface Props {
  currentTime: number;
  currentTimeRef: React.MutableRefObject<number>;
  currentScene: DocumentaryScene;
  activeSubtitle: DocumentarySubtitle | null;
  gradingPreset: VisualGradingPreset;
  showSubtitles: boolean;
  subLanguage: 'vi' | 'en' | 'both';
  burnSubtitlesOnCanvas: boolean;
  isPlaying: boolean;
  onCanvasReady?: (canvas: HTMLCanvasElement) => void;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
  color: string;
  life: number;
  maxLife: number;
  depth: number;
}

function createParticle(type: string, randomY = false): Particle {
  const width = 1280;
  const height = 720;
  const y = randomY ? Math.random() * height : type === 'rain' ? -10 : height + 10;
  const depth = 0.5 + Math.random() * 0.9;

  if (type === 'rain') {
    return {
      x: Math.random() * width,
      y,
      vx: (-2.1 - Math.random() * 1.1) * depth,
      vy: (13 + Math.random() * 7) * depth,
      size: 0.9 + depth * 0.8,
      alpha: 0.2 + Math.random() * 0.3,
      color: '#cbd5e1',
      life: 0,
      maxLife: 110,
      depth
    };
  }
  if (type === 'ash') {
    return {
      x: Math.random() * width,
      y: randomY ? Math.random() * height : -10,
      vx: (-0.5 + Math.random() * 1.1) * depth,
      vy: (0.4 + Math.random() * 0.9) * depth,
      size: (1.2 + Math.random() * 2.2) * depth,
      alpha: 0.25 + Math.random() * 0.35,
      color: '#d6d3d1',
      life: 0,
      maxLife: 200 + Math.random() * 90,
      depth
    };
  }
  if (type === 'embers') {
    return {
      x: Math.random() * width,
      y: randomY ? Math.random() * height : height + 10,
      vx: (-0.4 + Math.random() * 0.8) * depth,
      vy: (-0.9 - Math.random() * 1.5) * depth,
      size: (1.5 + Math.random() * 2.2) * depth,
      alpha: 0.45 + Math.random() * 0.45,
      color: Math.random() > 0.35 ? '#f59e0b' : '#fde68a',
      life: 0,
      maxLife: 120 + Math.random() * 70,
      depth
    };
  }
  if (type === 'dawn_light') {
    return {
      x: Math.random() * width,
      y: randomY ? Math.random() * height : height + 10,
      vx: (-0.25 + Math.random() * 0.5) * depth,
      vy: (-0.45 - Math.random() * 0.8) * depth,
      size: (1.8 + Math.random() * 2.8) * depth,
      alpha: 0.35 + Math.random() * 0.4,
      color: '#fef3c7',
      life: 0,
      maxLife: 160 + Math.random() * 80,
      depth
    };
  }
  return {
    x: Math.random() * width,
    y: randomY ? Math.random() * height : Math.random() * height,
    vx: (-0.35 + Math.random() * 0.7) * depth,
    vy: (-0.2 + Math.random() * 0.4) * depth,
    size: (1.2 + Math.random() * 1.8) * depth,
    alpha: 0.2 + Math.random() * 0.25,
    color: '#e7e5e4',
    life: 0,
    maxLife: 170,
    depth
  };
}

function getFilterForPreset(preset: VisualGradingPreset): string {
  switch (preset) {
    case 'silver_gelatin':
      return 'grayscale(100%) contrast(1.16) brightness(0.96)';
    case 'archival_sepia':
      return 'sepia(48%) contrast(1.07) brightness(0.95)';
    case 'warm_lantern':
      return 'sepia(22%) saturate(1.15) contrast(1.06)';
    case 'color_restored':
    default:
      return 'contrast(1.04) saturate(1.06)';
  }
}

export const DocumentaryCanvasPlayer: React.FC<Props> = ({
  currentTime,
  currentTimeRef,
  currentScene,
  activeSubtitle,
  gradingPreset,
  showSubtitles,
  subLanguage,
  burnSubtitlesOnCanvas,
  isPlaying,
  onCanvasReady
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const imagesCacheRef = useRef<Record<string, HTMLImageElement>>({});
  const particlesRef = useRef<Particle[]>([]);
  const animationFrameRef = useRef<number | null>(null);
  const [imagesLoaded, setImagesLoaded] = useState(false);

  const propsRef = useRef({
    gradingPreset,
    showSubtitles,
    subLanguage,
    burnSubtitlesOnCanvas,
    isPlaying,
    fallbackTime: currentTime
  });

  propsRef.current = {
    gradingPreset,
    showSubtitles,
    subLanguage,
    burnSubtitlesOnCanvas,
    isPlaying,
    fallbackTime: currentTime
  };

  // Preload all 6 documentary images
  useEffect(() => {
    let loadedCount = 0;
    const keys = Object.keys(DOCUMENTARY_IMAGES);
    keys.forEach((key) => {
      const img = new Image();
      img.src = DOCUMENTARY_IMAGES[key];
      img.onload = () => {
        imagesCacheRef.current[key] = img;
        loadedCount++;
        if (loadedCount >= keys.length) setImagesLoaded(true);
      };
      img.onerror = () => {
        loadedCount++;
        if (loadedCount >= keys.length) setImagesLoaded(true);
      };
    });
  }, []);

  // Re-initialize particles on scene particle change
  useEffect(() => {
    const pType = currentScene.particles;
    const count = pType === 'rain' ? 85 : pType === 'none' ? 0 : 48;
    const nextParticles: Particle[] = [];
    for (let i = 0; i < count; i++) {
      nextParticles.push(createParticle(pType, true));
    }
    particlesRef.current = nextParticles;
  }, [currentScene.particles, currentScene.id]);

  // 60fps Full-Frame Animated Canvas Loop (zero blocking overlays on the image)
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    if (onCanvasReady) onCanvasReady(canvas);

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let localFrame = 0;

    const drawSceneLayer = (
      scene: DocumentaryScene,
      t: number,
      alpha: number,
      preset: VisualGradingPreset
    ) => {
      const w = canvas.width;
      const h = canvas.height;
      const { scale, offsetX, offsetY } = getCameraTransform(scene, t, localFrame);

      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.filter = getFilterForPreset(preset);
      ctx.translate(w / 2 + offsetX, h / 2 + offsetY);
      ctx.scale(scale, scale);
      ctx.translate(-w / 2, -h / 2);

      const img =
        imagesCacheRef.current[scene.imageKey] || imagesCacheRef.current.hero;
      if (img && img.complete && img.naturalWidth > 0) {
        ctx.drawImage(img, 0, 0, w, h);
      } else {
        const bgGrad = ctx.createLinearGradient(0, 0, 0, h);
        bgGrad.addColorStop(0, '#1c1917');
        bgGrad.addColorStop(1, '#0c0a09');
        ctx.fillStyle = bgGrad;
        ctx.fillRect(0, 0, w, h);
      }

      ctx.filter = 'none';
      ctx.fillStyle = scene.lightingTint;
      ctx.fillRect(0, 0, w, h);
      ctx.restore();
    };

    const drawAtmosphericMotion = (
      scene: DocumentaryScene,
      t: number
    ) => {
      const w = canvas.width;
      const h = canvas.height;
      const phase = t * 0.7;

      // Act 1: Drifting monsoon storm clouds & shimmering flooded paddy water
      if (scene.actId === 1) {
        ctx.save();
        for (let i = 0; i < 3; i++) {
          const driftX = ((phase * (22 + i * 10) + i * 420) % (w + 500)) - 250;
          const mistGrad = ctx.createRadialGradient(
            driftX,
            110 + i * 35,
            20,
            driftX,
            110 + i * 35,
            340
          );
          mistGrad.addColorStop(0, 'rgba(214, 211, 209, 0.14)');
          mistGrad.addColorStop(1, 'rgba(214, 211, 209, 0)');
          ctx.fillStyle = mistGrad;
          ctx.fillRect(0, 0, w, h * 0.5);
        }

        // Animated water surface shimmer in lower flooded paddies
        ctx.strokeStyle = 'rgba(231, 229, 228, 0.14)';
        ctx.lineWidth = 1.2;
        for (let r = 0; r < 10; r++) {
          const ry = h * 0.56 + r * 24;
          const rx =
            ((Math.sin(phase * 1.4 + r * 1.7) * 0.5 + 0.5) * (w - 220)) + 40;
          const rw = 48 + Math.sin(phase * 2 + r) * 18;
          ctx.beginPath();
          ctx.moveTo(rx, ry);
          ctx.lineTo(rx + rw, ry);
          ctx.stroke();
        }
        ctx.restore();
      }

      // Act 2: Flickering warm lantern light on granary & drifting shadow depth
      if (scene.actId === 2) {
        ctx.save();
        const flicker =
          0.16 +
          Math.sin(t * 7.5) * 0.035 +
          Math.sin(t * 13.2) * 0.02;
        const lanternX = w * 0.57 + Math.sin(t * 1.2) * 6;
        const lanternY = h * 0.44 + Math.cos(t * 1.5) * 4;
        const glow = ctx.createRadialGradient(
          lanternX,
          lanternY,
          12,
          lanternX,
          lanternY,
          310
        );
        glow.addColorStop(0, `rgba(251, 191, 36, ${flicker})`);
        glow.addColorStop(0.45, `rgba(217, 119, 6, ${flicker * 0.45})`);
        glow.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.fillStyle = glow;
        ctx.fillRect(0, 0, w, h);
        ctx.restore();
      }

      // Act 3: Rolling morning river fog drifting along the dike
      if (scene.actId === 3) {
        ctx.save();
        for (let i = 0; i < 4; i++) {
          const fogX = ((phase * (28 + i * 12) + i * 360) % (w + 600)) - 300;
          const fogY = h * (0.48 + i * 0.11);
          const fogGrad = ctx.createRadialGradient(fogX, fogY, 30, fogX, fogY, 380);
          fogGrad.addColorStop(0, 'rgba(231, 229, 228, 0.16)');
          fogGrad.addColorStop(1, 'rgba(231, 229, 228, 0)');
          ctx.fillStyle = fogGrad;
          ctx.fillRect(0, h * 0.25, w, h * 0.75);
        }
        ctx.restore();
      }

      // Act 4: Warm flickering oil lamp / candlelight breathing softly
      if (scene.actId === 4) {
        ctx.save();
        const candlePulse =
          0.18 + Math.sin(t * 5.2) * 0.03 + Math.cos(t * 9.8) * 0.015;
        const lampGlow = ctx.createRadialGradient(
          w * 0.57,
          h * 0.34,
          18,
          w * 0.57,
          h * 0.34,
          380
        );
        lampGlow.addColorStop(0, `rgba(253, 224, 71, ${candlePulse})`);
        lampGlow.addColorStop(0.5, `rgba(217, 119, 6, ${candlePulse * 0.45})`);
        lampGlow.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.fillStyle = lampGlow;
        ctx.fillRect(0, 0, w, h);
        ctx.restore();
      }

      // Act 5: Gentle golden sunrise rays & Red River surface shimmer
      if (scene.actId === 5) {
        ctx.save();
        const sunX = w * 0.61;
        const sunY = h * 0.3;
        const sunPulse = 0.14 + Math.sin(t * 1.4) * 0.03;

        for (let i = 0; i < 5; i++) {
          const angle = -0.35 + i * 0.22 + Math.sin(t * 0.4 + i) * 0.04;
          ctx.save();
          ctx.translate(sunX, sunY);
          ctx.rotate(angle);
          const rayGrad = ctx.createLinearGradient(0, 0, 0, h);
          rayGrad.addColorStop(0, `rgba(254, 240, 138, ${sunPulse})`);
          rayGrad.addColorStop(1, 'rgba(254, 240, 138, 0)');
          ctx.fillStyle = rayGrad;
          ctx.beginPath();
          ctx.moveTo(-25, 0);
          ctx.lineTo(25, 0);
          ctx.lineTo(140, h);
          ctx.lineTo(-140, h);
          ctx.closePath();
          ctx.fill();
          ctx.restore();
        }

        // Gentle river shimmer
        ctx.strokeStyle = 'rgba(254, 243, 199, 0.2)';
        ctx.lineWidth = 1.4;
        for (let r = 0; r < 8; r++) {
          const ry = h * 0.6 + r * 22;
          const rx = w * 0.3 + Math.sin(t * 1.6 + r) * 35 + r * 14;
          ctx.beginPath();
          ctx.moveTo(rx, ry);
          ctx.lineTo(rx + 42, ry);
          ctx.stroke();
        }
        ctx.restore();
      }
    };

    const render = () => {
      localFrame++;
      const w = canvas.width;
      const h = canvas.height;
      const {
        gradingPreset: preset,
        showSubtitles: subsVisible,
        subLanguage: lang,
        burnSubtitlesOnCanvas: burnSubs,
        isPlaying: playing,
        fallbackTime
      } = propsRef.current;

      const t = playing ? currentTimeRef.current : fallbackTime;
      const scene = getCurrentScene(t);
      const sceneIdx = DOCUMENTARY_SCENES.findIndex((s) => s.id === scene.id);
      const prevScene = sceneIdx > 0 ? DOCUMENTARY_SCENES[sceneIdx - 1] : null;
      const timeIntoScene = t - scene.startTime;
      const crossfadeDuration = 1.4;

      ctx.clearRect(0, 0, w, h);

      // Draw smooth cross-dissolve from previous scene into current scene
      if (prevScene && timeIntoScene >= 0 && timeIntoScene < crossfadeDuration) {
        const blend = Math.min(1, timeIntoScene / crossfadeDuration);
        drawSceneLayer(prevScene, t, 1, preset);
        drawSceneLayer(scene, t, blend, preset);
      } else {
        drawSceneLayer(scene, t, 1, preset);
      }

      // Draw rich scene-specific atmospheric motion
      drawAtmosphericMotion(scene, t);

      // Render animated particles (rain, ash, embers, dawn motes)
      if (scene.particles !== 'none' && particlesRef.current.length > 0) {
        const pType = scene.particles;
        particlesRef.current.forEach((p, idx) => {
          if (playing) {
            p.x += p.vx;
            p.y += p.vy;
            p.life++;
            if (
              p.life > p.maxLife ||
              p.y < -20 ||
              p.y > h + 20 ||
              p.x < -20 ||
              p.x > w + 20
            ) {
              particlesRef.current[idx] = createParticle(pType, false);
            }
          }

          ctx.save();
          ctx.globalAlpha = p.alpha;
          if (pType === 'rain') {
            ctx.strokeStyle = p.color;
            ctx.lineWidth = p.size;
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(p.x + p.vx * 1.9, p.y + p.vy * 1.9);
            ctx.stroke();
          } else {
            ctx.fillStyle = p.color;
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.restore();
        });
      }

      // Soft natural edge vignette (no black letterbox bars, no text overlays!)
      const vignette = ctx.createRadialGradient(
        w / 2,
        h / 2,
        h * 0.4,
        w / 2,
        h / 2,
        w * 0.74
      );
      vignette.addColorStop(0, 'rgba(0, 0, 0, 0)');
      vignette.addColorStop(1, 'rgba(8, 7, 6, 0.45)');
      ctx.fillStyle = vignette;
      ctx.fillRect(0, 0, w, h);

      // Subtle 35mm archival film grain
      if (playing) {
        ctx.fillStyle = 'rgba(245, 240, 230, 0.028)';
        for (let i = 0; i < 30; i++) {
          const gx = (localFrame * 97 + i * 313) % w;
          const gy = (localFrame * 53 + i * 197) % h;
          ctx.fillRect(gx, gy, 2, 2);
        }
      }

      // Only burn subtitles onto canvas if user explicitly enabled burnSubtitlesOnCanvas
      if (burnSubs && subsVisible) {
        const sub = getActiveSubtitle(t);
        if (sub) {
          const subText = lang === 'en' ? sub.textEn : sub.textVi;
          ctx.save();
          ctx.font = '600 22px "Be Vietnam Pro", sans-serif';
          ctx.textAlign = 'center';
          ctx.shadowColor = 'rgba(0, 0, 0, 0.9)';
          ctx.shadowBlur = 8;
          ctx.fillStyle = '#f5f0e6';
          ctx.fillText(subText, w / 2, h - 42, w - 120);
          ctx.restore();
        }
      }

      animationFrameRef.current = requestAnimationFrame(render);
    };

    render();

    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, [currentTimeRef, imagesLoaded, onCanvasReady]);

  return (
    <div className="space-y-2.5">
      <div
        data-testid="documentary-player-frame"
        className="relative w-full aspect-video max-h-[74vh] bg-[#090807] rounded-xl overflow-hidden border border-stone-800 select-none"
      >
        <canvas
          ref={canvasRef}
          data-testid="documentary-canvas"
          width={1280}
          height={720}
          className="w-full h-full object-contain block"
        />
      </div>

      {/* Optional Caption Strip placed BELOW the video frame so nothing ever covers the artwork */}
      {showSubtitles && (
        <div
          aria-live="polite"
          className="w-full bg-[#141210] border border-stone-800 rounded-lg px-5 py-3 min-h-[60px] flex flex-col justify-center"
        >
          {activeSubtitle ? (
            <div className="text-center space-y-1">
              <div className="text-[11px] font-mono-tabular uppercase tracking-widest text-amber-400">
                {activeSubtitle.speaker}
              </div>
              {(subLanguage === 'vi' || subLanguage === 'both') && (
                <p className="text-sm sm:text-base font-medium text-[#f5f0e6]">
                  {activeSubtitle.textVi}
                </p>
              )}
              {(subLanguage === 'en' || subLanguage === 'both') && (
                <p className="text-xs text-stone-400 italic">
                  {activeSubtitle.textEn}
                </p>
              )}
            </div>
          ) : (
            <div className="text-center text-xs text-stone-500 font-mono-tabular">
              Nhạc nền tư liệu đang phát · Không có lời bình tại phân đoạn này
            </div>
          )}
        </div>
      )}
    </div>
  );
};
