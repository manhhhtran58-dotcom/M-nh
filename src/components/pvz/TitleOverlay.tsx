import { PLANT_CONFIGS, PLANT_ORDER } from '../../pvz/constants';
import { PlantFoodLeafIcon, PlantIcon } from './PlantSvgIcons';

interface TitleOverlayProps {
  onStart: () => void;
}

export function TitleOverlay({ onStart }: TitleOverlayProps) {
  return (
    <div className="fixed inset-0 z-20 flex flex-col justify-between px-6 py-8 md:px-14 md:py-10 bg-[linear-gradient(105deg,rgba(10,24,14,0.92)_0%,rgba(14,33,19,0.78)_52%,rgba(14,33,19,0.38)_100%)]">
      {/* Top Safe Emblem */}
      <div className="flex items-center gap-3">
        <svg viewBox="0 0 42 42" className="w-10 h-10 shrink-0" aria-hidden="true">
          <rect x="2" y="2" width="38" height="38" rx="10" fill="#1b4328" stroke="#fde047" strokeWidth="2" />
          <path
            d="M11 28C11 18 18 11 30 11C30 23 23 30 14 30C12.5 30 11.5 29.2 11 28Z"
            fill="#22c55e"
            stroke="#fef08a"
            strokeWidth="1.6"
          />
          <path d="M27 7L28 10L31 11L28 12L27 15L26 12L23 11L26 10Z" fill="#fef08a" />
        </svg>
        <span className="font-display text-lg font-bold tracking-tight text-amber-100">
          Vườn Bảo Vệ · Plant Food
        </span>
      </div>

      {/* Main Focal Title & Skill Legend */}
      <div className="max-w-3xl my-auto">
        <h1 className="font-display text-4xl sm:text-5xl md:text-6xl font-extrabold tracking-tight text-[#f7faf3] leading-[1.06] text-balance">
          Thức Ăn Cho Cây &amp; Kỹ Năng Lấp Lánh
        </h1>

        <p className="mt-4 max-w-xl text-base sm:text-lg text-emerald-100/90 leading-relaxed">
          Trồng 5 loài cây phòng thủ, thu thập Mặt Trời và click trực tiếp vào từng cây để truyền{' '}
          <span className="font-semibold text-amber-300">Plant Food</span> — kích hoạt chiêu thức đặc biệt kèm mưa sao lấp lánh.
        </p>

        {/* Plant Food Skill Grid (clean unboxed border cards, no pills) */}
        <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5">
          {PLANT_ORDER.map((type) => {
            const cfg = PLANT_CONFIGS[type];
            return (
              <div
                key={type}
                className="flex sm:flex-col items-center sm:items-start gap-2 rounded-xl bg-[#102717]/92 border border-emerald-400/25 p-3"
              >
                <div className="flex items-center gap-2 shrink-0">
                  <PlantIcon type={type} className="w-7 h-7 shrink-0" />
                  <span className="text-xs font-bold text-white whitespace-nowrap">{cfg.shortName}</span>
                </div>
                <div className="min-w-0">
                  <div className="text-xs font-semibold text-amber-300">
                    ✦ {cfg.plantFoodSkillName}
                  </div>
                  <div className="text-[11px] text-emerald-100/80 leading-snug mt-0.5">
                    {cfg.plantFoodSkillDesc}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Primary Start CTA */}
        <div className="mt-7 flex flex-wrap items-center gap-4">
          <button
            type="button"
            data-start="true"
            onClick={onStart}
            className="inline-flex items-center gap-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 active:scale-[0.98] text-[#142616] font-display font-bold text-lg px-7 py-3.5 shadow-[0_6px_0_#b45309] transition-transform cursor-pointer whitespace-nowrap shrink-0"
          >
            <PlantFoodLeafIcon className="w-6 h-6" />
            Bắt đầu bảo vệ khu vườn
          </button>
        </div>
      </div>

      {/* Single flat bottom control hint */}
      <div className="text-xs sm:text-sm text-emerald-200/80 font-medium">
        Phím 1–5 chọn cây · Click vào cây bất kỳ (hoặc phím F) để dùng Plant Food · X dùng xẻng · P tạm dừng
      </div>
    </div>
  );
}
