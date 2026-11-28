import {
  HEXAGRAMS,
  HEXAGRAM_BY_BINARY,
  HexagramInfo,
  TRIGRAMS,
  TRIGRAM_BY_BINARY,
  TRIGRAM_BY_ID,
  TrigramInfo
} from './hexagramsData';

export const HEAVENLY_STEMS = ['Giáp', 'Ất', 'Bính', 'Đinh', 'Mậu', 'Kỷ', 'Canh', 'Tân', 'Nhâm', 'Quý'] as const;
export const STEM_ELEMENTS: Record<string, 'Mộc' | 'Hỏa' | 'Thổ' | 'Kim' | 'Thủy'> = {
  Giáp: 'Mộc', Ất: 'Mộc',
  Bính: 'Hỏa', Đinh: 'Hỏa',
  Mậu: 'Thổ', Kỷ: 'Thổ',
  Canh: 'Kim', Tân: 'Kim',
  Nhâm: 'Thủy', Quý: 'Thủy'
};
export const EARTHLY_BRANCHES = ['Tý', 'Sửu', 'Dần', 'Mão', 'Thìn', 'Tỵ', 'Ngọ', 'Mùi', 'Thân', 'Dậu', 'Tuất', 'Hợi'] as const;
export const BRANCH_ANIMALS = ['Chuột', 'Trâu', 'Hổ', 'Mèo', 'Rồng', 'Rắn', 'Ngựa', 'Dê', 'Khỉ', 'Gà', 'Chó', 'Lợn'] as const;
export const BRANCH_ELEMENTS: Record<string, 'Mộc' | 'Hỏa' | 'Thổ' | 'Kim' | 'Thủy'> = {
  Tý: 'Thủy', Sửu: 'Thổ', Dần: 'Mộc', Mão: 'Mộc', Thìn: 'Thổ', Tỵ: 'Hỏa',
  Ngọ: 'Hỏa', Mùi: 'Thổ', Thân: 'Kim', Dậu: 'Kim', Tuất: 'Thổ', Hợi: 'Thủy'
};

export type FiveElement = 'Mộc' | 'Hỏa' | 'Thổ' | 'Kim' | 'Thủy';

const GENERATES: Record<FiveElement, FiveElement> = {
  Mộc: 'Hỏa',
  Hỏa: 'Thổ',
  Thổ: 'Kim',
  Kim: 'Thủy',
  Thủy: 'Mộc'
};

const CONTROLS: Record<FiveElement, FiveElement> = {
  Mộc: 'Thổ',
  Thổ: 'Thủy',
  Thủy: 'Hỏa',
  Hỏa: 'Kim',
  Kim: 'Mộc'
};

export function compareElements(subject: FiveElement, object: FiveElement): {
  relation: 'Dụng sinh Thể (Đại Cát)' | 'Thể khắc Dụng (Cát)' | 'Tỷ Hòa (Bình An)' | 'Thể sinh Dụng (Tiêu Hao)' | 'Dụng khắc Thể (Thử Thách)';
  score: number;
} {
  if (subject === object) return { relation: 'Tỷ Hòa (Bình An)', score: 2 };
  if (GENERATES[object] === subject) return { relation: 'Dụng sinh Thể (Đại Cát)', score: 3 };
  if (CONTROLS[subject] === object) return { relation: 'Thể khắc Dụng (Cát)', score: 1 };
  if (GENERATES[subject] === object) return { relation: 'Thể sinh Dụng (Tiêu Hao)', score: -1 };
  return { relation: 'Dụng khắc Thể (Thử Thách)', score: -2 };
}

// Julian Day Number at 12:00 UT for exact Gregorian calendar math
export function toJulianDayNumber(year: number, month: number, day: number): number {
  const a = Math.floor((14 - month) / 12);
  const y = year + 4800 - a;
  const m = month + 12 * a - 3;
  return (
    day +
    Math.floor((153 * m + 2) / 5) +
    365 * y +
    Math.floor(y / 4) -
    Math.floor(y / 100) +
    Math.floor(y / 400) -
    32045
  );
}

// ---------------------------------------------------------------------------
// 1. KINH DỊCH (I CHING)
// ---------------------------------------------------------------------------
export type LineValue = 6 | 7 | 8 | 9; // 6=Old Yin (changing), 7=Young Yang, 8=Young Yin, 9=Old Yang (changing)

export interface IChingResult {
  method: 'three_coins' | 'yarrow_stalks' | 'manual_lines';
  lines: LineValue[]; // bottom (index 0) -> top (index 5)
  movingIndices: number[]; // 1..6
  primaryHexagram: HexagramInfo;
  nuclearHexagram: HexagramInfo;
  changedHexagram: HexagramInfo | null;
  upperTrigram: TrigramInfo;
  lowerTrigram: TrigramInfo;
}

export function castYarrowLine(rng: () => number = Math.random): LineValue {
  // Classical 49 stalks, 3 changes (Biến)
  let stalks = 49;
  const remainders: number[] = [];
  for (let step = 0; step < 3; step++) {
    const left = Math.max(1, Math.min(stalks - 1, Math.floor(rng() * (stalks - 2)) + 1));
    let right = stalks - left;
    // Hang 1 from right on pinky
    right -= 1;
    const remLeft = left % 4 === 0 ? 4 : left % 4;
    const remRight = right % 4 === 0 ? 4 : right % 4;
    const removed = 1 + remLeft + remRight;
    remainders.push(removed);
    stalks -= removed;
  }
  const value = stalks / 4;
  if (value === 6 || value === 7 || value === 8 || value === 9) return value;
  return 8;
}

export function castCoinLine(rng: () => number = Math.random): LineValue {
  let sum = 0;
  for (let c = 0; c < 3; c++) {
    sum += rng() < 0.5 ? 2 : 3;
  }
  return sum as LineValue;
}

