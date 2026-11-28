import React, { useEffect, useState } from 'react';
import { Cpu, Sparkles } from 'lucide-react';
import { DivinationReading, UserProfile } from '../../esoteric/types';
import { mysticAudio } from '../../esoteric/soundEffects';

interface AISynthesisViewProps {
  readings: DivinationReading[];
  activeProfile: UserProfile | null;
  preselectedReadingId?: string;
  onSaveAnalysis: (readingId: string, analysis: NonNullable<DivinationReading['aiAnalysis']>) => Promise<void>;
}

const TOPICS = [
  'Tổng quan vận trình',
  'Học tập & Thi cử',
  'Công việc & Sự nghiệp',
  'Tài chính & Đầu tư',
  'Tình cảm & Gia đạo',
  'Vận trình Ngày / Tháng / Năm',
];

export const AISynthesisView: React.FC<AISynthesisViewProps> = ({
  readings,
  activeProfile,
  preselectedReadingId,
  onSaveAnalysis,
}) => {
  const [selectedIds, setSelectedIds] = useState<string[]>(() =>
    preselectedReadingId ? [preselectedReadingId] : readings[0]?.id ? [readings[0].id] : []
  );
  const [level, setLevel] = useState<'quick' | 'deep' | 'cross_school'>('deep');
  const [topic, setTopic] = useState<string>('Tổng quan vận trình');
  const [question, setQuestion] = useState<string>('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<DivinationReading['aiAnalysis'] | null>(null);

  useEffect(() => {
    if (preselectedReadingId) {
      setSelectedIds([preselectedReadingId]);
      const found = readings.find((r) => r.id === preselectedReadingId);
      if (found?.aiAnalysis) setResult(found.aiAnalysis);
    }
  }, [preselectedReadingId, readings]);

  const toggleReading = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const handleAnalyze = async () => {
    setError(null);
    setIsLoading(true);
    mysticAudio.playChime(528);

    const chosenReadings = readings.filter((r) => selectedIds.includes(r.id));
    try {
      const resp = await fetch('/api/ai/interpret', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          level,
          topic,
          question,
          profile: activeProfile,
          readings: chosenReadings,
          focusTraditions: chosenReadings.map((r) => r.moduleName),
        }),
      });
      const data = await resp.json();
      if (!resp.ok) {
        throw new Error(data.error || 'Không thể kết nối dịch vụ AI.');
      }
      setResult(data);
      if (chosenReadings[0]) {
        await onSaveAnalysis(chosenReadings[0].id, data);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Lỗi phân tích AI.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-[1440px] px-4 py-8 sm:px-6 lg:px-8 space-y-6">
      <div className="rounded-xl border border-white/10 bg-[#0d111d] p-6">
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-white/10 pb-5">
          <div>
            <p className="text-xs text-[#d4af37]">Trung tâm Luận giải Đối chiếu</p>
            <h1 className="font-display mt-1 text-3xl font-bold text-[#f4efe4]">
              AI Tổng Hợp & Phân Tích Đa Trường Phái
            </h1>
            <p className="mt-2 max-w-3xl text-sm text-slate-300">
              Hệ thống tách bạch rõ ràng giữa <strong className="text-white">Dữ liệu tính được</strong>,{' '}
              <strong className="text-white">Diễn giải truyền thống</strong> và{' '}
              <strong className="text-white">Nhận định dự báo chưa kiểm chứng</strong> — không tạo số liệu giả lập.
            </p>
          </div>
          {activeProfile && (
            <div className="text-right text-xs text-slate-400">
              <p>Hồ sơ liên kết</p>
              <p className="font-medium text-[#f5e3aa]">{activeProfile.displayName}</p>
            </div>
          )}
        </div>

        <div className="mt-6 grid gap-6 lg:grid-cols-12">
          {/* Controls Column */}
          <div className="lg:col-span-5 space-y-5">
            <div>
              <label className="mb-2 block text-xs font-semibold text-slate-300">
                1. Chọn cấp độ luận giải
              </label>
              <div className="grid grid-cols-3 gap-2">
                {[
                  { id: 'quick', label: '1. Xem nhanh' },
                  { id: 'deep', label: '2. Chuyên sâu' },
                  { id: 'cross_school', label: '3. Đa trường phái' },
                ].map((lv) => (
                  <button
                    key={lv.id}
                    type="button"
                    onClick={() => setLevel(lv.id as typeof level)}
                    className={`rounded-lg px-2.5 py-2 text-xs font-medium transition-colors ${
                      level === lv.id
                        ? 'bg-[#d4af37] text-[#0a0c12]'
                        : 'border border-white/15 text-slate-300 hover:bg-white/5'
                    }`}
                  >
                    {lv.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label htmlFor="ai-topic" className="mb-1.5 block text-xs font-semibold text-slate-300">
                2. Lĩnh vực trọng tâm
              </label>
              <select
                id="ai-topic"
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                className="w-full rounded-lg border border-white/15 bg-[#07090f] px-3 py-2.5 text-sm text-white"
              >
                {TOPICS.map((t) => (
                  <option key={t} value={t}>{t}</option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="ai-q" className="mb-1.5 block text-xs font-semibold text-slate-300">
                3. Câu hỏi hoặc bối cảnh thực tế của bạn
              </label>
              <textarea
                id="ai-q"
                rows={3}
                value={question}
                onChange={(e) => setQuestion(e.target.value)}
                placeholder="Ví dụ: So sánh quẻ Kinh Dịch vừa gieo với Bát Tự của tôi trong giai đoạn chuyển việc..."
                className="w-full rounded-lg border border-white/15 bg-[#07090f] p-3 text-sm text-white"
              />
            </div>

            <div>
              <p className="mb-2 text-xs font-semibold text-slate-300">
                4. Đính kèm kết quả đã tính toán từ CSDL ({selectedIds.length} đã chọn)
              </p>
              <div className="max-h-56 space-y-2 overflow-y-auto pr-1">
                {readings.length === 0 ? (
                  <p className="rounded-lg border border-white/10 bg-[#07090f] p-3 text-xs text-slate-400">
                    Chưa có quẻ/lá số nào được lưu. Bạn vẫn có thể hỏi AI theo hồ sơ cá nhân hoặc lập quẻ ở mục Bói toán trước.
                  </p>
                ) : (
                  readings.slice(0, 15).map((r) => {
                    const checked = selectedIds.includes(r.id);
                    return (
                      <label
                        key={r.id}
                        className={`flex cursor-pointer items-start gap-2.5 rounded-lg border p-2.5 text-xs transition-colors ${
                          checked
                            ? 'border-[#d4af37]/60 bg-[#d4af37]/10'
                            : 'border-white/10 bg-[#07090f] hover:border-white/25'
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => toggleReading(r.id)}
                          className="mt-0.5 accent-[#d4af37]"
                        />
                        <div className="min-w-0 flex-1">
                          <p className="font-semibold text-white truncate">{r.title}</p>
                          <p className="text-slate-400 truncate">{r.moduleName} · {new Date(r.createdAt).toLocaleDateString('vi-VN')}</p>
                        </div>
                      </label>
                    );
                  })
                )}
              </div>
            </div>

            <button
              type="button"
              onClick={handleAnalyze}
              disabled={isLoading}
              className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[#d4af37] px-5 py-3 text-sm font-semibold text-[#0a0c12] transition-colors hover:bg-[#e5c158] disabled:opacity-60"
            >
              <Sparkles className="h-4 w-4" aria-hidden="true" />
              {isLoading ? 'AI đang tổng hợp & đối chiếu dữ liệu...' : 'Bắt đầu luận giải AI'}
            </button>
          </div>

          {/* Result Column */}
          <div className="lg:col-span-7">
            {isLoading && (
              <div className="flex min-h-[320px] flex-col items-center justify-center rounded-xl border border-[#d4af37]/30 bg-[#07090f] p-8 text-center">
                <Cpu className="h-10 w-10 animate-spin text-[#d4af37]" aria-hidden="true" />
                <p className="font-display mt-4 text-xl text-[#f5e3aa]">
                  Đang đối chiếu dữ liệu tính toán & thư tịch truyền thống...
                </p>
                <p className="mt-1 text-xs text-slate-400">
                  Phân tách dữ kiện thực tế, diễn giải cổ điển và khuyến nghị ứng dụng.
                </p>
              </div>
            )}

            {error && !isLoading && (
              <div role="alert" className="rounded-xl border border-rose-500/40 bg-rose-950/30 p-5 text-sm text-rose-200">
                <p className="font-semibold">Không thể thực hiện luận giải AI</p>
                <p className="mt-1">{error}</p>
              </div>
            )}

            {!isLoading && !error && result && (
              <div className="space-y-4">
                <div className="rounded-xl border border-sky-500/30 bg-[#07090f] p-4">
                  <h3 className="text-xs font-semibold tracking-wide text-sky-300">
                    1. DỮ LIỆU TÍNH ĐƯỢC (KHÁCH QUAN)
                  </h3>
                  <ul className="mt-2 list-disc space-y-1.5 pl-5 text-sm text-slate-200">
                    {result.computedFacts.map((item, i) => <li key={i}>{item}</li>)}
                  </ul>
                </div>

                <div className="rounded-xl border border-[#d4af37]/30 bg-[#07090f] p-4">
                  <h3 className="text-xs font-semibold tracking-wide text-[#f5e3aa]">
                    2. DIỄN GIẢI TRUYỀN THỐNG & CƠ SỞ LÝ LUẬN
                  </h3>
                  <ul className="mt-2 list-disc space-y-1.5 pl-5 text-sm text-slate-200">
                    {result.traditionalMeaning.map((item, i) => <li key={i}>{item}</li>)}
                  </ul>
                </div>

                <div className="rounded-xl border border-amber-500/30 bg-[#07090f] p-4">
                  <h3 className="text-xs font-semibold tracking-wide text-amber-300">
                    3. DỰ BÁO CHƯA KIỂM CHỨNG & GIỚI HẠN PHƯƠNG PHÁP
                  </h3>
                  <ul className="mt-2 list-disc space-y-1.5 pl-5 text-sm text-slate-300">
                    {result.unverifiedSpeculation.map((item, i) => <li key={i}>{item}</li>)}
                  </ul>
                </div>

                <div className="rounded-xl border border-emerald-500/30 bg-[#07090f] p-4">
                  <h3 className="text-xs font-semibold tracking-wide text-emerald-300">
                    4. LỜI KHUYÊN THỰC TẾ
                  </h3>
                  <ul className="mt-2 list-disc space-y-1.5 pl-5 text-sm text-slate-200">
                    {result.practicalAdvice.map((item, i) => <li key={i}>{item}</li>)}
                  </ul>
                </div>
              </div>
            )}

            {!isLoading && !error && !result && (
              <div className="flex min-h-[320px] flex-col items-center justify-center rounded-xl border border-white/10 bg-[#07090f] p-8 text-center text-sm text-slate-400">
                Chọn cấp độ, lĩnh vực và nhấn <strong className="mx-1 text-[#f5e3aa]">Bắt đầu luận giải AI</strong> để phân tích hồ sơ và các kết quả đã tính.
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
