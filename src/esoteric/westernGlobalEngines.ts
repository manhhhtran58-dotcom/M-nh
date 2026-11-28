import { toJulianDayNumber } from './easternEngines';
import { FULL_TAROT_DECK, KIEU_VERSES, KieuVerseEntry, LENORMAND_DECK, LenormandCard, TarotCard } from './tarotData';
import {
  DREAM_SYMBOLS,
  ELDER_FUTHARK,
  GEOMANTIC_FIGURES,
  GeomanticFigure,
  PRINCIPAL_ODU_16,
  PrincipalOdu,
  RuneInfo
} from './ancientData';

// ---------------------------------------------------------------------------
// 1. THẦN SỐ HỌC (PYTHAGOREAN, CHALDEAN & GEMATRIA)
// ---------------------------------------------------------------------------
const PYTHAGOREAN_MAP: Record<string, number> = {
  A: 1, J: 1, S: 1,
  B: 2, K: 2, T: 2,
  C: 3, L: 3, U: 3,
  D: 4, M: 4, V: 4,
  E: 5, N: 5, W: 5,
  F: 6, O: 6, X: 6,
  G: 7, P: 7, Y: 7,
  H: 8, Q: 8, Z: 8,
  I: 9, R: 9
};

const CHALDEAN_MAP: Record<string, number> = {
  A: 1, I: 1, J: 1, Q: 1, Y: 1,
  B: 2, K: 2, R: 2,
  C: 3, G: 3, L: 3, S: 3,
  D: 4, M: 4, T: 4,
  E: 5, H: 5, N: 5, X: 5,
  U: 6, V: 6, W: 6,
  O: 7, Z: 7,
  F: 8, P: 8
};

export function normalizeLatinText(input: string): string {
  return input
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[đĐ]/g, 'D')
    .toUpperCase()
    .replace(/[^A-Z]/g, '');
}

export function reduceNumerology(n: number, keepMaster: boolean = true): number {
  let curr = Math.abs(Math.floor(n));
  while (curr > 9) {
    if (keepMaster && (curr === 11 || curr === 22 || curr === 33)) return curr;
    curr = curr
      .toString()
      .split('')
      .reduce((acc, d) => acc + Number(d), 0);
  }
  return curr;
}

export interface NumerologyResult {
  normalizedName: string;
  lifePath: number;
  expression: number;
  soulUrge: number;
  personality: number;
  maturity: number;
  personalYear: number;
  chaldeanCompound: number;
  chaldeanRoot: number;
  latinGematria: number;
}

export function calculateNumerology(
  fullName: string,
  birthDate: string,
  targetYear: number = 2026
): NumerologyResult {
  const letters = normalizeLatinText(fullName);
  const vowels = new Set(['A', 'E', 'I', 'O', 'U']);

  let pythSum = 0;
  let vowelSum = 0;
  let consSum = 0;
  let chaldeanCompound = 0;
  let latinGematria = 0;

  for (const ch of letters) {
    const pv = PYTHAGOREAN_MAP[ch] ?? 0;
    pythSum += pv;
    if (vowels.has(ch)) vowelSum += pv;
    else consSum += pv;
    chaldeanCompound += CHALDEAN_MAP[ch] ?? 0;
    latinGematria += ch.charCodeAt(0) - 64; // Simple English/Latin Ordinal Gematria (A=1..Z=26)
  }

  const [yStr, mStr, dStr] = birthDate.split('-');
  const year = Number(yStr) || 1995;
  const month = Number(mStr) || 1;
  const day = Number(dStr) || 1;

  const lifePath = reduceNumerology(
    reduceNumerology(year) + reduceNumerology(month) + reduceNumerology(day)
  );
  const expression = reduceNumerology(pythSum);
  const soulUrge = reduceNumerology(vowelSum);
  const personality = reduceNumerology(consSum);
  const maturity = reduceNumerology(lifePath + expression);
  const personalYear = reduceNumerology(
    reduceNumerology(day, false) + reduceNumerology(month, false) + reduceNumerology(targetYear, false),
    false
  );
  const chaldeanRoot = reduceNumerology(chaldeanCompound, false);

  return {
    normalizedName: letters,
    lifePath,
    expression,
    soulUrge,
    personality,
    maturity,
    personalYear,
    chaldeanCompound,
    chaldeanRoot,
    latinGematria
  };
}

