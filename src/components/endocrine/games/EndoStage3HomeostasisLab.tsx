import React, { useState } from 'react';
import { Activity, CheckCircle2, Flame, RotateCcw, Shield, Sparkles, Volume2 } from 'lucide-react';
import { STAGE3_SCENARIOS } from '../../../data/endocrineData';
import { EndoTheme, HormoneActionId } from '../../../types/endocrine';
import { soundEngine } from '../../../utils/soundEngine';

interface Props {
  theme: EndoTheme;
  hasComboShield: boolean;
  hasPointCatalyst: boolean;
  hasMnemonicLens: boolean;
  onStageComplete: (score: number, stars: number, earnedPoints: number) => void;
  onBackToMap: () => void;
}

const HORMONE_CONTROLS: {
  id: HormoneActionId;
  name: string;
  gland: string;
  shortTag: string;
  color: string;
}[] = [
  { id: 'insulin', name: '胰島素', gland: '胰島', shortTag: '降血糖', color: '#10B981' },
  { id: 'glucagon', name: '升糖素', gland: '胰島', shortTag: '飢餓升血糖', color: '#F59E0B' },
  { id: 'adrenaline', name: '腎上腺素', gland: '腎上腺', shortTag: '緊急爆發・升心跳血糖', color: '#EF4444' },
  { id: 'parathyroid', name: '副甲狀腺素', gland: '副甲狀腺', shortTag: '調血鈣防抽筋', color: '#38BDF8' },
  { id: 'thyroxine', name: '甲狀腺素', gland: '甲狀腺', shortTag: '促進細胞代謝', color: '#F43F5E' },
];

function VitalGauge({
  label,
  value,
  unit,
  isAlert,
  barColor,
}: {
  label: string;
  value: number;
  unit: string;
  isAlert: boolean;
  barColor: string;
}) {
  const clamped = Math.min(100, Math.max(8, value));
  return (
    <div
      className={`rounded-xl p-3.5 border transition-all ${
        isAlert
          ? 'bg-rose-950/50 border-rose-500/80 shadow-[0_0_16px_rgba(244,63,94,0.25)]'
          : 'bg-slate-900/90 border-slate-800'
      }`}
    >
      <div className="flex items-center justify-between text-xs mb-2">
        <span className="text-slate-300 font-medium">{label}</span>
        <span className={`font-mono font-bold ${isAlert ? 'text-rose-300' : 'text-emerald-300'}`}>
          {unit}
        </span>
      </div>
      <div className="h-2.5 bg-slate-950 rounded-full overflow-hidden border border-slate-800">
        <div
          className="h-full rounded-full transition-all duration-700 ease-out"
          style={{ width: `${clamped}%`, backgroundColor: isAlert ? '#FB7185' : barColor }}
        />
      </div>
    </div>
  );
}

