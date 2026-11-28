import React from 'react';
import { DOCUMENTARY_ACTS, DocumentaryAct } from '../video/timeline';
import { DOCUMENTARY_IMAGES } from '../video/imageAssets';

interface Props {
  currentTime: number;
  onSelectAct: (act: DocumentaryAct) => void;
}

export const ChapterNavigator: React.FC<Props> = ({
  currentTime,
  onSelectAct
}) => {
  return (
    <section
      id="chapters-section"
      aria-label="5 Hồi ký phim tài liệu"
      className="w-full bg-[#141210] border border-stone-800 rounded-xl p-6 space-y-5"
    >
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 border-b border-stone-800/80 pb-4">
        <div>
          <h2 className="font-display text-xl sm:text-2xl font-bold text-[#f5f0e6]">
            Cấu Trúc 5 Hồi Ký (Tổng Thời Lượng 10:00)
          </h2>
          <p className="text-xs sm:text-sm text-stone-400 mt-1">
            Chọn từng hồi để chuyển cảnh trực tiếp trên khung hình tài liệu
          </p>
        </div>
        <span className="text-xs font-mono-tabular text-stone-400">
          5 hồi · 15 cảnh · 600 giây
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        {DOCUMENTARY_ACTS.map((act) => {
          const isCurrent =
            currentTime >= act.startTime &&
            (act.actNumber === 5
              ? currentTime <= act.endTime
              : currentTime < act.endTime);
          const isPast = currentTime >= act.endTime && act.actNumber < 5;
          const imgUrl = DOCUMENTARY_IMAGES[act.imageKey];

          return (
            <button
              key={act.id}
              type="button"
              onClick={() => onSelectAct(act)}
              aria-current={isCurrent ? 'step' : undefined}
              className={`group text-left rounded-lg overflow-hidden border transition-colors flex flex-col cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 ${
                isCurrent
                  ? 'border-amber-600 bg-stone-900/90'
                  : 'border-stone-800 bg-[#0e0d0c]/60 hover:border-stone-700 hover:bg-stone-900/50'
              }`}
            >
              <div className="relative aspect-video w-full overflow-hidden bg-stone-950">
                <img
                  src={imgUrl}
                  alt={act.titleVi}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/15 to-transparent" />
                <div className="absolute bottom-2 left-2.5 right-2.5 flex items-center justify-between text-[11px] font-mono-tabular text-stone-200">
                  <span>Hồi {act.actNumber}</span>
                  <span>{act.timeRange}</span>
                </div>
              </div>

              <div className="p-3.5 flex-1 flex flex-col justify-between gap-3">
                <div className="space-y-1.5">
                  <div className="text-[11px] font-mono-tabular text-stone-400">
                    {act.historicalDate}
                  </div>
                  <h3
                    className={`text-sm font-semibold leading-snug line-clamp-2 ${
                      isCurrent ? 'text-amber-400' : 'text-[#f5f0e6]'
                    }`}
                  >
                    {act.titleVi}
                  </h3>
                  <p className="text-xs text-stone-400 line-clamp-2 leading-relaxed">
                    {act.synopsisVi}
                  </p>
                </div>

                <div className="pt-2 border-t border-stone-800/80 flex items-center justify-between text-[11px] font-mono-tabular">
                  <span className="text-stone-500">
                    {act.endTime - act.startTime} giây
                  </span>
                  <span
                    className={
                      isCurrent
                        ? 'text-amber-400 font-semibold'
                        : isPast
                        ? 'text-stone-400'
                        : 'text-stone-400 group-hover:text-amber-400'
                    }
                  >
                    {isCurrent ? 'Đang phát' : isPast ? 'Đã qua' : 'Xem hồi'}
                  </span>
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
};
