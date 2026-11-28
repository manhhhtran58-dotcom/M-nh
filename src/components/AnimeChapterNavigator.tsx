import React from 'react';
import { Play, CheckCircle2, Flame, Eye, Sparkles } from 'lucide-react';
import { ANIME_ACTS, AnimeAct } from '../anime/timeline';
import { ANIME_IMAGES } from '../anime/imageAssets';

interface Props {
  currentTime: number;
  onSelectAct: (act: AnimeAct) => void;
}

export const AnimeChapterNavigator: React.FC<Props> = ({ currentTime, onSelectAct }) => {
  return (
    <div className="w-full bg-zinc-950/80 border border-zinc-900 rounded-2xl p-5 shadow-xl">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h2 className="text-lg font-bold text-white flex items-center gap-2">
            <Flame className="w-5 h-5 text-red-500" />
            5 Hồi Điện Ảnh • Quỷ Cẩu Anime (Tổng Thời Lượng: 5 Phút)
          </h2>
          <p className="text-xs text-zinc-400 mt-0.5">
            Chọn bất kỳ hồi nào để chuyển cảnh tức thì và theo dõi diễn biến tâm lý nhân vật
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-5 gap-3">
        {ANIME_ACTS.map(act => {
          const isCurrent = currentTime >= act.startTime && currentTime <= act.endTime;
          const isPast = currentTime > act.endTime;
          const imgUrl = ANIME_IMAGES[act.imageKey];

          return (
            <div
              key={act.id}
              onClick={() => onSelectAct(act)}
              className={`group relative rounded-xl overflow-hidden cursor-pointer border transition-all duration-300 flex flex-col ${
                isCurrent
                  ? 'border-red-500 shadow-lg shadow-red-950/50 bg-red-950/30 scale-[1.02]'
                  : isPast
                  ? 'border-zinc-800 bg-zinc-900/40 opacity-80 hover:opacity-100 hover:border-zinc-700'
                  : 'border-zinc-800/80 bg-zinc-900/30 hover:border-zinc-700'
              }`}
            >
              {/* Thumbnail Image */}
              <div className="relative aspect-video w-full overflow-hidden bg-black">
                <img
                  src={imgUrl}
                  alt={act.titleVi}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black via-black/20 to-transparent" />

                {/* Act badge */}
                <div className="absolute top-2 left-2 px-2 py-0.5 rounded text-[10px] font-bold font-mono tracking-wider bg-black/80 backdrop-blur-sm text-red-400 border border-red-900/50">
                  HỒI {act.actNumber}
                </div>

                {/* Time range */}
                <div className="absolute bottom-2 right-2 px-1.5 py-0.5 rounded text-[10px] font-mono text-zinc-300 bg-black/80 backdrop-blur-sm">
                  {act.timeRange}
                </div>

                {/* Active Indicator */}
                {isCurrent && (
                  <div className="absolute inset-0 border-2 border-red-500 flex items-center justify-center bg-red-950/20 pointer-events-none">
                    <span className="flex items-center gap-1 px-2 py-1 rounded-full bg-red-600 text-white text-[11px] font-bold shadow-md animate-pulse">
                      <Play className="w-3 h-3 fill-white" /> Đang phát
                    </span>
                  </div>
                )}
                {isPast && (
                  <div className="absolute top-2 right-2 text-emerald-400">
                    <CheckCircle2 className="w-4 h-4 bg-black/60 rounded-full" />
                  </div>
                )}
              </div>

              {/* Text Info */}
              <div className="p-3 flex-1 flex flex-col justify-between">
                <div>
                  <h3 className="text-xs font-bold text-white line-clamp-1 group-hover:text-red-400 transition-colors">
                    {act.titleVi}
                  </h3>
                  <p className="text-[11px] text-zinc-400 line-clamp-2 mt-1 leading-relaxed">
                    {act.synopsisVi}
                  </p>
                </div>

                <div className="mt-2.5 pt-2 border-t border-zinc-800/60 flex items-center justify-between text-[10px] text-zinc-500">
                  <span className="flex items-center gap-1 font-mono">
                    <Sparkles className="w-3 h-3 text-amber-500" />
                    {act.endTime - act.startTime}s
                  </span>
                  <span className="text-red-400/90 font-medium group-hover:underline flex items-center gap-0.5">
                    <Eye className="w-3 h-3" /> Xem ngay
                  </span>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
