import { PLANT_CONFIGS, PLANT_ORDER } from '../../pvz/constants';
import { HudSnapshot, PlantType } from '../../pvz/types';
import { PlantFoodLeafIcon, PlantIcon, SunIcon } from './PlantSvgIcons';

interface GameHudProps {
  hud: HudSnapshot;
  onSelectSeed: (type: PlantType) => void;
  onTogglePlantFood: () => void;
  onToggleShovel: () => void;
  onToggleMute: () => void;
  onPause: () => void;
  onRestart: () => void;
}

export function GameHud({
  hud,
  onSelectSeed,
  onTogglePlantFood,
  onToggleShovel,
  onToggleMute,
  onPause,
  onRestart,
}: GameHudProps) {
  const isPlantFoodArmed = hud.toolMode === 'plant_food';
  const isShovelArmed = hud.toolMode === 'shovel';

  return (
    <div className="fixed inset-0 z-10 pointer-events-none flex flex-col justify-between p-2.5 sm:p-3">
      {/* Unified Top Perimeter Dock */}
      <header className="pointer-events-auto mx-auto w-full max-w-[1400px] rounded-2xl bg-[#2c1e14]/95 border-2 border-[#6b4c32] shadow-[0_6px_20px_rgba(0,0,0,0.45)] px-2 sm:px-2.5 py-1.5 flex flex-wrap md:flex-nowrap items-center justify-between gap-1.5 sm:gap-2">
        {/* Left Cluster: Sun Counter + Plant Food Gauge */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          {/* Sun Bank */}
          <div
            className="flex items-center gap-1.5 rounded-xl bg-[#1b120b] border border-amber-500/40 px-2 sm:px-2.5 py-1"
            aria-label={`Mặt trời hiện có: ${Math.round(hud.sun)}`}
          >
            <SunIcon className="w-4 h-4 sm:w-5 sm:h-5 shrink-0" />
            <div className="leading-none">
              <div className="hidden sm:block text-[9px] font-semibold uppercase tracking-wider text-amber-200/75">
                Mặt Trời
              </div>
              <div
                data-testid="sun-count"
                className="font-mono-tabular text-sm sm:text-base font-bold text-amber-300"
              >
                {Math.round(hud.sun)}
              </div>
            </div>
          </div>

          {/* Plant Food Interactive Slot */}
          <button
            type="button"
            data-testid="plant-food-button"
            onClick={(e) => {
              e.currentTarget.blur();
              onTogglePlantFood();
            }}
            className={`flex items-center gap-1.5 rounded-xl border-2 px-2 sm:px-2.5 py-1 transition-transform cursor-pointer whitespace-nowrap shrink-0 ${
              isPlantFoodArmed
                ? 'bg-emerald-700 border-amber-300 shadow-[0_0_0_2px_rgba(253,224,71,0.45)] scale-[1.03]'
                : hud.plantFood > 0
                  ? 'bg-[#13331d] border-emerald-400/60 hover:border-amber-300'
                  : 'bg-[#1a1816] border-stone-600/60 opacity-75'
            }`}
            aria-label={`Chọn Plant Food (phím F), còn ${hud.plantFood} trên ${hud.maxPlantFood}`}
          >
            <PlantFoodLeafIcon className="w-4 h-4 sm:w-5 sm:h-5 shrink-0" />
            <div className="text-left leading-none">
              <div className="flex items-center gap-1 text-[9px] font-bold uppercase tracking-wider text-emerald-200">
                <span>Plant Food</span>
                <span className="hidden sm:inline text-amber-300">[F]</span>
              </div>
              <div className="mt-1 flex items-center gap-0.5 sm:gap-1">
                {Array.from({ length: hud.maxPlantFood }).map((_, i) => (
                  <span
                    key={i}
                    className={`inline-block w-1.5 h-1.5 sm:w-2 sm:h-2 rounded-sm border ${
                      i < hud.plantFood
                        ? 'bg-emerald-400 border-amber-200'
                        : 'bg-black/40 border-emerald-900'
                    }`}
                  />
                ))}
                <span
                  data-testid="plant-food-count"
                  className="ml-0.5 font-mono-tabular text-[11px] sm:text-xs font-bold text-amber-200"
                >
                  {hud.plantFood}/{hud.maxPlantFood}
                </span>
              </div>
            </div>
          </button>
        </div>

        {/* Center Cluster: 5 Seed Cards + Shovel */}
        <div className="order-3 md:order-2 w-full md:w-auto grid grid-cols-6 md:flex items-center gap-1 py-0.5">
          {PLANT_ORDER.map((type) => {
            const cfg = PLANT_CONFIGS[type];
            const cd = hud.seedCooldowns[type] || 0;
            const canAfford = hud.sun >= cfg.cost;
            const isSelected = hud.selectedSeed === type;
            const disabled = cd > 0 || !canAfford;

            return (
              <button
                key={type}
                type="button"
                data-testid={`seed-${type}`}
                onClick={(e) => {
                  e.currentTarget.blur();
                  onSelectSeed(type);
                }}
                className={`relative flex items-center justify-center md:justify-start gap-1 sm:gap-1.5 rounded-xl border-2 px-1 sm:px-2 py-1 transition-transform cursor-pointer whitespace-nowrap shrink-0 ${
                  isSelected
                    ? 'bg-[#3b5224] border-amber-300 -translate-y-0.5'
                    : disabled
                      ? 'bg-[#211913] border-[#4b3828] opacity-60'
                      : 'bg-[#36261a] border-[#78573b] hover:border-amber-300/80'
                }`}
                aria-label={`Trồng ${cfg.name} (${cfg.cost} Mặt trời, phím ${cfg.hotkey})`}
              >
                <PlantIcon type={type} className="w-5 h-5 sm:w-6 sm:h-6 shrink-0" />
                <div className="text-left leading-tight">
                  <div className="hidden sm:flex text-[11px] font-bold text-[#f8faf5] items-center gap-1">
                    <span className="hidden md:inline">{cfg.shortName}</span>
                    <span className="text-[10px] font-mono-tabular text-amber-200/70">
                      [{cfg.hotkey}]
                    </span>
                  </div>
                  <div className="text-[10px] sm:text-[11px] font-mono-tabular font-bold text-amber-300">
                    {cfg.cost}
                  </div>
                </div>

                {cd > 0 && (
                  <div className="absolute inset-0 rounded-[10px] bg-black/65 flex items-center justify-center font-mono-tabular text-xs font-bold text-white">
                    {cd.toFixed(1)}s
                  </div>
                )}
              </button>
            );
          })}

          <button
            type="button"
            data-testid="shovel-button"
            onClick={(e) => {
              e.currentTarget.blur();
              onToggleShovel();
            }}
            className={`flex items-center justify-center gap-1 rounded-xl border-2 px-1.5 sm:px-2 py-1.5 text-xs font-bold transition-transform cursor-pointer whitespace-nowrap shrink-0 ${
              isShovelArmed
                ? 'bg-red-900/90 border-red-300 text-white'
                : 'bg-[#241a12] border-[#6b4c32] text-stone-200 hover:border-red-300/80'
            }`}
            aria-label="Xẻng đào cây (phím X)"
          >
            <svg viewBox="0 0 24 24" className="w-4 h-4 shrink-0" aria-hidden="true">
              <path d="M14.5 4.5L19.5 9.5L16 13L11 8Z" fill="#cbd5e1" stroke="#334155" strokeWidth="1.4" />
              <path d="M13 10L5 18" stroke="#d97706" strokeWidth="2.6" strokeLinecap="round" />
            </svg>
            <span className="hidden lg:inline">Xẻng</span>
            <span className="hidden sm:inline text-[10px] font-mono-tabular text-amber-200/75">[X]</span>
          </button>
        </div>

        {/* Right Cluster: Wave + Score + Utility Buttons */}
        <div className="order-2 md:order-3 flex items-center gap-1.5 sm:gap-2 shrink-0 ml-auto md:ml-0">
          <div className="hidden md:block text-right leading-tight">
            <div className="text-xs font-bold text-amber-200 font-mono-tabular">
              Đợt {hud.wave}/{hud.totalWaves} · {Math.round(hud.score)} đ
            </div>
            <div className="mt-1 w-28 h-1.5 rounded-full bg-black/45 overflow-hidden border border-white/10">
              <div
                className="h-full bg-emerald-400 transition-all duration-200"
                style={{ width: `${Math.round(hud.waveProgress * 100)}%` }}
              />
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              tabIndex={-1}
              onClick={(e) => {
                e.currentTarget.blur();
                onToggleMute();
              }}
              aria-label={hud.muted ? 'Bật âm thanh (phím M)' : 'Tắt âm thanh (phím M)'}
              className="w-9 h-9 rounded-xl bg-[#1b120b] border border-[#6b4c32] hover:border-amber-300 flex items-center justify-center text-amber-100 cursor-pointer"
            >
              {hud.muted ? (
                <svg viewBox="0 0 24 24" className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M11 5L6 9H2v6h4l5 4V5z" />
                  <line x1="22" y1="9" x2="16" y2="15" />
                  <line x1="16" y1="9" x2="22" y2="15" />
                </svg>
              ) : (
                <svg viewBox="0 0 24 24" className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M11 5L6 9H2v6h4l5 4V5z" />
                  <path d="M15.5 8.5a5 5 0 0 1 0 7" />
                  <path d="M19 5a9 9 0 0 1 0 14" />
                </svg>
              )}
            </button>

            <button
              type="button"
              tabIndex={-1}
              data-testid="pause-button"
              onClick={(e) => {
                e.currentTarget.blur();
                onPause();
              }}
              aria-label="Tạm dừng trò chơi (phím P)"
              className="w-9 h-9 rounded-xl bg-[#1b120b] border border-[#6b4c32] hover:border-amber-300 flex items-center justify-center text-amber-100 cursor-pointer"
            >
              <svg viewBox="0 0 24 24" className="w-4 h-4" fill="currentColor">
                <rect x="6" y="5" width="4" height="14" rx="1" />
                <rect x="14" y="5" width="4" height="14" rx="1" />
              </svg>
            </button>

            <button
              type="button"
              tabIndex={-1}
              data-testid="restart-button"
              onClick={(e) => {
                e.currentTarget.blur();
                onRestart();
              }}
              aria-label="Chơi lại từ đầu (phím R)"
              className="w-9 h-9 rounded-xl bg-[#1b120b] border border-[#6b4c32] hover:border-amber-300 flex items-center justify-center text-amber-100 cursor-pointer"
            >
              <svg viewBox="0 0 24 24" className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M3 12a9 9 0 1 0 3-6.7L3 8" />
                <path d="M3 3v5h5" />
              </svg>
            </button>
          </div>
        </div>
      </header>

      {/* Bottom Whisper Bar: Plant Hover Skill Preview or Live Status */}
      <div className="mx-auto flex items-center justify-between w-full max-w-[1380px] gap-4">
        {hud.hoveredPlant ? (
          <div
            data-testid="plant-hover-tooltip"
            className="rounded-xl bg-[#102416]/95 border border-emerald-400/50 px-3.5 py-2 shadow-lg flex items-center gap-3"
          >
            <PlantIcon type={hud.hoveredPlant.type} className="w-7 h-7 shrink-0" />
            <div className="leading-tight">
              <div className="text-xs font-bold text-white flex items-center gap-2">
                <span>{hud.hoveredPlant.name}</span>
                <span className="font-mono-tabular text-emerald-300">
                  HP {hud.hoveredPlant.hp}/{hud.hoveredPlant.maxHp}
                  {hud.hoveredPlant.diamondArmor > 0 ? ` · Giáp +${hud.hoveredPlant.diamondArmor}` : ''}
                </span>
              </div>
              <div className="text-[11px] text-amber-300 mt-0.5">
                {hud.hoveredPlant.isActivating
                  ? `✦ Đang thi triển: ${hud.hoveredPlant.skillName}!`
                  : hud.plantFood > 0
                    ? `Click để dùng Plant Food: ${hud.hoveredPlant.skillName} — ${hud.hoveredPlant.skillDesc}`
                    : `Kỹ năng Plant Food: ${hud.hoveredPlant.skillName} (cần thêm Plant Food)`}
              </div>
            </div>
          </div>
        ) : hud.statusMessage ? (
          <div
            data-testid="status-message"
            className="rounded-xl bg-[#142718]/92 border border-amber-400/35 px-3.5 py-1.5 text-xs font-medium text-amber-100"
          >
            {hud.statusMessage}
          </div>
        ) : (
          <div />
        )}

        {hud.lastTriggeredSkill && (
          <div
            data-testid="last-skill-readout"
            className="hidden sm:flex items-center gap-2 rounded-xl bg-[#142718]/90 border border-emerald-400/30 px-3 py-1.5 text-xs text-emerald-100"
          >
            <span className="text-amber-300 font-bold">✦</span>
            <span>
              Kỹ năng gần nhất: <strong className="text-white">{hud.lastTriggeredSkill.plantName}</strong> ·{' '}
              <span className="text-amber-300 font-semibold">{hud.lastTriggeredSkill.skillName}</span>
            </span>
          </div>
        )}
      </div>
    </div>
  );
}