// ---------------------------------------------------------------------------
// 2. CHIÊM TINH HỌC ĐA TRUYỀN THỐNG
// ---------------------------------------------------------------------------
export const ZODIAC_SIGNS = [
  'Bạch Dương', 'Kim Ngưu', 'Song Tử', 'Cự Giải', 'Sư Tử', 'Xử Nữ',
  'Thiên Bình', 'Bọ Cạp', 'Nhân Mã', 'Ma Kết', 'Bảo Bình', 'Song Ngư'
] as const;

export const NAKSHATRAS_27 = [
  { name: 'Ashwini', ruler: 'Ketu' }, { name: 'Bharani', ruler: 'Venus' }, { name: 'Krittika', ruler: 'Sun' },
  { name: 'Rohini', ruler: 'Moon' }, { name: 'Mrigashira', ruler: 'Mars' }, { name: 'Ardra', ruler: 'Rahu' },
  { name: 'Punarvasu', ruler: 'Jupiter' }, { name: 'Pushya', ruler: 'Saturn' }, { name: 'Ashlesha', ruler: 'Mercury' },
  { name: 'Magha', ruler: 'Ketu' }, { name: 'Purva Phalguni', ruler: 'Venus' }, { name: 'Uttara Phalguni', ruler: 'Sun' },
  { name: 'Hasta', ruler: 'Moon' }, { name: 'Chitra', ruler: 'Mars' }, { name: 'Swati', ruler: 'Rahu' },
  { name: 'Vishakha', ruler: 'Jupiter' }, { name: 'Anuradha', ruler: 'Saturn' }, { name: 'Jyeshtha', ruler: 'Mercury' },
  { name: 'Mula', ruler: 'Ketu' }, { name: 'Purva Ashadha', ruler: 'Venus' }, { name: 'Uttara Ashadha', ruler: 'Sun' },
  { name: 'Shravana', ruler: 'Moon' }, { name: 'Dhanishta', ruler: 'Mars' }, { name: 'Shatabhisha', ruler: 'Rahu' },
  { name: 'Purva Bhadrapada', ruler: 'Jupiter' }, { name: 'Uttara Bhadrapada', ruler: 'Saturn' }, { name: 'Revati', ruler: 'Mercury' },
];

const MAYAN_SEALS = [
  'Imix (Rồng Đỏ)', 'Ik (Gió Trắng)', 'Akbal (Đêm Xanh)', 'Kan (Hạt Giống Vàng)', 'Chicchan (Rắn Đỏ)',
  'Cimi (Cầu Nối Thế Giới)', 'Manik (Bàn Tay Xanh)', 'Lamat (Ngôi Sao Vàng)', 'Muluc (Mặt Trăng Đỏ)', 'Oc (Chó Trắng)',
  'Chuen (Khỉ Xanh)', 'Eb (Con Người Vàng)', 'Ben (Người Đi Đường Đỏ)', 'Ix (Phù Thủy Trắng)', 'Men (Đại Bàng Xanh)',
  'Cib (Chiến Binh Vàng)', 'Caban (Trái Đất Đỏ)', 'Etznab (Gương Trắng)', 'Cauac (Bão Xanh)', 'Ahau (Mặt Trời Vàng)'
];

const TIBETAN_ELEMENTS = ['Mộc', 'Mộc', 'Hỏa', 'Hỏa', 'Thổ', 'Thổ', 'Kim', 'Kim', 'Thủy', 'Thủy'];
const TIBETAN_ANIMALS = ['Chuột', 'Trâu', 'Hổ', 'Thỏ', 'Rồng', 'Rắn', 'Ngựa', 'Cừu', 'Khỉ', 'Chim', 'Chó', 'Lợn'];

export interface AstrologyMultiResult {
  tropicalSunDeg: number;
  tropicalSunSign: string;
  tropicalMoonDeg: number;
  tropicalMoonSign: string;
  siderealSunSign: string;
  siderealMoonDeg: number;
  nakshatra: string;
  dashaStarter: string;
  mayanKin: number;
  mayanTone: number;
  mayanSeal: string;
  tibetanYear: string;
  tibetanMewa: number;
  babylonianReference: string;
}

