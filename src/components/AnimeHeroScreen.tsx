import React from 'react';
import { Play, Sparkles, BookOpen, Clock, ShieldCheck, Flame } from 'lucide-react';
import { ANIME_IMAGES } from '../anime/imageAssets';
import { ANIME_ACTS, AnimeAct } from '../anime/timeline';

interface Props {
  onStartMovie: () => void;
  onSelectAct: (act: AnimeAct) => void;
  onOpenLore: () => void;
}

export const AnimeHeroScreen: React.FC<Props> = ({ onStartMovie, onSelectAct, onOpenLore }) => {
  return (
    <div className="relative w-full rounded-3xl overflow-hidden border border-red-900/60 shadow-2xl bg-black mb-8 select-none">
      {/* Background Poster Artwork */}
      <div className="absolute inset-0">
        <img
          src={ANIME_IMAGES.poster}
          alt="Quỷ Cẩu Anime Poster"
          className="w-full h-full object-cover object-center opacity-60 filter contrast-125"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black via-black/70 to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-r from-black via-black/60 to-transparent" />
      </div>

      {/* Content Container */}
      <div className="relative z-10 p-6 md:p-12 lg:p-16 flex flex-col justify-end min-h-[520px] max-w-4xl">
        {/* Japanese & Genre Tag */}
        <div className="flex items-center gap-2 flex-wrap mb-3">
          <span className="px-3 py-1 rounded-full text-xs font-bold font-mono tracking-wider bg-red-600 text-white shadow-md">
            ANIME ĐIỆN ẢNH 5 PHÚT
          </span>
          <span className="px-3 py-1 rounded-full text-xs font-semibold bg-black/80 backdrop-blur-md text-amber-400 border border-amber-800/60 font-mono">
            鬼狗 - 屋根の魔犬
          </span>
          <span className="px-3 py-1 rounded-full text-xs font-semibold bg-black/80 backdrop-blur-md text-zinc-300 border border-zinc-800">
            Kinh Dị Dân Gian Việt Nam
          </span>
        </div>

        {/* Main Title */}
        <h1 className="text-3xl sm:text-5xl lg:text-6xl font-black text-white tracking-tight uppercase drop-shadow-[0_4px_16px_rgba(220,38,38,0.7)] leading-none mb-3">
          QUỶ CẨU
          <span className="block text-xl sm:text-2xl lg:text-3xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-red-400 via-amber-300 to-yellow-500 mt-1">
            OÁN LINH BẠCH KHUYỂN • CHÓ ĐỘI NÓN MÊ
          </span>
        </h1>

        {/* Synopsis */}
        <p className="text-sm sm:text-base text-zinc-300 max-w-2xl leading-relaxed mb-6 drop-shadow">
          Chuyển thể từ giai thoại kinh dị rùng rợn bậc nhất dân gian Việt Nam sang phong cách hoạt hình anime điện ảnh: Lời nguyền trăng máu của con chó trắng mũi đỏ đội nón mê đứng trên mái nhà lò mổ, và trận chiến thức tỉnh lương tri của chàng trai trẻ Khôi.
        </p>

        {/* Key Features row */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 max-w-2xl mb-8 text-xs text-zinc-300">
          <div className="flex items-center gap-2 bg-black/60 backdrop-blur-sm p-2 rounded-lg border border-zinc-800/80">
            <Clock className="w-4 h-4 text-red-500" />
            <span>Thời lượng: 5:00 (300s)</span>
          </div>
          <div className="flex items-center gap-2 bg-black/60 backdrop-blur-sm p-2 rounded-lg border border-zinc-800/80">
            <Flame className="w-4 h-4 text-amber-500" />
            <span>5 Hồi Kịch Tính</span>
          </div>
          <div className="flex items-center gap-2 bg-black/60 backdrop-blur-sm p-2 rounded-lg border border-zinc-800/80">
            <Sparkles className="w-4 h-4 text-yellow-400" />
            <span>Âm Thanh Vòm Web Audio</span>
          </div>
          <div className="flex items-center gap-2 bg-black/60 backdrop-blur-sm p-2 rounded-lg border border-zinc-800/80">
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
            <span>Phụ Đề Song Ngữ</span>
          </div>
        </div>

        {/* CTA Buttons */}
        <div className="flex flex-wrap items-center gap-4">
          <button
            onClick={onStartMovie}
            className="px-8 py-4 rounded-2xl bg-gradient-to-r from-red-600 via-red-500 to-amber-600 hover:from-red-500 hover:to-amber-500 text-white font-extrabold text-base shadow-xl shadow-red-950/80 flex items-center gap-3 transition-transform hover:scale-105 active:scale-95"
          >
            <Play className="w-5 h-5 fill-white" />
            XEM PHIM NGAY (5 PHÚT)
          </button>

          <button
            onClick={onOpenLore}
            className="px-6 py-4 rounded-2xl bg-zinc-900/90 hover:bg-zinc-800 text-zinc-200 font-bold text-sm border border-zinc-700/80 flex items-center gap-2 transition-colors"
          >
            <BookOpen className="w-4 h-4 text-red-400" />
            Tìm Hiểu Huyền Tích
          </button>
        </div>

        {/* Quick jump to acts */}
        <div className="mt-8 pt-6 border-t border-zinc-800/80 flex flex-wrap items-center gap-2">
          <span className="text-xs text-zinc-400 font-mono mr-1">CHỌN HỒI:</span>
          {ANIME_ACTS.map(act => (
            <button
              key={act.id}
              onClick={() => onSelectAct(act)}
              className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-zinc-900/80 hover:bg-red-950/60 hover:border-red-800 border border-zinc-800 text-zinc-300 hover:text-white transition-all flex items-center gap-1.5"
            >
              <span className="text-red-400 font-mono">Hồi {act.actNumber}</span>
              <span className="text-[11px] text-zinc-400 hidden sm:inline">({act.startTime}s)</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
