import React from 'react';
import { Download } from 'lucide-react';

interface Props {
  onOpenArchive: () => void;
  onOpenExport: () => void;
}

export const DocumentaryTopNav: React.FC<Props> = ({
  onOpenArchive,
  onOpenExport
}) => {
  return (
    <header className="w-full bg-[#0e0d0c]/95 backdrop-blur-md border-b border-stone-800/80 sticky top-0 z-40">
      <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between gap-8">
        {/* Zone 1: Single text element wordmark */}
        <a
          href="#player-section"
          className="font-display text-xl font-bold tracking-tight text-[#f5f0e6] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-600 rounded"
        >
          Ất Dậu 1945
        </a>

        {/* Zone 2: 4 clean single-line navigation links */}
        <nav
          aria-label="Điều hướng chính"
          className="hidden md:flex items-center gap-7 text-sm font-medium text-stone-400"
        >
          <a
            href="#player-section"
            className="hover:text-[#f5f0e6] transition-colors whitespace-nowrap shrink-0"
          >
            Phim tài liệu
          </a>
          <a
            href="#chapters-section"
            className="hover:text-[#f5f0e6] transition-colors whitespace-nowrap shrink-0"
          >
            5 Hồi ký
          </a>
          <a
            href="#script-section"
            className="hover:text-[#f5f0e6] transition-colors whitespace-nowrap shrink-0"
          >
            Kịch bản thoại
          </a>
          <button
            type="button"
            onClick={onOpenArchive}
            className="hover:text-[#f5f0e6] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Tư liệu lịch sử
          </button>
        </nav>

        {/* Zone 3: 1 primary action */}
        <div className="shrink-0">
          <button
            type="button"
            onClick={onOpenExport}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold bg-amber-700 hover:bg-amber-600 text-[#f5f0e6] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Xuất video WebM</span>
          </button>
        </div>
      </div>
    </header>
  );
};
