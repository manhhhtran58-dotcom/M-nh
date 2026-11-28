import fs from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { ESOTERIC_TRADITIONS, INITIAL_MODULE_PROGRESS, SCHOLARLY_ARTICLES } from '../src/esoteric/knowledgeBase';
import {
  ChangelogEntry,
  DivinationReading,
  ModuleProgressItem,
  ResearchResultItem,
  UserProfile
} from '../src/esoteric/types';

const DATA_DIR = path.resolve(process.cwd(), 'data');
const DB_PATH = path.join(DATA_DIR, 'esoteric.db');

let dbInstance: DatabaseSync | null = null;

export function getDb(): DatabaseSync {
  if (dbInstance) return dbInstance;
  fs.mkdirSync(DATA_DIR, { recursive: true });
  const db = new DatabaseSync(DB_PATH);
  db.exec(`
    PRAGMA journal_mode = WAL;

    CREATE TABLE IF NOT EXISTS traditions (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      category TEXT NOT NULL,
      data_json TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS profiles (
      id TEXT PRIMARY KEY,
      display_name TEXT NOT NULL,
      birth_date TEXT NOT NULL,
      birth_time TEXT NOT NULL,
      gender TEXT NOT NULL,
      birth_place TEXT NOT NULL,
      focus_area TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS readings (
      id TEXT PRIMARY KEY,
      module_id TEXT NOT NULL,
      module_name TEXT NOT NULL,
      title TEXT NOT NULL,
      question TEXT NOT NULL,
      profile_id TEXT,
      input_json TEXT NOT NULL,
      computed_json TEXT NOT NULL,
      traditional_summary TEXT NOT NULL,
      ai_analysis_json TEXT,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS research_notes (
      id TEXT PRIMARY KEY,
      query TEXT NOT NULL,
      items_json TEXT NOT NULL,
      synthesis TEXT NOT NULL,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS project_progress (
      module_id TEXT PRIMARY KEY,
      module_name TEXT NOT NULL,
      research_status TEXT NOT NULL,
      code_status TEXT NOT NULL,
      completion_pct INTEGER NOT NULL,
      known_gaps TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS changelog (
      id TEXT PRIMARY KEY,
      phase TEXT NOT NULL,
      title TEXT NOT NULL,
      details TEXT NOT NULL,
      created_at TEXT NOT NULL
    );
  `);

  seedInitialData(db);
  dbInstance = db;
  return db;
}

function seedInitialData(db: DatabaseSync) {
  const tradCount = (db.prepare('SELECT COUNT(*) as c FROM traditions').get() as { c: number }).c;
  if (tradCount === 0) {
    const stmt = db.prepare('INSERT INTO traditions (id, name, category, data_json) VALUES (?, ?, ?, ?)');
    for (const t of ESOTERIC_TRADITIONS) {
      stmt.run(t.id, t.name, t.category, JSON.stringify(t));
    }
  }

  const progCount = (db.prepare('SELECT COUNT(*) as c FROM project_progress').get() as { c: number }).c;
  if (progCount === 0) {
    const stmt = db.prepare(
      'INSERT INTO project_progress (module_id, module_name, research_status, code_status, completion_pct, known_gaps, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?)'
    );
    for (const p of INITIAL_MODULE_PROGRESS) {
      stmt.run(p.moduleId, p.moduleName, p.researchStatus, p.codeStatus, p.completionPct, p.knownGaps, p.updatedAt);
    }
  }

  const clCount = (db.prepare('SELECT COUNT(*) as c FROM changelog').get() as { c: number }).c;
  if (clCount === 0) {
    const initialLogs: ChangelogEntry[] = [
      {
        id: 'cl-phase-1',
        phase: 'Giai đoạn 1–3',
        title: 'Nghiên cứu sử liệu & Xây dựng cơ sở dữ liệu SQLite',
        details: 'Hoàn tất đối chiếu tài liệu lịch sử cho 20 trường phái, khởi tạo bảng traditions, profiles, readings, research_notes, project_progress và changelog.',
        createdAt: new Date().toISOString()
      },
      {
        id: 'cl-phase-6',
        phase: 'Giai đoạn 4–6',
        title: 'Triển khai 20 module tính toán chuyên biệt không trộn lẫn',
        details: 'Hoàn thiện bộ máy Kinh Dịch (Cỏ thi/3 Xu), Tử Vi 12 cung, Bát Tự theo Tiết Khí/JDN, Tarot 78 lá, Lenormand 36 lá, Chiêm tinh đa truyền thống, Thần số học 3 hệ, Phong thủy Bát Trạch/Phi Tinh, Tam Thức & Tiên tri cổ đại.',
        createdAt: new Date().toISOString()
      },
      {
        id: 'cl-phase-7',
        phase: 'Giai đoạn 7–10',
        title: 'Kết nối AI Luận giải 3 cấp độ & Tìm kiếm Internet trực tiếp',
        details: 'Tích hợp Gemini API phía máy chủ cho phân tích minh bạch (Dữ liệu tính / Diễn giải truyền thống / Giả thuyết) và Google Search Grounding trích xuất nguồn tham khảo thực.',
        createdAt: new Date().toISOString()
      }
    ];
    const stmt = db.prepare('INSERT INTO changelog (id, phase, title, details, created_at) VALUES (?, ?, ?, ?, ?)');
    for (const c of initialLogs) {
      stmt.run(c.id, c.phase, c.title, c.details, c.createdAt);
    }
  }
}

