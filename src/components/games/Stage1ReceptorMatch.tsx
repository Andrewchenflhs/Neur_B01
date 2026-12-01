import React, { useState } from 'react';
import { ArrowRight, CheckCircle2, RotateCcw, Shield, Sparkles, XCircle, Zap } from 'lucide-react';
import { EFFECTOR_OPTIONS, RECEPTOR_OPTIONS, STAGE1_SCENARIOS } from '../../data/curriculumData';
import { PulseTheme } from '../../types/neuro';
import { soundEngine } from '../../utils/soundEngine';

interface Stage1Props {
  theme: PulseTheme;
  hasComboShield: boolean;
  hasSpeedBooster: boolean;
  onStageComplete: (score: number, stars: number, earnedPoints: number) => void;
  onBackToMap: () => void;
}

export const Stage1ReceptorMatch: React.FC<Stage1Props> = ({
  theme,
  hasComboShield,
  hasSpeedBooster,
  onStageComplete,
  onBackToMap,
}) => {
  const [index, setIndex] = useState(0);
  const [selectedReceptor, setSelectedReceptor] = useState<string | null>(null);
  const [selectedEffector, setSelectedEffector] = useState<string | null>(null);
  const [score, setScore] = useState(0);
  const [combo, setCombo] = useState(0);
  const [shieldAvailable, setShieldAvailable] = useState(hasComboShield);
  const [feedback, setFeedback] = useState<{
    status: 'correct' | 'wrong';
    message: string;
    detail: string;
  } | null>(null);
  const [pulseActive, setPulseActive] = useState(false);
  const [finished, setFinished] = useState(false);
  const [correctCount, setCorrectCount] = useState(0);

  const scenario = STAGE1_SCENARIOS[index];

  const handleSubmit = () => {
    if (!selectedReceptor || !selectedEffector || feedback) return;

    const isCorrect =
      selectedReceptor === scenario.receptorId && selectedEffector === scenario.effectorId;

    if (isCorrect) {
      const nextCombo = combo + 1;
      const gained = 100 + nextCombo * 20;
      setCombo(nextCombo);
      setScore((prev) => prev + gained);
      setCorrectCount((prev) => prev + 1);
      setPulseActive(true);
      soundEngine.playImpulseZap();
      setTimeout(() => soundEngine.playSynapsePop(nextCombo), 120);
      setFeedback({
        status: 'correct',
        message: `訊號傳導成功！+${gained} 分`,
        detail: scenario.explanation,
      });
    } else {
      soundEngine.playWrongBuzz();
      if (shieldAvailable && combo > 0) {
        setShieldAvailable(false);
        setFeedback({
          status: 'wrong',
          message: '髓鞘護盾觸發！保留連擊數，請檢視正確配對',
          detail: scenario.explanation,
        });
      } else {
        setCombo(0);
        setFeedback({
          status: 'wrong',
          message: '傳導路徑有誤，訊號中斷',
          detail: scenario.explanation,
        });
      }
    }
  };

  const handleNext = () => {
    soundEngine.playClick();
    setPulseActive(false);
    setFeedback(null);
    setSelectedReceptor(null);
    setSelectedEffector(null);

    if (index + 1 >= STAGE1_SCENARIOS.length) {
      setFinished(true);
      const stars = correctCount >= 6 ? 3 : correctCount >= 4 ? 2 : 1;
      const basePoints = 20 + correctCount * 5;
      const earnedPoints = hasSpeedBooster ? Math.round(basePoints * 1.25) : basePoints;
      soundEngine.playSuccessChime();
      onStageComplete(score, stars, earnedPoints);
    } else {
      setIndex((prev) => prev + 1);
    }
  };

  const handleRestart = () => {
    soundEngine.playClick();
    setIndex(0);
    setSelectedReceptor(null);
    setSelectedEffector(null);
    setScore(0);
    setCombo(0);
    setCorrectCount(0);
    setShieldAvailable(hasComboShield);
    setFeedback(null);
    setPulseActive(false);
    setFinished(false);
  };

  if (finished) {
    const stars = correctCount >= 6 ? 3 : correctCount >= 4 ? 2 : 1;
    const basePoints = 20 + correctCount * 5;
    const earnedPoints = hasSpeedBooster ? Math.round(basePoints * 1.25) : basePoints;

    return (
      <div className="bg-white border border-slate-200 rounded-2xl p-8 max-w-2xl mx-auto text-center">
        <p className="text-sm font-medium text-teal-700 mb-2">關卡 01 通關結算</p>
        <h2 className="text-2xl font-bold text-slate-900 mb-3">刺激與反應連線完成</h2>
        <p className="text-slate-600 mb-6">
          你已完成所有環境刺激辨識，並成功將受器訊號傳遞至正確的肌肉與腺體動器。
        </p>

        <div className="grid grid-cols-3 gap-4 mb-8 py-5 border-y border-slate-100">
          <div>
            <div className="text-xs text-slate-500 mb-1">答對題數</div>
            <div className="text-2xl font-bold font-mono tabular-nums text-slate-900">
              {correctCount} / {STAGE1_SCENARIOS.length}
            </div>
          </div>
          <div>
            <div className="text-xs text-slate-500 mb-1">關卡總分</div>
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
      {/* Left Interactive Stage (Dark Neural Arena) */}
      <div className="lg:col-span-7 bg-[#0B1526] text-white rounded-2xl p-6 arena-grid-bg flex flex-col justify-between border border-slate-800 relative overflow-hidden">
        {/* Arena HUD */}
        <div className="flex items-center justify-between text-xs text-slate-300 pb-4 border-b border-slate-800/80">
          <div className="flex items-center gap-3 font-mono tabular-nums">
            <span>任務 {index + 1} / {STAGE1_SCENARIOS.length}</span>
            <span aria-hidden="true" className="text-slate-600">·</span>
            <span>得分 {score}</span>
            <span aria-hidden="true" className="text-slate-600">·</span>
            <span className="text-amber-400">連擊 x{combo}</span>
          </div>
          {shieldAvailable && (
            <div className="inline-flex items-center gap-1.5 text-teal-300">
              <Shield className="w-3.5 h-3.5" />
              <span>護盾就緒</span>
            </div>
          )}
        </div>

        {/* Scenario Display */}
        <div className="my-6">
          <div className="text-xs font-medium text-teal-300 mb-2">
            環境刺激類型：{scenario.stimulusType}
          </div>
          <h3 className="text-xl md:text-2xl font-bold text-white leading-snug mb-2">
            {scenario.title}
          </h3>
          <p className="text-sm text-slate-300">{scenario.stimulusDetail}</p>
        </div>

        {/* Interactive Signal Conduit SVG Visualizer */}
        <div className="bg-[#111F36] border border-slate-800 rounded-xl p-5 my-2">
          <svg viewBox="0 0 640 170" className="w-full h-auto" role="img" aria-label="刺激與反應神經傳導路徑視覺化">
            <defs>
              <filter id="pulse-glow" x="-30%" y="-30%" width="160%" height="160%">
                <feGaussianBlur stdDeviation="4" result="blur" />
                <feComposite in="SourceGraphic" in2="blur" operator="over" />
              </filter>
            </defs>

            {/* Connecting Tracks */}
            <path
              d="M 115 85 C 190 85, 220 85, 275 85"
              fill="none"
              stroke={selectedReceptor ? theme.primaryColor : '#334155'}
              strokeWidth={selectedReceptor ? '4' : '2.5'}
              strokeDasharray={pulseActive ? '10 8' : 'none'}
              className={pulseActive ? 'animate-dash-flow' : ''}
            />
            <path
              d="M 365 85 C 425 85, 455 85, 520 85"
              fill="none"
              stroke={selectedEffector ? theme.secondaryColor : '#334155'}
              strokeWidth={selectedEffector ? '4' : '2.5'}
              strokeDasharray={pulseActive ? '10 8' : 'none'}
              className={pulseActive ? 'animate-dash-flow' : ''}
            />

            {/* Animated traveling bio-pulse orb when matched */}
            {pulseActive && (
              <>
                <circle r="7" fill={theme.particleColor} filter="url(#pulse-glow)">
                  <animateMotion dur="0.75s" repeatCount="indefinite" path="M 115 85 L 520 85" />
                </circle>
                <circle r="4" fill="#FFFFFF">
                  <animateMotion dur="0.75s" begin="0.25s" repeatCount="indefinite" path="M 115 85 L 520 85" />
                </circle>
              </>
            )}

            {/* Node 1: Receptor */}
            <g transform="translate(20, 42)">
              <rect
                width="125"
                height="86"
                rx="12"
                fill={selectedReceptor ? '#152B47' : '#0D192B'}
                stroke={selectedReceptor ? theme.primaryColor : '#334155'}
                strokeWidth="2"
              />
              <text x="62.5" y="34" textAnchor="middle" fill="#94A3B8" fontSize="12">
                1. 受器位置
              </text>
              <text x="62.5" y="60" textAnchor="middle" fill="#FFFFFF" fontSize="16" fontWeight="700">
                {selectedReceptor
                  ? RECEPTOR_OPTIONS.find((r) => r.id === selectedReceptor)?.name
                  : '待選擇'}
              </text>
            </g>

            {/* Node 2: Nervous System Center */}
            <g transform="translate(248, 38)">
              <rect
                width="144"
                height="94"
                rx="14"
                fill="#142640"
                stroke={pulseActive ? theme.primaryColor : '#475569'}
                strokeWidth={pulseActive ? '2.5' : '1.5'}
              />
              <text x="72" y="42" textAnchor="middle" fill="#5EEAD4" fontSize="13" fontWeight="600">
                神經系統整合
              </text>
              <text x="72" y="66" textAnchor="middle" fill="#CBD5E1" fontSize="12">
                神經元電訊號傳導
              </text>
            </g>

            {/* Node 3: Effector */}
            <g transform="translate(495, 42)">
              <rect
                width="125"
                height="86"
                rx="12"
                fill={selectedEffector ? '#152B47' : '#0D192B'}
                stroke={selectedEffector ? theme.secondaryColor : '#334155'}
                strokeWidth="2"
              />
              <text x="62.5" y="34" textAnchor="middle" fill="#94A3B8" fontSize="12">
                2. 反應動器
              </text>
              <text x="62.5" y="60" textAnchor="middle" fill="#FFFFFF" fontSize="14" fontWeight="700">
                {selectedEffector
                  ? EFFECTOR_OPTIONS.find((e) => e.id === selectedEffector)?.name
                  : '待選擇'}
              </text>
            </g>
          </svg>
        </div>

        {/* Feedback Box inside Arena */}
        <div className="mt-4 min-h-[84px] flex items-center">
          {feedback ? (
            <div
              className={`w-full rounded-xl p-4 border flex items-start justify-between gap-4 ${
                feedback.status === 'correct'
                  ? 'bg-emerald-950/60 border-emerald-500/50 text-emerald-100'
                  : 'bg-rose-950/60 border-rose-500/50 text-rose-100'
              }`}
            >
              <div className="flex items-start gap-3">
                {feedback.status === 'correct' ? (
                  <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
                ) : (
                  <XCircle className="w-5 h-5 text-rose-400 shrink-0 mt-0.5" />
                )}
                <div>
                  <div className="font-semibold text-sm mb-1">{feedback.message}</div>
                  <p className="text-xs text-slate-200 leading-relaxed">{feedback.detail}</p>
                </div>
              </div>
              <button
                onClick={handleNext}
                className="px-4 py-2 text-xs font-semibold bg-white text-slate-900 hover:bg-slate-100 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                {index + 1 >= STAGE1_SCENARIOS.length ? '查看結算' : '下一情境'}
              </button>
            </div>
          ) : (
            <div className="text-xs text-slate-400 flex items-center gap-2">
              <Zap className="w-4 h-4 text-teal-400 shrink-0" />
              <span>請在右側依序選出接受刺激的「受器」與產生反應的「動器」，再發射訊號！</span>
            </div>
          )}
        </div>
      </div>

      {/* Right Control Deck */}
      <div className="lg:col-span-5 bg-white border border-slate-200 rounded-2xl p-6 flex flex-col justify-between">
        <div className="space-y-6">
          {/* Step 1: Receptor Selection */}
          <div>
            <div className="flex items-baseline justify-between mb-3">
              <h4 className="text-sm font-bold text-slate-900">步驟一：選擇受器（接收刺激）</h4>
              <span className="text-xs text-slate-500">5 大感覺器官</span>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
              {RECEPTOR_OPTIONS.map((item) => {
                const isSelected = selectedReceptor === item.id;
                return (
                  <button
                    key={item.id}
                    disabled={!!feedback}
                    onClick={() => {
                      soundEngine.playClick();
                      setSelectedReceptor(item.id);
                    }}
                    className={`p-3 rounded-xl border text-left transition-all cursor-pointer disabled:opacity-60 ${
                      isSelected
                        ? 'border-teal-600 bg-teal-50 text-teal-950 ring-2 ring-teal-500/20'
                        : 'border-slate-200 hover:border-slate-300 bg-white text-slate-800'
                    }`}
                  >
                    <div className="font-bold text-base mb-0.5">{item.name}</div>
                    <div className="text-xs text-slate-500 leading-tight">{item.stimulus}</div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Step 2: Effector Selection */}
          <div>
            <div className="flex items-baseline justify-between mb-3">
              <h4 className="text-sm font-bold text-slate-900">步驟二：選擇動器（產生反應）</h4>
              <span className="text-xs text-slate-500">肌肉與腺體</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {EFFECTOR_OPTIONS.map((item) => {
                const isSelected = selectedEffector === item.id;
                return (
                  <button
                    key={item.id}
                    disabled={!!feedback}
                    onClick={() => {
                      soundEngine.playClick();
                      setSelectedEffector(item.id);
                    }}
                    className={`p-3 rounded-xl border text-left transition-all cursor-pointer disabled:opacity-60 ${
                      isSelected
                        ? 'border-teal-600 bg-teal-50 text-teal-950 ring-2 ring-teal-500/20'
                        : 'border-slate-200 hover:border-slate-300 bg-white text-slate-800'
                    }`}
                  >
                    <div className="font-semibold text-sm">{item.name}</div>
                    <div className="text-xs text-slate-500 mt-0.5">類型：{item.category}</div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Fire CTA */}
        <div className="pt-6 mt-6 border-t border-slate-100">
          <button
            onClick={handleSubmit}
            disabled={!selectedReceptor || !selectedEffector || !!feedback}
            className="w-full py-3 px-4 rounded-xl text-sm font-semibold text-white bg-teal-600 hover:bg-teal-700 disabled:bg-slate-200 disabled:text-slate-400 transition-colors inline-flex items-center justify-center gap-2 cursor-pointer disabled:cursor-not-allowed"
          >
            <Sparkles className="w-4 h-4" />
            發射神經訊號並驗證
          </button>
        </div>
      </div>
    </div>
  );
};
