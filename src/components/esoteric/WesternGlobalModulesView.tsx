import React, { useEffect, useState } from 'react';
import {
  analyzeDreamText,
  AstrologyMultiResult,
  calculateAstrology,
  calculateNumerology,
  castGeomancyShield,
  castIfaOdu,
  castRunes,
  drawBoiKieu,
  drawLenormandSpread,
  drawPlayingCards,
  drawTarotSpread,
  DrawnTarotCard,
  GeomancyShieldResult,
  IfaResult,
  NumerologyResult,
  PlayingCard,
  ZODIAC_SIGNS
} from '../../esoteric/westernGlobalEngines';
import {
  HERMETIC_PRINCIPLES,
  MAGNUM_OPUS_STAGES,
  SEPHIROT_TREE
} from '../../esoteric/ancientData';
import { KieuVerseEntry, LenormandCard } from '../../esoteric/tarotData';
import { ModuleId, UserProfile } from '../../esoteric/types';
import { mysticAudio } from '../../esoteric/soundEffects';

interface WesternGlobalModulesViewProps {
  moduleId: ModuleId;
  activeProfile: UserProfile | null;
  reducedMotion: boolean;
  onSaveResult: (
    title: string,
    question: string,
    inputJson: Record<string, unknown>,
    computedJson: Record<string, unknown>,
    summary: string
  ) => void;
  onSendToAI: () => void;
}

