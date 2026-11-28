import React from 'react';
import {
  Play,
  Pause,
  RotateCcw,
  Volume2,
  VolumeX,
  Maximize2,
  Minimize2,
  Mic,
  MicOff,
  Captions,
  Download,
  FastForward,
  Rewind,
  Sparkles
} from 'lucide-react';
import { formatTime, ANIME_ACTS, TOTAL_DURATION_SECONDS } from '../anime/timeline';

interface Props {
  currentTime: number;
  isPlaying: boolean;
  onTogglePlay: () => void;
  onSeek: (time: number) => void;
  volume: number;
  onChangeVolume: (vol: number) => void;
  isMuted: boolean;
  onToggleMute: () => void;
  playbackSpeed: number;
  onChangeSpeed: (spd: number) => void;
  isVoiceEnabled: boolean;
  onToggleVoice: () => void;
  voiceLang: 'vi' | 'ja';
  onChangeVoiceLang: (lang: 'vi' | 'ja') => void;
  showSubtitles: boolean;
  onToggleSubtitles: () => void;
  subLanguage: 'vi' | 'en' | 'both';
  onChangeSubLang: (lang: 'vi' | 'en' | 'both') => void;
  isFullscreen: boolean;
  onToggleFullscreen: () => void;
  onOpenExportModal: () => void;
  onOpenDirectorModal: () => void;
}