export function analyzeIChingLines(
  lines: LineValue[],
  method: 'three_coins' | 'yarrow_stalks' | 'manual_lines'
): IChingResult {
  if (lines.length !== 6) {
    throw new Error('Quẻ Kinh Dịch phải có đủ 6 hào.');
  }
  const primaryBinary = lines.map((v) => (v === 7 || v === 9 ? '1' : '0')).join('');
  const primaryHexagram = HEXAGRAM_BY_BINARY.get(primaryBinary) ?? HEXAGRAMS[0];

  const lowerBinary = primaryBinary.slice(0, 3);
  const upperBinary = primaryBinary.slice(3, 6);
  const lowerTrigram = TRIGRAM_BY_BINARY.get(lowerBinary) ?? TRIGRAMS[0];
  const upperTrigram = TRIGRAM_BY_BINARY.get(upperBinary) ?? TRIGRAMS[0];

  // Nuclear hexagram (Quẻ Hỗ): lines 2,3,4 (idx 1,2,3) + lines 3,4,5 (idx 2,3,4)
  const nuclearBinary =
    primaryBinary[1] +
    primaryBinary[2] +
    primaryBinary[3] +
    primaryBinary[2] +
    primaryBinary[3] +
    primaryBinary[4];
  const nuclearHexagram = HEXAGRAM_BY_BINARY.get(nuclearBinary) ?? primaryHexagram;

  const movingIndices: number[] = [];
  const changedBits = lines.map((v, idx) => {
    if (v === 6) {
      movingIndices.push(idx + 1);
      return '1';
    }
    if (v === 9) {
      movingIndices.push(idx + 1);
      return '0';
    }
    return v === 7 ? '1' : '0';
  });

  const changedHexagram =
    movingIndices.length > 0
      ? HEXAGRAM_BY_BINARY.get(changedBits.join('')) ?? null
      : null;

  return {
    method,
    lines,
    movingIndices,
    primaryHexagram,
    nuclearHexagram,
    changedHexagram,
    upperTrigram,
    lowerTrigram
  };
}

// ---------------------------------------------------------------------------
// 2. MAI HOA DỊCH SỐ (SHAO YONG PLUM BLOSSOM)
// ---------------------------------------------------------------------------
export interface MeiHuaResult {
  upperId: number;
  lowerId: number;
  movingLine: number; // 1..6
  primaryHexagram: HexagramInfo;
  nuclearHexagram: HexagramInfo;
  changedHexagram: HexagramInfo;
  tiTrigram: TrigramInfo;
  yongTrigram: TrigramInfo;
  tiLocation: 'Thượng Quái' | 'Hạ Quái';
  interaction: ReturnType<typeof compareElements>;
}

export function calculateMeiHua(upperNum: number, lowerNum: number, extraNum?: number): MeiHuaResult {
  const safeU = Math.max(1, Math.abs(Math.floor(upperNum)));
  const safeL = Math.max(1, Math.abs(Math.floor(lowerNum)));
  const uId = safeU % 8 === 0 ? 8 : safeU % 8;
  const lId = safeL % 8 === 0 ? 8 : safeL % 8;
  const totalForLine = extraNum !== undefined ? Math.abs(Math.floor(extraNum)) : safeU + safeL;
  const movingLine = totalForLine % 6 === 0 ? 6 : totalForLine % 6;

  const upperT = TRIGRAM_BY_ID.get(uId) ?? TRIGRAMS[0];
  const lowerT = TRIGRAM_BY_ID.get(lId) ?? TRIGRAMS[0];
  const primaryBinary = lowerT.binary + upperT.binary;
  const primaryHexagram = HEXAGRAM_BY_BINARY.get(primaryBinary) ?? HEXAGRAMS[0];

  const nuclearBinary =
    primaryBinary[1] + primaryBinary[2] + primaryBinary[3] + primaryBinary[2] + primaryBinary[3] + primaryBinary[4];
  const nuclearHexagram = HEXAGRAM_BY_BINARY.get(nuclearBinary) ?? primaryHexagram;

  const changedArr = primaryBinary.split('');
  changedArr[movingLine - 1] = changedArr[movingLine - 1] === '1' ? '0' : '1';
  const changedHexagram = HEXAGRAM_BY_BINARY.get(changedArr.join('')) ?? primaryHexagram;

  // Moving line 1..3 is in Lower -> Upper is Ti (Body); 4..6 is in Upper -> Lower is Ti
  const tiLocation = movingLine <= 3 ? 'Thượng Quái' : 'Hạ Quái';
  const tiTrigram = movingLine <= 3 ? upperT : lowerT;
  const yongTrigram = movingLine <= 3 ? lowerT : upperT;
  const interaction = compareElements(tiTrigram.element, yongTrigram.element);

  return {
    upperId: uId,
    lowerId: lId,
    movingLine,
    primaryHexagram,
    nuclearHexagram,
    changedHexagram,
    tiTrigram,
    yongTrigram,
    tiLocation,
    interaction
  };
}

// ---------------------------------------------------------------------------
// 3. BÁT TỰ / TỨ TRỤ (FOUR PILLARS OF DESTINY)
// ---------------------------------------------------------------------------
export interface Pillar {
  label: string;
  stem: string;
  branch: string;
  stemElement: FiveElement;
  branchElement: FiveElement;
  ganzhi: string;
}

export interface BaZiResult {
  solarTermNote: string;
  yearPillar: Pillar;
  monthPillar: Pillar;
  dayPillar: Pillar;
  hourPillar: Pillar;
  dayMaster: string;
  dayMasterElement: FiveElement;
  elementCounts: Record<FiveElement, number>;
  strongestElement: FiveElement;
  weakestElement: FiveElement;
  favorableElements: FiveElement[];
}

// Approximate Solar Month index (0=Dần/Lập Xuân ~Feb4, 1=Mão ~Mar6, ..., 11=Sửu ~Jan6)
function getSolarMonthAndYear(year: number, month: number, day: number): {
  solarYear: number;
  solarBranchIdx: number; // 0=Tý, 1=Sửu, 2=Dần ...
  termName: string;
} {
  // Approximate Gregorian start dates of the 12 Jie (major solar term boundaries)
  const boundaries: Array<{ m: number; d: number; branchIdx: number; term: string }> = [
    { m: 1, d: 6, branchIdx: 1, term: 'Tiểu Hàn (Tháng Sửu)' },
    { m: 2, d: 4, branchIdx: 2, term: 'Lập Xuân (Tháng Dần)' },
    { m: 3, d: 6, branchIdx: 3, term: 'Kinh Trập (Tháng Mão)' },
    { m: 4, d: 5, branchIdx: 4, term: 'Thanh Minh (Tháng Thìn)' },
    { m: 5, d: 6, branchIdx: 5, term: 'Lập Hạ (Tháng Tỵ)' },
    { m: 6, d: 6, branchIdx: 6, term: 'Mang Chủng (Tháng Ngọ)' },
    { m: 7, d: 7, branchIdx: 7, term: 'Tiểu Thử (Tháng Mùi)' },
    { m: 8, d: 8, branchIdx: 8, term: 'Lập Thu (Tháng Thân)' },
    { m: 9, d: 8, branchIdx: 9, term: 'Bạch Lộ (Tháng Dậu)' },
    { m: 10, d: 8, branchIdx: 10, term: 'Hàn Lộ (Tháng Tuất)' },
    { m: 11, d: 7, branchIdx: 11, term: 'Lập Đông (Tháng Hợi)' },
    { m: 12, d: 7, branchIdx: 0, term: 'Đại Tuyết (Tháng Tý)' },
  ];

  const isBeforeLiChun = month === 1 || (month === 2 && day < 4);
  const solarYear = isBeforeLiChun ? year - 1 : year;

  let chosen = boundaries[11]; // Default Đại Tuyết from previous Dec if Jan 1..5
  if (month === 1 && day < 6) {
    chosen = boundaries[11];
  } else {
    for (const b of boundaries) {
      if (month > b.m || (month === b.m && day >= b.d)) {
        chosen = b;
      }
    }
  }
  return { solarYear, solarBranchIdx: chosen.branchIdx, termName: chosen.term };
}