export const EndoStage3HomeostasisLab: React.FC<Props> = ({
  theme,
  hasComboShield,
  hasPointCatalyst,
  hasMnemonicLens,
  onStageComplete,
  onBackToMap,
}) => {
  const [idx, setIdx] = useState(0);
  const [score, setScore] = useState(0);
  const [combo, setCombo] = useState(0);
  const [mistakes, setMistakes] = useState(0);
  const [shieldUsed, setShieldUsed] = useState(false);
  const [solved, setSolved] = useState(false);
  const [shakeId, setShakeId] = useState<HormoneActionId | null>(null);
  const [wrongMsg, setWrongMsg] = useState<string | null>(null);
  const [finished, setFinished] = useState(false);

  const scenario = STAGE3_SCENARIOS[idx];

  const glucose = solved ? scenario.afterGlucose : scenario.glucoseLevel;
  const heartRate = solved ? scenario.afterHeartRate : scenario.heartRate;
  const calcium = solved ? scenario.afterCalcium : scenario.calciumLevel;
  const metabolism = solved ? scenario.afterMetabolism : scenario.metabolismLevel;

  const handleInject = (hormoneId: HormoneActionId) => {
    if (solved || finished) return;
    if (hormoneId === scenario.correctHormone) {
      const nextCombo = combo + 1;
      setCombo(nextCombo);
      setScore((s) => s + 160 + nextCombo * 25);
      setSolved(true);
      setWrongMsg(null);
      if (hormoneId === 'adrenaline') {
        soundEngine.playHeartbeat();
        setTimeout(() => soundEngine.playHormoneFlow(), 220);
      } else {
        soundEngine.playHormoneFlow();
      }
      if (nextCombo >= 3) {
        setTimeout(() => soundEngine.playComboFanfare(nextCombo), 280);
      }
    } else {
      soundEngine.playWrongBuzz();
      setShakeId(hormoneId);
      setTimeout(() => setShakeId(null), 420);
      setMistakes((m) => m + 1);
      if (hasComboShield && !shieldUsed && combo > 0) {
        setShieldUsed(true);
        setWrongMsg('護盾生效保住連擊！提示：仔細看哪一個儀表亮起紅燈警報喔！');
      } else {
        setCombo(0);
        const picked = HORMONE_CONTROLS.find((h) => h.id === hormoneId)!;
        setWrongMsg(`「${picked.name}」主要功能是「${picked.shortTag}」，目前狀況需要別的激素救援喔！`);
      }
    }
  };

  const handleNext = () => {
    soundEngine.playClick();
    if (idx + 1 < STAGE3_SCENARIOS.length) {
      setIdx((i) => i + 1);
      setSolved(false);
      setWrongMsg(null);
      soundEngine.playAlarmAlert();
    } else {
      const stars = mistakes === 0 ? 3 : mistakes <= 2 ? 2 : 1;
      const basePoints = 65 + stars * 15;
      const finalPoints = hasPointCatalyst ? Math.round(basePoints * 1.25) : basePoints;
      setFinished(true);
      soundEngine.playSuccessChime();
      onStageComplete(score, stars, finalPoints);
    }
  };

  const resetGame = () => {
    soundEngine.playClick();
    setIdx(0);
    setScore(0);
    setCombo(0);
    setMistakes(0);
    setShieldUsed(false);
    setSolved(false);
    setWrongMsg(null);
    setFinished(false);
  };

  if (finished) {
    const stars = mistakes === 0 ? 3 : mistakes <= 2 ? 2 : 1;
    const basePoints = 65 + stars * 15;
    const finalPoints = hasPointCatalyst ? Math.round(basePoints * 1.25) : basePoints;
    return (
      <div className="bg-[#0B1526] text-white rounded-2xl p-8 border border-slate-800 text-center space-y-5 animate-pop-in">
        <div className="text-4xl tracking-widest text-amber-400">
          {'★'.repeat(stars)}
          <span className="text-slate-700">{'★'.repeat(3 - stars)}</span>
        </div>
        <h2 className="text-2xl font-bold">關卡 03 通關：生理平衡指揮官！</h2>
        <p className="text-sm text-slate-300 max-w-lg mx-auto">
          你成功在各種緊急狀況下精準調度胰島素、升糖素、腎上腺素、副甲狀腺素與甲狀腺素，讓所有生命儀表回到最佳狀態！
        </p>
        <div className="grid grid-cols-3 gap-4 max-w-md mx-auto pt-2">
          <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-3">
            <div className="text-xs text-slate-400">總積分</div>
            <div className="text-xl font-bold font-mono text-rose-300">{score}</div>
          </div>
          <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-3">
            <div className="text-xs text-slate-400">獲得點數</div>
            <div className="text-xl font-bold font-mono text-amber-300">+{finalPoints}</div>
          </div>
          <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-3">
            <div className="text-xs text-slate-400">失誤次數</div>
            <div className="text-xl font-bold font-mono text-emerald-300">{mistakes}</div>
          </div>
        </div>
        <div className="flex flex-wrap justify-center gap-3 pt-3">
          <button
            onClick={resetGame}
            className="px-5 py-2.5 rounded-xl text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-white inline-flex items-center gap-1.5 cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" /> 再挑戰一次
          </button>
          <button
            onClick={() => {
              soundEngine.playClick();
              onBackToMap();
            }}
            className="px-6 py-2.5 rounded-xl text-xs font-semibold bg-rose-500 hover:bg-rose-400 text-white cursor-pointer"
          >
            返回關卡地圖
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-[#0B1526] text-white rounded-2xl p-5 md:p-7 arena-grid-bg border border-slate-800 space-y-6">
      {/* HUD */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-800">
        <div className="flex items-center gap-3">
          <span
            className="px-3 py-1 rounded-full text-xs font-bold inline-flex items-center gap-1.5"
            style={{ backgroundColor: `${theme.primaryColor}33`, color: theme.particleColor }}
          >
            <Activity className="w-3.5 h-3.5" /> 生理平衡儀表板
          </span>
          <span className="text-xs text-slate-400 font-mono">
            事件 {idx + 1} / {STAGE3_SCENARIOS.length}
          </span>
        </div>
        <div className="flex items-center gap-4 text-xs font-mono">
          {hasComboShield && (
            <span className={`inline-flex items-center gap-1 ${shieldUsed ? 'text-slate-500' : 'text-sky-300'}`}>
              <Shield className="w-3.5 h-3.5" /> {shieldUsed ? '護盾已消耗' : '護盾待命'}
            </span>
          )}
          <span className="inline-flex items-center gap-1 text-amber-300 font-bold">
            <Flame className="w-4 h-4" /> COMBO x{combo}
          </span>
          <span className="text-white font-bold">SCORE {score}</span>
        </div>
      </div>

      {/* Live Scenario Alert Card */}
      <div
        className={`rounded-2xl p-5 border-2 transition-colors ${
          solved
            ? 'bg-emerald-950/50 border-emerald-500/70'
            : 'bg-[#121F36] border-rose-500/60'
        }`}
      >
        <div className="flex flex-wrap items-center justify-between gap-3 mb-2">
          <span
            className={`px-2.5 py-1 rounded-md text-[11px] font-mono font-bold ${
              solved ? 'bg-emerald-500/20 text-emerald-300' : 'bg-rose-500/20 text-rose-300'
            }`}
          >
            {solved ? 'STATUS STABILIZED' : scenario.vitalTag}
          </span>
          <button
            onClick={() => soundEngine.speakText(scenario.situation)}
            className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-[11px] text-slate-200 inline-flex items-center gap-1 cursor-pointer"
          >
            <Volume2 className="w-3.5 h-3.5" /> 唸出情境
          </button>
        </div>

        <div className="flex items-start gap-4">
          <div className="text-4xl select-none shrink-0">{scenario.emoji}</div>
          <div className="space-y-1.5">
            <h2 className="text-base md:text-lg font-bold text-white leading-snug">
              {scenario.situation}
            </h2>
            {hasMnemonicLens && !solved && (
              <div className="text-xs text-violet-300 inline-flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5" /> 口訣透視：{scenario.mnemonic}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* 4 Live Animated Bio-Gauges */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        <VitalGauge
          label="血糖濃度"
          value={glucose}
          unit={glucose > 75 ? '偏高 ↑' : glucose < 30 ? '偏低 ↓' : '平衡 ✓'}
          isAlert={!solved && (glucose > 75 || glucose < 30)}
          barColor="#10B981"
        />
        <VitalGauge
          label="心跳速率"
          value={Math.round((heartRate / 150) * 100)}
          unit={`${heartRate} BPM`}
          isAlert={!solved && (heartRate < 50 || scenario.id === 'homeo-2')}
          barColor="#F43F5E"
        />
        <VitalGauge
          label="血鈣濃度"
          value={calcium}
          unit={calcium < 30 ? '不足 ↓' : '正常 ✓'}
          isAlert={!solved && calcium < 30}
          barColor="#38BDF8"
        />
        <VitalGauge
          label="細胞代謝率"
          value={metabolism}
          unit={metabolism < 30 ? '緩慢 ↓' : `${metabolism}%`}
          isAlert={!solved && metabolism < 30}
          barColor="#F59E0B"
        />
      </div>

      {/* 5 Hormone Injection Buttons */}
      <div className="space-y-2.5">
        <div className="text-xs font-semibold text-slate-400">
          選擇要分泌／注射的正確激素（點一下立刻注入血管！）：
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          {HORMONE_CONTROLS.map((h) => {
            const isCorrectSolved = solved && h.id === scenario.correctHormone;
            const isShaking = shakeId === h.id;
            return (
              <button
                key={h.id}
                onClick={() => handleInject(h.id)}
                disabled={solved}
                className={`rounded-xl p-3.5 border-2 text-left transition-all cursor-pointer disabled:cursor-default ${
                  isCorrectSolved
                    ? 'bg-emerald-950/70 border-emerald-400 scale-[1.03]'
                    : isShaking
                      ? 'animate-shake-x bg-red-950/50 border-red-500'
                      : 'bg-slate-900/90 border-slate-700 hover:border-amber-400 hover:-translate-y-0.5'
                }`}
              >
                <div className="flex items-center gap-2 mb-1">
                  <span
                    className="w-2.5 h-2.5 rounded-full shrink-0"
                    style={{ backgroundColor: h.color }}
                  />
                  <span className="text-sm font-bold text-white">{h.name}</span>
                </div>
                <div className="text-[11px] text-slate-400">來源：{h.gland}</div>
                <div className="text-[11px] font-medium text-slate-300 mt-1">{h.shortTag}</div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Feedback Banner */}
      {wrongMsg && !solved && (
        <div className="rounded-xl bg-rose-950/70 border border-rose-500/60 px-4 py-3 text-xs text-rose-100 animate-pop-in">
          {wrongMsg}
        </div>
      )}

      {solved && (
        <div className="rounded-xl bg-emerald-950/75 border border-emerald-500/60 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 animate-pop-in">
          <div className="space-y-1">
            <div className="font-bold text-sm text-emerald-300 flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4" />
              {scenario.effectHeadline}
            </div>
            <p className="text-xs text-emerald-100/90">{scenario.explanation}</p>
            <p className="text-xs font-semibold text-amber-300 pt-0.5">口訣：{scenario.mnemonic}</p>
          </div>
          <button
            onClick={handleNext}
            className="px-5 py-2.5 rounded-xl text-xs font-bold bg-emerald-400 hover:bg-emerald-300 text-slate-950 shrink-0 cursor-pointer"
          >
            {idx + 1 < STAGE3_SCENARIOS.length ? '處理下一個警報 →' : '完成指揮官任務 →'}
          </button>
        </div>
      )}
    </div>
  );
};