export function getBootstrapData() {
  const db = getDb();
  const profiles = db.prepare('SELECT * FROM profiles ORDER BY updated_at DESC').all().map((r) => ({
    id: String(r.id),
    displayName: String(r.display_name),
    birthDate: String(r.birth_date),
    birthTime: String(r.birth_time),
    gender: String(r.gender) as UserProfile['gender'],
    birthPlace: String(r.birth_place),
    focusArea: String(r.focus_area),
    updatedAt: String(r.updated_at)
  }));

  const readings = listReadings(60);
  const progress = listProgress();
  const changelog = listChangelog();
  const researchNotes = db
    .prepare('SELECT * FROM research_notes ORDER BY created_at DESC LIMIT 20')
    .all()
    .map((r) => ({
      id: String(r.id),
      query: String(r.query),
      items: JSON.parse(String(r.items_json)) as ResearchResultItem[],
      synthesis: String(r.synthesis),
      createdAt: String(r.created_at)
    }));

  return {
    traditions: ESOTERIC_TRADITIONS,
    articles: SCHOLARLY_ARTICLES,
    profiles,
    readings,
    progress,
    changelog,
    researchNotes
  };
}

export function upsertProfile(profile: UserProfile): UserProfile {
  const db = getDb();
  const now = new Date().toISOString();
  const saved: UserProfile = { ...profile, updatedAt: now };
  db.prepare(`
    INSERT INTO profiles (id, display_name, birth_date, birth_time, gender, birth_place, focus_area, updated_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    ON CONFLICT(id) DO UPDATE SET
      display_name = excluded.display_name,
      birth_date = excluded.birth_date,
      birth_time = excluded.birth_time,
      gender = excluded.gender,
      birth_place = excluded.birth_place,
      focus_area = excluded.focus_area,
      updated_at = excluded.updated_at
  `).run(
    saved.id,
    saved.displayName,
    saved.birthDate,
    saved.birthTime,
    saved.gender,
    saved.birthPlace,
    saved.focusArea,
    saved.updatedAt
  );
  return saved;
}

export function deleteProfile(id: string) {
  const db = getDb();
  db.prepare('DELETE FROM profiles WHERE id = ?').run(id);
}

export function listReadings(limit: number = 100): DivinationReading[] {
  const db = getDb();
  return db
    .prepare('SELECT * FROM readings ORDER BY created_at DESC LIMIT ?')
    .all(limit)
    .map((r) => ({
      id: String(r.id),
      moduleId: String(r.module_id) as DivinationReading['moduleId'],
      moduleName: String(r.module_name),
      title: String(r.title),
      question: String(r.question),
      profileId: r.profile_id ? String(r.profile_id) : undefined,
      inputJson: JSON.parse(String(r.input_json)) as Record<string, unknown>,
      computedJson: JSON.parse(String(r.computed_json)) as Record<string, unknown>,
      traditionalSummary: String(r.traditional_summary),
      aiAnalysis: r.ai_analysis_json ? JSON.parse(String(r.ai_analysis_json)) : undefined,
      createdAt: String(r.created_at)
    }));
}

