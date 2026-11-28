import React, { useState } from 'react';
import { ArrowRight, BookOpen, Cpu, Globe, Search, Sliders, Volume2, VolumeX } from 'lucide-react';
import {
  AppSettings,
  DivinationReading,
  EsotericTradition,
  ModuleId,
  ModuleProgressItem,
  ScholarlyArticle,
  TraditionCategory,
  UserProfile
} from '../../esoteric/types';
import { AppSection } from './TopNav';

interface OverviewDashboardProps {
  traditions: EsotericTradition[];
  articles: ScholarlyArticle[];
  readings: DivinationReading[];
  activeProfile: UserProfile | null;
  progress: ModuleProgressItem[];
  settings: AppSettings;
  onNavigateSection: (section: AppSection) => void;
  onOpenModule: (moduleId: ModuleId) => void;
  onOpenAISynthesis: (readingId?: string) => void;
  onUpdateSettings: (next: Partial<AppSettings>) => void;
}

const FEATURED_MODULES: Array<{ id: ModuleId; label: string; subtitle: string; image: string }> = [
  {
    id: 'iching',
    label: 'Trung tâm Kinh Dịch & Tam Thức',
    subtitle: 'Gieo 3 đồng xu, phép Cỏ Thi Đại Diễn 49 cọng, 64 quẻ Chu Văn Vương & Quẻ Hỗ/Biến.',
    image: '/src/assets/images/module_eastern_oracle_1795095236595.jpg',
  },
  {
    id: 'tarot',
    label: 'Trung tâm Tarot, Kabbalah & Chiêm tinh',
    subtitle: 'Bộ 78 lá Rider-Waite-Smith, vòng tròn Hoàng Đạo xoay và bản đồ Cây Sự Sống.',
    image: '/src/assets/images/module_western_arcana_1795095236650.jpg',
  },
];

