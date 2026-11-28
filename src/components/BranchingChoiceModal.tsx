import React from 'react';
import { Heart, Skull, Zap } from 'lucide-react';

interface Props {
  isOpen: boolean;
  onChoose: (choice: 'compassion' | 'punishment') => void;
  onSkip: () => void;
}

export const BranchingChoiceModal: React.FC<Props> = ({ isOpen, onChoose, onSkip }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/90 backdrop-blur-lg animate-in fade-in duration-300">
      <div className="relative w-full max-w-2xl bg-zinc-950 border-2 border-red-600/80 rounded-3xl p-6 md:p-8 shadow-[0_0_50px_rgba(220,38,38,0.5)] text-center">
        {/* Pulsing Alert Icon */}
        <div className="mx-auto w-14 h-14 rounded-full bg-red-950 border border-red-600 flex items-center justify-center text-red-500 mb-4 animate-bounce">
          <Zap className="w-7 h-7" />
        </div>

        <div className="inline-block px-3 py-1 rounded-full text-xs font-mono font-bold tracking-widest text-red-400 bg-red-950/80 border border-red-800 mb-3">
          THỜI KHẮC ĐỊNH MỆNH • CHỌN HƯỚNG KẾT THÚC
        </div>

        <h2 className="text-2xl md:text-3xl font-extrabold text-white tracking-wide mb-3">
          Khôi Nên Đối Mặt Với Quỷ Cẩu Thế Nào?
        </h2>

        <p className="text-sm text-zinc-300 max-w-md mx-auto mb-8 leading-relaxed">
          Gươm thiêng đã vung lên, nanh quỷ đã kề sát cổ. Một ý niệm lúc này sẽ định đoạt số phận của cả ngôi làng và dòng họ họ Lê!
        </p>

        {/* 2 Choices */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-left mb-6">
          {/* Choice A: Compassion */}
          <button
            onClick={() => onChoose('compassion')}
            className="group relative p-5 rounded-2xl border-2 border-amber-500/80 bg-gradient-to-br from-amber-950/40 to-zinc-950 hover:from-amber-950/70 hover:border-amber-400 transition-all duration-300 shadow-xl flex flex-col justify-between"
          >
            <div>
              <div className="flex items-center gap-2 text-amber-400 font-bold text-base mb-2">
                <Heart className="w-5 h-5 fill-amber-400/20 group-hover:scale-110 transition-transform" />
                Lòng Từ Bi & Sám Hối
              </div>
              <p className="text-xs text-zinc-300 leading-relaxed">
                Khôi buông kiếm, quỳ gối xin nhận hết nghiệp chướng để tạ lỗi muôn loài. Hóa giải oán thù, giải thoát linh hồn về cõi an lành.
              </p>
            </div>
            <div className="mt-4 text-[11px] font-mono text-amber-400/80 font-semibold group-hover:text-amber-300 flex items-center gap-1">
              ▶ Chọn kết thúc Chính Thức
            </div>
          </button>

          {/* Choice B: Dark Exorcism */}
          <button
            onClick={() => onChoose('punishment')}
            className="group relative p-5 rounded-2xl border-2 border-red-600/80 bg-gradient-to-br from-red-950/40 to-zinc-950 hover:from-red-950/70 hover:border-red-500 transition-all duration-300 shadow-xl flex flex-col justify-between"
          >
            <div>
              <div className="flex items-center gap-2 text-red-400 font-bold text-base mb-2">
                <Skull className="w-5 h-5 fill-red-400/20 group-hover:scale-110 transition-transform" />
                Lôi Kiếm Trấn Áp
              </div>
              <p className="text-xs text-zinc-300 leading-relaxed">
                Vung kiếm gỗ đào giáng sấm sét Bát Quái, trấn yểm quỷ cẩu xuống cửu trùng địa mạch. Nghiệp chướng vẫn còn âm ỉ rền vang dưới lòng đất.
              </p>
            </div>
            <div className="mt-4 text-[11px] font-mono text-red-400/80 font-semibold group-hover:text-red-300 flex items-center gap-1">
              ▶ Chọn kết thúc Hắc Ám
            </div>
          </button>
        </div>

        <button
          onClick={onSkip}
          className="text-xs text-zinc-500 hover:text-zinc-300 underline transition-colors"
        >
          Bỏ qua và tiếp tục phát phim mặc định
        </button>
      </div>
    </div>
  );
};
