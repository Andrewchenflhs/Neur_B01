import React, { useMemo, useState } from 'react';
import { CheckCircle2, Flame, RotateCcw, Shield, Sparkles, Volume2 } from 'lucide-react';
import {
  STAGE1_SORT_CARDS,
  STAGE1_SPECIFICITY_MISSIONS,
} from '../../../data/endocrineData';
import { EndoTheme, SpecificityMission } from '../../../types/endocrine';
import { soundEngine } from '../../../utils/soundEngine';

interface Props {
  theme: EndoTheme;
  hasComboShield: boolean;
  hasPointCatalyst: boolean;
  hasMnemonicLens: boolean;
  onStageComplete: (score: number, stars: number, earnedPoints: number) => void;
  onBackToMap: () => void;
}

function HormoneShapeSVG({
  shape,
  color,
  size = 28,
}: {
  shape: SpecificityMission['shape'];
  color: string;
  size?: number;
}) {
  return (
    <svg width={size} height={size} viewBox="0 0 36 36" className="shrink-0">
      {shape === 'circle' && (
        <circle cx="18" cy="18" r="12" fill={color} stroke="#FFFFFF" strokeWidth="2.5" />
      )}
      {shape === 'triangle' && (
        <polygon points="18,4 32,30 4,30" fill={color} stroke="#FFFFFF" strokeWidth="2.5" />
      )}
      {shape === 'diamond' && (
        <polygon points="18,3 33,18 18,33 3,18" fill={color} stroke="#FFFFFF" strokeWidth="2.5" />
      )}
      {shape === 'star' && (
        <polygon
          points="18,3 22.5,12.5 33,14 25.5,21.5 27.3,32 18,27 8.7,32 10.5,21.5 3,14 13.5,12.5"
          fill={color}
          stroke="#FFFFFF"
          strokeWidth="2"
        />
      )}
    </svg>
  );
}

