import React, { useState } from 'react';
import { Volume2, Play } from 'lucide-react';
import { DOCUMENTARY_SUBTITLES, formatTime } from '../video/timeline';

interface Props {
  currentTime: number;
  onSeek: (time: number) => void;
  onSpeakLine?: (
    subId: string,
    textVi: string,
    textEn: string,
    speaker: string
  ) => void;
}

export const ScriptTimeline: React.FC<Props> = ({
  currentTime,
  onSeek,
  onSpeakLine
}) => {
  const [selectedSpeaker, setSelectedSpeaker] = useState<string>('all');

  const speakers = [
    { id: 'all', label: 'Tất cả' },
    { id: 'Người dẫn chuyện', label: 'Người dẫn chuyện' },
    { id: 'Nhân chứng lịch sử', label: 'Nhân chứng' },
    { id: 'Nhà sử học', label: 'Nhà sử học' }
  ];

  const filteredSubs =
    selectedSpeaker === 'all'
      ? DOCUMENTARY_SUBTITLES
      : DOCUMENTARY_SUBTITLES.filter((s) => s.speaker === selectedSpeaker);

  return (
    <section
      id="script-section"
      aria-label="Kịch bản lời bình đồng bộ"
      className="w-full bg-[#141210] border border-stone-800 rounded-xl p-6 space-y-5"
    >
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-stone-800/80 pb-4">
        <div>
          <h2 className="font-display text-xl sm:text-2xl font-bold text-[#f5f0e6]">
            Kịch Bản Lời Bình Song Ngữ (30 Phân Đoạn)
          </h2>
          <p className="text-xs sm:text-sm text-stone-400 mt-1">
            Chọn bất kỳ đoạn lời bình nào để tua nhanh đến thời điểm tương ứng trong phim 10 phút
          </p>
        </div>

        {/* Segmented filter tabs */}
        <div
          role="tablist"
          aria-label="Lọc theo người nói"
          className="flex flex-wrap items-center gap-1 p-1 bg-stone-900 rounded-lg border border-stone-800"
        >
          {speakers.map((spk) => (
            <button
              key={spk.id}
              type="button"
              role="tab"
              aria-selected={selectedSpeaker === spk.id}
              onClick={() => setSelectedSpeaker(spk.id)}
              className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                selectedSpeaker === spk.id
                  ? 'bg-amber-700 text-[#f5f0e6]'
                  : 'text-stone-400 hover:text-[#f5f0e6]'
              }`}
            >
              {spk.label}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-2.5 max-h-[420px] overflow-y-auto pr-1">
        {filteredSubs.map((sub) => {
          const isActive =
            currentTime >= sub.startTime && currentTime <= sub.endTime;

          return (
            <div
              key={sub.id}
              className={`rounded-lg border p-4 transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                isActive
                  ? 'border-amber-600 bg-stone-900'
                  : 'border-stone-800 bg-[#0e0d0c]/60 hover:border-stone-700'
              }`}
            >
              <button
                type="button"
                onClick={() => onSeek(sub.startTime)}
                className="flex items-start gap-3.5 text-left flex-1 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 rounded"
              >
                <span
                  className={`px-2.5 py-1 rounded font-mono-tabular text-xs font-semibold shrink-0 ${
                    isActive
                      ? 'bg-amber-700 text-[#f5f0e6]'
                      : 'bg-stone-900 text-stone-400 border border-stone-800'
                  }`}
                >
                  {formatTime(sub.startTime)}
                </span>

                <div className="space-y-1">
                  <div className="flex items-center gap-2 text-xs">
                    <span className="font-semibold text-amber-400">
                      {sub.speaker}
                    </span>
                    {isActive && (
                      <>
                        <span aria-hidden="true" className="text-stone-600">
                          ·
                        </span>
                        <span className="font-mono-tabular text-stone-300">
                          Đang phát
                        </span>
                      </>
                    )}
                  </div>
                  <p
                    className={`text-sm leading-relaxed ${
                      isActive ? 'text-[#f5f0e6] font-medium' : 'text-stone-200'
                    }`}
                  >
                    {sub.textVi}
                  </p>
                  <p className="text-xs text-stone-400 italic">{sub.textEn}</p>
                </div>
              </button>

              <div className="flex items-center gap-2 shrink-0 self-end sm:self-center">
                {onSpeakLine && (
                  <button
                    type="button"
                    onClick={() =>
                      onSpeakLine(sub.id, sub.textVi, sub.textEn, sub.speaker)
                    }
                    aria-label={`Nghe đọc đoạn ${sub.id}`}
                    className="p-2 rounded-lg bg-stone-900 border border-stone-800 text-stone-400 hover:text-[#f5f0e6] hover:border-stone-700 transition-colors cursor-pointer"
                  >
                    <Volume2 className="w-4 h-4" />
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => onSeek(sub.startTime)}
                  aria-label={`Phát từ ${formatTime(sub.startTime)}`}
                  className="p-2 rounded-lg bg-stone-900 border border-stone-800 text-stone-400 hover:text-amber-400 hover:border-stone-700 transition-colors cursor-pointer"
                >
                  <Play className="w-4 h-4" />
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
};