export const AnimeControls: React.FC<Props> = ({
  currentTime,
  isPlaying,
  onTogglePlay,
  onSeek,
  volume,
  onChangeVolume,
  isMuted,
  onToggleMute,
  playbackSpeed,
  onChangeSpeed,
  isVoiceEnabled,
  onToggleVoice,
  voiceLang,
  onChangeVoiceLang,
  showSubtitles,
  onToggleSubtitles,
  subLanguage,
  onChangeSubLang,
  isFullscreen,
  onToggleFullscreen,
  onOpenExportModal,
  onOpenDirectorModal
}) => {
  const progressPercent = (currentTime / TOTAL_DURATION_SECONDS) * 100;

  return (
    <div className="w-full bg-neutral-950/90 backdrop-blur-xl border border-red-950/60 rounded-2xl p-4 shadow-2xl flex flex-col gap-3">
      {/* Timeline Scrub Bar with Act Markers */}
      <div className="relative w-full group">
        {/* Act Boundary Labels */}
        <div className="flex justify-between items-center text-[11px] font-mono text-zinc-400 mb-1.5 px-1">
          {ANIME_ACTS.map(act => (
            <button
              key={act.id}
              onClick={() => onSeek(act.startTime)}
              className={`hover:text-red-400 transition-colors flex items-center gap-1 ${
                currentTime >= act.startTime && currentTime <= act.endTime
                  ? 'text-red-400 font-bold'
                  : 'text-zinc-500'
              }`}
            >
              <span>Hồi {act.actNumber}</span>
              <span className="hidden sm:inline">({act.startTime}s)</span>
            </button>
          ))}
        </div>

        {/* Track */}
        <div
          className="relative h-3 w-full bg-zinc-800 rounded-full cursor-pointer overflow-hidden border border-zinc-700/60 hover:h-4 transition-all"
          onClick={e => {
            const rect = e.currentTarget.getBoundingClientRect();
            const clickPos = (e.clientX - rect.left) / rect.width;
            onSeek(clickPos * TOTAL_DURATION_SECONDS);
          }}
        >
          {/* Act Segment Dividers */}
          {ANIME_ACTS.map((act, index) => {
            if (index === 0) return null;
            const pct = (act.startTime / TOTAL_DURATION_SECONDS) * 100;
            return (
              <div
                key={act.id}
                className="absolute top-0 bottom-0 w-[2px] bg-red-600/60 z-10"
                style={{ left: `${pct}%` }}
                title={act.titleVi}
              />
            );
          })}

          {/* Filled Progress */}
          <div
            className="h-full bg-gradient-to-r from-red-800 via-red-600 to-amber-500 rounded-full transition-all duration-75 relative"
            style={{ width: `${progressPercent}%` }}
          >
            {/* Scrubber Knob */}
            <div className="absolute right-0 top-1/2 -translate-y-1/2 w-3.5 h-3.5 bg-white rounded-full shadow-md border-2 border-red-600" />
          </div>
        </div>
      </div>

      {/* Main Control Strip */}
      <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
        {/* Left: Playback, Rewind, FastForward, Timecode */}
        <div className="flex items-center gap-2">
          {/* Play / Pause Primary Button */}
          <button
            onClick={onTogglePlay}
            aria-label={isPlaying ? 'Tạm dừng' : 'Phát phim'}
            className="w-11 h-11 rounded-full bg-gradient-to-br from-red-600 to-red-800 text-white flex items-center justify-center hover:from-red-500 hover:to-red-700 shadow-lg shadow-red-950/60 transition-transform active:scale-95"
          >
            {isPlaying ? <Pause className="w-5 h-5 fill-white" /> : <Play className="w-5 h-5 fill-white ml-0.5" />}
          </button>

          {/* Skip Back 10s */}
          <button
            onClick={() => onSeek(Math.max(0, currentTime - 10))}
            aria-label="Lùi 10 giây"
            className="p-2 text-zinc-400 hover:text-white hover:bg-zinc-800/80 rounded-lg transition-colors"
          >
            <Rewind className="w-4 h-4" />
          </button>

          {/* Skip Forward 10s */}
          <button
            onClick={() => onSeek(Math.min(TOTAL_DURATION_SECONDS, currentTime + 10))}
            aria-label="Tiến 10 giây"
            className="p-2 text-zinc-400 hover:text-white hover:bg-zinc-800/80 rounded-lg transition-colors"
          >
            <FastForward className="w-4 h-4" />
          </button>

          {/* Replay */}
          <button
            onClick={() => onSeek(0)}
            aria-label="Xem lại từ đầu"
            className="p-2 text-zinc-400 hover:text-white hover:bg-zinc-800/80 rounded-lg transition-colors"
          >
            <RotateCcw className="w-4 h-4" />
          </button>

          {/* Digital Timecode */}
          <div className="font-mono text-sm tracking-wider px-2.5 py-1 bg-zinc-900/90 rounded-md border border-zinc-800 flex items-center gap-1.5">
            <span className="text-red-400 font-bold">{formatTime(currentTime)}</span>
            <span className="text-zinc-600">/</span>
            <span className="text-zinc-400 font-medium">{formatTime(TOTAL_DURATION_SECONDS)}</span>
          </div>
        </div>

        {/* Center: Audio Volume & Narration Voice */}
        <div className="flex items-center gap-3">
          {/* Volume Control */}
          <div className="flex items-center gap-1.5 bg-zinc-900/80 px-2.5 py-1.5 rounded-lg border border-zinc-800">
            <button
              onClick={onToggleMute}
              aria-label={isMuted ? 'Bật âm thanh' : 'Tắt âm thanh'}
              className="text-zinc-400 hover:text-white transition-colors"
            >
              {isMuted || volume === 0 ? <VolumeX className="w-4 h-4 text-red-400" /> : <Volume2 className="w-4 h-4" />}
            </button>
            <input
              type="range"
              min="0"
              max="1"
              step="0.05"
              value={isMuted ? 0 : volume}
              onChange={e => onChangeVolume(parseFloat(e.target.value))}
              aria-label="Âm lượng"
              className="w-16 h-1.5 accent-red-600 bg-zinc-700 rounded-lg cursor-pointer"
            />
          </div>

          {/* Speech Narration Toggle */}
          <div className="flex items-center bg-zinc-900/80 rounded-lg border border-zinc-800 p-0.5">
            <button
              onClick={onToggleVoice}
              title={isVoiceEnabled ? 'Tắt lồng tiếng AI' : 'Bật lồng tiếng AI'}
              aria-label="Lồng tiếng"
              className={`flex items-center gap-1.5 px-2.5 py-1 rounded text-xs font-medium transition-colors ${
                isVoiceEnabled ? 'bg-red-950 text-red-300 border border-red-800/50' : 'text-zinc-400 hover:text-white'
              }`}
            >
              {isVoiceEnabled ? <Mic className="w-3.5 h-3.5 text-red-400" /> : <MicOff className="w-3.5 h-3.5" />}
              <span className="hidden md:inline">Thuyết Minh</span>
            </button>
            {isVoiceEnabled && (
              <select
                value={voiceLang}
                onChange={e => onChangeVoiceLang(e.target.value as 'vi' | 'ja')}
                aria-label="Ngôn ngữ thuyết minh"
                className="bg-transparent text-xs text-zinc-300 px-1 py-1 rounded outline-none cursor-pointer"
              >
                <option value="vi" className="bg-zinc-900 text-white">VI (Tiếng Việt)</option>
                <option value="ja" className="bg-zinc-900 text-white">JA (Anime Nhật)</option>
              </select>
            )}
          </div>
        </div>

        {/* Right: Subtitles, Speed, Studio & Fullscreen */}
        <div className="flex items-center gap-2">
          {/* Subtitles Menu */}
          <div className="flex items-center bg-zinc-900/80 rounded-lg border border-zinc-800 p-0.5">
            <button
              onClick={onToggleSubtitles}
              title="Bật/Tắt Phụ Đề"
              aria-label="Phụ đề"
              className={`p-1.5 rounded transition-colors ${
                showSubtitles ? 'text-amber-400' : 'text-zinc-500'
              }`}
            >
              <Captions className="w-4 h-4" />
            </button>
            {showSubtitles && (
              <select
                value={subLanguage}
                onChange={e => onChangeSubLang(e.target.value as 'vi' | 'en' | 'both')}
                aria-label="Ngôn ngữ phụ đề"
                className="bg-transparent text-xs text-zinc-300 px-1 py-1 outline-none cursor-pointer"
              >
                <option value="both" className="bg-zinc-900 text-white">Song ngữ (VI + EN)</option>
                <option value="vi" className="bg-zinc-900 text-white">Tiếng Việt</option>
                <option value="en" className="bg-zinc-900 text-white">English</option>
              </select>
            )}
          </div>

          {/* Speed Selector */}
          <select
            value={playbackSpeed}
            onChange={e => onChangeSpeed(parseFloat(e.target.value))}
            aria-label="Tốc độ phát"
            className="bg-zinc-900/80 border border-zinc-800 text-zinc-300 text-xs px-2 py-1.5 rounded-lg outline-none cursor-pointer hover:border-zinc-700"
          >
            <option value="0.5" className="bg-zinc-900 text-white">0.5x</option>
            <option value="1" className="bg-zinc-900 text-white">1.0x Chuẩn</option>
            <option value="1.25" className="bg-zinc-900 text-white">1.25x</option>
            <option value="1.5" className="bg-zinc-900 text-white">1.5x</option>
            <option value="2" className="bg-zinc-900 text-white">2.0x</option>
          </select>

          {/* Director Studio Button */}
          <button
            onClick={onOpenDirectorModal}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-gradient-to-r from-amber-600 to-amber-700 text-white hover:from-amber-500 hover:to-amber-600 shadow-md shadow-amber-950/40 transition-all active:scale-95"
            aria-label="Studio Đạo Diễn"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Studio Đạo Diễn</span>
          </button>

          {/* Export / Record Button */}
          <button
            onClick={onOpenExportModal}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-red-950 hover:bg-red-900 text-red-200 border border-red-800/80 transition-colors"
            aria-label="Xuất Video & Kịch Bản"
          >
            <Download className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Xuất Phim</span>
          </button>

          {/* Fullscreen Button */}
          <button
            onClick={onToggleFullscreen}
            aria-label={isFullscreen ? 'Thu nhỏ' : 'Toàn màn hình'}
            className="p-2 text-zinc-400 hover:text-white hover:bg-zinc-800 rounded-lg transition-colors"
          >
            {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
          </button>
        </div>
      </div>
    </div>
  );
};
