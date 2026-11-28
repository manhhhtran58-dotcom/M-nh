import React, { useState } from 'react';
import { BookOpen, Calculator, FileText, History } from 'lucide-react';
import {
  DivinationReading,
  EsotericTradition,
  ModuleId,
  TraditionCategory,
  UserProfile
} from '../../esoteric/types';
import { EasternModulesView } from './EasternModulesView';
import { WesternGlobalModulesView } from './WesternGlobalModulesView';

interface DivinationWorkspaceProps {
  traditions: EsotericTradition[];
  selectedModuleId: ModuleId;
  onSelectModule: (id: ModuleId) => void;
  activeProfile: UserProfile | null;
  readings: DivinationReading[];
  reducedMotion: boolean;
  onSaveReading: (reading: DivinationReading) => Promise<void>;
  onNavigateToAI: (readingId?: string) => void;
}

const EASTERN_IDS = new Set<ModuleId>([
  'iching',
  'ziwei',
  'bazi',
  'fengshui',
  'meihua',
  'liuyao',
  'qimen',
  'liuren',
  'taiyi',
]);

export const DivinationWorkspace: React.FC<DivinationWorkspaceProps> = ({
  traditions,
  selectedModuleId,
  onSelectModule,
  activeProfile,
  readings,
  reducedMotion,
  onSaveReading,
  onNavigateToAI,
}) => {
  const [subTab, setSubTab] = useState<'practice' | 'guide' | 'history' | 'references'>('practice');
  const [categoryFilter, setCategoryFilter] = useState<TraditionCategory | 'Tất cả'>('Tất cả');
  const [lastSavedId, setLastSavedId] = useState<string | undefined>(undefined);

  const activeTradition =
    traditions.find((t) => t.id === selectedModuleId) ?? traditions[0];

  const categories: Array<TraditionCategory | 'Tất cả'> = [
    'Tất cả',
    'Dịch Học & Tam Thức',
    'Đông Phương Mệnh Lý',
    'Bài Tiên Tri & Biểu Tượng',
    'Chiêm Tinh & Số Học',
    'Tướng Pháp & Giải Mộng',
    'Huyền Học Cổ Đại & Phương Tây',
  ];

  const filteredTraditions =
    categoryFilter === 'Tất cả'
      ? traditions
      : traditions.filter((t) => t.category === categoryFilter);

  const moduleReadings = readings.filter((r) => r.moduleId === activeTradition.id);

  const handleSave = async (
    title: string,
    question: string,
    inputJson: Record<string, unknown>,
    computedJson: Record<string, unknown>,
    summary: string
  ) => {
    const id = `rd-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    const entry: DivinationReading = {
      id,
      moduleId: activeTradition.id,
      moduleName: activeTradition.name,
      title,
      question,
      profileId: activeProfile?.id,
      inputJson,
      computedJson,
      traditionalSummary: summary,
      createdAt: new Date().toISOString(),
    };
    setLastSavedId(id);
    await onSaveReading(entry);
  };

  return (
    <div className="mx-auto max-w-[1440px] px-4 py-8 sm:px-6 lg:px-8">
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Left Sidebar: 20 Dedicated Modules */}
        <aside className="lg:col-span-3 space-y-4">
          <div className="rounded-xl border border-white/10 bg-[#0d111d] p-4">
            <h2 className="font-display text-lg font-semibold text-[#f5e3aa]">
              20 Trung tâm Huyền học
            </h2>
            <p className="mt-1 text-xs text-slate-400">
              Mỗi trường phái vận hành độc lập theo công thức riêng.
            </p>
            <div className="mt-3">
              <label htmlFor="mod-cat" className="sr-only">Lọc theo nhóm trường phái</label>
              <select
                id="mod-cat"
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value as TraditionCategory | 'Tất cả')}
                className="w-full rounded-lg border border-white/15 bg-[#07090f] px-3 py-2 text-xs text-slate-200"
              >
                {categories.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>
            <div className="mt-3 max-h-[520px] space-y-1 overflow-y-auto pr-1">
              {filteredTraditions.map((t) => {
                const active = t.id === activeTradition.id;
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => {
                      onSelectModule(t.id);
                      setSubTab('practice');
                    }}
                    className={`w-full rounded-lg px-3 py-2 text-left text-xs transition-colors ${
                      active
                        ? 'bg-[#d4af37]/15 font-semibold text-[#f5e3aa]'
                        : 'text-slate-300 hover:bg-white/5 hover:text-white'
                    }`}
                  >
                    <span className="block truncate">{t.name}</span>
                    <span className="block truncate text-[11px] font-normal text-slate-400">
                      {t.englishName}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </aside>

        {/* Main Workspace Viewport */}
        <section className="lg:col-span-9 space-y-6">
          <div className="rounded-xl border border-white/10 bg-[#0d111d] p-6">
            <div className="flex flex-wrap items-start justify-between gap-4 border-b border-white/10 pb-5">
              <div>
                <p className="text-xs text-slate-400">
                  {activeTradition.category} · {activeTradition.englishName}
                </p>
                <h1 className="font-display mt-1 text-3xl font-bold text-[#f4efe4]">
                  {activeTradition.name}
                </h1>
                <p className="mt-2 max-w-3xl text-sm leading-relaxed text-slate-300">
                  {activeTradition.shortDesc}
                </p>
              </div>
              {activeProfile && (
                <div className="text-right text-xs text-slate-400">
                  <p>Hồ sơ đang áp dụng</p>
                  <p className="font-medium text-[#f5e3aa]">{activeProfile.displayName}</p>
                  <p className="font-mono-tabular">{activeProfile.birthDate}</p>
                </div>
              )}
            </div>

            {/* 4 Module Tabs */}
            <div className="mt-4 flex flex-wrap gap-2" role="tablist" aria-label="Thành phần module">
              {[
                { id: 'practice', label: 'Thực hành & Tính toán', icon: Calculator },
                { id: 'guide', label: 'Hướng dẫn & Công thức', icon: BookOpen },
                { id: 'history', label: `Lịch sử (${moduleReadings.length})`, icon: History },
                { id: 'references', label: 'Tài liệu & Giới hạn', icon: FileText },
              ].map((tab) => {
                const Icon = tab.icon;
                const active = subTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    role="tab"
                    aria-selected={active}
                    type="button"
                    onClick={() => setSubTab(tab.id as typeof subTab)}
                    className={`inline-flex items-center gap-2 whitespace-nowrap rounded-lg px-3.5 py-2 text-xs font-medium transition-colors ${
                      active
                        ? 'bg-[#d4af37] text-[#0a0c12]'
                        : 'border border-white/10 text-slate-300 hover:bg-white/5 hover:text-white'
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                    {tab.label}
                  </button>
                );
              })}
            </div>

            {/* Tab Content */}
            <div className="mt-6">
              {subTab === 'practice' && (
                <>
                  {EASTERN_IDS.has(activeTradition.id) ? (
                    <EasternModulesView
                      moduleId={activeTradition.id}
                      activeProfile={activeProfile}
                      onSaveResult={handleSave}
                      onSendToAI={() => onNavigateToAI(lastSavedId)}
                    />
                  ) : (
                    <WesternGlobalModulesView
                      moduleId={activeTradition.id}
                      activeProfile={activeProfile}
                      reducedMotion={reducedMotion}
                      onSaveResult={handleSave}
                      onSendToAI={() => onNavigateToAI(lastSavedId)}
                    />
                  )}
                </>
              )}

              {subTab === 'guide' && (
                <div className="space-y-6 text-sm text-slate-200">
                  <div>
                    <h3 className="text-base font-semibold text-[#f5e3aa]">1. Quy tắc & Nguyên lý</h3>
                    <ul className="mt-2 list-disc space-y-1.5 pl-5 text-slate-300">
                      {activeTradition.principles.map((p, i) => <li key={i}>{p}</li>)}
                    </ul>
                  </div>
                  <div>
                    <h3 className="text-base font-semibold text-[#f5e3aa]">2. Công thức tính toán</h3>
                    <ul className="mt-2 list-disc space-y-1.5 pl-5 font-mono text-xs text-sky-200">
                      {activeTradition.formulas.map((f, i) => <li key={i}>{f}</li>)}
                    </ul>
                  </div>
                  <div className="grid gap-6 md:grid-cols-2">
                    <div>
                      <h3 className="text-base font-semibold text-[#f5e3aa]">3. Dữ liệu đầu vào</h3>
                      <ul className="mt-2 list-disc space-y-1 pl-5 text-slate-300">
                        {activeTradition.inputsRequired.map((inp, i) => <li key={i}>{inp}</li>)}
                      </ul>
                    </div>
                    <div>
                      <h3 className="text-base font-semibold text-[#f5e3aa]">4. Quy trình thực hành</h3>
                      <ol className="mt-2 list-decimal space-y-1 pl-5 text-slate-300">
                        {activeTradition.procedure.map((step, i) => <li key={i}>{step}</li>)}
                      </ol>
                    </div>
                  </div>
                  <div className="rounded-xl border border-white/10 bg-[#07090f] p-4 space-y-2">
                    <h3 className="text-sm font-semibold text-white">
                      Ví dụ minh họa: {activeTradition.workedExample.title}
                    </h3>
                    <p className="text-xs text-slate-400">Đầu vào: {activeTradition.workedExample.input}</p>
                    <p className="text-xs text-sky-200">Tính toán: {activeTradition.workedExample.calculation}</p>
                    <p className="text-xs text-emerald-300">Kết luận: {activeTradition.workedExample.conclusion}</p>
                  </div>
                </div>
              )}

              {subTab === 'history' && (
                <div className="space-y-3">
                  {moduleReadings.length === 0 ? (
                    <div className="rounded-xl border border-white/10 bg-[#07090f] p-6 text-center text-sm text-slate-400">
                      Chưa có kết quả nào được lưu trong {activeTradition.name}. Hãy thực hành lập quẻ ở tab đầu tiên.
                    </div>
                  ) : (
                    moduleReadings.map((r) => (
                      <div key={r.id} className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-white/10 bg-[#07090f] p-4">
                        <div className="min-w-0 flex-1">
                          <p className="font-semibold text-[#f5e3aa]">{r.title}</p>
                          <p className="mt-0.5 text-xs text-slate-400">
                            {r.question} · {new Date(r.createdAt).toLocaleString('vi-VN')}
                          </p>
                          <p className="mt-1.5 text-xs text-slate-300">{r.traditionalSummary}</p>
                        </div>
                        <button
                          type="button"
                          onClick={() => onNavigateToAI(r.id)}
                          className="whitespace-nowrap rounded-lg border border-[#d4af37]/50 px-3.5 py-1.5 text-xs font-medium text-[#f5e3aa] hover:bg-[#d4af37]/10"
                        >
                          Luận giải AI
                        </button>
                      </div>
                    ))
                  )}
                </div>
              )}

              {subTab === 'references' && (
                <div className="space-y-6 text-sm text-slate-300">
                  <div>
                    <h3 className="text-base font-semibold text-[#f5e3aa]">Nguồn gốc lịch sử</h3>
                    <p className="mt-2 leading-relaxed">{activeTradition.origins}</p>
                  </div>
                  <div>
                    <h3 className="text-base font-semibold text-[#f5e3aa]">Tài liệu tham khảo gốc</h3>
                    <div className="mt-2 space-y-2">
                      {activeTradition.references.map((ref, i) => (
                        <div key={i} className="rounded-lg border border-white/10 bg-[#07090f] p-3 text-xs">
                          <p className="font-semibold text-white">{ref.title}</p>
                          <p className="mt-0.5 text-slate-400">{ref.author} · {ref.period}</p>
                          <p className="mt-1 text-slate-300">{ref.note}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                  <div className="grid gap-6 md:grid-cols-2">
                    <div>
                      <h3 className="text-base font-semibold text-[#f5e3aa]">Các phiên bản & Trường phái</h3>
                      <ul className="mt-2 list-disc space-y-1 pl-5">
                        {activeTradition.variants.map((v, i) => <li key={i}>{v}</li>)}
                      </ul>
                    </div>
                    <div>
                      <h3 className="text-base font-semibold text-amber-300">Giới hạn của phương pháp</h3>
                      <ul className="mt-2 list-disc space-y-1 pl-5">
                        {activeTradition.limitations.map((lim, i) => <li key={i}>{lim}</li>)}
                      </ul>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};
