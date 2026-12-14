import React from 'react';
import { Check, Lock, Sparkles } from 'lucide-react';
import { ENDO_POWER_UPS, ENDO_THEMES } from '../../data/endocrineData';
import { EndoPlayerProgress, EndoThemeId } from '../../types/endocrine';
import { soundEngine } from '../../utils/soundEngine';

interface Props {
  progress: EndoPlayerProgress;
  onUnlockTheme: (id: EndoThemeId, cost: number) => void;
  onEquipTheme: (id: EndoThemeId) => void;
  onUnlockPowerUp: (id: string, cost: number) => void;
  onGoToQuiz: () => void;
}

export const EndoRewardShop: React.FC<Props> = ({
  progress,
  onUnlockTheme,
  onEquipTheme,
  onUnlockPowerUp,
  onGoToQuiz,
}) => {
  return (
    <div className="max-w-5xl mx-auto space-y-8">
      <div className="bg-white border border-slate-200 rounded-2xl p-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs font-semibold text-rose-600 mb-1">荷爾蒙點數兌換中心</p>
          <h2 className="text-2xl font-bold text-slate-900">獎勵商店與聲光特效</h2>
          <p className="text-xs text-slate-500 mt-1">
            遊玩互動關卡或答對測驗題目就能累積獎勵點數，解鎖「口訣透視鏡」幫助記憶超有效！
          </p>
        </div>
        <div className="flex items-center gap-4">
          <div className="text-right">
            <div className="text-xs text-slate-500">目前可用點數</div>
            <div className="text-2xl font-bold font-mono text-amber-600">{progress.points} 點</div>
          </div>
          <button
            onClick={() => {
              soundEngine.playClick();
              onGoToQuiz();
            }}
            className="px-4 py-2 rounded-xl text-xs font-semibold text-white bg-rose-600 hover:bg-rose-700 cursor-pointer"
          >
            去答題賺點數
          </button>
        </div>
      </div>

      {/* Power-Ups */}
      <section className="space-y-3">
        <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
          <Sparkles className="w-5 h-5 text-amber-500" /> 學習輔助道具（闖關立刻生效）
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {ENDO_POWER_UPS.map((item) => {
            const unlocked = progress.unlockedPowerUps.includes(item.id);
            const canAfford = progress.points >= item.cost;
            return (
              <div
                key={item.id}
                className="bg-white border border-slate-200 rounded-2xl p-5 flex flex-col justify-between gap-4"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-base font-bold text-slate-900">{item.name}</span>
                    <span className="text-xs font-mono font-bold text-amber-700">{item.cost} 點</span>
                  </div>
                  <p className="text-xs text-slate-600 leading-relaxed">{item.description}</p>
                  <div className="inline-block px-2.5 py-1 rounded-md bg-rose-50 text-rose-700 text-[11px] font-semibold">
                    {item.effectText}
                  </div>
                </div>
                {unlocked ? (
                  <div className="w-full py-2 rounded-xl bg-emerald-50 text-emerald-700 text-xs font-bold text-center inline-flex items-center justify-center gap-1">
                    <Check className="w-4 h-4" /> 已解鎖並啟用中
                  </div>
                ) : (
                  <button
                    disabled={!canAfford}
                    onClick={() => {
                      soundEngine.playRewardCoin();
                      onUnlockPowerUp(item.id, item.cost);
                    }}
                    className={`w-full py-2 rounded-xl text-xs font-bold transition-colors inline-flex items-center justify-center gap-1.5 ${
                      canAfford
                        ? 'bg-slate-900 hover:bg-rose-600 text-white cursor-pointer'
                        : 'bg-slate-100 text-slate-400 cursor-not-allowed'
                    }`}
                  >
                    {!canAfford && <Lock className="w-3.5 h-3.5" />}
                    {canAfford ? `花費 ${item.cost} 點解鎖` : `還差 ${item.cost - progress.points} 點`}
                  </button>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* Themes */}
      <section className="space-y-3">
        <h3 className="text-lg font-bold text-slate-900">荷爾蒙血流粒子主題</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {ENDO_THEMES.map((theme) => {
            const unlocked = progress.unlockedThemes.includes(theme.id);
            const active = progress.activeTheme === theme.id;
            const canAfford = progress.points >= theme.cost;
            return (
              <div
                key={theme.id}
                className={`bg-white border-2 rounded-2xl p-5 flex items-center justify-between gap-4 ${
                  active ? 'border-rose-500' : 'border-slate-200'
                }`}
              >
                <div className="flex items-center gap-4">
                  <div
                    className="w-12 h-12 rounded-xl shrink-0 border-2 border-white shadow-md"
                    style={{
                      background: `linear-gradient(135deg, ${theme.primaryColor}, ${theme.secondaryColor})`,
                    }}
                  />
                  <div>
                    <div className="font-bold text-slate-900 text-sm">{theme.name}</div>
                    <div className="text-xs text-slate-500 mt-0.5">{theme.description}</div>
                  </div>
                </div>
                <div className="shrink-0">
                  {active ? (
                    <span className="px-3.5 py-2 rounded-lg bg-rose-50 text-rose-700 text-xs font-bold">
                      使用中
                    </span>
                  ) : unlocked ? (
                    <button
                      onClick={() => {
                        soundEngine.playClick();
                        onEquipTheme(theme.id);
                      }}
                      className="px-3.5 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold cursor-pointer"
                    >
                      套用
                    </button>
                  ) : (
                    <button
                      disabled={!canAfford}
                      onClick={() => {
                        soundEngine.playRewardCoin();
                        onUnlockTheme(theme.id, theme.cost);
                      }}
                      className={`px-3.5 py-2 rounded-lg text-xs font-semibold ${
                        canAfford
                          ? 'bg-amber-500 hover:bg-amber-600 text-white cursor-pointer'
                          : 'bg-slate-100 text-slate-400 cursor-not-allowed'
                      }`}
                    >
                      {theme.cost} 點解鎖
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};
