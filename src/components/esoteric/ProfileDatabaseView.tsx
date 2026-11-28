import React, { useState } from 'react';
import { Download, RotateCcw, Trash2, Upload, UserCheck } from 'lucide-react';
import {
  AppSettings,
  ChangelogEntry,
  DivinationReading,
  ModuleProgressItem,
  UserProfile
} from '../../esoteric/types';

interface ProfileDatabaseViewProps {
  profiles: UserProfile[];
  activeProfile: UserProfile | null;
  readings: DivinationReading[];
  progress: ModuleProgressItem[];
  changelog: ChangelogEntry[];
  settings: AppSettings;
  onSelectProfile: (id: string | null) => void;
  onSaveProfile: (profile: Omit<UserProfile, 'id' | 'updatedAt'> & { id?: string }) => Promise<void>;
  onDeleteProfile: (id: string) => Promise<void>;
  onDeleteReading: (id: string) => Promise<void>;
  onNavigateToAI: (readingId: string) => void;
  onRestoreBackup: (json: unknown) => Promise<void>;
  onResetAllData: () => Promise<void>;
  onUpdateSettings: (next: Partial<AppSettings>) => void;
  onAddChangelog: (phase: string, title: string, details: string) => Promise<void>;
}

export const ProfileDatabaseView: React.FC<ProfileDatabaseViewProps> = ({
  profiles,
  activeProfile,
  readings,
  progress,
  changelog,
  settings,
  onSelectProfile,
  onSaveProfile,
  onDeleteProfile,
  onDeleteReading,
  onNavigateToAI,
  onRestoreBackup,
  onResetAllData,
  onUpdateSettings,
  onAddChangelog,
}) => {
  const [displayName, setDisplayName] = useState(activeProfile?.displayName || '');
  const [birthDate, setBirthDate] = useState(activeProfile?.birthDate || '1995-08-15');
  const [birthTime, setBirthTime] = useState(activeProfile?.birthTime || '10:30');
  const [gender, setGender] = useState<'male' | 'female' | 'other'>(activeProfile?.gender || 'male');
  const [birthPlace, setBirthPlace] = useState(activeProfile?.birthPlace || 'Việt Nam');
  const [focusArea, setFocusArea] = useState(activeProfile?.focusArea || 'Sự nghiệp & Học thuật');

  const [historyFilter, setHistoryFilter] = useState('');
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);

  const [newLogTitle, setNewLogTitle] = useState('');
  const [newLogDetails, setNewLogDetails] = useState('');

  const handleProfileSubmit = async (e: React.FormEvent, updateExisting = false) => {
    e.preventDefault();
    if (!displayName.trim()) return;
    await onSaveProfile({
      id: updateExisting && activeProfile ? activeProfile.id : undefined,
      displayName: displayName.trim(),
      birthDate,
      birthTime,
      gender,
      birthPlace,
      focusArea,
    });
    setStatusMsg(
      updateExisting && activeProfile
        ? 'Đã cập nhật hồ sơ đang chọn vào SQLite.'
        : 'Đã lưu hồ sơ mới cục bộ vào SQLite.'
    );
  };

  const handleExportBackup = async () => {
    const resp = await fetch('/api/backup');
    const data = await resp.json();
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `huyen-tang-ai-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setStatusMsg('Đã tải xuống tệp sao lưu JSON.');
  };

  const handleImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const text = await file.text();
    const parsed = JSON.parse(text);
    await onRestoreBackup(parsed);
    setStatusMsg('Đã khôi phục dữ liệu từ bản sao lưu.');
  };

  const filteredReadings = readings.filter((r) =>
    `${r.title} ${r.moduleName} ${r.question}`.toLowerCase().includes(historyFilter.toLowerCase())
  );

  return (
    <div className="mx-auto max-w-[1440px] px-4 py-8 sm:px-6 lg:px-8 space-y-8">
      {statusMsg && (
        <div role="status" className="rounded-lg border border-[#d4af37]/40 bg-[#d4af37]/10 px-4 py-2.5 text-xs text-[#f5e3aa]">
          {statusMsg}
        </div>
      )}

      {/* Privacy & Guest Mode + Profile Form */}
      <div className="grid gap-6 lg:grid-cols-12">
        <section className="lg:col-span-6 rounded-xl border border-white/10 bg-[#0d111d] p-6 space-y-5">
          <div className="flex items-start justify-between gap-4 border-b border-white/10 pb-4">
            <div>
              <h1 className="font-display text-2xl font-bold text-[#f4efe4]">
                Hồ sơ Cá nhân & Quyền Riêng tư
              </h1>
              <p className="mt-1 text-xs text-slate-400">
                Chế độ Khách mặc định: không yêu cầu đăng nhập, lưu cục bộ trên SQLite và trình duyệt.
              </p>
            </div>
            <UserCheck className="h-5 w-5 text-[#d4af37]" aria-hidden="true" />
          </div>

          <form onSubmit={handleProfileSubmit} className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="prof-name" className="mb-1 block text-xs text-slate-300">Tên hiển thị (tự nguyện)</label>
                <input
                  id="prof-name"
                  type="text"
                  required
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  placeholder="Ví dụ: Nguyễn Minh Anh"
                  className="w-full rounded-lg border border-white/15 bg-[#07090f] px-3 py-2 text-sm text-white"
                />
              </div>
              <div>
                <label htmlFor="prof-gender" className="mb-1 block text-xs text-slate-300">Giới tính (cho Bát Trạch/Tử Vi)</label>
                <select
                  id="prof-gender"
                  value={gender}
                  onChange={(e) => setGender(e.target.value as 'male' | 'female' | 'other')}
                  className="w-full rounded-lg border border-white/15 bg-[#07090f] px-3 py-2 text-sm text-white"
                >
                  <option value="male">Nam</option>
                  <option value="female">Nữ</option>
                  <option value="other">Khác</option>
                </select>
              </div>
              <div>
                <label htmlFor="prof-date" className="mb-1 block text-xs text-slate-300">Ngày sinh</label>
                <input
                  id="prof-date"
                  type="date"
                  value={birthDate}
                  onChange={(e) => setBirthDate(e.target.value)}
                  className="font-mono-tabular w-full rounded-lg border border-white/15 bg-[#07090f] px-3 py-2 text-sm text-white"
                />
              </div>
              <div>
                <label htmlFor="prof-time" className="mb-1 block text-xs text-slate-300">Giờ sinh</label>
                <input
                  id="prof-time"
                  type="time"
                  value={birthTime}
                  onChange={(e) => setBirthTime(e.target.value)}
                  className="font-mono-tabular w-full rounded-lg border border-white/15 bg-[#07090f] px-3 py-2 text-sm text-white"
                />
              </div>
              <div>
                <label htmlFor="prof-place" className="mb-1 block text-xs text-slate-300">Nơi sinh</label>
                <input
                  id="prof-place"
                  type="text"
                  value={birthPlace}
                  onChange={(e) => setBirthPlace(e.target.value)}
                  className="w-full rounded-lg border border-white/15 bg-[#07090f] px-3 py-2 text-sm text-white"
                />
              </div>
              <div>
                <label htmlFor="prof-focus" className="mb-1 block text-xs text-slate-300">Chủ đề quan tâm</label>
                <input
                  id="prof-focus"
                  type="text"
                  value={focusArea}
                  onChange={(e) => setFocusArea(e.target.value)}
                  className="w-full rounded-lg border border-white/15 bg-[#07090f] px-3 py-2 text-sm text-white"
                />
              </div>
            </div>
            <div className="flex flex-wrap gap-3">
              <button
                type="submit"
                className="rounded-lg bg-[#d4af37] px-5 py-2.5 text-sm font-semibold text-[#0a0c12] hover:bg-[#e5c158]"
              >
                Lưu hồ sơ mới
              </button>
              {activeProfile && (
                <button
                  type="button"
                  onClick={(e) => handleProfileSubmit(e, true)}
                  className="rounded-lg border border-[#d4af37]/50 px-4 py-2.5 text-sm font-medium text-[#f5e3aa] hover:bg-[#d4af37]/10"
                >
                  Cập nhật "{activeProfile.displayName}"
                </button>
              )}
            </div>
          </form>

          {profiles.length > 0 && (
            <div className="space-y-2 border-t border-white/10 pt-4">
              <p className="text-xs font-semibold text-slate-300">Danh sách hồ sơ đã lưu ({profiles.length})</p>
              {profiles.map((p) => (
                <div
                  key={p.id}
                  className={`flex items-center justify-between gap-3 rounded-lg border p-3 text-xs ${
                    activeProfile?.id === p.id ? 'border-[#d4af37]/60 bg-[#d4af37]/10' : 'border-white/10 bg-[#07090f]'
                  }`}
                >
                  <div>
                    <p className="font-semibold text-white">{p.displayName}</p>
                    <p className="font-mono-tabular text-slate-400">{p.birthDate} · {p.birthTime} · {p.birthPlace}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        onSelectProfile(p.id);
                        setDisplayName(p.displayName);
                        setBirthDate(p.birthDate);
                        setBirthTime(p.birthTime);
                        setGender(p.gender);
                        setBirthPlace(p.birthPlace);
                        setFocusArea(p.focusArea);
                      }}
                      className="rounded border border-white/15 px-2.5 py-1 text-slate-200 hover:bg-white/5"
                    >
                      {activeProfile?.id === p.id ? 'Đang chọn' : 'Áp dụng'}
                    </button>
                    <button
                      type="button"
                      aria-label={`Xóa hồ sơ ${p.displayName}`}
                      onClick={() => onDeleteProfile(p.id)}
                      className="rounded border border-rose-500/30 p-1.5 text-rose-300 hover:bg-rose-950/40"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* System Controls, Backup/Restore & Settings */}
        <section className="lg:col-span-6 rounded-xl border border-white/10 bg-[#0d111d] p-6 space-y-5">
          <div className="border-b border-white/10 pb-4">
            <h2 className="font-display text-2xl font-bold text-[#f4efe4]">
              Quản trị Dữ liệu & Tùy chỉnh Hệ thống
            </h2>
            <p className="mt-1 text-xs text-slate-400">
              Sao lưu, khôi phục, xóa toàn bộ dữ liệu cá nhân và tối ưu hiệu ứng cho thiết bị cấu hình thấp.
            </p>
          </div>

          <div className="space-y-3">
            <div className="flex items-center justify-between gap-4 rounded-lg border border-white/10 bg-[#07090f] p-3.5 text-sm">
              <div>
                <p id="lbl-sound" className="font-medium text-white">Âm thanh tương tác (Web Audio)</p>
                <p className="text-xs text-slate-400">Tiếng chuông & đồng xu khi gieo quẻ hoặc lật bài</p>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={settings.soundEnabled}
                aria-labelledby="lbl-sound"
                onClick={() => onUpdateSettings({ soundEnabled: !settings.soundEnabled })}
                className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full border transition-colors ${
                  settings.soundEnabled
                    ? 'border-[#d4af37] bg-[#d4af37]'
                    : 'border-white/20 bg-white/10'
                }`}
              >
                <span
                  className={`inline-block h-4 w-4 rounded-full transition-transform ${
                    settings.soundEnabled
                      ? 'translate-x-5.5 bg-[#0a0c12]'
                      : 'translate-x-1 bg-slate-300'
                  }`}
                />
              </button>
            </div>

            <div className="flex items-center justify-between gap-4 rounded-lg border border-white/10 bg-[#07090f] p-3.5 text-sm">
              <div>
                <p id="lbl-motion" className="font-medium text-white">Chế độ giảm hiệu ứng (Tiết kiệm pin / Mobile yếu)</p>
                <p className="text-xs text-slate-400">Tắt chuyển động sao nền, quỹ đạo quay và rút ngắn hiệu ứng lật bài</p>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={settings.reducedMotion}
                aria-labelledby="lbl-motion"
                onClick={() => onUpdateSettings({ reducedMotion: !settings.reducedMotion })}
                className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full border transition-colors ${
                  settings.reducedMotion
                    ? 'border-[#d4af37] bg-[#d4af37]'
                    : 'border-white/20 bg-white/10'
                }`}
              >
                <span
                  className={`inline-block h-4 w-4 rounded-full transition-transform ${
                    settings.reducedMotion
                      ? 'translate-x-5.5 bg-[#0a0c12]'
                      : 'translate-x-1 bg-slate-300'
                  }`}
                />
              </button>
            </div>
          </div>

          <div className="flex flex-wrap gap-3 border-t border-white/10 pt-4">
            <button
              type="button"
              onClick={handleExportBackup}
              className="inline-flex items-center gap-2 rounded-lg border border-[#d4af37]/50 px-4 py-2 text-xs font-medium text-[#f5e3aa] hover:bg-[#d4af37]/10"
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              Xuất sao lưu JSON
            </button>

            <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-white/15 px-4 py-2 text-xs font-medium text-slate-200 hover:bg-white/5">
              <Upload className="h-3.5 w-3.5" aria-hidden="true" />
              Khôi phục từ JSON
              <input type="file" accept=".json" onChange={handleImportFile} className="sr-only" />
            </label>

            {!confirmReset ? (
              <button
                type="button"
                onClick={() => setConfirmReset(true)}
                className="inline-flex items-center gap-2 rounded-lg border border-rose-500/40 px-4 py-2 text-xs font-medium text-rose-300 hover:bg-rose-950/30"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                Xóa dữ liệu cá nhân
              </button>
            ) : (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={async () => {
                    await onResetAllData();
                    setConfirmReset(false);
                    setStatusMsg('Đã xóa toàn bộ hồ sơ và lịch sử lập quẻ cá nhân.');
                  }}
                  className="rounded-lg bg-rose-600 px-3 py-2 text-xs font-semibold text-white"
                >
                  Xác nhận xóa
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmReset(false)}
                  className="rounded-lg border border-white/15 px-3 py-2 text-xs text-slate-300"
                >
                  Hủy
                </button>
              </div>
            )}
          </div>
        </section>
      </div>

      {/* Readings History Table */}
      <section className="rounded-xl border border-white/10 bg-[#0d111d] p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h2 className="font-display text-2xl font-bold text-[#f4efe4]">
            Lịch sử Lập quẻ & Trải bài ({readings.length})
          </h2>
          <input
            type="text"
            aria-label="Tìm kiếm lịch sử lập quẻ"
            value={historyFilter}
            onChange={(e) => setHistoryFilter(e.target.value)}
            placeholder="Lọc theo tên quẻ, trường phái..."
            className="w-full max-w-xs rounded-lg border border-white/15 bg-[#07090f] px-3 py-2 text-xs text-white"
          />
        </div>

        {filteredReadings.length === 0 ? (
          <p className="rounded-lg border border-white/10 bg-[#07090f] p-6 text-center text-sm text-slate-400">
            Chưa có bản ghi nào khớp bộ lọc.
          </p>
        ) : (
          <div className="divide-y divide-white/10 rounded-xl border border-white/10 bg-[#07090f]">
            {filteredReadings.map((r) => (
              <div key={r.id} className="flex flex-wrap items-center justify-between gap-4 p-4 text-xs">
                <div className="min-w-0 flex-1">
                  <p className="font-semibold text-[#f5e3aa]">{r.title}</p>
                  <p className="mt-0.5 text-slate-400">
                    {r.moduleName} · {r.question} · {new Date(r.createdAt).toLocaleString('vi-VN')}
                  </p>
                  <p className="mt-1 text-slate-300">{r.traditionalSummary}</p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => onNavigateToAI(r.id)}
                    className="rounded-lg border border-[#d4af37]/50 px-3 py-1.5 font-medium text-[#f5e3aa] hover:bg-[#d4af37]/10"
                  >
                    Luận giải AI
                  </button>
                  <button
                    type="button"
                    aria-label={`Xóa kết quả ${r.title}`}
                    onClick={() => onDeleteReading(r.id)}
                    className="rounded-lg border border-rose-500/30 p-1.5 text-rose-300 hover:bg-rose-950/40"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Project Progress & Architecture Memory System */}
      <section className="rounded-xl border border-white/10 bg-[#0d111d] p-6 space-y-6">
        <div className="border-b border-white/10 pb-4">
          <h2 className="font-display text-2xl font-bold text-[#f4efe4]">
            Hệ thống Ghi nhớ Tiến độ & Tài liệu Kiến trúc
          </h2>
          <p className="mt-1 text-xs text-slate-400">
            Theo dõi trạng thái từng module (20/20 trường phái), nghiên cứu, giới hạn kỹ thuật và nhật ký thay đổi trong SQLite.
          </p>
        </div>

        <div className="rounded-xl border border-white/10 bg-[#07090f] p-4 text-xs text-slate-300 space-y-1.5">
          <p className="font-semibold text-[#f5e3aa]">Tài liệu Kiến trúc Phần mềm (Architecture Blueprint)</p>
          <p>
            • <strong>Frontend:</strong> React 19 + TypeScript + Tailwind CSS v4, tách module hóa từng trường phái (`EasternModulesView`, `WesternGlobalModulesView`, `AISynthesisView`, `ResearchCenterView`, `ProfileDatabaseView`).
          </p>
          <p>
            • <strong>Pure Calculation Engines:</strong> `easternEngines.ts` & `westernGlobalEngines.ts` tách biệt logic toán học khỏi UI, đã kiểm thử qua `node:test`.
          </p>
          <p>
            • <strong>Backend & Database:</strong> Node.js Express (`server.ts`) + `node:sqlite` (`data/esoteric.db`) cung cấp API `/api/compute/:moduleId`, `/api/ai/interpret` (Gemini `gemini-4-hydrogen`), `/api/research/search` (Google Search Grounding) và `/api/backup`.
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-white/10 text-slate-400">
              <tr>
                <th className="py-2 pr-4">Module</th>
                <th className="py-2 pr-4">Nghiên cứu</th>
                <th className="py-2 pr-4">Trạng thái lập trình</th>
                <th className="py-2 pr-4">Hoàn thiện</th>
                <th className="py-2">Ghi chú kỹ thuật / Giới hạn</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5 text-slate-200">
              {progress.map((p) => (
                <tr key={p.moduleId}>
                  <td className="py-2 pr-4 font-medium text-white whitespace-nowrap">{p.moduleName}</td>
                  <td className="py-2 pr-4 text-emerald-300 whitespace-nowrap">{p.researchStatus}</td>
                  <td className="py-2 pr-4 text-sky-300 whitespace-nowrap">{p.codeStatus}</td>
                  <td className="font-mono-tabular py-2 pr-4">{p.completionPct}%</td>
                  <td className="py-2 text-slate-400">{p.knownGaps}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="grid gap-6 lg:grid-cols-2 border-t border-white/10 pt-5">
          <div className="space-y-2">
            <h3 className="text-sm font-semibold text-white">Nhật ký Thay đổi (Changelog)</h3>
            <div className="space-y-2">
              {changelog.map((c) => (
                <div key={c.id} className="rounded-lg border border-white/10 bg-[#07090f] p-3 text-xs">
                  <p className="font-semibold text-[#f5e3aa]">{c.phase} · {c.title}</p>
                  <p className="mt-1 text-slate-300">{c.details}</p>
                </div>
              ))}
            </div>
          </div>

          <form
            onSubmit={async (e) => {
              e.preventDefault();
              if (!newLogTitle.trim()) return;
              await onAddChangelog('Ghi chú mới', newLogTitle.trim(), newLogDetails.trim());
              setNewLogTitle('');
              setNewLogDetails('');
              setStatusMsg('Đã lưu ghi chú tiến độ vào SQLite.');
            }}
            className="space-y-3"
          >
            <h3 className="text-sm font-semibold text-white">Thêm ghi chú tiến độ / lỗi cần theo dõi</h3>
            <input
              type="text"
              value={newLogTitle}
              onChange={(e) => setNewLogTitle(e.target.value)}
              placeholder="Tiêu đề cập nhật hoặc ghi chú kiểm thử..."
              className="w-full rounded-lg border border-white/15 bg-[#07090f] px-3 py-2 text-xs text-white"
            />
            <textarea
              rows={2}
              value={newLogDetails}
              onChange={(e) => setNewLogDetails(e.target.value)}
              placeholder="Chi tiết thay đổi..."
              className="w-full rounded-lg border border-white/15 bg-[#07090f] p-3 text-xs text-white"
            />
            <button
              type="submit"
              className="rounded-lg border border-[#d4af37]/50 px-4 py-2 text-xs font-medium text-[#f5e3aa] hover:bg-[#d4af37]/10"
            >
              Lưu nhật ký tiến độ
            </button>
          </form>
        </div>
      </section>
    </div>
  );
};
