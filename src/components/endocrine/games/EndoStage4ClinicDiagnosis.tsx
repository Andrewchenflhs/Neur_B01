import React, { useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Flame,
  RotateCcw,
  Shield,
  Sparkles,
  Stethoscope,
  Volume2,
} from 'lucide-react';
import { STAGE4_CLINIC_CASES } from '../../../data/endocrineData';
import { EndoTheme } from '../../../types/endocrine';
import { soundEngine } from '../../../utils/soundEngine';

interface Props {
  theme: EndoTheme;
  hasComboShield: boolean;
  hasPointCatalyst: boolean;
  hasMnemonicLens: boolean;
  onStageComplete: (score: number, stars: number, earnedPoints: number) => void;
  onBackToMap: () => void;
}

const OPTION_LETTERS = ['A', 'B', 'C', 'D'] as const;

export const EndoStage4ClinicDiagnosis: React.FC<Props> = ({
  theme,
  hasComboShield,
  hasPointCatalyst,
  hasMnemonicLens,
  onStageComplete,
  onBackToMap,
}) => {
  const [caseIdx, setCaseIdx] = useState(0);
  const [score, setScore] = useState(0);
  const [combo, setCombo] = useState(0);
  const [mistakes, setMistakes] = useState(0);
  const [shieldUsed, setShieldUsed] = useState(false);
  const [solved, setSolved] = useState(false);
  const [wrongOpt, setWrongOpt] = useState<number | null>(null);
  const [finished, setFinished] = useState(false);

  const currentCase = STAGE4_CLINIC_CASES[caseIdx];

  const handleChoose = (optIdx: number) => {
    if (solved || finished) return;
    if (optIdx === currentCase.correctIndex) {
      const nextCombo = combo + 1;
      setCombo(nextCombo);
      setScore((s) => s + 170 + nextCombo * 30);
      setSolved(true);
      setWrongOpt(null);
      soundEngine.playRewardCoin();
      if (nextCombo >= 3) {
        setTimeout(() => soundEngine.playComboFanfare(nextCombo), 180);
      }
    } else {
      soundEngine.playWrongBuzz();
      setWrongOpt(optIdx);
      setMistakes((m) => m + 1);
      if (hasComboShield && !shieldUsed && combo > 0) {
        setShieldUsed(true);
      } else {
        setCombo(0);
      }
    }
  };

  const handleNext = () => {
    soundEngine.playClick();
    if (caseIdx + 1 < STAGE4_CLINIC_CASES.length) {
      setCaseIdx((i) => i + 1);
      setSolved(false);
      setWrongOpt(null);
      soundEngine.playAlarmAlert();
    } else {
      const stars = mistakes === 0 ? 3 : mistakes <= 2 ? 2 : 1;
      const basePoints = 70 + stars * 15;
      const finalPoints = hasPointCatalyst ? Math.round(basePoints * 1.25) : basePoints;
      setFinished(true);
      soundEngine.playSuccessChime();
      onStageComplete(score, stars, finalPoints);
    }
  };

  const resetGame = () => {
    soundEngine.playClick();
    setCaseIdx(0);
    setScore(0);
    setCombo(0);
    setMistakes(0);
    setShieldUsed(false);
    setSolved(false);
    setWrongOpt(null);
    setFinished(false);
  };

  if (finished) {
    const stars = mistakes === 0 ? 3 : mistakes <= 2 ? 2 : 1;
    const basePoints = 70 + stars * 15;
    const finalPoints = hasPointCatalyst ? Math.round(basePoints * 1.25) : basePoints;
    return (
      <div className="bg-[#0B1526] text-white rounded-2xl p-8 border border-slate-800 text-center space-y-5 animate-pop-in">
        <div className="text-4xl tracking-widest text-amber-400">
          {'★'.repeat(stars)}
          <span className="text-slate-700">{'★'.repeat(3 - stars)}</span>
        </div>
        <h2 className="text-2xl font-bold">關卡 04 通關：內分泌急診室首席醫師！</h2>
        <p className="text-sm text-slate-300 max-w-lg mx-auto">
          侏儒症 vs. 呆小症、甲狀腺減肥藥、糖尿病、副甲狀腺骨鬆抽筋與腦垂腺主宰——所有段考最愛考的陷阱你通通識破了！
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
            <RotateCcw className="w-4 h-4" /> 再看診一次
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
            <Stethoscope className="w-3.5 h-3.5" /> 荷爾蒙急診室
          </span>
          <span className="text-xs text-slate-400 font-mono">
            病歷 {caseIdx + 1} / {STAGE4_CLINIC_CASES.length}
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

      {/* Patient Chart Card */}
      <div className="bg-[#111F36] border border-slate-700 rounded-2xl p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-3">
            <span className="px-2.5 py-1 rounded-md bg-rose-500/20 text-rose-300 text-xs font-semibold">
              {currentCase.ageTag}
            </span>
            <h2 className="text-lg font-bold text-white">病患：{currentCase.patientName}</h2>
          </div>
          <button
            onClick={() =>
              soundEngine.speakText(
                `病患${currentCase.patientName}，症狀包含：${currentCase.symptoms.join('，')}。${currentCase.question}`
              )
            }
            className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-[11px] text-slate-200 inline-flex items-center gap-1 cursor-pointer"
          >
            <Volume2 className="w-3.5 h-3.5" /> 語音唸病歷
          </button>
        </div>

        {/* Symptoms List */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {currentCase.symptoms.map((sym, i) => (
            <div
              key={i}
              className="rounded-xl bg-slate-900/90 border border-slate-700/80 px-4 py-3 text-sm text-amber-100 flex items-start gap-2.5"
            >
              <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
              <span>{sym}</span>
            </div>
          ))}
        </div>

        <p className="text-sm md:text-base font-semibold text-white pt-1">{currentCase.question}</p>

        {hasMnemonicLens && !solved && (
          <div className="rounded-lg bg-violet-500/15 border border-violet-400/40 px-3.5 py-2 text-xs text-violet-200 inline-flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5" /> 口訣透視：{currentCase.trapTip}
          </div>
        )}
      </div>

      {/* 4 Diagnosis Options */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
        {currentCase.options.map((opt, idx) => {
          const isCorrect = solved && idx === currentCase.correctIndex;
          const isWrong = wrongOpt === idx;
          return (
            <button
              key={idx}
              onClick={() => handleChoose(idx)}
              disabled={solved}
              className={`rounded-xl p-4 border-2 text-left transition-all flex items-center gap-3 cursor-pointer disabled:cursor-default ${
                isCorrect
                  ? 'bg-emerald-950/70 border-emerald-400 text-emerald-100'
                  : isWrong
                    ? 'animate-shake-x bg-red-950/60 border-red-500 text-red-200'
                    : 'bg-slate-900/90 border-slate-700 hover:border-rose-400 text-slate-100'
              }`}
            >
              <span
                className={`w-7 h-7 rounded-lg flex items-center justify-center text-xs font-mono font-bold shrink-0 ${
                  isCorrect ? 'bg-emerald-400 text-slate-950' : 'bg-slate-800 text-slate-300'
                }`}
              >
                {OPTION_LETTERS[idx]}
              </span>
              <span className="text-sm font-medium">{opt}</span>
            </button>
          );
        })}
      </div>

      {wrongOpt !== null && !solved && (
        <div className="rounded-xl bg-rose-950/70 border border-rose-500/60 px-4 py-3 text-xs text-rose-100 animate-pop-in">
          這個診斷不太對喔！小提示：{currentCase.trapTip}
        </div>
      )}

      {solved && (
        <div className="rounded-xl bg-emerald-950/75 border border-emerald-500/60 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 animate-pop-in">
          <div className="space-y-1.5">
            <div className="font-bold text-sm text-emerald-300 flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4" />
              {currentCase.diagnosisTitle}
            </div>
            <p className="text-xs text-emerald-100/90">{currentCase.explanation}</p>
            <div className="inline-block px-2.5 py-1 rounded-md bg-amber-400/20 text-amber-200 text-xs font-semibold">
              {currentCase.trapTip}
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={() => soundEngine.speakText(`${currentCase.diagnosisTitle}。${currentCase.trapTip}`)}
              className="px-3 py-2 rounded-lg text-xs font-semibold bg-white/10 hover:bg-white/20 text-white inline-flex items-center gap-1 cursor-pointer"
            >
              <Volume2 className="w-3.5 h-3.5" /> 唸口訣
            </button>
            <button
              onClick={handleNext}
              className="px-5 py-2.5 rounded-xl text-xs font-bold bg-emerald-400 hover:bg-emerald-300 text-slate-950 cursor-pointer"
            >
              {caseIdx + 1 < STAGE4_CLINIC_CASES.length ? '接診下一位病患 →' : '完成急診室挑戰 →'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
