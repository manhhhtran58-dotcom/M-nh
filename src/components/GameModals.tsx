import React, { useState } from 'react';
import {
  CheckCircle2,
  Hammer,
  Package,
  Play,
  RotateCcw,
  Save,
  Shield,
  SlidersHorizontal,
  X
} from 'lucide-react';
import {
  GamePhase,
  GraphicsQuality,
  GraphicsSettings,
  HudSnapshot,
  ResourceId,
  WeaponId,
  WeatherType
} from '../game/types';
import {
  CRAFT_RECIPES,
  RESOURCE_LABELS,
  WEAPON_CATALOG,
  canAffordRecipe
} from '../game/worldMath';

interface InventoryModalProps {
  isOpen: boolean;
  hud: HudSnapshot;
  onClose: () => void;
  onCraft: (recipeId: string) => void;
  onEquipWeapon: (w: WeaponId) => void;
  onUsePotion: () => void;
  onBuildShelter: () => void;
}

export const InventoryCraftingModal: React.FC<InventoryModalProps> = ({
  isOpen,
  hud,
  onClose,
  onCraft,
  onEquipWeapon,
  onUsePotion,
  onBuildShelter
}) => {
  const [tab, setTab] = useState<'bag' | 'craft' | 'gear'>('craft');
  if (!isOpen) return null;

  const resourceKeys = Object.keys(hud.inventory) as ResourceId[];

  return (
    <div className="fixed inset-0 z-30 flex items-center justify-center p-4 bg-black/70">
      <div
        role="dialog"
        aria-label="Túi đồ và Chế tạo"
        className="w-full max-w-2xl max-h-[86vh] flex flex-col bg-[#121a15] border border-[#d4a359]/40 rounded-xl shadow-2xl overflow-hidden"
      >
        <div className="flex items-center justify-between px-5 py-4 border-b border-white/10">
          <h2 className="font-display text-lg font-bold text-[#f7f4ed]">
            Túi Đồ & Chế Tạo
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng Túi đồ"
            className="p-1.5 rounded-lg bg-white/5 hover:bg-white/15 text-[#d2d9d3] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Tabs */}
        <div className="flex items-center gap-2 px-5 pt-3 border-b border-white/10">
          <button
            type="button"
            onClick={() => setTab('craft')}
            className={`px-3.5 py-2 text-xs sm:text-sm font-semibold border-b-2 cursor-pointer whitespace-nowrap ${
              tab === 'craft'
                ? 'border-[#d4a359] text-[#d4a359]'
                : 'border-transparent text-[#9cb0a1] hover:text-white'
            }`}
          >
            Chế tạo & Xây dựng
          </button>
          <button
            type="button"
            onClick={() => setTab('bag')}
            className={`px-3.5 py-2 text-xs sm:text-sm font-semibold border-b-2 cursor-pointer whitespace-nowrap ${
              tab === 'bag'
                ? 'border-[#d4a359] text-[#d4a359]'
                : 'border-transparent text-[#9cb0a1] hover:text-white'
            }`}
          >
            Tài nguyên trong túi
          </button>
          <button
            type="button"
            onClick={() => setTab('gear')}
            className={`px-3.5 py-2 text-xs sm:text-sm font-semibold border-b-2 cursor-pointer whitespace-nowrap ${
              tab === 'gear'
                ? 'border-[#d4a359] text-[#d4a359]'
                : 'border-transparent text-[#9cb0a1] hover:text-white'
            }`}
          >
            Vũ khí & Giáp
          </button>
        </div>

        <div className="p-5 overflow-y-auto space-y-3">
          {tab === 'craft' && (
            <>
              <div className="flex flex-wrap items-center justify-between gap-2 p-3 rounded-lg bg-[#1a251e] border border-[#d4a359]/30">
                <div>
                  <div className="text-sm font-semibold text-[#fde68a]">
                    Xây Dựng Nơi Trú Ẩn
                  </div>
                  <div className="text-xs text-[#b8c4bc]">
                    Đặt lều gỗ + lửa trại ngay trước mặt (tốn 1 Bộ dựng lều hoặc 5 Gỗ + 3 Đá).
                  </div>
                </div>
                <button
                  type="button"
                  onClick={onBuildShelter}
                  className="px-4 py-2 rounded-lg bg-[#d4a359] hover:bg-[#e4b872] text-[#111814] text-xs font-bold cursor-pointer whitespace-nowrap"
                >
                  Dựng Lều Ngay
                </button>
              </div>

              {CRAFT_RECIPES.map((rec) => {
                const affordable = canAffordRecipe(hud.inventory, rec);
                const alreadyOwned =
                  (rec.unlockWeapon && hud.unlockedWeapons.includes(rec.unlockWeapon)) ||
                  (rec.unlockArmorBonus !== undefined && hud.armor >= rec.unlockArmorBonus);
                return (
                  <div
                    key={rec.id}
                    className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3.5 rounded-lg bg-[#18221c] border border-white/10"
                  >
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <Hammer className="w-4 h-4 text-[#d4a359]" />
                        <span className="text-sm font-semibold text-[#f2efe9]">
                          {rec.name}
                        </span>
                      </div>
                      <p className="text-xs text-[#9cb0a1]">{rec.description}</p>
                      <div className="text-xs font-mono-tabular text-[#d4a359]">
                        Cần:{' '}
                        {Object.entries(rec.cost)
                          .map(([k, amt]) => {
                            const key = k as ResourceId;
                            return `${RESOURCE_LABELS[key]} (${hud.inventory[key]}/${amt})`;
                          })
                          .join(' · ')}
                      </div>
                    </div>

                    <button
                      type="button"
                      disabled={!affordable || Boolean(alreadyOwned)}
                      onClick={() => onCraft(rec.id)}
                      className={`px-4 py-2 rounded-lg text-xs font-bold whitespace-nowrap cursor-pointer ${
                        alreadyOwned
                          ? 'bg-emerald-950/60 text-emerald-300 border border-emerald-700/40 cursor-default'
                          : affordable
                            ? 'bg-[#2e6b48] hover:bg-[#3a8459] text-white'
                            : 'bg-white/5 text-white/35 cursor-not-allowed'
                      }`}
                    >
                      {alreadyOwned ? 'Đã sở hữu' : 'Chế tạo'}
                    </button>
                  </div>
                );
              })}
            </>
          )}

          {tab === 'bag' && (
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {resourceKeys.map((key) => (
                <div
                  key={key}
                  className="p-3 rounded-lg bg-[#18221c] border border-white/10 flex flex-col justify-between gap-2"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-medium text-[#d2d9d3]">
                      {RESOURCE_LABELS[key]}
                    </span>
                    <Package className="w-3.5 h-3.5 text-[#9cb0a1]" />
                  </div>
                  <div className="font-mono-tabular text-xl font-bold text-[#f7f4ed]">
                    {hud.inventory[key]}
                  </div>
                  {key === 'potion' && hud.inventory.potion > 0 && (
                    <button
                      type="button"
                      onClick={onUsePotion}
                      className="w-full py-1.5 rounded bg-[#2e6b48] hover:bg-[#3a8459] text-xs font-semibold text-white cursor-pointer"
                    >
                      Uống (+45 Máu)
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}

          {tab === 'gear' && (
            <div className="space-y-3">
              <div className="p-3 rounded-lg bg-[#18221c] border border-white/10 flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <Shield className="w-5 h-5 text-[#38bdf8]" />
                  <div>
                    <div className="text-sm font-semibold text-[#f2efe9]">
                      Chỉ số chiến đấu hiện tại
                    </div>
                    <div className="text-xs text-[#9cb0a1] font-mono-tabular">
                      Sát thương: {hud.attackDamage} · Giáp: {hud.armor}
                    </div>
                  </div>
                </div>
              </div>

              {(Object.keys(WEAPON_CATALOG) as WeaponId[]).map((wid) => {
                const w = WEAPON_CATALOG[wid];
                const unlocked = hud.unlockedWeapons.includes(wid);
                const equipped = hud.equippedWeapon === wid;
                return (
                  <div
                    key={wid}
                    className="p-3.5 rounded-lg bg-[#18221c] border border-white/10 flex items-center justify-between gap-3"
                  >
                    <div>
                      <div className="text-sm font-semibold text-[#f2efe9]">
                        {w.name}
                      </div>
                      <div className="text-xs font-mono-tabular text-[#9cb0a1]">
                        Sát thương gốc: {w.damage} · Tầm đánh: {w.range}m
                      </div>
                    </div>
                    <button
                      type="button"
                      disabled={!unlocked || equipped}
                      onClick={() => onEquipWeapon(wid)}
                      className={`px-4 py-1.5 rounded-lg text-xs font-bold cursor-pointer whitespace-nowrap ${
                        equipped
                          ? 'bg-[#d4a359] text-[#111814]'
                          : unlocked
                            ? 'bg-white/10 hover:bg-white/20 text-white'
                            : 'bg-white/5 text-white/30 cursor-not-allowed'
                      }`}
                    >
                      {equipped ? 'Đang dùng' : unlocked ? 'Trang bị' : 'Chưa mở'}
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

interface QuestModalProps {
  isOpen: boolean;
  hud: HudSnapshot;
  onClose: () => void;
}

export const QuestLogModal: React.FC<QuestModalProps> = ({
  isOpen,
  hud,
  onClose
}) => {
  if (!isOpen) return null;
  const mainQuests = hud.quests.filter((q) => q.type === 'main');
  const sideQuests = hud.quests.filter((q) => q.type === 'side');

  const renderQuestList = (list: typeof mainQuests) =>
    list.map((q) => (
      <div
        key={q.id}
        className="p-3.5 rounded-lg bg-[#18221c] border border-white/10 space-y-2"
      >
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <CheckCircle2
              className={`w-4 h-4 ${
                q.completed ? 'text-emerald-400' : 'text-white/25'
              }`}
            />
            <span className="text-sm font-semibold text-[#f2efe9]">{q.title}</span>
          </div>
          <span className="font-mono-tabular text-xs text-[#d4a359]">
            {q.currentCount}/{q.targetCount} · {q.rewardText}
          </span>
        </div>
        <p className="text-xs text-[#9cb0a1]">{q.description}</p>
        <div className="h-1.5 w-full rounded bg-black/50 overflow-hidden">
          <div
            className={`h-full ${q.completed ? 'bg-emerald-500' : 'bg-[#d4a359]'}`}
            style={{
              width: `${Math.min(100, (q.currentCount / q.targetCount) * 100)}%`
            }}
          />
        </div>
      </div>
    ));

  return (
    <div className="fixed inset-0 z-30 flex items-center justify-center p-4 bg-black/70">
      <div
        role="dialog"
        aria-label="Bảng Nhiệm Vụ"
        className="w-full max-w-xl max-h-[85vh] flex flex-col bg-[#121a15] border border-[#d4a359]/40 rounded-xl shadow-2xl overflow-hidden"
      >
        <div className="flex items-center justify-between px-5 py-4 border-b border-white/10">
          <h2 className="font-display text-lg font-bold text-[#f7f4ed]">
            Bảng Nhiệm Vụ
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng Nhiệm vụ"
            className="p-1.5 rounded-lg bg-white/5 hover:bg-white/15 text-[#d2d9d3] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 overflow-y-auto space-y-5">
          <div className="space-y-2.5">
            <div className="text-xs font-mono-tabular uppercase tracking-wider text-[#d4a359]">
              Nhiệm vụ chính
            </div>
            {renderQuestList(mainQuests)}
          </div>
          <div className="space-y-2.5">
            <div className="text-xs font-mono-tabular uppercase tracking-wider text-[#38bdf8]">
              Nhiệm vụ phụ
            </div>
            {renderQuestList(sideQuests)}
          </div>
        </div>
      </div>
    </div>
  );
};

interface SettingsModalProps {
  isOpen: boolean;
  settings: GraphicsSettings;
  hud: HudSnapshot;
  isPlaying: boolean;
  onClose: () => void;
  onChangeSettings: (next: GraphicsSettings) => void;
  onSetWeather: (w: WeatherType) => void;
  onSetTime: (t: number) => void;
}

export const GraphicsSettingsModal: React.FC<SettingsModalProps> = ({
  isOpen,
  settings,
  hud,
  isPlaying,
  onClose,
  onChangeSettings,
  onSetWeather,
  onSetTime
}) => {
  if (!isOpen) return null;

  const setQuality = (quality: GraphicsQuality) => {
    const patch: Partial<GraphicsSettings> =
      quality === 'low'
        ? { quality, shadows: false, particles: true, drawDistance: 95 }
        : quality === 'medium'
          ? { quality, shadows: true, particles: true, drawDistance: 140 }
          : { quality, shadows: true, particles: true, drawDistance: 180 };
    onChangeSettings({ ...settings, ...patch });
  };

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center p-4 bg-black/75">
      <div
        role="dialog"
        aria-label="Cài Đặt Đồ Họa và Điều Khiển"
        className="w-full max-w-lg max-h-[88vh] flex flex-col bg-[#121a15] border border-[#d4a359]/40 rounded-xl shadow-2xl overflow-hidden"
      >
        <div className="flex items-center justify-between px-5 py-4 border-b border-white/10">
          <div className="flex items-center gap-2">
            <SlidersHorizontal className="w-4 h-4 text-[#d4a359]" />
            <h2 className="font-display text-lg font-bold text-[#f7f4ed]">
              Cài Đặt Đồ Họa & Thế Giới
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng Cài đặt"
            className="p-1.5 rounded-lg bg-white/5 hover:bg-white/15 text-[#d2d9d3] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 overflow-y-auto space-y-5 text-sm">
          {/* Quality Preset */}
          <div className="space-y-2">
            <div className="text-xs font-semibold text-[#d2d9d3]">
              Chất lượng đồ họa (Tối ưu cho RAM 4GB Android)
            </div>
            <div className="grid grid-cols-3 gap-2">
              {(
                [
                  ['low', 'Thấp (4GB)'],
                  ['medium', 'Trung bình'],
                  ['high', 'Cao (Bloom)']
                ] as Array<[GraphicsQuality, string]>
              ).map(([q, label]) => (
                <button
                  key={q}
                  type="button"
                  onClick={() => setQuality(q)}
                  className={`py-2 px-2 rounded-lg text-xs font-semibold border cursor-pointer ${
                    settings.quality === q
                      ? 'bg-[#d4a359] text-[#111814] border-[#d4a359]'
                      : 'bg-[#18221c] text-[#d2d9d3] border-white/15 hover:bg-[#223027]'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          {/* Toggles */}
          <div className="grid grid-cols-2 gap-3">
            <label className="flex items-center justify-between p-3 rounded-lg bg-[#18221c] border border-white/10 cursor-pointer">
              <span className="text-xs font-medium text-[#e9dec8]">Bóng đổ 3D</span>
              <input
                type="checkbox"
                checked={settings.shadows}
                onChange={(e) =>
                  onChangeSettings({ ...settings, shadows: e.target.checked })
                }
                className="accent-[#d4a359] w-4 h-4"
              />
            </label>

            <label className="flex items-center justify-between p-3 rounded-lg bg-[#18221c] border border-white/10 cursor-pointer">
              <span className="text-xs font-medium text-[#e9dec8]">Hạt & Khói</span>
              <input
                type="checkbox"
                checked={settings.particles}
                onChange={(e) =>
                  onChangeSettings({ ...settings, particles: e.target.checked })
                }
                className="accent-[#d4a359] w-4 h-4"
              />
            </label>
          </div>

          {/* Draw Distance */}
          <div className="space-y-1.5">
            <div className="flex justify-between text-xs text-[#d2d9d3]">
              <span>Tầm nhìn & Mật độ LOD</span>
              <span className="font-mono-tabular text-[#d4a359]">
                {settings.drawDistance}m
              </span>
            </div>
            <input
              type="range"
              min={80}
              max={180}
              step={10}
              value={settings.drawDistance}
              onChange={(e) =>
                onChangeSettings({
                  ...settings,
                  drawDistance: Number(e.target.value)
                })
              }
              className="w-full accent-[#d4a359]"
            />
          </div>

          {/* Touch Controls Mode */}
          <div className="space-y-2">
            <div className="text-xs font-semibold text-[#d2d9d3]">
              Điều khiển cảm ứng trên điện thoại
            </div>
            <div className="grid grid-cols-3 gap-2">
              {(
                [
                  ['auto', 'Tự động'],
                  ['on', 'Luôn bật'],
                  ['off', 'Tắt']
                ] as Array<[GraphicsSettings['touchControlsMode'], string]>
              ).map(([mode, label]) => (
                <button
                  key={mode}
                  type="button"
                  onClick={() =>
                    onChangeSettings({ ...settings, touchControlsMode: mode })
                  }
                  className={`py-2 px-2 rounded-lg text-xs font-semibold border cursor-pointer ${
                    settings.touchControlsMode === mode
                      ? 'bg-[#2e6b48] text-white border-[#4ade80]/50'
                      : 'bg-[#18221c] text-[#d2d9d3] border-white/15'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          {/* Environment Time & Weather controls */}
          {isPlaying && (
            <div className="pt-3 border-t border-white/10 space-y-3">
              <div className="text-xs font-semibold text-[#d2d9d3]">
                Thời gian & Thời tiết trong thế giới
              </div>
              <div className="grid grid-cols-3 gap-2">
                <button
                  type="button"
                  onClick={() => onSetTime(0.36)}
                  className="py-1.5 rounded bg-[#18221c] hover:bg-[#223027] border border-white/10 text-xs text-[#fde68a] cursor-pointer"
                >
                  Buổi sáng
                </button>
                <button
                  type="button"
                  onClick={() => onSetTime(0.73)}
                  className="py-1.5 rounded bg-[#18221c] hover:bg-[#223027] border border-white/10 text-xs text-[#fdba74] cursor-pointer"
                >
                  Hoàng hôn
                </button>
                <button
                  type="button"
                  onClick={() => onSetTime(0.95)}
                  className="py-1.5 rounded bg-[#18221c] hover:bg-[#223027] border border-white/10 text-xs text-[#93c5fd] cursor-pointer"
                >
                  Ban đêm
                </button>
              </div>
              <div className="grid grid-cols-3 gap-2">
                {(
                  [
                    ['clear', 'Nắng ấm'],
                    ['rain', 'Mưa rào'],
                    ['fog', 'Sương mù']
                  ] as Array<[WeatherType, string]>
                ).map(([w, label]) => (
                  <button
                    key={w}
                    type="button"
                    onClick={() => onSetWeather(w)}
                    className={`py-1.5 rounded text-xs font-medium border cursor-pointer ${
                      hud.weather === w
                        ? 'bg-[#38bdf8]/25 border-[#38bdf8] text-white'
                        : 'bg-[#18221c] border-white/10 text-[#d2d9d3]'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

interface StatusModalProps {
  phase: GamePhase;
  hud: HudSnapshot;
  onResume: () => void;
  onRestart: () => void;
  onSave: () => void;
  onOpenSettings: () => void;
  onBackToTitle: () => void;
}

export const GameStatusModal: React.FC<StatusModalProps> = ({
  phase,
  hud,
  onResume,
  onRestart,
  onSave,
  onOpenSettings,
  onBackToTitle
}) => {
  if (phase !== 'paused' && phase !== 'gameover') return null;

  const isVictory = phase === 'gameover' && hud.outcome === 'victory';

  return (
    <div className="fixed inset-0 z-30 flex items-center justify-center p-4 bg-black/75">
      <div
        role="dialog"
        aria-label={
          phase === 'paused'
            ? 'Tạm dừng trò chơi'
            : isVictory
              ? 'Chiến thắng Đại Ngàn'
              : 'Gục ngã giữa rừng sâu'
        }
        className="w-full max-w-md bg-[#121a15] border border-[#d4a359]/45 rounded-xl p-6 shadow-2xl space-y-5"
      >
        <div className="text-center space-y-1.5">
          <h2 className="font-display text-2xl font-bold text-[#f7f4ed]">
            {phase === 'paused'
              ? 'Tạm Dừng'
              : isVictory
                ? 'Thanh Tẩy Thành Công!'
                : 'Hành Trình Kết Thúc'}
          </h2>
          <p className="text-xs text-[#9cb0a1]">
            {phase === 'paused'
              ? 'Bạn có thể lưu tiến trình hoặc điều chỉnh đồ họa.'
              : isVictory
                ? 'Bạn đã chinh phục Đại Ngàn và kích hoạt Đền Cổ Rừng Sâu.'
                : 'Sức khỏe đã cạn kiệt giữa vùng đất hoang dã.'}
          </p>
        </div>

        {/* 3 tabular-nums stat tiles */}
        <div className="grid grid-cols-3 gap-2.5 text-center">
          <div className="p-2.5 rounded-lg bg-[#18221c] border border-white/10">
            <div className="text-[10px] text-[#9cb0a1] uppercase">Cấp độ</div>
            <div className="font-mono-tabular text-lg font-bold text-[#d4a359]">
              {hud.level}
            </div>
          </div>
          <div className="p-2.5 rounded-lg bg-[#18221c] border border-white/10">
            <div className="text-[10px] text-[#9cb0a1] uppercase">Quái đã hạ</div>
            <div className="font-mono-tabular text-lg font-bold text-[#f2efe9]">
              {hud.kills}
            </div>
          </div>
          <div className="p-2.5 rounded-lg bg-[#18221c] border border-white/10">
            <div className="text-[10px] text-[#9cb0a1] uppercase">Lều đã xây</div>
            <div className="font-mono-tabular text-lg font-bold text-[#f2efe9]">
              {hud.sheltersBuilt}
            </div>
          </div>
        </div>

        <div className="space-y-2.5">
          {phase === 'paused' ? (
            <button
              type="button"
              onClick={onResume}
              className="w-full py-2.5 rounded-lg bg-[#d4a359] hover:bg-[#e4b872] text-[#111814] font-bold text-sm flex items-center justify-center gap-2 cursor-pointer"
            >
              <Play className="w-4 h-4 fill-current" />
              Tiếp tục chơi
            </button>
          ) : (
            <button
              type="button"
              data-start="true"
              onClick={onRestart}
              className="w-full py-2.5 rounded-lg bg-[#d4a359] hover:bg-[#e4b872] text-[#111814] font-bold text-sm flex items-center justify-center gap-2 cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              Chơi lại từ đầu
            </button>
          )}

          {phase === 'paused' && (
            <>
              <button
                type="button"
                onClick={onSave}
                className="w-full py-2.5 rounded-lg bg-[#1b2b22] hover:bg-[#23382c] border border-white/15 text-[#f2efe9] font-semibold text-sm flex items-center justify-center gap-2 cursor-pointer"
              >
                <Save className="w-4 h-4 text-[#d4a359]" />
                Lưu tiến trình
              </button>
              <button
                type="button"
                onClick={onOpenSettings}
                className="w-full py-2.5 rounded-lg bg-[#18221c] hover:bg-[#223027] border border-white/15 text-[#d2d9d3] font-medium text-sm flex items-center justify-center gap-2 cursor-pointer"
              >
                <SlidersHorizontal className="w-4 h-4" />
                Cài đặt đồ họa
              </button>
              <button
                type="button"
                onClick={onRestart}
                className="w-full py-2 rounded-lg bg-white/5 hover:bg-white/10 text-[#d2d9d3] text-xs font-medium cursor-pointer"
              >
                Chơi lại từ đầu
              </button>
            </>
          )}

          <button
            type="button"
            onClick={onBackToTitle}
            className="w-full py-2 rounded-lg bg-transparent hover:bg-white/5 text-[#9cb0a1] text-xs font-medium cursor-pointer"
          >
            Về Menu chính
          </button>
        </div>
      </div>
    </div>
  );
};
