import React from 'react';
import { X, Check } from 'lucide-react';
import {
  DOCUMENTARY_ACTS,
  DocumentaryAct,
  VisualGradingPreset
} from '../video/timeline';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  gradingPreset: VisualGradingPreset;
  onChangeGrading: (preset: VisualGradingPreset) => void;
  burnSubtitlesOnCanvas: boolean;
  onToggleBurnSubtitles: (burn: boolean) => void;
  onJumpToAct: (act: DocumentaryAct) => void;
}

const GRADING_OPTIONS: {
  id: VisualGradingPreset;
  name: string;
  desc: string;
}[] = [
  {
    id: 'archival_sepia',
    name: 'Sepia Tư Liệu',
    desc: 'Tông nâu ấm cổ điển của phim lưu trữ thập niên 1940'
  },
  {
    id: 'silver_gelatin',
    name: 'Đen Trắng 1945',
    desc: 'Tương phản bạc gelatin trang nghiêm, sắc nét'
  },
  {
    id: 'warm_lantern',
    name: 'Ánh Đèn Dầu',
    desc: 'Nhấn sắc hổ phách dịu nhẹ trong các cảnh làng quê'
  },
  {
    id: 'color_restored',
    name: 'Phục Chế Màu',
    desc: 'Giữ nguyên sắc độ hội họa gốc, độ tương phản tự nhiên'
  }
];

export const GradingStudioModal: React.FC<Props> = ({
  isOpen,
  onClose,
  gradingPreset,
  onChangeGrading,
  burnSubtitlesOnCanvas,
  onToggleBurnSubtitles,
  onJumpToAct
}) => {
  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="grading-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm"
    >
      <div className="relative w-full max-w-2xl max-h-[90vh] bg-[#141210] border border-stone-700 rounded-xl shadow-2xl flex flex-col overflow-hidden text-[#f5f0e6]">
        <div className="px-6 py-4 border-b border-stone-800 flex items-center justify-between">
          <div>
            <h2
              id="grading-modal-title"
              className="font-display text-xl font-bold text-[#f5f0e6]"
            >
              Chỉnh Màu &amp; Dựng Phim 10 Phút
            </h2>
            <p className="text-xs text-stone-400 mt-0.5">
              Tùy chỉnh sắc độ tư liệu và phụ đề nhúng trước khi xuất video WebM
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng cửa sổ chỉnh màu"
            className="p-2 text-stone-400 hover:text-[#f5f0e6] hover:bg-stone-800 rounded-lg transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {/* Film Look */}
          <div className="space-y-3">
            <h3 className="text-sm font-semibold text-stone-200">
              1. Chọn sắc độ phim tư liệu
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {GRADING_OPTIONS.map((opt) => {
                const active = gradingPreset === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => onChangeGrading(opt.id)}
                    aria-pressed={active}
                    className={`p-4 rounded-lg border text-left transition-colors cursor-pointer flex items-start justify-between gap-3 ${
                      active
                        ? 'border-amber-600 bg-stone-900 text-[#f5f0e6]'
                        : 'border-stone-800 bg-[#0e0d0c] text-stone-300 hover:border-stone-700'
                    }`}
                  >
                    <div>
                      <div className="text-sm font-semibold">{opt.name}</div>
                      <div className="text-xs text-stone-400 mt-1 leading-relaxed">
                        {opt.desc}
                      </div>
                    </div>
                    {active && <Check className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Burn Subtitles Toggle */}
          <div className="p-4 rounded-lg border border-stone-800 bg-[#0e0d0c] flex items-center justify-between gap-4">
            <div>
              <div className="text-sm font-semibold text-[#f5f0e6]">
                Nhúng phụ đề trực tiếp lên khung hình Canvas
              </div>
              <p className="text-xs text-stone-400 mt-1">
                Khi bật, phụ đề tiếng Việt sẽ được ghi trực tiếp vào tệp video WebM khi xuất phim.
              </p>
            </div>
            <input
              type="checkbox"
              checked={burnSubtitlesOnCanvas}
              onChange={(e) => onToggleBurnSubtitles(e.target.checked)}
              aria-label="Nhúng phụ đề trực tiếp lên khung hình Canvas"
              className="w-4 h-4 accent-amber-600 rounded cursor-pointer shrink-0"
            />
          </div>

          {/* Quick Act Jump */}
          <div className="space-y-3">
            <h3 className="text-sm font-semibold text-stone-200">
              2. Chuyển nhanh tới hồi ký
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
              {DOCUMENTARY_ACTS.map((act) => (
                <button
                  key={act.id}
                  type="button"
                  onClick={() => {
                    onJumpToAct(act);
                    onClose();
                  }}
                  className="p-2.5 rounded-lg border border-stone-800 bg-[#0e0d0c] hover:border-amber-600 text-left transition-colors cursor-pointer"
                >
                  <div className="text-[11px] font-mono-tabular text-stone-400">
                    {act.timeRange}
                  </div>
                  <div className="text-xs font-semibold text-[#f5f0e6] mt-0.5">
                    Hồi {act.actNumber}
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
