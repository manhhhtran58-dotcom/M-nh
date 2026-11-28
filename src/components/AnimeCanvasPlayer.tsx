import React, { useEffect, useRef, useState } from 'react';
import { AnimeScene, AnimeSubtitle } from '../anime/timeline';
import { ANIME_IMAGES } from '../anime/imageAssets';

interface Props {
  currentTime: number;
  currentScene: AnimeScene;
  activeSubtitle: AnimeSubtitle | null;
  animeFilter: 'mappa' | 'retro90s' | 'ufotable' | 'ghibli';
  showSubtitles: boolean;
  subLanguage: 'vi' | 'en' | 'both';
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
}

export const AnimeCanvasPlayer: React.FC<Props> = ({
  currentTime,
  currentScene,
  activeSubtitle,
  animeFilter,
  showSubtitles,
  subLanguage,
  isPlaying,
  onCanvasReady
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const imagesCacheRef = useRef<Record<string, HTMLImageElement>>({});
  const particlesRef = useRef<Particle[]>([]);
  const animationFrameRef = useRef<number | null>(null);
  const lightningFlashRef = useRef<number>(0);
  const shakeRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const [imagesLoaded, setImagesLoaded] = useState(false);

  // Preload all 6 images
  useEffect(() => {
    let loadedCount = 0;
    const keys = Object.keys(ANIME_IMAGES);
    keys.forEach(key => {
      const img = new Image();
      img.src = ANIME_IMAGES[key];
      img.onload = () => {
        imagesCacheRef.current[key] = img;
        loadedCount++;
        if (loadedCount >= keys.length) {
          setImagesLoaded(true);
        }
      };
      img.onerror = () => {
        loadedCount++;
        if (loadedCount >= keys.length) {
          setImagesLoaded(true);
        }
      };
    });
  }, []);

  // Initialize Particles based on scene
  useEffect(() => {
    const pType = currentScene.particles;
    const particles: Particle[] = [];
    const count = pType === 'rain' ? 80 : (pType === 'golden_lotus' ? 50 : 40);

    for (let i = 0; i < count; i++) {
      particles.push(createParticle(pType, true));
    }
    particlesRef.current = particles;
  }, [currentScene.particles, currentScene.id]);

  const createParticle = (type: string, randomY = false): Particle => {
    const width = 1280;
    const height = 720;
    const y = randomY ? Math.random() * height : (type === 'rain' ? -10 : height + 10);

    if (type === 'rain') {
      return {
        x: Math.random() * width,
        y,
        vx: -2 + Math.random() * -1,
        vy: 14 + Math.random() * 8,
        size: 1 + Math.random() * 2,
        alpha: 0.3 + Math.random() * 0.4,
        color: '#a0c4ff',
        life: 0,
        maxLife: 100
      };
    } else if (type === 'embers') {
      return {
        x: Math.random() * width,
        y: randomY ? Math.random() * height : height + 10,
        vx: -1 + Math.random() * 2,
        vy: -1.5 - Math.random() * 2.5,
        size: 2 + Math.random() * 3,
        alpha: 0.6 + Math.random() * 0.4,
        color: Math.random() > 0.4 ? '#ff3b30' : '#ff9500',
        life: 0,
        maxLife: 80 + Math.random() * 60
      };
    } else if (type === 'spirits') {
      return {
        x: Math.random() * width,
        y: randomY ? Math.random() * height : height + 10,
        vx: -0.8 + Math.random() * 1.6,
        vy: -0.8 - Math.random() * 1.5,
        size: 3 + Math.random() * 5,
        alpha: 0.4 + Math.random() * 0.4,
        color: Math.random() > 0.5 ? '#64d2ff' : '#bf5af2',
        life: 0,
        maxLife: 120 + Math.random() * 60
      };
    } else if (type === 'lightning') {
      return {
        x: Math.random() * width,
        y: randomY ? Math.random() * height : Math.random() * height,
        vx: -2 + Math.random() * 4,
        vy: -2 + Math.random() * 4,
        size: 2 + Math.random() * 4,
        alpha: 0.7 + Math.random() * 0.3,
        color: Math.random() > 0.5 ? '#ffd60a' : '#ffffff',
        life: 0,
        maxLife: 30 + Math.random() * 30
      };
    } else {
      // Golden lotus / ascension
      return {
        x: Math.random() * width,
        y: randomY ? Math.random() * height : height + 10,
        vx: -0.5 + Math.random() * 1,
        vy: -0.8 - Math.random() * 1.2,
        size: 3 + Math.random() * 4,
        alpha: 0.5 + Math.random() * 0.5,
        color: Math.random() > 0.3 ? '#ffe600' : '#ffffff',
        life: 0,
        maxLife: 140 + Math.random() * 60
      };
    }
  };

  // Main Render Loop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    if (onCanvasReady) {
      onCanvasReady(canvas);
    }

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let localFrame = 0;

    const render = () => {
      localFrame++;
      const w = canvas.width;
      const h = canvas.height;

      // Clear
      ctx.clearRect(0, 0, w, h);

      // Camera calculations based on scene progress
      const sceneDuration = Math.max(1, currentScene.endTime - currentScene.startTime);
      const sceneProgress = Math.min(1, Math.max(0, (currentTime - currentScene.startTime) / sceneDuration));

      let scale = 1.0;
      let offsetX = 0;
      let offsetY = 0;

      // Screen Shake
      if (currentScene.cameraEffect === 'shake' && isPlaying) {
        shakeRef.current = {
          x: (Math.random() - 0.5) * 8,
          y: (Math.random() - 0.5) * 8
        };
      } else {
        shakeRef.current = { x: 0, y: 0 };
      }

      // Camera movement
      if (currentScene.cameraEffect === 'zoom-in') {
        scale = 1.0 + sceneProgress * 0.12;
      } else if (currentScene.cameraEffect === 'zoom-out') {
        scale = 1.15 - sceneProgress * 0.12;
      } else if (currentScene.cameraEffect === 'pan-left') {
        scale = 1.08;
        offsetX = (sceneProgress - 0.5) * 40;
      } else if (currentScene.cameraEffect === 'pan-right') {
        scale = 1.08;
        offsetX = (0.5 - sceneProgress) * 40;
      } else if (currentScene.cameraEffect === 'dramatic-pulse') {
        scale = 1.04 + Math.sin(localFrame * 0.08) * 0.03;
      }

      ctx.save();
      // Apply shake and center transforms
      ctx.translate(w / 2 + shakeRef.current.x + offsetX, h / 2 + shakeRef.current.y + offsetY);
      ctx.scale(scale, scale);
      ctx.translate(-w / 2, -h / 2);

      // Draw background image
      const img = imagesCacheRef.current[currentScene.imageKey] || imagesCacheRef.current['act1'];
      if (img && img.complete) {
        ctx.drawImage(img, 0, 0, w, h);
      } else {
        // Fallback dark gradient
        const bgGrad = ctx.createLinearGradient(0, 0, 0, h);
        bgGrad.addColorStop(0, '#100508');
        bgGrad.addColorStop(1, '#050203');
        ctx.fillStyle = bgGrad;
        ctx.fillRect(0, 0, w, h);
      }

      // Scene color tint
      ctx.fillStyle = currentScene.lightingTint;
      ctx.fillRect(0, 0, w, h);

      // Random Lightning in Act 1 / Act 4
      if ((currentScene.actId === 1 || currentScene.actId === 4) && Math.random() < 0.012 && isPlaying) {
        lightningFlashRef.current = 1.0;
      }
      if (lightningFlashRef.current > 0) {
        ctx.fillStyle = `rgba(255, 255, 255, ${lightningFlashRef.current * 0.4})`;
        ctx.fillRect(0, 0, w, h);
        lightningFlashRef.current = Math.max(0, lightningFlashRef.current - 0.08);
      }

      ctx.restore();

      // Render Particles
      if (currentScene.particles !== 'none' && particlesRef.current.length > 0) {
        const pType = currentScene.particles;
        particlesRef.current.forEach((p, idx) => {
          if (isPlaying) {
            p.x += p.vx;
            p.y += p.vy;
            p.life++;

            if (p.life > p.maxLife || p.y < -20 || p.y > h + 20 || p.x < -20 || p.x > w + 20) {
              particlesRef.current[idx] = createParticle(pType, false);
            }
          }

          ctx.save();
          ctx.globalAlpha = p.alpha;
          ctx.fillStyle = p.color;

          if (pType === 'rain') {
            ctx.strokeStyle = p.color;
            ctx.lineWidth = p.size;
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(p.x + p.vx * 2, p.y + p.vy * 2);
            ctx.stroke();
          } else if (pType === 'spirits') {
            // Glowing wisp
            const grad = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.size * 2);
            grad.addColorStop(0, p.color);
            grad.addColorStop(1, 'transparent');
            ctx.fillStyle = grad;
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.size * 2, 0, Math.PI * 2);
            ctx.fill();
          } else {
            // Round glowing embers or golden lotus
            ctx.shadowColor = p.color;
            ctx.shadowBlur = 8;
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.restore();
        });
      }

      // Anime Filter Effects
      if (animeFilter === 'mappa') {
        // High contrast vignette + crimson edge
        const vignette = ctx.createRadialGradient(w / 2, h / 2, h * 0.4, w / 2, h / 2, w * 0.7);
        vignette.addColorStop(0, 'rgba(0, 0, 0, 0)');
        vignette.addColorStop(1, 'rgba(10, 0, 0, 0.65)');
        ctx.fillStyle = vignette;
        ctx.fillRect(0, 0, w, h);
      } else if (animeFilter === 'retro90s') {
        // Subtle scanlines
        ctx.fillStyle = 'rgba(0, 0, 0, 0.12)';
        for (let y = 0; y < h; y += 4) {
          ctx.fillRect(0, y, w, 1.5);
        }
        // Warm nostalgic tint
        ctx.fillStyle = 'rgba(255, 180, 80, 0.08)';
        ctx.fillRect(0, 0, w, h);
      } else if (animeFilter === 'ufotable') {
        // Digital bloom overlay
        const bloom = ctx.createLinearGradient(0, 0, w, h);
        bloom.addColorStop(0, 'rgba(255, 60, 0, 0.08)');
        bloom.addColorStop(0.5, 'rgba(0, 150, 255, 0.05)');
        bloom.addColorStop(1, 'rgba(255, 215, 0, 0.08)');
        ctx.fillStyle = bloom;
        ctx.fillRect(0, 0, w, h);
      } else if (animeFilter === 'ghibli') {
        // Watercolor soft glow
        ctx.fillStyle = 'rgba(255, 240, 200, 0.1)';
        ctx.fillRect(0, 0, w, h);
      }

      // Cinematic Letterbox (2.39:1 widescreen bars)
      const letterboxHeight = h * 0.08;
      ctx.fillStyle = '#000000';
      ctx.fillRect(0, 0, w, letterboxHeight);
      ctx.fillRect(0, h - letterboxHeight, w, letterboxHeight);

      // Top bar watermark / timecode badge
      ctx.fillStyle = 'rgba(255, 255, 255, 0.6)';
      ctx.font = '12px "JetBrains Mono", monospace';
      ctx.fillText('QUỶ CẨU • THE DEMON HOUND OF ROOFS [ANIME 5-MIN]', 24, letterboxHeight - 14);

      animationFrameRef.current = requestAnimationFrame(render);
    };

    render();

    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, [currentTime, currentScene, animeFilter, isPlaying, imagesLoaded]);

  return (
    <div className="relative w-full aspect-video max-h-[70vh] bg-black rounded-2xl overflow-hidden shadow-2xl border border-red-950/40 select-none group">
      {/* HTML5 Canvas */}
      <canvas
        ref={canvasRef}
        width={1280}
        height={720}
        className="w-full h-full object-contain"
      />

      {/* Synchronized Anime Subtitles Overlay */}
      {showSubtitles && activeSubtitle && (
        <div className="absolute bottom-6 left-0 right-0 px-6 flex flex-col items-center pointer-events-none transition-all duration-200">
          <div className="max-w-3xl text-center backdrop-blur-md bg-black/75 border border-red-900/40 rounded-xl px-5 py-3 shadow-2xl">
            {/* Speaker Tag */}
            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold uppercase tracking-wider mb-1.5 bg-red-950/80 text-red-300 border border-red-800/60 shadow-sm">
              <span className="w-1.5 h-1.5 rounded-full bg-red-500 animate-pulse" />
              {activeSubtitle.speaker}
            </div>

            {/* Vietnamese Subtitle */}
            {(subLanguage === 'vi' || subLanguage === 'both') && (
              <p className="text-base md:text-lg lg:text-xl font-bold text-white tracking-wide drop-shadow-[0_2px_8px_rgba(0,0,0,0.9)] leading-relaxed font-sans">
                {activeSubtitle.textVi}
              </p>
            )}

            {/* English Subtitle */}
            {(subLanguage === 'en' || subLanguage === 'both') && (
              <p className="text-xs md:text-sm text-yellow-300/90 font-medium italic mt-1 drop-shadow-[0_1px_4px_rgba(0,0,0,0.9)]">
                {activeSubtitle.textEn}
              </p>
            )}
          </div>
        </div>
      )}

      {/* Act Title Floating Watermark in top right */}
      <div className="absolute top-4 right-4 pointer-events-none opacity-85 text-right bg-black/60 backdrop-blur-sm px-3 py-1.5 rounded-lg border border-white/10">
        <div className="text-[10px] uppercase font-mono text-red-400 font-bold tracking-widest">
          HỒI {currentScene.actId} / 5
        </div>
        <div className="text-xs font-medium text-white/90">
          {currentScene.nameVi}
        </div>
      </div>
    </div>
  );
};