export function saveReading(reading: DivinationReading): DivinationReading {
  const db = getDb();
  db.prepare(`
    INSERT INTO readings (id, module_id, module_name, title, question, profile_id, input_json, computed_json, traditional_summary, ai_analysis_json, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    ON CONFLICT(id) DO UPDATE SET
      ai_analysis_json = excluded.ai_analysis_json,
      traditional_summary = excluded.traditional_summary
  `).run(
    reading.id,
    reading.moduleId,
    reading.moduleName,
    reading.title,
    reading.question,
    reading.profileId ?? null,
    JSON.stringify(reading.inputJson),
    JSON.stringify(reading.computedJson),
    reading.traditionalSummary,
    reading.aiAnalysis ? JSON.stringify(reading.aiAnalysis) : null,
    reading.createdAt
  );
  return reading;
}

export function deleteReading(id: string) {
  const db = getDb();
  db.prepare('DELETE FROM readings WHERE id = ?').run(id);
}

export function saveResearchNote(id: string, query: string, items: ResearchResultItem[], synthesis: string) {
  const db = getDb();
  const createdAt = new Date().toISOString();
  db.prepare(
    'INSERT INTO research_notes (id, query, items_json, synthesis, created_at) VALUES (?, ?, ?, ?, ?)'
  ).run(id, query, JSON.stringify(items), synthesis, createdAt);
  return { id, query, items, synthesis, createdAt };
}

export function listProgress(): ModuleProgressItem[] {
  const db = getDb();
  return db.prepare('SELECT * FROM project_progress').all().map((r) => ({
    moduleId: String(r.module_id) as ModuleProgressItem['moduleId'],
    moduleName: String(r.module_name),
    researchStatus: String(r.research_status) as ModuleProgressItem['researchStatus'],
    codeStatus: String(r.code_status) as ModuleProgressItem['codeStatus'],
    completionPct: Number(r.completion_pct),
    knownGaps: String(r.known_gaps),
    updatedAt: String(r.updated_at)
  }));
}

export function updateModuleProgress(moduleId: string, patch: Partial<ModuleProgressItem>) {
  const db = getDb();
  const now = new Date().toISOString();
  const existing = db.prepare('SELECT * FROM project_progress WHERE module_id = ?').get(moduleId);
  if (!existing) return null;
  db.prepare(`
    UPDATE project_progress
    SET research_status = ?, code_status = ?, completion_pct = ?, known_gaps = ?, updated_at = ?
    WHERE module_id = ?
  `).run(
    patch.researchStatus ?? existing.research_status,
    patch.codeStatus ?? existing.code_status,
    patch.completionPct ?? existing.completion_pct,
    patch.knownGaps ?? existing.known_gaps,
    now,
    moduleId
  );
  return listProgress();
}

export function listChangelog(): ChangelogEntry[] {
  const db = getDb();
  return db.prepare('SELECT * FROM changelog ORDER BY created_at DESC LIMIT 50').all().map((r) => ({
    id: String(r.id),
    phase: String(r.phase),
    title: String(r.title),
    details: String(r.details),
    createdAt: String(r.created_at)
  }));
}

export function addChangelogEntry(entry: ChangelogEntry) {
  const db = getDb();
  db.prepare('INSERT INTO changelog (id, phase, title, details, created_at) VALUES (?, ?, ?, ?, ?)').run(
    entry.id,
    entry.phase,
    entry.title,
    entry.details,
    entry.createdAt
  );
  return listChangelog();
}

export function exportFullBackup() {
  return {
    exportedAt: new Date().toISOString(),
    version: '1.0',
    data: getBootstrapData()
  };
}

export function restoreFromBackup(payload: {
  profiles?: UserProfile[];
  readings?: DivinationReading[];
}) {
  const db = getDb();
  if (Array.isArray(payload.profiles)) {
    for (const p of payload.profiles) {
      if (p.id && p.displayName) upsertProfile(p);
    }
  }
  if (Array.isArray(payload.readings)) {
    for (const r of payload.readings) {
      if (r.id && r.moduleId) saveReading(r);
    }
  }
  addChangelogEntry({
    id: `cl-restore-${Date.now()}`,
    phase: 'Quản trị dữ liệu',
    title: 'Khôi phục bản sao lưu dữ liệu',
    details: `Đã nạp ${payload.profiles?.length ?? 0} hồ sơ và ${payload.readings?.length ?? 0} lịch sử lập quẻ.`,
    createdAt: new Date().toISOString()
  });
  return getBootstrapData();
}

export function clearPersonalData() {
  const db = getDb();
  db.exec('DELETE FROM profiles; DELETE FROM readings; DELETE FROM research_notes;');
  return getBootstrapData();
}
