import React, { useState } from 'react';
import { Compass, Menu, X } from 'lucide-react';

export type AppSection = 'overview' | 'divination' | 'ai' | 'research' | 'database';

interface TopNavProps {
  activeSection: AppSection;
  onNavigate: (section: AppSection) => void;
  onQuickCast: () => void;
}

const NAV_ITEMS: Array<{ id: AppSection; label: string }> = [
  { id: 'overview', label: 'Tổng quan' },
  { id: 'divination', label: 'Bói toán' },
  { id: 'ai', label: 'AI Luận giải' },
  { id: 'research', label: 'Nghiên cứu' },
  { id: 'database', label: 'Hồ sơ & CSDL' },
];

export const TopNav: React.FC<TopNavProps> = ({
  activeSection,
  onNavigate,
  onQuickCast,
}) => {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-white/10 bg-[#07090f]/85 backdrop-blur-md">
      <div className="mx-auto flex max-w-[1440px] items-center justify-between gap-8 px-4 py-3.5 sm:px-6 lg:px-8">
        {/* Zone 1: Brand Title (single line, no adjacent pills/subtitles) */}
        <button
          type="button"
          onClick={() => onNavigate('overview')}
          className="flex items-center gap-2.5 text-left whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[#d4af37]"
        >
          <Compass className="h-5 w-5 text-[#d4af37]" aria-hidden="true" />
          <span className="font-display text-xl font-bold tracking-wide text-[#f4efe4]">
            Huyền Tàng AI
          </span>
        </button>

        {/* Zone 2: 5 concise single-line text nav links */}
        <nav
          aria-label="Điều hướng chính"
          className="hidden md:flex items-center gap-7 text-sm font-medium"
        >
          {NAV_ITEMS.map((item) => {
            const active = activeSection === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate(item.id)}
                className={`whitespace-nowrap shrink-0 border-b-2 py-1 transition-colors ${
                  active
                    ? 'border-[#d4af37] text-[#f5e3aa]'
                    : 'border-transparent text-slate-300 hover:border-white/25 hover:text-white'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: 1 Primary Action + Mobile Hamburger */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onQuickCast}
            className="whitespace-nowrap shrink-0 rounded-lg bg-[#d4af37] px-4 py-2 text-xs font-semibold text-[#0a0c12] transition-colors hover:bg-[#e5c158] focus-visible:outline-2 focus-visible:outline-white"
          >
            Lập quẻ nhanh
          </button>
          <button
            type="button"
            aria-label={mobileOpen ? 'Đóng menu điều hướng' : 'Mở menu điều hướng'}
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen((v) => !v)}
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-white/10 text-slate-200 hover:bg-white/5 md:hidden"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <nav
          aria-label="Điều hướng di động"
          className="border-t border-white/10 bg-[#0b0e17] px-4 py-3 md:hidden"
        >
          <div className="flex flex-col gap-1">
            {NAV_ITEMS.map((item) => {
              const active = activeSection === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    onNavigate(item.id);
                    setMobileOpen(false);
                  }}
                  className={`w-full rounded-lg px-3 py-2.5 text-left text-sm font-medium transition-colors ${
                    active
                      ? 'bg-[#d4af37]/15 text-[#f5e3aa]'
                      : 'text-slate-300 hover:bg-white/5 hover:text-white'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </div>
        </nav>
      )}
    </header>
  );
};
