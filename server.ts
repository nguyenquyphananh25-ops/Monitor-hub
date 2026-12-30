import express from 'express';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = Number(process.env.PORT) || 3000;

app.use(express.json({ limit: '2mb' }));

// Shared Gemini client (server-side only)
function getGeminiClient() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('Máy chủ chưa được cấu hình GEMINI_API_KEY.');
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: { headers: { 'User-Agent': 'aistudio-build' } }
  });
}

// Keep Google Sheets proxy working in both dev and production
app.get('/api/fetch-gsheet', async (req, res) => {
  try {
    const targetUrl = String(req.query.url || '');
    if (!targetUrl) {
      res.status(400).json({ error: 'Thiếu tham số url của Google Sheet' });
      return;
    }

    const sheetMatch = targetUrl.match(/\/spreadsheets\/d\/([a-zA-Z0-9-_]+)/);
    if (!sheetMatch) {
      res.status(400).json({ error: 'Đường link không đúng định dạng Google Spreadsheet (cần có /spreadsheets/d/...)' });
      return;
    }
    const sheetId = sheetMatch[1];
    const gidMatch = targetUrl.match(/[?&#]gid=([0-9]+)/);
    const gid = gidMatch ? gidMatch[1] : '';
    const exportCsvUrl = `https://docs.google.com/spreadsheets/d/${sheetId}/export?format=csv${gid ? `&gid=${gid}` : ''}`;

    const response = await fetch(exportCsvUrl, {
      headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)' }
    });

    if (!response.ok) {
      res.status(response.status).json({
        error: `Google Sheets phản hồi lỗi ${response.status}. Vui lòng đảm bảo Google Sheet đã được mở quyền chia sẻ.`
      });
      return;
    }

    const csvData = await response.text();
    res.status(200).setHeader('Content-Type', 'text/csv; charset=utf-8').send(csvData);
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Lỗi kết nối tới Google Sheets';
    res.status(500).json({ error: message });
  }
});

// V2.0 P2: Smart Assistant endpoint powered by Gemini Interactions API
app.post('/api/assistant', async (req, res) => {
  try {
    const { prompt, mode = 'general', classContext = '', knowledgeBase = '', history = [] } = req.body || {};
    const cleanPrompt = String(prompt || '').trim();
    if (!cleanPrompt) {
      res.status(400).json({ error: 'Vui lòng nhập nội dung yêu cầu cho trợ lý.' });
      return;
    }

    const modeHints: Record<string, string> = {
      announce: 'Nhiệm vụ trọng tâm: Soạn thông báo lớp rõ ràng, thân thiện, có tiêu đề, thời hạn, việc cần làm và lời kêu gọi xác nhận trên Student Portal.',
      summarize: 'Nhiệm vụ trọng tâm: Tóm tắt văn bản ngắn gọn thành các gạch đầu dòng gồm (1) Ý chính, (2) Việc sinh viên/lớp trưởng cần làm, (3) Hạn chót cần nhớ.',
      remind: 'Nhiệm vụ trọng tâm: Dựa trên dữ liệu công việc quá hạn/sắp đến hạn được cung cấp, soạn tin nhắn nhắc hạn khéo léo, tích cực, không gây áp lực tiêu cực.',
      email: 'Nhiệm vụ trọng tâm: Soạn email trang trọng chuẩn văn phong học thuật gửi Giảng viên / Cố vấn học tập / Văn phòng Khoa tại Trường Đại học Ngoại ngữ – ĐHQGHN (ULIS).',
      analyze: 'Nhiệm vụ trọng tâm: Phân tích số liệu thực tế của lớp và đề xuất 3 việc ưu tiên nhất Lớp trưởng nên xử lý trong tuần này kèm người nên phối hợp.'
    };

    const systemInstruction = [
      'Bạn là Trợ lý thông minh chuyên biệt cho Lớp trưởng tại Trường Đại học Ngoại ngữ – ĐHQGHN (ULIS).',
      'Luôn trả lời bằng tiếng Việt tự nhiên, súc tích, thực tế, dễ sao chép dùng ngay (dùng gạch đầu dòng ngắn gọn và in đậm tiêu đề khi cần).',
      'Không bịa đặt số liệu ngoài dữ liệu lớp được cung cấp. Nếu thiếu chi tiết cụ thể (như ngày giờ, link, tên giảng viên), dùng placeholder rõ ràng trong ngoặc vuông như [Ngày giờ], [Link biểu mẫu].',
      'Ưu tiên trích dẫn chính xác quy định, hướng dẫn đã được kiểm duyệt trong Kho tri thức chính thức ULIS nếu câu hỏi liên quan.',
      modeHints[String(mode)] || 'Hỗ trợ Lớp trưởng xử lý nhanh nghiệp vụ hành chính, giao tiếp lớp học và phân công Ban cán sự.',
      classContext ? `Dữ liệu thực tế hiện tại của lớp:\n${String(classContext).slice(0, 3000)}` : '',
      knowledgeBase ? `Kho tri thức chính thức & FAQ ULIS (mới nhất):\n${String(knowledgeBase).slice(0, 3500)}` : ''
    ].filter(Boolean).join('\n\n');

    const recentHistory = Array.isArray(history)
      ? history
          .slice(-4)
          .map((m: { role?: string; text?: string }) => `${m?.role === 'user' ? 'Lớp trưởng' : 'Trợ lý'}: ${String(m?.text || '').slice(0, 600)}`)
          .join('\n')
      : '';

    const fullInput = recentHistory
      ? `Lịch sử trao đổi gần đây:\n${recentHistory}\n\nYêu cầu mới của Lớp trưởng:\n${cleanPrompt}`
      : cleanPrompt;

    const ai = getGeminiClient();
    const interaction = await ai.interactions.create({
      model: 'gemini-helium',
      input: fullInput,
      system_instruction: systemInstruction,
      store: false
    });

    const reply = (interaction.output_text || '').trim();
    if (!reply) {
      res.status(502).json({ error: 'Trợ lý không trả về nội dung. Vui lòng thử diễn đạt lại yêu cầu.' });
      return;
    }

    res.status(200).json({ reply, model: 'gemini-helium' });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Không thể kết nối tới dịch vụ trợ lý AI lúc này.';
    console.error('[/api/assistant] error:', message);
    res.status(500).json({ error: message });
  }
});

async function startServer() {
  const isProd = process.env.NODE_ENV === 'production';
  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa'
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('/{*splat}', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`ULIS Class Monitor Hub server running on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
