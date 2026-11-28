import { Download } from 'lucide-react';

interface EditorialTopBarProps {
  onDownload: () => void;
}

export function EditorialTopBar({ onDownload }: EditorialTopBarProps) {
  return (
    <header className="w-full bg-white border-b border-stone-200">
      <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between gap-8">
        <a
          href="#showcase"
          className="text-lg font-bold tracking-tight text-stone-900 whitespace-nowrap shrink-0"
        >
          Phòng Ảnh Tư Liệu
        </a>

        <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-stone-600">
          <a
            href="#showcase"
            className="hover:text-stone-900 transition-colors whitespace-nowrap shrink-0"
          >
            Ảnh minh họa
          </a>
          <a
            href="#customize"
            className="hover:text-stone-900 transition-colors whitespace-nowrap shrink-0"
          >
            Tùy chỉnh khung
          </a>
          <a
            href="#details"
            className="hover:text-stone-900 transition-colors whitespace-nowrap shrink-0"
          >
            Thông số ảnh
          </a>
        </nav>

        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={onDownload}
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-red-700 hover:bg-red-800 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Download className="w-4 h-4" />
            <span>Tải ảnh xuống</span>
          </button>
        </div>
      </div>
    </header>
  );
}
