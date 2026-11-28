import React, { useState } from 'react';
import { X, Download, Film, FileText, CheckCircle2 } from 'lucide-react';
import {
  DOCUMENTARY_ACTS,
  DOCUMENTARY_SUBTITLES,
  formatTime
} from '../video/timeline';
import { documentaryAudio } from '../video/audioEngine';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  onStartRecording: (durationSeconds: number, fromStart: boolean) => void;
  isRecording: boolean;
  recordedBlob: Blob | null;
  recordingProgress: number;
  onResetRecording: () => void;
}

export const ExportVideoModal: React.FC<Props> = ({
  isOpen,
  onClose,
  onStartRecording,
  isRecording,
  recordedBlob,
  recordingProgress,
  onResetRecording
}) => {
  const [recordDuration, setRecordDuration] = useState<number>(600);
  const [fromStart, setFromStart] = useState<boolean>(true);
  const [downloadSuccess, setDownloadSuccess] = useState(false);

  if (!isOpen) return null;

  const handleDownloadVideo = () => {
    if (!recordedBlob) return;
    const url = URL.createObjectURL(recordedBlob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Nan_Doi_1945_Phim_Tai_Lieu_10_Phut.webm`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    setDownloadSuccess(true);
    setTimeout(() => setDownloadSuccess(false), 3000);
  };

  const handleDownloadScreenplay = () => {
    const lines = [
      '============================================================',
      'ẤT DẬU 1945 - PHIM TÀI LIỆU LỊCH SỬ (THỜI LƯỢNG: 10:00)',
      'Độ dài chuẩn: 600 Giây | 5 Hồi Ký | 15 Phân Cảnh | 30 Lời Bình',
      '============================================================\n'
    ];

    DOCUMENTARY_ACTS.forEach((act) => {
      lines.push(`\n>>> ${act.titleVi.toUpperCase()} (${act.timeRange}) <<<`);
      lines.push(`Bối cảnh: ${act.historicalDate} · ${act.location}`);
      lines.push(`Tóm tắt: ${act.synopsisVi}`);
      lines.push('--- LỜI BÌNH SONG NGỮ ---');

      const actSubs = DOCUMENTARY_SUBTITLES.filter(
        (s) => s.startTime >= act.startTime && s.startTime < act.endTime
      );
      actSubs.forEach((s) => {
        lines.push(`[${formatTime(s.startTime)}] ${s.speaker}: "${s.textVi}"`);
        lines.push(`        EN: "${s.textEn}"`);
      });
    });

    const blob = new Blob([lines.join('\n')], {
      type: 'text/plain;charset=utf-8'
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'Kich_Ban_Nan_Doi_1945_10_Phut.txt';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="export-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm"
    >
      <div className="relative w-full max-w-2xl bg-[#141210] border border-stone-700 rounded-xl shadow-2xl flex flex-col overflow-hidden text-[#f5f0e6]">
        <div className="px-6 py-4 border-b border-stone-800 flex items-center justify-between">
          <div>
            <h2
              id="export-modal-title"
              className="font-display text-xl font-bold text-[#f5f0e6]"
            >
              Xuất Video WebM &amp; Kịch Bản 10 Phút
            </h2>
            <p className="text-xs text-stone-400 mt-0.5">
              Ghi hình trực tiếp từ khung hình Canvas, giọng đọc AI tự nhiên và nhạc nền Web Audio
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng cửa sổ xuất video"
            className="p-2 text-stone-400 hover:text-[#f5f0e6] hover:bg-stone-800 rounded-lg transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-5">
          {/* WebM Recorder Card */}
          <div className="p-5 rounded-lg bg-[#0e0d0c] border border-stone-800 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-sm font-semibold text-[#f5f0e6]">
                Ghi &amp; Xuất Tệp Video (.webm)
              </h3>
              <span className="text-xs font-mono-tabular text-stone-400">
                1280 × 720 · 30 FPS
              </span>
            </div>

            <p className="text-xs text-stone-400 leading-relaxed">
              Hệ thống đồng bộ chuyển động khung hình, giọng đọc AI tự nhiên và nhạc nền vào tệp video WebM chuẩn (hình ảnh sạch, không bị chữ che khuất).
            </p>

            {!isRecording && !recordedBlob && (
              <div className="space-y-3">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs text-stone-400 mr-1">
                    Thời lượng ghi:
                  </span>
                  {[
                    { sec: 600, label: 'Trọn bộ 10 phút (600s)' },
                    { sec: 120, label: 'Hồi I — 2 phút (120s)' },
                    { sec: 30, label: 'Trích đoạn 30 giây' },
                    { sec: 15, label: 'Trích đoạn 15 giây' }
                  ].map((opt) => (
                    <button
                      key={opt.sec}
                      type="button"
                      onClick={() => setRecordDuration(opt.sec)}
                      aria-pressed={recordDuration === opt.sec}
                      className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors cursor-pointer ${
                        recordDuration === opt.sec
                          ? 'border-amber-600 bg-amber-900/40 text-[#f5f0e6]'
                          : 'border-stone-800 text-stone-400 hover:text-[#f5f0e6]'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>

                <label className="flex items-center gap-2.5 text-xs text-stone-300 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={fromStart}
                    onChange={(e) => setFromStart(e.target.checked)}
                    className="w-4 h-4 accent-amber-600 rounded cursor-pointer"
                  />
                  <span>Tự động phát lại từ 00:00 khi bắt đầu ghi hình</span>
                </label>
              </div>
            )}

            {isRecording && (
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs font-mono-tabular">
                  <span className="text-amber-400 font-semibold">
                    Đang ghi hình phim tài liệu...
                  </span>
                  <span className="text-stone-300">{recordingProgress}%</span>
                </div>
                <div className="h-2 w-full bg-stone-800 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-amber-600 transition-all duration-150"
                    style={{ width: `${recordingProgress}%` }}
                  />
                </div>
              </div>
            )}

            <div className="flex flex-wrap items-center gap-3 pt-1">
              {!isRecording && !recordedBlob && (
                <button
                  type="button"
                  onClick={() => {
                    documentaryAudio.init();
                    documentaryAudio.resume();
                    onStartRecording(recordDuration, fromStart);
                  }}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-amber-700 hover:bg-amber-600 text-[#f5f0e6] text-xs font-semibold transition-colors cursor-pointer"
                >
                  <Film className="w-4 h-4" />
                  <span>
                    Bắt đầu ghi (
                    {recordDuration >= 60
                      ? `${recordDuration / 60} phút`
                      : `${recordDuration} giây`}
                    )
                  </span>
                </button>
              )}

              {recordedBlob && (
                <>
                  <button
                    type="button"
                    onClick={handleDownloadVideo}
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-emerald-700 hover:bg-emerald-600 text-white text-xs font-semibold transition-colors cursor-pointer"
                  >
                    {downloadSuccess ? (
                      <CheckCircle2 className="w-4 h-4" />
                    ) : (
                      <Download className="w-4 h-4" />
                    )}
                    <span>
                      {downloadSuccess
                        ? 'Đã tải video WebM'
                        : 'Tải video WebM về máy'}
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={onResetRecording}
                    className="px-3 py-2.5 rounded-lg bg-stone-800 hover:bg-stone-700 text-stone-300 text-xs font-medium cursor-pointer"
                  >
                    Ghi bản khác
                  </button>
                </>
              )}
            </div>
          </div>

          {/* Screenplay Export Card */}
          <div className="p-5 rounded-lg bg-[#0e0d0c] border border-stone-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <FileText className="w-4 h-4 text-amber-400" />
                <h3 className="text-sm font-semibold text-[#f5f0e6]">
                  Tải Kịch Bản Lời Bình 10 Phút (.txt)
                </h3>
              </div>
              <p className="text-xs text-stone-400">
                Bao gồm 5 hồi ký, 30 phân đoạn lời bình song ngữ Việt – Anh và mốc thời gian chi tiết
              </p>
            </div>
            <button
              type="button"
              onClick={handleDownloadScreenplay}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-stone-800 hover:bg-stone-700 text-stone-200 text-xs font-semibold border border-stone-700 shrink-0 cursor-pointer"
            >
              <Download className="w-4 h-4" />
              <span>Tải kịch bản</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
