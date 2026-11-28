import { HudSnapshot } from '../../pvz/types';
import { PlantFoodLeafIcon } from './PlantSvgIcons';

interface StatusModalProps {
  hud: HudSnapshot;
  onResume: () => void;
  onRestart: () => void;
  onTitle: () => void;
}

export function StatusModal({ hud, onResume, onRestart, onTitle }: StatusModalProps) {
  if (hud.phase !== 'paused' && hud.phase !== 'victory' && hud.phase !== 'defeat') {
    return null;
  }

  const isPaused = hud.phase === 'paused';
  const isVictory = hud.phase === 'victory';

  const heading = isPaused
    ? 'Tạm dừng khu vườn'
    : isVictory
      ? 'Chiến thắng! Khu vườn an toàn'
      : 'Zombie đã vượt qua hàng rào';

  const subtitle = isPaused
    ? 'Bạn có thể tiếp tục trận đấu hoặc bắt đầu lại từ đầu.'
    : isVictory
      ? 'Toàn bộ các đợt Zombie đã bị đẩy lùi nhờ sức mạnh Plant Food!'
      : 'Hãy trồng thêm Hạt Óc Chó và tận dụng Plant Food đúng lúc ở đợt tới.';

  return (
    <div
      className="fixed inset-0 z-30 flex items-center justify-center bg-black/65 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="status-modal-title"
    >
      <div className="w-full max-w-md rounded-2xl bg-[#152a1b] border-2 border-amber-400/50 shadow-[0_18px_48px_rgba(0,0,0,0.65)] p-6 text-center">
        <div className="mx-auto w-12 h-12 rounded-xl bg-emerald-900/80 border border-emerald-400/40 flex items-center justify-center mb-3">
          <PlantFoodLeafIcon className="w-7 h-7" />
        </div>

        <h2
          id="status-modal-title"
          className="font-display text-2xl font-extrabold text-white"
        >
          {heading}
        </h2>
        <p className="mt-1.5 text-sm text-emerald-100/80">{subtitle}</p>

        {/* Tabular-nums summary metrics */}
        <div className="mt-5 grid grid-cols-3 gap-2.5 text-left">
          <div className="rounded-xl bg-[#0e1e13] border border-white/10 p-3">
            <div className="text-[11px] text-emerald-200/70">Đợt sóng</div>
            <div className="font-mono-tabular text-lg font-bold text-white">
              {hud.wave}/{hud.totalWaves}
            </div>
          </div>
          <div className="rounded-xl bg-[#0e1e13] border border-white/10 p-3">
            <div className="text-[11px] text-emerald-200/70">Plant Food dùng</div>
            <div className="font-mono-tabular text-lg font-bold text-emerald-300">
              {hud.plantFoodUsed}
            </div>
          </div>
          <div className="rounded-xl bg-[#0e1e13] border border-white/10 p-3">
            <div className="text-[11px] text-emerald-200/70">Điểm số</div>
            <div className="font-mono-tabular text-lg font-bold text-amber-300">
              {Math.round(hud.score)}
            </div>
          </div>
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          {isPaused && (
            <button
              type="button"
              onClick={onResume}
              className="rounded-xl bg-emerald-500 hover:bg-emerald-400 text-[#091c0e] font-bold text-sm px-5 py-2.5 cursor-pointer whitespace-nowrap"
            >
              Tiếp tục
            </button>
          )}
          <button
            type="button"
            data-start="true"
            onClick={onRestart}
            className="rounded-xl bg-amber-400 hover:bg-amber-300 text-[#142616] font-bold text-sm px-5 py-2.5 cursor-pointer whitespace-nowrap"
          >
            {isPaused ? 'Chơi lại' : 'Chơi lại ngay'}
          </button>
          <button
            type="button"
            onClick={onTitle}
            className="rounded-xl bg-[#1f3b26] hover:bg-[#294d32] border border-emerald-400/30 text-emerald-100 font-semibold text-sm px-4 py-2.5 cursor-pointer whitespace-nowrap"
          >
            Màn hình chính
          </button>
        </div>
      </div>
    </div>
  );
}
