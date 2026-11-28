import React, { useState } from 'react';
import { X } from 'lucide-react';
import { HISTORICAL_CAUSES, HISTORICAL_KEY_FACTS } from '../video/imageAssets';

interface Props {
  isOpen: boolean;
  onClose: () => void;
}

export const HistoricalArchiveModal: React.FC<Props> = ({
  isOpen,
  onClose
}) => {
  const [activeTab, setActiveTab] = useState<'causes' | 'facts' | 'specs'>(
    'causes'
  );

  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="archive-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm"
    >
      <div className="relative w-full max-w-4xl max-h-[88vh] bg-[#141210] border border-stone-700 rounded-xl shadow-2xl flex flex-col overflow-hidden text-[#f5f0e6]">
        {/* Header */}
        <div className="px-6 py-4 border-b border-stone-800 flex items-center justify-between">
          <div>
            <h2
              id="archive-modal-title"
              className="font-display text-xl font-bold text-[#f5f0e6]"
            >
              Hồ Sơ Tư Liệu Lịch Sử: Nạn Đói Năm Ất Dậu 1945
            </h2>
            <p className="text-xs text-stone-400 mt-0.5">
              Tổng hợp bối cảnh lịch sử, nguyên nhân và phong trào cứu đói tại Việt Nam (1944–1945)
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng hồ sơ tư liệu"
            className="p-2 text-stone-400 hover:text-[#f5f0e6] hover:bg-stone-800 rounded-lg transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tabs */}
        <div
          role="tablist"
          aria-label="Mục tư liệu lịch sử"
          className="flex border-b border-stone-800 px-6 gap-6 bg-[#0e0d0c]"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'causes'}
            onClick={() => setActiveTab('causes')}
            className={`py-3 text-xs sm:text-sm font-medium border-b-2 transition-colors cursor-pointer ${
              activeTab === 'causes'
                ? 'border-amber-600 text-amber-400'
                : 'border-transparent text-stone-400 hover:text-[#f5f0e6]'
            }`}
          >
            Nguyên nhân & Diễn biến
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'facts'}
            onClick={() => setActiveTab('facts')}
            className={`py-3 text-xs sm:text-sm font-medium border-b-2 transition-colors cursor-pointer ${
              activeTab === 'facts'
                ? 'border-amber-600 text-amber-400'
                : 'border-transparent text-stone-400 hover:text-[#f5f0e6]'
            }`}
          >
            Số liệu & Tuyên ngôn
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'specs'}
            onClick={() => setActiveTab('specs')}
            className={`py-3 text-xs sm:text-sm font-medium border-b-2 transition-colors cursor-pointer ${
              activeTab === 'specs'
                ? 'border-amber-600 text-amber-400'
                : 'border-transparent text-stone-400 hover:text-[#f5f0e6]'
            }`}
          >
            Thông số phim 10 phút
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {activeTab === 'causes' && (
            <div className="space-y-5">
              {HISTORICAL_CAUSES.map((item) => (
                <div
                  key={item.index}
                  className="bg-[#0e0d0c] border border-stone-800 rounded-lg p-5 flex flex-col md:flex-row gap-5"
                >
                  <div className="w-full md:w-56 aspect-video md:self-start rounded overflow-hidden shrink-0 border border-stone-800 bg-stone-950">
                    <img
                      src={item.image}
                      alt={item.titleVi}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover scale-[1.03]"
                    />
                  </div>
                  <div className="flex-1 space-y-2.5">
                    <div className="text-xs font-mono-tabular text-amber-400">
                      {item.index}. {item.period}
                    </div>
                    <h3 className="font-display text-lg font-bold text-[#f5f0e6]">
                      {item.titleVi}
                    </h3>
                    <p className="text-sm text-stone-300 leading-relaxed">
                      {item.summaryVi}
                    </p>
                    <ul className="pt-1 space-y-1 text-xs text-stone-400 list-disc list-inside">
                      {item.details.map((d, i) => (
                        <li key={i}>{d}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              ))}
            </div>
          )}

          {activeTab === 'facts' && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {HISTORICAL_KEY_FACTS.map((fact, idx) => (
                <div
                  key={idx}
                  className="bg-[#0e0d0c] border border-stone-800 rounded-lg p-5 space-y-2.5"
                >
                  <div className="text-xs font-mono-tabular uppercase tracking-wider text-stone-400">
                    {fact.titleVi}
                  </div>
                  <div className="font-display text-2xl font-bold text-amber-400">
                    {fact.metric}
                  </div>
                  <p className="text-xs text-stone-300 leading-relaxed">
                    {fact.contentVi}
                  </p>
                </div>
              ))}
            </div>
          )}

          {activeTab === 'specs' && (
            <div className="bg-[#0e0d0c] border border-stone-800 rounded-lg p-5 space-y-4">
              <h3 className="font-display text-lg font-bold text-[#f5f0e6]">
                Kỹ Thuật Dựng Phim Tài Liệu 10 Phút
              </h3>
              <p className="text-sm text-stone-300 leading-relaxed">
                Phim được kết xuất theo thời gian thực trên HTML5 Canvas kết hợp chuyển động máy quay Ken Burns, 15 phân cảnh chuyển tiếp mượt mà, giọng đọc AI truyền cảm tự nhiên và nhạc nền Web Audio 5 chủ đề.
              </p>
              <dl className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-2 border-t border-stone-800 text-xs">
                <div>
                  <dt className="text-stone-500 font-mono-tabular">THỜI LƯỢNG</dt>
                  <dd className="text-[#f5f0e6] font-semibold mt-1">
                    10:00 (600 giây)
                  </dd>
                </div>
                <div>
                  <dt className="text-stone-500 font-mono-tabular">ĐỘ PHÂN GIẢI</dt>
                  <dd className="text-[#f5f0e6] font-semibold mt-1">
                    1280 × 720 HD
                  </dd>
                </div>
                <div>
                  <dt className="text-stone-500 font-mono-tabular">PHÂN CẢNH</dt>
                  <dd className="text-[#f5f0e6] font-semibold mt-1">
                    5 Hồi · 15 Cảnh
                  </dd>
                </div>
                <div>
                  <dt className="text-stone-500 font-mono-tabular">GIỌNG ĐỌC</dt>
                  <dd className="text-[#f5f0e6] font-semibold mt-1">
                    Gemini AI TTS Tự Nhiên
                  </dd>
                </div>
              </dl>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