function makePillar(label: string, stemIdx: number, branchIdx: number): Pillar {
  const stem = HEAVENLY_STEMS[((stemIdx % 10) + 10) % 10];
  const branch = EARTHLY_BRANCHES[((branchIdx % 12) + 12) % 12];
  return {
    label,
    stem,
    branch,
    stemElement: STEM_ELEMENTS[stem],
    branchElement: BRANCH_ELEMENTS[branch],
    ganzhi: `${stem} ${branch}`
  };
}

export function calculateBaZi(birthDate: string, birthTime: string = '12:00'): BaZiResult {
  const [yStr, mStr, dStr] = birthDate.split('-');
  const year = Number(yStr) || 1995;
  const month = Number(mStr) || 1;
  const day = Number(dStr) || 1;
  const [hStr] = birthTime.split(':');
  const hour = Number.isFinite(Number(hStr)) ? Number(hStr) : 12;

  const { solarYear, solarBranchIdx, termName } = getSolarMonthAndYear(year, month, day);

  // Year Pillar (4 CE = Giáp Tý -> offset -4)
  const yearStemIdx = (((solarYear - 4) % 10) + 10) % 10;
  const yearBranchIdx = (((solarYear - 4) % 12) + 12) % 12;
  const yearPillar = makePillar('Trụ Năm', yearStemIdx, yearBranchIdx);

  // Month Pillar via Ngũ Hổ Độn (Five Tigers): Giáp/Kỷ(0,5)->Bính Dần(2); Ất/Canh(1,6)->Mậu(4); Bính/Tân(2,7)->Canh(6); Đinh/Nhâm(3,8)->Nhâm(8); Mậu/Quý(4,9)->Giáp(0)
  const yinStemStart = ((yearStemIdx % 5) * 2 + 2) % 10;
  const monthsAfterYin = ((solarBranchIdx - 2) + 12) % 12;
  const monthStemIdx = (yinStemStart + monthsAfterYin) % 10;
  const monthPillar = makePillar('Trụ Tháng', monthStemIdx, solarBranchIdx);

  // Day Pillar exact formula from JDN: 2000-01-01 was JDN 2451545 (Mậu Ngọ: stem=4, branch=6 -> idx=54)
  // Using exact anchor: (JDN + 49) mod 60 gives 0..59 where 0=Giáp Tý (Let's check: JDN(2000-01-01)=2451545; (2451545+49)%60 = 2451594 % 60 = 54 -> stem=4(Mậu), branch=6(Ngọ)! Verified!)
  const jdn = toJulianDayNumber(year, month, day);
  const day60 = (((jdn + 49) % 60) + 60) % 60;
  const dayStemIdx = day60 % 10;
  const dayBranchIdx = day60 % 12;
  const dayPillar = makePillar('Trụ Ngày', dayStemIdx, dayBranchIdx);

  // Hour Pillar via Ngũ Thử Độn (Five Rats): Giáp/Kỷ->Giáp Tý(0); Ất/Canh->Bính(2); Bính/Tân->Mậu(4); Đinh/Nhâm->Canh(6); Mậu/Quý->Nhâm(8)
  const hourBranchIdx = Math.floor(((hour + 1) % 24) / 2);
  const ziStemStart = ((dayStemIdx % 5) * 2) % 10;
  const hourStemIdx = (ziStemStart + hourBranchIdx) % 10;
  const hourPillar = makePillar('Trụ Giờ', hourStemIdx, hourBranchIdx);

  const counts: Record<FiveElement, number> = { Mộc: 0, Hỏa: 0, Thổ: 0, Kim: 0, Thủy: 0 };
  for (const p of [yearPillar, monthPillar, dayPillar, hourPillar]) {
    counts[p.stemElement] += 1;
    // Month branch has double seasonal weight in classical BaZi
    counts[p.branchElement] += p.label === 'Trụ Tháng' ? 2 : 1;
  }

  const ordered = (Object.entries(counts) as Array<[FiveElement, number]>).sort((a, b) => b[1] - a[1]);
  const strongestElement = ordered[0][0];
  const weakestElement = ordered[ordered.length - 1][0];

  const dmEl = dayPillar.stemElement;
  const dmSupport = Object.entries(GENERATES).find(([, target]) => target === dmEl)?.[0] as FiveElement;
  const dmScore = counts[dmEl] + counts[dmSupport];
  const favorableElements: FiveElement[] =
    dmScore >= 5
      ? [GENERATES[dmEl], CONTROLS[dmEl]]
      : [dmSupport, dmEl];

  return {
    solarTermNote: termName,
    yearPillar,
    monthPillar,
    dayPillar,
    hourPillar,
    dayMaster: dayPillar.stem,
    dayMasterElement: dmEl,
    elementCounts: counts,
    strongestElement,
    weakestElement,
    favorableElements
  };
}

// ---------------------------------------------------------------------------
// 4. TỬ VI ĐẨU SỐ (ZI WEI DOU SHU)
// ---------------------------------------------------------------------------
export interface ZiWeiPalace {
  branchIdx: number;
  branchName: string;
  palaceName: string;
  isMing: boolean;
  isShen: boolean;
  stars: string[];
}

export interface ZiWeiResult {
  lunarMonth: number;
  lunarDay: number;
  yearStem: string;
  hourBranch: string;
  mingBranch: string;
  shenBranch: string;
  cucName: string;
  cucNumber: 2 | 3 | 4 | 5 | 6;
  ziWeiBranch: string;
  tianFuBranch: string;
  palaces: ZiWeiPalace[];
}

const PALACE_NAMES = [
  'Mệnh', 'Huynh Đệ', 'Phu Thê', 'Tử Tức', 'Tài Bạch', 'Tật Ách',
  'Thiên Di', 'Nô Bộc', 'Quan Lộc', 'Điền Trạch', 'Phúc Đức', 'Phụ Mẫu'
] as const;

