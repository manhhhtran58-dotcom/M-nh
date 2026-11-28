export type ModuleId =
  | 'iching'
  | 'ziwei'
  | 'bazi'
  | 'tarot'
  | 'oracle'
  | 'astrology'
  | 'numerology'
  | 'fengshui'
  | 'meihua'
  | 'liuyao'
  | 'qimen'
  | 'liuren'
  | 'taiyi'
  | 'physiognomy'
  | 'palmistry'
  | 'dreams'
  | 'cartomancy'
  | 'ancient'
  | 'western_esoteric'
  | 'civilizations';

export type TraditionCategory =
  | 'Đông Phương Mệnh Lý'
  | 'Dịch Học & Tam Thức'
  | 'Bài Tiên Tri & Biểu Tượng'
  | 'Chiêm Tinh & Số Học'
  | 'Tướng Pháp & Giải Mộng'
  | 'Huyền Học Cổ Đại & Phương Tây';

export interface EsotericTradition {
  id: ModuleId;
  name: string;
  englishName: string;
  category: TraditionCategory;
  shortDesc: string;
  origins: string;
  references: Array<{ title: string; author: string; period: string; note: string }>;
  principles: string[];
  formulas: string[];
  inputsRequired: string[];
  procedure: string[];
  workedExample: {
    title: string;
    input: string;
    calculation: string;
    conclusion: string;
  };
  variants: string[];
  limitations: string[];
}

export interface ScholarlyArticle {
  id: string;
  title: string;
  traditionId: ModuleId;
  category: string;
  date: string;
  readTime: string;
  summary: string;
  content: string[];
  sources: string[];
}

export interface UserProfile {
  id: string;
  displayName: string;
  birthDate: string; // YYYY-MM-DD
  birthTime: string; // HH:mm
  gender: 'male' | 'female' | 'other';
  birthPlace: string;
  focusArea: string;
  updatedAt: string;
}

export interface DivinationReading {
  id: string;
  moduleId: ModuleId;
  moduleName: string;
  title: string;
  question: string;
  profileId?: string;
  inputJson: Record<string, unknown>;
  computedJson: Record<string, unknown>;
  traditionalSummary: string;
  aiAnalysis?: {
    level: 'quick' | 'deep' | 'cross_school';
    computedFacts: string[];
    traditionalMeaning: string[];
    unverifiedSpeculation: string[];
    practicalAdvice: string[];
    generatedAt: string;
  };
  createdAt: string;
}

export interface ResearchResultItem {
  title: string;
  source: string;
  url: string;
  publishedDate: string;
  summary: string;
  reliability: 'Cao (Học thuật / Sử liệu)' | 'Trung bình (Tham khảo)' | 'Dân gian / Truyền khẩu';
}

export interface ModuleProgressItem {
  moduleId: ModuleId;
  moduleName: string;
  researchStatus: 'Hoàn tất' | 'Đang bổ sung';
  codeStatus: 'Hoạt động thực tế' | 'Đang nâng cấp';
  completionPct: number;
  knownGaps: string;
  updatedAt: string;
}

export interface ChangelogEntry {
  id: string;
  phase: string;
  title: string;
  details: string;
  createdAt: string;
}

export interface AppSettings {
  soundEnabled: boolean;
  reducedMotion: boolean;
  guestMode: boolean;
}
