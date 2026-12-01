import React from 'react';
import { Check, Lock, Sparkles, Zap } from 'lucide-react';
import { POWER_UP_ITEMS, PULSE_THEMES } from '../data/curriculumData';
import { PlayerProgress, PulseThemeId } from '../types/neuro';
import { soundEngine } from '../utils/soundEngine';

interface RewardShopProps {
  progress: PlayerProgress;
  onUnlockTheme: (themeId: PulseThemeId, cost: number) => void;
  onEquipTheme: (themeId: PulseThemeId) => void;
  onUnlockPowerUp: (id: string, cost: number) => void;
  onGoToQuiz: () => void;
}

export const RewardShop: React.FC<RewardShopProps> = ({
  progress,
  onUnlockTheme,
  onEquipTheme,
  onUnlockPowerUp,
  onGoToQuiz,
}) => {
  return (
    <div className="max-w-5xl mx-auto space-y-8">
      {/* Header Summary */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="text-xs font-semibold text-amber-700 mb-1">課後評量與闖關獎勵兌換</p>
          <h2 className="text-2xl font-bold text-slate-900">脈衝實驗室獎勵商店</h2>
          <p className="text-sm text-slate-600 mt-1">
            使用測驗與關卡賺取的獎勵點數，解鎖專屬電訊號視覺特效與輔助道具，套用後會即時呈現在遊戲中！
          </p>
        </div>
        <div className="sm:text-right shrink-0">
          <div className="text-xs text-slate-500 mb-1">目前可用獎勵點數</div>
          <div className="text-3xl font-bold font-mono tabular-nums text-amber-600">
            {progress.points} <span className="text-sm font-sans font-semibold">點</span>
          </div>
          <button
            onClick={() => {
              soundEngine.playClick();
              onGoToQuiz();
            }}
            className="mt-2 text-xs font-semibold text-teal-700 hover:text-teal-900 underline cursor-pointer"
          >
            答題賺取更多點數 →
          </button>
        </div>
      </div>

      {/* Section 1: Visual Pulse Themes */}
      <div>
        <div className="flex items-baseline justify-between mb-4">
          <h3 className="text-lg font-bold text-slate-900">01. 神經脈衝視覺特效主題</h3>
          <span className="text-xs text-slate-500">套用於關卡 1 ~ 4 的電訊號與粒子光軌</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {PULSE_THEMES.map((theme) => {
            const isUnlocked = progress.unlockedThemes.includes(theme.id);
            const isActive = progress.activeTheme === theme.id;
            const canAfford = progress.points >= theme.cost;

            return (
              <div
                key={theme.id}
                className="bg-white border border-slate-200 rounded-2xl p-5 flex flex-col justify-between gap-4"
              >
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <h4 className="text-base font-bold text-slate-900">{theme.name}</h4>
                      {isActive && (
                        <span className="text-xs font-semibold text-teal-700">· 使用中</span>
                      )}
                    </div>
                    <p className="text-xs text-slate-600 leading-relaxed">{theme.description}</p>
                  </div>

                  {/* Live Color Preview Swatch inside mini dark box */}
                  <div className="w-16 h-12 rounded-xl bg-[#0B1526] border border-slate-800 flex items-center justify-center shrink-0">
                    <div
                      className="w-6 h-6 rounded-full"
                      style={{
                        background: `radial-gradient(circle, #FFFFFF 15%, ${theme.primaryColor} 65%, transparent 100%)`,
                        boxShadow: `0 0 14px ${theme.glowColor}`,
                      }}
                    />
                  </div>
                </div>

                <div className="flex items-center justify-between pt-3 border-t border-slate-100">
                  <span className="text-xs font-mono tabular-nums text-slate-500">
                    {theme.cost === 0 ? '預設免費' : `${theme.cost} 點解鎖`}
                  </span>

                  {isActive ? (
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700">
                      <Check className="w-4 h-4" /> 已套用特效
                    </span>
                  ) : isUnlocked ? (
                    <button
                      onClick={() => {
                        soundEngine.playClick();
                        onEquipTheme(theme.id);
                      }}
                      className="px-4 py-2 rounded-lg text-xs font-semibold bg-slate-900 hover:bg-slate-800 text-white transition-colors cursor-pointer"
                    >
                      套用主題
                    </button>
                  ) : (
                    <button
                      disabled={!canAfford}
                      onClick={() => {
                        soundEngine.playRewardCoin();
                        onUnlockTheme(theme.id, theme.cost);
                      }}
                      className="px-4 py-2 rounded-lg text-xs font-semibold bg-amber-600 hover:bg-amber-700 disabled:bg-slate-200 disabled:text-slate-400 text-white transition-colors inline-flex items-center gap-1.5 cursor-pointer disabled:cursor-not-allowed"
                    >
                      {canAfford ? <Sparkles className="w-3.5 h-3.5" /> : <Lock className="w-3.5 h-3.5" />}
                      {canAfford ? `兌換（${theme.cost} 點）` : '點數不足'}
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Section 2: Gameplay Upgrades */}
      <div>
        <div className="flex items-baseline justify-between mb-4">
          <h3 className="text-lg font-bold text-slate-900">02. 實驗室傳導強化道具</h3>
          <span className="text-xs text-slate-500">永久生效，協助在互動關卡中獲得三星滿分</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {POWER_UP_ITEMS.map((item) => {
            const isOwned = progress.unlockedPowerUps.includes(item.id);
            const canAfford = progress.points >= item.cost;

            return (
              <div
                key={item.id}
                className="bg-white border border-slate-200 rounded-2xl p-5 flex flex-col justify-between gap-4"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <h4 className="text-base font-bold text-slate-900">{item.name}</h4>
                    <Zap className="w-4 h-4 text-teal-600 shrink-0" />
                  </div>
                  <p className="text-xs text-slate-600 leading-relaxed mb-3">{item.description}</p>
                  <div className="text-xs font-semibold text-teal-700">{item.effectText}</div>
                </div>

                <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
                  <span className="text-xs font-mono tabular-nums text-slate-500">
                    {item.cost} 點
                  </span>
                  {isOwned ? (
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700">
                      <Check className="w-4 h-4" /> 已啟用
                    </span>
                  ) : (
                    <button
                      disabled={!canAfford}
                      onClick={() => {
                        soundEngine.playRewardCoin();
                        onUnlockPowerUp(item.id, item.cost);
                      }}
                      className="px-4 py-2 rounded-lg text-xs font-semibold bg-teal-600 hover:bg-teal-700 disabled:bg-slate-200 disabled:text-slate-400 text-white transition-colors cursor-pointer disabled:cursor-not-allowed"
                    >
                      {canAfford ? '解鎖道具' : '點數不足'}
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
