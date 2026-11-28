import React, { useState } from 'react';
import { ExternalLink, Globe, Search } from 'lucide-react';
import {
  EsotericTradition,
  ResearchResultItem,
  ScholarlyArticle
} from '../../esoteric/types';

interface ResearchNote {
  id: string;
  query: string;
  items: ResearchResultItem[];
  synthesis: string;
  createdAt: string;
}

interface ResearchCenterViewProps {
  traditions: EsotericTradition[];
  articles: ScholarlyArticle[];
  savedNotes: ResearchNote[];
  onSavedNote: (note: ResearchNote) => void;
}

export const ResearchCenterView: React.FC<ResearchCenterViewProps> = ({
  traditions,
  articles,
  savedNotes,
  onSavedNote,
}) => {
  const [query, setQuery] = useState('');
  const [isSearching, setIsSearching] = useState(false);
  const [progressPct, setProgressPct] = useState(0);
  const [searchError, setSearchError] = useState<string | null>(null);
  const [activeNote, setActiveNote] = useState<ResearchNote | null>(savedNotes[0] ?? null);
  const [selectedTraditionId, setSelectedTraditionId] = useState<string>(traditions[0]?.id ?? 'iching');
  const [selectedArticle, setSelectedArticle] = useState<ScholarlyArticle | null>(null);

  const handleLiveSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;
    setSearchError(null);
    setIsSearching(true);
    setProgressPct(20);

    const timer = setInterval(() => {
      setProgressPct((p) => (p < 88 ? p + 14 : p));
    }, 350);

    try {
      const resp = await fetch('/api/research/search', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query: query.trim(), saveToDb: true }),
      });
      const data = await resp.json();
      if (!resp.ok) {
        throw new Error(data.error || 'Tìm kiếm trực tuyến thất bại.');
      }
      setProgressPct(100);
      setActiveNote(data);
      onSavedNote(data);
    } catch (err) {
      setSearchError(err instanceof Error ? err.message : 'Lỗi tìm kiếm Internet.');
    } finally {
      clearInterval(timer);
      setTimeout(() => setIsSearching(false), 250);
    }
  };

  const activeTradition = traditions.find((t) => t.id === selectedTraditionId) ?? traditions[0];

  return (
    <div className="mx-auto max-w-[1440px] px-4 py-8 sm:px-6 lg:px-8 space-y-8">
      {/* Live Internet Research */}
      <section className="rounded-xl border border-white/10 bg-[#0d111d] p-6 space-y-5">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-xs text-sky-300">Tìm kiếm Internet Trực tiếp (Google Search Grounding)</p>
            <h1 className="font-display mt-1 text-3xl font-bold text-[#f4efe4]">
              Trung tâm Nghiên cứu & Kiểm chứng Tài liệu Cổ
            </h1>
            <p className="mt-1.5 text-sm text-slate-300">
              Tra cứu trực tuyến sách cổ, công thức tính toán, tài liệu lịch sử và tự động đánh giá độ tin cậy nguồn.
            </p>
          </div>
        </div>

        <form onSubmit={handleLiveSearch} className="flex flex-col gap-3 sm:flex-row">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-slate-400" aria-hidden="true" />
            <input
              type="text"
              aria-label="Từ khóa tìm kiếm Internet"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Ví dụ: Sefer Yetzirah 32 paths, Thuật toán Kinh Phòng Nạp Giáp, Bói Kiều Nguyễn Du..."
              className="w-full rounded-lg border border-white/15 bg-[#07090f] py-2.5 pl-10 pr-4 text-sm text-white placeholder:text-slate-500 focus:border-[#d4af37] focus:outline-none"
            />
          </div>
          <button
            type="submit"
            disabled={isSearching}
            className="inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-lg bg-[#d4af37] px-5 py-2.5 text-sm font-semibold text-[#0a0c12] hover:bg-[#e5c158] disabled:opacity-60"
          >
            <Globe className="h-4 w-4" aria-hidden="true" />
            {isSearching ? 'Đang truy vấn Internet...' : 'Tìm kiếm trực tuyến'}
          </button>
        </form>

        {/* Internet Search Progress Bar */}
        {isSearching && (
          <div className="space-y-1.5" role="status" aria-label="Tiến trình tìm kiếm Internet">
            <div className="flex justify-between text-xs text-slate-400">
              <span>Đang thu thập & kiểm chứng nguồn tham khảo...</span>
              <span className="font-mono-tabular">{progressPct}%</span>
            </div>
            <div className="h-2 w-full overflow-hidden rounded-full bg-white/10">
              <div
                className="h-full bg-[#d4af37] transition-all duration-300"
                style={{ width: `${progressPct}%` }}
              />
            </div>
          </div>
        )}

        {searchError && (
          <div role="alert" className="rounded-lg border border-rose-500/40 bg-rose-950/30 p-4 text-sm text-rose-200">
            {searchError}
          </div>
        )}

        {activeNote && (
          <div className="space-y-4 border-t border-white/10 pt-5">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400">
              <span>Kết quả truy vấn: <strong className="text-white">{activeNote.query}</strong></span>
              <span>{new Date(activeNote.createdAt).toLocaleString('vi-VN')}</span>
            </div>
            <div className="rounded-xl border border-white/10 bg-[#07090f] p-4 text-sm leading-relaxed text-slate-200 whitespace-pre-line">
              {activeNote.synthesis}
            </div>
            {activeNote.items.length > 0 && (
              <div className="grid gap-3 md:grid-cols-2">
                {activeNote.items.map((item, idx) => (
                  <a
                    key={idx}
                    href={item.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="block rounded-xl border border-white/10 bg-[#07090f] p-4 transition-colors hover:border-[#d4af37]/50"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="font-semibold text-[#f5e3aa] text-sm">{item.title}</h3>
                      <ExternalLink className="h-3.5 w-3.5 shrink-0 text-slate-400" aria-hidden="true" />
                    </div>
                    <p className="mt-1 text-xs text-slate-400">
                      {item.source} · {item.publishedDate} · Độ tin cậy: <span className="text-sky-300">{item.reliability}</span>
                    </p>
                    <p className="mt-2 text-xs text-slate-300">{item.summary}</p>
                  </a>
                ))}
              </div>
            )}
          </div>
        )}
      </section>

      {/* Bách khoa toàn thư 20 Trường phái */}
      <section className="rounded-xl border border-white/10 bg-[#0d111d] p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-4">
          <div>
            <h2 className="font-display text-2xl font-bold text-[#f4efe4]">
              Thư viện 9 Tiêu chí Học thuật (20 Trường phái)
            </h2>
            <p className="text-xs text-slate-400">
              Nguồn gốc, Thư tịch, Nguyên lý, Công thức, Đầu vào, Quy trình, Ví dụ, Biến thể và Giới hạn.
            </p>
          </div>
          <select
            aria-label="Chọn trường phái để đọc hồ sơ học thuật"
            value={selectedTraditionId}
            onChange={(e) => setSelectedTraditionId(e.target.value)}
            className="rounded-lg border border-white/15 bg-[#07090f] px-3 py-2 text-sm text-white"
          >
            {traditions.map((t) => (
              <option key={t.id} value={t.id}>{t.name}</option>
            ))}
          </select>
        </div>

        <div className="grid gap-6 lg:grid-cols-2 text-sm text-slate-300">
          <div className="space-y-4">
            <div>
              <h3 className="font-semibold text-[#f5e3aa]">1. Nguồn gốc lịch sử</h3>
              <p className="mt-1 leading-relaxed">{activeTradition.origins}</p>
            </div>
            <div>
              <h3 className="font-semibold text-[#f5e3aa]">2. Tài liệu tham khảo</h3>
              <ul className="mt-1 space-y-1.5 text-xs">
                {activeTradition.references.map((r, i) => (
                  <li key={i}>
                    <strong className="text-white">{r.title}</strong> ({r.author}, {r.period}) — {r.note}
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h3 className="font-semibold text-[#f5e3aa]">3. Quy tắc & Nguyên lý</h3>
              <ul className="mt-1 list-disc pl-5 space-y-1">
                {activeTradition.principles.map((p, i) => <li key={i}>{p}</li>)}
              </ul>
            </div>
            <div>
              <h3 className="font-semibold text-[#f5e3aa]">4. Công thức tính toán</h3>
              <ul className="mt-1 list-disc pl-5 space-y-1 font-mono text-xs text-sky-200">
                {activeTradition.formulas.map((f, i) => <li key={i}>{f}</li>)}
              </ul>
            </div>
          </div>

          <div className="space-y-4">
            <div>
              <h3 className="font-semibold text-[#f5e3aa]">5. Dữ liệu đầu vào & 6. Quy trình</h3>
              <ul className="mt-1 list-disc pl-5 space-y-1">
                {activeTradition.inputsRequired.map((x, i) => <li key={i}>{x}</li>)}
              </ul>
              <ol className="mt-2 list-decimal pl-5 space-y-1">
                {activeTradition.procedure.map((x, i) => <li key={i}>{x}</li>)}
              </ol>
            </div>
            <div className="rounded-lg border border-white/10 bg-[#07090f] p-3.5 text-xs space-y-1">
              <h3 className="font-semibold text-white">7. Ví dụ: {activeTradition.workedExample.title}</h3>
              <p>Đầu vào: {activeTradition.workedExample.input}</p>
              <p className="text-sky-300">Tính toán: {activeTradition.workedExample.calculation}</p>
              <p className="text-emerald-300">Kết luận: {activeTradition.workedExample.conclusion}</p>
            </div>
            <div>
              <h3 className="font-semibold text-[#f5e3aa]">8. Phiên bản khác nhau</h3>
              <p className="mt-1">{activeTradition.variants.join(' · ')}</p>
            </div>
            <div>
              <h3 className="font-semibold text-amber-300">9. Giới hạn phương pháp</h3>
              <ul className="mt-1 list-disc pl-5 space-y-1">
                {activeTradition.limitations.map((l, i) => <li key={i}>{l}</li>)}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Scholarly Articles */}
      <section className="rounded-xl border border-white/10 bg-[#0d111d] p-6 space-y-4">
        <h2 className="font-display text-2xl font-bold text-[#f4efe4]">Các bài viết chuyên khảo</h2>
        <div className="grid gap-4 md:grid-cols-3">
          {articles.map((art) => (
            <button
              key={art.id}
              type="button"
              onClick={() => setSelectedArticle(art)}
              className="rounded-xl border border-white/10 bg-[#07090f] p-4 text-left transition-colors hover:border-[#d4af37]/50"
            >
              <p className="text-xs text-slate-400">
                {art.category} · {art.date} · {art.readTime}
              </p>
              <h3 className="font-display mt-2 text-lg font-semibold text-[#f5e3aa]">
                {art.title}
              </h3>
              <p className="mt-2 text-xs leading-relaxed text-slate-300">{art.summary}</p>
            </button>
          ))}
        </div>

        {selectedArticle && (
          <div className="rounded-xl border border-[#d4af37]/40 bg-[#07090f] p-5 space-y-3">
            <div className="flex items-start justify-between gap-4">
              <h3 className="font-display text-2xl font-semibold text-[#f5e3aa]">
                {selectedArticle.title}
              </h3>
              <button
                type="button"
                onClick={() => setSelectedArticle(null)}
                className="rounded-lg border border-white/15 px-3 py-1 text-xs text-slate-300 hover:text-white"
              >
                Đóng
              </button>
            </div>
            <div className="space-y-2 text-sm leading-relaxed text-slate-200">
              {selectedArticle.content.map((p, i) => <p key={i}>{p}</p>)}
            </div>
            <p className="text-xs text-slate-400">Nguồn: {selectedArticle.sources.join(' · ')}</p>
          </div>
        )}
      </section>
    </div>
  );
};
