import React from 'react';
import { Play, RotateCcw, SlidersHorizontal } from 'lucide-react';

interface TitleScreenProps {
  hasSave: boolean;
  onStartNew: () => void;
  onContinue: () => void;
  onOpenSettings: () => void;
}

export const TitleScreen: React.FC<TitleScreenProps> = ({
  hasSave,
  onStartNew,
  onContinue,
  onOpenSettings
}) => {
  return (
    <div className="fixed inset-0 z-20 flex flex-col justify-between p-6 sm:p-10 pointer-events-none">
      {/* Subtle top-left gradient scrim for crisp legibility over bright sky */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            'linear-gradient(105deg, rgba(9, 14, 11, 0.82) 0%, rgba(9, 14, 11, 0.42) 45%, rgba(9, 14, 11, 0.12) 100%)'
        }}
      />

      {/* Top/Left Negative-Space Composition */}
      <div className="relative z-10 max-w-xl mt-6 sm:mt-14 space-y-6 pointer-events-auto">
        {/* Bespoke inline SVG crest emblem */}
        <div className="flex items-center gap-4">
          <svg
            viewBox="0 0 64 64"
            className="w-14 h-14 shrink-0"
            aria-hidden="true"
          >
            <polygon
              points="32,4 58,20 58,44 32,60 6,44 6,20"
              fill="#141f18"
              stroke="#d4a359"
              strokeWidth="2.5"
            />
            <path
              d="M14 42 L26 22 L34 33 L42 19 L50 42 Z"
              fill="#2d5a42"
              stroke="#e9dec8"
              strokeWidth="1.6"
              strokeLinejoin="round"
            />
            <circle cx="32" cy="15" r="3.5" fill="#f59e0b" />
          </svg>
          <div>
            <div className="text-xs font-mono-tabular tracking-widest uppercase text-[#d4a359]">
              Phiêu Lưu Sinh Tồn 3D
            </div>
            <h1 className="font-display text-4xl sm:text-5xl font-extrabold tracking-tight text-[#f7f4ed] leading-tight">
              Đại Ngàn Sinh Tồn
            </h1>
          </div>
        </div>

        <p className="text-sm sm:text-base text-[#d2d9d3] max-w-md leading-relaxed">
          Khám phá thung lũng rừng núi 3D với chu kỳ ngày đêm, thời tiết biến đổi,
          thu thập tài nguyên, rèn vũ khí, dựng lều trú ẩn và thanh tẩy Đền Cổ.
        </p>

        {/* Up to 3 clean primary menu actions */}
        <div className="flex flex-wrap items-center gap-3 pt-1">
          <button
            type="button"
            data-start="true"
            onClick={(e) => {
              e.currentTarget.blur();
              onStartNew();
            }}
            className="inline-flex items-center gap-2.5 px-6 py-3 rounded-lg bg-[#d4a359] hover:bg-[#e2b670] text-[#111713] font-semibold text-base transition-colors cursor-pointer whitespace-nowrap shadow-lg"
          >
            <Play className="w-4 h-4 fill-current" />
            Bắt đầu chơi
          </button>

          {hasSave && (
            <button
              type="button"
              onClick={(e) => {
                e.currentTarget.blur();
                onContinue();
              }}
              className="inline-flex items-center gap-2 px-5 py-3 rounded-lg bg-[#1b2720]/95 hover:bg-[#24342b] border border-[#d4a359]/40 text-[#f2efe9] font-medium text-sm transition-colors cursor-pointer whitespace-nowrap"
            >
              <RotateCcw className="w-4 h-4 text-[#d4a359]" />
              Tiếp tục lưu
            </button>
          )}

          <button
            type="button"
            onClick={(e) => {
              e.currentTarget.blur();
              onOpenSettings();
            }}
            className="inline-flex items-center gap-2 px-4 py-3 rounded-lg bg-[#141c17]/90 hover:bg-[#1e2a23] border border-white/15 text-[#d7ded9] font-medium text-sm transition-colors cursor-pointer whitespace-nowrap"
          >
            <SlidersHorizontal className="w-4 h-4 text-[#9cb0a1]" />
            Cài đặt đồ họa
          </button>
        </div>
      </div>

      {/* Flat, borderless single-line control hint at bottom safe margin */}
      <div className="relative z-10 text-xs sm:text-sm text-[#c8d1ca]/90 font-mono-tabular">
        WASD Di chuyển · Kéo chuột Xoay 360° · Space Nhảy · C Ngồi · Click/F Tấn công · E Nhặt · I Túi đồ · B Dựng lều
      </div>
    </div>
  );
};
