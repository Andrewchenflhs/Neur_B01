import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Home,
  Play,
  Volume2,
  VolumeX,
} from 'lucide-react';
import {
  ENDO_QUIZ_QUESTIONS,
  ENDO_STAGE_META,
  ENDO_THEMES,
} from '../../data/endocrineData';
import {
  EndoActiveSection,
  EndoPlayerProgress,
  EndoQuizQuestion,
  EndoStageId,
  EndoThemeId,
} from '../../types/endocrine';
import { soundEngine } from '../../utils/soundEngine';
import { EndoStage1HormoneLock } from './games/EndoStage1HormoneLock';
import { EndoStage2GlandRadar } from './games/EndoStage2GlandRadar';
import { EndoStage3HomeostasisLab } from './games/EndoStage3HomeostasisLab';
import { EndoStage4ClinicDiagnosis } from './games/EndoStage4ClinicDiagnosis';
import { EndoKnowledgeAtlas } from './EndoKnowledgeAtlas';
import { EndoQuizModule } from './EndoQuizModule';
import { EndoRewardShop } from './EndoRewardShop';

export const ENDO_STORAGE_PROGRESS_KEY = 'endopulse_progress_v1';
const ENDO_STORAGE_CUSTOM_Q_KEY = 'endopulse_custom_questions_v1';

export const INITIAL_ENDO_PROGRESS: EndoPlayerProgress = {
  points: 50,
  totalEarnedPoints: 50,
  stages: {
    1: { completed: false, bestScore: 0, stars: 0 },
    2: { completed: false, bestScore: 0, stars: 0 },
    3: { completed: false, bestScore: 0, stars: 0 },
    4: { completed: false, bestScore: 0, stars: 0 },
  },
  unlockedThemes: ['rose-hormone'],
  activeTheme: 'rose-hormone',
  unlockedPowerUps: [],
  quizzesCompleted: 0,
  totalCorrectAnswers: 0,
  masteredFlashcards: [],
  wrongQuestionIds: [],
};

export function loadEndoProgress(): EndoPlayerProgress {
  try {
    const raw = localStorage.getItem(ENDO_STORAGE_PROGRESS_KEY);
    if (!raw) return INITIAL_ENDO_PROGRESS;
    const parsed = JSON.parse(raw) as Partial<EndoPlayerProgress>;
    return {
      ...INITIAL_ENDO_PROGRESS,
      ...parsed,
      stages: {
        ...INITIAL_ENDO_PROGRESS.stages,
        ...(parsed.stages || {}),
      },
      masteredFlashcards: Array.isArray(parsed.masteredFlashcards) ? parsed.masteredFlashcards : [],
      wrongQuestionIds: Array.isArray(parsed.wrongQuestionIds) ? parsed.wrongQuestionIds : [],
    };
  } catch {
    return INITIAL_ENDO_PROGRESS;
  }
}

