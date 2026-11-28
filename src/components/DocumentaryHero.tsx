import React from 'react';
import { Play, BookOpen } from 'lucide-react';
import { DOCUMENTARY_IMAGES } from '../video/imageAssets';
import { DOCUMENTARY_ACTS, DocumentaryAct } from '../video/timeline';

interface Props {
  onStartDocumentary: () => void;
  onSelectAct: (act: DocumentaryAct) => void;
  onOpenArchive: () => void;
}

export const DocumentaryHero: React.FC<Props> = ({
  onStartDocumentary,
  onSelectAct,
  onOpenArchive
}) => {
  return (
    <section
      aria-label="Giới thiệu phim tài liệu"
      className="relative w-full rounded-2xl overflow-hidden border border-stone-800 bg-[#141210]"
    >
      {/* Background Archival Artwork with measured contrast scrim */}
      <div className="relative grid grid-cols-1 lg:grid-cols-12 items-stretch">
        <div className="lg:col-span-7 p-6 md:p-9 flex flex-col justify-between space-y-6 relative z-10">
          <div className="space-y-4">
            {/* Unboxed archival metadata */}
            <div className="flex flex-wrap items-center gap-2 text-xs font-mono-tabular uppercase tracking-widest text-stone-400">
              <span>Phim tài liệu lịch sử</span>
              <span aria-hidden="true">·</span>
              <span>Tháng 3 – Tháng 8, 1945</span>
              <span aria-hidden="true">·</span>
              <span>Thời lượng 10:00</span>
            </div>

            <h1 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-[#f5f0e6] leading-[1.12] [text-wrap:balance]">
              Nạn Đói Năm Ất Dậu 1945: Ký Ức Hai Triệu Sinh Linh
            </h1>

            <p className="text-sm sm:text-base text-stone-300 max-w-2xl leading-relaxed">
              Tác phẩm phim tài liệu dài 10 phút tái hiện một trong những bi kịch lớn nhất trong lịch sử dân tộc Việt Nam — từ trận vỡ đê mùa đông 1944, chính sách nhổ lúa trồng đay, đến tình người trong hũ gạo cứu đói và khát vọng độc lập mùa thu 1945, kèm giọng đọc AI truyền cảm tự nhiên.
            </p>
          </div>

          <div className="space-y-6">
            {/* Primary & Secondary Actions */}
            <div className="flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={onStartDocumentary}
                className="inline-flex items-center gap-2.5 px-6 py-3 rounded-lg bg-amber-700 hover:bg-amber-600 text-[#f5f0e6] font-semibold text-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500"
              >
                <Play className="w-4 h-4 fill-current" />
                <span>Phát phim tài liệu (10:00)</span>
              </button>

              <button
                type="button"
                onClick={onOpenArchive}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-lg bg-stone-900 hover:bg-stone-800 text-stone-200 font-medium text-sm border border-stone-700 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500"
              >
                <BookOpen className="w-4 h-4 text-amber-500" />
                <span>Đọc tư liệu lịch sử</span>
              </button>
            </div>

            {/* Quiet Chapter Index Links */}
            <div className="pt-5 border-t border-stone-800/90 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs">
              <span className="font-mono-tabular uppercase tracking-wider text-stone-500">
                Chọn hồi ký:
              </span>
              {DOCUMENTARY_ACTS.map((act) => (
                <button
                  key={act.id}
                  type="button"
                  onClick={() => onSelectAct(act)}
                  className="text-stone-300 hover:text-amber-400 transition-colors font-mono-tabular cursor-pointer whitespace-nowrap"
                >
                  Hồi {act.actNumber} ({act.timeRange})
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Right Editorial Plate */}
        <div className="lg:col-span-5 relative min-h-[260px] lg:min-h-full bg-stone-950 overflow-hidden border-t lg:border-t-0 lg:border-l border-stone-800">
          <img
            src={DOCUMENTARY_IMAGES.hero}
            alt="Minh họa đồng bằng Bắc Bộ trong mùa đông năm 1944-1945"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover block"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0e0d0c]/90 via-[#0e0d0c]/20 to-transparent pointer-events-none" />
          <div className="absolute bottom-4 left-5 right-5 text-xs text-stone-300 font-serif italic pointer-events-none">
            Khung hình mở đầu · Đồng bằng Bắc Bộ, cuối năm 1944 · Phục dựng tư liệu mỹ thuật
          </div>
        </div>
      </div>
    </section>
  );
};
