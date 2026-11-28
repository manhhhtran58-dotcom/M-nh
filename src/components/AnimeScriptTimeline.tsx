import React, { useState } from 'react';
import { MessageSquare, Play, Volume2 } from 'lucide-react';
import { ANIME_SUBTITLES, formatTime } from '../anime/timeline';

interface Props {
  currentTime: number;
  onSeek: (time: number) => void;
  onSpeakLine?: (textVi: string, speaker: string) => void;
}

export const AnimeScriptTimeline: React.FC<Props> = ({ currentTime, onSeek, onSpeakLine }) => {
  const [selectedSpeaker, setSelectedSpeaker] = useState<string>('all');

  const speakers = ['all', 'Người Dẫn Truyện', 'Khôi', 'Quỷ Cẩu', 'Thầy Pháp Huyền Quang', 'Linh Hồn Bạch Khuyển'];

  const filteredSubs = selectedSpeaker === 'all'
    ? ANIME_SUBTITLES
    : ANIME_SUBTITLES.filter(s => s.speaker.includes(selectedSpeaker) || selectedSpeaker.includes(s.speaker));

  return (
    <div className="w-full bg-zinc-950/80 border border-zinc-900 rounded-2xl p-5 shadow-xl">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
        <div>
          <h2 className="text-lg font-bold text-white flex items-center gap-2">
            <MessageSquare className="w-5 h-5 text-red-500" />
            Kịch Bản Đồng Bộ & Lời Thoại Nhân Vật (20 Phân Cảnh)
          </h2>
          <p className="text-xs text-zinc-400 mt-0.5">
            Nhấp vào bất kỳ câu thoại nào để tua ngay đến phân cảnh tương ứng trong 5 phút phim
          </p>
        </div>

        {/* Speaker Filter Chips */}
        <div className="flex flex-wrap items-center gap-1.5">
          {speakers.map(spk => (
            <button
              key={spk}
              onClick={() => setSelectedSpeaker(spk)}
              className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-all ${
                selectedSpeaker === spk
                  ? 'bg-red-600 text-white font-bold shadow-sm'
                  : 'bg-zinc-900 text-zinc-400 hover:text-white border border-zinc-800'
              }`}
            >
              {spk === 'all' ? 'Tất cả nhân vật' : spk}
            </button>
          ))}
        </div>
      </div>

      {/* Script List */}
      <div className="space-y-2.5 max-h-96 overflow-y-auto pr-1">
        {filteredSubs.map(sub => {
          const isActive = currentTime >= sub.startTime && currentTime <= sub.endTime;

          return (
            <div
              key={sub.id}
              onClick={() => onSeek(sub.startTime)}
              className={`p-3.5 rounded-xl border transition-all cursor-pointer flex flex-col sm:flex-row sm:items-center justify-between gap-3 group ${
                isActive
                  ? 'border-red-500 bg-red-950/40 shadow-lg shadow-red-950/30 ring-1 ring-red-500/50'
                  : 'border-zinc-800/80 bg-zinc-900/40 hover:bg-zinc-800/60 hover:border-zinc-700'
              }`}
            >
              <div className="flex items-start gap-3">
                {/* Time Badge */}
                <span className={`px-2 py-1 rounded font-mono text-[11px] font-bold shrink-0 ${
                  isActive ? 'bg-red-600 text-white' : 'bg-zinc-800 text-zinc-400 group-hover:text-white'
                }`}>
                  {formatTime(sub.startTime)}
                </span>

                <div>
                  {/* Speaker */}
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-xs font-bold text-red-400">
                      {sub.speaker}
                    </span>
                    {isActive && (
                      <span className="px-1.5 py-0.2 rounded text-[10px] bg-red-500/20 text-red-300 font-mono animate-pulse">
                        Đang nói
                      </span>
                    )}
                  </div>

                  {/* Vietnamese Line */}
                  <p className={`text-sm leading-snug font-medium ${isActive ? 'text-white font-bold' : 'text-zinc-200'}`}>
                    "{sub.textVi}"
                  </p>

                  {/* English Translation */}
                  <p className="text-xs text-zinc-400 italic mt-0.5">
                    "{sub.textEn}"
                  </p>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center gap-1.5 shrink-0 self-end sm:self-center opacity-70 group-hover:opacity-100">
                {onSpeakLine && (
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onSpeakLine(sub.textVi, sub.speaker);
                    }}
                    title="Phát giọng đọc thoại này"
                    className="p-1.5 rounded-lg bg-zinc-800/80 text-zinc-400 hover:text-white hover:bg-zinc-700 transition-colors"
                  >
                    <Volume2 className="w-3.5 h-3.5" />
                  </button>
                )}
                <span className="p-1.5 rounded-lg bg-zinc-800/80 text-zinc-400 group-hover:text-red-400 transition-colors">
                  <Play className="w-3.5 h-3.5" />
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
