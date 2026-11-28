import 'dotenv/config';
import express from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { GoogleGenAI, Type } from '@google/genai';
import {
  addChangelogEntry,
  clearPersonalData,
  deleteProfile,
  deleteReading,
  exportFullBackup,
  getBootstrapData,
  getDb,
  listReadings,
  restoreFromBackup,
  saveReading,
  saveResearchNote,
  updateModuleProgress,
  upsertProfile
} from './server/db';
import {
  analyzeIChingLines,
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
  LineValue
} from './src/esoteric/easternEngines';
import {
  analyzeDreamText,
  calculateAstrology,
  calculateNumerology,
  castGeomancyShield,
  castIfaOdu,
  castRunes,
  drawBoiKieu,
  drawLenormandSpread,
  drawPlayingCards,
  drawTarotSpread
} from './src/esoteric/westernGlobalEngines';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PORT = Number(process.env.PORT || 3000);
const isProduction = process.env.NODE_ENV === 'production';

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    apiVersion: 'v1beta',
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build'
      }
    }
  });
}

async function generateWithFallback(
  ai: GoogleGenAI,
  params: Omit<Parameters<GoogleGenAI['models']['generateContent']>[0], 'model'>
) {
  try {
    return await ai.models.generateContent({
      model: 'gemini-4-hydrogen',
      ...params,
    });
  } catch (err) {
    const raw = err instanceof Error ? err.message : String(err);
    if (raw.includes('503') || raw.includes('UNAVAILABLE') || raw.includes('high demand')) {
      return await ai.models.generateContent({
        model: 'gemini-3.1-flash-lite',
        ...params,
      });
    }
    throw err;
  }
}

function formatGeminiError(err: unknown, fallbackMsg: string): { status: number; message: string } {
  const raw = err instanceof Error ? err.message : String(err);
  if (raw.includes('503') || raw.includes('UNAVAILABLE') || raw.includes('high demand')) {
    return {
      status: 503,
      message: 'Máy chủ AI hiện đang quá tải tạm thời. Vui lòng thử lại sau vài giây.'
    };
  }
  if (raw.includes('429') || raw.includes('RESOURCE_EXHAUSTED')) {
    return {
      status: 429,
      message: 'Đã chạm giới hạn lượt truy vấn AI tạm thời. Vui lòng đợi một lát rồi thử lại.'
    };
  }
  return { status: 500, message: raw.startsWith('{') ? fallbackMsg : raw || fallbackMsg };
}

