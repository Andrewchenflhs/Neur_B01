import React, { useState } from 'react';
import { ArrowRight, CheckCircle2, RotateCcw, Shield, XCircle } from 'lucide-react';
import { STAGE3_MISSIONS } from '../../data/curriculumData';
import { BrainRegionId, PulseTheme } from '../../types/neuro';
import { soundEngine } from '../../utils/soundEngine';

interface Stage3Props {
  theme: PulseTheme;
  hasComboShield: boolean;
  hasSpeedBooster: boolean;
  onStageComplete: (score: number, stars: number, earnedPoints: number) => void;
  onBackToMap: () => void;
}

const REGIONS: { id: BrainRegionId; name: string; role: string; location: string }[] = [
  { id: 'left-cerebrum', name: '大腦左半球', role: '意識中樞 · 控制右半身與語言思考', location: '顱腔左側' },
  { id: 'right-cerebrum', name: '大腦右半球', role: '意識中樞 · 控制左半身與感覺運動', location: '顱腔右側' },
  { id: 'cerebellum', name: '小腦', role: '平衡中樞 · 肌肉協調與平衡', location: '大腦下後方' },
  { id: 'brainstem', name: '腦幹', role: '生命中樞 · 心跳、呼吸、血壓', location: '大腦下方、小腦前方' },
  { id: 'spinal-cord', name: '脊髓', role: '四肢反射中樞 · 上下傳導訊息', location: '腦幹下方、背側中央（脊椎保護）' },
];