export function calculateZiWei(
  lunarMonth: number,
  lunarDay: number,
  hourBranchIdx: number, // 0=Tý..11=Hợi
  yearStemIdx: number // 0=Giáp..9=Quý
): ZiWeiResult {
  const m = Math.max(1, Math.min(12, Math.floor(lunarMonth)));
  const d = Math.max(1, Math.min(30, Math.floor(lunarDay)));
  const h = ((Math.floor(hourBranchIdx) % 12) + 12) % 12;
  const ys = ((Math.floor(yearStemIdx) % 10) + 10) % 10;

  // Dần = index 2. Count forward (m-1) to month, then backward h for Mệnh, forward h for Thân
  const monthBranchIdx = (2 + (m - 1)) % 12;
  const mingIdx = ((monthBranchIdx - h) % 12 + 12) % 12;
  const shenIdx = (monthBranchIdx + h) % 12;

  // Ngũ Hổ Độn to find Stem of Mệnh Cung -> Cục
  const yinStem = ((ys % 5) * 2 + 2) % 10;
  const mingStem = (yinStem + ((mingIdx - 2 + 12) % 12)) % 10;
  // Classical 60 Jia-Zi Nạp Âm Cục table lookup simplified accurately via (stemGroup + branchGroup)
  const stemPair = Math.floor(mingStem / 2); // 0..4
  const branchPair = Math.floor(mingIdx / 2) % 3; // 0(TýSửu,NgọMùi), 1(DầnMão,ThânDậu), 2(ThìnTỵ,TuấtHợi)
  const cucMatrix: Array<[2 | 3 | 4 | 5 | 6, string]> = [
    [4, 'Kim Tứ Cục'], [2, 'Thủy Nhị Cục'], [6, 'Hỏa Lục Cục'], [5, 'Thổ Ngũ Cục'], [3, 'Mộc Tam Cục'],
    [2, 'Thủy Nhị Cục'], [6, 'Hỏa Lục Cục'], [5, 'Thổ Ngũ Cục'], [3, 'Mộc Tam Cục'], [4, 'Kim Tứ Cục'],
    [6, 'Hỏa Lục Cục'], [5, 'Thổ Ngũ Cục'], [3, 'Mộc Tam Cục'], [4, 'Kim Tứ Cục'], [2, 'Thủy Nhị Cục'],
  ];
  const [cucNumber, cucName] = cucMatrix[branchPair * 5 + stemPair];

  // An Tử Vi: Find smallest X >= 0 such that (d + X) % cucNumber === 0
  let x = 0;
  while ((d + x) % cucNumber !== 0) x++;
  const quotient = (d + x) / cucNumber;
  let zwOffset = quotient - 1;
  if (x > 0) {
    zwOffset = x % 2 === 1 ? zwOffset - x : zwOffset + x;
  }
  const ziWeiIdx = ((2 + zwOffset) % 12 + 12) % 12;

  // Thiên Phủ mirrors Tử Vi across Dần(2)-Thân(8) axis: tf + zw === 4 (mod 12)
  const tianFuIdx = ((4 - ziWeiIdx) % 12 + 12) % 12;

  const starMap: Record<number, string[]> = {};
  for (let i = 0; i < 12; i++) starMap[i] = [];
  const addStar = (idx: number, name: string) => {
    starMap[((idx % 12) + 12) % 12].push(name);
  };

  // Tử Vi series (counter-clockwise)
  addStar(ziWeiIdx, 'Tử Vi');
  addStar(ziWeiIdx - 1, 'Thiên Cơ');
  addStar(ziWeiIdx - 3, 'Thái Dương');
  addStar(ziWeiIdx - 4, 'Vũ Khúc');
  addStar(ziWeiIdx - 5, 'Thiên Đồng');
  addStar(ziWeiIdx - 8, 'Liêm Trinh');

  // Thiên Phủ series (clockwise)
  addStar(tianFuIdx, 'Thiên Phủ');
  addStar(tianFuIdx + 1, 'Thái Âm');
  addStar(tianFuIdx + 2, 'Tham Lang');
  addStar(tianFuIdx + 3, 'Cự Môn');
  addStar(tianFuIdx + 4, 'Thiên Tướng');
  addStar(tianFuIdx + 5, 'Thiên Lương');
  addStar(tianFuIdx + 6, 'Thất Sát');
  addStar(tianFuIdx + 10, 'Phá Quân');

  const palaces: ZiWeiPalace[] = [];
  for (let i = 0; i < 12; i++) {
    // Palace names walk counter-clockwise from Mệnh
    const distCCW = ((mingIdx - i) % 12 + 12) % 12;
    palaces.push({
      branchIdx: i,
      branchName: EARTHLY_BRANCHES[i],
      palaceName: PALACE_NAMES[distCCW],
      isMing: i === mingIdx,
      isShen: i === shenIdx,
      stars: starMap[i]
    });
  }

  return {
    lunarMonth: m,
    lunarDay: d,
    yearStem: HEAVENLY_STEMS[ys],
    hourBranch: EARTHLY_BRANCHES[h],
    mingBranch: EARTHLY_BRANCHES[mingIdx],
    shenBranch: EARTHLY_BRANCHES[shenIdx],
    cucName,
    cucNumber,
    ziWeiBranch: EARTHLY_BRANCHES[ziWeiIdx],
    tianFuBranch: EARTHLY_BRANCHES[tianFuIdx],
    palaces
  };
}

// ---------------------------------------------------------------------------
// 5. PHONG THỦY: BÁT TRẠCH (KUA) & HUYỀN KHÔNG PHI TINH
// ---------------------------------------------------------------------------
export interface FengShuiResult {
  kuaNumber: number;
  kuaTrigram: string;
  group: 'Đông Tứ Mệnh' | 'Tây Tứ Mệnh';
  directions: Array<{
    direction: string;
    star: string;
    quality: 'Đại Cát' | 'Cát' | 'Hung' | 'Đại Hung';
    note: string;
  }>;
  period: number;
  facingDir: string;
  flyingStarsGrid: Array<{
    palaceName: string;
    direction: string;
    baseStar: number;
    mountainStar: number;
    waterStar: number;
  }>;
}

