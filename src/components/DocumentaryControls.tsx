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
  Sliders,
  Download,
  Rewind,
  FastForward
} from 'lucide-react';
import {
  formatTime,
  DOCUMENTARY_ACTS,
  TOTAL_DURATION_SECONDS,
  getProgressPercentage,
  VOICE_PROFILES,
  VoiceProfileId
} from '../video/timeline';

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
  voiceLang: 'vi' | 'en';
  onChangeVoiceLang: (lang: 'vi' | 'en') => void;
  voiceProfile: VoiceProfileId;
  onChangeVoiceProfile: (profile: VoiceProfileId) => void;
  showSubtitles: boolean;
  onToggleSubtitles: () => void;
  subLanguage: 'vi' | 'en' | 'both';
  onChangeSubLang: (lang: 'vi' | 'en' | 'both') => void;
  isFullscreen: boolean;
  onToggleFullscreen: () => void;
  onOpenStudioModal: () => void;
  onOpenExportModal: () => void;
}

export const DocumentaryControls: React.FC<Props> = ({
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
  voiceProfile,
  onChangeVoiceProfile,
  showSubtitles,
  onToggleSubtitles,
  subLanguage,
  onChangeSubLang,
  isFullscreen,
  onToggleFullscreen,
  onOpenStudioModal,
  onOpenExportModal
}) => {
  const progressPercent = getProgressPercentage(currentTime, TOTAL_DURATION_SECONDS);

  return (
    <div className="w-full bg-[#141210] border border-stone-800 rounded-xl p-4 sm:p-5 space-y-4">
      {/* Timeline Scrubber & Act Markers */}
      <div className="space-y-2">
        <div className="flex justify-between items-center text-xs font-mono-tabular">
          {DOCUMENTARY_ACTS.map((act) => {
            const active =
              currentTime >= act.startTime &&
              (act.actNumber === 5
                ? currentTime <= act.endTime
                : currentTime < act.endTime);
            return (
              <button
                key={act.id}
                type="button"
                onClick={() => onSeek(act.startTime)}
                className={`transition-colors cursor-pointer whitespace-nowrap ${
                  active
                    ? 'text-amber-400 font-semibold'
                    : 'text-stone-500 hover:text-stone-300'
                }`}
              >
                <span>Hồi {act.actNumber}</span>
                <span className="hidden sm:inline"> · {formatTime(act.startTime)}</span>
              </button>
            );
          })}
        </div>

        {/* Accessible Range Scrubber */}
        <div className="relative flex items-center">
          <input
            type="range"
            min={0}
            max={TOTAL_DURATION_SECONDS}
            step={0.1}
            value={currentTime}
            onChange={(e) => onSeek(parseFloat(e.target.value))}
            aria-label="Thanh tiến trình phim tài liệu"
            className="w-full h-2 accent-amber-600 bg-stone-800 rounded-lg cursor-pointer"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute left-0 top-1/2 -translate-y-1/2 h-2 bg-amber-600/40 rounded-l-lg"
            style={{ width: `${progressPercent}%` }}
          />
        </div>
      </div>

      {/* Main Control Strip */}
      <div className="flex flex-wrap items-center justify-between gap-4 pt-1">
        {/* Left: Playback & Timecode */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onTogglePlay}
            aria-label={isPlaying ? 'Tạm dừng' : 'Phát phim'}
            className="inline-flex items-center justify-center w-11 h-11 rounded-lg bg-amber-700 hover:bg-amber-600 text-[#f5f0e6] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500"
          >
            {isPlaying ? (
              <Pause className="w-5 h-5 fill-current" />
            ) : (
              <Play className="w-5 h-5 fill-current ml-0.5" />
            )}
          </button>

          <button
            type="button"
            onClick={() => onSeek(Math.max(0, currentTime - 10))}
            aria-label="Lùi 10 giây"
            className="p-2.5 text-stone-400 hover:text-[#f5f0e6] hover:bg-stone-800 rounded-lg transition-colors cursor-pointer"
          >
            <Rewind className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={() => onSeek(Math.min(TOTAL_DURATION_SECONDS, currentTime + 10))}
            aria-label="Tiến 10 giây"
            className="p-2.5 text-stone-400 hover:text-[#f5f0e6] hover:bg-stone-800 rounded-lg transition-colors cursor-pointer"
          >
            <FastForward className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={() => onSeek(0)}
            aria-label="Xem lại từ đầu"
            className="p-2.5 text-stone-400 hover:text-[#f5f0e6] hover:bg-stone-800 rounded-lg transition-colors cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
          </button>

          <div
            data-testid="timecode-display"
            className="font-mono-tabular text-sm px-3 py-1.5 bg-stone-900 rounded-lg border border-stone-800 flex items-center gap-1.5"
          >
            <span className="text-amber-400 font-semibold">{formatTime(currentTime)}</span>
            <span className="text-stone-600">/</span>
            <span className="text-stone-400">{formatTime(TOTAL_DURATION_SECONDS)}</span>
          </div>
        </div>

        {/* Center: Audio & Voiceover */}
        <div className="flex flex-wrap items-center gap-2.5">
          <div className="flex items-center gap-2 bg-stone-900 px-3 py-1.5 rounded-lg border border-stone-800">
            <button
              type="button"
              onClick={onToggleMute}
              aria-label={isMuted ? 'Bật âm thanh' : 'Tắt âm thanh'}
              className="text-stone-400 hover:text-[#f5f0e6] transition-colors cursor-pointer"
            >
              {isMuted || volume === 0 ? (
                <VolumeX className="w-4 h-4 text-amber-500" />
              ) : (
                <Volume2 className="w-4 h-4" />
              )}
            </button>
            <input
              type="range"
              min="0"
              max="1"
              step="0.05"
              value={isMuted ? 0 : volume}
              onChange={(e) => onChangeVolume(parseFloat(e.target.value))}
              aria-label="Âm lượng"
              className="w-16 h-1.5 accent-amber-600 bg-stone-700 rounded-lg cursor-pointer"
            />
          </div>

          <div className="flex items-center bg-stone-900 rounded-lg border border-stone-800 p-0.5">
            <button
              type="button"
              onClick={onToggleVoice}
              aria-label="Lồng tiếng"
              aria-pressed={isVoiceEnabled}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                isVoiceEnabled
                  ? 'bg-amber-900/50 text-amber-200'
                  : 'text-stone-400 hover:text-[#f5f0e6]'
              }`}
            >
              {isVoiceEnabled ? (
                <Mic className="w-3.5 h-3.5 text-amber-400" />
              ) : (
                <MicOff className="w-3.5 h-3.5" />
              )}
              <span>Lời bình</span>
            </button>
            {isVoiceEnabled && (
              <>
                <select
                  value={voiceProfile}
                  onChange={(e) =>
                    onChangeVoiceProfile(e.target.value as VoiceProfileId)
                  }
                  aria-label="Chọn giọng đọc tự nhiên"
                  className="bg-transparent text-xs text-amber-300 px-2 py-1 outline-none cursor-pointer border-l border-stone-800"
                >
                  {VOICE_PROFILES.map((vp) => (
                    <option
                      key={vp.id}
                      value={vp.id}
                      className="bg-stone-900 text-stone-100"
                    >
                      {vp.label}
                    </option>
                  ))}
                </select>
                <select
                  value={voiceLang}
                  onChange={(e) => onChangeVoiceLang(e.target.value as 'vi' | 'en')}
                  aria-label="Ngôn ngữ lời bình"
                  className="bg-transparent text-xs text-stone-300 px-2 py-1 outline-none cursor-pointer border-l border-stone-800"
                >
                  <option value="vi" className="bg-stone-900 text-stone-100">
                    Tiếng Việt
                  </option>
                  <option value="en" className="bg-stone-900 text-stone-100">
                    English
                  </option>
                </select>
              </>
            )}
          </div>
        </div>

        {/* Right: Subtitles, Speed, Grading Studio, Export & Fullscreen */}
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center bg-stone-900 rounded-lg border border-stone-800 p-0.5">
            <button
              type="button"
              onClick={onToggleSubtitles}
              aria-label="Bật hoặc tắt phụ đề"
              aria-pressed={showSubtitles}
              className={`p-1.5 rounded-md transition-colors cursor-pointer ${
                showSubtitles ? 'text-amber-400' : 'text-stone-500 hover:text-stone-300'
              }`}
            >
              <Captions className="w-4 h-4" />
            </button>
            {showSubtitles && (
              <select
                value={subLanguage}
                onChange={(e) =>
                  onChangeSubLang(e.target.value as 'vi' | 'en' | 'both')
                }
                aria-label="Ngôn ngữ phụ đề"
                className="bg-transparent text-xs text-stone-300 px-2 py-1 outline-none cursor-pointer"
              >
                <option value="both" className="bg-stone-900 text-stone-100">
                  Song ngữ
                </option>
                <option value="vi" className="bg-stone-900 text-stone-100">
                  Tiếng Việt
                </option>
                <option value="en" className="bg-stone-900 text-stone-100">
                  English
                </option>
              </select>
            )}
          </div>

          <select
            value={playbackSpeed}
            onChange={(e) => onChangeSpeed(parseFloat(e.target.value))}
            aria-label="Tốc độ phát"
            className="bg-stone-900 border border-stone-800 text-stone-300 text-xs px-2.5 py-2 rounded-lg outline-none cursor-pointer font-mono-tabular"
          >
            <option value="0.5" className="bg-stone-900 text-stone-100">
              0.5x
            </option>
            <option value="1" className="bg-stone-900 text-stone-100">
              1.0x
            </option>
            <option value="1.25" className="bg-stone-900 text-stone-100">
              1.25x
            </option>
            <option value="1.5" className="bg-stone-900 text-stone-100">
              1.5x
            </option>
            <option value="2" className="bg-stone-900 text-stone-100">
              2.0x
            </option>
          </select>

          <button
            type="button"
            onClick={onOpenStudioModal}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium bg-stone-800 hover:bg-stone-700 text-stone-200 border border-stone-700 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Sliders className="w-3.5 h-3.5 text-amber-400" />
            <span>Chỉnh màu phim</span>
          </button>

          <button
            type="button"
            onClick={onOpenExportModal}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold bg-amber-700 hover:bg-amber-600 text-[#f5f0e6] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Xuất WebM</span>
          </button>

          <button
            type="button"
            onClick={onToggleFullscreen}
            aria-label={isFullscreen ? 'Thu nhỏ' : 'Toàn màn hình'}
            className="p-2 text-stone-400 hover:text-[#f5f0e6] hover:bg-stone-800 rounded-lg transition-colors cursor-pointer"
          >
            {isFullscreen ? (
              <Minimize2 className="w-4 h-4" />
            ) : (
              <Maximize2 className="w-4 h-4" />
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
