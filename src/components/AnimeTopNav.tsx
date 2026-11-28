import React from 'react';
import { Film, BookOpen, Sparkles, Download, Volume2, VolumeX } from 'lucide-react';
import { formatTime, TOTAL_DURATION_SECONDS } from '../anime/timeline';

interface Props {
  currentTime: number;
  isPlaying: boolean;
  onOpenLore: () => void;
  onOpenDirector: () => void;
  onOpenExport: () => void;
  isMuted: boolean;
  onToggleMute: () => void;
}

export const AnimeTopNav: React.FC<Props> = ({
  currentTime,
  onOpenLore,
  onOpenDirector,
  onOpenExport,
  isMuted,
  onToggleMute
}) => {
  return (
    <header className="w-full bg-zinc-950/80 backdrop-blur-xl border-b border-red-950/50 sticky top-0 z-40 px-4 lg:px-8 py-3">
      <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
        {/* Left: Branding & Tagline */}
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-red-600 to-red-950 border border-red-500/50 flex items-center justify-center text-white shadow-lg shadow-red-950/60 font-bold">
            <Film className="w-5 h-5 text-red-200" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-base sm:text-lg font-black tracking-wider text-white uppercase drop-shadow">
                QUỶ CẨU <span className="text-red-500 font-light text-xs sm:text-sm">ANIME 5 PHÚT</span>
              </h1>
              <span className="hidden sm:inline-block px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-red-950/90 text-red-400 border border-red-800">
                2.39:1 CINEMA
              </span>
            </div>
            <p className="text-[11px] text-zinc-400 hidden md:block">
              Phim ngắn hoạt họa dân gian kinh dị • Truyền thuyết Chó Đội Nón Mê
            </p>
          </div>
        </div>

        {/* Center: Live Time / Act Indicator */}
        <div className="hidden lg:flex items-center gap-2.5 px-3 py-1.5 rounded-full bg-zinc-900/90 border border-zinc-800 text-xs font-mono">
          <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
          <span className="text-zinc-400">TIMECODE:</span>
          <span className="text-white font-bold">{formatTime(currentTime)}</span>
          <span className="text-zinc-600">/</span>
          <span className="text-zinc-400">{formatTime(TOTAL_DURATION_SECONDS)}</span>
        </div>

        {/* Right: Quick Action Buttons */}
        <div className="flex items-center gap-2">
          {/* Audio Quick Mute */}
          <button
            onClick={onToggleMute}
            aria-label={isMuted ? 'Bật âm thanh' : 'Tắt âm thanh'}
            className="p-2 text-zinc-400 hover:text-white hover:bg-zinc-800/80 rounded-xl transition-colors"
          >
            {isMuted ? <VolumeX className="w-4 h-4 text-red-400" /> : <Volume2 className="w-4 h-4" />}
          </button>

          {/* Lore Compendium */}
          <button
            onClick={onOpenLore}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-zinc-900 hover:bg-zinc-800 text-zinc-300 border border-zinc-800 transition-colors"
          >
            <BookOpen className="w-3.5 h-3.5 text-red-400" />
            <span className="hidden sm:inline">Bách Khoa Quỷ Cẩu</span>
          </button>

          {/* Director Studio */}
          <button
            onClick={onOpenDirector}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-amber-950/60 hover:bg-amber-900/70 text-amber-300 border border-amber-800/60 transition-colors"
          >
            <Sparkles className="w-3.5 h-3.5 text-amber-400" />
            <span className="hidden sm:inline">Studio Đạo Diễn</span>
          </button>

          {/* Export Video */}
          <button
            onClick={onOpenExport}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold bg-red-600 hover:bg-red-500 text-white shadow-md shadow-red-950/60 transition-all active:scale-95"
          >
            <Download className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Xuất Phim</span>
          </button>
        </div>
      </div>
    </header>
  );
};
