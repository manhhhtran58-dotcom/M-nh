import { useEffect, useRef, useState } from 'react';
import { GameHud } from './components/pvz/GameHud';
import { StatusModal } from './components/pvz/StatusModal';
import { TitleOverlay } from './components/pvz/TitleOverlay';
import { MAX_PLANT_FOOD, PLANT_ORDER, STARTING_PLANT_FOOD, STARTING_SUN, WAVE_DEFINITIONS } from './pvz/constants';
import { GardenEngine } from './pvz/engine';
import { HudSnapshot } from './pvz/types';

const INITIAL_HUD: HudSnapshot = {
  phase: 'title',
  sun: STARTING_SUN,
  plantFood: STARTING_PLANT_FOOD,
  maxPlantFood: MAX_PLANT_FOOD,
  plantFoodUsed: 0,
  score: 0,
  wave: 1,
  totalWaves: WAVE_DEFINITIONS.length,
  waveProgress: 0,
  zombiesDefeated: 0,
  plantsAlive: 0,
  selectedSeed: null,
  toolMode: 'none',
  seedCooldowns: {
    sunflower: 0,
    peashooter: 0,
    snowpea: 0,
    wallnut: 0,
    snapdragon: 0,
  },
  hoveredPlant: null,
  lastTriggeredSkill: null,
  statusMessage: null,
  muted: false,
};

export default function App() {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const engineRef = useRef<GardenEngine | null>(null);
  const [hud, setHud] = useState<HudSnapshot>(INITIAL_HUD);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const canvas = document.createElement('canvas');
    canvas.className = 'block w-full h-full cursor-pointer';
    canvas.setAttribute('data-testid', 'garden-canvas');
    container.innerHTML = '';
    container.appendChild(canvas);

    const engine = new GardenEngine(canvas, (snapshot) => {
      setHud(snapshot);
    });
    engineRef.current = engine;

    const params = new URLSearchParams(window.location.search);
    if (params.get('autostart') === '1') {
      engine.startNewGame();
    } else {
      document.body.dataset.state = 'title';
    }

    const onPointerMove = (e: PointerEvent) => engine.handlePointerMove(e.clientX, e.clientY);
    const onPointerLeave = () => engine.handlePointerLeave();
    const onPointerDown = (e: PointerEvent) => engine.handlePointerDown(e.clientX, e.clientY);

    canvas.addEventListener('pointermove', onPointerMove);
    canvas.addEventListener('pointerleave', onPointerLeave);
    canvas.addEventListener('pointerdown', onPointerDown);

    return () => {
      canvas.removeEventListener('pointermove', onPointerMove);
      canvas.removeEventListener('pointerleave', onPointerLeave);
      canvas.removeEventListener('pointerdown', onPointerDown);
      engine.destroy();
      engineRef.current = null;
    };
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const engine = engineRef.current;
      if (!engine) return;

      if (hud.phase === 'title') {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          engine.startNewGame();
        }
        return;
      }

      if (e.key === 'Escape' || e.key.toLowerCase() === 'p') {
        e.preventDefault();
        if (hud.phase === 'playing') engine.pauseGame();
        else if (hud.phase === 'paused') engine.resumeGame();
        return;
      }

      if (e.key.toLowerCase() === 'm') {
        engine.toggleMute();
        return;
      }

      if (e.key.toLowerCase() === 'r' && hud.phase === 'playing') {
        engine.startNewGame();
        return;
      }

      if (hud.phase !== 'playing') return;

      const idx = ['1', '2', '3', '4', '5'].indexOf(e.key);
      if (idx !== -1 && PLANT_ORDER[idx]) {
        engine.selectSeed(PLANT_ORDER[idx]);
        return;
      }

      if (e.key.toLowerCase() === 'f') {
        engine.togglePlantFoodMode();
      } else if (e.key.toLowerCase() === 'x') {
        engine.toggleShovelMode();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [hud.phase]);

  return (
    <main className="relative w-screen h-screen overflow-hidden bg-[#122618]">
      {/* Isolated Canvas Mount */}
      <div ref={mountRef} className="w-full h-full" />

      {hud.phase === 'title' && (
        <TitleOverlay onStart={() => engineRef.current?.startNewGame()} />
      )}

      {hud.phase !== 'title' && (
        <GameHud
          hud={hud}
          onSelectSeed={(type) => engineRef.current?.selectSeed(type)}
          onTogglePlantFood={() => engineRef.current?.togglePlantFoodMode()}
          onToggleShovel={() => engineRef.current?.toggleShovelMode()}
          onToggleMute={() => engineRef.current?.toggleMute()}
          onPause={() => engineRef.current?.pauseGame()}
          onRestart={() => engineRef.current?.startNewGame()}
        />
      )}

      <StatusModal
        hud={hud}
        onResume={() => engineRef.current?.resumeGame()}
        onRestart={() => engineRef.current?.startNewGame()}
        onTitle={() => engineRef.current?.returnToTitle()}
      />
    </main>
  );
}