export const EndoStage1HormoneLock: React.FC<Props> = ({
  theme,
  hasComboShield,
  hasPointCatalyst,
  hasMnemonicLens,
  onStageComplete,
  onBackToMap,
}) => {
  const [phase, setPhase] = useState<'specificity' | 'sort' | 'finished'>('specificity');
  const [specIndex, setSpecIndex] = useState(0);
  const [sortIndex, setSortIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [combo, setCombo] = useState(0);
  const [mistakes, setMistakes] = useState(0);
  const [shieldUsed, setShieldUsed] = useState(false);
  const [traveling, setTraveling] = useState(false);
  const [burstTarget, setBurstTarget] = useState<string | null>(null);
  const [shakeId, setShakeId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{
    ok: boolean;
    title: string;
    detail: string;
  } | null>(null);

  const currentSpec = STAGE1_SPECIFICITY_MISSIONS[specIndex];
  const currentSort = STAGE1_SORT_CARDS[sortIndex];

  // Shuffle receptor order deterministically per question so the correct shape isn't always in the same slot
  const receptorOrder = useMemo(() => {
    const base = [...STAGE1_SPECIFICITY_MISSIONS];
    const shift = (specIndex * 3 + 1) % base.length;
    return [...base.slice(shift), ...base.slice(0, shift)];
  }, [specIndex]);

  const totalSteps = STAGE1_SPECIFICITY_MISSIONS.length + STAGE1_SORT_CARDS.length;
  const completedSteps =
    phase === 'specificity'
      ? specIndex
      : phase === 'sort'
        ? STAGE1_SPECIFICITY_MISSIONS.length + sortIndex
        : totalSteps;

  const triggerWrong = (id: string, title: string, detail: string) => {
    soundEngine.playWrongBuzz();
    setShakeId(id);
    setTimeout(() => setShakeId(null), 420);
    setMistakes((m) => m + 1);
    if (hasComboShield && !shieldUsed && combo > 0) {
      setShieldUsed(true);
      setFeedback({
        ok: false,
        title: `${title}（護盾保住連擊！）`,
        detail,
      });
    } else {
      setCombo(0);
      setFeedback({ ok: false, title, detail });
    }
  };

  const handleChooseReceptor = (target: SpecificityMission) => {
    if (traveling || feedback?.ok) return;

    if (target.id === currentSpec.id) {
      const nextCombo = combo + 1;
      setCombo(nextCombo);
      setScore((s) => s + 120 + nextCombo * 20);
      setTraveling(true);
      setBurstTarget(target.id);
      soundEngine.playHormoneFlow();
      if (nextCombo >= 3) {
        setTimeout(() => soundEngine.playComboFanfare(nextCombo), 180);
      }
      setFeedback({
        ok: true,
        title: `精準鎖定！${currentSpec.hormoneName} → ${target.targetName}`,
        detail: `${currentSpec.effect}。${currentSpec.mnemonic}`,
      });
      setTimeout(() => {
        setTraveling(false);
        setBurstTarget(null);
      }, 650);
    } else {
      triggerWrong(
        target.id,
        '形狀不合・無法結合！',
        `激素具有「專一性」：${currentSpec.hormoneName} 只能作用於形狀相符的「${currentSpec.targetName}」，對「${target.targetName}」無效喔！`
      );
    }
  };

  const handleNextAfterSpec = () => {
    soundEngine.playClick();
    setFeedback(null);
    if (specIndex + 1 < STAGE1_SPECIFICITY_MISSIONS.length) {
      setSpecIndex((i) => i + 1);
    } else {
      setPhase('sort');
    }
  };

  const handleSortChoice = (choice: 'endocrine' | 'exocrine') => {
    if (feedback?.ok) return;
    if (choice === currentSort.type) {
      const nextCombo = combo + 1;
      setCombo(nextCombo);
      setScore((s) => s + 110 + nextCombo * 15);
      soundEngine.playSynapsePop(nextCombo);
      if (nextCombo >= 4) {
        setTimeout(() => soundEngine.playComboFanfare(nextCombo), 150);
      }
      setFeedback({
        ok: true,
        title: `分類正確！${currentSort.name} 屬於「${choice === 'endocrine' ? '內分泌腺' : '外分泌腺'}」`,
        detail: currentSort.explanation,
      });
    } else {
      triggerWrong(
        choice,
        '再想一下喔！',
        `${currentSort.name}（${currentSort.secretion}）：${currentSort.explanation}`
      );
    }
  };

  const handleNextAfterSort = () => {
    soundEngine.playClick();
    setFeedback(null);
    if (sortIndex + 1 < STAGE1_SORT_CARDS.length) {
      setSortIndex((i) => i + 1);
    } else {
      finishStage();
    }
  };

  const finishStage = () => {
    const stars = mistakes === 0 ? 3 : mistakes <= 2 ? 2 : 1;
    const basePoints = 55 + stars * 15;
    const finalPoints = hasPointCatalyst ? Math.round(basePoints * 1.25) : basePoints;
    setPhase('finished');
    soundEngine.playSuccessChime();
    onStageComplete(score, stars, finalPoints);
  };

  const resetGame = () => {
    soundEngine.playClick();
    setPhase('specificity');
    setSpecIndex(0);
    setSortIndex(0);
    setScore(0);
    setCombo(0);
    setMistakes(0);
    setShieldUsed(false);
    setFeedback(null);
  };

  if (phase === 'finished') {
    const stars = mistakes === 0 ? 3 : mistakes <= 2 ? 2 : 1;
    const basePoints = 55 + stars * 15;
    const finalPoints = hasPointCatalyst ? Math.round(basePoints * 1.25) : basePoints;

    return (
      <div className="bg-[#0B1526] text-white rounded-2xl p-8 border border-slate-800 text-center space-y-5 animate-pop-in">
        <div className="text-4xl tracking-widest text-amber-400">
          {'★'.repeat(stars)}
          <span className="text-slate-700">{'★'.repeat(3 - stars)}</span>
        </div>
        <h2 className="text-2xl font-bold">關卡 01 通關：血管專一鎖鑰！</h2>
        <p className="text-sm text-slate-300 max-w-lg mx-auto">
          你已經牢牢掌握「激素由血液運送、對目標細胞具有專一性」，以及「內分泌腺（血液＋激素）vs. 外分泌腺（導管＋非激素）」的關鍵差異！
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
            <RotateCcw className="w-4 h-4" /> 再玩一次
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
      {/* HUD Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-800">
        <div className="flex items-center gap-3">
          <span
            className="px-3 py-1 rounded-full text-xs font-bold"
            style={{ backgroundColor: `${theme.primaryColor}33`, color: theme.particleColor }}
          >
            {phase === 'specificity' ? '第一階段：激素專一性開鎖' : '第二階段：內／外分泌快遞分類'}
          </span>
          <span className="text-xs text-slate-400 font-mono">
            進度 {completedSteps + 1} / {totalSteps}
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

      {/* PHASE 1: Specificity Bloodstream Lock & Key */}
      {phase === 'specificity' && (
        <div className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold text-white">
                請點選與「{currentSpec.hormoneName}」形狀吻合的目標細胞！
              </h2>
              <p className="text-xs text-slate-400 mt-0.5">
                激素經由血液流向全身，但具有「專一性」——只有受體形狀吻合的目標細胞才會產生反應！
              </p>
            </div>
            {hasMnemonicLens && (
              <div className="px-3 py-1.5 rounded-lg bg-violet-500/20 border border-violet-400/40 text-xs text-violet-200 inline-flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5" />
                口訣透視：{currentSpec.glandName} → {currentSpec.targetName}
              </div>
            )}
          </div>

          {/* Animated Bloodstream Visual */}
          <div className="bg-[#111F36] border border-slate-800 rounded-2xl p-5">
            <div className="flex flex-col md:flex-row items-center justify-between gap-6">
              {/* Source Gland */}
              <div className="flex items-center gap-3 bg-slate-900/90 border border-slate-700 rounded-xl px-4 py-3 shrink-0">
                <HormoneShapeSVG shape={currentSpec.shape} color={currentSpec.color} size={38} />
                <div>
                  <div className="text-[11px] text-slate-400">出發腺體：{currentSpec.glandName}</div>
                  <div className="text-base font-bold text-white">{currentSpec.hormoneName}</div>
                </div>
              </div>

              {/* Blood Vessel SVG Animation */}
              <div className="flex-1 w-full">
                <svg viewBox="0 0 360 72" className="w-full h-16">
                  <path
                    d="M 10 36 Q 90 12 180 36 T 350 36"
                    fill="none"
                    stroke="#7F1D1D"
                    strokeWidth="26"
                    strokeLinecap="round"
                  />
                  <path
                    d="M 10 36 Q 90 12 180 36 T 350 36"
                    fill="none"
                    stroke={theme.primaryColor}
                    strokeWidth="4"
                    strokeDasharray="10 10"
                    className="animate-dash-flow"
                  />
                  <circle r="7" fill={currentSpec.color} stroke="#FFFFFF" strokeWidth="2">
                    <animateMotion
                      dur={traveling ? '0.6s' : '1.9s'}
                      repeatCount="indefinite"
                      path="M 10 36 Q 90 12 180 36 T 350 36"
                    />
                  </circle>
                  <text x="180" y="66" textAnchor="middle" fill="#FCA5A5" fontSize="11" fontWeight="600">
                    血液運輸通道（激素搭血液快遞出發！）
                  </text>
                </svg>
              </div>
            </div>

            {/* 4 Target Cells */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5 mt-5">
              {receptorOrder.map((cell) => {
                const isBurst = burstTarget === cell.id;
                const isShake = shakeId === cell.id;
                const isLockedSuccess = feedback?.ok && cell.id === currentSpec.id;
                return (
                  <button
                    key={cell.id}
                    onClick={() => handleChooseReceptor(cell)}
                    className={`relative rounded-xl p-4 border-2 text-left transition-all cursor-pointer ${
                      isLockedSuccess
                        ? 'bg-emerald-950/60 border-emerald-400 scale-[1.02]'
                        : 'bg-slate-900/90 border-slate-700 hover:border-rose-400 hover:bg-slate-800/80'
                    } ${isShake ? 'animate-shake-x border-red-500' : ''}`}
                  >
                    {isBurst && (
                      <span
                        className="absolute inset-0 rounded-xl border-2 border-emerald-400 animate-pulse-ring pointer-events-none"
                      />
                    )}
                    <div className="flex items-center justify-between mb-3">
                      <span className="text-[11px] font-mono text-slate-400">目標細胞受體</span>
                      <div className="p-1.5 rounded-lg bg-slate-950 border border-slate-700">
                        <HormoneShapeSVG shape={cell.shape} color={cell.color} size={26} />
                      </div>
                    </div>
                    <div className="text-sm font-bold text-white">{cell.targetName}</div>
                    <div className="text-xs text-slate-400 mt-1">
                      {isLockedSuccess ? '✓ 專一性結合成功！' : '點擊嘗試對接'}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {feedback && (
            <div
              className={`rounded-xl p-4 border flex flex-col sm:flex-row sm:items-center justify-between gap-4 animate-pop-in ${
                feedback.ok
                  ? 'bg-emerald-950/70 border-emerald-500/60 text-emerald-100'
                  : 'bg-rose-950/70 border-rose-500/60 text-rose-100'
              }`}
            >
              <div className="space-y-1">
                <div className="font-bold text-sm flex items-center gap-2">
                  {feedback.ok && <CheckCircle2 className="w-4 h-4 text-emerald-400" />}
                  {feedback.title}
                </div>
                <p className="text-xs opacity-90">{feedback.detail}</p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  onClick={() => soundEngine.speakText(`${feedback.title}。${feedback.detail}`)}
                  className="px-3 py-2 rounded-lg text-xs font-semibold bg-white/10 hover:bg-white/20 text-white inline-flex items-center gap-1 cursor-pointer"
                >
                  <Volume2 className="w-3.5 h-3.5" /> 唸給我聽
                </button>
                {feedback.ok && (
                  <button
                    onClick={handleNextAfterSpec}
                    className="px-4 py-2 rounded-lg text-xs font-bold bg-emerald-400 hover:bg-emerald-300 text-slate-950 cursor-pointer"
                  >
                    {specIndex + 1 < STAGE1_SPECIFICITY_MISSIONS.length ? '下一個激素 →' : '進入快遞分類戰 →'}
                  </button>
                )}
              </div>
            </div>
          )}
        </div>
      )}

      {/* PHASE 2: Endocrine vs Exocrine Rapid Sort */}
      {phase === 'sort' && (
        <div className="space-y-6">
          <div className="text-center space-y-2">
            <p className="text-xs font-semibold text-amber-300">
              口訣：無管走血液＝內分泌腺（激素）；有管走通道＝外分泌腺（非激素）！
            </p>
            <div className="max-w-md mx-auto bg-gradient-to-br from-slate-900 to-[#152540] border-2 border-slate-700 rounded-2xl p-6 shadow-xl animate-pop-in">
              <div className="text-xs text-slate-400 mb-1">待分類腺體卡片 ({sortIndex + 1}/{STAGE1_SORT_CARDS.length})</div>
              <div className="text-2xl font-bold text-white mb-2">{currentSort.name}</div>
              <div className="inline-block px-3 py-1 rounded-lg bg-slate-800 text-sm text-rose-200 font-medium">
                {currentSort.secretion}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 max-w-2xl mx-auto">
            <button
              onClick={() => handleSortChoice('endocrine')}
              className={`p-5 rounded-2xl border-2 text-left transition-all cursor-pointer ${
                shakeId === 'endocrine'
                  ? 'animate-shake-x border-red-500 bg-red-950/40'
                  : 'border-rose-500/60 bg-rose-950/30 hover:bg-rose-900/40 hover:border-rose-400'
              }`}
            >
              <div className="text-xs font-mono text-rose-300 mb-1">ENDOCRINE GLAND</div>
              <div className="text-lg font-bold text-white">內分泌腺（血液快遞）</div>
              <div className="text-xs text-slate-300 mt-1">
                分泌物稱為「激素」，直接由血液運送到目標細胞
              </div>
            </button>

            <button
              onClick={() => handleSortChoice('exocrine')}
              className={`p-5 rounded-2xl border-2 text-left transition-all cursor-pointer ${
                shakeId === 'exocrine'
                  ? 'animate-shake-x border-red-500 bg-red-950/40'
                  : 'border-sky-500/60 bg-sky-950/30 hover:bg-sky-900/40 hover:border-sky-400'
              }`}
            >
              <div className="text-xs font-mono text-sky-300 mb-1">EXOCRINE GLAND</div>
              <div className="text-lg font-bold text-white">外分泌腺（特定導管）</div>
              <div className="text-xs text-slate-300 mt-1">
                藉由特定管道運送，分泌的物質不是激素（如汗液、消化液）
              </div>
            </button>
          </div>

          {feedback && (
            <div
              className={`max-w-2xl mx-auto rounded-xl p-4 border flex flex-col sm:flex-row sm:items-center justify-between gap-4 animate-pop-in ${
                feedback.ok
                  ? 'bg-emerald-950/70 border-emerald-500/60 text-emerald-100'
                  : 'bg-rose-950/70 border-rose-500/60 text-rose-100'
              }`}
            >
              <div className="space-y-1">
                <div className="font-bold text-sm">{feedback.title}</div>
                <p className="text-xs opacity-90">{feedback.detail}</p>
              </div>
              {feedback.ok && (
                <button
                  onClick={handleNextAfterSort}
                  className="px-4 py-2 rounded-lg text-xs font-bold bg-emerald-400 hover:bg-emerald-300 text-slate-950 shrink-0 cursor-pointer"
                >
                  {sortIndex + 1 < STAGE1_SORT_CARDS.length ? '下一張卡片 →' : '完成關卡結算 →'}
                </button>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