export function calculateAstrology(birthDate: string): AstrologyMultiResult {
  const [yStr, mStr, dStr] = birthDate.split('-');
  const year = Number(yStr) || 1995;
  const month = Number(mStr) || 1;
  const day = Number(dStr) || 1;
  const jdn = toJulianDayNumber(year, month, day);
  // Days since J2000.0 (2000-01-01 12:00 UT = JDN 2451545)
  const d2000 = jdn - 2451545;

  // Low-precision solar longitude formula (accuracy ~0.01°)
  const g = ((357.529 + 0.98560028 * d2000) * Math.PI) / 180;
  const q = 280.459 + 0.98564736 * d2000;
  const sunLon = ((q + 1.915 * Math.sin(g) + 0.020 * Math.sin(2 * g)) % 360 + 360) % 360;

  // Mean lunar longitude + primary evection/equation of center (~1° precision)
  const moonL = 218.316 + 13.176396 * d2000;
  const moonM = ((134.963 + 13.064993 * d2000) * Math.PI) / 180;
  const moonLon = ((moonL + 6.289 * Math.sin(moonM)) % 360 + 360) % 360;

  // Lahiri Ayanamsa (~23.85° at J2000, precessing ~0.01397°/year)
  const ayanamsa = 23.853 + (year - 2000) * 0.01397;
  const siderealSun = ((sunLon - ayanamsa) % 360 + 360) % 360;
  const siderealMoon = ((moonLon - ayanamsa) % 360 + 360) % 360;

  const nakIdx = Math.floor(siderealMoon / (360 / 27)) % 27;
  const nak = NAKSHATRAS_27[nakIdx];

  // Mayan Tzolkin GMT correlation (584283): 2012-12-21 (JDN 2456283) = 4 Ahau = Kin 160 (0-based 159)
  const kin0 = (((jdn + 96) % 260) + 260) % 260;
  const mayanKin = kin0 + 1;
  const mayanTone = (kin0 % 13) + 1;
  const mayanSeal = MAYAN_SEALS[kin0 % 20];

  // Tibetan Jung-Tse Year Animal & Element
  const tibEl = TIBETAN_ELEMENTS[(((year - 4) % 10) + 10) % 10];
  const tibAn = TIBETAN_ANIMALS[(((year - 4) % 12) + 12) % 12];
  const tibetanMewa = (((1927 - year) % 9) + 9) % 9 || 9;

  const babylonianMap: Record<number, string> = {
    0: 'LU.HUN.GA (Người Làm Thuê — Bạch Dương)',
    1: 'GU4.AN.NA (Bò Trời — Kim Ngưu)',
    2: 'MAŠ.TAB.BA (Cặp Song Sinh)',
    3: 'AL.LUL (Cua — Cự Giải)',
    4: 'UR.GU.LA (Sư Tử)',
    5: 'AB.SIN (Luống Cày — Xử Nữ)',
    6: 'ZI.BA.AN.NA (Cán Cân — Thiên Bình)',
    7: 'GÍR.TAB (Bọ Cạp)',
    8: 'PA.BIL.SAG (Xạ Thủ)',
    9: 'SUHUR.MÁŠ (Dê Cá — Ma Kết)',
    10: 'GU.LA (Đấng Vĩ Đại — Bảo Bình)',
    11: 'SIM.MAH (Đuôi Én / Song Ngư)',
  };

  const tropSignIdx = Math.floor(sunLon / 30) % 12;

  return {
    tropicalSunDeg: Number(sunLon.toFixed(2)),
    tropicalSunSign: ZODIAC_SIGNS[tropSignIdx],
    tropicalMoonDeg: Number(moonLon.toFixed(2)),
    tropicalMoonSign: ZODIAC_SIGNS[Math.floor(moonLon / 30) % 12],
    siderealSunSign: ZODIAC_SIGNS[Math.floor(siderealSun / 30) % 12],
    siderealMoonDeg: Number(siderealMoon.toFixed(2)),
    nakshatra: nak.name,
    dashaStarter: nak.ruler,
    mayanKin,
    mayanTone,
    mayanSeal,
    tibetanYear: `${tibEl} ${tibAn}`,
    tibetanMewa,
    babylonianReference: babylonianMap[tropSignIdx]
  };
}

// ---------------------------------------------------------------------------
// 3. TAROT, LENORMAND, BÀI TÂY, BÓI KIỀU
// ---------------------------------------------------------------------------
export interface DrawnTarotCard {
  position: string;
  card: TarotCard;
  reversed: boolean;
}