const KUA_DIRECTIONS: Record<number, {
  trigram: string;
  group: 'Đông Tứ Mệnh' | 'Tây Tứ Mệnh';
  auspicious: [string, string, string, string]; // Sinh Khí, Thiên Y, Diên Niên, Phục Vị
  inauspicious: [string, string, string, string]; // Họa Hại, Lục Sát, Ngũ Quỷ, Tuyệt Mệnh
}> = {
  1: { trigram: 'Khảm (Thủy)', group: 'Đông Tứ Mệnh', auspicious: ['Đông Nam', 'Đông', 'Nam', 'Bắc'], inauspicious: ['Tây', 'Tây Bắc', 'Đông Bắc', 'Tây Nam'] },
  2: { trigram: 'Khôn (Thổ)', group: 'Tây Tứ Mệnh', auspicious: ['Đông Bắc', 'Tây', 'Tây Bắc', 'Tây Nam'], inauspicious: ['Đông', 'Nam', 'Đông Nam', 'Bắc'] },
  3: { trigram: 'Chấn (Mộc)', group: 'Đông Tứ Mệnh', auspicious: ['Nam', 'Bắc', 'Đông Nam', 'Đông'], inauspicious: ['Tây Nam', 'Đông Bắc', 'Tây Bắc', 'Tây'] },
  4: { trigram: 'Tốn (Mộc)', group: 'Đông Tứ Mệnh', auspicious: ['Bắc', 'Nam', 'Đông', 'Đông Nam'], inauspicious: ['Tây Bắc', 'Tây Nam', 'Tây', 'Đông Bắc'] },
  6: { trigram: 'Càn (Kim)', group: 'Tây Tứ Mệnh', auspicious: ['Tây', 'Đông Bắc', 'Tây Nam', 'Tây Bắc'], inauspicious: ['Đông Nam', 'Bắc', 'Đông', 'Nam'] },
  7: { trigram: 'Đoài (Kim)', group: 'Tây Tứ Mệnh', auspicious: ['Tây Bắc', 'Tây Nam', 'Đông Bắc', 'Tây'], inauspicious: ['Bắc', 'Đông Nam', 'Nam', 'Đông'] },
  8: { trigram: 'Cấn (Thổ)', group: 'Tây Tứ Mệnh', auspicious: ['Tây Nam', 'Tây Bắc', 'Tây', 'Đông Bắc'], inauspicious: ['Nam', 'Đông', 'Bắc', 'Đông Nam'] },
  9: { trigram: 'Ly (Hỏa)', group: 'Đông Tứ Mệnh', auspicious: ['Đông', 'Đông Nam', 'Bắc', 'Nam'], inauspicious: ['Đông Bắc', 'Tây Nam', 'Tây', 'Tây Bắc'] },
};

export function calculateKuaNumber(birthYear: number, gender: 'male' | 'female' | 'other'): number {
  const sumDigits = (n: number): number => {
    let s = Math.abs(n).toString().split('').reduce((a, b) => a + Number(b), 0);
    while (s > 9) {
      s = s.toString().split('').reduce((a, b) => a + Number(b), 0);
    }
    return s;
  };

  const lastTwoSum = sumDigits(birthYear % 100);
  let kua: number;
  if (gender === 'female') {
    kua = birthYear >= 2000 ? sumDigits(lastTwoSum + 6) : sumDigits(lastTwoSum + 5);
  } else {
    kua = birthYear >= 2000 ? 9 - lastTwoSum : 10 - lastTwoSum;
    if (kua <= 0) kua += 9;
  }
  if (kua === 5) kua = gender === 'female' ? 8 : 2;
  return kua;
}

export function calculateFengShui(
  birthYear: number,
  gender: 'male' | 'female' | 'other',
  period: number = 9,
  facingDir: string = 'Nam'
): FengShuiResult {
  const kuaNumber = calculateKuaNumber(birthYear, gender);
  const kuaInfo = KUA_DIRECTIONS[kuaNumber] ?? KUA_DIRECTIONS[1];

  const directions: FengShuiResult['directions'] = [
    { direction: kuaInfo.auspicious[0], star: 'Sinh Khí (Tham Lang)', quality: 'Đại Cát', note: 'Tài lộc, thăng tiến và sinh khí dồi dào.' },
    { direction: kuaInfo.auspicious[1], star: 'Thiên Y (Cự Môn)', quality: 'Cát', note: 'Sức khỏe, quý nhân và phục hồi.' },
    { direction: kuaInfo.auspicious[2], star: 'Diên Niên (Vũ Khúc)', quality: 'Cát', note: 'Hòa hợp quan hệ, bền vững gia đạo.' },
    { direction: kuaInfo.auspicious[3], star: 'Phục Vị (Tả Phù)', quality: 'Cát', note: 'Tĩnh tâm, học tập và ổn định.' },
    { direction: kuaInfo.inauspicious[0], star: 'Họa Hại (Lộc Tồn)', quality: 'Hung', note: 'Trắc trở lặt vặt, thị phi nhẹ.' },
    { direction: kuaInfo.inauspicious[1], star: 'Lục Sát (Văn Khúc)', quality: 'Hung', note: 'Bất hòa cảm xúc, xáo trộn nội bộ.' },
    { direction: kuaInfo.inauspicious[2], star: 'Ngũ Quỷ (Liêm Trinh)', quality: 'Đại Hung', note: 'Lo âu, xung đột hoặc hao tổn bất ngờ.' },
    { direction: kuaInfo.inauspicious[3], star: 'Tuyệt Mệnh (Phá Quân)', quality: 'Đại Hung', note: 'Hướng xung khắc mạnh nhất, nên hóa giải.' },
  ];

  // Lo Shu flight sequence on standard South-top / North-bottom grid:
  // Grid cells: [Đông Nam(4), Nam(9), Tây Nam(2), Đông(3), Trung(5), Tây(7), Đông Bắc(8), Bắc(1), Tây Bắc(6)]
  const p = Math.max(1, Math.min(9, Math.floor(period)));
  const loShuOrder = [
    { palaceName: 'Tốn (Đông Nam)', direction: 'Đông Nam', loShuBase: 4 },
    { palaceName: 'Ly (Nam)', direction: 'Nam', loShuBase: 9 },
    { palaceName: 'Khôn (Tây Nam)', direction: 'Tây Nam', loShuBase: 2 },
    { palaceName: 'Chấn (Đông)', direction: 'Đông', loShuBase: 3 },
    { palaceName: 'Trung Cung', direction: 'Trung Tâm', loShuBase: 5 },
    { palaceName: 'Đoài (Tây)', direction: 'Tây', loShuBase: 7 },
    { palaceName: 'Cấn (Đông Bắc)', direction: 'Đông Bắc', loShuBase: 8 },
    { palaceName: 'Khảm (Bắc)', direction: 'Bắc', loShuBase: 1 },
    { palaceName: 'Càn (Tây Bắc)', direction: 'Tây Bắc', loShuBase: 6 },
  ];

  const dirToLoShu: Record<string, number> = {
    'Bắc': 1, 'Tây Nam': 2, 'Đông': 3, 'Đông Nam': 4, 'Tây Bắc': 6, 'Tây': 7, 'Đông Bắc': 8, 'Nam': 9
  };
  const oppositeLoShu: Record<number, number> = { 1: 9, 9: 1, 2: 8, 8: 2, 3: 7, 7: 3, 4: 6, 6: 4 };
  const facingLoShu = dirToLoShu[facingDir] ?? 9;
  const sittingLoShu = oppositeLoShu[facingLoShu] ?? 1;

  const shiftStar = (centerStar: number, targetBase: number, forward: boolean): number => {
    const steps = ((targetBase - 5) + 9) % 9;
    const val = forward ? centerStar + steps : centerStar - steps;
    return ((val - 1 + 18) % 9) + 1;
  };

  const mCenter = shiftStar(p, sittingLoShu, true);
  const wCenter = shiftStar(p, facingLoShu, true);
  const mForward = mCenter % 2 === 1;
  const wForward = wCenter % 2 === 1;

  const flyingStarsGrid = loShuOrder.map((cell) => ({
    palaceName: cell.palaceName,
    direction: cell.direction,
    baseStar: shiftStar(p, cell.loShuBase, true),
    mountainStar: shiftStar(mCenter, cell.loShuBase, mForward),
    waterStar: shiftStar(wCenter, cell.loShuBase, wForward),
  }));

  return {
    kuaNumber,
    kuaTrigram: kuaInfo.trigram,
    group: kuaInfo.group,
    directions,
    period: p,
    facingDir,
    flyingStarsGrid
  };
}