export const OverviewDashboard: React.FC<OverviewDashboardProps> = ({
  traditions,
  articles,
  readings,
  activeProfile,
  progress,
  settings,
  onNavigateSection,
  onOpenModule,
  onOpenAISynthesis,
  onUpdateSettings,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<TraditionCategory | 'Tất cả'>('Tất cả');
  const [readingArticle, setReadingArticle] = useState<ScholarlyArticle | null>(null);

  const categories: Array<TraditionCategory | 'Tất cả'> = [
    'Tất cả',
    'Dịch Học & Tam Thức',
    'Đông Phương Mệnh Lý',
    'Bài Tiên Tri & Biểu Tượng',
    'Chiêm Tinh & Số Học',
    'Tướng Pháp & Giải Mộng',
    'Huyền Học Cổ Đại & Phương Tây',
  ];

  const filteredTraditions = traditions.filter((t) => {
    const matchesCat = selectedCategory === 'Tất cả' || t.category === selectedCategory;
    const q = searchQuery.trim().toLowerCase();
    const matchesSearch =
      !q ||
      t.name.toLowerCase().includes(q) ||
      t.englishName.toLowerCase().includes(q) ||
      t.shortDesc.toLowerCase().includes(q) ||
      t.category.toLowerCase().includes(q);
    return matchesCat && matchesSearch;
  });

  const activeCount = progress.filter((p) => p.codeStatus === 'Hoạt động thực tế').length;

  return (
    <main className="mx-auto max-w-[1440px] px-4 py-8 sm:px-6 lg:px-8 space-y-12">
      {/* 1. Hero + 2. Thanh tìm kiếm huyền học + 3. AI Assistant Entry */}
      <section className="grid items-stretch gap-8 lg:grid-cols-12">
        <div className="lg:col-span-7 flex flex-col justify-between rounded-2xl border border-white/10 bg-[#0d111d] p-7 sm:p-9">
          <div>
            <p className="text-xs font-medium tracking-wide text-[#d4af37]">
              Kho tàng Huyền học Đối chiếu & Tính toán Thực nghiệm
            </p>
            <h1 className="font-display mt-3 text-4xl font-bold leading-tight text-[#f4efe4] sm:text-5xl text-balance">
              Huyền Tàng AI — Giải Mã Vũ Trụ Biểu Tượng Đông Tây
            </h1>
            <p className="mt-4 max-w-2xl text-base leading-relaxed text-slate-300">
              Hệ thống 20 trường phái tính toán độc lập từ Kinh Dịch, Tử Vi, Bát Tự, Tam Thức đến Tarot, Chiêm tinh đa nền văn minh, Thần số học và Tiên tri cổ đại — lưu trữ bền vững trên SQLite cục bộ.
            </p>

            {/* Live Esoteric Search Bar */}
            <div className="mt-6">
              <label htmlFor="home-search" className="sr-only">Tìm kiếm trường phái huyền học</label>
              <div className="relative">
                <Search className="pointer-events-none absolute left-3.5 top-3.5 h-4 w-4 text-slate-400" aria-hidden="true" />
                <input
                  id="home-search"
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Tìm nhanh: Kinh Dịch, Tử Vi, Kỳ Môn, Tarot, Tzolkin, Kabbalah, Bói Kiều..."
                  className="w-full rounded-xl border border-white/15 bg-[#07090f] py-3 pl-10 pr-4 text-sm text-white placeholder:text-slate-500 focus:border-[#d4af37] focus:outline-none"
                />
              </div>
            </div>
          </div>

          <div className="mt-7 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => onOpenModule('iching')}
              className="inline-flex items-center gap-2 rounded-lg bg-[#d4af37] px-5 py-2.5 text-sm font-semibold text-[#0a0c12] transition-colors hover:bg-[#e5c158]"
            >
              Mở Công cụ Bói toán
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => onOpenAISynthesis()}
              className="inline-flex items-center gap-2 rounded-lg border border-white/15 px-5 py-2.5 text-sm font-medium text-slate-200 transition-colors hover:bg-white/5"
            >
              <Cpu className="h-4 w-4 text-[#d4af37]" aria-hidden="true" />
              Trợ lý AI Luận giải
            </button>
          </div>
        </div>

        <div className="lg:col-span-5 relative overflow-hidden rounded-2xl border border-white/10 bg-[#0d111d]">
          <img
            src="/src/assets/images/hero_cosmic_astrolabe_1795095235816.jpg"
            alt="Thiên cầu huyền học bằng đồng cổ trong không gian vũ trụ"
            referrerPolicy="no-referrer"
            className="h-full min-h-[280px] w-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#07090f] via-[#07090f]/35 to-transparent" />
          <div className="absolute bottom-0 left-0 right-0 p-6">
            <p className="text-xs text-[#f5e3aa]">20 Module Độc Lập · Chế độ Khách tức thì</p>
            <p className="mt-1 text-sm text-slate-200">
              Không yêu cầu đăng nhập. Dữ liệu cá nhân được bảo toàn cục bộ trên thiết bị của bạn.
            </p>
          </div>
        </div>
      </section>

      {/* 5. Những công cụ nổi bật */}
      <section className="space-y-4">
        <div className="flex items-end justify-between gap-4">
          <div>
            <h2 className="font-display text-2xl font-bold text-[#f4efe4]">Những công cụ nổi bật</h2>
            <p className="text-sm text-slate-400">Khởi chạy nhanh các bộ máy tính toán cốt lõi</p>
          </div>
          <button
            type="button"
            onClick={() => onNavigateSection('divination')}
            className="text-xs font-medium text-[#d4af37] hover:underline"
          >
            Xem cả 20 module →
          </button>
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          {FEATURED_MODULES.map((feat) => (
            <button
              key={feat.id}
              type="button"
              onClick={() => onOpenModule(feat.id)}
              className="group relative overflow-hidden rounded-2xl border border-white/10 bg-[#0d111d] text-left transition-colors hover:border-[#d4af37]/50"
            >
              <div className="aspect-[16/9] w-full overflow-hidden">
                <img
                  src={feat.image}
                  alt={feat.label}
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                />
              </div>
              <div className="p-5">
                <h3 className="font-display text-2xl font-semibold text-[#f5e3aa]">{feat.label}</h3>
                <p className="mt-1.5 text-sm text-slate-300">{feat.subtitle}</p>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* 4. Danh mục 20 Trường phái */}
      <section className="space-y-5">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="font-display text-2xl font-bold text-[#f4efe4]">
              Danh mục 20 Trường phái Huyền học
            </h2>
            <p className="text-sm text-slate-400">
              Mỗi trường phái có công thức tính riêng, hướng dẫn, ví dụ minh họa và thư tịch kiểm chứng
            </p>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`whitespace-nowrap rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                  selectedCategory === cat
                    ? 'bg-[#d4af37] text-[#0a0c12]'
                    : 'border border-white/10 bg-[#0d111d] text-slate-300 hover:text-white'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {filteredTraditions.length === 0 ? (
          <div className="rounded-xl border border-white/10 bg-[#0d111d] p-8 text-center">
            <p className="text-sm text-slate-300">
              Không tìm thấy trường phái nào khớp với từ khóa &ldquo;{searchQuery}&rdquo;.
            </p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setSelectedCategory('Tất cả');
              }}
              className="mt-3 rounded-lg border border-[#d4af37]/50 px-4 py-1.5 text-xs font-medium text-[#f5e3aa] hover:bg-[#d4af37]/10"
            >
              Xóa bộ lọc tìm kiếm
            </button>
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {filteredTraditions.map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => onOpenModule(t.id)}
                className="flex flex-col justify-between rounded-xl border border-white/10 bg-[#0d111d] p-4 text-left transition-colors hover:border-[#d4af37]/50"
              >
                <div>
                  <p className="text-[11px] text-slate-400">{t.category}</p>
                  <h3 className="font-display mt-1 text-xl font-semibold text-[#f5e3aa]">
                    {t.name}
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-300 line-clamp-3">
                    {t.shortDesc}
                  </p>
                </div>
                <p className="mt-3 text-xs font-medium text-sky-300">Mở module →</p>
              </button>
            ))}
          </div>
        )}
      </section>

      {/* 6. Lịch sử xem bói & 7. Hồ sơ cá nhân & 8. Trung tâm nghiên cứu */}
      <section className="grid gap-6 lg:grid-cols-3">
        {/* 6. Lịch sử xem bói */}
        <div className="rounded-xl border border-white/10 bg-[#0d111d] p-5 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between">
              <h2 className="font-display text-xl font-bold text-[#f4efe4]">Lịch sử xem bói</h2>
              <span className="font-mono-tabular text-xs text-slate-400">{readings.length} bản ghi</span>
            </div>
            <div className="mt-4 space-y-2.5">
              {readings.length === 0 ? (
                <p className="text-xs text-slate-400">
                  Chưa có quẻ hoặc lá số nào được lưu. Kết quả tính toán từ bất kỳ module nào sẽ xuất hiện tại đây.
                </p>
              ) : (
                readings.slice(0, 4).map((r) => (
                  <button
                    key={r.id}
                    type="button"
                    onClick={() => onOpenAISynthesis(r.id)}
                    className="block w-full rounded-lg border border-white/10 bg-[#07090f] p-3 text-left text-xs hover:border-[#d4af37]/50"
                  >
                    <p className="font-semibold text-[#f5e3aa] truncate">{r.title}</p>
                    <p className="mt-0.5 text-slate-400 truncate">
                      {r.moduleName} · {new Date(r.createdAt).toLocaleDateString('vi-VN')}
                    </p>
                  </button>
                ))
              )}
            </div>
          </div>
          <button
            type="button"
            onClick={() => onNavigateSection('database')}
            className="mt-4 text-left text-xs font-medium text-[#d4af37] hover:underline"
          >
            Quản lý toàn bộ lịch sử →
          </button>
        </div>

        {/* 7. Hồ sơ cá nhân */}
        <div className="rounded-xl border border-white/10 bg-[#0d111d] p-5 flex flex-col justify-between">
          <div>
            <h2 className="font-display text-xl font-bold text-[#f4efe4]">Hồ sơ cá nhân</h2>
            {activeProfile ? (
              <div className="mt-4 space-y-2 text-xs text-slate-300">
                <p className="text-base font-semibold text-[#f5e3aa]">{activeProfile.displayName}</p>
                <p className="font-mono-tabular">
                  Sinh: {activeProfile.birthDate} · {activeProfile.birthTime}
                </p>
                <p>Nơi sinh: {activeProfile.birthPlace}</p>
                <p>Trọng tâm: {activeProfile.focusArea}</p>
              </div>
            ) : (
              <p className="mt-4 text-xs leading-relaxed text-slate-400">
                Bạn đang dùng ở <strong className="text-slate-200">Chế độ Khách</strong>. Có thể tạo hồ sơ ngày sinh tự nguyện để tự động điền vào Bát Tự, Tử Vi, Phong Thủy và Chiêm tinh.
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={() => onNavigateSection('database')}
            className="mt-4 text-left text-xs font-medium text-[#d4af37] hover:underline"
          >
            {activeProfile ? 'Chỉnh sửa hồ sơ & Sao lưu →' : 'Tạo hồ sơ cá nhân →'}
          </button>
        </div>

        {/* 8. Trung tâm nghiên cứu */}
        <div className="overflow-hidden rounded-xl border border-white/10 bg-[#0d111d] flex flex-col justify-between">
          <div>
            <div className="aspect-[16/9] w-full overflow-hidden">
              <img
                src="/src/assets/images/module_research_archive_1795095235975.jpg"
                alt="Thư viện bản đồ sao và cổ thư huyền học"
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover"
              />
            </div>
            <div className="p-5">
              <h2 className="font-display text-xl font-bold text-[#f4efe4]">Trung tâm Nghiên cứu</h2>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-300">
                Tìm kiếm Internet trực tiếp sách cổ, công thức và kiểm chứng độ tin cậy nguồn tài liệu.
              </p>
            </div>
          </div>
          <div className="px-5 pb-5">
            <button
              type="button"
              onClick={() => onNavigateSection('research')}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-sky-300 hover:underline"
            >
              <Globe className="h-3.5 w-3.5" aria-hidden="true" />
              Mở Tra cứu Trực tuyến →
            </button>
          </div>
        </div>
      </section>

      {/* 9. Các bài viết mới & 10. Bảng điều khiển hệ thống */}
      <section className="grid gap-6 lg:grid-cols-12">
        <div className="lg:col-span-8 rounded-xl border border-white/10 bg-[#0d111d] p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-2xl font-bold text-[#f4efe4]">Các bài viết chuyên khảo mới</h2>
            <BookOpen className="h-4 w-4 text-[#d4af37]" aria-hidden="true" />
          </div>
          <div className="grid gap-4 md:grid-cols-3">
            {articles.map((art) => (
              <button
                key={art.id}
                type="button"
                onClick={() => setReadingArticle(art)}
                className="rounded-xl border border-white/10 bg-[#07090f] p-4 text-left hover:border-[#d4af37]/50"
              >
                <p className="text-[11px] text-slate-400">
                  {art.category} · {art.readTime}
                </p>
                <h3 className="font-display mt-1.5 text-lg font-semibold text-[#f5e3aa]">
                  {art.title}
                </h3>
                <p className="mt-2 text-xs text-slate-300 line-clamp-3">{art.summary}</p>
              </button>
            ))}
          </div>

          {readingArticle && (
            <div className="rounded-xl border border-[#d4af37]/40 bg-[#07090f] p-5 space-y-2.5">
              <div className="flex items-start justify-between gap-4">
                <h3 className="font-display text-xl font-semibold text-[#f5e3aa]">{readingArticle.title}</h3>
                <button
                  type="button"
                  onClick={() => setReadingArticle(null)}
                  className="rounded border border-white/15 px-2.5 py-1 text-xs text-slate-300"
                >
                  Đóng
                </button>
              </div>
              {readingArticle.content.map((p, idx) => (
                <p key={idx} className="text-xs leading-relaxed text-slate-200">{p}</p>
              ))}
              <p className="text-[11px] text-slate-400">Nguồn: {readingArticle.sources.join(' · ')}</p>
            </div>
          )}
        </div>

        {/* 10. Bảng điều khiển hệ thống */}
        <div className="lg:col-span-4 rounded-xl border border-white/10 bg-[#0d111d] p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-2xl font-bold text-[#f4efe4]">Bảng điều khiển Hệ thống</h2>
            <Sliders className="h-4 w-4 text-[#d4af37]" aria-hidden="true" />
          </div>
          <div className="space-y-3 text-xs">
            <div className="flex items-center justify-between rounded-lg border border-white/10 bg-[#07090f] p-3">
              <span className="text-slate-300">Module hoạt động thực tế</span>
              <span className="font-mono-tabular font-semibold text-emerald-300">
                {activeCount}/{progress.length}
              </span>
            </div>
            <div className="flex items-center justify-between rounded-lg border border-white/10 bg-[#07090f] p-3">
              <span className="text-slate-300">Âm thanh tương tác</span>
              <button
                type="button"
                onClick={() => onUpdateSettings({ soundEnabled: !settings.soundEnabled })}
                className="inline-flex items-center gap-1.5 rounded border border-white/15 px-2.5 py-1 text-slate-200 hover:bg-white/5"
              >
                {settings.soundEnabled ? <Volume2 className="h-3.5 w-3.5 text-[#d4af37]" /> : <VolumeX className="h-3.5 w-3.5 text-slate-400" />}
                {settings.soundEnabled ? 'Đang bật' : 'Đang tắt'}
              </button>
            </div>
            <div className="flex items-center justify-between rounded-lg border border-white/10 bg-[#07090f] p-3">
              <span className="text-slate-300">Tối ưu cấu hình thấp</span>
              <button
                type="button"
                onClick={() => onUpdateSettings({ reducedMotion: !settings.reducedMotion })}
                className="rounded border border-white/15 px-2.5 py-1 text-slate-200 hover:bg-white/5"
              >
                {settings.reducedMotion ? 'Giảm hiệu ứng' : 'Đầy đủ'}
              </button>
            </div>
          </div>
          <button
            type="button"
            onClick={() => onNavigateSection('database')}
            className="w-full rounded-lg border border-[#d4af37]/50 py-2.5 text-xs font-medium text-[#f5e3aa] hover:bg-[#d4af37]/10"
          >
            Xem Tiến độ & Sao lưu SQLite
          </button>
        </div>
      </section>
    </main>
  );
};