export function drawTarotSpread(
  count: 1 | 3 | 5,
  allowReversed: boolean = true,
  rng: () => number = Math.random
): {
  cards: DrawnTarotCard[];
  elementBalance: Record<string, number>;
  majorCount: number;
} {
  const pool = [...FULL_TAROT_DECK];
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  const positions =
    count === 1
      ? ['Thông điệp trọng tâm']
      : count === 3
        ? ['Quá khứ / Gốc rễ', 'Hiện tại / Trọng tâm', 'Xu hướng tiếp theo']
        : ['Hiện trạng', 'Thử thách', 'Tiềm thức', 'Lời khuyên', 'Kết quả tiềm năng'];

  const drawn = pool.slice(0, count).map((card, i) => ({
    position: positions[i],
    card,
    reversed: allowReversed ? rng() < 0.3 : false
  }));

  const elementBalance: Record<string, number> = { Hỏa: 0, Thủy: 0, Khí: 0, Thổ: 0 };
  let majorCount = 0;
  for (const d of drawn) {
    if (d.card.arcana === 'Major') majorCount++;
    if (elementBalance[d.card.element] !== undefined) elementBalance[d.card.element]++;
  }

  return { cards: drawn, elementBalance, majorCount };
}

export function drawLenormandSpread(count: 3 | 5 = 3, rng: () => number = Math.random): {
  cards: LenormandCard[];
  essenceCard: LenormandCard;
  summaryPolarity: string;
} {
  const pool = [...LENORMAND_DECK];
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  const cards = pool.slice(0, count);
  const sum = cards.reduce((acc, c) => acc + c.number, 0);
  const essenceNum = ((sum - 1) % 36) + 1;
  const essenceCard = LENORMAND_DECK.find((c) => c.number === essenceNum) ?? LENORMAND_DECK[0];
  const pos = cards.filter((c) => c.polarity === 'Tích cực').length;
  const warn = cards.filter((c) => c.polarity === 'Cảnh báo').length;
  const summaryPolarity = pos > warn ? 'Xu hướng thuận lợi' : warn > pos ? 'Cần thận trọng điều chỉnh' : 'Cân bằng trung tính';
  return { cards, essenceCard, summaryPolarity };
}

export interface PlayingCard {
  rank: string;
  suit: 'Cơ ♥' | 'Rô ♦' | 'Chuồn ♣' | 'Bích ♠';
  element: 'Thủy' | 'Thổ' | 'Hỏa' | 'Khí';
  meaning: string;
}

