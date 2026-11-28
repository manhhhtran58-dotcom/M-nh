import { useEffect } from 'react';
import { X, Download } from 'lucide-react';

interface ImageLightboxModalProps {
  isOpen: boolean;
  imageSrc: string;
  imageAlt: string;
  filterCss: string;
  title: string;
  subtitle: string;
  onClose: () => void;
  onDownload: () => void;
}

export function ImageLightboxModal({
  isOpen,
  imageSrc,
  imageAlt,
  filterCss,
  title,
  subtitle,
  onClose,
  onDownload,
}: ImageLightboxModalProps) {
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Xem ảnh toàn màn hình"
      className="fixed inset-0 z-50 bg-neutral-950 flex flex-col justify-between p-4 sm:p-8"
      onClick={onClose}
    >
      <div
        className="flex items-center justify-between gap-4 text-white max-w-7xl w-full mx-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="min-w-0">
          <h2 className="text-base sm:text-lg font-semibold truncate">{title}</h2>
          <p className="text-xs text-neutral-400 truncate">{subtitle}</p>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onDownload}
            className="inline-flex items-center gap-2 px-4 py-2 bg-red-700 hover:bg-red-600 text-white text-sm font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Download className="w-4 h-4" />
            <span>Tải ảnh xuống</span>
          </button>
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng xem toàn màn hình"
            className="inline-flex items-center justify-center w-10 h-10 rounded-lg bg-neutral-800 hover:bg-neutral-700 text-white transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      </div>

      <div
        className="flex-1 flex items-center justify-center my-4 min-h-0"
        onClick={(e) => e.stopPropagation()}
      >
        <img
          src={imageSrc}
          alt={imageAlt}
          referrerPolicy="no-referrer"
          style={{ filter: filterCss }}
          className="max-h-full max-w-full object-contain rounded-lg shadow-2xl"
        />
      </div>
    </div>
  );
}