function loadEndoCustomQuestions(): EndoQuizQuestion[] {
  try {
    const raw = localStorage.getItem(ENDO_STORAGE_CUSTOM_Q_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

interface EndocrineUnitProps {
  onGoHome: () => void;
}

export const EndocrineUnit: React.FC<EndocrineUnitProps> = ({ onGoHome }) => {
  const [section, setSection] = useState<EndoActiveSection>('game');
  const [activeStage, setActiveStage] = useState<EndoStageId | null>(null);
  const [progress, setProgress] = useState<EndoPlayerProgress>(loadEndoProgress);
  const [customQuestions, setCustomQuestions] = useState<EndoQuizQuestion[]>(loadEndoCustomQuestions);
  const [muted, setMuted] = useState(soundEngine.isMuted());
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(ENDO_STORAGE_PROGRESS_KEY, JSON.stringify(progress));
    } catch {
      // ignore
    }
  }, [progress]);

  useEffect(() => {
    try {
      localStorage.setItem(ENDO_STORAGE_CUSTOM_Q_KEY, JSON.stringify(customQuestions));
    } catch {
      // ignore
    }
  }, [customQuestions]);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => {
      setToast((curr) => (curr === msg ? null : curr));
    }, 3200);
  };

  const toggleMute = () => {
    const next = !muted;
    setMuted(next);
    soundEngine.setMuted(next);
    if (next) soundEngine.stopSpeech();
    if (!next) soundEngine.playClick();
  };

  const activeThemeObj = useMemo(
    () => ENDO_THEMES.find((t) => t.id === progress.activeTheme) || ENDO_THEMES[0],
    [progress.activeTheme]
  );

  const allQuestions = useMemo(
    () => [...ENDO_QUIZ_QUESTIONS, ...customQuestions],
    [customQuestions]
  );

  const completedStagesCount = useMemo(
    () => Object.values(progress.stages).filter((s) => s.completed).length,
    [progress.stages]
  );

  const totalStars = useMemo(
    () => Object.values(progress.stages).reduce((acc, s) => acc + s.stars, 0),
    [progress.stages]
  );

  const playerTitle = useMemo(() => {
    if (completedStagesCount === 4 && progress.quizzesCompleted >= 1) return '內分泌大師';
    if (completedStagesCount >= 3) return '荷爾蒙指揮官';
    if (completedStagesCount >= 1) return '腺體特攻員';
    return '見習平衡師';
  }, [completedStagesCount, progress.quizzesCompleted]);

  const handleStageComplete = (
    stageId: EndoStageId,
    score: number,
    stars: number,
    earnedPoints: number
  ) => {
    setProgress((prev) => {
      const prevRec = prev.stages[stageId];
      return {
        ...prev,
        points: prev.points + earnedPoints,
        totalEarnedPoints: prev.totalEarnedPoints + earnedPoints,
        stages: {
          ...prev.stages,
          [stageId]: {
            completed: true,
            bestScore: Math.max(prevRec.bestScore, score),
            stars: Math.max(prevRec.stars, stars),
          },
        },
      };
    });
    showToast(`內分泌關卡 0${stageId} 通關！獲得 +${earnedPoints} 獎勵點數`);
  };

  const handleRecordAnswer = (questionId: string, isCorrect: boolean) => {
    setProgress((prev) => {
      const exists = prev.wrongQuestionIds.includes(questionId);
      if (isCorrect && exists) {
        return {
          ...prev,
          wrongQuestionIds: prev.wrongQuestionIds.filter((id) => id !== questionId),
        };
      }
      if (!isCorrect && !exists) {
        return {
          ...prev,
          wrongQuestionIds: [...prev.wrongQuestionIds, questionId],
        };
      }
      return prev;
    });
  };

  const handleQuizComplete = (correctCount: number, _total: number, earnedPoints: number) => {
    setProgress((prev) => ({
      ...prev,
      points: prev.points + earnedPoints,
      totalEarnedPoints: prev.totalEarnedPoints + earnedPoints,
      quizzesCompleted: prev.quizzesCompleted + 1,
      totalCorrectAnswers: prev.totalCorrectAnswers + correctCount,
    }));
    showToast(`4-2 測驗完成！獲得 +${earnedPoints} 獎勵點數`);
  };

  const handleUnlockTheme = (themeId: EndoThemeId, cost: number) => {
    setProgress((prev) => {
      if (prev.points < cost || prev.unlockedThemes.includes(themeId)) return prev;
      return {
        ...prev,
        points: prev.points - cost,
        unlockedThemes: [...prev.unlockedThemes, themeId],
        activeTheme: themeId,
      };
    });
    const name = ENDO_THEMES.find((t) => t.id === themeId)?.name || '新主題';
    showToast(`已解鎖並套用「${name}」荷爾蒙光效！`);
  };

  const handleEquipTheme = (themeId: EndoThemeId) => {
    setProgress((prev) => ({ ...prev, activeTheme: themeId }));
    const name = ENDO_THEMES.find((t) => t.id === themeId)?.name || '新主題';
    showToast(`已切換為「${name}」特效`);
  };

  const handleUnlockPowerUp = (id: string, cost: number) => {
    setProgress((prev) => {
      if (prev.points < cost || prev.unlockedPowerUps.includes(id)) return prev;
      return {
        ...prev,
        points: prev.points - cost,
        unlockedPowerUps: [...prev.unlockedPowerUps, id],
      };
    });
    showToast('已解鎖內分泌輔助道具，闖關立即生效！');
  };

  const handleToggleMastered = (cardId: string) => {
    setProgress((prev) => {
      const has = prev.masteredFlashcards.includes(cardId);
      return {
        ...prev,
        masteredFlashcards: has
          ? prev.masteredFlashcards.filter((id) => id !== cardId)
          : [...prev.masteredFlashcards, cardId],
      };
    });
  };

  const handleNavClick = (target: EndoActiveSection) => {
    soundEngine.playClick();
    soundEngine.stopSpeech();
    setSection(target);
    if (target !== 'game') setActiveStage(null);
  };

  const hasMnemonicLens = progress.unlockedPowerUps.includes('mnemonic-lens');
  const hasComboShield = progress.unlockedPowerUps.includes('combo-shield');
  const hasPointCatalyst = progress.unlockedPowerUps.includes('point-catalyst');

  const nextRecommendedStage: EndoStageId = useMemo(() => {
    const order: EndoStageId[] = [1, 2, 3, 4];
    return order.find((id) => !progress.stages[id].completed) || 1;
  }, [progress.stages]);

  return (
    <div className="min-h-screen flex flex-col bg-[#F6F8FB] lab-grid-bg text-slate-900">
      {/* Header */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur border-b border-slate-200">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 shrink-0">
            <button
              onClick={() => {
                soundEngine.playClick();
                soundEngine.stopSpeech();
                onGoHome();
              }}
              className="px-2.5 py-1.5 rounded-lg text-xs font-semibold text-slate-600 hover:text-slate-900 bg-slate-100 hover:bg-slate-200 inline-flex items-center gap-1 transition-colors cursor-pointer"
              title="返回單元選擇首頁"
            >
              <Home className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">首頁</span>
            </button>
            <button
              onClick={() => {
                soundEngine.playClick();
                setSection('game');
                setActiveStage(null);
              }}
              className="text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap cursor-pointer"
            >
              荷爾蒙特攻隊實驗室
            </button>
          </div>

          <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-600">
            {(
              [
                { id: 'game', label: '互動闖關' },
                { id: 'quiz', label: '題庫測驗' },
                { id: 'atlas', label: '知識圖鑑與口訣' },
                { id: 'shop', label: '獎勵商店' },
              ] as const
            ).map((navItem) => {
              const isActive = section === navItem.id;
              return (
                <button
                  key={navItem.id}
                  onClick={() => handleNavClick(navItem.id)}
                  className={`py-1 border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    isActive
                      ? 'border-rose-600 text-slate-950 font-semibold'
                      : 'border-transparent hover:text-slate-900 hover:border-slate-300'
                  }`}
                >
                  {navItem.label}
                </button>
              );
            })}
          </nav>

          <div className="shrink-0">
            <button
              onClick={() => {
                soundEngine.playClick();
                if (section === 'quiz') {
                  setSection('game');
                  setActiveStage(nextRecommendedStage);
                } else {
                  setSection('quiz');
                  setActiveStage(null);
                }
              }}
              className="px-4 py-2 text-xs font-semibold text-white bg-rose-600 hover:bg-rose-700 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {section === 'quiz' ? '進入互動關卡' : '開始 31 題測驗'}
            </button>
          </div>
        </div>

        {/* Mobile Nav */}
        <div className="md:hidden border-t border-slate-100 px-4 py-2 flex items-center justify-around text-xs font-medium text-slate-600 bg-white">
          {(
            [
              { id: 'game', label: '互動闖關' },
              { id: 'quiz', label: '題庫測驗' },
              { id: 'atlas', label: '圖鑑口訣' },
              { id: 'shop', label: '獎勵商店' },
            ] as const
          ).map((navItem) => (
            <button
              key={navItem.id}
              onClick={() => handleNavClick(navItem.id)}
              className={`px-2 py-1 whitespace-nowrap shrink-0 ${
                section === navItem.id ? 'text-rose-600 font-bold' : ''
              }`}
            >
              {navItem.label}
            </button>
          ))}
        </div>
      </header>

      {/* Status Strip */}
      <div className="border-b border-slate-200/70 bg-white/70">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-2.5 flex flex-wrap items-center justify-between gap-4 text-xs text-slate-600">
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="font-semibold text-slate-900">稱號：{playerTitle}</span>
            <span aria-hidden="true" className="text-slate-300">·</span>
            <span className="font-mono tabular-nums font-semibold text-amber-700">
              獎勵點數 {progress.points} 點
            </span>
            <span aria-hidden="true" className="text-slate-300">·</span>
            <span className="font-mono tabular-nums">
              闖關進度 {completedStagesCount}/4（{totalStars}/12 ★）
            </span>
            <span aria-hidden="true" className="text-slate-300 hidden sm:inline">·</span>
            <span className="hidden sm:inline">特效主題：{activeThemeObj.name}</span>
          </div>

          <button
            onClick={toggleMute}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 hover:text-slate-900 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {muted ? <VolumeX className="w-4 h-4 text-slate-400" /> : <Volume2 className="w-4 h-4 text-rose-600" />}
            <span>{muted ? '音效已靜音' : '音效與語音已開啟'}</span>
          </button>
        </div>
      </div>

      {/* Main Content */}
      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-8">
        {section === 'game' && (
          <>
            {activeStage !== null ? (
              <div className="space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div className="flex items-center gap-4">
                    <button
                      onClick={() => {
                        soundEngine.playClick();
                        soundEngine.stopSpeech();
                        setActiveStage(null);
                      }}
                      className="px-3.5 py-2 rounded-lg text-xs font-semibold text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 transition-colors inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <ArrowLeft className="w-3.5 h-3.5" />
                      返回關卡列表
                    </button>
                    <div>
                      <div className="text-xs text-slate-500">
                        {ENDO_STAGE_META[activeStage - 1].chapter} · {ENDO_STAGE_META[activeStage - 1].knowledgeTag}
                      </div>
                      <h1 className="text-xl font-bold text-slate-900">
                        {ENDO_STAGE_META[activeStage - 1].title}
                      </h1>
                    </div>
                  </div>
                </div>

                {activeStage === 1 && (
                  <EndoStage1HormoneLock
                    theme={activeThemeObj}
                    hasComboShield={hasComboShield}
                    hasPointCatalyst={hasPointCatalyst}
                    hasMnemonicLens={hasMnemonicLens}
                    onStageComplete={(score, stars, pts) => handleStageComplete(1, score, stars, pts)}
                    onBackToMap={() => setActiveStage(null)}
                  />
                )}
                {activeStage === 2 && (
                  <EndoStage2GlandRadar
                    theme={activeThemeObj}
                    hasComboShield={hasComboShield}
                    hasPointCatalyst={hasPointCatalyst}
                    hasMnemonicLens={hasMnemonicLens}
                    onStageComplete={(score, stars, pts) => handleStageComplete(2, score, stars, pts)}
                    onBackToMap={() => setActiveStage(null)}
                  />
                )}
                {activeStage === 3 && (
                  <EndoStage3HomeostasisLab
                    theme={activeThemeObj}
                    hasComboShield={hasComboShield}
                    hasPointCatalyst={hasPointCatalyst}
                    hasMnemonicLens={hasMnemonicLens}
                    onStageComplete={(score, stars, pts) => handleStageComplete(3, score, stars, pts)}
                    onBackToMap={() => setActiveStage(null)}
                  />
                )}
                {activeStage === 4 && (
                  <EndoStage4ClinicDiagnosis
                    theme={activeThemeObj}
                    hasComboShield={hasComboShield}
                    hasPointCatalyst={hasPointCatalyst}
                    hasMnemonicLens={hasMnemonicLens}
                    onStageComplete={(score, stars, pts) => handleStageComplete(4, score, stars, pts)}
                    onBackToMap={() => setActiveStage(null)}
                  />
                )}
              </div>
            ) : (
              <div className="space-y-8">
                {/* Hero Banner */}
                <section className="bg-[#0B1526] text-white rounded-2xl p-6 md:p-10 arena-grid-bg border border-slate-800 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
                  <div className="lg:col-span-7 space-y-4">
                    <p className="text-xs font-semibold text-rose-300">
                      國中自然科學 4-2 內分泌系統 · 聲光口訣互動闖關
                    </p>
                    <h1 className="text-3xl md:text-4xl font-bold tracking-tight text-white leading-tight">
                      不用死背！用血流光效、雷達掃描與順口溜記牢所有荷爾蒙
                    </h1>
                    <p className="text-sm md:text-base text-slate-300 max-w-xl leading-relaxed">
                      專為圖像與聽覺記憶打造！透過四大聲光遊戲操作專一性開鎖、掃描六大內分泌腺、拯救血糖心跳警報與急診室診斷，再搭配 31 題完整題庫與語音口訣，段考輕鬆拿高分。
                    </p>
                    <div className="pt-2 flex flex-wrap items-center gap-3">
                      <button
                        onClick={() => {
                          soundEngine.playHormoneFlow();
                          setActiveStage(nextRecommendedStage);
                        }}
                        className="px-6 py-3 rounded-xl text-sm font-semibold text-white bg-rose-500 hover:bg-rose-400 transition-colors inline-flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        <Play className="w-4 h-4 fill-current" />
                        開始關卡 0{nextRecommendedStage}：{ENDO_STAGE_META[nextRecommendedStage - 1].title}
                      </button>
                      <button
                        onClick={() => handleNavClick('atlas')}
                        className="px-5 py-3 rounded-xl text-sm font-semibold text-amber-200 bg-slate-800 hover:bg-slate-700 border border-slate-700 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        先聽記憶口訣翻牌卡
                      </button>
                    </div>
                  </div>

                  {/* Animated Bloodstream Hormone Hero SVG */}
                  <div className="lg:col-span-5 bg-[#111F36] border border-slate-800 rounded-xl p-5">
                    <svg viewBox="0 0 380 200" className="w-full h-auto" role="img" aria-label="內分泌血液運輸激素示意動畫">
                      <defs>
                        <filter id="endo-hero-glow" x="-30%" y="-30%" width="160%" height="160%">
                          <feGaussianBlur stdDeviation="3.5" result="blur" />
                          <feComposite in="SourceGraphic" in2="blur" operator="over" />
                        </filter>
                      </defs>

                      {/* Blood vessel curve */}
                      <path
                        d="M 24 64 C 110 64, 110 132, 200 132 C 280 132, 280 68, 358 68"
                        fill="none"
                        stroke="#7F1D1D"
                        strokeWidth="26"
                        strokeLinecap="round"
                      />
                      <path
                        d="M 24 64 C 110 64, 110 132, 200 132 C 280 132, 280 68, 358 68"
                        fill="none"
                        stroke={activeThemeObj.primaryColor}
                        strokeWidth="4"
                        strokeDasharray="10 8"
                        className="animate-dash-flow"
                      />

                      {/* Animated Hormone Particles */}
                      <circle r="7" fill={activeThemeObj.particleColor} filter="url(#endo-hero-glow)">
                        <animateMotion
                          dur="2.4s"
                          repeatCount="indefinite"
                          path="M 24 64 C 110 64, 110 132, 200 132 C 280 132, 280 68, 358 68"
                        />
                      </circle>
                      <circle r="5.5" fill="#FDE047" filter="url(#endo-hero-glow)">
                        <animateMotion
                          dur="2.4s"
                          begin="1.1s"
                          repeatCount="indefinite"
                          path="M 24 64 C 110 64, 110 132, 200 132 C 280 132, 280 68, 358 68"
                        />
                      </circle>

                      {/* Gland A */}
                      <circle cx="48" cy="30" r="16" fill="#311B47" stroke="#A855F7" strokeWidth="2.2" />
                      <text x="48" y="34" textAnchor="middle" fill="#E9D5FF" fontSize="10" fontWeight="700">
                        內分泌腺
                      </text>

                      {/* Target Cell */}
                      <rect x="292" y="106" width="70" height="40" rx="10" fill="#13312B" stroke="#10B981" strokeWidth="2.2" />
                      <text x="327" y="129" textAnchor="middle" fill="#A7F3D0" fontSize="11" fontWeight="700">
                        目標細胞
                      </text>

                      <text x="165" y="176" textAnchor="middle" fill="#CBD5E1" fontSize="11.5" fontWeight="600">
                        激素經由血液運送・具專一性・緩慢廣泛持久
                      </text>
                    </svg>
                    <div className="mt-2 pt-3 border-t border-slate-800 flex items-center justify-between text-xs text-slate-400">
                      <span>套用特效：{activeThemeObj.name}</span>
                      <span className="font-mono tabular-nums text-rose-300">血液荷爾蒙傳輸中</span>
                    </div>
                  </div>
                </section>

                {/* 4 Stage Cards */}
                <section>
                  <div className="flex flex-wrap items-baseline justify-between gap-2 mb-4">
                    <h2 className="text-xl font-bold text-slate-900">第一部分 · 四大聲光互動記憶關卡</h2>
                    <p className="text-xs text-slate-500">
                      每關皆附語音唸題、即時聲光回饋與記憶口訣，重複遊玩可累積獎勵點數
                    </p>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    {ENDO_STAGE_META.map((stage) => {
                      const rec = progress.stages[stage.id];
                      return (
                        <div
                          key={stage.id}
                          className="bg-white border border-slate-200 rounded-2xl p-6 flex flex-col justify-between gap-5 hover:border-rose-400 transition-colors"
                        >
                          <div>
                            <div className="flex items-center justify-between gap-3 text-xs text-slate-500 mb-2">
                              <span>
                                {stage.chapter} · {stage.knowledgeTag}
                              </span>
                              {rec.completed && (
                                <span className="inline-flex items-center gap-1 font-semibold text-emerald-700 whitespace-nowrap shrink-0">
                                  <CheckCircle2 className="w-3.5 h-3.5" /> 已通關
                                </span>
                              )}
                            </div>
                            <h3 className="text-lg font-bold text-slate-900 mb-1.5">{stage.title}</h3>
                            <p className="text-sm text-slate-600">{stage.subtitle}</p>
                          </div>

                          <div className="pt-4 border-t border-slate-100 flex items-center justify-between gap-4">
                            <div className="flex items-center gap-3 text-xs text-slate-500">
                              <span className="text-amber-500 tracking-wider" aria-label={`獲得 ${rec.stars} 顆星`}>
                                {'★'.repeat(rec.stars)}
                                <span className="text-slate-200">{'★'.repeat(3 - rec.stars)}</span>
                              </span>
                              <span aria-hidden="true">·</span>
                              <span className="font-mono tabular-nums">最高 {rec.bestScore} 分</span>
                            </div>

                            <button
                              onClick={() => {
                                soundEngine.playClick();
                                setActiveStage(stage.id);
                              }}
                              className="px-4 py-2 rounded-lg text-xs font-semibold text-white bg-slate-900 hover:bg-rose-600 transition-colors inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
                            >
                              {rec.completed ? '再次挑戰' : '開始闖關'}
                              <ArrowRight className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </section>
              </div>
            )}
          </>
        )}

        {section === 'quiz' && (
          <EndoQuizModule
            questions={allQuestions}
            wrongQuestionIds={progress.wrongQuestionIds}
            onAddCustomQuestion={(q) => {
              setCustomQuestions((prev) => [...prev, q]);
              showToast('已成功新增自訂題目至 4-2 測驗題庫！');
            }}
            onDeleteCustomQuestion={(id) => {
              setCustomQuestions((prev) => prev.filter((q) => q.id !== id));
              showToast('已移除自訂題目');
            }}
            onRecordAnswer={handleRecordAnswer}
            onQuizComplete={handleQuizComplete}
            onGoToShop={() => handleNavClick('shop')}
          />
        )}

        {section === 'atlas' && (
          <EndoKnowledgeAtlas
            masteredFlashcards={progress.masteredFlashcards}
            onToggleMastered={handleToggleMastered}
            onGoToQuiz={() => handleNavClick('quiz')}
          />
        )}

        {section === 'shop' && (
          <EndoRewardShop
            progress={progress}
            onUnlockTheme={handleUnlockTheme}
            onEquipTheme={handleEquipTheme}
            onUnlockPowerUp={handleUnlockPowerUp}
            onGoToQuiz={() => handleNavClick('quiz')}
          />
        )}
      </main>

      <footer className="border-t border-slate-200 bg-white mt-auto">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-5 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-500">
          <span>荷爾蒙特攻隊實驗室 · 國中自然 4-2 內分泌系統互動學習平台</span>
          <span>學習進度、錯題紀錄與獎勵點數已自動儲存在本機瀏覽器</span>
        </div>
      </footer>

      {toast && (
        <div
          role="status"
          className="fixed bottom-6 right-6 z-50 bg-slate-900 text-white px-5 py-3 rounded-xl shadow-lg border border-slate-700 text-sm font-medium animate-float-up pointer-events-none"
        >
          {toast}
        </div>
      )}
    </div>
  );
};