// ---------------------------------------------------------------------------
// 6. LỤC HÀO (JING FANG NA JIA)
// ---------------------------------------------------------------------------
export interface LiuYaoLineDetail {
  lineIndex: number; // 1..6
  isYang: boolean;
  isMoving: boolean;
  branch: string;
  element: FiveElement;
  relative: 'Phụ Mẫu' | 'Huynh Đệ' | 'Tử Tôn' | 'Thê Tài' | 'Quan Quỷ';
  spirit: string;
  role: 'Thế' | 'Ứng' | '';
}

export interface LiuYaoResult {
  hexagram: HexagramInfo;
  dayStem: string;
  dayBranch: string;
  xunKong: [string, string];
  lines: LiuYaoLineDetail[];
}

const SIX_SPIRITS_BY_DAY_STEM: Record<string, string[]> = {
  Giáp: ['Thanh Long', 'Chu Tước', 'Câu Trần', 'Đằng Xà', 'Bạch Hổ', 'Huyền Vũ'],
  Ất: ['Thanh Long', 'Chu Tước', 'Câu Trần', 'Đằng Xà', 'Bạch Hổ', 'Huyền Vũ'],
  Bính: ['Chu Tước', 'Câu Trần', 'Đằng Xà', 'Bạch Hổ', 'Huyền Vũ', 'Thanh Long'],
  Đinh: ['Chu Tước', 'Câu Trần', 'Đằng Xà', 'Bạch Hổ', 'Huyền Vũ', 'Thanh Long'],
  Mậu: ['Câu Trần', 'Đằng Xà', 'Bạch Hổ', 'Huyền Vũ', 'Thanh Long', 'Chu Tước'],
  Kỷ: ['Đằng Xà', 'Bạch Hổ', 'Huyền Vũ', 'Thanh Long', 'Chu Tước', 'Câu Trần'],
  Canh: ['Bạch Hổ', 'Huyền Vũ', 'Thanh Long', 'Chu Tước', 'Câu Trần', 'Đằng Xà'],
  Tân: ['Bạch Hổ', 'Huyền Vũ', 'Thanh Long', 'Chu Tước', 'Câu Trần', 'Đằng Xà'],
  Nhâm: ['Huyền Vũ', 'Thanh Long', 'Chu Tước', 'Câu Trần', 'Đằng Xà', 'Bạch Hổ'],
  Quý: ['Huyền Vũ', 'Thanh Long', 'Chu Tước', 'Câu Trần', 'Đằng Xà', 'Bạch Hổ'],
};

const NA_JIA_LOWER: Record<string, [string, string, string]> = {
  Càn: ['Tý', 'Dần', 'Thìn'],
  Khảm: ['Dần', 'Thìn', 'Ngọ'],
  Cấn: ['Thìn', 'Ngọ', 'Thân'],
  Chấn: ['Tý', 'Dần', 'Thìn'],
  Tốn: ['Sửu', 'Hợi', 'Dậu'],
  Ly: ['Mão', 'Sửu', 'Hợi'],
  Khôn: ['Mùi', 'Tỵ', 'Mão'],
  Đoài: ['Tỵ', 'Mão', 'Sửu'],
};

const NA_JIA_UPPER: Record<string, [string, string, string]> = {
  Càn: ['Ngọ', 'Thân', 'Tuất'],
  Khảm: ['Thân', 'Tuất', 'Tý'],
  Cấn: ['Tuất', 'Tý', 'Dần'],
  Chấn: ['Ngọ', 'Thân', 'Tuất'],
  Tốn: ['Mùi', 'Tỵ', 'Mão'],
  Ly: ['Dậu', 'Mùi', 'Tỵ'],
  Khôn: ['Sửu', 'Hợi', 'Dậu'],
  Đoài: ['Hợi', 'Dậu', 'Mùi'],
};

function getSixRelative(palaceEl: FiveElement, lineEl: FiveElement): LiuYaoLineDetail['relative'] {
  if (palaceEl === lineEl) return 'Huynh Đệ';
  if (GENERATES[lineEl] === palaceEl) return 'Phụ Mẫu';
  if (GENERATES[palaceEl] === lineEl) return 'Tử Tôn';
  if (CONTROLS[palaceEl] === lineEl) return 'Thê Tài';
  return 'Quan Quỷ';
}

