import React, { useState } from 'react';
import { CheckCircle2, Flame, Lightbulb, Radar, RotateCcw, Shield, Volume2 } from 'lucide-react';
import { GLAND_ATLAS, STAGE2_RADAR_MISSIONS } from '../../../data/endocrineData';
import { EndoTheme, GlandId } from '../../../types/endocrine';
import { soundEngine } from '../../../utils/soundEngine';

interface Props {
  theme: EndoTheme;
  hasComboShield: boolean;
  hasPointCatalyst: boolean;
  hasMnemonicLens: boolean;
  onStageComplete: (score: number, stars: number, earnedPoints: number) => void;
  onBackToMap: () => void;
}

export const EndoStage2GlandRadar: React.FC<Props> = ({
  theme,
  hasComboShield,
  hasPointCatalyst,
  hasMnemonicLens,
  onStageComplete,
  onBackToMap,
}) => {
  const [missionIdx, setMissionIdx] = useState(0);
  const [score, setScore] = useState(0);
  const [combo, setCombo] = useState(0);
  const [mistakes, setMistakes] = useState(0);
  const [shieldUsed, setShieldUsed] = useState(false);
  const [showHint, setShowHint] = useState(hasMnemonicLens);
  const [lockedGlands, setLockedGlands] = useState<GlandId[]>([]);
  const [wrongGland, setWrongGland] = useState<GlandId | null>(null);
  const [solvedCurrent, setSolvedCurrent] = useState(false);
  const [finished, setFinished] = useState(false);

  const mission = STAGE2_RADAR_MISSIONS[missionIdx];
  const targetInfo = GLAND_ATLAS.find((g) => g.id === mission.targetGland)!;

  const handleSelectGland = (glandId: GlandId) => {
    if (solvedCurrent || finished) return;
    const clicked = GLAND_ATLAS.find((g) => g.id === glandId)!;

    if (glandId === mission.targetGland) {
      const nextCombo = combo + 1;
      setCombo(nextCombo);
      setScore((s) => s + 150 + nextCombo * 25);
      setSolvedCurrent(true);
      setLockedGlands((prev) => (prev.includes(glandId) ? prev : [...prev, glandId]));
      soundEngine.playRadarPing();
      setTimeout(() => soundEngine.playSynapsePop(nextCombo), 120);
      if (nextCombo >= 3) {
        setTimeout(() => soundEngine.playComboFanfare(nextCombo), 260);
      }
    } else {
      soundEngine.playWrongBuzz();
      setWrongGland(glandId);
      setTimeout(() => setWrongGland(null), 500);
      setMistakes((m) => m + 1);
      if (hasComboShield && !shieldUsed && combo > 0) {
        setShieldUsed(true);
      } else {
        setCombo(0);
      }
      // Auto-reveal hint after a miss so the student learns quickly
      setShowHint(true);
      void clicked;
    }
  };

  const handleNext = () => {
    soundEngine.playClick();
    if (missionIdx + 1 < STAGE2_RADAR_MISSIONS.length) {
      setMissionIdx((i) => i + 1);
      setSolvedCurrent(false);
      setShowHint(hasMnemonicLens);
      setWrongGland(null);
    } else {
      const stars = mistakes === 0 ? 3 : mistakes <= 2 ? 2 : 1;
      const basePoints = 60 + stars * 15;
      const finalPoints = hasPointCatalyst ? Math.round(basePoints * 1.25) : basePoints;
      setFinished(true);
      soundEngine.playSuccessChime();
      onStageComplete(score, stars, finalPoints);
    }
  };

  const resetGame = () => {
    soundEngine.playClick();
    setMissionIdx(0);
    setScore(0);
    setCombo(0);
    setMistakes(0);
    setShieldUsed(false);
    setShowHint(hasMnemonicLens);
    setLockedGlands([]);
    setWrongGland(null);
    setSolvedCurrent(false);
    setFinished(false);
  };

  if (finished) {
    const stars = mistakes === 0 ? 3 : mistakes <= 2 ? 2 : 1;
    const basePoints = 60 + stars * 15;
    const finalPoints = hasPointCatalyst ? Math.round(basePoints * 1.25) : basePoints;
    return (
      <div className="bg-[#0B1526] text-white rounded-2xl p-8 border border-slate-800 text-center space-y-5 animate-pop-in">
        <div className="text-4xl tracking-widest text-amber-400">
          {'★'.repeat(stars)}
          <span className="text-slate-700">{'★'.repeat(3 - stars)}</span>
        </div>
        <h2 className="text-2xl font-bold">關卡 02 通關：人體六大腺體全數掃描完成！</h2>
        <p className="text-sm text-slate-300 max-w-lg mx-auto">
          從頭頂的腦垂腺到骨盆腔的性腺，你已經把人體內分泌地圖印在腦海裡了！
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
            <RotateCcw className="w-4 h-4" /> 再掃描一次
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
            <Radar className="w-3.5 h-3.5" /> 全息腺體雷達
          </span>
          <span className="text-xs text-slate-400 font-mono">
            掃描目標 {missionIdx + 1} / {STAGE2_RADAR_MISSIONS.length}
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

      {/* Main Split: Left Holographic Body SVG + Right Mission Panel */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
        {/* Holographic Body Scanner */}
        <div className="lg:col-span-6 bg-[#101D33] border border-slate-800 rounded-2xl p-4 flex flex-col items-center">
          <div className="text-xs text-slate-400 mb-2">點擊人體模型上的發光節點，或使用右側快速按鈕鎖定！</div>
          <svg viewBox="0 0 300 355" className="w-full max-w-[310px] h-auto select-none">
            <defs>
              <filter id="gland-glow" x="-40%" y="-40%" width="180%" height="180%">
                <feGaussianBlur stdDeviation="4" result="blur" />
                <feComposite in="SourceGraphic" in2="blur" operator="over" />
              </filter>
            </defs>

            {/* Human Silhouette Outline */}
            {/* Head */}
            <ellipse cx="150" cy="52" rx="32" ry="38" fill="#172A47" stroke="#334155" strokeWidth="2" />
            {/* Neck */}
            <rect x="135" y="88" width="30" height="28" rx="8" fill="#172A47" stroke="#334155" strokeWidth="2" />
            {/* Torso */}
            <path
              d="M 92 120 Q 150 108 208 120 L 222 186 L 200 282 Q 150 315 100 282 L 78 186 Z"
              fill="#172A47"
              stroke="#334155"
              strokeWidth="2"
            />
            {/* Shoulders & Arms hints */}
            <path d="M 92 122 L 54 205" stroke="#253A5C" strokeWidth="18" strokeLinecap="round" />
            <path d="M 208 122 L 246 205" stroke="#253A5C" strokeWidth="18" strokeLinecap="round" />
            {/* Legs hints */}
            <path d="M 122 294 L 116 346" stroke="#253A5C" strokeWidth="22" strokeLinecap="round" />
            <path d="M 178 294 L 184 346" stroke="#253A5C" strokeWidth="22" strokeLinecap="round" />

            {/* Subtle Organ Context Silhouettes */}
            {/* Brain hint */}
            <path d="M 128 45 Q 150 22 172 45" fill="none" stroke="#475569" strokeWidth="1.5" strokeDasharray="3 3" />
            {/* Kidneys */}
            <ellipse cx="122" cy="212" rx="12" ry="18" fill="#1E293B" stroke="#475569" strokeWidth="1.2" />
            <ellipse cx="178" cy="212" rx="12" ry="18" fill="#1E293B" stroke="#475569" strokeWidth="1.2" />

            {/* Interactive Gland Hotspots */}
            {GLAND_ATLAS.map((g) => {
              const isLocked = lockedGlands.includes(g.id);
              const isCurrentSolved = solvedCurrent && g.id === mission.targetGland;
              const isWrong = wrongGland === g.id;
              return (
                <g
                  key={g.id}
                  onClick={() => handleSelectGland(g.id)}
                  className="cursor-pointer"
                >
                  {/* Pulsing outer ring */}
                  <circle
                    cx={g.svgX}
                    cy={g.svgY}
                    r={isCurrentSolved ? 22 : 16}
                    fill="none"
                    stroke={isWrong ? '#EF4444' : isCurrentSolved ? '#34D399' : g.color}
                    strokeWidth="2"
                    opacity={isCurrentSolved ? 0.95 : 0.45}
                    className={isCurrentSolved ? 'animate-pulse-ring' : ''}
                  />
                  {/* Core node */}
                  <circle
                    cx={g.svgX}
                    cy={g.svgY}
                    r={isCurrentSolved ? 11 : 9}
                    fill={isWrong ? '#EF4444' : isLocked ? '#10B981' : g.color}
                    stroke="#FFFFFF"
                    strokeWidth="2"
                    filter="url(#gland-glow)"
                  />
                  {/* Label tag for locked or hovered */}
                  {isLocked && (
                    <text
                      x={
                        g.id === 'adrenal' || g.id === 'thyroid'
                          ? g.svgX - 20
                          : g.svgX + 20
                      }
                      y={g.svgY + 4}
                      textAnchor={g.id === 'adrenal' || g.id === 'thyroid' ? 'end' : 'start'}
                      fill="#A7F3D0"
                      fontSize="11"
                      fontWeight="700"
                    >
                      {g.name.replace('（睪丸／卵巢）', '')}
                    </text>
                  )}
                </g>
              );
            })}
          </svg>
        </div>

        {/* Right Panel: Clue, Hint, Quick Buttons & Mnemonic */}
        <div className="lg:col-span-6 space-y-4">
          <div className="bg-slate-900/90 border border-slate-700 rounded-2xl p-5 space-y-3">
            <div className="flex items-start justify-between gap-2">
              <div className="text-xs font-semibold text-rose-300">雷達線索訊號</div>
              <button
                onClick={() => soundEngine.speakText(`${mission.clueTitle}。${mission.clueDetail}`)}
                className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-[11px] text-slate-200 inline-flex items-center gap-1 cursor-pointer"
              >
                <Volume2 className="w-3.5 h-3.5" /> 唸線索
              </button>
            </div>
            <h2 className="text-lg font-bold text-white">{mission.clueTitle}</h2>
            <p className="text-sm text-slate-300 leading-relaxed">{mission.clueDetail}</p>

            {/* Toggleable Memory Hint */}
            {showHint ? (
              <div className="rounded-xl bg-amber-500/15 border border-amber-400/40 px-3.5 py-2.5 text-xs text-amber-200 flex items-center gap-2">
                <Lightbulb className="w-4 h-4 shrink-0 text-amber-300" />
                <span>{mission.mnemonicHint}</span>
              </div>
            ) : (
              <button
                onClick={() => {
                  soundEngine.playClick();
                  setShowHint(true);
                }}
                className="text-xs text-amber-300 hover:text-amber-200 inline-flex items-center gap-1 cursor-pointer"
              >
                <Lightbulb className="w-3.5 h-3.5" /> 想不起來？點我看位置口訣提示
              </button>
            )}
          </div>

          {/* 6 Quick Lock-On Buttons (great for mobile & clarity) */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
            {GLAND_ATLAS.map((g) => {
              const isSolved = solvedCurrent && g.id === mission.targetGland;
              const isWrong = wrongGland === g.id;
              return (
                <button
                  key={g.id}
                  onClick={() => handleSelectGland(g.id)}
                  className={`px-3 py-3 rounded-xl border text-left transition-all cursor-pointer ${
                    isSolved
                      ? 'bg-emerald-950/70 border-emerald-400 text-emerald-100'
                      : isWrong
                        ? 'animate-shake-x bg-red-950/60 border-red-500 text-red-200'
                        : 'bg-slate-900/90 border-slate-700 hover:border-rose-400 text-slate-100'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <span
                      className="w-2.5 h-2.5 rounded-full shrink-0"
                      style={{ backgroundColor: g.color }}
                    />
                    <span className="text-xs font-bold">{g.name.replace('（睪丸／卵巢）', '')}</span>
                  </div>
                  <div className="text-[11px] text-slate-400 mt-1 truncate">{g.location}</div>
                </button>
              );
            })}
          </div>

          {/* Solved Slogan Banner */}
          {solvedCurrent && (
            <div className="rounded-xl bg-emerald-950/75 border border-emerald-500/60 p-4 space-y-3 animate-pop-in">
              <div className="flex items-center gap-2 text-sm font-bold text-emerald-300">
                <CheckCircle2 className="w-4 h-4" />
                {mission.successSlogan}
              </div>
              <div className="text-xs text-emerald-100/90">
                記憶金句：{targetInfo.mnemonic}
              </div>
              <div className="flex items-center justify-between gap-2 pt-1">
                <button
                  onClick={() => soundEngine.speakText(targetInfo.mnemonic)}
                  className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-white/10 hover:bg-white/20 text-white inline-flex items-center gap-1 cursor-pointer"
                >
                  <Volume2 className="w-3.5 h-3.5" /> 聽記憶口訣
                </button>
                <button
                  onClick={handleNext}
                  className="px-5 py-2 rounded-lg text-xs font-bold bg-emerald-400 hover:bg-emerald-300 text-slate-950 cursor-pointer"
                >
                  {missionIdx + 1 < STAGE2_RADAR_MISSIONS.length ? '掃描下一個腺體 →' : '完成雷達掃描 →'}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
