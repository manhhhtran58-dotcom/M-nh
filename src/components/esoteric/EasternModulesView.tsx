import React, { useEffect, useState } from 'react';
import {
  analyzeIChingLines,
  BaZiResult,
  calculateBaZi,
  calculateFengShui,
  calculateLiuRen,
  calculateLiuYao,
  calculateMeiHua,
  calculateQiMen,
  calculateTaiYi,
  calculateZiWei,
  castCoinLine,
  castYarrowLine,
  EARTHLY_BRANCHES,
  FengShuiResult,
  HEAVENLY_STEMS,
  IChingResult,
  LineValue,
  LiuRenResult,
  LiuYaoResult,
  MeiHuaResult,
  QiMenResult,
  TaiYiResult,
  ZiWeiResult
} from '../../esoteric/easternEngines';
import { ModuleId, UserProfile } from '../../esoteric/types';
import { mysticAudio } from '../../esoteric/soundEffects';

interface EasternModulesViewProps {
  moduleId: ModuleId;
  activeProfile: UserProfile | null;
  onSaveResult: (
    title: string,
    question: string,
    inputJson: Record<string, unknown>,
    computedJson: Record<string, unknown>,
    summary: string
  ) => void;
  onSendToAI: () => void;
}

const HexagramGlyph: React.FC<{ binary: string; movingIndices?: number[] }> = ({
  binary,
  movingIndices = [],
}) => {
  // binary is index 0 (bottom) .. index 5 (top). Render top-down visually!
  const lines = [5, 4, 3, 2, 1, 0];
  return (
    <div className="flex flex-col gap-1.5 py-1" aria-label="Biểu đồ 6 hào quẻ">
      {lines.map((idx) => {
        const isYang = binary[idx] === '1';
        const isMoving = movingIndices.includes(idx + 1);
        return (
          <div key={idx} className="flex items-center gap-2">
            <span className="font-mono-tabular w-4 text-[11px] text-slate-500">
              {idx + 1}
            </span>
            {isYang ? (
              <div
                className={`h-2.5 w-24 rounded-xs transition-colors ${
                  isMoving ? 'bg-[#d4af37]' : 'bg-slate-200'
                }`}
              />
            ) : (
              <div className="flex w-24 justify-between">
                <div
                  className={`h-2.5 w-10 rounded-xs transition-colors ${
                    isMoving ? 'bg-[#d4af37]' : 'bg-slate-200'
                  }`}
                />
                <div
                  className={`h-2.5 w-10 rounded-xs transition-colors ${
                    isMoving ? 'bg-[#d4af37]' : 'bg-slate-200'
                  }`}
                />
              </div>
            )}
            {isMoving && (
              <span className="text-[11px] font-medium text-[#d4af37]">Động</span>
            )}
          </div>
        );
      })}
    </div>
  );
};

