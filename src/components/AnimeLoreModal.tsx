import React, { useState } from 'react';
import { X, BookOpen, ShieldAlert, Sparkles, Scroll } from 'lucide-react';
import { CHARACTER_PROFILES, FOLKLORE_FACTS } from '../anime/imageAssets';

interface Props {
  isOpen: boolean;
  onClose: () => void;
}

export const AnimeLoreModal: React.FC<Props> = ({ isOpen, onClose }) => {
  const [activeTab, setActiveTab] = useState<'lore' | 'characters' | 'screenplay'>('characters');

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md">
      <div className="relative w-full max-w-4xl max-h-[88vh] bg-zinc-950 border border-red-900/60 rounded-3xl shadow-2xl flex flex-col overflow-hidden text-zinc-100">
        {/* Header */}
        <div className="px-6 py-5 border-b border-zinc-900 flex items-center justify-between bg-gradient-to-r from-red-950/40 via-zinc-950 to-zinc-950">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-red-950/80 border border-red-800 text-red-400">
              <BookOpen className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-white flex items-center gap-2">
                Bách Khoa Huyền Tích Quỷ Cẩu & Hồ Sơ Nhân Vật
              </h2>
              <p className="text-xs text-zinc-400">
                Truyền thuyết dân gian Việt Nam • Phong cách Anime Dark Fantasy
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

        {/* Tab Navigation */}
        <div className="flex border-b border-zinc-900 px-6 gap-2 bg-zinc-950/50">
          <button
            onClick={() => setActiveTab('characters')}
            className={`py-3 px-4 text-sm font-semibold border-b-2 transition-all flex items-center gap-2 ${
              activeTab === 'characters'
                ? 'border-red-500 text-red-400'
                : 'border-transparent text-zinc-400 hover:text-white'
            }`}
          >
            <Sparkles className="w-4 h-4" />
            Hồ Sơ Nhân Vật Anime
          </button>
          <button
            onClick={() => setActiveTab('lore')}
            className={`py-3 px-4 text-sm font-semibold border-b-2 transition-all flex items-center gap-2 ${
              activeTab === 'lore'
                ? 'border-red-500 text-red-400'
                : 'border-transparent text-zinc-400 hover:text-white'
            }`}
          >
            <ShieldAlert className="w-4 h-4" />
            Giai Thoại "Chó Đội Nón Mê"
          </button>
          <button
            onClick={() => setActiveTab('screenplay')}
            className={`py-3 px-4 text-sm font-semibold border-b-2 transition-all flex items-center gap-2 ${
              activeTab === 'screenplay'
                ? 'border-red-500 text-red-400'
                : 'border-transparent text-zinc-400 hover:text-white'
            }`}
          >
            <Scroll className="w-4 h-4" />
            Đạo Diễn & Nghệ Thuật
          </button>
        </div>

        {/* Modal Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {activeTab === 'characters' && (
            <div className="space-y-6">
              {CHARACTER_PROFILES.map((char, idx) => (
                <div
                  key={idx}
                  className="bg-zinc-900/60 border border-zinc-800 rounded-2xl p-5 flex flex-col md:flex-row gap-5 hover:border-red-950 transition-colors"
                >
                  <div className="w-full md:w-56 h-40 md:h-auto rounded-xl overflow-hidden shrink-0 border border-zinc-800 bg-black">
                    <img
                      src={char.image}
                      alt={char.nameVi}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="flex-1 flex flex-col justify-between">
                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <h3 className="text-lg font-bold text-white">{char.nameVi}</h3>
                        <span className="text-xs px-2.5 py-0.5 rounded-full bg-red-950 text-red-300 border border-red-800/60 font-medium">
                          {char.archetype}
                        </span>
                      </div>
                      <p className="text-xs text-zinc-400 italic mb-2">{char.nameEn}</p>
                      <p className="text-sm text-zinc-300 leading-relaxed mb-3">
                        {char.descriptionVi}
                      </p>
                    </div>

                    <div>
                      <h4 className="text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-1.5">
                        Đặc điểm nhận diện anime:
                      </h4>
                      <div className="flex flex-wrap gap-1.5">
                        {char.traits.map((t, i) => (
                          <span
                            key={i}
                            className="text-xs px-2 py-0.5 rounded bg-zinc-800/80 text-zinc-300 border border-zinc-700/60"
                          >
                            • {t}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {activeTab === 'lore' && (
            <div className="space-y-5">
              <div className="p-4 rounded-xl bg-red-950/20 border border-red-900/40 text-red-200 text-sm leading-relaxed">
                <span className="font-bold text-red-400">Cảnh báo dân gian:</span> Trong các truyện truyền kỳ và dị lục Việt Nam xưa, Quỷ Cẩu không đơn thuần là một con ma quỷ ngẫu nhiên xuất hiện, mà là "nghiệp báo hiển lộ" của gia đình làm nghề sát sinh bất nhân, khi những giọt máu oan khiên tụ thành hình hài báo thù.
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {FOLKLORE_FACTS.map((fact, i) => (
                  <div key={i} className="bg-zinc-900/60 border border-zinc-800 p-4 rounded-xl">
                    <h3 className="text-sm font-bold text-white mb-2 flex items-center gap-1.5 text-amber-400">
                      <Sparkles className="w-4 h-4 shrink-0" />
                      {fact.titleVi}
                    </h3>
                    <p className="text-xs text-zinc-300 leading-relaxed">
                      {fact.contentVi}
                    </p>
                  </div>
                ))}
              </div>

              {/* Signs of the Demon Hound */}
              <div className="bg-zinc-900/40 border border-zinc-800 rounded-xl p-5">
                <h3 className="text-base font-bold text-white mb-3">
                  4 Điềm Báo Khi Quỷ Cẩu Xuất Hiện:
                </h3>
                <ul className="space-y-2 text-sm text-zinc-300">
                  <li className="flex items-start gap-2">
                    <span className="w-5 h-5 rounded-full bg-red-950 text-red-400 flex items-center justify-center text-xs font-bold shrink-0 mt-0.5">1</span>
                    <span><strong>Nước sông đổi màu:</strong> Dòng nước quanh nhà chuyển đỏ quạch, cá tôm nổi chết trắng bụng bất thường.</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="w-5 h-5 rounded-full bg-red-950 text-red-400 flex items-center justify-center text-xs font-bold shrink-0 mt-0.5">2</span>
                    <span><strong>Mái nhà có tiếng bước chân:</strong> Nửa đêm nghe tiếng móng guốc cào sột soạt trên ngói âm dương như có người đi lại.</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="w-5 h-5 rounded-full bg-red-950 text-red-400 flex items-center justify-center text-xs font-bold shrink-0 mt-0.5">3</span>
                    <span><strong>Tiếng sủa đứt quãng:</strong> Chó trong xóm không dám sủa lớn mà chỉ rên ư ử rồi run rẩy chui rúc vào gầm bàn.</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="w-5 h-5 rounded-full bg-red-950 text-red-400 flex items-center justify-center text-xs font-bold shrink-0 mt-0.5">4</span>
                    <span><strong>Bóng trắng đội nón mê:</strong> Con chó đứng thẳng bằng 2 chân, miệng nở nụ cười kỳ dị dưới ánh trăng tròn.</span>
                  </li>
                </ul>
              </div>
            </div>
          )}

          {activeTab === 'screenplay' && (
            <div className="space-y-4">
              <div className="bg-zinc-900/80 border border-zinc-800 p-5 rounded-xl">
                <h3 className="text-base font-bold text-white mb-2">
                  Ngôn ngữ Hoạt họa & Phong cách Nghệ thuật
                </h3>
                <p className="text-xs text-zinc-300 leading-relaxed mb-4">
                  Dự án Anime 5 phút này được thiết kế theo tỷ lệ màn ảnh rộng 2.39:1 CinemaScope, kết hợp phong cách Dark Shonen hiện đại của Studio MAPPA (tương phản gắt, ánh trăng máu, hiệu ứng rùng rợn) và triết lý hình ảnh ánh dương giải thoát của Makoto Shinkai ở đoạn kết.
                </p>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-xs">
                  <div className="p-3 bg-black/60 rounded-lg border border-zinc-800">
                    <div className="text-zinc-500 font-mono">TỶ LỆ KHUNG HÌNH</div>
                    <div className="text-white font-bold text-sm mt-0.5">2.39:1 Cinema</div>
                  </div>
                  <div className="p-3 bg-black/60 rounded-lg border border-zinc-800">
                    <div className="text-zinc-500 font-mono">THỜI LƯỢNG CHUẨN</div>
                    <div className="text-white font-bold text-sm mt-0.5">300s (5 Phút 00s)</div>
                  </div>
                  <div className="p-3 bg-black/60 rounded-lg border border-zinc-800">
                    <div className="text-zinc-500 font-mono">HỆ THỐNG ÂM THANH</div>
                    <div className="text-white font-bold text-sm mt-0.5">Web Audio 5 Themes</div>
                  </div>
                  <div className="p-3 bg-black/60 rounded-lg border border-zinc-800">
                    <div className="text-zinc-500 font-mono">XUẤT VIDEO</div>
                    <div className="text-white font-bold text-sm mt-0.5">WebM 60 FPS</div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