async function startServer() {
  // Initialize SQLite database on startup
  getDb();

  const app = express();
  app.use(express.json({ limit: '4mb' }));

  app.get('/api/health', (_req, res) => {
    const hasKey = Boolean(
      process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY !== 'MY_GEMINI_API_KEY'
    );
    res.json({ ok: true, aiReady: hasKey, dbReady: true });
  });

  app.get('/api/bootstrap', (_req, res) => {
    try {
      res.json(getBootstrapData());
    } catch (err) {
      res.status(500).json({ error: err instanceof Error ? err.message : 'Lỗi đọc cơ sở dữ liệu.' });
    }
  });

  // Profiles
  app.post('/api/profiles', (req, res) => {
    try {
      const body = req.body ?? {};
      if (!body.displayName || !body.birthDate) {
        res.status(400).json({ error: 'Vui lòng nhập tên hiển thị và ngày sinh.' });
        return;
      }
      const saved = upsertProfile({
        id: body.id || `prof-${Date.now()}`,
        displayName: String(body.displayName).trim(),
        birthDate: String(body.birthDate),
        birthTime: String(body.birthTime || '12:00'),
        gender: body.gender === 'female' ? 'female' : body.gender === 'other' ? 'other' : 'male',
        birthPlace: String(body.birthPlace || 'Việt Nam'),
        focusArea: String(body.focusArea || 'Tổng quan vận trình'),
        updatedAt: new Date().toISOString()
      });
      res.json(saved);
    } catch (err) {
      res.status(500).json({ error: err instanceof Error ? err.message : 'Không lưu được hồ sơ.' });
    }
  });

  app.delete('/api/profiles/:id', (req, res) => {
    deleteProfile(req.params.id);
    res.json({ ok: true });
  });

  // Readings History
  app.get('/api/readings', (_req, res) => {
    res.json(listReadings(100));
  });

  app.post('/api/readings', (req, res) => {
    try {
      const r = req.body;
      if (!r?.id || !r?.moduleId) {
        res.status(400).json({ error: 'Thiếu dữ liệu bản ghi quẻ/lá số.' });
        return;
      }
      res.json(saveReading(r));
    } catch (err) {
      res.status(500).json({ error: err instanceof Error ? err.message : 'Lỗi lưu lịch sử.' });
    }
  });

  app.delete('/api/readings/:id', (req, res) => {
    deleteReading(req.params.id);
    res.json({ ok: true });
  });

  // Backup / Restore / Clear
  app.get('/api/backup', (_req, res) => {
    res.json(exportFullBackup());
  });

  app.post('/api/restore', (req, res) => {
    try {
      const payload = req.body?.data ?? req.body ?? {};
      res.json(restoreFromBackup(payload));
    } catch (err) {
      res.status(500).json({ error: err instanceof Error ? err.message : 'Lỗi khôi phục dữ liệu.' });
    }
  });

  app.post('/api/reset', (_req, res) => {
    res.json(clearPersonalData());
  });

  // Project Progress & Changelog
  app.patch('/api/progress/:moduleId', (req, res) => {
    const updated = updateModuleProgress(req.params.moduleId, req.body ?? {});
    if (!updated) {
      res.status(404).json({ error: 'Không tìm thấy module.' });
      return;
    }
    res.json(updated);
  });

  app.post('/api/changelog', (req, res) => {
    const { phase, title, details } = req.body ?? {};
    if (!title) {
      res.status(400).json({ error: 'Thiếu tiêu đề nhật ký.' });
      return;
    }
    res.json(
      addChangelogEntry({
        id: `cl-${Date.now()}`,
        phase: String(phase || 'Cập nhật'),
        title: String(title),
        details: String(details || ''),
        createdAt: new Date().toISOString()
      })
    );
  });

  // Dedicated Calculation Engine API (/api/compute/:moduleId)
  app.post('/api/compute/:moduleId', (req, res) => {
    try {
      const { moduleId } = req.params;
      const body = req.body ?? {};
      switch (moduleId) {
        case 'iching': {
          const method = body.method === 'yarrow_stalks' ? 'yarrow_stalks' : body.method === 'manual_lines' ? 'manual_lines' : 'three_coins';
          const lines: LineValue[] =
            method === 'manual_lines' && Array.isArray(body.lines) && body.lines.length === 6
              ? body.lines.map(Number)
              : Array.from({ length: 6 }, () =>
                  method === 'yarrow_stalks' ? castYarrowLine() : castCoinLine()
                );
          res.json(analyzeIChingLines(lines, method));
          return;
        }
        case 'meihua': {
          res.json(calculateMeiHua(Number(body.upperNum || 1), Number(body.lowerNum || 8), body.extraNum !== undefined ? Number(body.extraNum) : undefined));
          return;
        }
        case 'bazi': {
          res.json(calculateBaZi(String(body.birthDate || '1995-08-15'), String(body.birthTime || '10:30')));
          return;
        }
        case 'ziwei': {
          res.json(
            calculateZiWei(
              Number(body.lunarMonth || 1),
              Number(body.lunarDay || 1),
              Number(body.hourBranchIdx || 0),
              Number(body.yearStemIdx || 0)
            )
          );
          return;
        }
        case 'fengshui': {
          res.json(
            calculateFengShui(
              Number(body.birthYear || 1995),
              body.gender === 'female' ? 'female' : 'male',
              Number(body.period || 9),
              String(body.facingDir || 'Nam')
            )
          );
          return;
        }
        case 'liuyao': {
          const lines: LineValue[] = Array.isArray(body.lines) && body.lines.length === 6
            ? body.lines.map(Number)
            : Array.from({ length: 6 }, () => castCoinLine());
          res.json(calculateLiuYao(lines, String(body.dateStr || new Date().toISOString().slice(0, 10))));
          return;
        }
        case 'qimen': {
          res.json(calculateQiMen(String(body.dateStr || new Date().toISOString().slice(0, 10)), String(body.timeStr || '12:00')));
          return;
        }
        case 'liuren': {
          res.json(calculateLiuRen(String(body.dateStr || new Date().toISOString().slice(0, 10)), String(body.timeStr || '12:00')));
          return;
        }
        case 'taiyi': {
          res.json(calculateTaiYi(Number(body.year || 2026)));
          return;
        }
        case 'numerology': {
          res.json(calculateNumerology(String(body.fullName || 'Nguyen Minh Anh'), String(body.birthDate || '1996-07-14'), Number(body.targetYear || 2026)));
          return;
        }
        case 'astrology':
        case 'civilizations': {
          res.json(calculateAstrology(String(body.birthDate || '1995-05-15')));
          return;
        }
        case 'tarot': {
          const count = body.count === 1 ? 1 : body.count === 5 ? 5 : 3;
          res.json(drawTarotSpread(count, body.allowReversed !== false));
          return;
        }
        case 'oracle': {
          res.json(drawLenormandSpread(body.count === 5 ? 5 : 3));
          return;
        }
        case 'cartomancy': {
          if (body.subMode === 'kieu') {
            res.json({ kieu: drawBoiKieu() });
          } else {
            res.json({ cards: drawPlayingCards(3) });
          }
          return;
        }
        case 'ancient': {
          if (body.subMode === 'geomancy') res.json({ geomancy: castGeomancyShield() });
          else if (body.subMode === 'ifa') res.json({ ifa: castIfaOdu() });
          else res.json({ runes: castRunes(body.count === 1 ? 1 : 3) });
          return;
        }
        case 'dreams': {
          res.json(analyzeDreamText(String(body.dreamText || ''), String(body.emotion || 'Bình tĩnh')));
          return;
        }
        default:
          res.status(400).json({ error: `Module "${moduleId}" không hỗ trợ tính toán qua endpoint này.` });
      }
    } catch (err) {
      res.status(500).json({ error: err instanceof Error ? err.message : 'Lỗi tính toán thuật toán.' });
    }
  });

  // AI Interpretation Engine (3 levels + strict separation of Computed vs Traditional vs Unverified)
  app.post('/api/ai/interpret', async (req, res) => {
    try {
      const {
        level = 'deep',
        topic = 'Tổng quan',
        question = '',
        profile = null,
        readings = [],
        focusTraditions = []
      } = req.body ?? {};

      const ai = getGeminiClient();
      if (!ai) {
        res.status(503).json({
          error:
            'Chưa cấu hình GEMINI_API_KEY trên máy chủ. Vui lòng kiểm tra mục Settings > Secrets để kích hoạt AI Luận giải.'
        });
        return;
      }

      const levelInstruction =
        level === 'quick'
          ? 'Cấp độ 1 (Xem nhanh): Ngắn gọn, đi thẳng vào trọng tâm, mỗi mục 2-3 ý súc tích.'
          : level === 'cross_school'
            ? 'Cấp độ 3 (Luận giải tổng hợp đa trường phái): Đối chiếu sự tương đồng và khác biệt giữa các phương pháp đang có trong dữ liệu đầu vào, chỉ ra điểm giao thoa.'
            : 'Cấp độ 2 (Phân tích chuyên sâu): Giải thích cơ sở lý luận cổ điển của từng kết luận, gắn với vận trình ngày/tháng/năm và lĩnh vực người dùng quan tâm.';

      const prompt = `
Bạn là chuyên gia nghiên cứu huyền học đối chiếu và phân tích hệ thống biểu tượng Đông - Tây.
Hãy luận giải dựa HOÀN TOÀN trên dữ liệu đã tính toán dưới đây (TUYỆT ĐỐI không tự bịa ra lá số hay số liệu tính toán không có trong đầu vào).

Cấp độ yêu cầu: ${levelInstruction}
Chủ đề quan tâm: ${topic}
Câu hỏi của người dùng: ${question || 'Phân tích tổng quan theo dữ liệu hiện có'}
Hồ sơ cá nhân (nếu có): ${JSON.stringify(profile)}
Các trường phái tham chiếu: ${JSON.stringify(focusTraditions)}
Dữ liệu đã tính toán từ các module: ${JSON.stringify(readings).slice(0, 6000)}

BẮT BUỘC phân tách rõ ràng thành 4 phần bằng tiếng Việt:
1. computedFacts: Những dữ liệu khách quan đã tính toán được (Con số, Quẻ, Trụ, Cung, Lá bài).
2. traditionalMeaning: Diễn giải theo thư tịch truyền thống và nguyên lý của trường phái tương ứng, nêu rõ cơ sở vì sao rút ra kết luận đó.
3. unverifiedSpeculation: Những nhận định mang tính xu hướng/dự báo chưa thể kiểm chứng thực nghiệm và giới hạn của phương pháp.
4. practicalAdvice: Lời khuyên thực tế, tỉnh táo, mang tính hành động trong đời sống (học tập, công việc, tài chính, tình cảm).
      `.trim();

      const response = await generateWithFallback(ai, {
        contents: prompt,
        config: {
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              computedFacts: { type: Type.ARRAY, items: { type: Type.STRING } },
              traditionalMeaning: { type: Type.ARRAY, items: { type: Type.STRING } },
              unverifiedSpeculation: { type: Type.ARRAY, items: { type: Type.STRING } },
              practicalAdvice: { type: Type.ARRAY, items: { type: Type.STRING } }
            },
            required: ['computedFacts', 'traditionalMeaning', 'unverifiedSpeculation', 'practicalAdvice']
          }
        }
      });

      const parsed = JSON.parse((response.text ?? '{}').trim());
      res.json({
        level,
        computedFacts: Array.isArray(parsed.computedFacts) ? parsed.computedFacts : [],
        traditionalMeaning: Array.isArray(parsed.traditionalMeaning) ? parsed.traditionalMeaning : [],
        unverifiedSpeculation: Array.isArray(parsed.unverifiedSpeculation) ? parsed.unverifiedSpeculation : [],
        practicalAdvice: Array.isArray(parsed.practicalAdvice) ? parsed.practicalAdvice : [],
        generatedAt: new Date().toISOString()
      });
    } catch (err) {
      const formatted = formatGeminiError(err, 'Không thể kết nối AI Luận giải lúc này.');
      res.status(formatted.status).json({ error: formatted.message });
    }
  });

  // Live Internet Research via Google Search Grounding
  app.post('/api/research/search', async (req, res) => {
    try {
      const { query, saveToDb = true } = req.body ?? {};
      if (!query || typeof query !== 'string' || !query.trim()) {
        res.status(400).json({ error: 'Vui lòng nhập từ khóa nghiên cứu.' });
        return;
      }

      const ai = getGeminiClient();
      if (!ai) {
        res.status(503).json({
          error:
            'Chưa cấu hình GEMINI_API_KEY trên máy chủ để thực hiện tìm kiếm trực tuyến. Kiểm tra mục Settings > Secrets.'
        });
        return;
      }

      const searchPrompt = `
Tìm kiếm thông tin học thuật và tài liệu lịch sử đáng tin cậy trên Internet về chủ đề huyền học sau: "${query.trim()}".
Hãy tổng hợp ngắn gọn bằng tiếng Việt về:
- Nguồn gốc lịch sử, văn bản cổ hoặc tác giả chính
- Quy tắc / công thức cốt lõi (nếu có)
- Lưu ý kiểm chứng và nguồn tham khảo đáng tin cậy.
Chỉ trình bày thông tin có căn cứ từ kết quả tìm kiếm.
      `.trim();

      const response = await generateWithFallback(ai, {
        contents: searchPrompt,
        config: {
          tools: [{ googleSearch: {} }]
        }
      });

      const chunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks ?? [];
      const items: Array<{
        title: string;
        source: string;
        url: string;
        publishedDate: string;
        summary: string;
        reliability: 'Cao (Học thuật / Sử liệu)' | 'Trung bình (Tham khảo)' | 'Dân gian / Truyền khẩu';
      }> = [];

      const seen = new Set<string>();
      for (const ch of chunks) {
        const web = (ch as { web?: { uri?: string; title?: string } }).web;
        if (!web?.uri || seen.has(web.uri)) continue;
        seen.add(web.uri);
        let domain = 'Nguồn trực tuyến';
        try {
          domain = new URL(web.uri).hostname.replace(/^www\./, '');
        } catch {
          domain = web.title || 'Web';
        }
        const lower = `${domain} ${web.title ?? ''}`.toLowerCase();
        const reliability =
          lower.includes('.edu') || lower.includes('wikipedia') || lower.includes('britannica') || lower.includes('jstor') || lower.includes('loeb')
            ? 'Cao (Học thuật / Sử liệu)'
            : lower.includes('forum') || lower.includes('reddit') || lower.includes('blog')
              ? 'Dân gian / Truyền khẩu'
              : 'Trung bình (Tham khảo)';

        items.push({
          title: web.title || domain,
          source: domain,
          url: web.uri,
          publishedDate: 'Tra cứu trực tuyến',
          summary: `Tài liệu tham khảo trực tuyến từ ${domain} liên quan tới truy vấn "${query.trim()}".`,
          reliability
        });
      }

      const synthesis = (response.text ?? '').trim();
      const note = saveToDb
        ? saveResearchNote(`res-${Date.now()}`, query.trim(), items, synthesis)
        : { id: `res-${Date.now()}`, query: query.trim(), items, synthesis, createdAt: new Date().toISOString() };

      res.json(note);
    } catch (err) {
      const formatted = formatGeminiError(err, 'Không thể thực hiện tìm kiếm trực tuyến lúc này.');
      res.status(formatted.status).json({ error: formatted.message });
    }
  });

  if (!isProduction) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa'
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Huyen Tang AI Server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer();
