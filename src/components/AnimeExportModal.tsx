import React, { useState } from 'react';
import { X, Download, Video, FileText, CheckCircle2, Film } from 'lucide-react';
import { ANIME_ACTS, ANIME_SUBTITLES } from '../anime/timeline';
import { animeAudio } from '../anime/audioEngine';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  canvasElement: HTMLCanvasElement | null;
  onStartRecording: (durationSeconds: number) => void;
  isRecording: boolean;
  recordedBlob: Blob | null;
  recordingProgress: number;
}

export const AnimeExportModal: React.FC<Props> = ({
  isOpen,
  onClose,
  onStartRecording,
  isRecording,
  recordedBlob,
  recordingProgress
}) => {
  const [recordDuration, setRecordDuration] = useState<number>(15);
  const [downloadSuccess, setDownloadSuccess] = useState(false);

  if (!isOpen) return null;

  const handleDownloadVideo = () => {
    if (!recordedBlob) return;
    const url = URL.createObjectURL(recordedBlob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Quy_Cau_Anime_5Min_Clip.webm`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    setDownloadSuccess(true);
    setTimeout(() => setDownloadSuccess(false), 3000);
  };

  const handleDownloadScreenplay = () => {
    const lines = [
      "============================================================",
      "QUỶ CẨU (THE DEMON HOUND OF ROOFS) - ANIME KỊCH BẢN 5 PHÚT",
      "Thể loại: Hoạt hình Siêu nhiên / Kinh dị Dân gian / Shonen Dark Fantasy",
      "Thời lượng: 05:00 (300 Giây) | Tỷ lệ: 2.39:1 CinemaScope",
      "============================================================\n"
    ];

    ANIME_ACTS.forEach(act => {
      lines.push(`\n>>> ${act.titleVi.toUpperCase()} (${act.timeRange}) <<<`);
      lines.push(`Tóm tắt: ${act.synopsisVi}`);
      lines.push(`BGM Theme: ${act.bgmTheme}`);
      lines.push("--- DANH SÁCH THOẠI & PHỤ ĐỀ ---");

      const actSubs = ANIME_SUBTITLES.filter(s => s.startTime >= act.startTime && s.startTime < act.endTime);
      actSubs.forEach(s => {
        lines.push(`[${Math.floor(s.startTime / 60)}:${(s.startTime % 60).toString().padStart(2, '0')}] ${s.speaker}: "${s.textVi}"`);
        lines.push(`      EN: "${s.textEn}"`);
      });
    });

    const blob = new Blob([lines.join('\n')], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Kich_Ban_Quy_Cau_Anime_5Phut.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md">
      <div className="relative w-full max-w-2xl bg-zinc-950 border border-red-900/60 rounded-3xl shadow-2xl flex flex-col overflow-hidden text-zinc-100">
        {/* Header */}
        <div className="px-6 py-5 border-b border-zinc-900 flex items-center justify-between bg-gradient-to-r from-red-950/40 via-zinc-950 to-zinc-950">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-red-950/80 border border-red-800 text-red-400">
              <Download className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-white flex items-center gap-2">
                Xuất Video & Kịch Bản Phim Anime
              </h2>
              <p className="text-xs text-zinc-400">
                Ghi hình video WebM trực tiếp từ Canvas hoặc tải trọn bộ kịch bản 5 phút
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-zinc-400 hover:text-white hover:bg-zinc-800/80 rounded-full transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 space-y-6">
          {/* Card 1: WebM Video Recorder */}
          <div className="p-5 rounded-2xl bg-zinc-900/60 border border-zinc-800 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <Video className="w-5 h-5 text-red-400" />
                <h3 className="text-sm font-bold text-white">
                  Ghi & Xuất Video Chuẩn WebM 60 FPS
                </h3>
              </div>
              <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-red-950 text-red-300 border border-red-900">
                MediaRecorder + Canvas Stream
              </span>
            </div>

            <p className="text-xs text-zinc-300 leading-relaxed">
              Hệ thống sẽ đồng bộ hóa hình ảnh hoạt họa 60 khung hình/giây và âm thanh vòm Web Audio để xuất file video WebM tương thích mọi thiết bị.
            </p>

            {/* Duration Selector */}
            {!isRecording && !recordedBlob && (
              <div className="flex items-center gap-3">
                <span className="text-xs text-zinc-400">Thời lượng ghi mẫu:</span>
                {[10, 15, 30].map(sec => (
                  <button
                    key={sec}
                    onClick={() => setRecordDuration(sec)}
                    className={`px-3 py-1 rounded-lg text-xs font-semibold border transition-all ${
                      recordDuration === sec
                        ? 'border-red-500 bg-red-950/60 text-white'
                        : 'border-zinc-800 text-zinc-400 hover:text-white'
                    }`}
                  >
                    {sec} Giây
                  </button>
                ))}
              </div>
            )}

            {/* Recording State */}
            {isRecording && (
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-red-400 font-bold flex items-center gap-1.5 animate-pulse">
                    <span className="w-2 h-2 rounded-full bg-red-500" />
                    Đang ghi hình video hoạt họa... ({recordingProgress}%)
                  </span>
                </div>
                <div className="h-2 w-full bg-zinc-800 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-red-600 to-amber-500 transition-all duration-100"
                    style={{ width: `${recordingProgress}%` }}
                  />
                </div>
              </div>
            )}

            {/* Action Buttons */}
            <div className="flex items-center gap-3 pt-1">
              {!isRecording && !recordedBlob && (
                <button
                  onClick={() => {
                    animeAudio.init();
                    animeAudio.resume();
                    onStartRecording(recordDuration);
                  }}
                  className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-red-600 to-red-800 text-white text-xs font-bold hover:from-red-500 hover:to-red-700 shadow-md shadow-red-950/50 flex items-center gap-2"
                >
                  <Film className="w-4 h-4" />
                  Bắt Đầu Ghi Hình ({recordDuration}s)
                </button>
              )}

              {recordedBlob && (
                <button
                  onClick={handleDownloadVideo}
                  className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold shadow-md shadow-emerald-950/50 flex items-center gap-2"
                >
                  {downloadSuccess ? <CheckCircle2 className="w-4 h-4" /> : <Download className="w-4 h-4" />}
                  {downloadSuccess ? 'Đã tải thành công!' : 'Tải Video (.webm) Về Máy'}
                </button>
              )}
            </div>
          </div>

          {/* Card 2: Screenplay & Dialogue Download */}
          <div className="p-5 rounded-2xl bg-zinc-900/60 border border-zinc-800 flex items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <FileText className="w-5 h-5 text-amber-400" />
                <h3 className="text-sm font-bold text-white">
                  Tải Toàn Bộ Kịch Bản 5 Phút (Screenplay)
                </h3>
              </div>
              <p className="text-xs text-zinc-400">
                Bao gồm 5 hồi, 20 phân cảnh lời thoại, chỉ đạo đạo diễn và âm nhạc
              </p>
            </div>
            <button
              onClick={handleDownloadScreenplay}
              className="px-4 py-2.5 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-zinc-200 text-xs font-bold border border-zinc-700 flex items-center gap-2 shrink-0"
            >
              <Download className="w-4 h-4" />
              Tải File (.txt)
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