export const Stage3CentralCommand: React.FC<Stage3Props> = ({
  theme,
  hasComboShield,
  hasSpeedBooster,
  onStageComplete,
  onBackToMap,
}) => {
  const [missionIdx, setMissionIdx] = useState(0);
  const [score, setScore] = useState(0);
  const [combo, setCombo] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [shieldAvailable, setShieldAvailable] = useState(hasComboShield);
  const [hoveredRegion, setHoveredRegion] = useState<BrainRegionId | null>(null);
  const [selectedRegion, setSelectedRegion] = useState<BrainRegionId | null>(null);
  const [feedback, setFeedback] = useState<{
    correct: boolean;
    title: string;
    detail: string;
  } | null>(null);
  const [finished, setFinished] = useState(false);

  const mission = STAGE3_MISSIONS[missionIdx];

  const handleSelectRegion = (regionId: BrainRegionId) => {
    if (feedback) return;
    setSelectedRegion(regionId);
    const isCorrect = regionId === mission.targetRegion;

    if (isCorrect) {
      const nextCombo = combo + 1;
      const gained = 120 + nextCombo * 25;
      setCombo(nextCombo);
      setScore((prev) => prev + gained);
      setCorrectCount((prev) => prev + 1);
      soundEngine.playImpulseZap();
      setTimeout(() => soundEngine.playSynapsePop(nextCombo), 110);
      setFeedback({
        correct: true,
        title: `指揮指令正確！+${gained} 分`,
        detail: mission.explanation,
      });
    } else {
      soundEngine.playWrongBuzz();
      if (shieldAvailable && combo > 0) {
        setShieldAvailable(false);
        setFeedback({
          correct: false,
          title: '髓鞘護盾保護了連擊數！請核對正確中樞',
          detail: mission.explanation,
        });
      } else {
        setCombo(0);
        setFeedback({
          correct: false,
          title: '中樞部位判斷錯誤',
          detail: mission.explanation,
        });
      }
    }
  };

  const handleNext = () => {
    soundEngine.playClick();
    setFeedback(null);
    setSelectedRegion(null);
    if (missionIdx + 1 >= STAGE3_MISSIONS.length) {
      setFinished(true);
      const stars = correctCount >= 6 ? 3 : correctCount >= 4 ? 2 : 1;
      const basePoints = 25 + correctCount * 6;
      const earnedPoints = hasSpeedBooster ? Math.round(basePoints * 1.25) : basePoints;
      soundEngine.playSuccessChime();
      onStageComplete(score, stars, earnedPoints);
    } else {
      setMissionIdx((prev) => prev + 1);
    }
  };

  const handleRestart = () => {
    soundEngine.playClick();
    setMissionIdx(0);
    setScore(0);
    setCombo(0);
    setCorrectCount(0);
    setShieldAvailable(hasComboShield);
    setSelectedRegion(null);
    setFeedback(null);
    setFinished(false);
  };

  const getRegionFill = (id: BrainRegionId) => {
    if (feedback && id === mission.targetRegion) return '#10B981';
    if (feedback && selectedRegion === id && !feedback.correct) return '#F43F5E';
    if (hoveredRegion === id) return theme.primaryColor;
    if (id === 'left-cerebrum') return '#1E3A5F';
    if (id === 'right-cerebrum') return '#1A3454';
    if (id === 'cerebellum') return '#233856';
    if (id === 'brainstem') return '#2B3E5C';
    return '#1E293B';
  };

  if (finished) {
    const stars = correctCount >= 6 ? 3 : correctCount >= 4 ? 2 : 1;
    const basePoints = 25 + correctCount * 6;
    const earnedPoints = hasSpeedBooster ? Math.round(basePoints * 1.25) : basePoints;

    return (
      <div className="bg-white border border-slate-200 rounded-2xl p-8 max-w-2xl mx-auto text-center">
        <p className="text-sm font-medium text-teal-700 mb-2">關卡 03 通關結算</p>
        <h2 className="text-2xl font-bold text-slate-900 mb-3">中樞神經指揮部調度完成</h2>
        <p className="text-slate-600 mb-6">
          你已掌握大腦左右半球交叉控制、小腦平衡協調、腦幹生命中樞以及脊髓反射中樞的關鍵分工！
        </p>

        <div className="grid grid-cols-3 gap-4 mb-8 py-5 border-y border-slate-100">
          <div>
            <div className="text-xs text-slate-500 mb-1">調度正確率</div>
            <div className="text-2xl font-bold font-mono tabular-nums text-slate-900">
              {correctCount} / {STAGE3_MISSIONS.length}
            </div>
          </div>
          <div>
            <div className="text-xs text-slate-500 mb-1">指揮總分</div>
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
      {/* Left: Interactive Anatomical Brain & Spinal Cord Diagram */}
      <div className="lg:col-span-7 bg-[#0B1526] text-white rounded-2xl p-6 arena-grid-bg border border-slate-800 flex flex-col justify-between">
        <div className="flex items-center justify-between text-xs text-slate-300 pb-4 border-b border-slate-800/80">
          <div className="flex items-center gap-3 font-mono tabular-nums">
            <span>任務 {missionIdx + 1} / {STAGE3_MISSIONS.length}</span>
            <span aria-hidden="true" className="text-slate-600">·</span>
            <span>得分 {score}</span>
            <span aria-hidden="true" className="text-slate-600">·</span>
            <span className="text-amber-400">連擊 x{combo}</span>
          </div>
          {shieldAvailable && (
            <span className="inline-flex items-center gap-1.5 text-teal-300">
              <Shield className="w-3.5 h-3.5" />
              護盾就緒
            </span>
          )}
        </div>

        {/* Interactive SVG Brain & Spinal Cord */}
        <div className="my-4 flex flex-col items-center">
          <svg
            viewBox="0 0 540 360"
            className="w-full max-w-[520px] h-auto select-none"
            role="img"
            aria-label="中樞神經系統互動解剖圖"
          >
            {/* Skull outline reference */}
            <path
              d="M 110 175 C 102 68, 200 26, 270 26 C 340 26, 438 68, 430 175 C 424 235, 380 262, 330 272"
              fill="none"
              stroke="rgba(148, 163, 184, 0.22)"
              strokeWidth="2"
              strokeDasharray="5 5"
            />
            <text x="435" y="54" fill="#64748B" fontSize="11">
              頭骨保護
            </text>

            {/* Left Cerebrum (大腦左半球) */}
            <g
              className="cursor-pointer transition-opacity"
              onMouseEnter={() => setHoveredRegion('left-cerebrum')}
              onMouseLeave={() => setHoveredRegion(null)}
              onClick={() => handleSelectRegion('left-cerebrum')}
            >
              <path
                d="M 266 44 C 185 44, 128 96, 132 162 C 135 204, 174 224, 218 214 C 242 208, 258 195, 266 184 Z"
                fill={getRegionFill('left-cerebrum')}
                stroke={hoveredRegion === 'left-cerebrum' ? '#5EEAD4' : '#64748B'}
                strokeWidth="2.5"
              />
              <text x="195" y="128" textAnchor="middle" fill="#FFFFFF" fontSize="14" fontWeight="700">
                大腦左半球
              </text>
              <text x="195" y="148" textAnchor="middle" fill="#CBD5E1" fontSize="11">
                控右半身 · 語言思考
              </text>
            </g>

            {/* Right Cerebrum (大腦右半球) */}
            <g
              className="cursor-pointer transition-opacity"
              onMouseEnter={() => setHoveredRegion('right-cerebrum')}
              onMouseLeave={() => setHoveredRegion(null)}
              onClick={() => handleSelectRegion('right-cerebrum')}
            >
              <path
                d="M 274 44 C 355 44, 412 96, 408 162 C 405 204, 366 224, 322 214 C 298 208, 282 195, 274 184 Z"
                fill={getRegionFill('right-cerebrum')}
                stroke={hoveredRegion === 'right-cerebrum' ? '#5EEAD4' : '#64748B'}
                strokeWidth="2.5"
              />
              <text x="345" y="128" textAnchor="middle" fill="#FFFFFF" fontSize="14" fontWeight="700">
                大腦右半球
              </text>
              <text x="345" y="148" textAnchor="middle" fill="#CBD5E1" fontSize="11">
                控左半身 · 感覺運動
              </text>
            </g>

            {/* Cerebellum (小腦 - lower back of cerebrum) */}
            <g
              className="cursor-pointer"
              onMouseEnter={() => setHoveredRegion('cerebellum')}
              onMouseLeave={() => setHoveredRegion(null)}
              onClick={() => handleSelectRegion('cerebellum')}
            >
              <ellipse
                cx="350"
                cy="238"
                rx="54"
                ry="32"
                fill={getRegionFill('cerebellum')}
                stroke={hoveredRegion === 'cerebellum' ? '#5EEAD4' : '#64748B'}
                strokeWidth="2.5"
              />
              <text x="350" y="236" textAnchor="middle" fill="#FFFFFF" fontSize="14" fontWeight="700">
                小腦
              </text>
              <text x="350" y="253" textAnchor="middle" fill="#CBD5E1" fontSize="11">
                平衡中樞
              </text>
            </g>

            {/* Brainstem (腦幹 - below cerebrum, front of cerebellum) */}
            <g
              className="cursor-pointer"
              onMouseEnter={() => setHoveredRegion('brainstem')}
              onMouseLeave={() => setHoveredRegion(null)}
              onClick={() => handleSelectRegion('brainstem')}
            >
              <path
                d="M 244 195 L 296 195 L 290 278 L 250 278 Z"
                fill={getRegionFill('brainstem')}
                stroke={hoveredRegion === 'brainstem' ? '#5EEAD4' : '#64748B'}
                strokeWidth="2.5"
              />
              <text x="270" y="235" textAnchor="middle" fill="#FFFFFF" fontSize="13" fontWeight="700">
                腦幹
              </text>
              <text x="270" y="253" textAnchor="middle" fill="#CBD5E1" fontSize="10.5">
                生命中樞
              </text>
            </g>

            {/* Spinal Cord (脊髓 - below brainstem) */}
            <g
              className="cursor-pointer"
              onMouseEnter={() => setHoveredRegion('spinal-cord')}
              onMouseLeave={() => setHoveredRegion(null)}
              onClick={() => handleSelectRegion('spinal-cord')}
            >
              <rect
                x="252"
                y="282"
                width="36"
                height="68"
                rx="10"
                fill={getRegionFill('spinal-cord')}
                stroke={hoveredRegion === 'spinal-cord' ? '#5EEAD4' : '#64748B'}
                strokeWidth="2.5"
              />
              {/* Spinal nerves branches */}
              <line x1="252" y1="300" x2="215" y2="306" stroke="#475569" strokeWidth="2" />
              <line x1="288" y1="300" x2="325" y2="306" stroke="#475569" strokeWidth="2" />
              <line x1="252" y1="326" x2="215" y2="334" stroke="#475569" strokeWidth="2" />
              <line x1="288" y1="326" x2="325" y2="334" stroke="#475569" strokeWidth="2" />
              <text x="150" y="320" textAnchor="middle" fill="#E2E8F0" fontSize="13" fontWeight="700">
                脊髓（脊椎保護）
              </text>
              <text x="150" y="337" textAnchor="middle" fill="#94A3B8" fontSize="11">
                四肢反射中樞
              </text>
            </g>

            {/* Pulse ring effect on correct selection */}
            {feedback?.correct && (
              <circle
                cx={
                  mission.targetRegion === 'left-cerebrum'
                    ? 195
                    : mission.targetRegion === 'right-cerebrum'
                      ? 345
                      : mission.targetRegion === 'cerebellum'
                        ? 350
                        : mission.targetRegion === 'brainstem'
                          ? 270
                          : 270
                }
                cy={
                  mission.targetRegion === 'left-cerebrum' || mission.targetRegion === 'right-cerebrum'
                    ? 135
                    : mission.targetRegion === 'cerebellum'
                      ? 238
                      : mission.targetRegion === 'brainstem'
                        ? 238
                        : 316
                }
                r="38"
                fill="none"
                stroke="#34D399"
                strokeWidth="3"
                className="animate-pulse-ring"
              />
            )}
          </svg>
        </div>

        <p className="text-xs text-slate-400 text-center">
          直接點擊解剖圖上的中樞部位，或點選右側指揮清單發布命令
        </p>
      </div>

      {/* Right: Mission Briefing & Command Buttons */}
      <div className="lg:col-span-5 bg-white border border-slate-200 rounded-2xl p-6 flex flex-col justify-between">
        <div>
          <div className="text-xs font-semibold text-teal-700 mb-2">生理調度情境</div>
          <h3 className="text-lg font-bold text-slate-900 leading-snug mb-2">
            {mission.situation}
          </h3>
          <p className="text-xs text-slate-500 mb-6">{mission.clue}</p>

          <div className="space-y-2.5">
            {REGIONS.map((region) => {
              const isTarget = feedback && region.id === mission.targetRegion;
              const isWrongSelected = feedback && selectedRegion === region.id && !feedback.correct;

              return (
                <button
                  key={region.id}
                  disabled={!!feedback}
                  onMouseEnter={() => setHoveredRegion(region.id)}
                  onMouseLeave={() => setHoveredRegion(null)}
                  onClick={() => handleSelectRegion(region.id)}
                  className={`w-full p-3.5 rounded-xl border text-left transition-all cursor-pointer disabled:cursor-default flex items-center justify-between gap-3 ${
                    isTarget
                      ? 'border-emerald-500 bg-emerald-50 text-emerald-950'
                      : isWrongSelected
                        ? 'border-rose-400 bg-rose-50 text-rose-950'
                        : 'border-slate-200 hover:border-teal-500 hover:bg-teal-50/40 bg-white text-slate-800'
                  }`}
                >
                  <div>
                    <div className="font-bold text-sm">{region.name}</div>
                    <div className="text-xs text-slate-500 mt-0.5">{region.location}</div>
                  </div>
                  <span className="text-xs font-medium text-slate-400 whitespace-nowrap shrink-0">
                    指派中樞
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Feedback / Next Step */}
        <div className="mt-6 pt-5 border-t border-slate-100 min-h-[104px] flex items-center">
          {feedback ? (
            <div
              className={`w-full rounded-xl p-4 border ${
                feedback.correct
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-950'
                  : 'bg-rose-50 border-rose-200 text-rose-950'
              }`}
            >
              <div className="flex items-start gap-2.5 mb-2">
                {feedback.correct ? (
                  <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                ) : (
                  <XCircle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
                )}
                <div className="text-sm font-bold">{feedback.title}</div>
              </div>
              <p className="text-xs text-slate-700 leading-relaxed mb-3">{feedback.detail}</p>
              <button
                onClick={handleNext}
                className="w-full py-2.5 px-4 rounded-lg text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 transition-colors cursor-pointer"
              >
                {missionIdx + 1 >= STAGE3_MISSIONS.length ? '查看關卡結算' : '執行下一個任務'}
              </button>
            </div>
          ) : (
            <p className="text-xs text-slate-500 leading-relaxed">
              提示：中樞神經包含「腦」與「脊髓」，皆由骨骼保護。作答時請留意大腦的左右半球交叉控制特性！
            </p>
          )}
        </div>
      </div>
    </div>
  );
};
