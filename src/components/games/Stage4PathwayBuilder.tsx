import React, { useState } from 'react';
import { ArrowRight, CheckCircle2, RotateCcw, Sparkles, XCircle } from 'lucide-react';
import { STAGE4_PUZZLES } from '../../data/curriculumData';
import { PulseTheme } from '../../types/neuro';
import { soundEngine } from '../../utils/soundEngine';

interface Stage4Props {
  theme: PulseTheme;
  hasSpeedBooster: boolean;
  onStageComplete: (score: number, stars: number, earnedPoints: number) => void;
  onBackToMap: () => void;
}

const STEP_LABELS = ['1. 受器接收刺激', '2. 周圍神經傳入', '3. 中樞神經整合', '4. 周圍神經 ➔ 動器'];

export const Stage4PathwayBuilder: React.FC<Stage4Props> = ({
  theme,
  hasSpeedBooster,
  onStageComplete,
  onBackToMap,
}) => {
  const [puzzleIdx, setPuzzleIdx] = useState(0);
  const [slots, setSlots] = useState<(string | null)[]>([null, null, null, null]);
  const [score, setScore] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [pulseRunning, setPulseRunning] = useState(false);
  const [feedback, setFeedback] = useState<{
    correct: boolean;
    message: string;
    detail: string;
  } | null>(null);
  const [finished, setFinished] = useState(false);

  const puzzle = STAGE4_PUZZLES[puzzleIdx];

  const handlePickOption = (option: string) => {
    if (feedback) return;
    if (slots.includes(option)) return;
    const emptyIdx = slots.findIndex((s) => s === null);
    if (emptyIdx === -1) return;
    soundEngine.playClick();
    const next = [...slots];
    next[emptyIdx] = option;
    setSlots(next);
  };

  const handleRemoveSlot = (idx: number) => {
    if (feedback) return;
    if (!slots[idx]) return;
    soundEngine.playClick();
    const next = [...slots];
    next[idx] = null;
    setSlots(next);
  };

  const handleVerify = () => {
    if (slots.some((s) => s === null) || feedback) return;

    const isAllCorrect = puzzle.correctSteps.every((step, i) => slots[i] === step);

    if (isAllCorrect) {
      setScore((prev) => prev + 250);
      setCorrectCount((prev) => prev + 1);
      setPulseRunning(true);
      soundEngine.playImpulseZap();
      setTimeout(() => soundEngine.playSuccessChime(), 160);
      setFeedback({
        correct: true,
        message: '完整神經傳導路徑通電成功！+250 分',
        detail: puzzle.explanation,
      });
    } else {
      soundEngine.playWrongBuzz();
      setFeedback({
        correct: false,
        message: '路徑順序或神經部位不正確，請參考正確路徑',
        detail: `正確順序：${puzzle.correctSteps.join(' → ')}。${puzzle.explanation}`,
      });
    }
  };

  const handleNext = () => {
    soundEngine.playClick();
    setPulseRunning(false);
    setFeedback(null);
    setSlots([null, null, null, null]);

    if (puzzleIdx + 1 >= STAGE4_PUZZLES.length) {
      setFinished(true);
      const stars = correctCount >= 4 ? 3 : correctCount >= 3 ? 2 : 1;
      const basePoints = 30 + correctCount * 10;
      const earnedPoints = hasSpeedBooster ? Math.round(basePoints * 1.25) : basePoints;
      soundEngine.playSuccessChime();
      onStageComplete(score, stars, earnedPoints);
    } else {
      setPuzzleIdx((prev) => prev + 1);
    }
  };

  const handleRestart = () => {
    soundEngine.playClick();
    setPuzzleIdx(0);
    setSlots([null, null, null, null]);
    setScore(0);
    setCorrectCount(0);
    setPulseRunning(false);
    setFeedback(null);
    setFinished(false);
  };

  // Animated body path coordinates based on scenario route
  const getAnimatedPath = () => {
    switch (puzzle.bodyRoute) {
      case 'eye-brain-hand':
        return 'M 108 58 L 122 46 L 122 108 L 176 155';
      case 'foot-spine-leg':
        return 'M 142 292 L 122 180 L 122 150 L 146 250';
      case 'eye-brain-leg':
        return 'M 108 58 L 122 44 L 122 185 L 148 272';
      case 'eye-stem-gland':
        return 'M 108 58 L 122 72 L 136 58';
    }
  };

  if (finished) {
    const stars = correctCount >= 4 ? 3 : correctCount >= 3 ? 2 : 1;
    const basePoints = 30 + correctCount * 10;
    const earnedPoints = hasSpeedBooster ? Math.round(basePoints * 1.25) : basePoints;

    return (
      <div className="bg-white border border-slate-200 rounded-2xl p-8 max-w-2xl mx-auto text-center">
        <p className="text-sm font-medium text-teal-700 mb-2">關卡 04 通關結算</p>
        <h2 className="text-2xl font-bold text-slate-900 mb-3">全神經系統路徑整合完成！</h2>
        <p className="text-slate-600 mb-6">
          你已成功串聯中樞神經（腦、脊髓）與周圍神經（12對腦神經、31對脊神經），區分意識反應與反射作用！
        </p>

        <div className="grid grid-cols-3 gap-4 mb-8 py-5 border-y border-slate-100">
          <div>
            <div className="text-xs text-slate-500 mb-1">路徑正確數</div>
            <div className="text-2xl font-bold font-mono tabular-nums text-slate-900">
              {correctCount} / {STAGE4_PUZZLES.length}
            </div>
          </div>
          <div>
            <div className="text-xs text-slate-500 mb-1">總分</div>
            <div className="text-2xl font-bold font-mono tabular-nums text-teal-700">{score}</div>
          </div>
          <div>
            <div className="text-xs text-slate-500 mb-1">獲得獎勵點數</div>
            <div className="text-2xl font-bold font-mono tabular-nums text-amber-600">
              +{earnedPoints}
            </div>
          </div>
        </div>

        <div className="flex items-center justify-center gap-3 mb-8 text-amber-500">
          {[1, 2, 3].map((s) => (
            <span
              key={s}
              className={`text-2xl ${s <= stars ? 'opacity-100' : 'opacity-20'}`}
              aria-hidden="true"
            >
              ★
            </span>
          ))}
          <span className="text-sm font-medium text-slate-600 ml-1">評價 {stars} 顆星</span>
        </div>

        <div className="flex items-center justify-center gap-4">
          <button
            onClick={handleRestart}
            className="px-5 py-2.5 text-sm font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors inline-flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            重新挑戰
          </button>
          <button
            onClick={onBackToMap}
            className="px-6 py-2.5 text-sm font-semibold text-white bg-teal-600 hover:bg-teal-700 rounded-lg transition-colors inline-flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
          >
            返回關卡地圖
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
      {/* Left: Human Nervous System Live Body Silhouette */}
      <div className="lg:col-span-5 bg-[#0B1526] text-white rounded-2xl p-6 arena-grid-bg border border-slate-800 flex flex-col justify-between">
        <div className="flex items-center justify-between text-xs text-slate-300 pb-4 border-b border-slate-800">
          <span className="font-mono tabular-nums">
            情境 {puzzleIdx + 1} / {STAGE4_PUZZLES.length} · 得分 {score}
          </span>
          <span className="text-teal-300 font-medium">{puzzle.reactionCategory}</span>
        </div>

        <div className="my-4 flex flex-col items-center">
          <svg viewBox="0 0 244 320" className="w-full max-w-[260px] h-auto" role="img" aria-label="人體神經傳導路徑模擬圖">
            {/* Clean human silhouette */}
            <circle cx="122" cy="54" r="24" fill="#132238" stroke="#334155" strokeWidth="2" />
            <path
              d="M 94 86 C 94 80, 150 80, 150 86 L 160 176 L 146 178 L 154 294 L 132 294 L 122 204 L 112 294 L 90 294 L 98 178 L 84 176 Z"
              fill="#132238"
              stroke="#334155"
              strokeWidth="2"
            />
            {/* Arms */}
            <path
              d="M 94 94 L 62 162 L 74 168 L 96 122"
              fill="#132238"
              stroke="#334155"
              strokeWidth="2"
            />
            <path
              d="M 150 94 L 182 162 L 170 168 L 148 122"
              fill="#132238"
              stroke="#334155"
              strokeWidth="2"
            />

            {/* CNS: Brain + Spinal Cord */}
            <ellipse cx="122" cy="48" rx="14" ry="11" fill="#1E3A5F" stroke={theme.primaryColor} strokeWidth="1.5" />
            <line x1="122" y1="60" x2="122" y2="188" stroke={theme.primaryColor} strokeWidth="4" strokeLinecap="round" />

            {/* Peripheral Nerve Branches (12 cranial & 31 spinal visual lines) */}
            <g stroke="#334155" strokeWidth="1.4" opacity="0.8">
              <line x1="122" y1="54" x2="105" y2="56" />
              <line x1="122" y1="54" x2="139" y2="56" />
              <line x1="122" y1="104" x2="72" y2="156" />
              <line x1="122" y1="104" x2="172" y2="156" />
              <line x1="122" y1="168" x2="100" y2="282" />
              <line x1="122" y1="168" x2="144" y2="282" />
            </g>

            {/* Active animated impulse route */}
            {pulseRunning && (
              <>
                <path
                  d={getAnimatedPath()}
                  fill="none"
                  stroke={theme.primaryColor}
                  strokeWidth="4"
                  strokeDasharray="8 6"
                  className="animate-dash-flow"
                />
                <circle r="6" fill={theme.particleColor}>
                  <animateMotion dur="1.1s" repeatCount="indefinite" path={getAnimatedPath()} />
                </circle>
              </>
            )}

            {/* Labels */}
            <text x="190" y="50" fill="#94A3B8" fontSize="10.5">
              腦（12對腦神經）
            </text>
            <text x="190" y="135" fill="#94A3B8" fontSize="10.5">
              脊髓（31對脊神經）
            </text>
          </svg>
        </div>

        <div className="bg-[#111F36] border border-slate-800 rounded-xl p-4 text-xs text-slate-300 space-y-1.5">
          <div className="font-semibold text-white">周圍神經重點提醒</div>
          <p>腦神經：連接腦，共 12 對，分布於頭、頸部與部分內臟。</p>
          <p>脊神經：連接脊髓，共 31 對，分布於四肢、軀幹與內臟。</p>
        </div>
      </div>

      {/* Right: Pathway Assembly Board */}
      <div className="lg:col-span-7 bg-white border border-slate-200 rounded-2xl p-6 flex flex-col justify-between">
        <div>
          <h3 className="text-xl font-bold text-slate-900 mb-1.5">{puzzle.title}</h3>
          <p className="text-sm text-slate-600 mb-6">{puzzle.scenario}</p>

          {/* 4 Ordered Slots */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-6">
            {STEP_LABELS.map((label, idx) => {
              const filled = slots[idx];
              const isCorrectSlot = feedback && filled === puzzle.correctSteps[idx];
              const isWrongSlot = feedback && filled !== puzzle.correctSteps[idx];

              return (
                <button
                  key={label}
                  type="button"
                  onClick={() => handleRemoveSlot(idx)}
                  disabled={!filled || !!feedback}
                  className={`p-3.5 rounded-xl border text-left transition-all ${
                    isCorrectSlot
                      ? 'border-emerald-500 bg-emerald-50'
                      : isWrongSlot
                        ? 'border-rose-400 bg-rose-50'
                        : filled
                          ? 'border-teal-600 bg-teal-50/60 hover:bg-teal-50 cursor-pointer'
                          : 'border-dashed border-slate-300 bg-slate-50/70'
                  }`}
                >
                  <div className="text-xs font-medium text-slate-500 mb-1">{label}</div>
                  <div className={`text-sm font-bold ${filled ? 'text-slate-900' : 'text-slate-400'}`}>
                    {filled || '點擊下方節點填入'}
                  </div>
                </button>
              );
            })}
          </div>

          {/* Candidate Nodes Pool */}
          <div className="mb-6">
            <div className="text-xs font-semibold text-slate-500 mb-2.5">
              可選傳導節點（注意其中包含 1 個干擾選項，點擊已填空格可取消）：
            </div>
            <div className="flex flex-wrap gap-2.5">
              {puzzle.pool.map((option) => {
                const used = slots.includes(option);
                return (
                  <button
                    key={option}
                    type="button"
                    disabled={used || !!feedback}
                    onClick={() => handlePickOption(option)}
                    className={`px-3.5 py-2.5 rounded-lg border text-sm font-medium transition-colors cursor-pointer whitespace-nowrap ${
                      used
                        ? 'border-slate-200 bg-slate-100 text-slate-400 cursor-not-allowed'
                        : 'border-slate-300 bg-white text-slate-800 hover:border-teal-600 hover:text-teal-700'
                    }`}
                  >
                    {option}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Action / Feedback Footer */}
        <div className="pt-5 border-t border-slate-100">
          {feedback ? (
            <div
              className={`rounded-xl p-4 border ${
                feedback.correct
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-950'
                  : 'bg-rose-50 border-rose-200 text-rose-950'
              }`}
            >
              <div className="flex items-start gap-2.5 mb-1.5">
                {feedback.correct ? (
                  <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                ) : (
                  <XCircle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
                )}
                <div className="text-sm font-bold">{feedback.message}</div>
              </div>
              <p className="text-xs text-slate-700 leading-relaxed mb-3">{feedback.detail}</p>
              <button
                onClick={handleNext}
                className="w-full py-2.5 px-4 rounded-lg text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 transition-colors cursor-pointer"
              >
                {puzzleIdx + 1 >= STAGE4_PUZZLES.length ? '查看最終結算' : '挑戰下一題'}
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  setSlots([null, null, null, null]);
                }}
                className="px-4 py-3 rounded-xl text-sm font-medium text-slate-600 bg-slate-100 hover:bg-slate-200 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                清空重排
              </button>
              <button
                type="button"
                disabled={slots.some((s) => s === null)}
                onClick={handleVerify}
                className="flex-1 py-3 px-4 rounded-xl text-sm font-semibold text-white bg-teal-600 hover:bg-teal-700 disabled:bg-slate-200 disabled:text-slate-400 transition-colors inline-flex items-center justify-center gap-2 cursor-pointer disabled:cursor-not-allowed"
              >
                <Sparkles className="w-4 h-4" />
                發射神經脈衝測試路徑
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