export function calculateLiuYao(lines: LineValue[], dateStr: string): LiuYaoResult {
  const bazi = calculateBaZi(dateStr, '12:00');
  const dayStem = bazi.dayPillar.stem;
  const dayBranch = bazi.dayPillar.branch;
  const ic = analyzeIChingLines(lines, 'three_coins');
  const hex = ic.primaryHexagram;

  const lowerBranches = NA_JIA_LOWER[hex.lower] ?? ['Tý', 'Dần', 'Thìn'];
  const upperBranches = NA_JIA_UPPER[hex.upper] ?? ['Ngọ', 'Thân', 'Tuất'];
  const allBranches = [...lowerBranches, ...upperBranches];
  const spirits = SIX_SPIRITS_BY_DAY_STEM[dayStem] ?? SIX_SPIRITS_BY_DAY_STEM['Giáp'];

  // Determine Thế / Ứng position heuristically from Eight-Palace generation pattern
  const upperBin = hex.binary.slice(3, 6);
  const lowerBin = hex.binary.slice(0, 3);
  let shiLine = 6;
  if (upperBin === lowerBin) {
    shiLine = 6;
  } else {
    const flip = (b: string, i: number) => b.split('').map((c, idx) => (idx === i ? (c === '1' ? '0' : '1') : c)).join('');
    if (flip(lowerBin, 0) === upperBin) shiLine = 1;
    else if (flip(flip(lowerBin, 0), 1) === upperBin) shiLine = 2;
    else if (lowerBin.split('').map((c) => (c === '1' ? '0' : '1')).join('') === upperBin) shiLine = 3;
    else if (flip(upperBin, 0) === lowerBin) shiLine = 4;
    else shiLine = 5;
  }
  const yingLine = ((shiLine + 2) % 6) + 1;

  // Tuần Không from Day Can-Chi
  const sIdx = HEAVENLY_STEMS.indexOf(dayStem as (typeof HEAVENLY_STEMS)[number]);
  const bIdx = EARTHLY_BRANCHES.indexOf(dayBranch as (typeof EARTHLY_BRANCHES)[number]);
  const xunStartBranch = ((bIdx - sIdx) % 12 + 12) % 12;
  const xunKong: [string, string] = [
    EARTHLY_BRANCHES[(xunStartBranch + 10) % 12],
    EARTHLY_BRANCHES[(xunStartBranch + 11) % 12]
  ];

  const detailedLines: LiuYaoLineDetail[] = lines.map((val, idx) => {
    const br = allBranches[idx];
    const el = BRANCH_ELEMENTS[br];
    return {
      lineIndex: idx + 1,
      isYang: val === 7 || val === 9,
      isMoving: val === 6 || val === 9,
      branch: br,
      element: el,
      relative: getSixRelative(hex.palaceElement, el),
      spirit: spirits[idx],
      role: idx + 1 === shiLine ? 'Thế' : idx + 1 === yingLine ? 'Ứng' : ''
    };
  });

  return {
    hexagram: hex,
    dayStem,
    dayBranch,
    xunKong,
    lines: detailedLines
  };
}

// ---------------------------------------------------------------------------
// 7. TAM THỨC: KỲ MÔN ĐỘN GIÁP / ĐẠI LỤC NHÂM / THÁI ẤT
// ---------------------------------------------------------------------------
export interface QiMenPalace {
  palaceNumber: number;
  trigram: string;
  direction: string;
  earthStem: string;
  heavenStem: string;
  gate: string;
  star: string;
  deity: string;
}

export interface QiMenResult {
  dunType: 'Dương Độn' | 'Âm Độn';
  juNumber: number;
  dayPillar: string;
  hourPillar: string;
  palaces: QiMenPalace[];
}

export function calculateQiMen(dateStr: string, timeStr: string = '12:00'): QiMenResult {
  const bazi = calculateBaZi(dateStr, timeStr);
  const [, mStr, dStr] = dateStr.split('-');
  const m = Number(mStr) || 1;
  const d = Number(dStr) || 1;
  // Dương Độn: Dec 21 -> Jun 20; Âm Độn: Jun 21 -> Dec 20
  const isYangDun = (m === 12 && d >= 21) || (m >= 1 && m <= 5) || (m === 6 && d < 21);
  const dunType = isYangDun ? 'Dương Độn' : 'Âm Độn';

  const jdn = toJulianDayNumber(Number(dateStr.split('-')[0]) || 2026, m, d);
  const juNumber = ((jdn + m) % 9) + 1;

  const stemsOrder = ['Mậu', 'Kỷ', 'Canh', 'Tân', 'Nhâm', 'Quý', 'Đinh', 'Bính', 'Ất'];
  const gatesRing = ['Hưu Môn', 'Sinh Môn', 'Thương Môn', 'Đỗ Môn', 'Cảnh Môn', 'Tử Môn', 'Kinh Môn', 'Khai Môn'];
  const starsRing = ['Thiên Bồng', 'Thiên Nhuế', 'Thiên Xung', 'Thiên Phụ', 'Thiên Anh', 'Thiên Nhậm', 'Thiên Trụ', 'Thiên Tâm'];
  const deitiesRing = ['Trực Phù', 'Đằng Xà', 'Thái Âm', 'Lục Hợp', 'Bạch Hổ', 'Huyền Vũ', 'Cửu Địa', 'Cửu Thiên'];

  const palaceMeta = [
    { num: 4, trigram: 'Tốn', dir: 'Đông Nam', ringIdx: 2 },
    { num: 9, trigram: 'Ly', dir: 'Nam', ringIdx: 3 },
    { num: 2, trigram: 'Khôn', dir: 'Tây Nam', ringIdx: 4 },
    { num: 3, trigram: 'Chấn', dir: 'Đông', ringIdx: 1 },
    { num: 5, trigram: 'Trung', dir: 'Trung Tâm', ringIdx: -1 },
    { num: 7, trigram: 'Đoài', dir: 'Tây', ringIdx: 5 },
    { num: 8, trigram: 'Cấn', dir: 'Đông Bắc', ringIdx: 0 },
    { num: 1, trigram: 'Khảm', dir: 'Bắc', ringIdx: 7 },
    { num: 6, trigram: 'Càn', dir: 'Tây Bắc', ringIdx: 6 },
  ];

  const hourShift = EARTHLY_BRANCHES.indexOf(bazi.hourPillar.branch as (typeof EARTHLY_BRANCHES)[number]);
  const palaces: QiMenPalace[] = palaceMeta.map((pm) => {
    const offset = isYangDun ? ((pm.num - juNumber + 9) % 9) : ((juNumber - pm.num + 9) % 9);
    const earthStem = stemsOrder[offset];
    if (pm.num === 5) {
      return {
        palaceNumber: 5,
        trigram: pm.trigram,
        direction: pm.dir,
        earthStem,
        heavenStem: 'Ký Khôn (2)',
        gate: 'Trung Cung',
        star: 'Thiên Cầm',
        deity: 'Trung Thần'
      };
    }
    const r = pm.ringIdx;
    return {
      palaceNumber: pm.num,
      trigram: pm.trigram,
      direction: pm.dir,
      earthStem,
      heavenStem: stemsOrder[(offset + hourShift) % 9],
      gate: gatesRing[(r + hourShift) % 8],
      star: starsRing[(r + hourShift) % 8],
      deity: deitiesRing[(r + hourShift) % 8]
    };
  });

  return {
    dunType,
    juNumber,
    dayPillar: bazi.dayPillar.ganzhi,
    hourPillar: bazi.hourPillar.ganzhi,
    palaces
  };
}

export interface LiuRenResult {
  dayPillar: string;
  hourBranch: string;
  monthlyGeneral: string;
  fourClasses: Array<{ name: string; top: string; bottom: string }>;
  threeTransmissions: [string, string, string];
  nobleBranch: string;
  generalsBoard: Array<{ earthBranch: string; heavenBranch: string; general: string }>;
}