export function drawPlayingCards(count: number = 3, rng: () => number = Math.random): PlayingCard[] {
  const suits: Array<{ suit: PlayingCard['suit']; element: PlayingCard['element']; domain: string }> = [
    { suit: 'Cơ ♥', element: 'Thủy', domain: 'Tình cảm, gia đạo và nội tâm' },
    { suit: 'Rô ♦', element: 'Thổ', domain: 'Tài chính, vật chất và cơ hội thực tế' },
    { suit: 'Chuồn ♣', element: 'Hỏa', domain: 'Công việc, học tập và hành động' },
    { suit: 'Bích ♠', element: 'Khí', domain: 'Thử thách, quyết định sắc bén và chuyển hóa' },
  ];
  const ranks = ['Át', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'];
  const deck: PlayingCard[] = suits.flatMap((s) =>
    ranks.map((r) => ({
      rank: r,
      suit: s.suit,
      element: s.element,
      meaning: `${r} ${s.suit}: tác động trực tiếp đến phương diện ${s.domain}.`
    }))
  );
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  return deck.slice(0, count);
}

export function drawBoiKieu(rng: () => number = Math.random): KieuVerseEntry {
  return KIEU_VERSES[Math.floor(rng() * KIEU_VERSES.length)];
}

// ---------------------------------------------------------------------------
// 4. TIÊN TRI CỔ ĐẠI: RUNES, GEOMANCY SHIELD CHART, IFÁ ODÙ
// ---------------------------------------------------------------------------
export function castRunes(count: 1 | 3 = 3, rng: () => number = Math.random): Array<{
  position: string;
  rune: RuneInfo;
  reversed: boolean;
}> {
  const pool = [...ELDER_FUTHARK];
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  const pos = count === 1 ? ['Thông điệp hiện tại'] : ['Urd (Quá khứ)', 'Verdandi (Hiện tại)', 'Skuld (Xu hướng)'];
  return pool.slice(0, count).map((rune, idx) => ({
    position: pos[idx],
    rune,
    reversed: rng() < 0.3
  }));
}

export interface GeomancyShieldResult {
  mothers: GeomanticFigure[]; // 4
  daughters: GeomanticFigure[]; // 4
  nieces: GeomanticFigure[]; // 4
  witnesses: [GeomanticFigure, GeomanticFigure];
  judge: GeomanticFigure;
}

function findGeomanticFigure(bits: [1 | 2, 1 | 2, 1 | 2, 1 | 2]): GeomanticFigure {
  return (
    GEOMANTIC_FIGURES.find(
      (f) => f.bits[0] === bits[0] && f.bits[1] === bits[1] && f.bits[2] === bits[2] && f.bits[3] === bits[3]
    ) ?? GEOMANTIC_FIGURES[0]
  );
}

function addGeomanticFigures(a: GeomanticFigure, b: GeomanticFigure): GeomanticFigure {
  const bits: [1 | 2, 1 | 2, 1 | 2, 1 | 2] = [0, 1, 2, 3].map((i) =>
    (a.bits[i] + b.bits[i]) % 2 === 0 ? 2 : 1
  ) as [1 | 2, 1 | 2, 1 | 2, 1 | 2];
  return findGeomanticFigure(bits);
}

export function castGeomancyShield(
  mothersInput?: GeomanticFigure[],
  rng: () => number = Math.random
): GeomancyShieldResult {
  const mothers: GeomanticFigure[] =
    mothersInput && mothersInput.length === 4
      ? mothersInput
      : [0, 1, 2, 3].map(() => GEOMANTIC_FIGURES[Math.floor(rng() * 16)]);

  // Daughters are formed horizontally from rows 0..3 of the 4 Mothers
  const daughters: GeomanticFigure[] = [0, 1, 2, 3].map((row) =>
    findGeomanticFigure([
      mothers[0].bits[row],
      mothers[1].bits[row],
      mothers[2].bits[row],
      mothers[3].bits[row]
    ])
  );

  const nieces: GeomanticFigure[] = [
    addGeomanticFigures(mothers[0], mothers[1]),
    addGeomanticFigures(mothers[2], mothers[3]),
    addGeomanticFigures(daughters[0], daughters[1]),
    addGeomanticFigures(daughters[2], daughters[3]),
  ];

  const rightWitness = addGeomanticFigures(nieces[0], nieces[1]);
  const leftWitness = addGeomanticFigures(nieces[2], nieces[3]);
  const judge = addGeomanticFigures(rightWitness, leftWitness);

  return {
    mothers,
    daughters,
    nieces,
    witnesses: [rightWitness, leftWitness],
    judge
  };
}

export interface IfaResult {
  rightOdu: PrincipalOdu;
  leftOdu: PrincipalOdu;
  combinedName: string;
  isMeji: boolean;
  synthesis: string;
}

export function castIfaOdu(rng: () => number = Math.random): IfaResult {
  const rightOdu = PRINCIPAL_ODU_16[Math.floor(rng() * 16)];
  const leftOdu = PRINCIPAL_ODU_16[Math.floor(rng() * 16)];
  const isMeji = rightOdu.rank === leftOdu.rank;
  const combinedName = isMeji
    ? rightOdu.name
    : `${rightOdu.name.replace(' Meji', '')}-${leftOdu.name.replace(' Meji', '')}`;

  const synthesis = isMeji
    ? `Quẻ Kép (${combinedName}): Năng lượng nguyên thủy cực mạnh — ${rightOdu.counsel}`
    : `Tổ hợp ${combinedName} (1/256 Odù): Chủ đề chính "${rightOdu.theme}" phối hợp sắc thái "${leftOdu.theme}". Lời khuyên: ${rightOdu.counsel}`;

  return { rightOdu, leftOdu, combinedName, isMeji, synthesis };
}

// ---------------------------------------------------------------------------
// 5. NHÂN TƯỚNG HỌC, CHỈ TAY & GIẢI MỘNG
// ---------------------------------------------------------------------------
export function analyzeDreamText(text: string, emotion: string) {
  const lower = text.toLowerCase();
  const matched = DREAM_SYMBOLS.filter((s) => lower.includes(s.key));
  return {
    matchedSymbols: matched,
    emotionContext: emotion,
    summary:
      matched.length > 0
        ? `Phát hiện ${matched.length} biểu tượng kinh điển (${matched.map((m) => m.title).join(', ')}). Với trạng thái cảm xúc "${emotion}", giấc mơ phản ánh quá trình xử lý tiềm thức và định hướng thích nghi.`
        : `Giấc mơ mang tính cá nhân hóa cao trong trạng thái "${emotion}". Nên sử dụng AI Luận giải chuyên sâu để kết nối chi tiết ngữ cảnh.`
  };
}
