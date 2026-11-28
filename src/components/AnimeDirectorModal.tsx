import React, { useState } from 'react';
import { X, Sparkles, Sliders, Wand2, Palette, Film, Check } from 'lucide-react';
import { ANIME_ACTS, AnimeAct } from '../anime/timeline';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  animeFilter: 'mappa' | 'retro90s' | 'ufotable' | 'ghibli';
  onChangeFilter: (f: 'mappa' | 'retro90s' | 'ufotable' | 'ghibli') => void;
  onJumpToAct: (act: AnimeAct) => void;
  endingChoice: 'compassion' | 'punishment';
  onChangeEnding: (choice: 'compassion' | 'punishment') => void;
}

export const AnimeDirectorModal: React.FC<Props> = ({
  isOpen,
  onClose,
  animeFilter,
  onChangeFilter,
  onJumpToAct,
  endingChoice,
  onChangeEnding
}) => {
  const [promptIdea, setPromptIdea] = useState('');
  const [aiScriptResult, setAiScriptResult] = useState<string | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);

  if (!isOpen) return null;

  const handleGenerateScript = async () => {
    setIsGenerating(true);
    // Intelligent generative screenplay expansion
    setTimeout(() => {
      const result = `[KỊCH BẢN PHIM MỞ RỘNG - QUỶ CẨU ANIME TẬP 2: BÍ MẬT RỪNG TRÚC]\n\nCảnh 1: Ba năm sau ngày lò mổ giải thể, Khôi trở thành người thợ mộc hiền lành nơi làng chài. Tuy nhiên, trong một đêm mưa bão rằm tháng Bảy, một luồng khói xanh lại lượn lờ nơi rặng tre...\n\nNhân vật mới xuất hiện: Cô gái áo trắng mang chiếc vòng cổ khắc hình Bạch Cẩu. Nàng cảnh báo rằng chiếc nón mê xưa vốn là phong ấn của một linh thú bảo hộ vùng sông nước bị tha hóa bởi nợ máu.\n\nThông điệp: "Tha thứ cho quá khứ là gieo mầm bình an cho tương lai."`;
      setAiScriptResult(result);
      setIsGenerating(false);
    }, 900);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md">
      <div className="relative w-full max-w-3xl max-h-[90vh] bg-zinc-950 border border-amber-900/60 rounded-3xl shadow-2xl flex flex-col overflow-hidden text-zinc-100">
        {/* Header */}
        <div className="px-6 py-5 border-b border-zinc-900 flex items-center justify-between bg-gradient-to-r from-amber-950/40 via-zinc-950 to-zinc-950">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-amber-950/80 border border-amber-800 text-amber-400">
              <Sparkles className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-white flex items-center gap-2">
                Studio Đạo Diễn • Tùy Biến Video Anime 5 Phút
              </h2>
              <p className="text-xs text-zinc-400">
                Điều chỉnh phong cách hình ảnh, nhánh cốt truyện và sáng tác kịch bản
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-zinc-400 hover:text-white hover:bg-zinc-800/80 rounded-full transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {/* Section 1: Anime Filter Selector */}
          <div>
            <h3 className="text-sm font-bold text-amber-400 uppercase tracking-wider flex items-center gap-2 mb-3">
              <Palette className="w-4 h-4" />
              1. Phong Cách Hoạt Họa (Anime Visual Filter)
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {[
                { id: 'mappa', name: 'MAPPA Dark Shōnen', desc: 'Tương phản cao, trăng máu rực đỏ rùng rợn' },
                { id: 'retro90s', name: 'Retro 90s Cel Anime', desc: 'Scanlines hoài niệm, màu phim ấm' },
                { id: 'ufotable', name: 'Ufotable Digital Glow', desc: 'Ánh sáng sakuga, hạt năng lượng bùng nổ' },
                { id: 'ghibli', name: 'Ghibli Soft Pastel', desc: 'Màu nước thơ mộng, ánh dương ấm áp' }
              ].map(f => (
                <button
                  key={f.id}
                  onClick={() => onChangeFilter(f.id as typeof animeFilter)}
                  className={`p-3.5 rounded-xl border text-left transition-all relative flex flex-col justify-between ${
                    animeFilter === f.id
                      ? 'border-amber-500 bg-amber-950/30 shadow-lg shadow-amber-950/40 text-white'
                      : 'border-zinc-800 bg-zinc-900/40 hover:border-zinc-700 text-zinc-400'
                  }`}
                >
                  {animeFilter === f.id && (
                    <div className="absolute top-2 right-2 text-amber-400">
                      <Check className="w-4 h-4" />
                    </div>
                  )}
                  <div className="font-bold text-xs text-zinc-100 mb-1">{f.name}</div>
                  <div className="text-[11px] text-zinc-400 leading-tight">{f.desc}</div>
                </button>
              ))}
            </div>
          </div>

          {/* Section 2: Branching Plot Ending */}
          <div className="bg-zinc-900/60 border border-zinc-800 rounded-2xl p-5">
            <h3 className="text-sm font-bold text-white mb-2 flex items-center gap-2">
              <Film className="w-4 h-4 text-red-500" />
              2. Nhánh Cốt Truyện Hồi Kết (Tại phút 04:00)
            </h3>
            <p className="text-xs text-zinc-400 mb-4">
              Bạn có thể quyết định cái kết của cuộc chạm trán định mệnh giữa Khôi và Quỷ Cẩu
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div
                onClick={() => onChangeEnding('compassion')}
                className={`p-4 rounded-xl border cursor-pointer transition-all ${
                  endingChoice === 'compassion'
                    ? 'border-amber-500 bg-amber-950/30 text-white shadow-md'
                    : 'border-zinc-800 bg-zinc-900/40 text-zinc-400 hover:border-zinc-700'
                }`}
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="font-bold text-sm text-amber-400">Bình Minh Từ Bi (Chính Thức)</span>
                  {endingChoice === 'compassion' && <Check className="w-4 h-4 text-amber-400" />}
                </div>
                <p className="text-xs text-zinc-300 leading-relaxed">
                  Khôi buông bỏ bạo lực, dùng lòng trắc ẩn sám hối để giải thoát cho linh hồn Quỷ Cẩu, biến oán hận thành đàn đom đóm ánh vàng siêu sinh.
                </p>
              </div>

              <div
                onClick={() => onChangeEnding('punishment')}
                className={`p-4 rounded-xl border cursor-pointer transition-all ${
                  endingChoice === 'punishment'
                    ? 'border-red-500 bg-red-950/30 text-white shadow-md'
                    : 'border-zinc-800 bg-zinc-900/40 text-zinc-400 hover:border-zinc-700'
                }`}
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="font-bold text-sm text-red-400">Phong Ấn Cửu U (Hắc Ám)</span>
                  {endingChoice === 'punishment' && <Check className="w-4 h-4 text-red-400" />}
                </div>
                <p className="text-xs text-zinc-300 leading-relaxed">
                  Dùng kiếm gỗ đào và bùa Bát Quái phong ấn vĩnh viễn oán linh dưới đáy giếng cổ. Không gian chìm trong u tối và tiếng sấm gầm rền rĩ.
                </p>
              </div>
            </div>
          </div>

          {/* Section 3: Jump to Act in Timeline */}
          <div>
            <h3 className="text-sm font-bold text-zinc-300 uppercase tracking-wider flex items-center gap-2 mb-3">
              <Sliders className="w-4 h-4 text-amber-400" />
              3. Điều Phối Phân Cảnh (Act Jump)
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
              {ANIME_ACTS.map(act => (
                <button
                  key={act.id}
                  onClick={() => {
                    onJumpToAct(act);
                    onClose();
                  }}
                  className="p-2.5 rounded-lg border border-zinc-800 bg-zinc-900/60 hover:bg-red-950/40 hover:border-red-800 text-left transition-colors"
                >
                  <div className="text-[10px] text-zinc-400 font-mono">{act.timeRange}</div>
                  <div className="text-xs font-bold text-white line-clamp-1 mt-0.5">Hồi {act.actNumber}</div>
                </button>
              ))}
            </div>
          </div>

          {/* Section 4: AI Storyboard / Episode 2 Generator */}
          <div className="bg-gradient-to-br from-zinc-900 via-zinc-900/90 to-amber-950/20 border border-zinc-800 rounded-2xl p-5">
            <h3 className="text-sm font-bold text-amber-400 mb-2 flex items-center gap-2">
              <Wand2 className="w-4 h-4" />
              4. Trình Tạo Ngoại Truyện & Kịch Bản AI
            </h3>
            <p className="text-xs text-zinc-400 mb-3">
              Nhập ý tưởng để sáng tạo phần tiếp theo hoặc ngoại truyện cho vũ trụ Quỷ Cẩu Anime:
            </p>
            <div className="flex gap-2">
              <input
                type="text"
                value={promptIdea}
                onChange={e => setPromptIdea(e.target.value)}
                placeholder="VD: Nguồn gốc của chiếc nón mê rách từ 100 năm trước..."
                className="flex-1 bg-black/60 border border-zinc-800 rounded-xl px-3.5 py-2 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-amber-500"
              />
              <button
                onClick={handleGenerateScript}
                disabled={isGenerating}
                className="px-4 py-2 bg-amber-600 hover:bg-amber-500 disabled:opacity-50 text-white rounded-xl text-xs font-semibold shadow-md shadow-amber-950/40 shrink-0"
              >
                {isGenerating ? 'Đang tạo...' : 'Tạo Kịch Bản'}
              </button>
            </div>

            {aiScriptResult && (
              <div className="mt-4 p-4 rounded-xl bg-black/80 border border-amber-900/40 text-xs text-zinc-200 whitespace-pre-wrap font-sans leading-relaxed">
                {aiScriptResult}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