export const EasternModulesView: React.FC<EasternModulesViewProps> = ({
  moduleId,
  activeProfile,
  onSaveResult,
  onSendToAI,
}) => {
  const defaultDate = activeProfile?.birthDate || '1995-08-15';
  const defaultTime = activeProfile?.birthTime || '10:30';
  const defaultGender = activeProfile?.gender || 'male';

  // I Ching state
  const [question, setQuestion] = useState('');
  const [icMethod, setIcMethod] = useState<'three_coins' | 'yarrow_stalks'>('three_coins');
  const [icCasting, setIcCasting] = useState(false);
  const [icResult, setIcResult] = useState<IChingResult | null>(null);

  // Mei Hua state
  const [mhNum1, setMhNum1] = useState(12);
  const [mhNum2, setMhNum2] = useState(25);
  const [mhResult, setMhResult] = useState<MeiHuaResult | null>(null);

  // BaZi state
  const [bzDate, setBzDate] = useState(defaultDate);
  const [bzTime, setBzTime] = useState(defaultTime);
  const [bzResult, setBzResult] = useState<BaZiResult | null>(null);

  // ZiWei state
  const [zwMonth, setZwMonth] = useState(3);
  const [zwDay, setZwDay] = useState(15);
  const [zwHourIdx, setZwHourIdx] = useState(0);
  const [zwYearStemIdx, setZwYearStemIdx] = useState(0);
  const [zwResult, setZwResult] = useState<ZiWeiResult | null>(null);

  // Feng Shui state
  const [fsYear, setFsYear] = useState(Number(defaultDate.split('-')[0]) || 1995);
  const [fsGender, setFsGender] = useState<'male' | 'female' | 'other'>(defaultGender);
  const [fsPeriod, setFsPeriod] = useState(9);
  const [fsFacing, setFsFacing] = useState('Nam');
  const [fsResult, setFsResult] = useState<FengShuiResult | null>(null);

  // Liu Yao state
  const [lyDate, setLyDate] = useState('2026-11-19');
  const [lyResult, setLyResult] = useState<LiuYaoResult | null>(null);

  // Qi Men / Liu Ren / Tai Yi state
  const [ssDate, setSsDate] = useState('2026-11-19');
  const [ssTime, setSsTime] = useState('10:30');
  const [qmResult, setQmResult] = useState<QiMenResult | null>(null);
  const [lrResult, setLrResult] = useState<LiuRenResult | null>(null);
  const [tyYear, setTyYear] = useState(2026);
  const [tyResult, setTyResult] = useState<TaiYiResult | null>(null);

  useEffect(() => {
    if (activeProfile) {
      setBzDate(activeProfile.birthDate);
      setBzTime(activeProfile.birthTime || '10:30');
      const yr = Number(activeProfile.birthDate.split('-')[0]);
      if (!Number.isNaN(yr) && yr > 1900) setFsYear(yr);
      setFsGender(activeProfile.gender || 'male');
    }
  }, [activeProfile]);

  const handleCastIChing = () => {
    setIcCasting(true);
    mysticAudio.playCoinToss();
    setTimeout(() => {
      const lines: LineValue[] = Array.from({ length: 6 }, () =>
        icMethod === 'yarrow_stalks' ? castYarrowLine() : castCoinLine()
      );
      const res = analyzeIChingLines(lines, icMethod);
      setIcResult(res);
      setIcCasting(false);
      const title = `Quẻ #${res.primaryHexagram.number} ${res.primaryHexagram.name}${
        res.changedHexagram ? ` -> #${res.changedHexagram.number} ${res.changedHexagram.name}` : ''
      }`;
      onSaveResult(
        title,
        question || 'Soi chiếu vận thế Kinh Dịch',
        { method: icMethod, lines },
        res as unknown as Record<string, unknown>,
        `${res.primaryHexagram.coreMeaning} (Quẻ Hỗ: ${res.nuclearHexagram.name})`
      );
    }, 450);
  };

  if (moduleId === 'iching') {
    return (
      <div className="space-y-6">
        <div className="grid gap-4 md:grid-cols-3">
          <div className="md:col-span-2">
            <label htmlFor="ic-question" className="mb-1.5 block text-xs font-medium text-slate-300">
              Câu hỏi trọng tâm
            </label>
            <input
              id="ic-question"
              type="text"
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              placeholder="Ví dụ: Hướng phát triển dự án trong 3 tháng tới?"
              className="w-full rounded-lg border border-white/15 bg-[#0b0e17] px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-[#d4af37] focus:outline-none"
            />
          </div>
          <div>
            <label htmlFor="ic-method" className="mb-1.5 block text-xs font-medium text-slate-300">
              Phương pháp lập quẻ
            </label>
            <select
              id="ic-method"
              value={icMethod}
              onChange={(e) => setIcMethod(e.target.value as 'three_coins' | 'yarrow_stalks')}
              className="w-full rounded-lg border border-white/15 bg-[#0b0e17] px-3.5 py-2.5 text-sm text-white focus:border-[#d4af37] focus:outline-none"
            >
              <option value="three_coins">Gieo 3 Đồng Xu (6 lần)</option>
              <option value="yarrow_stalks">Phép Cỏ Thi Đại Diễn (49 cọng)</option>
            </select>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-4">
          <button
            type="button"
            onClick={handleCastIChing}
            disabled={icCasting}
            className="rounded-lg bg-[#d4af37] px-5 py-2.5 text-sm font-semibold text-[#0a0c12] transition-colors hover:bg-[#e5c158] disabled:opacity-60"
          >
            {icCasting ? 'Đang gieo quẻ...' : 'Gieo quẻ Kinh Dịch'}
          </button>
          <div className={`flex items-center gap-2 ${icCasting ? 'animate-coin-toss' : ''}`} aria-hidden="true">
            {[1, 2, 3].map((c) => (
              <span
                key={c}
                className="flex h-8 w-8 items-center justify-center rounded-full border border-[#d4af37]/60 bg-[#d4af37]/15 font-mono text-xs text-[#f5e3aa]"
              >
                錢
              </span>
            ))}
          </div>
        </div>

        {icResult && (
          <div className="space-y-5 rounded-xl border border-white/10 bg-[#0b0e17]/90 p-5">
            <div className="grid gap-6 md:grid-cols-3">
              <div>
                <p className="text-xs text-slate-400">Bản Quái (Quẻ Gốc)</p>
                <h4 className="font-display mt-1 text-2xl font-semibold text-[#f5e3aa]">
                  #{icResult.primaryHexagram.number} · {icResult.primaryHexagram.name} ({icResult.primaryHexagram.hanzi})
                </h4>
                <p className="mt-1 text-xs text-slate-400">
                  Thượng {icResult.upperTrigram.name} ({icResult.upperTrigram.nature}) · Hạ {icResult.lowerTrigram.name} ({icResult.lowerTrigram.nature})
                </p>
                <div className="mt-3">
                  <HexagramGlyph
                    binary={icResult.primaryHexagram.binary}
                    movingIndices={icResult.movingIndices}
                  />
                </div>
              </div>

              <div>
                <p className="text-xs text-slate-400">Hỗ Quái (Diễn biến ẩn)</p>
                <h4 className="font-display mt-1 text-xl font-semibold text-sky-300">
                  #{icResult.nuclearHexagram.number} · {icResult.nuclearHexagram.name} ({icResult.nuclearHexagram.hanzi})
                </h4>
                <div className="mt-3">
                  <HexagramGlyph binary={icResult.nuclearHexagram.binary} />
                </div>
                <p className="mt-2 text-xs text-slate-300">{icResult.nuclearHexagram.coreMeaning}</p>
              </div>

              <div>
                <p className="text-xs text-slate-400">Biến Quái (Xu hướng chuyển hóa)</p>
                {icResult.changedHexagram ? (
                  <>
                    <h4 className="font-display mt-1 text-xl font-semibold text-emerald-300">
                      #{icResult.changedHexagram.number} · {icResult.changedHexagram.name} ({icResult.changedHexagram.hanzi})
                    </h4>
                    <div className="mt-3">
                      <HexagramGlyph binary={icResult.changedHexagram.binary} />
                    </div>
                    <p className="mt-2 text-xs text-slate-300">{icResult.changedHexagram.coreMeaning}</p>
                  </>
                ) : (
                  <p className="mt-2 text-sm text-slate-400">
                    Quẻ tĩnh (không có hào động 6 hoặc 9), giữ nguyên ý nghĩa Bản Quái.
                  </p>
                )}
              </div>
            </div>

            <div className="border-t border-white/10 pt-4 text-sm text-slate-200 space-y-2">
              <p>
                <strong className="text-[#f5e3aa]">Thoán từ:</strong> {icResult.primaryHexagram.judgment}
              </p>
              <p>
                <strong className="text-[#f5e3aa]">Đại Tượng:</strong> {icResult.primaryHexagram.image}
              </p>
              <p>
                <strong className="text-[#f5e3aa]">Luận cốt lõi:</strong> {icResult.primaryHexagram.coreMeaning}
              </p>
            </div>

            <div className="flex justify-end">
              <button
                type="button"
                onClick={onSendToAI}
                className="rounded-lg border border-[#d4af37]/50 px-4 py-2 text-xs font-medium text-[#f5e3aa] hover:bg-[#d4af37]/10"
              >
                Đưa quẻ này vào AI Luận giải chuyên sâu
              </button>
            </div>
          </div>
        )}
      </div>
    );
  }

  if (moduleId === 'meihua') {
    const runMeiHua = () => {
      mysticAudio.playChime(528);
      const res = calculateMeiHua(mhNum1, mhNum2);
      setMhResult(res);
      onSaveResult(
        `Mai Hoa: ${res.primaryHexagram.name} (${res.interaction.relation})`,
        question || `Khởi số ${mhNum1} & ${mhNum2}`,
        { upperNum: mhNum1, lowerNum: mhNum2 },
        res as unknown as Record<string, unknown>,
        `Thể: ${res.tiTrigram.name} (${res.tiTrigram.element}) · Dụng: ${res.yongTrigram.name} (${res.yongTrigram.element}) -> ${res.interaction.relation}`
      );
    };

    return (
      <div className="space-y-5">
        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label htmlFor="mh-1" className="mb-1.5 block text-xs text-slate-300">Số Thượng Quái</label>
            <input
              id="mh-1"
              type="number"
              value={mhNum1}
              onChange={(e) => setMhNum1(Number(e.target.value))}
              className="font-mono-tabular w-full rounded-lg border border-white/15 bg-[#0b0e17] px-3 py-2 text-sm text-white"
            />
          </div>
          <div>
            <label htmlFor="mh-2" className="mb-1.5 block text-xs text-slate-300">Số Hạ Quái</label>
            <input
              id="mh-2"
              type="number"
              value={mhNum2}
              onChange={(e) => setMhNum2(Number(e.target.value))}
              className="font-mono-tabular w-full rounded-lg border border-white/15 bg-[#0b0e17] px-3 py-2 text-sm text-white"
            />
          </div>
          <div>
            <label htmlFor="mh-q" className="mb-1.5 block text-xs text-slate-300">Sự việc cần xem</label>
            <input
              id="mh-q"
              type="text"
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              placeholder="Ví dụ: Giao dịch, gặp gỡ..."
              className="w-full rounded-lg border border-white/15 bg-[#0b0e17] px-3 py-2 text-sm text-white"
            />
          </div>
        </div>
        <button
          type="button"
          onClick={runMeiHua}
          className="rounded-lg bg-[#d4af37] px-5 py-2.5 text-sm font-semibold text-[#0a0c12] hover:bg-[#e5c158]"
        >
          Lập quẻ Mai Hoa Dịch Số
        </button>

        {mhResult && (
          <div className="rounded-xl border border-white/10 bg-[#0b0e17] p-5 space-y-4">
            <div className="grid gap-4 md:grid-cols-3">
              <div>
                <p className="text-xs text-slate-400">Bản Quái</p>
                <p className="font-display text-xl font-semibold text-[#f5e3aa]">{mhResult.primaryHexagram.name}</p>
                <HexagramGlyph binary={mhResult.primaryHexagram.binary} movingIndices={[mhResult.movingLine]} />
              </div>
              <div>
                <p className="text-xs text-slate-400">Hỗ Quái</p>
                <p className="font-display text-xl font-semibold text-sky-300">{mhResult.nuclearHexagram.name}</p>
                <HexagramGlyph binary={mhResult.nuclearHexagram.binary} />
              </div>
              <div>
                <p className="text-xs text-slate-400">Biến Quái</p>
                <p className="font-display text-xl font-semibold text-emerald-300">{mhResult.changedHexagram.name}</p>
                <HexagramGlyph binary={mhResult.changedHexagram.binary} />
              </div>
            </div>
            <div className="border-t border-white/10 pt-3 text-sm text-slate-200">
              <p>
                Thể ({mhResult.tiLocation}): <strong className="text-white">{mhResult.tiTrigram.name} ({mhResult.tiTrigram.element})</strong>
                {' · '}
                Dụng: <strong className="text-white">{mhResult.yongTrigram.name} ({mhResult.yongTrigram.element})</strong>
                {' · '}
                Quan hệ: <strong className="text-[#d4af37]">{mhResult.interaction.relation}</strong>
              </p>
            </div>
          </div>
        )}
      </div>
    );
  }

  if (moduleId === 'bazi') {
    const runBaZi = () => {
      mysticAudio.playChime(432);
      const res = calculateBaZi(bzDate, bzTime);
      setBzResult(res);
      onSaveResult(
        `Bát Tự: Nhật Chủ ${res.dayMaster} (${res.dayMasterElement})`,
        `Lập Tứ Trụ ngày ${bzDate} ${bzTime}`,
        { birthDate: bzDate, birthTime: bzTime },
        res as unknown as Record<string, unknown>,
        `Năm ${res.yearPillar.ganzhi} · Tháng ${res.monthPillar.ganzhi} · Ngày ${res.dayPillar.ganzhi} · Giờ ${res.hourPillar.ganzhi}`
      );
    };

    return (
      <div className="space-y-5">
        <div className="grid gap-4 sm:grid-cols-2 max-w-xl">
          <div>
            <label htmlFor="bz-date" className="mb-1.5 block text-xs text-slate-300">Ngày sinh Dương lịch</label>
            <input
              id="bz-date"
              type="date"
              value={bzDate}
              onChange={(e) => setBzDate(e.target.value)}
              className="font-mono-tabular w-full rounded-lg border border-white/15 bg-[#0b0e17] px-3 py-2 text-sm text-white"
            />
          </div>
          <div>
            <label htmlFor="bz-time" className="mb-1.5 block text-xs text-slate-300">Giờ sinh</label>
            <input
              id="bz-time"
              type="time"
              value={bzTime}
              onChange={(e) => setBzTime(e.target.value)}
              className="font-mono-tabular w-full rounded-lg border border-white/15 bg-[#0b0e17] px-3 py-2 text-sm text-white"
            />
          </div>
        </div>
        <button
          type="button"
          onClick={runBaZi}
          className="rounded-lg bg-[#d4af37] px-5 py-2.5 text-sm font-semibold text-[#0a0c12] hover:bg-[#e5c158]"
        >
          Lập lá số Tứ Trụ (Bát Tự)
        </button>

        {bzResult && (
          <div className="space-y-5 rounded-xl border border-white/10 bg-[#0b0e17] p-5">
            <p className="text-xs text-slate-400">
              Ranh giới Tiết Khí xác định: <span className="text-sky-300">{bzResult.solarTermNote}</span>
            </p>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              {[bzResult.yearPillar, bzResult.monthPillar, bzResult.dayPillar, bzResult.hourPillar].map((p) => (
                <div key={p.label} className="rounded-lg border border-white/10 bg-white/[0.02] p-3.5 text-center">
                  <p className="text-xs text-slate-400">{p.label}</p>
                  <p className="font-display mt-1 text-2xl font-bold text-[#f5e3aa]">{p.stem}</p>
                  <p className="text-[11px] text-slate-400">{p.stemElement}</p>
                  <div className="my-1.5 border-t border-white/10" />
                  <p className="font-display text-2xl font-bold text-white">{p.branch}</p>
                  <p className="text-[11px] text-slate-400">{p.branchElement}</p>
                </div>
              ))}
            </div>
            <div className="space-y-2">
              <p className="text-sm text-slate-200">
                Nhật Chủ: <strong className="text-[#d4af37]">{bzResult.dayMaster} ({bzResult.dayMasterElement})</strong>
                {' · '}Hành vượng nhất: <strong>{bzResult.strongestElement}</strong>
                {' · '}Hành khuyết/nhược: <strong>{bzResult.weakestElement}</strong>
                {' · '}Dụng thần gợi ý: <strong className="text-emerald-300">{bzResult.favorableElements.join(', ')}</strong>
              </p>
              <div className="grid grid-cols-5 gap-2 pt-2">
                {Object.entries(bzResult.elementCounts).map(([el, val]) => (
                  <div key={el} className="rounded-lg border border-white/10 p-2 text-center">
                    <span className="block text-xs text-slate-400">{el}</span>
                    <span className="font-mono-tabular text-lg font-semibold text-white">{val}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  if (moduleId === 'ziwei') {
    const runZiWei = () => {
      mysticAudio.playChime(587);
      const res = calculateZiWei(zwMonth, zwDay, zwHourIdx, zwYearStemIdx);
      setZwResult(res);
      onSaveResult(
        `Tử Vi: Mệnh tại ${res.mingBranch} · ${res.cucName}`,
        `Lập Thiên Bàn tháng ${zwMonth} ngày ${zwDay} Âm lịch`,
        { lunarMonth: zwMonth, lunarDay: zwDay, hourBranchIdx: zwHourIdx, yearStemIdx: zwYearStemIdx },
        res as unknown as Record<string, unknown>,
        `Cung Mệnh tại ${res.mingBranch}, Cung Thân tại ${res.shenBranch}, Tử Vi tại ${res.ziWeiBranch}, Thiên Phủ tại ${res.tianFuBranch}.`
      );
    };

    return (
      <div className="space-y-5">
        <div className="grid gap-4 sm:grid-cols-4">
          <div>
            <label htmlFor="zw-m" className="mb-1.5 block text-xs text-slate-300">Tháng Âm lịch (1–12)</label>
            <input
              id="zw-m"
              type="number"
              min={1}
              max={12}
              value={zwMonth}
              onChange={(e) => setZwMonth(Number(e.target.value))}
              className="font-mono-tabular w-full rounded-lg border border-white/15 bg-[#0b0e17] px-3 py-2 text-sm text-white"
            />
          </div>
          <div>
            <label htmlFor="zw-d" className="mb-1.5 block text-xs text-slate-300">Ngày Âm lịch (1–30)</label>
            <input
              id="zw-d"
              type="number"
              min={1}
              max={30}
              value={zwDay}
              onChange={(e) => setZwDay(Number(e.target.value))}
              className="font-mono-tabular w-full rounded-lg border border-white/15 bg-[#0b0e17] px-3 py-2 text-sm text-white"
            />
          </div>
          <div>
            <label htmlFor="zw-h" className="mb-1.5 block text-xs text-slate-300">Giờ sinh (Địa Chi)</label>
            <select
              id="zw-h"
              value={zwHourIdx}
              onChange={(e) => setZwHourIdx(Number(e.target.value))}
              className="w-full rounded-lg border border-white/15 bg-[#0b0e17] px-3 py-2 text-sm text-white"
            >
              {EARTHLY_BRANCHES.map((b, idx) => (
                <option key={b} value={idx}>Giờ {b}</option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="zw-s" className="mb-1.5 block text-xs text-slate-300">Thiên Can Năm sinh</label>
            <select
              id="zw-s"
              value={zwYearStemIdx}
              onChange={(e) => setZwYearStemIdx(Number(e.target.value))}
              className="w-full rounded-lg border border-white/15 bg-[#0b0e17] px-3 py-2 text-sm text-white"
            >
              {HEAVENLY_STEMS.map((s, idx) => (
                <option key={s} value={idx}>Năm Can {s}</option>
              ))}
            </select>
          </div>
        </div>
        <button
          type="button"
          onClick={runZiWei}
          className="rounded-lg bg-[#d4af37] px-5 py-2.5 text-sm font-semibold text-[#0a0c12] hover:bg-[#e5c158]"
        >
          An sao 12 Cung Tử Vi
        </button>

        {zwResult && (
          <div className="space-y-4 rounded-xl border border-white/10 bg-[#0b0e17] p-5">
            <div className="flex flex-wrap gap-4 text-sm text-slate-200">
              <span>Cục: <strong className="text-[#d4af37]">{zwResult.cucName}</strong></span>
              <span>·</span>
              <span>Cung Mệnh: <strong>{zwResult.mingBranch}</strong></span>
              <span>·</span>
              <span>Cung Thân: <strong>{zwResult.shenBranch}</strong></span>
              <span>·</span>
              <span>Tử Vi tại <strong>{zwResult.ziWeiBranch}</strong></span>
            </div>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
              {zwResult.palaces.map((p) => (
                <div
                  key={p.branchName}
                  className={`rounded-lg border p-3 ${
                    p.isMing ? 'border-[#d4af37] bg-[#d4af37]/10' : 'border-white/10 bg-white/[0.02]'
                  }`}
                >
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-[#f5e3aa]">{p.palaceName}</span>
                    <span className="font-mono text-slate-400">{p.branchName}</span>
                  </div>
                  <p className="mt-1 text-[11px] text-sky-300">
                    {p.isMing ? 'Trục Mệnh' : p.isShen ? 'Cư Thân' : 'Cung vị'}
                  </p>
                  <div className="mt-2 min-h-8 text-xs text-slate-200">
                    {p.stars.length > 0 ? p.stars.join(', ') : <span className="text-slate-500">Vô Chính Diệu</span>}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    );
  }

  if (moduleId === 'fengshui') {
    const runFengShui = () => {
      mysticAudio.playChime(480);
      const res = calculateFengShui(fsYear, fsGender, fsPeriod, fsFacing);
      setFsResult(res);
      onSaveResult(
        `Phong thủy: Quái số ${res.kuaNumber} (${res.group}) · Vận ${res.period}`,
        `Khảo sát Bát Trạch năm ${fsYear} và Huyền Không hướng ${fsFacing}`,
        { birthYear: fsYear, gender: fsGender, period: fsPeriod, facingDir: fsFacing },
        res as unknown as Record<string, unknown>,
        `Cung Phi ${res.kuaTrigram}, thuộc ${res.group}. Hướng Sinh Khí: ${res.directions[0].direction}.`
      );
    };

    return (
      <div className="space-y-5">
        <div className="grid gap-4 sm:grid-cols-4">
          <div>
            <label htmlFor="fs-y" className="mb-1.5 block text-xs text-slate-300">Năm sinh</label>
            <input
              id="fs-y"
              type="number"
              value={fsYear}
              onChange={(e) => setFsYear(Number(e.target.value))}
              className="font-mono-tabular w-full rounded-lg border border-white/15 bg-[#0b0e17] px-3 py-2 text-sm text-white"
            />
          </div>
          <div>
            <label htmlFor="fs-g" className="mb-1.5 block text-xs text-slate-300">Giới tính</label>
            <select
              id="fs-g"
              value={fsGender}
              onChange={(e) => setFsGender(e.target.value as 'male' | 'female')}
              className="w-full rounded-lg border border-white/15 bg-[#0b0e17] px-3 py-2 text-sm text-white"
            >
              <option value="male">Nam</option>
              <option value="female">Nữ</option>
            </select>
          </div>
          <div>
            <label htmlFor="fs-p" className="mb-1.5 block text-xs text-slate-300">Vận nhà (1–9)</label>
            <input
              id="fs-p"
              type="number"
              min={1}
              max={9}
              value={fsPeriod}
              onChange={(e) => setFsPeriod(Number(e.target.value))}
              className="font-mono-tabular w-full rounded-lg border border-white/15 bg-[#0b0e17] px-3 py-2 text-sm text-white"
            />
          </div>
          <div>
            <label htmlFor="fs-dir" className="mb-1.5 block text-xs text-slate-300">Hướng nhà</label>
            <select
              id="fs-dir"
              value={fsFacing}
              onChange={(e) => setFsFacing(e.target.value)}
              className="w-full rounded-lg border border-white/15 bg-[#0b0e17] px-3 py-2 text-sm text-white"
            >
              {['Bắc', 'Đông Bắc', 'Đông', 'Đông Nam', 'Nam', 'Tây Nam', 'Tây', 'Tây Bắc'].map((d) => (
                <option key={d} value={d}>{d}</option>
              ))}
            </select>
          </div>
        </div>
        <button
          type="button"
          onClick={runFengShui}
          className="rounded-lg bg-[#d4af37] px-5 py-2.5 text-sm font-semibold text-[#0a0c12] hover:bg-[#e5c158]"
        >
          Tính Bát Trạch & Huyền Không Phi Tinh
        </button>

        {fsResult && (
          <div className="space-y-6 rounded-xl border border-white/10 bg-[#0b0e17] p-5">
            <div className="text-sm text-slate-200">
              Cung Phi Mệnh Quái: <strong className="text-[#f5e3aa]">Số {fsResult.kuaNumber} — {fsResult.kuaTrigram}</strong>
              {' · '}Nhóm: <strong className="text-sky-300">{fsResult.group}</strong>
            </div>

            <div className="grid gap-6 lg:grid-cols-2">
              <div>
                <h4 className="mb-2 text-xs font-semibold text-slate-300">8 Phương Vị Bát Trạch</h4>
                <div className="divide-y divide-white/10 rounded-lg border border-white/10">
                  {fsResult.directions.map((d) => (
                    <div key={d.direction} className="flex items-center justify-between gap-3 px-3 py-2 text-xs">
                      <div>
                        <span className="font-semibold text-white">{d.direction}</span>
                        <span className="ml-2 text-slate-400">{d.star}</span>
                      </div>
                      <span
                        className={
                          d.quality.includes('Cát') ? 'font-medium text-emerald-300' : 'font-medium text-amber-300'
                        }
                      >
                        {d.quality}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <h4 className="mb-2 text-xs font-semibold text-slate-300">
                  Phi Tinh Đồ Huyền Không (Vận {fsResult.period} · Hướng {fsResult.facingDir})
                </h4>
                <div className="grid grid-cols-3 gap-2">
                  {fsResult.flyingStarsGrid.map((cell) => (
                    <div key={cell.palaceName} className="rounded-lg border border-white/10 bg-white/[0.02] p-2.5 text-center">
                      <p className="text-[11px] text-slate-400">{cell.palaceName}</p>
                      <div className="font-mono-tabular mt-1.5 flex items-center justify-around text-sm">
                        <span title="Sao Sơn" className="text-sky-300">S:{cell.mountainStar}</span>
                        <span title="Sao Vận" className="font-bold text-[#d4af37]">{cell.baseStar}</span>
                        <span title="Sao Hướng" className="text-emerald-300">H:{cell.waterStar}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  if (moduleId === 'liuyao') {
    const runLiuYao = () => {
      mysticAudio.playCoinToss();
      const lines = Array.from({ length: 6 }, () => castCoinLine());
      const res = calculateLiuYao(lines, lyDate);
      setLyResult(res);
      onSaveResult(
        `Lục Hào: ${res.hexagram.name} (Ngày ${res.dayStem} ${res.dayBranch})`,
        question || 'Lập quẻ Nạp Giáp Lục Hào',
        { lines, dateStr: lyDate },
        res as unknown as Record<string, unknown>,
        `Cung ${res.hexagram.palace} (${res.hexagram.palaceElement}) · Tuần Không: ${res.xunKong.join(', ')}`
      );
    };

    return (
      <div className="space-y-5">
        <div className="grid gap-4 sm:grid-cols-2 max-w-xl">
          <div>
            <label htmlFor="ly-date" className="mb-1.5 block text-xs text-slate-300">Ngày lập quẻ</label>
            <input
              id="ly-date"
              type="date"
              value={lyDate}
              onChange={(e) => setLyDate(e.target.value)}
              className="font-mono-tabular w-full rounded-lg border border-white/15 bg-[#0b0e17] px-3 py-2 text-sm text-white"
            />
          </div>
          <div>
            <label htmlFor="ly-q" className="mb-1.5 block text-xs text-slate-300">Việc cần hỏi</label>
            <input
              id="ly-q"
              type="text"
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              placeholder="Ví dụ: Ký hợp đồng, cầu tài..."
              className="w-full rounded-lg border border-white/15 bg-[#0b0e17] px-3 py-2 text-sm text-white"
            />
          </div>
        </div>
        <button
          type="button"
          onClick={runLiuYao}
          className="rounded-lg bg-[#d4af37] px-5 py-2.5 text-sm font-semibold text-[#0a0c12] hover:bg-[#e5c158]"
        >
          Gieo quẻ Lục Hào Nạp Giáp
        </button>

        {lyResult && (
          <div className="rounded-xl border border-white/10 bg-[#0b0e17] p-5 space-y-4">
            <div className="flex flex-wrap gap-4 text-sm text-slate-200">
              <span>Quẻ: <strong className="text-[#f5e3aa]">{lyResult.hexagram.name}</strong></span>
              <span>·</span>
              <span>Cung {lyResult.hexagram.palace} ({lyResult.hexagram.palaceElement})</span>
              <span>·</span>
              <span>Ngày {lyResult.dayStem} {lyResult.dayBranch}</span>
              <span>·</span>
              <span className="text-amber-300">Tuần Không: {lyResult.xunKong.join(' - ')}</span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-white/10 text-slate-400">
                  <tr>
                    <th className="py-2 pr-3">Hào</th>
                    <th className="py-2 pr-3">Lục Thú</th>
                    <th className="py-2 pr-3">Lục Thân</th>
                    <th className="py-2 pr-3">Địa Chi & Hành</th>
                    <th className="py-2 pr-3">Tượng hào</th>
                    <th className="py-2">Thế / Ứng</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5 text-slate-200">
                  {[...lyResult.lines].reverse().map((l) => (
                    <tr key={l.lineIndex}>
                      <td className="font-mono-tabular py-2 pr-3">Hào {l.lineIndex}</td>
                      <td className="py-2 pr-3 text-sky-300">{l.spirit}</td>
                      <td className="py-2 pr-3 font-medium text-white">{l.relative}</td>
                      <td className="py-2 pr-3">{l.branch} ({l.element})</td>
                      <td className="py-2 pr-3 font-mono">{l.isYang ? '———' : '— —'} {l.isMoving ? '● Động' : ''}</td>
                      <td className="py-2 font-semibold text-[#d4af37]">{l.role || '—'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    );
  }

  // San Shi: Qi Men, Liu Ren, Tai Yi
  if (moduleId === 'qimen' || moduleId === 'liuren' || moduleId === 'taiyi') {
    const runSanShi = () => {
      mysticAudio.playChime(504);
      if (moduleId === 'qimen') {
        const res = calculateQiMen(ssDate, ssTime);
        setQmResult(res);
        onSaveResult(
          `Kỳ Môn: ${res.dunType} Cục ${res.juNumber}`,
          `Lập bàn Kỳ Môn ngày ${ssDate} ${ssTime}`,
          { dateStr: ssDate, timeStr: ssTime },
          res as unknown as Record<string, unknown>,
          `${res.dunType} ${res.juNumber} Cục · Ngày ${res.dayPillar} · Giờ ${res.hourPillar}`
        );
      } else if (moduleId === 'liuren') {
        const res = calculateLiuRen(ssDate, ssTime);
        setLrResult(res);
        onSaveResult(
          `Đại Lục Nhâm: Tam Truyền ${res.threeTransmissions.join(' → ')}`,
          `Lập khóa ngày ${ssDate} ${ssTime}`,
          { dateStr: ssDate, timeStr: ssTime },
          res as unknown as Record<string, unknown>,
          `Nguyệt Tướng ${res.monthlyGeneral} gia ${res.hourBranch} · Tam Truyền: ${res.threeTransmissions.join(' -> ')}`
        );
      } else {
        const res = calculateTaiYi(tyYear);
        setTyResult(res);
        onSaveResult(
          `Thái Ất năm ${res.year}: Cục ${res.juNumber}`,
          `Khảo sát vận hội vĩ mô năm ${tyYear}`,
          { year: tyYear },
          res as unknown as Record<string, unknown>,
          res.balanceVerdict
        );
      }
    };

    return (
      <div className="space-y-5">
        {moduleId === 'taiyi' ? (
          <div className="max-w-xs">
            <label htmlFor="ty-year" className="mb-1.5 block text-xs text-slate-300">Năm dương lịch khảo sát</label>
            <input
              id="ty-year"
              type="number"
              value={tyYear}
              onChange={(e) => setTyYear(Number(e.target.value))}
              className="font-mono-tabular w-full rounded-lg border border-white/15 bg-[#0b0e17] px-3 py-2 text-sm text-white"
            />
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 max-w-xl">
            <div>
              <label htmlFor="ss-d" className="mb-1.5 block text-xs text-slate-300">Ngày lập bàn</label>
              <input
                id="ss-d"
                type="date"
                value={ssDate}
                onChange={(e) => setSsDate(e.target.value)}
                className="font-mono-tabular w-full rounded-lg border border-white/15 bg-[#0b0e17] px-3 py-2 text-sm text-white"
              />
            </div>
            <div>
              <label htmlFor="ss-t" className="mb-1.5 block text-xs text-slate-300">Giờ lập bàn</label>
              <input
                id="ss-t"
                type="time"
                value={ssTime}
                onChange={(e) => setSsTime(e.target.value)}
                className="font-mono-tabular w-full rounded-lg border border-white/15 bg-[#0b0e17] px-3 py-2 text-sm text-white"
              />
            </div>
          </div>
        )}

        <button
          type="button"
          onClick={runSanShi}
          className="rounded-lg bg-[#d4af37] px-5 py-2.5 text-sm font-semibold text-[#0a0c12] hover:bg-[#e5c158]"
        >
          {moduleId === 'qimen'
            ? 'An Bàn Kỳ Môn Độn Giáp'
            : moduleId === 'liuren'
              ? 'Lập Khóa Đại Lục Nhâm'
              : 'Tính Thức Thái Ất Thần Số'}
        </button>

        {moduleId === 'qimen' && qmResult && (
          <div className="space-y-4 rounded-xl border border-white/10 bg-[#0b0e17] p-5">
            <div className="flex flex-wrap gap-3 text-sm text-slate-200">
              <strong className="text-[#f5e3aa]">{qmResult.dunType} Cục {qmResult.juNumber}</strong>
              <span>·</span>
              <span>Ngày {qmResult.dayPillar}</span>
              <span>·</span>
              <span>Giờ {qmResult.hourPillar}</span>
            </div>
            <div className="grid grid-cols-3 gap-2.5">
              {qmResult.palaces.map((p) => (
                <div key={p.palaceNumber} className="rounded-lg border border-white/10 bg-white/[0.02] p-3 text-xs">
                  <div className="flex items-center justify-between text-slate-400">
                    <span>Cung {p.palaceNumber} · {p.trigram}</span>
                    <span>{p.direction}</span>
                  </div>
                  <div className="mt-2 space-y-1">
                    <p className="text-sky-300">{p.deity}</p>
                    <p className="font-medium text-white">{p.star} · {p.gate}</p>
                    <p className="font-mono text-[#d4af37]">Thiên {p.heavenStem} / Địa {p.earthStem}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {moduleId === 'liuren' && lrResult && (
          <div className="space-y-4 rounded-xl border border-white/10 bg-[#0b0e17] p-5">
            <p className="text-sm text-slate-200">
              Ngày <strong className="text-white">{lrResult.dayPillar}</strong> · Nguyệt Tướng{' '}
              <strong className="text-sky-300">{lrResult.monthlyGeneral}</strong> gia giờ{' '}
              <strong className="text-[#f5e3aa]">{lrResult.hourBranch}</strong> · Quý Nhân tại{' '}
              <strong>{lrResult.nobleBranch}</strong>
            </p>
            <div className="grid gap-4 md:grid-cols-2">
              <div>
                <h4 className="mb-2 text-xs font-semibold text-slate-300">Tứ Khóa (4 Khóa)</h4>
                <div className="grid grid-cols-4 gap-2">
                  {lrResult.fourClasses.map((fc) => (
                    <div key={fc.name} className="rounded-lg border border-white/10 p-2.5 text-center text-xs">
                      <p className="text-[11px] text-slate-400">{fc.name.split(' ')[0]} {fc.name.split(' ')[1]}</p>
                      <p className="mt-1 font-semibold text-[#f5e3aa]">{fc.top}</p>
                      <p className="text-slate-300">{fc.bottom}</p>
                    </div>
                  ))}
                </div>
              </div>
              <div>
                <h4 className="mb-2 text-xs font-semibold text-slate-300">Tam Truyền (Sơ → Trung → Mạt)</h4>
                <div className="flex items-center gap-3">
                  {lrResult.threeTransmissions.map((t, i) => (
                    <div key={i} className="flex-1 rounded-lg border border-[#d4af37]/40 bg-[#d4af37]/10 p-3 text-center">
                      <span className="block text-[11px] text-slate-400">{i === 0 ? 'Sơ Truyền' : i === 1 ? 'Trung Truyền' : 'Mạt Truyền'}</span>
                      <span className="font-display text-lg font-bold text-[#f5e3aa]">{t}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {moduleId === 'taiyi' && tyResult && (
          <div className="space-y-3 rounded-xl border border-white/10 bg-[#0b0e17] p-5 text-sm">
            <div className="grid gap-3 sm:grid-cols-4">
              <div className="rounded-lg border border-white/10 p-3">
                <p className="text-xs text-slate-400">Thái Ất Tích Niên</p>
                <p className="font-mono-tabular mt-1 text-lg font-bold text-white">{tyResult.accumulatedYears.toLocaleString()}</p>
              </div>
              <div className="rounded-lg border border-white/10 p-3">
                <p className="text-xs text-slate-400">Số Cục (Vòng 72)</p>
                <p className="font-mono-tabular mt-1 text-lg font-bold text-[#d4af37]">Cục {tyResult.juNumber}</p>
              </div>
              <div className="rounded-lg border border-white/10 p-3">
                <p className="text-xs text-slate-400">Chủ Toán / Khách Toán</p>
                <p className="font-mono-tabular mt-1 text-lg font-bold text-sky-300">{tyResult.hostCount} / {tyResult.guestCount}</p>
              </div>
              <div className="rounded-lg border border-white/10 p-3">
                <p className="text-xs text-slate-400">Vị trí sao Thái Ất</p>
                <p className="mt-1 text-sm font-semibold text-white">{tyResult.palaceName}</p>
              </div>
            </div>
            <p className="text-slate-200">{tyResult.balanceVerdict}</p>
          </div>
        )}
      </div>
    );
  }

  return null;
};