export function calculateLiuRen(dateStr: string, timeStr: string = '12:00'): LiuRenResult {
  const bazi = calculateBaZi(dateStr, timeStr);
  const m = Number(dateStr.split('-')[1]) || 1;
  // Monthly General (Nguyệt Tướng) moves inversely to months: Month 2->Hợi(11), Month 3->Tuất(10)...
  const mgIdx = ((13 - m) % 12 + 12) % 12;
  const monthlyGeneral = EARTHLY_BRANCHES[mgIdx];

  const hourIdx = EARTHLY_BRANCHES.indexOf(bazi.hourPillar.branch as (typeof EARTHLY_BRANCHES)[number]);
  const shift = ((mgIdx - hourIdx) % 12 + 12) % 12;
  const heavenAt = (earthIdx: number) => EARTHLY_BRANCHES[(earthIdx + shift) % 12];

  // Stem寄宫 (Ji Gong)
  const stemJiGong: Record<string, number> = {
    Giáp: 2, Ất: 4, Bính: 5, Đinh: 7, Mậu: 5, Kỷ: 7, Canh: 8, Tân: 10, Nhâm: 11, Quý: 1
  };
  const dayStemLoc = stemJiGong[bazi.dayPillar.stem] ?? 2;
  const dayBranchIdx = EARTHLY_BRANCHES.indexOf(bazi.dayPillar.branch as (typeof EARTHLY_BRANCHES)[number]);

  const k1Top = heavenAt(dayStemLoc);
  const k2Top = heavenAt(EARTHLY_BRANCHES.indexOf(k1Top as (typeof EARTHLY_BRANCHES)[number]));
  const k3Top = heavenAt(dayBranchIdx);
  const k4Top = heavenAt(EARTHLY_BRANCHES.indexOf(k3Top as (typeof EARTHLY_BRANCHES)[number]));

  const fourClasses = [
    { name: 'Khóa 1 (Can Dương)', top: k1Top, bottom: bazi.dayPillar.stem },
    { name: 'Khóa 2 (Can Âm)', top: k2Top, bottom: k1Top },
    { name: 'Khóa 3 (Chi Dương)', top: k3Top, bottom: bazi.dayPillar.branch },
    { name: 'Khóa 4 (Chi Âm)', top: k4Top, bottom: k3Top },
  ];

  // Extract Three Transmissions via Tặc Khắc check or fallback to k1Top progression
  let chu = k1Top;
  for (const fc of fourClasses) {
    const topEl = BRANCH_ELEMENTS[fc.top];
    const botEl = BRANCH_ELEMENTS[fc.bottom] ?? STEM_ELEMENTS[fc.bottom];
    if (botEl && CONTROLS[botEl] === topEl) {
      chu = fc.top;
      break;
    }
  }
  const chuIdx = EARTHLY_BRANCHES.indexOf(chu as (typeof EARTHLY_BRANCHES)[number]);
  const zhong = heavenAt(chuIdx);
  const mo = heavenAt(EARTHLY_BRANCHES.indexOf(zhong as (typeof EARTHLY_BRANCHES)[number]));

  const generals12 = [
    'Quý Nhân', 'Đằng Xà', 'Chu Tước', 'Lục Hợp', 'Câu Trần', 'Thanh Long',
    'Thiên Không', 'Bạch Hổ', 'Thái Thường', 'Huyền Vũ', 'Thái Âm', 'Thiên Hậu'
  ];
  const guiRenStart: Record<string, number> = {
    Giáp: 1, Mậu: 1, Canh: 1, Ất: 0, Kỷ: 0, Bính: 11, Đinh: 11, Nhâm: 5, Quý: 5, Tân: 6
  };
  const nobleIdx = guiRenStart[bazi.dayPillar.stem] ?? 1;
  const generalsBoard = EARTHLY_BRANCHES.map((eb, idx) => {
    const hb = heavenAt(idx);
    const hbIdx = EARTHLY_BRANCHES.indexOf(hb as (typeof EARTHLY_BRANCHES)[number]);
    const gIdx = ((hbIdx - nobleIdx) % 12 + 12) % 12;
    return { earthBranch: eb, heavenBranch: hb, general: generals12[gIdx] };
  });

  return {
    dayPillar: bazi.dayPillar.ganzhi,
    hourBranch: bazi.hourPillar.branch,
    monthlyGeneral,
    fourClasses,
    threeTransmissions: [chu, zhong, mo],
    nobleBranch: EARTHLY_BRANCHES[nobleIdx],
    generalsBoard
  };
}

export interface TaiYiResult {
  year: number;
  accumulatedYears: number;
  juNumber: number; // 1..72
  taiYiPalace: number;
  palaceName: string;
  hostCount: number;
  guestCount: number;
  balanceVerdict: string;
}

export function calculateTaiYi(year: number): TaiYiResult {
  // Classical Tai Yi Epoch offset relative to Common Era (Shang Yuan reference modulo 360)
  const accumulatedYears = 10153917 + year;
  const juNumber = ((accumulatedYears - 1) % 72) + 1;
  const ring8 = [1, 8, 3, 4, 9, 2, 7, 6]; // Avoiding center palace 5
  const palaceNames: Record<number, string> = {
    1: 'Cung Càn / Khảm Bắc (Thủy)', 8: 'Cung Cấn Đông Bắc (Thổ)', 3: 'Cung Chấn Đông (Mộc)',
    4: 'Cung Tốn Đông Nam (Mộc)', 9: 'Cung Ly Nam (Hỏa)', 2: 'Cung Khôn Tây Nam (Thổ)',
    7: 'Cung Đoài Tây (Kim)', 6: 'Cung Càn Tây Bắc (Kim)'
  };
  const taiYiPalace = ring8[Math.floor((juNumber - 1) / 3) % 8];
  const hostCount = ((juNumber * 7) % 36) + 1;
  const guestCount = ((juNumber * 11) % 36) + 1;

  const balanceVerdict =
    hostCount > guestCount
      ? 'Chủ Toán vượng hơn Khách Toán: Xu hướng ưu tiên bảo toàn nội lực, ổn định cấu trúc sẵn có.'
      : guestCount > hostCount
        ? 'Khách Toán vượng hơn Chủ Toán: Thời kỳ biến động mở rộng, thúc đẩy cải cách và yếu tố ngoại lai.'
        : 'Chủ Khách cân bằng: Giao điểm chuyển tiếp ổn định giữa bảo thủ và đổi mới.';

  return {
    year,
    accumulatedYears,
    juNumber,
    taiYiPalace,
    palaceName: palaceNames[taiYiPalace] ?? 'Cung Bắc',
    hostCount,
    guestCount,
    balanceVerdict
  };
}
