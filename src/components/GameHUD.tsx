import React, { useEffect, useRef, useState } from 'react';
import {
  Backpack,
  Compass,
  Flame,
  Heart,
  Pause,
  Save,
  ScrollText,
  SlidersHorizontal,
  Swords,
  Volume2,
  VolumeX
} from 'lucide-react';
import { HudSnapshot } from '../game/types';

interface GameHUDProps {
  hud: HudSnapshot;
  isMuted: boolean;
  showTouchControls: boolean;
  onToggleMute: () => void;
  onPause: () => void;
  onSave: () => void;
  onOpenInventory: () => void;
  onOpenQuests: () => void;
  onOpenSettings: () => void;
  onAttack: () => void;
  onInteract: () => void;
  onBuildShelter: () => void;
  onUsePotion: () => void;
  onJump: () => void;
  onToggleCrouch: () => void;
  onTouchMove: (x: number, y: number) => void;
  onTouchLook: (dx: number, dy: number) => void;
  onTouchSprint: (active: boolean) => void;
}

function formatClock(timeOfDay: number): string {
  const totalHours = timeOfDay * 24;
  const h = Math.floor(totalHours) % 24;
  const m = Math.floor((totalHours - Math.floor(totalHours)) * 60);
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

function weatherLabel(w: HudSnapshot['weather']): string {
  if (w === 'rain') return 'Mưa rào';
  if (w === 'fog') return 'Sương mù';
  return 'Nắng ấm';
}

export const GameHUD: React.FC<GameHUDProps> = ({
  hud,
  isMuted,
  showTouchControls,
  onToggleMute,
  onPause,
  onSave,
  onOpenInventory,
  onOpenQuests,
  onOpenSettings,
  onAttack,
  onInteract,
  onBuildShelter,
  onUsePotion,
  onJump,
  onToggleCrouch,
  onTouchMove,
  onTouchLook,
  onTouchSprint
}) => {
  const minimapRef = useRef<HTMLCanvasElement | null>(null);
  const joyRef = useRef<HTMLDivElement | null>(null);
  const [joyKnob, setJoyKnob] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const joyActiveId = useRef<number | null>(null);
  const lookActiveId = useRef<number | null>(null);
  const lookLastPos = useRef<{ x: number; y: number }>({ x: 0, y: 0 });

  // Draw real-time Minimap projecting world terrain, river, landmarks & entities
  useEffect(() => {
    const canvas = minimapRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const size = canvas.width;
    const half = size / 2;
    const worldScale = size / 215; // maps -107..+107 into canvas

    ctx.clearRect(0, 0, size, size);

    // Terrain base
    ctx.fillStyle = '#1d2d22';
    ctx.beginPath();
    ctx.arc(half, half, half - 2, 0, Math.PI * 2);
    ctx.fill();

    ctx.save();
    ctx.beginPath();
    ctx.arc(half, half, half - 3, 0, Math.PI * 2);
    ctx.clip();

    // River path approximation
    ctx.strokeStyle = '#2d7d96';
    ctx.lineWidth = 7;
    ctx.beginPath();
    for (let z = -30; z <= 105; z += 5) {
      const rx = 2 + z * 0.24 + Math.sin(z * 0.06) * 7.5;
      const cx = half + rx * worldScale;
      const cy = half + z * worldScale;
      if (z === -30) ctx.moveTo(cx, cy);
      else ctx.lineTo(cx, cy);
    }
    ctx.stroke();

    // Highland Lake
    ctx.fillStyle = '#2d7d96';
    ctx.beginPath();
    ctx.arc(half + -20 * worldScale, half + -21 * worldScale, 12 * worldScale, 0, Math.PI * 2);
    ctx.fill();

    // Entities
    for (const ent of hud.minimapEntities) {
      const ex = half + ent.x * worldScale;
      const ey = half + ent.z * worldScale;
      if (ent.kind === 'village') {
        ctx.fillStyle = '#eab308';
        ctx.fillRect(ex - 4, ey - 4, 8, 8);
      } else if (ent.kind === 'cave') {
        ctx.fillStyle = '#a855f7';
        ctx.fillRect(ex - 4, ey - 4, 8, 8);
      } else if (ent.kind === 'shrine') {
        ctx.fillStyle = '#38bdf8';
        ctx.beginPath();
        ctx.arc(ex, ey, 4.5, 0, Math.PI * 2);
        ctx.fill();
      } else if (ent.kind === 'shelter') {
        ctx.fillStyle = '#fb923c';
        ctx.beginPath();
        ctx.arc(ex, ey, 3.2, 0, Math.PI * 2);
        ctx.fill();
      } else if (ent.kind === 'enemy') {
        ctx.fillStyle = '#ef4444';
        ctx.beginPath();
        ctx.arc(ex, ey, 2.8, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.fillStyle = '#86efac';
        ctx.fillRect(ex - 1.3, ey - 1.3, 2.6, 2.6);
      }
    }

    // Player heading indicator
    const px = half + hud.playerX * worldScale;
    const pz = half + hud.playerZ * worldScale;
    ctx.save();
    ctx.translate(px, pz);
    // yaw=PI faces -Z (up on minimap)
    ctx.rotate(-hud.playerYaw + Math.PI);
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.moveTo(0, -6);
    ctx.lineTo(4.5, 5);
    ctx.lineTo(0, 2.5);
    ctx.lineTo(-4.5, 5);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    ctx.restore();

    // Outer compass bezel
    ctx.strokeStyle = 'rgba(212, 163, 89, 0.7)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(half, half, half - 2, 0, Math.PI * 2);
    ctx.stroke();
  }, [hud.playerX, hud.playerZ, hud.playerYaw, hud.minimapEntities]);

  const activeMainQuest =
    hud.quests.find((q) => q.type === 'main' && !q.completed) ??
    hud.quests.find((q) => q.type === 'main');
  const hpPct = Math.max(0, Math.min(100, (hud.hp / hud.maxHp) * 100));
  const stamPct = Math.max(0, Math.min(100, (hud.stamina / hud.maxStamina) * 100));
  const xpPct = Math.max(0, Math.min(100, (hud.xp / hud.xpToNext) * 100));

  const updateJoystick = (clientX: number, clientY: number) => {
    const el = joyRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const maxR = rect.width * 0.38;
    let dx = clientX - cx;
    let dy = clientY - cy;
    const dist = Math.hypot(dx, dy);
    if (dist > maxR) {
      dx = (dx / dist) * maxR;
      dy = (dy / dist) * maxR;
    }
    setJoyKnob({ x: dx, y: dy });
    onTouchMove(dx / maxR, dy / maxR);
  };

  return (
    <div className="fixed inset-0 z-10 pointer-events-none flex flex-col justify-between p-2.5 sm:p-5">
      {/* Subtle low-HP vignette */}
      {hpPct <= 30 && (
        <div
          className="fixed inset-0 pointer-events-none"
          style={{
            boxShadow: 'inset 0 0 90px rgba(220, 38, 38, 0.48)'
          }}
        />
      )}

      {/* TOP ROW: Vitals (Top-Left) + Minimap & Utility Icons (Top-Right) */}
      <div className="relative z-10 flex items-start justify-between gap-2 sm:gap-3">
        {/* Top-Left Vitals & Quest Summary */}
        <div className="flex flex-col gap-1.5 sm:gap-2 w-[196px] sm:w-[316px] shrink-0">
          <div className="bg-[#111814]/88 border border-[#d4a359]/35 rounded-lg p-2 sm:p-3 shadow-lg pointer-events-auto">
            <div className="flex items-center justify-between gap-2 mb-1.5 sm:mb-2">
              <div className="flex items-center gap-1.5 sm:gap-2 min-w-0">
                <span className="font-mono-tabular text-[11px] sm:text-xs font-bold px-1.5 py-0.5 rounded bg-[#d4a359] text-[#111814] whitespace-nowrap shrink-0">
                  Cấp {hud.level}
                </span>
                <span className="text-[11px] sm:text-xs font-medium text-[#e9dec8] truncate">
                  {hud.regionName}
                </span>
              </div>
              <span className="font-mono-tabular text-[10px] sm:text-[11px] text-[#9cb0a1] whitespace-nowrap shrink-0">
                Ngày {hud.dayCount} · {formatClock(hud.timeOfDay)}
              </span>
            </div>

            {/* HP Bar */}
            <div className="space-y-1 sm:space-y-1.5">
              <div>
                <div className="flex justify-between text-[10px] sm:text-[11px] font-mono-tabular mb-0.5">
                  <span className="text-[#fca5a5] font-semibold">MÁU</span>
                  <span className="text-[#f2efe9]">
                    {hud.hp}/{hud.maxHp}
                  </span>
                </div>
                <div className="h-2 sm:h-2.5 w-full rounded bg-black/50 overflow-hidden">
                  <div
                    className="h-full bg-[#dc2626] transition-all duration-150"
                    style={{ width: `${hpPct}%` }}
                  />
                </div>
              </div>

              {/* Stamina Bar */}
              <div>
                <div className="flex justify-between text-[10px] sm:text-[11px] font-mono-tabular mb-0.5">
                  <span className="text-[#fcd34d] font-semibold">THỂ LỰC</span>
                  <span className="text-[#e7e5e4]">
                    {hud.stamina}/{hud.maxStamina}
                  </span>
                </div>
                <div className="h-1.5 sm:h-2 w-full rounded bg-black/50 overflow-hidden">
                  <div
                    className="h-full bg-[#eab308] transition-all duration-100"
                    style={{ width: `${stamPct}%` }}
                  />
                </div>
              </div>

              {/* XP Bar */}
              <div className="h-1.5 w-full rounded bg-black/50 overflow-hidden">
                <div
                  className="h-full bg-[#38bdf8] transition-all duration-200"
                  style={{ width: `${xpPct}%` }}
                />
              </div>
            </div>

            <div className="mt-1.5 sm:mt-2 pt-1 sm:pt-1.5 border-t border-white/10 flex items-center justify-between gap-2 text-[10px] sm:text-[11px] text-[#b4c2b8] font-mono-tabular">
              <span className="truncate">{hud.weaponName}</span>
              <span className="whitespace-nowrap shrink-0">{weatherLabel(hud.weather)}</span>
            </div>
          </div>

          {/* Compact Active Quest Tracker */}
          {activeMainQuest && (
            <button
              type="button"
              tabIndex={-1}
              onClick={(e) => {
                e.currentTarget.blur();
                onOpenQuests();
              }}
              className="text-left bg-[#111814]/84 hover:bg-[#19231d]/92 border border-white/12 rounded-lg px-2.5 py-1.5 sm:px-3 sm:py-2 pointer-events-auto cursor-pointer transition-colors"
            >
              <div className="text-[10px] font-mono-tabular uppercase tracking-wider text-[#d4a359] whitespace-nowrap">
                Nhiệm vụ chính · {activeMainQuest.currentCount}/{activeMainQuest.targetCount}
              </div>
              <div className="text-[11px] sm:text-xs font-medium text-[#f2efe9] truncate">
                {activeMainQuest.title}
              </div>
            </button>
          )}
        </div>

        {/* Top-Right Minimap & Utility Icon Buttons */}
        <div className="flex flex-col items-end gap-1.5 sm:gap-2 shrink-0">
          <div className="flex items-center gap-1 sm:gap-1.5 pointer-events-auto">
            <button
              type="button"
              tabIndex={-1}
              aria-label="Lưu tiến trình"
              title="Lưu tiến trình"
              onClick={(e) => {
                e.currentTarget.blur();
                onSave();
              }}
              className="w-7 h-7 sm:w-9 sm:h-9 rounded-lg bg-[#111814]/88 hover:bg-[#1e2a23] border border-white/15 flex items-center justify-center text-[#e9dec8] cursor-pointer"
            >
              <Save className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
            </button>
            <button
              type="button"
              tabIndex={-1}
              aria-label={isMuted ? 'Bật âm thanh' : 'Tắt âm thanh'}
              title={isMuted ? 'Bật âm thanh' : 'Tắt âm thanh'}
              onClick={(e) => {
                e.currentTarget.blur();
                onToggleMute();
              }}
              className="w-7 h-7 sm:w-9 sm:h-9 rounded-lg bg-[#111814]/88 hover:bg-[#1e2a23] border border-white/15 flex items-center justify-center text-[#e9dec8] cursor-pointer"
            >
              {isMuted ? (
                <VolumeX className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#f87171]" />
              ) : (
                <Volume2 className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
              )}
            </button>
            <button
              type="button"
              tabIndex={-1}
              aria-label="Cài đặt đồ họa"
              title="Cài đặt đồ họa"
              onClick={(e) => {
                e.currentTarget.blur();
                onOpenSettings();
              }}
              className="w-7 h-7 sm:w-9 sm:h-9 rounded-lg bg-[#111814]/88 hover:bg-[#1e2a23] border border-white/15 flex items-center justify-center text-[#e9dec8] cursor-pointer"
            >
              <SlidersHorizontal className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
            </button>
            <button
              type="button"
              tabIndex={-1}
              aria-label="Tạm dừng"
              title="Tạm dừng (Esc)"
              onClick={(e) => {
                e.currentTarget.blur();
                onPause();
              }}
              className="w-7 h-7 sm:w-9 sm:h-9 rounded-lg bg-[#111814]/88 hover:bg-[#1e2a23] border border-[#d4a359]/45 flex items-center justify-center text-[#d4a359] cursor-pointer"
            >
              <Pause className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
            </button>
          </div>

          <div className="relative flex flex-col items-center">
            <canvas
              ref={minimapRef}
              width={116}
              height={116}
              className="w-[72px] h-[72px] sm:w-[116px] sm:h-[116px] rounded-full shadow-lg"
            />
            <span className="mt-1 text-[10px] font-mono-tabular text-[#b8c4bc] bg-[#111814]/80 px-1.5 sm:px-2 py-0.5 rounded">
              {hud.fps} FPS
            </span>
          </div>
        </div>
      </div>

      {/* CENTER INTERACTION PROMPT & TOAST (Unobtrusive) */}
      <div className="fixed left-1/2 top-[60%] -translate-x-1/2 z-20 flex flex-col items-center gap-2 pointer-events-none">
        {hud.interactPrompt && (
          <button
            type="button"
            tabIndex={-1}
            onClick={(e) => {
              e.currentTarget.blur();
              onInteract();
            }}
            className="pointer-events-auto px-4 py-2 rounded-lg bg-[#141f18]/92 border border-[#d4a359] text-[#f7f4ed] text-xs sm:text-sm font-semibold shadow-lg cursor-pointer whitespace-nowrap"
          >
            {hud.interactPrompt}
          </button>
        )}

        {hud.statusToast && (
          <div
            role="status"
            className="px-3.5 py-1.5 rounded-lg bg-[#111814]/90 border border-white/15 text-xs sm:text-sm text-[#e9dec8] shadow whitespace-nowrap"
          >
            {hud.statusToast}
          </div>
        )}
      </div>

      {/* TOUCH CONTROLS OVERLAY (for Mobile / Android or when enabled) */}
      {showTouchControls ? (
        <>
          {/* Right-side touch look pad kept clear of top HUD & bottom action clusters */}
          <div
            className="fixed right-0 top-36 bottom-44 w-[48%] pointer-events-auto z-0"
            onPointerDown={(e) => {
              if (lookActiveId.current !== null) return;
              lookActiveId.current = e.pointerId;
              lookLastPos.current = { x: e.clientX, y: e.clientY };
              e.currentTarget.setPointerCapture(e.pointerId);
            }}
            onPointerMove={(e) => {
              if (lookActiveId.current !== e.pointerId) return;
              const dx = e.clientX - lookLastPos.current.x;
              const dy = e.clientY - lookLastPos.current.y;
              lookLastPos.current = { x: e.clientX, y: e.clientY };
              onTouchLook(dx, dy);
            }}
            onPointerUp={(e) => {
              if (lookActiveId.current === e.pointerId) {
                lookActiveId.current = null;
              }
            }}
            onPointerCancel={() => {
              lookActiveId.current = null;
            }}
          />

          {/* Bottom-Left Virtual Thumbstick */}
          <div
            ref={joyRef}
            aria-label="Cần điều khiển di chuyển"
            className="fixed bottom-3 left-3 z-20 w-24 h-24 rounded-full bg-[#111814]/75 border-2 border-[#d4a359]/55 pointer-events-auto touch-none flex items-center justify-center shadow-lg"
            onPointerDown={(e) => {
              joyActiveId.current = e.pointerId;
              e.currentTarget.setPointerCapture(e.pointerId);
              updateJoystick(e.clientX, e.clientY);
            }}
            onPointerMove={(e) => {
              if (joyActiveId.current !== e.pointerId) return;
              updateJoystick(e.clientX, e.clientY);
            }}
            onPointerUp={(e) => {
              if (joyActiveId.current !== e.pointerId) return;
              joyActiveId.current = null;
              setJoyKnob({ x: 0, y: 0 });
              onTouchMove(0, 0);
            }}
            onPointerCancel={() => {
              joyActiveId.current = null;
              setJoyKnob({ x: 0, y: 0 });
              onTouchMove(0, 0);
            }}
          >
            <div
              className="w-10 h-10 rounded-full bg-[#d4a359]/90 border border-white/40 shadow"
              style={{
                transform: `translate(${joyKnob.x}px, ${joyKnob.y}px)`
              }}
            />
          </div>

          {/* Bottom-Right Compact Mobile Utilities + Tactile Action Grid */}
          <div className="fixed bottom-3 right-3 z-20 flex flex-col items-end gap-1.5 pointer-events-auto">
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                aria-label="Hồi máu"
                onClick={onUsePotion}
                className="h-8 px-2 rounded-lg bg-[#17231b]/90 border border-white/15 text-[11px] font-medium text-[#e9dec8] inline-flex items-center gap-1"
              >
                <Heart className="w-3 h-3 text-[#f87171]" />
                <span>{hud.inventory.potion}</span>
              </button>
              <button
                type="button"
                aria-label="Dựng lều"
                onClick={onBuildShelter}
                className="h-8 px-2 rounded-lg bg-[#1e1b14]/90 border border-[#d4a359]/45 text-[11px] font-medium text-[#fde68a] inline-flex items-center gap-1"
              >
                <Flame className="w-3 h-3 text-[#fb923c]" />
                <span>Lều</span>
              </button>
              <button
                type="button"
                aria-label="Mở túi đồ"
                onClick={onOpenInventory}
                className="h-8 px-2 rounded-lg bg-[#17211b]/90 border border-white/15 text-[11px] font-medium text-[#f2efe9] inline-flex items-center gap-1"
              >
                <Backpack className="w-3 h-3 text-[#d4a359]" />
                <span>Túi</span>
              </button>
              <button
                type="button"
                aria-label="Mở nhiệm vụ"
                onClick={onOpenQuests}
                className="h-8 px-2 rounded-lg bg-[#17211b]/90 border border-white/15 text-[11px] font-medium text-[#f2efe9] inline-flex items-center gap-1"
              >
                <ScrollText className="w-3 h-3 text-[#38bdf8]" />
                <span>NV</span>
              </button>
            </div>

            <div className="grid grid-cols-3 gap-1.5">
              <button
                type="button"
                onClick={onToggleCrouch}
                className={`h-10 px-2.5 rounded-lg border text-xs font-semibold ${
                  hud.isCrouching
                    ? 'bg-[#d4a359] text-[#111814] border-[#d4a359]'
                    : 'bg-[#111814]/88 text-[#f2efe9] border-white/20'
                }`}
              >
                Ngồi
              </button>
              <button
                type="button"
                onPointerDown={() => onTouchSprint(true)}
                onPointerUp={() => onTouchSprint(false)}
                onPointerCancel={() => onTouchSprint(false)}
                className="h-10 px-2.5 rounded-lg bg-[#111814]/88 border border-white/20 text-xs font-semibold text-[#f2efe9]"
              >
                Chạy
              </button>
              <button
                type="button"
                onClick={onJump}
                className="h-10 px-2.5 rounded-lg bg-[#111814]/88 border border-white/20 text-xs font-semibold text-[#f2efe9]"
              >
                Nhảy
              </button>
              <button
                type="button"
                onClick={onInteract}
                className="h-10 px-2.5 rounded-lg bg-[#1b2e22]/92 border border-[#4ade80]/50 text-xs font-semibold text-[#bbf7d0]"
              >
                Nhặt
              </button>
              <button
                type="button"
                onClick={onAttack}
                className="col-span-2 h-10 px-3 rounded-lg bg-[#b91c1c]/92 border border-[#fca5a5]/50 text-xs font-bold text-white"
              >
                Tấn công
              </button>
            </div>
          </div>
        </>
      ) : (
        /* BOTTOM ACTION DOCK (Desktop) */
        <div className="flex justify-center">
          <div className="flex flex-wrap items-center justify-center gap-1.5 sm:gap-2 bg-[#111814]/90 border border-white/12 rounded-xl px-2.5 py-2 shadow-xl pointer-events-auto">
            <button
              type="button"
              tabIndex={-1}
              onClick={(e) => {
                e.currentTarget.blur();
                onAttack();
              }}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#231917] hover:bg-[#352320] border border-[#ef4444]/40 text-xs font-medium text-[#fecaca] cursor-pointer whitespace-nowrap"
            >
              <Swords className="w-3.5 h-3.5" />
              <span>Đánh [F]</span>
            </button>

            <button
              type="button"
              tabIndex={-1}
              onClick={(e) => {
                e.currentTarget.blur();
                onUsePotion();
              }}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#17231b] hover:bg-[#203327] border border-white/15 text-xs font-medium text-[#e9dec8] cursor-pointer whitespace-nowrap"
            >
              <Heart className="w-3.5 h-3.5 text-[#f87171]" />
              <span>Hồi máu ({hud.inventory.potion}) [H]</span>
            </button>

            <button
              type="button"
              tabIndex={-1}
              onClick={(e) => {
                e.currentTarget.blur();
                onBuildShelter();
              }}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#1e1b14] hover:bg-[#2d271c] border border-[#d4a359]/45 text-xs font-medium text-[#fde68a] cursor-pointer whitespace-nowrap"
            >
              <Flame className="w-3.5 h-3.5 text-[#fb923c]" />
              <span>Dựng lều [B]</span>
            </button>

            <button
              type="button"
              tabIndex={-1}
              onClick={(e) => {
                e.currentTarget.blur();
                onOpenInventory();
              }}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#17211b] hover:bg-[#223228] border border-white/15 text-xs font-medium text-[#f2efe9] cursor-pointer whitespace-nowrap"
            >
              <Backpack className="w-3.5 h-3.5 text-[#d4a359]" />
              <span>Túi đồ & Chế tạo [I]</span>
            </button>

            <button
              type="button"
              tabIndex={-1}
              onClick={(e) => {
                e.currentTarget.blur();
                onOpenQuests();
              }}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#17211b] hover:bg-[#223228] border border-white/15 text-xs font-medium text-[#f2efe9] cursor-pointer whitespace-nowrap"
            >
              <ScrollText className="w-3.5 h-3.5 text-[#38bdf8]" />
              <span>Nhiệm vụ [Q]</span>
            </button>

            <button
              type="button"
              tabIndex={-1}
              onClick={(e) => {
                e.currentTarget.blur();
                onToggleCrouch();
              }}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-xs font-medium cursor-pointer whitespace-nowrap ${
                hud.isCrouching
                  ? 'bg-[#d4a359] text-[#111814] border-[#d4a359]'
                  : 'bg-[#17211b] hover:bg-[#223228] text-[#b4c2b8] border-white/15'
              }`}
            >
              <Compass className="w-3.5 h-3.5" />
              <span>{hud.isCrouching ? 'Đang ngồi [C]' : 'Ngồi [C]'}</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
