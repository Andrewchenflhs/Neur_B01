import React, { useMemo, useState } from 'react';
import {
  Award,
  CheckCircle2,
  Plus,
  RotateCcw,
  Trash2,
  XCircle,
} from 'lucide-react';
import { QuizQuestion } from '../types/neuro';
import { soundEngine } from '../utils/soundEngine';

interface QuizModuleProps {
  questions: QuizQuestion[];
  onAddCustomQuestion: (q: QuizQuestion) => void;
  onDeleteCustomQuestion: (id: string) => void;
  onQuizComplete: (correctCount: number, totalCount: number, earnedPoints: number) => void;
  onGoToShop: () => void;
}

type FilterMode = 'all' | 'Lv.1 基本概念' | 'Lv.2 概念延伸';

const OPTION_LETTERS = ['A', 'B', 'C', 'D'] as const;

export const QuizModule: React.FC<QuizModuleProps> = ({
  questions,
  onAddCustomQuestion,
  onDeleteCustomQuestion,
  onQuizComplete,
  onGoToShop,
}) => {
  const [view, setView] = useState<'setup' | 'playing' | 'summary' | 'manage'>('setup');
  const [filterMode, setFilterMode] = useState<FilterMode>('all');
  const [activeQuestions, setActiveQuestions] = useState<QuizQuestion[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [answered, setAnswered] = useState(false);
  const [correctCount, setCorrectCount] = useState(0);
  const [earnedPoints, setEarnedPoints] = useState(0);
  const [answerHistory, setAnswerHistory] = useState<
    { question: QuizQuestion; chosen: number; isCorrect: boolean }[]
  >([]);

  // Custom question form state
  const [newQuestion, setNewQuestion] = useState('');
  const [newLevel, setNewLevel] = useState<'Lv.1 基本概念' | 'Lv.2 概念延伸'>('Lv.1 基本概念');
  const [newTopic, setNewTopic] = useState<QuizQuestion['topic']>('刺激與反應');
  const [newOptions, setNewOptions] = useState<[string, string, string, string]>(['', '', '', '']);
  const [newCorrectIndex, setNewCorrectIndex] = useState(0);
  const [newExplanation, setNewExplanation] = useState('');
  const [formError, setFormError] = useState('');

  const filteredPool = useMemo(() => {
    if (filterMode === 'all') return questions;
    return questions.filter((q) => q.level === filterMode);
  }, [questions, filterMode]);

  const startQuiz = () => {
    if (filteredPool.length === 0) return;
    soundEngine.playClick();
    setActiveQuestions(filteredPool);
    setCurrentIndex(0);
    setSelectedOption(null);
    setAnswered(false);
    setCorrectCount(0);
    setEarnedPoints(0);
    setAnswerHistory([]);
    setView('playing');
  };

  const handleChooseOption = (optionIdx: number) => {
    if (answered) return;
    const q = activeQuestions[currentIndex];
    const isCorrect = optionIdx === q.correctIndex;
    setSelectedOption(optionIdx);
    setAnswered(true);

    if (isCorrect) {
      setCorrectCount((prev) => prev + 1);
      setEarnedPoints((prev) => prev + 20);
      soundEngine.playRewardCoin();
    } else {
      soundEngine.playWrongBuzz();
    }

    setAnswerHistory((prev) => [...prev, { question: q, chosen: optionIdx, isCorrect }]);
  };

  const handleNextQuestion = () => {
    soundEngine.playClick();
    if (currentIndex + 1 >= activeQuestions.length) {
      const perfectBonus = correctCount === activeQuestions.length ? 30 : 0;
      const finalPoints = earnedPoints + perfectBonus;
      setEarnedPoints(finalPoints);
      setView('summary');
      soundEngine.playSuccessChime();
      onQuizComplete(correctCount, activeQuestions.length, finalPoints);
    } else {
      setCurrentIndex((prev) => prev + 1);
      setSelectedOption(null);
      setAnswered(false);
    }
  };

  const handleCreateCustom = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newQuestion.trim() || newOptions.some((o) => !o.trim())) {
      setFormError('請完整填寫題幹與四個選項 (A)~(D)。');
      return;
    }
    const created: QuizQuestion = {
      id: `custom-${Date.now()}`,
      level: newLevel,
      topic: newTopic,
      question: newQuestion.trim(),
      options: [
        newOptions[0].trim(),
        newOptions[1].trim(),
        newOptions[2].trim(),
        newOptions[3].trim(),
      ],
      correctIndex: newCorrectIndex,
      explanation: newExplanation.trim() || '此題為自訂評量題目，請核對正確答案與課本重點。',
      isCustom: true,
    };
    onAddCustomQuestion(created);
    soundEngine.playRewardCoin();
    setNewQuestion('');
    setNewOptions(['', '', '', '']);
    setNewCorrectIndex(0);
    setNewExplanation('');
    setFormError('');
  };

  // View 1: Quiz Mode Setup
  if (view === 'setup') {
    return (
      <div className="max-w-4xl mx-auto space-y-6">
        <div className="bg-white border border-slate-200 rounded-2xl p-6 md:p-8">
          <div className="flex flex-wrap items-start justify-between gap-4 pb-6 border-b border-slate-100">
            <div>
              <p className="text-xs font-semibold text-teal-700 mb-1.5">
                第二部分 · 課後評量測驗與獎勵系統
              </p>
              <h2 className="text-2xl font-bold text-slate-900 mb-2">
                4-1 神經系統 同步演練與課後測驗
              </h2>
              <p className="text-sm text-slate-600 max-w-2xl">
                透過傳統單選題檢驗學習成效。每答對一題可獲得{' '}
                <strong className="text-amber-700 font-mono">20 點</strong> 遊戲獎勵點數，全對另加贈{' '}
                <strong className="text-amber-700 font-mono">30 點</strong>，點數可直接至獎勵商店解鎖脈衝特效與道具！
              </p>
            </div>
            <button
              onClick={() => {
                soundEngine.playClick();
                setView('manage');
              }}
              className="px-4 py-2 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              新增／管理題庫
            </button>
          </div>

          {/* Filter Mode Selector */}
          <div className="py-6">
            <div className="text-sm font-semibold text-slate-800 mb-3">選擇測驗難度範圍</div>
            <div className="inline-flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-xl">
              {(['all', 'Lv.1 基本概念', 'Lv.2 概念延伸'] as FilterMode[]).map((mode) => {
                const count =
                  mode === 'all'
                    ? questions.length
                    : questions.filter((q) => q.level === mode).length;
                const active = filterMode === mode;
                return (
                  <button
                    key={mode}
                    onClick={() => {
                      soundEngine.playClick();
                      setFilterMode(mode);
                    }}
                    className={`px-4 py-2 text-sm font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      active
                        ? 'bg-white text-slate-900 shadow-sm'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {mode === 'all' ? '全部題目' : mode}（{count} 題）
                  </button>
                );
              })}
            </div>
          </div>

          {/* Summary Row + Start CTA */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-6 border-t border-slate-100">
            <div className="flex items-center gap-4 text-xs text-slate-500">
              <span>本次題數：{filteredPool.length} 題</span>
              <span aria-hidden="true">·</span>
              <span>答對獎勵：+20 點／題</span>
              <span aria-hidden="true">·</span>
              <span>滿分加贈：+30 點</span>
            </div>
            <button
              onClick={startQuiz}
              disabled={filteredPool.length === 0}
              className="px-6 py-3 rounded-xl text-sm font-semibold text-white bg-teal-600 hover:bg-teal-700 disabled:bg-slate-200 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              開始課後測驗
            </button>
          </div>
        </div>
      </div>
    );
  }

  // View 2: Manage / Add Custom Questions
  if (view === 'manage') {
    const customQuestions = questions.filter((q) => q.isCustom);
    return (
      <div className="max-w-4xl mx-auto space-y-6">
        <div className="bg-white border border-slate-200 rounded-2xl p-6 md:p-8">
          <div className="flex items-center justify-between pb-5 mb-6 border-b border-slate-100">
            <div>
              <h2 className="text-xl font-bold text-slate-900">新增自訂評量題目</h2>
              <p className="text-xs text-slate-500 mt-1">
                老師或學生可在此新增課外練習題，儲存後會立即加入課後測驗題庫。
              </p>
            </div>
            <button
              onClick={() => {
                soundEngine.playClick();
                setView('setup');
              }}
              className="px-4 py-2 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              返回測驗設定
            </button>
          </div>

          <form onSubmit={handleCreateCustom} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">難度分級</label>
                <select
                  value={newLevel}
                  onChange={(e) => setNewLevel(e.target.value as 'Lv.1 基本概念' | 'Lv.2 概念延伸')}
                  className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-300 bg-white focus:outline-none focus:ring-2 focus:ring-teal-500"
                >
                  <option value="Lv.1 基本概念">Lv.1 基本概念</option>
                  <option value="Lv.2 概念延伸">Lv.2 概念延伸</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">知識主題</label>
                <select
                  value={newTopic}
                  onChange={(e) => setNewTopic(e.target.value as QuizQuestion['topic'])}
                  className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-300 bg-white focus:outline-none focus:ring-2 focus:ring-teal-500"
                >
                  <option value="刺激與反應">刺激與反應</option>
                  <option value="神經元構造">神經元構造</option>
                  <option value="中樞神經">中樞神經</option>
                  <option value="周圍神經">周圍神經</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">題目內容</label>
              <textarea
                rows={2}
                value={newQuestion}
                onChange={(e) => setNewQuestion(e.target.value)}
                placeholder="例如：請問人體的腦神經共有幾對？"
                className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-teal-500"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {OPTION_LETTERS.map((letter, idx) => (
                <div key={letter}>
                  <label className="flex items-center justify-between text-xs font-semibold text-slate-700 mb-1">
                    <span>選項 ({letter})</span>
                    <label className="inline-flex items-center gap-1.5 font-normal text-teal-700 cursor-pointer">
                      <input
                        type="radio"
                        name="correctIdx"
                        checked={newCorrectIndex === idx}
                        onChange={() => setNewCorrectIndex(idx)}
                      />
                      設為正解
                    </label>
                  </label>
                  <input
                    type="text"
                    value={newOptions[idx]}
                    onChange={(e) => {
                      const next: [string, string, string, string] = [...newOptions];
                      next[idx] = e.target.value;
                      setNewOptions(next);
                    }}
                    placeholder={`輸入選項 (${letter}) 內容`}
                    className="w-full px-3.5 py-2 text-sm rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-teal-500"
                  />
                </div>
              ))}
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">解析說明（選填）</label>
              <input
                type="text"
                value={newExplanation}
                onChange={(e) => setNewExplanation(e.target.value)}
                placeholder="輸入答題後顯示的觀念解析..."
                className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-teal-500"
              />
            </div>

            {formError && <p className="text-xs font-medium text-rose-600">{formError}</p>}

            <button
              type="submit"
              className="px-5 py-2.5 rounded-lg text-sm font-semibold text-white bg-teal-600 hover:bg-teal-700 transition-colors cursor-pointer"
            >
              加入測驗題庫
            </button>
          </form>

          {customQuestions.length > 0 && (
            <div className="mt-8 pt-6 border-t border-slate-100">
              <h3 className="text-sm font-bold text-slate-900 mb-3">
                已新增的自訂題目（{customQuestions.length} 題）
              </h3>
              <div className="space-y-2.5">
                {customQuestions.map((cq) => (
                  <div
                    key={cq.id}
                    className="p-3.5 rounded-xl border border-slate-200 flex items-center justify-between gap-4"
                  >
                    <div>
                      <div className="text-xs text-slate-500 mb-0.5">
                        {cq.level} · {cq.topic} · 正解 ({OPTION_LETTERS[cq.correctIndex]})
                      </div>
                      <div className="text-sm font-medium text-slate-900">{cq.question}</div>
                    </div>
                    <button
                      onClick={() => onDeleteCustomQuestion(cq.id)}
                      className="p-2 text-slate-400 hover:text-rose-600 transition-colors cursor-pointer"
                      aria-label="刪除此題"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    );
  }

  // View 3: Summary Report
  if (view === 'summary') {
    const accuracy = Math.round((correctCount / Math.max(1, activeQuestions.length)) * 100);
    return (
      <div className="max-w-4xl mx-auto space-y-6">
        <div className="bg-white border border-slate-200 rounded-2xl p-8 text-center">
          <p className="text-xs font-semibold text-teal-700 mb-2">課後評量結算報告</p>
          <h2 className="text-2xl font-bold text-slate-900 mb-2">
            {accuracy >= 90 ? '神經系統知識大師！' : accuracy >= 70 ? '表現優異，觀念穩固！' : '繼續加油，再複習一次圖鑑吧！'}
          </h2>
          <p className="text-sm text-slate-600 mb-6">
            獎勵點數已自動存入你的實驗室帳戶，可前往獎勵商店解鎖酷炫脈衝特效。
          </p>

          <div className="grid grid-cols-3 gap-4 py-5 border-y border-slate-100 mb-8 max-w-xl mx-auto">
            <div>
              <div className="text-xs text-slate-500 mb-1">答對題數</div>
              <div className="text-2xl font-bold font-mono tabular-nums text-slate-900">
                {correctCount} / {activeQuestions.length}
              </div>
            </div>
            <div>
              <div className="text-xs text-slate-500 mb-1">正確率</div>
              <div className="text-2xl font-bold font-mono tabular-nums text-teal-700">{accuracy}%</div>
            </div>
            <div>
              <div className="text-xs text-slate-500 mb-1">獲得獎勵點數</div>
              <div className="text-2xl font-bold font-mono tabular-nums text-amber-600">
                +{earnedPoints}
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3">
            <button
              onClick={() => {
                soundEngine.playClick();
                setView('setup');
              }}
              className="px-5 py-2.5 text-sm font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors inline-flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              再次測驗
            </button>
            <button
              onClick={onGoToShop}
              className="px-6 py-2.5 text-sm font-semibold text-white bg-amber-600 hover:bg-amber-700 rounded-lg transition-colors inline-flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Award className="w-4 h-4" />
              前往獎勵商店兌換特效
            </button>
          </div>
        </div>

        {/* Review Wrong / All Answers */}
        <div className="bg-white border border-slate-200 rounded-2xl p-6">
          <h3 className="text-base font-bold text-slate-900 mb-4">作答詳解回顧</h3>
          <div className="divide-y divide-slate-100">
            {answerHistory.map((item, idx) => (
              <div key={item.question.id} className="py-4 first:pt-0 last:pb-0">
                <div className="flex items-start justify-between gap-4 mb-1.5">
                  <div className="text-sm font-semibold text-slate-900">
                    {idx + 1}. {item.question.question}
                  </div>
                  <span
                    className={`text-xs font-semibold whitespace-nowrap shrink-0 inline-flex items-center gap-1 ${
                      item.isCorrect ? 'text-emerald-700' : 'text-rose-600'
                    }`}
                  >
                    {item.isCorrect ? (
                      <>
                        <CheckCircle2 className="w-4 h-4" /> 答對
                      </>
                    ) : (
                      <>
                        <XCircle className="w-4 h-4" /> 答錯
                      </>
                    )}
                  </span>
                </div>
                <div className="text-xs text-slate-500 mb-1.5">
                  你的作答：({OPTION_LETTERS[item.chosen]}) {item.question.options[item.chosen]}
                  {!item.isCorrect && (
                    <span className="text-emerald-700 font-semibold ml-3">
                      正確答案：({OPTION_LETTERS[item.question.correctIndex]}){' '}
                      {item.question.options[item.question.correctIndex]}
                    </span>
                  )}
                </div>
                <p className="text-xs text-slate-600 leading-relaxed">{item.question.explanation}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  // View 4: Active Traditional Quiz Question
  const currentQ = activeQuestions[currentIndex];
  const progressPercent = Math.round(((currentIndex + (answered ? 1 : 0)) / activeQuestions.length) * 100);

  return (
    <div className="max-w-3xl mx-auto">
      <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
        {/* Progress Bar */}
        <div className="h-1.5 bg-slate-100 w-full">
          <div
            className="h-full bg-teal-600 transition-all duration-300"
            style={{ width: `${progressPercent}%` }}
          />
        </div>

        <div className="p-6 md:p-8">
          {/* Metadata Row (Zero-Pill clean text with typographic separators) */}
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 mb-5">
            <div className="flex items-center gap-2">
              <span className="font-mono tabular-nums font-semibold text-slate-800">
                第 {currentIndex + 1} / {activeQuestions.length} 題
              </span>
              <span aria-hidden="true">·</span>
              <span>{currentQ.level}</span>
              <span aria-hidden="true">·</span>
              <span>{currentQ.topic}</span>
            </div>
            <div className="font-mono tabular-nums font-semibold text-amber-700">
              本場累計點數 +{earnedPoints}
            </div>
          </div>

          {/* Question Stem */}
          <h3 className="text-lg md:text-xl font-bold text-slate-900 leading-relaxed mb-6">
            {currentQ.question}
          </h3>

          {/* Options (A)-(D) */}
          <div className="space-y-3">
            {currentQ.options.map((opt, idx) => {
              const isSelected = selectedOption === idx;
              const isCorrectChoice = idx === currentQ.correctIndex;

              let styleClass =
                'border-slate-200 bg-white hover:border-teal-500 hover:bg-teal-50/40 text-slate-800';
              if (answered) {
                if (isCorrectChoice) {
                  styleClass = 'border-emerald-500 bg-emerald-50 text-emerald-950';
                } else if (isSelected && !isCorrectChoice) {
                  styleClass = 'border-rose-400 bg-rose-50 text-rose-950';
                } else {
                  styleClass = 'border-slate-200 bg-slate-50/60 text-slate-400';
                }
              }

              return (
                <button
                  key={idx}
                  disabled={answered}
                  onClick={() => handleChooseOption(idx)}
                  className={`w-full p-4 rounded-xl border text-left transition-all flex items-center justify-between gap-4 cursor-pointer disabled:cursor-default ${styleClass}`}
                >
                  <div className="flex items-center gap-3.5">
                    <span className="w-7 h-7 rounded-lg bg-slate-100 text-slate-700 font-mono text-xs font-bold inline-flex items-center justify-center shrink-0">
                      {OPTION_LETTERS[idx]}
                    </span>
                    <span className="text-sm md:text-base font-medium">{opt}</span>
                  </div>
                  {answered && isCorrectChoice && (
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 whitespace-nowrap shrink-0">
                      <CheckCircle2 className="w-4 h-4" /> 正確答案
                    </span>
                  )}
                  {answered && isSelected && !isCorrectChoice && (
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-rose-600 whitespace-nowrap shrink-0">
                      <XCircle className="w-4 h-4" /> 作答錯誤
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {/* Instant Explanation + Next Button */}
          {answered && (
            <div className="mt-6 pt-6 border-t border-slate-100">
              <div
                className={`p-4 rounded-xl border mb-4 ${
                  selectedOption === currentQ.correctIndex
                    ? 'bg-emerald-50/70 border-emerald-200'
                    : 'bg-slate-50 border-slate-200'
                }`}
              >
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-sm font-bold text-slate-900">
                    {selectedOption === currentQ.correctIndex
                      ? '答對了！獲得 +20 獎勵點數'
                      : '觀念解析'}
                  </span>
                </div>
                <p className="text-sm text-slate-700 leading-relaxed">{currentQ.explanation}</p>
              </div>
              <div className="flex justify-end">
                <button
                  onClick={handleNextQuestion}
                  className="px-6 py-2.5 rounded-lg text-sm font-semibold text-white bg-slate-900 hover:bg-slate-800 transition-colors cursor-pointer whitespace-nowrap shrink-0"
                >
                  {currentIndex + 1 >= activeQuestions.length ? '完成測驗並領取點數' : '下一題'}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