export const WesternGlobalModulesView: React.FC<WesternGlobalModulesViewProps> = ({
  moduleId,
  activeProfile,
  reducedMotion,
  onSaveResult,
  onSendToAI,
}) => {
  const defaultName = activeProfile?.displayName || 'Nguyễn Minh Anh';
  const defaultDate = activeProfile?.birthDate || '1996-07-14';

  const [question, setQuestion] = useState('');

  // Tarot
  const [tarotCount, setTarotCount] = useState<1 | 3 | 5>(3);
  const [tarotSpread, setTarotSpread] = useState<DrawnTarotCard[]>([]);
  const [flippedIndices, setFlippedIndices] = useState<number[]>([]);
  const [tarotMeta, setTarotMeta] = useState<{ elementBalance: Record<string, number>; majorCount: number } | null>(null);

  // Lenormand
  const [lenRes, setLenRes] = useState<{ cards: LenormandCard[]; essenceCard: LenormandCard; summaryPolarity: string } | null>(null);

  // Astrology / Civilizations
  const [astroDate, setAstroDate] = useState(defaultDate);
  const [astroRes, setAstroRes] = useState<AstrologyMultiResult | null>(null);

  // Numerology
  const [numName, setNumName] = useState(defaultName);
  const [numDate, setNumDate] = useState(defaultDate);
  const [numYear, setNumYear] = useState(2026);
  const [numRes, setNumRes] = useState<NumerologyResult | null>(null);

  useEffect(() => {
    if (activeProfile) {
      setAstroDate(activeProfile.birthDate);
      setNumName(activeProfile.displayName);
      setNumDate(activeProfile.birthDate);
    }
  }, [activeProfile]);

  // Cartomancy & Boi Kieu
  const [cartoMode, setCartoMode] = useState<'playing' | 'kieu'>('playing');
  const [playingRes, setPlayingRes] = useState<PlayingCard[]>([]);
  const [kieuRes, setKieuRes] = useState<KieuVerseEntry | null>(null);

  // Ancient (Runes / Geomancy / Ifa)
  const [ancientTab, setAncientTab] = useState<'runes' | 'geomancy' | 'ifa'>('runes');
  const [runesRes, setRunesRes] = useState<ReturnType<typeof castRunes>>([]);
  const [geomancyRes, setGeomancyRes] = useState<GeomancyShieldResult | null>(null);
  const [ifaRes, setIfaRes] = useState<IfaResult | null>(null);

  // Western Esoteric (Kabbalah interactive)
  const [selectedSephirahId, setSelectedSephirahId] = useState<number>(6);

  // Physiognomy
  const [tamDinh, setTamDinh] = useState({ thuong: 'Rộng sáng', trung: 'Cân đối', ha: 'Vững chãi' });
  const [eyeSpirit, setEyeSpirit] = useState('Định thần, ánh mắt sáng');
  const [physioSummary, setPhysioSummary] = useState<string | null>(null);

  // Palmistry
  const [palmElement, setPalmElement] = useState<'Khí' | 'Thổ' | 'Hỏa' | 'Thủy'>('Khí');
  const [selectedMount, setSelectedMount] = useState<string>('Gò Mộc Tinh');
  const [palmSummary, setPalmSummary] = useState<string | null>(null);

  // Dreams
  const [dreamText, setDreamText] = useState('');
  const [dreamEmotion, setDreamEmotion] = useState('Bình tĩnh');
  const [dreamRes, setDreamRes] = useState<ReturnType<typeof analyzeDreamText> | null>(null);

  // 1. TAROT
  if (moduleId === 'tarot') {
    const handleDrawTarot = () => {
      mysticAudio.playCardFlip();
      const spread = drawTarotSpread(tarotCount, true);
      setTarotSpread(spread.cards);
      setTarotMeta({ elementBalance: spread.elementBalance, majorCount: spread.majorCount });
      setFlippedIndices([]);
      // Reveal sequentially unless reduced motion
      if (reducedMotion) {
        setFlippedIndices(spread.cards.map((_, i) => i));
      } else {
        spread.cards.forEach((_, idx) => {
          setTimeout(() => {
            setFlippedIndices((prev) => [...prev, idx]);
          }, 180 * (idx + 1));
        });
      }
      onSaveResult(
        `Tarot ${tarotCount} lá: ${spread.cards.map((c) => c.card.viName).join(' · ')}`,
        question || 'Trải bài Tarot soi chiếu tình huống',
        { count: tarotCount },
        spread as unknown as Record<string, unknown>,
        `Có ${spread.majorCount} lá Ẩn Chính. Cân bằng nguyên tố: ${Object.entries(spread.elementBalance).map(([k, v]) => `${k} ${v}`).join(', ')}.`
      );
    };

    return (
      <div className="space-y-5">
        <div className="grid gap-4 md:grid-cols-3">
          <div className="md:col-span-2">
            <label htmlFor="tarot-q" className="mb-1.5 block text-xs text-slate-300">Câu hỏi trải bài</label>
            <input
              id="tarot-q"
              type="text"
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              placeholder="Ví dụ: Điều cần chú ý nhất trong quyết định sắp tới?"
              className="w-full rounded-lg border border-white/15 bg-[#0b0e17] px-3.5 py-2.5 text-sm text-white"
            />
          </div>
          <div>
            <label htmlFor="tarot-cnt" className="mb-1.5 block text-xs text-slate-300">Số lá trải bài</label>
            <select
              id="tarot-cnt"
              value={tarotCount}
              onChange={(e) => setTarotCount(Number(e.target.value) as 1 | 3 | 5)}
              className="w-full rounded-lg border border-white/15 bg-[#0b0e17] px-3.5 py-2.5 text-sm text-white"
            >
              <option value={1}>1 Lá — Thông điệp trọng tâm</option>
              <option value={3}>3 Lá — Quá khứ / Hiện tại / Xu hướng</option>
              <option value={5}>5 Lá — Phân tích chuyên sâu</option>
            </select>
          </div>
        </div>

        <button
          type="button"
          onClick={handleDrawTarot}
          className="rounded-lg bg-[#d4af37] px-5 py-2.5 text-sm font-semibold text-[#0a0c12] hover:bg-[#e5c158]"
        >
          Xáo bài & Lật lá Tarot (78 lá)
        </button>

        {tarotSpread.length > 0 && (
          <div className="space-y-5">
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {tarotSpread.map((item, idx) => {
                const isFlipped = flippedIndices.includes(idx);
                return (
                  <button
                    key={idx}
                    type="button"
                    aria-pressed={isFlipped}
                    aria-label={`Lá bài ${idx + 1} (${item.position}): ${
                      isFlipped
                        ? `${item.card.viName} ${item.reversed ? 'Ngược' : 'Xuôi'}`
                        : 'Chưa lật, nhấn để lật'
                    }`}
                    onClick={() => {
                      mysticAudio.playCardFlip();
                      setFlippedIndices((prev) =>
                        prev.includes(idx) ? prev : [...prev, idx]
                      );
                    }}
                    className="perspective-1000 group text-left"
                  >
                    <div
                      className={`preserve-3d relative min-h-[220px] w-full ${
                        reducedMotion ? '' : 'transition-transform duration-500'
                      } ${isFlipped ? 'rotate-y-180' : ''}`}
                    >
                      {/* Back of card */}
                      <div
                        aria-hidden={isFlipped}
                        className="backface-hidden absolute inset-0 flex flex-col items-center justify-center rounded-xl border border-[#d4af37]/40 bg-[#101526] p-5 text-center"
                      >
                        <span className="font-display text-2xl text-[#d4af37]">✦</span>
                        <span className="mt-2 text-xs text-slate-300">{item.position}</span>
                        <span className="mt-1 text-[11px] text-slate-500">Chạm để lật lá</span>
                      </div>
                      {/* Front of card */}
                      <div
                        aria-hidden={!isFlipped}
                        className="backface-hidden rotate-y-180 absolute inset-0 flex flex-col justify-between rounded-xl border border-[#d4af37]/50 bg-[#0b0e17] p-4"
                      >
                        <div>
                          <p className="text-xs text-slate-400">{item.position}</p>
                          <h4 className="font-display mt-1 text-xl font-semibold text-[#f5e3aa]">
                            {item.card.viName} {item.reversed ? '(Ngược)' : '(Xuôi)'}
                          </h4>
                          <p className="text-xs text-slate-400">
                            {item.card.name} · {item.card.element}
                            {item.card.hebrewLetter ? ` · ${item.card.hebrewLetter}` : ''}
                          </p>
                        </div>
                        <p className="mt-3 text-sm leading-relaxed text-slate-200">
                          {item.reversed ? item.card.reversed : item.card.upright}
                        </p>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>

            {tarotMeta && (
              <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-white/10 bg-[#0b0e17] p-4 text-xs text-slate-300">
                <div>
                  Ẩn Chính: <strong className="text-[#f5e3aa]">{tarotMeta.majorCount}</strong> · Phân bố nguyên tố:{' '}
                  {Object.entries(tarotMeta.elementBalance).map(([k, v]) => `${k}: ${v}`).join(' · ')}
                </div>
                <button
                  type="button"
                  onClick={onSendToAI}
                  className="rounded-lg border border-[#d4af37]/50 px-3.5 py-1.5 font-medium text-[#f5e3aa] hover:bg-[#d4af37]/10"
                >
                  Nhờ AI luận giải trải bài này
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    );
  }

  // 2. LENORMAND / ORACLE
  if (moduleId === 'oracle') {
    const handleDrawLenormand = () => {
      mysticAudio.playCardFlip();
      const res = drawLenormandSpread(3);
      setLenRes(res);
      onSaveResult(
        `Lenormand: ${res.cards.map((c) => c.viName).join(' + ')}`,
        question || 'Trải bài Lenormand 3 lá thực tiễn',
        { count: 3 },
        res as unknown as Record<string, unknown>,
        `${res.summaryPolarity}. Lá tổng hợp ẩn: #${res.essenceCard.number} ${res.essenceCard.viName}.`
      );
    };

    return (
      <div className="space-y-5">
        <div className="max-w-xl">
          <label htmlFor="len-q" className="mb-1.5 block text-xs text-slate-300">Câu hỏi cụ thể (công việc, giao dịch, tin tức)</label>
          <input
            id="len-q"
            type="text"
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            placeholder="Ví dụ: Kết quả cuộc thương lượng tuần này?"
            className="w-full rounded-lg border border-white/15 bg-[#0b0e17] px-3.5 py-2.5 text-sm text-white"
          />
        </div>
        <button
          type="button"
          onClick={handleDrawLenormand}
          className="rounded-lg bg-[#d4af37] px-5 py-2.5 text-sm font-semibold text-[#0a0c12] hover:bg-[#e5c158]"
        >
          Rút 3 lá Petit Lenormand (36 lá)
        </button>

        {lenRes && (
          <div className="space-y-4 rounded-xl border border-white/10 bg-[#0b0e17] p-5">
            <div className="grid gap-4 md:grid-cols-3">
              {lenRes.cards.map((c, idx) => (
                <div key={c.number} className="rounded-lg border border-white/10 bg-white/[0.02] p-4">
                  <p className="text-xs text-slate-400">
                    {idx === 0 ? 'Chủ đề chính' : idx === 1 ? 'Tác động / Bổ nghĩa' : 'Bối cảnh kết quả'} · #{c.number}
                  </p>
                  <h4 className="font-display mt-1 text-xl font-semibold text-[#f5e3aa]">
                    {c.viName} ({c.name})
                  </h4>
                  <p className="mt-1 text-xs text-sky-300">Cực tính: {c.polarity}</p>
                  <p className="mt-2 text-sm text-slate-200">{c.meaning}</p>
                </div>
              ))}
            </div>
            <p className="text-sm text-slate-200">
              Tổng quan: <strong className="text-[#d4af37]">{lenRes.summaryPolarity}</strong> · Lá ẩn rút gọn:{' '}
              <strong>#{lenRes.essenceCard.number} {lenRes.essenceCard.viName}</strong> ({lenRes.essenceCard.meaning})
            </p>
          </div>
        )}
      </div>
    );
  }

  // 3. ASTROLOGY & CIVILIZATIONS (Interactive Astrolabe Wheel + 5-Tradition Engine)
  if (moduleId === 'astrology' || moduleId === 'civilizations') {
    const runAstro = () => {
      mysticAudio.playChime(528);
      const res = calculateAstrology(astroDate);
      setAstroRes(res);
      onSaveResult(
        `Chiêm tinh đa hệ: ${res.tropicalSunSign} · ${res.nakshatra} · Maya Kin ${res.mayanKin}`,
        `Tính bản đồ sao & lịch cổ đại cho ngày ${astroDate}`,
        { birthDate: astroDate },
        res as unknown as Record<string, unknown>,
        `Nhiệt đới: Mặt Trời ${res.tropicalSunSign} (${res.tropicalSunDeg}°), Vệ Đà Nakshatra ${res.nakshatra}, Maya ${res.mayanTone} ${res.mayanSeal}, Tây Tạng ${res.tibetanYear}.`
      );
    };

    const sunAngle = astroRes ? astroRes.tropicalSunDeg : 45;
    const moonAngle = astroRes ? astroRes.tropicalMoonDeg : 185;

    return (
      <div className="space-y-6">
        <div className="flex flex-wrap items-end gap-4">
          <div>
            <label htmlFor="astro-d" className="mb-1.5 block text-xs text-slate-300">Ngày Dương lịch cần tính</label>
            <input
              id="astro-d"
              type="date"
              value={astroDate}
              onChange={(e) => setAstroDate(e.target.value)}
              className="font-mono-tabular rounded-lg border border-white/15 bg-[#0b0e17] px-3.5 py-2 text-sm text-white"
            />
          </div>
          <button
            type="button"
            onClick={runAstro}
            className="rounded-lg bg-[#d4af37] px-5 py-2.5 text-sm font-semibold text-[#0a0c12] hover:bg-[#e5c158]"
          >
            Tính bản đồ sao 5 Nền văn minh
          </button>
        </div>

        <div className="grid gap-6 lg:grid-cols-12 items-center">
          {/* Interactive Rotating SVG Celestial Wheel */}
          <div className="lg:col-span-5 flex justify-center rounded-xl border border-white/10 bg-[#0b0e17] p-5">
            <svg viewBox="0 0 320 320" className="h-72 w-72" role="img" aria-label="Vòng tròn Hoàng đạo 12 cung">
              <g className={reducedMotion ? '' : 'animate-slow-orbit'} style={{ transformOrigin: '160px 160px' }}>
                <circle cx="160" cy="160" r="142" fill="none" stroke="rgba(212,175,55,0.35)" strokeWidth="1.2" />
                <circle cx="160" cy="160" r="108" fill="none" stroke="rgba(148,163,184,0.22)" strokeWidth="1" />
                <circle cx="160" cy="160" r="56" fill="none" stroke="rgba(56,189,248,0.25)" strokeWidth="1" strokeDasharray="3 3" />
                {ZODIAC_SIGNS.map((sign, i) => {
                  const rad = ((i * 30 - 90) * Math.PI) / 180;
                  const x1 = 160 + 108 * Math.cos(rad);
                  const y1 = 160 + 108 * Math.sin(rad);
                  const x2 = 160 + 142 * Math.cos(rad);
                  const y2 = 160 + 142 * Math.sin(rad);
                  const labelRad = (((i * 30 + 15) - 90) * Math.PI) / 180;
                  const lx = 160 + 125 * Math.cos(labelRad);
                  const ly = 160 + 125 * Math.sin(labelRad);
                  return (
                    <g key={sign}>
                      <line x1={x1} y1={y1} x2={x2} y2={y2} stroke="rgba(212,175,55,0.25)" strokeWidth="1" />
                      <text x={lx} y={ly} fill="#cbd5e1" fontSize="8" textAnchor="middle" dominantBaseline="middle">
                        {i + 1}
                      </text>
                    </g>
                  );
                })}
              </g>
              {/* Sun & Moon markers */}
              <circle
                cx={160 + 82 * Math.cos(((sunAngle - 90) * Math.PI) / 180)}
                cy={160 + 82 * Math.sin(((sunAngle - 90) * Math.PI) / 180)}
                r="7"
                fill="#d4af37"
              />
              <circle
                cx={160 + 68 * Math.cos(((moonAngle - 90) * Math.PI) / 180)}
                cy={160 + 68 * Math.sin(((moonAngle - 90) * Math.PI) / 180)}
                r="5.5"
                fill="#38bdf8"
              />
              <text x="160" y="156" fill="#f5e3aa" fontSize="11" fontWeight="600" textAnchor="middle">
                Thiên Bàn
              </text>
              <text x="160" y="172" fill="#94a3b8" fontSize="9" textAnchor="middle">
                Vàng: Thái Dương · Lam: Thái Âm
              </text>
            </svg>
          </div>

          <div className="lg:col-span-7 space-y-3">
            {astroRes ? (
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="rounded-xl border border-white/10 bg-[#0b0e17] p-4">
                  <p className="text-xs text-slate-400">1. Phương Tây Nhiệt Đới (Tropical)</p>
                  <p className="font-display mt-1 text-xl font-semibold text-[#f5e3aa]">{astroRes.tropicalSunSign}</p>
                  <p className="font-mono-tabular mt-1 text-xs text-slate-300">
                    Mặt Trời {astroRes.tropicalSunDeg}° · Mặt Trăng {astroRes.tropicalMoonSign} ({astroRes.tropicalMoonDeg}°)
                  </p>
                </div>
                <div className="rounded-xl border border-white/10 bg-[#0b0e17] p-4">
                  <p className="text-xs text-slate-400">2. Ấn Độ Vệ Đà (Jyotish Sidereal)</p>
                  <p className="font-display mt-1 text-xl font-semibold text-sky-300">{astroRes.nakshatra}</p>
                  <p className="mt-1 text-xs text-slate-300">
                    Mặt Trời Hằng tinh: {astroRes.siderealSunSign} · Đại vận khởi: {astroRes.dashaStarter}
                  </p>
                </div>
                <div className="rounded-xl border border-white/10 bg-[#0b0e17] p-4">
                  <p className="text-xs text-slate-400">3. Lịch Thánh Maya (Tzolkin 260)</p>
                  <p className="font-display mt-1 text-xl font-semibold text-emerald-300">
                    Kin {astroRes.mayanKin} · Tông {astroRes.mayanTone}
                  </p>
                  <p className="mt-1 text-xs text-slate-300">{astroRes.mayanSeal}</p>
                </div>
                <div className="rounded-xl border border-white/10 bg-[#0b0e17] p-4">
                  <p className="text-xs text-slate-400">4. Tây Tạng Jung-Tse & Lưỡng Hà Mul.Apin</p>
                  <p className="font-display mt-1 text-lg font-semibold text-white">{astroRes.tibetanYear} (Mewa {astroRes.tibetanMewa})</p>
                  <p className="mt-1 text-xs text-slate-300">Babylon: {astroRes.babylonianReference}</p>
                </div>
              </div>
            ) : (
              <div className="rounded-xl border border-white/10 bg-[#0b0e17] p-6 text-sm text-slate-300">
                Chọn ngày sinh hoặc ngày bất kỳ rồi nhấn <strong>Tính bản đồ sao 5 Nền văn minh</strong> để đối chiếu kinh độ Mặt Trời, Mặt Trăng, 27 Nakshatra Vệ Đà, Maya Tzolkin và bảng sao Babylon Mul.Apin.
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  // 4. NUMEROLOGY
  if (moduleId === 'numerology') {
    const runNum = () => {
      mysticAudio.playChime(528);
      const res = calculateNumerology(numName, numDate, numYear);
      setNumRes(res);
      onSaveResult(
        `Thần số học: Chủ đạo ${res.lifePath} · Sứ mệnh ${res.expression}`,
        `Phân tích tên "${numName}" và ngày sinh ${numDate}`,
        { fullName: numName, birthDate: numDate, targetYear: numYear },
        res as unknown as Record<string, unknown>,
        `Pythagoras Chủ đạo ${res.lifePath}, Linh hồn ${res.soulUrge}, Năm cá nhân ${res.personalYear}; Chaldean ${res.chaldeanCompound}/${res.chaldeanRoot}; Gematria ${res.latinGematria}.`
      );
    };

    return (
      <div className="space-y-5">
        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label htmlFor="num-name" className="mb-1.5 block text-xs text-slate-300">Họ và tên đầy đủ</label>
            <input
              id="num-name"
              type="text"
              value={numName}
              onChange={(e) => setNumName(e.target.value)}
              className="w-full rounded-lg border border-white/15 bg-[#0b0e17] px-3 py-2 text-sm text-white"
            />
          </div>
          <div>
            <label htmlFor="num-date" className="mb-1.5 block text-xs text-slate-300">Ngày sinh</label>
            <input
              id="num-date"
              type="date"
              value={numDate}
              onChange={(e) => setNumDate(e.target.value)}
              className="font-mono-tabular w-full rounded-lg border border-white/15 bg-[#0b0e17] px-3 py-2 text-sm text-white"
            />
          </div>
          <div>
            <label htmlFor="num-year" className="mb-1.5 block text-xs text-slate-300">Năm xem vận</label>
            <input
              id="num-year"
              type="number"
              value={numYear}
              onChange={(e) => setNumYear(Number(e.target.value))}
              className="font-mono-tabular w-full rounded-lg border border-white/15 bg-[#0b0e17] px-3 py-2 text-sm text-white"
            />
          </div>
        </div>
        <button
          type="button"
          onClick={runNum}
          className="rounded-lg bg-[#d4af37] px-5 py-2.5 text-sm font-semibold text-[#0a0c12] hover:bg-[#e5c158]"
        >
          Tính Pythagoras, Chaldean & Gematria
        </button>

        {numRes && (
          <div className="space-y-4 rounded-xl border border-white/10 bg-[#0b0e17] p-5">
            <p className="text-xs text-slate-400">Chuỗi chuẩn hóa: <span className="font-mono text-white">{numRes.normalizedName}</span></p>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
              {[
                { label: 'Chủ Đạo (Life Path)', val: numRes.lifePath, accent: true },
                { label: 'Sứ Mệnh (Expression)', val: numRes.expression },
                { label: 'Linh Hồn (Soul Urge)', val: numRes.soulUrge },
                { label: 'Nhân Cách', val: numRes.personality },
                { label: 'Trưởng Thành', val: numRes.maturity },
                { label: `Năm Cá Nhân ${numYear}`, val: numRes.personalYear },
              ].map((m) => (
                <div key={m.label} className="rounded-lg border border-white/10 bg-white/[0.02] p-3 text-center">
                  <p className="text-[11px] text-slate-400">{m.label}</p>
                  <p className={`font-mono-tabular mt-1 text-2xl font-bold ${m.accent ? 'text-[#d4af37]' : 'text-white'}`}>
                    {m.val}
                  </p>
                </div>
              ))}
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="rounded-lg border border-white/10 p-3.5 text-sm">
                <p className="text-xs text-slate-400">Hệ thống Chaldean (Âm thanh cổ 1–8)</p>
                <p className="font-mono-tabular mt-1 text-lg font-semibold text-sky-300">
                  Số kép {numRes.chaldeanCompound} → Số gốc {numRes.chaldeanRoot}
                </p>
              </div>
              <div className="rounded-lg border border-white/10 p-3.5 text-sm">
                <p className="text-xs text-slate-400">Ordinal Gematria (Tổng thứ tự ký tự)</p>
                <p className="font-mono-tabular mt-1 text-lg font-semibold text-emerald-300">
                  Giá trị {numRes.latinGematria}
                </p>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  // 5. CARTOMANCY & BOI KIEU
  if (moduleId === 'cartomancy') {
    const runCarto = () => {
      mysticAudio.playCardFlip();
      if (cartoMode === 'kieu') {
        const k = drawBoiKieu();
        setKieuRes(k);
        onSaveResult(
          `Bói Kiều: ${k.theme} (${k.polarity})`,
          question || 'Xin một quẻ Truyện Kiều',
          { mode: 'kieu', index: k.index },
          k as unknown as Record<string, unknown>,
          `${k.lines.join(' / ')} — ${k.meaning}`
        );
      } else {
        const cards = drawPlayingCards(3);
        setPlayingRes(cards);
        onSaveResult(
          `Bài Tây: ${cards.map((c) => `${c.rank} ${c.suit}`).join(' · ')}`,
          question || 'Trải 3 lá Bài Tây 52 lá',
          { mode: 'playing' },
          { cards } as unknown as Record<string, unknown>,
          cards.map((c) => c.meaning).join(' ')
        );
      }
    };

    return (
      <div className="space-y-5">
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setCartoMode('playing')}
            className={`rounded-lg px-4 py-2 text-xs font-medium transition-colors ${
              cartoMode === 'playing' ? 'bg-[#d4af37] text-[#0a0c12]' : 'border border-white/15 text-slate-300 hover:text-white'
            }`}
          >
            Bói Bài Tây 52 lá
          </button>
          <button
            type="button"
            onClick={() => setCartoMode('kieu')}
            className={`rounded-lg px-4 py-2 text-xs font-medium transition-colors ${
              cartoMode === 'kieu' ? 'bg-[#d4af37] text-[#0a0c12]' : 'border border-white/15 text-slate-300 hover:text-white'
            }`}
          >
            Bói Kiều (Nguyễn Du)
          </button>
        </div>

        <input
          type="text"
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          placeholder="Nhập tâm niệm hoặc câu hỏi của bạn..."
          className="w-full max-w-xl rounded-lg border border-white/15 bg-[#0b0e17] px-3.5 py-2.5 text-sm text-white"
        />

        <div>
          <button
            type="button"
            onClick={runCarto}
            className="rounded-lg bg-[#d4af37] px-5 py-2.5 text-sm font-semibold text-[#0a0c12] hover:bg-[#e5c158]"
          >
            {cartoMode === 'kieu' ? 'Khấn Kiều & Mở quẻ thơ' : 'Rút 3 lá Bài Tây'}
          </button>
        </div>

        {cartoMode === 'playing' && playingRes.length > 0 && (
          <div className="grid gap-4 sm:grid-cols-3">
            {playingRes.map((c, idx) => (
              <div key={idx} className="rounded-xl border border-white/10 bg-[#0b0e17] p-4">
                <p className="text-xs text-slate-400">Lá {idx + 1} · Nguyên tố {c.element}</p>
                <p className="font-display mt-1 text-2xl font-bold text-[#f5e3aa]">{c.rank} {c.suit}</p>
                <p className="mt-2 text-sm text-slate-200">{c.meaning}</p>
              </div>
            ))}
          </div>
        )}

        {cartoMode === 'kieu' && kieuRes && (
          <div className="rounded-xl border border-[#d4af37]/30 bg-[#0b0e17] p-6 space-y-3">
            <div className="flex items-center justify-between text-xs text-slate-400">
              <span>Chủ đề: {kieuRes.theme}</span>
              <span className="text-[#d4af37]">Cực tính: {kieuRes.polarity}</span>
            </div>
            <blockquote className="font-display space-y-1 text-xl italic leading-relaxed text-[#f5e3aa]">
              {kieuRes.lines.map((line, i) => (
                <p key={i}>{line}</p>
              ))}
            </blockquote>
            <p className="text-sm text-slate-200">{kieuRes.meaning}</p>
          </div>
        )}
      </div>
    );
  }

  // 6. ANCIENT DIVINATION (RUNES / GEOMANCY / IFA)
  if (moduleId === 'ancient') {
    const runAncient = () => {
      mysticAudio.playChime(440);
      if (ancientTab === 'runes') {
        const res = castRunes(3);
        setRunesRes(res);
        onSaveResult(
          `Elder Futhark: ${res.map((r) => `${r.rune.symbol} ${r.rune.name}`).join(' · ')}`,
          question || 'Gieo 3 viên Rune Norn',
          { mode: 'runes' },
          { runes: res } as unknown as Record<string, unknown>,
          res.map((r) => `${r.position}: ${r.rune.name} — ${r.reversed ? r.rune.reversed : r.rune.upright}`).join(' | ')
        );
      } else if (ancientTab === 'geomancy') {
        const res = castGeomancyShield();
        setGeomancyRes(res);
        onSaveResult(
          `Geomancy Judge: ${res.judge.name} (${res.judge.viName})`,
          question || 'Lập bảng Shield Chart Địa Mộng 15 hình',
          { mode: 'geomancy' },
          res as unknown as Record<string, unknown>,
          `Judge: ${res.judge.name} (${res.judge.polarity}) — ${res.judge.meaning}`
        );
      } else {
        const res = castIfaOdu();
        setIfaRes(res);
        onSaveResult(
          `Ifá Odù: ${res.combinedName}`,
          question || 'Gieo chuỗi Opele Ifá (256 Odù)',
          { mode: 'ifa' },
          res as unknown as Record<string, unknown>,
          res.synthesis
        );
      }
    };

    return (
      <div className="space-y-5">
        <div className="flex flex-wrap gap-2">
          {[
            { id: 'runes', label: 'Elder Futhark Runes (24)' },
            { id: 'geomancy', label: 'Geomancy Shield Chart (16 hình)' },
            { id: 'ifa', label: 'Ifá Odù Yoruba (256 tổ hợp)' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setAncientTab(tab.id as 'runes' | 'geomancy' | 'ifa')}
              className={`rounded-lg px-4 py-2 text-xs font-medium ${
                ancientTab === tab.id ? 'bg-[#d4af37] text-[#0a0c12]' : 'border border-white/15 text-slate-300 hover:text-white'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={runAncient}
          className="rounded-lg bg-[#d4af37] px-5 py-2.5 text-sm font-semibold text-[#0a0c12] hover:bg-[#e5c158]"
        >
          {ancientTab === 'runes' ? 'Rút 3 viên Rune' : ancientTab === 'geomancy' ? 'Dựng Geomancy Shield Chart' : 'Gieo chuỗi Ifá Opele'}
        </button>

        {ancientTab === 'runes' && runesRes.length > 0 && (
          <div className="grid gap-4 sm:grid-cols-3">
            {runesRes.map((r) => (
              <div key={r.position} className="rounded-xl border border-white/10 bg-[#0b0e17] p-4">
                <p className="text-xs text-slate-400">{r.position}</p>
                <div className="mt-2 flex items-center gap-3">
                  <span className={`text-3xl text-[#d4af37] ${r.reversed ? 'rotate-180 inline-block' : ''}`}>{r.rune.symbol}</span>
                  <div>
                    <h4 className="font-display text-lg font-semibold text-white">
                      {r.rune.name} {r.reversed ? '(Ngược)' : ''}
                    </h4>
                    <p className="text-xs text-slate-400">Aett {r.rune.aett} · {r.rune.meaning}</p>
                  </div>
                </div>
                <p className="mt-3 text-sm text-slate-200">{r.reversed ? r.rune.reversed : r.rune.upright}</p>
              </div>
            ))}
          </div>
        )}

        {ancientTab === 'geomancy' && geomancyRes && (
          <div className="space-y-4 rounded-xl border border-white/10 bg-[#0b0e17] p-5">
            <div className="grid grid-cols-4 gap-2 text-center text-xs">
              {geomancyRes.mothers.map((m, i) => (
                <div key={i} className="rounded-lg border border-white/10 p-2.5">
                  <p className="text-slate-400">Mẹ {i + 1}</p>
                  <p className="mt-1 font-semibold text-white">{m.name}</p>
                  <p className="font-mono text-[#d4af37]">{m.bits.map((b) => (b === 1 ? '•' : '••')).join(' ')}</p>
                </div>
              ))}
            </div>
            <div className="grid grid-cols-2 gap-3 text-center text-xs">
              {geomancyRes.witnesses.map((w, i) => (
                <div key={i} className="rounded-lg border border-white/10 p-2.5">
                  <p className="text-slate-400">Nhân chứng {i === 0 ? 'Phải' : 'Trái'}</p>
                  <p className="mt-1 font-semibold text-sky-300">{w.name} ({w.viName})</p>
                </div>
              ))}
            </div>
            <div className="rounded-lg border border-[#d4af37]/50 bg-[#d4af37]/10 p-4 text-center">
              <p className="text-xs text-slate-300">Judge (Phán Quyết Cuối)</p>
              <p className="font-display mt-1 text-2xl font-bold text-[#f5e3aa]">
                {geomancyRes.judge.name} — {geomancyRes.judge.viName} ({geomancyRes.judge.polarity})
              </p>
              <p className="mt-1 text-sm text-slate-200">{geomancyRes.judge.meaning}</p>
            </div>
          </div>
        )}

        {ancientTab === 'ifa' && ifaRes && (
          <div className="rounded-xl border border-white/10 bg-[#0b0e17] p-5 space-y-3">
            <h4 className="font-display text-2xl font-semibold text-[#f5e3aa]">{ifaRes.combinedName}</h4>
            <div className="flex gap-6 font-mono text-sm text-sky-300">
              <div>Trái: {ifaRes.leftOdu.bits.map((b) => (b === 1 ? 'I' : 'II')).join(' ')}</div>
              <div>Phải: {ifaRes.rightOdu.bits.map((b) => (b === 1 ? 'I' : 'II')).join(' ')}</div>
            </div>
            <p className="text-sm text-slate-200">{ifaRes.synthesis}</p>
          </div>
        )}
      </div>
    );
  }

  // 7. WESTERN ESOTERICISM (KABBALAH + HERMETICISM + ALCHEMY)
  if (moduleId === 'western_esoteric') {
    const activeSeph = SEPHIROT_TREE.find((s) => s.id === selectedSephirahId) ?? SEPHIROT_TREE[5];
    return (
      <div className="space-y-6">
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="lg:col-span-5 flex flex-col items-center rounded-xl border border-white/10 bg-[#0b0e17] p-4">
            <p className="mb-2 text-xs text-slate-400">Nhấp vào từng Sephirah trên Cây Sự Sống</p>
            <svg viewBox="0 0 320 430" className="h-[360px] w-full max-w-[300px]" role="img" aria-label="Cây Sự Sống Kabbalah 10 Sephirot">
              {/* Connecting Pillars */}
              <line x1="160" y1="36" x2="160" y2="392" stroke="rgba(212,175,55,0.28)" strokeWidth="1.5" />
              <line x1="65" y1="88" x2="65" y2="270" stroke="rgba(148,163,184,0.25)" strokeWidth="1.5" />
              <line x1="255" y1="88" x2="255" y2="270" stroke="rgba(148,163,184,0.25)" strokeWidth="1.5" />
              <line x1="160" y1="36" x2="255" y2="88" stroke="rgba(255,255,255,0.12)" />
              <line x1="160" y1="36" x2="65" y2="88" stroke="rgba(255,255,255,0.12)" />
              <line x1="65" y1="88" x2="255" y2="88" stroke="rgba(255,255,255,0.12)" />
              <line x1="65" y1="168" x2="255" y2="168" stroke="rgba(255,255,255,0.12)" />
              <line x1="65" y1="168" x2="160" y2="215" stroke="rgba(255,255,255,0.12)" />
              <line x1="255" y1="168" x2="160" y2="215" stroke="rgba(255,255,255,0.12)" />
              <line x1="65" y1="270" x2="160" y2="325" stroke="rgba(255,255,255,0.12)" />
              <line x1="255" y1="270" x2="160" y2="325" stroke="rgba(255,255,255,0.12)" />
              {SEPHIROT_TREE.map((s) => {
                const active = s.id === selectedSephirahId;
                return (
                  <g
                    key={s.id}
                    onClick={() => {
                      mysticAudio.playChime(440 + s.id * 25);
                      setSelectedSephirahId(s.id);
                    }}
                    className="cursor-pointer"
                  >
                    <circle
                      cx={s.x}
                      cy={s.y}
                      r={active ? 22 : 18}
                      fill="#0f1526"
                      stroke={active ? '#d4af37' : s.color}
                      strokeWidth={active ? 2.5 : 1.5}
                    />
                    <text x={s.x} y={s.y + 3} fill="#f8fafc" fontSize="10" fontWeight="600" textAnchor="middle">
                      {s.id}
                    </text>
                    <text x={s.x} y={s.y + 30} fill="#cbd5e1" fontSize="9" textAnchor="middle">
                      {s.name}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>

          <div className="lg:col-span-7 space-y-5">
            <div className="rounded-xl border border-[#d4af37]/40 bg-[#0b0e17] p-5">
              <p className="text-xs text-slate-400">Sephirah #{activeSeph.id} · Trụ {activeSeph.pillar}</p>
              <h4 className="font-display mt-1 text-2xl font-semibold text-[#f5e3aa]">{activeSeph.name}</h4>
              <p className="mt-1 text-sm text-slate-200">{activeSeph.meaning}</p>
            </div>

            <div className="rounded-xl border border-white/10 bg-[#0b0e17] p-5">
              <h4 className="mb-3 text-sm font-semibold text-white">4 Giai đoạn Giả kim (Magnum Opus)</h4>
              <div className="grid gap-3 sm:grid-cols-2">
                {MAGNUM_OPUS_STAGES.map((st) => (
                  <div key={st.stage} className="rounded-lg border border-white/10 p-3 text-xs">
                    <p className="font-semibold text-[#f5e3aa]">{st.stage}</p>
                    <p className="text-slate-400">{st.element}</p>
                    <p className="mt-1.5 text-slate-200">{st.desc}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-xl border border-white/10 bg-[#0b0e17] p-5">
              <h4 className="mb-2 text-sm font-semibold text-white">7 Nguyên lý Hermetic</h4>
              <ul className="space-y-1.5 text-xs text-slate-300">
                {HERMETIC_PRINCIPLES.map((hp) => (
                  <li key={hp.num}>
                    <strong className="text-slate-100">{hp.num}. {hp.name}:</strong> {hp.quote}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // 8. PHYSIOGNOMY
  if (moduleId === 'physiognomy') {
    const runPhysio = () => {
      const verdict = `Tam Đình (${tamDinh.thuong} / ${tamDinh.trung} / ${tamDinh.ha}) cùng thần khí "${eyeSpirit}" phản ánh cấu trúc tổng thể ${
        tamDinh.thuong === 'Rộng sáng' ? 'tư duy sớm mở mang tiền vận' : 'tích lũy bền vững'
      } và khả năng giữ cân bằng cảm xúc.`;
      setPhysioSummary(verdict);
      onSaveResult(
        'Nhân tướng học: Phân tích Tam Đình & Thần Khí',
        'Tự quan sát tướng pháp Diện Tướng',
        { tamDinh, eyeSpirit },
        { tamDinh, eyeSpirit },
        verdict
      );
    };
    return (
      <div className="space-y-5">
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="ph-t" className="mb-1.5 block text-xs text-slate-300">Thượng Đình (Trán — Tiền vận)</label>
            <select
              id="ph-t"
              value={tamDinh.thuong}
              onChange={(e) => setTamDinh((p) => ({ ...p, thuong: e.target.value }))}
              className="w-full rounded-lg border border-white/15 bg-[#0b0e17] px-3 py-2 text-sm text-white"
            >
              <option>Rộng sáng</option>
              <option>Cao vừa cân đối</option>
              <option>Hẹp hoặc có sẹo nếp sâu</option>
            </select>
          </div>
          <div>
            <label htmlFor="ph-m" className="mb-1.5 block text-xs text-slate-300">Trung Đình (Lông mày đến Mũi — Trung vận)</label>
            <select
              id="ph-m"
              value={tamDinh.trung}
              onChange={(e) => setTamDinh((p) => ({ ...p, trung: e.target.value }))}
              className="w-full rounded-lg border border-white/15 bg-[#0b0e17] px-3 py-2 text-sm text-white"
            >
              <option>Cân đối</option>
              <option>Gò má đầy, mũi thẳng</option>
              <option>Mảnh thanh thoát</option>
            </select>
          </div>
          <div>
            <label htmlFor="ph-h" className="mb-1.5 block text-xs text-slate-300">Hạ Đình (Nhân trung đến Cằm — Hậu vận)</label>
            <select
              id="ph-h"
              value={tamDinh.ha}
              onChange={(e) => setTamDinh((p) => ({ ...p, ha: e.target.value }))}
              className="w-full rounded-lg border border-white/15 bg-[#0b0e17] px-3 py-2 text-sm text-white"
            >
              <option>Vững chãi</option>
              <option>Thon gọn thanh tú</option>
              <option>Nhân trung sâu rõ</option>
            </select>
          </div>
          <div>
            <label htmlFor="ph-eye" className="mb-1.5 block text-xs text-slate-300">Thần mắt (Quan trọng nhất)</label>
            <select
              id="ph-eye"
              value={eyeSpirit}
              onChange={(e) => setEyeSpirit(e.target.value)}
              className="w-full rounded-lg border border-white/15 bg-[#0b0e17] px-3 py-2 text-sm text-white"
            >
              <option>Định thần, ánh mắt sáng</option>
              <option>Hiền hòa, ấm áp</option>
              <option>Sắc bén, tập trung cao</option>
            </select>
          </div>
        </div>
        <button
          type="button"
          onClick={runPhysio}
          className="rounded-lg bg-[#d4af37] px-5 py-2.5 text-sm font-semibold text-[#0a0c12] hover:bg-[#e5c158]"
        >
          Phân tích Diện Tướng học
        </button>
        {physioSummary && (
          <div className="rounded-xl border border-white/10 bg-[#0b0e17] p-5 text-sm text-slate-200">
            {physioSummary}
          </div>
        )}
      </div>
    );
  }

  // 9. PALMISTRY
  if (moduleId === 'palmistry') {
    const runPalm = () => {
      const verdict = `Bàn tay nguyên tố ${palmElement} kết hợp ${selectedMount} nổi trội cho thấy thiên hướng nổi bật về ${
        palmElement === 'Khí' ? 'tư duy ngôn ngữ và phân tích' : palmElement === 'Hỏa' ? 'hành động và lãnh đạo' : palmElement === 'Thủy' ? 'trực giác và nghệ thuật' : 'thực tiễn và bền bỉ'
      }.`;
      setPalmSummary(verdict);
      onSaveResult(
        `Chỉ tay: Bàn tay ${palmElement} · ${selectedMount}`,
        'Phân tích hình tay và Gò hành tinh',
        { palmElement, selectedMount },
        { palmElement, selectedMount },
        verdict
      );
    };

    const mounts = [
      { name: 'Gò Mộc Tinh', x: 82, y: 112, desc: 'Dưới ngón trỏ: Khát vọng, lãnh đạo và tầm nhìn.' },
      { name: 'Gò Thổ Tinh', x: 132, y: 100, desc: 'Dưới ngón giữa: Kỷ luật, trách nhiệm và chiều sâu.' },
      { name: 'Gò Thái Dương', x: 180, y: 108, desc: 'Dưới ngón áp út: Sáng tạo, danh tiếng và thẩm mỹ.' },
      { name: 'Gò Thủy Tinh', x: 222, y: 126, desc: 'Dưới ngón út: Giao tiếp, thương mại và phản ứng nhanh.' },
      { name: 'Gò Kim Tinh', x: 86, y: 220, desc: 'Gốc ngón cái: Sinh lực, tình cảm gia đình và lòng nhân ái.' },
      { name: 'Gò Thái Âm', x: 210, y: 224, desc: 'Cạnh ngoài cổ tay: Trực giác, trí tưởng tượng và dịch chuyển.' },
    ];

    return (
      <div className="grid gap-6 lg:grid-cols-12 items-start">
        <div className="lg:col-span-5 flex flex-col items-center rounded-xl border border-white/10 bg-[#0b0e17] p-4">
          <p className="mb-2 text-xs text-slate-400">Nhấp chọn Gò Hành Tinh trên bàn tay</p>
          <svg viewBox="0 0 300 320" className="h-72 w-full max-w-[280px]" role="img" aria-label="Sơ đồ chỉ tay và gò hành tinh">
            {/* Stylized geometric palm outline + 3 major lines */}
            <path
              d="M70,275 L62,175 L58,105 Q60,90 74,95 L88,135 L100,62 Q110,50 120,62 L124,125 L138,50 Q148,40 158,52 L160,125 L176,62 Q186,52 194,66 L192,135 L214,88 Q224,80 232,92 L228,175 L220,275 Z"
              fill="#111728"
              stroke="rgba(212,175,55,0.45)"
              strokeWidth="1.5"
            />
            {/* Heart Line */}
            <path d="M218,148 Q160,145 95,126" fill="none" stroke="#38bdf8" strokeWidth="2" />
            {/* Head Line */}
            <path d="M76,162 Q145,172 214,195" fill="none" stroke="#d4af37" strokeWidth="2" />
            {/* Life Line */}
            <path d="M76,162 Q125,205 128,270" fill="none" stroke="#34d399" strokeWidth="2" />
            {mounts.map((m) => (
              <g key={m.name} onClick={() => setSelectedMount(m.name)} className="cursor-pointer">
                <circle
                  cx={m.x}
                  cy={m.y}
                  r={selectedMount === m.name ? 13 : 9}
                  fill={selectedMount === m.name ? 'rgba(212,175,55,0.35)' : 'rgba(255,255,255,0.08)'}
                  stroke={selectedMount === m.name ? '#d4af37' : '#94a3b8'}
                  strokeWidth="1.5"
                />
              </g>
            ))}
          </svg>
        </div>
        <div className="lg:col-span-7 space-y-4">
          <div>
            <label htmlFor="palm-el" className="mb-1.5 block text-xs text-slate-300">Hình thái bàn tay (4 Nguyên tố)</label>
            <select
              id="palm-el"
              value={palmElement}
              onChange={(e) => setPalmElement(e.target.value as 'Khí' | 'Thổ' | 'Hỏa' | 'Thủy')}
              className="w-full rounded-lg border border-white/15 bg-[#0b0e17] px-3 py-2 text-sm text-white"
            >
              <option value="Khí">Bàn tay Khí (Lòng vuông, ngón dài)</option>
              <option value="Thổ">Bàn tay Thổ (Lòng vuông, ngón ngắn)</option>
              <option value="Hỏa">Bàn tay Hỏa (Lòng dài, ngón ngắn)</option>
              <option value="Thủy">Bàn tay Thủy (Lòng dài, ngón dài)</option>
            </select>
          </div>
          <div className="rounded-xl border border-white/10 bg-[#0b0e17] p-4 text-sm">
            <p className="font-semibold text-[#f5e3aa]">{selectedMount}</p>
            <p className="mt-1 text-slate-300">{mounts.find((m) => m.name === selectedMount)?.desc}</p>
          </div>
          <button
            type="button"
            onClick={runPalm}
            className="rounded-lg bg-[#d4af37] px-5 py-2.5 text-sm font-semibold text-[#0a0c12] hover:bg-[#e5c158]"
          >
            Lưu hồ sơ Thủ Tướng học
          </button>
          {palmSummary && (
            <div className="rounded-xl border border-white/10 bg-[#0b0e17] p-4 text-sm text-slate-200">{palmSummary}</div>
          )}
        </div>
      </div>
    );
  }

  // 10. DREAMS
  if (moduleId === 'dreams') {
    const runDream = () => {
      const res = analyzeDreamText(dreamText, dreamEmotion);
      setDreamRes(res);
      onSaveResult(
        `Giải mộng (${dreamEmotion})`,
        dreamText || 'Giải mã biểu tượng giấc mơ',
        { dreamText, dreamEmotion },
        res as unknown as Record<string, unknown>,
        res.summary
      );
    };

    return (
      <div className="space-y-5">
        <div>
          <label htmlFor="dr-text" className="mb-1.5 block text-xs text-slate-300">
            Mô tả giấc mơ (hỗ trợ đối chiếu các từ khóa: nước, rắn, bay, răng, lửa, nhà...)
          </label>
          <textarea
            id="dr-text"
            rows={3}
            value={dreamText}
            onChange={(e) => setDreamText(e.target.value)}
            placeholder="Ví dụ: Tôi mơ thấy nước sông dâng cao và bay qua một ngôi nhà cổ..."
            className="w-full rounded-lg border border-white/15 bg-[#0b0e17] p-3 text-sm text-white"
          />
        </div>
        <div className="max-w-xs">
          <label htmlFor="dr-em" className="mb-1.5 block text-xs text-slate-300">Cảm xúc chủ đạo khi mơ</label>
          <select
            id="dr-em"
            value={dreamEmotion}
            onChange={(e) => setDreamEmotion(e.target.value)}
            className="w-full rounded-lg border border-white/15 bg-[#0b0e17] px-3 py-2 text-sm text-white"
          >
            <option>Bình tĩnh</option>
            <option>Lo âu / Hồi hộp</option>
            <option>Nhẹ nhõm / Vui</option>
            <option>Bất ngờ</option>
          </select>
        </div>
        <button
          type="button"
          onClick={runDream}
          className="rounded-lg bg-[#d4af37] px-5 py-2.5 text-sm font-semibold text-[#0a0c12] hover:bg-[#e5c158]"
        >
          Phân tích biểu tượng giấc mơ
        </button>

        {dreamRes && (
          <div className="space-y-4 rounded-xl border border-white/10 bg-[#0b0e17] p-5">
            <p className="text-sm text-slate-200">{dreamRes.summary}</p>
            {dreamRes.matchedSymbols.length > 0 && (
              <div className="grid gap-3 md:grid-cols-2">
                {dreamRes.matchedSymbols.map((m) => (
                  <div key={m.key} className="rounded-lg border border-white/10 p-3.5 text-xs space-y-1.5">
                    <p className="font-semibold text-[#f5e3aa]">{m.title}</p>
                    <p className="text-slate-300"><strong>Artemidorus:</strong> {m.artemidorus}</p>
                    <p className="text-slate-300"><strong>Chu Công:</strong> {m.zhougong}</p>
                  </div>
                ))}
              </div>
            )}
            <button
              type="button"
              onClick={onSendToAI}
              className="rounded-lg border border-[#d4af37]/50 px-4 py-2 text-xs font-medium text-[#f5e3aa] hover:bg-[#d4af37]/10"
            >
              Mở rộng phân tích với AI Giải Mộng
            </button>
          </div>
        )}
      </div>
    );
  }

  return null;
};
