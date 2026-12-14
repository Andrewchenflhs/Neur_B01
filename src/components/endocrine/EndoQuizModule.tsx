import React, { useMemo, useState } from 'react';
import {
  Award,
  BookOpen,
  CheckCircle2,
  Flame,
  Plus,
  RotateCcw,
  Sparkles,
  Trash2,
  Volume2,
  XCircle,
} from 'lucide-react';
import {
  EndoDiagramType,
  EndoQuizCategory,
  EndoQuizQuestion,
} from '../../types/endocrine';
import { soundEngine } from '../../utils/soundEngine';

interface Props {
  questions: EndoQuizQuestion[];
  wrongQuestionIds: string[];
  onAddCustomQuestion: (q: EndoQuizQuestion) => void;
  onDeleteCustomQuestion: (id: string) => void;
  onRecordAnswer: (questionId: string, isCorrect: boolean) => void;
  onQuizComplete: (correctCount: number, totalCount: number, earnedPoints: number) => void;
  onGoToShop: () => void;
}

type FilterMode =
  | 'quick10'
  | 'all'
  | 'wrong'
  | '同步演練'
  | '基礎養成'
  | '精熟挑戰'
  | '題組演練';

const OPTION_LETTERS = ['A', 'B', 'C', 'D'] as const;

function QuestionDiagram({ type }: { type: EndoDiagramType }) {
  if (type === 'glucose-flow') {
    return (
      <div className="bg-[#0B1526] rounded-xl p-4 my-3 border border-slate-800">
        <svg viewBox="0 0 460 110" className="w-full max-w-lg mx-auto h-auto">
          <defs>
            <marker id="arr-teal" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
              <path d="M 0 0 L 10 5 L 0 10 z" fill="#38BDF8" />
            </marker>
            <marker id="arr-amber" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
              <path d="M 0 0 L 10 5 L 0 10 z" fill="#F59E0B" />
            </marker>
          </defs>
          {/* Left Box: High Glucose */}
          <rect x="16" y="30" width="110" height="50" rx="10" fill="#7F1D1D" stroke="#F87171" strokeWidth="2" />
          <text x="71" y="59" textAnchor="middle" fill="#FFFFFF" fontSize="14" fontWeight="700">
            高血糖濃度
          </text>

          {/* Arrow 甲: High -> Normal */}
          <line x1="128" y1="55" x2="178" y2="55" stroke="#38BDF8" strokeWidth="3.5" markerEnd="url(#arr-teal)" />
          <circle cx="152" cy="34" r="13" fill="#0EA5E9" />
          <text x="152" y="39" textAnchor="middle" fill="#FFFFFF" fontSize="13" fontWeight="700">
            甲
          </text>

          {/* Center Circle: Normal */}
          <circle cx="230" cy="55" r="42" fill="#065F46" stroke="#34D399" strokeWidth="2.5" />
          <text x="230" y="51" textAnchor="middle" fill="#FFFFFF" fontSize="13" fontWeight="700">
            血糖濃度
          </text>
          <text x="230" y="69" textAnchor="middle" fill="#A7F3D0" fontSize="13" fontWeight="700">
            適中
          </text>

          {/* Arrow 乙: Low -> Normal */}
          <line x1="332" y1="55" x2="282" y2="55" stroke="#F59E0B" strokeWidth="3.5" markerEnd="url(#arr-amber)" />
          <circle cx="308" cy="34" r="13" fill="#F59E0B" />
          <text x="308" y="39" textAnchor="middle" fill="#0F172A" fontSize="13" fontWeight="700">
            乙
          </text>

          {/* Right Box: Low Glucose */}
          <rect x="334" y="30" width="110" height="50" rx="10" fill="#1E3A8A" stroke="#60A5FA" strokeWidth="2" />
          <text x="389" y="59" textAnchor="middle" fill="#FFFFFF" fontSize="14" fontWeight="700">
            低血糖濃度
          </text>
        </svg>
      </div>
    );
  }

  // Human body 4-gland diagrams (sync Q9-12 vs eval Q13)
  const isSync = type === 'body-4glands-sync';
  return (
    <div className="bg-[#0B1526] rounded-xl p-4 my-3 border border-slate-800 flex flex-col items-center">
      <div className="text-[11px] text-slate-400 mb-1">
        {isSync ? '人體內分泌腺示意圖（甲、乙、丙、丁）' : '人體內分泌腺示意圖（甲、乙、丙、丁）'}
      </div>
      <svg viewBox="0 0 280 260" className="w-full max-w-[260px] h-auto">
        {/* Silhouette */}
        <ellipse cx="140" cy="40" rx="24" ry="28" fill="#172A47" stroke="#475569" strokeWidth="1.8" />
        <rect x="129" y="67" width="22" height="22" rx="6" fill="#172A47" stroke="#475569" strokeWidth="1.8" />
        <path
          d="M 96 92 Q 140 84 184 92 L 194 150 L 176 226 Q 140 248 104 226 L 86 150 Z"
          fill="#172A47"
          stroke="#475569"
          strokeWidth="1.8"
        />
        {/* Kidneys */}
        <ellipse cx="118" cy="166" rx="9" ry="14" fill="#1E293B" stroke="#64748B" strokeWidth="1" />
        <ellipse cx="162" cy="166" rx="9" ry="14" fill="#1E293B" stroke="#64748B" strokeWidth="1" />

        {isSync ? (
          <>
            {/* 甲: Pituitary */}
            <circle cx="140" cy="42" r="5.5" fill="#A855F7" stroke="#FFF" strokeWidth="1.5" />
            <line x1="146" y1="42" x2="216" y2="34" stroke="#A855F7" strokeWidth="1.8" />
            <text x="224" y="38" fill="#E9D5FF" fontSize="14" fontWeight="700">甲</text>

            {/* 乙: Thyroid */}
            <ellipse cx="140" cy="82" rx="10" ry="6" fill="#F43F5E" stroke="#FFF" strokeWidth="1.2" />
            <line x1="150" y1="82" x2="216" y2="82" stroke="#F43F5E" strokeWidth="1.8" />
            <text x="224" y="86" fill="#FECDD3" fontSize="14" fontWeight="700">乙</text>

            {/* 丙: Adrenal */}
            <circle cx="162" cy="151" r="5.5" fill="#EF4444" stroke="#FFF" strokeWidth="1.5" />
            <line x1="168" y1="151" x2="216" y2="146" stroke="#EF4444" strokeWidth="1.8" />
            <text x="224" y="150" fill="#FCA5A5" fontSize="14" fontWeight="700">丙</text>

            {/* 丁: Islets / Pancreas */}
            <rect x="132" y="176" width="26" height="9" rx="4.5" fill="#10B981" stroke="#FFF" strokeWidth="1.2" />
            <line x1="158" y1="181" x2="216" y2="188" stroke="#10B981" strokeWidth="1.8" />
            <text x="224" y="192" fill="#A7F3D0" fontSize="14" fontWeight="700">丁</text>
          </>
        ) : (
          <>
            {/* Q13 diagram: 丙=Thyroid(left), 甲=Parathyroid(right), 乙=Adrenal(right), 丁=Islets(left) */}
            {/* Thyroid butterfly */}
            <ellipse cx="140" cy="82" rx="11" ry="6.5" fill="#F43F5E" stroke="#FFF" strokeWidth="1.2" />
            <line x1="129" y1="82" x2="64" y2="82" stroke="#F43F5E" strokeWidth="1.8" />
            <text x="46" y="86" fill="#FECDD3" fontSize="14" fontWeight="700">丙</text>

            {/* Parathyroid 4 tiny dots */}
            <circle cx="148" cy="79" r="2.6" fill="#F59E0B" />
            <circle cx="148" cy="85" r="2.6" fill="#F59E0B" />
            <line x1="151" y1="82" x2="216" y2="82" stroke="#F59E0B" strokeWidth="1.8" />
            <text x="224" y="86" fill="#FDE68A" fontSize="14" fontWeight="700">甲</text>

            {/* 乙: Adrenal above kidney */}
            <circle cx="162" cy="151" r="5.5" fill="#EF4444" stroke="#FFF" strokeWidth="1.5" />
            <line x1="168" y1="151" x2="216" y2="151" stroke="#EF4444" strokeWidth="1.8" />
            <text x="224" y="155" fill="#FCA5A5" fontSize="14" fontWeight="700">乙</text>

            {/* 丁: Pancreas/Islets */}
            <rect x="124" y="176" width="28" height="9" rx="4.5" fill="#10B981" stroke="#FFF" strokeWidth="1.2" />
            <line x1="124" y1="181" x2="64" y2="190" stroke="#10B981" strokeWidth="1.8" />
            <text x="46" y="194" fill="#A7F3D0" fontSize="14" fontWeight="700">丁</text>
          </>
        )}
      </svg>
    </div>
  );
}

export const EndoQuizModule: React.FC<Props> = ({
  questions,
  wrongQuestionIds,
  onAddCustomQuestion,
  onDeleteCustomQuestion,
  onRecordAnswer,
  onQuizComplete,
  onGoToShop,
}) => {
  const [view, setView] = useState<'setup' | 'playing' | 'summary' | 'manage'>('setup');
  const [filterMode, setFilterMode] = useState<FilterMode>('quick10');
  const [activeQuestions, setActiveQuestions] = useState<EndoQuizQuestion[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [answered, setAnswered] = useState(false);
  const [correctCount, setCorrectCount] = useState(0);
  const [streak, setStreak] = useState(0);
  const [earnedPoints, setEarnedPoints] = useState(0);
  const [answerHistory, setAnswerHistory] = useState<
    { question: EndoQuizQuestion; chosen: number; isCorrect: boolean }[]
  >([]);

  // Custom question form
  const [newQuestion, setNewQuestion] = useState('');
  const [newCategory, setNewCategory] = useState<EndoQuizCategory>('基礎養成');
  const [newTopic, setNewTopic] = useState<EndoQuizQuestion['topic']>('激素與系統比較');
  const [newOptions, setNewOptions] = useState<[string, string, string, string]>(['', '', '', '']);
  const [newCorrectIndex, setNewCorrectIndex] = useState(0);
  const [newExplanation, setNewExplanation] = useState('');
  const [formError, setFormError] = useState('');

  const filteredPool = useMemo(() => {
    if (filterMode === 'all' || filterMode === 'quick10') return questions;
    if (filterMode === 'wrong') return questions.filter((q) => wrongQuestionIds.includes(q.id));
    if (filterMode === '同步演練') {
      return questions.filter((q) => q.category === '同步演練 Lv.1' || q.category === '同步演練 Lv.2');
    }
    return questions.filter((q) => q.category === filterMode);
  }, [questions, filterMode, wrongQuestionIds]);

  const startQuiz = () => {
    if (filteredPool.length === 0) return;
    soundEngine.playClick();
    let list = [...filteredPool];
    if (filterMode === 'quick10') {
      list = list.sort(() => Math.random() - 0.5).slice(0, 10);
    }
    setActiveQuestions(list);
    setCurrentIndex(0);
    setSelectedOption(null);
    setAnswered(false);
    setCorrectCount(0);
    setStreak(0);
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
    onRecordAnswer(q.id, isCorrect);

    if (isCorrect) {
      const nextStreak = streak + 1;
      setStreak(nextStreak);
      setCorrectCount((prev) => prev + 1);
      setEarnedPoints((prev) => prev + 20);
      soundEngine.playRewardCoin();
      if (nextStreak >= 3 && nextStreak % 3 === 0) {
        setTimeout(() => soundEngine.playComboFanfare(nextStreak), 160);
      }
    } else {
      setStreak(0);
      soundEngine.playWrongBuzz();
    }

    setAnswerHistory((prev) => [...prev, { question: q, chosen: optionIdx, isCorrect }]);
  };

  const handleNextQuestion = () => {
    soundEngine.playClick();
    soundEngine.stopSpeech();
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
    const created: EndoQuizQuestion = {
      id: `endo-custom-${Date.now()}`,
      category: newCategory,
      topic: newTopic,
      question: newQuestion.trim(),
      options: [
        newOptions[0].trim(),
        newOptions[1].trim(),
        newOptions[2].trim(),
        newOptions[3].trim(),
      ],
      correctIndex: newCorrectIndex,
      explanation: newExplanation.trim() || '此題為自訂評量題目，請核對課本重點。',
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

  // VIEW 1: SETUP
  if (view === 'setup') {
    const filterButtons: { id: FilterMode; label: string; count: number }[] = [
      { id: 'quick10', label: '⚡ 快速隨機 10 題（推薦）', count: Math.min(10, questions.length) },
      { id: 'all', label: '全部題庫', count: questions.length },
      {
        id: '同步演練',
        label: '同步演練 Lv.1-2',
        count: questions.filter((q) => q.category.startsWith('同步演練')).length,
      },
      {
        id: '基礎養成',
        label: 'A 基礎養成',
        count: questions.filter((q) => q.category === '基礎養成').length,
      },
      {
        id: '精熟挑戰',
        label: 'B 精熟挑戰',
        count: questions.filter((q) => q.category === '精熟挑戰').length,
      },
      {
        id: '題組演練',
        label: 'C 閱讀題組',
        count: questions.filter((q) => q.category === '題組演練').length,
      },
      { id: 'wrong', label: '🎯 錯題特訓', count: wrongQuestionIds.length },
    ];

    return (
      <div className="max-w-4xl mx-auto space-y-6">
        <div className="bg-white border border-slate-200 rounded-2xl p-6 md:p-8">
          <div className="flex flex-wrap items-start justify-between gap-4 pb-6 border-b border-slate-100">
            <div>
              <p className="text-xs font-semibold text-rose-600 mb-1.5">
                第二部分 · 完整試題評量與記憶口訣解析
              </p>
              <h2 className="text-2xl font-bold text-slate-900 mb-2">
                4-2 內分泌系統 同步演練與成就評量（共 {questions.length} 題）
              </h2>
              <p className="text-sm text-slate-600 max-w-2xl">
                完整收錄教材同步演練、基礎養成、精熟挑戰（含看圖題）與糖尿病／強心針閱讀題組。每答對一題得{' '}
                <strong className="text-amber-700 font-mono">20 點</strong>，全對加贈{' '}
                <strong className="text-amber-700 font-mono">30 點</strong>，答錯自動收錄進「錯題特訓」並附上口訣解析！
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

          <div className="py-6 space-y-4">
            <div className="text-sm font-semibold text-slate-800">選擇練習模式與試題範圍</div>
            <div className="flex flex-wrap gap-2">
              {filterButtons.map((btn) => {
                const active = filterMode === btn.id;
                return (
                  <button
                    key={btn.id}
                    onClick={() => {
                      soundEngine.playClick();
                      setFilterMode(btn.id);
                    }}
                    className={`px-3.5 py-2 rounded-xl text-xs font-semibold border transition-all cursor-pointer ${
                      active
                        ? 'bg-rose-600 text-white border-rose-600 shadow-sm'
                        : 'bg-slate-50 text-slate-700 border-slate-200 hover:border-rose-300'
                    }`}
                  >
                    {btn.label} ({btn.count})
                  </button>
                );
              })}
            </div>
          </div>

          <div className="pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-4">
            <div className="text-xs text-slate-500">
              {filterMode === 'wrong' && wrongQuestionIds.length === 0
                ? '目前沒有錯題紀錄，太棒了！請選擇其他模式開始練習。'
                : `本次測驗將出題 ${filterMode === 'quick10' ? Math.min(10, filteredPool.length) : filteredPool.length} 題，每題皆附語音唸題與記憶口訣。`}
            </div>
            <button
              disabled={filteredPool.length === 0}
              onClick={startQuiz}
              className="px-6 py-3 rounded-xl text-sm font-bold text-white bg-rose-600 hover:bg-rose-700 disabled:bg-slate-300 disabled:cursor-not-allowed transition-colors cursor-pointer"
            >
              開始測驗挑戰 →
            </button>
          </div>
        </div>
      </div>
    );
  }

  // VIEW 2: PLAYING
  if (view === 'playing') {
    const q = activeQuestions[currentIndex];
    const progressPct = Math.round(((currentIndex + (answered ? 1 : 0)) / activeQuestions.length) * 100);

    return (
      <div className="max-w-3xl mx-auto space-y-5">
        {/* Progress Header */}
        <div className="bg-white border border-slate-200 rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="px-2.5 py-1 rounded-md bg-rose-50 text-rose-700 text-xs font-bold">
              {q.category}
            </span>
            <span className="text-xs font-mono text-slate-500">
              第 {currentIndex + 1} / {activeQuestions.length} 題
            </span>
          </div>
          <div className="flex items-center gap-4 text-xs font-mono">
            {streak >= 2 && (
              <span className="inline-flex items-center gap-1 text-orange-600 font-bold animate-pop-in">
                <Flame className="w-4 h-4" /> 連對 {streak} 題！
              </span>
            )}
            <span className="text-amber-700 font-bold">+{earnedPoints} 點</span>
            <button
              onClick={() => {
                soundEngine.stopSpeech();
                setView('setup');
              }}
              className="text-slate-400 hover:text-slate-700 cursor-pointer"
            >
              退出
            </button>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="h-2 bg-slate-200 rounded-full overflow-hidden">
          <div
            className="h-full bg-rose-500 transition-all duration-300"
            style={{ width: `${progressPct}%` }}
          />
        </div>

        {/* Question Card */}
        <div className="bg-white border border-slate-200 rounded-2xl p-6 md:p-8 space-y-5">
          {/* Optional Reading Passage */}
          {q.passageText && (
            <div className="rounded-xl bg-amber-50/70 border border-amber-200 p-4 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold text-amber-800 inline-flex items-center gap-1.5">
                  <BookOpen className="w-4 h-4" /> {q.passageTitle}
                </span>
                <button
                  onClick={() => soundEngine.speakText(q.passageText!)}
                  className="px-2.5 py-1 rounded-md bg-white border border-amber-200 text-[11px] font-semibold text-amber-800 hover:bg-amber-100 inline-flex items-center gap-1 cursor-pointer"
                >
                  <Volume2 className="w-3.5 h-3.5" /> 唸短文
                </button>
              </div>
              <p className="text-xs md:text-sm text-slate-700 leading-relaxed">{q.passageText}</p>
            </div>
          )}

          {/* Question Stem */}
          <div className="flex items-start justify-between gap-3">
            <h3 className="text-base md:text-lg font-bold text-slate-900 leading-relaxed">
              {q.question}
            </h3>
            <button
              onClick={() => soundEngine.speakText(q.question)}
              title="朗讀題目"
              className="p-2 rounded-lg bg-slate-100 hover:bg-rose-100 text-slate-600 hover:text-rose-700 shrink-0 cursor-pointer"
            >
              <Volume2 className="w-4 h-4" />
            </button>
          </div>

          {/* Optional Inline SVG Diagram */}
          {q.diagramType && <QuestionDiagram type={q.diagramType} />}

          {/* 4 Options */}
          <div className="space-y-3">
            {q.options.map((opt, idx) => {
              const isSelected = selectedOption === idx;
              const isCorrectOpt = idx === q.correctIndex;
              let btnStyle =
                'bg-white border-slate-200 hover:border-rose-400 hover:bg-rose-50/40 text-slate-800';
              if (answered) {
                if (isCorrectOpt) {
                  btnStyle = 'bg-emerald-50 border-emerald-500 text-emerald-950 font-semibold';
                } else if (isSelected && !isCorrectOpt) {
                  btnStyle = 'bg-rose-50 border-rose-500 text-rose-900 animate-shake-x';
                } else {
                  btnStyle = 'bg-slate-50 border-slate-200 text-slate-400 opacity-75';
                }
              }

              return (
                <button
                  key={idx}
                  disabled={answered}
                  onClick={() => handleChooseOption(idx)}
                  className={`w-full p-4 rounded-xl border-2 text-left transition-all flex items-center justify-between gap-3 cursor-pointer disabled:cursor-default ${btnStyle}`}
                >
                  <div className="flex items-center gap-3">
                    <span
                      className={`w-7 h-7 rounded-lg flex items-center justify-center text-xs font-mono font-bold shrink-0 ${
                        answered && isCorrectOpt
                          ? 'bg-emerald-500 text-white'
                          : answered && isSelected
                            ? 'bg-rose-500 text-white'
                            : 'bg-slate-100 text-slate-700'
                      }`}
                    >
                      {OPTION_LETTERS[idx]}
                    </span>
                    <span className="text-sm md:text-base">{opt}</span>
                  </div>
                  {answered && isCorrectOpt && <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />}
                  {answered && isSelected && !isCorrectOpt && (
                    <XCircle className="w-5 h-5 text-rose-600 shrink-0" />
                  )}
                </button>
              );
            })}
          </div>

          {/* Explanation & Mnemonic Box */}
          {answered && (
            <div
              className={`rounded-xl p-4 border space-y-2 animate-pop-in ${
                selectedOption === q.correctIndex
                  ? 'bg-emerald-50 border-emerald-200'
                  : 'bg-rose-50 border-rose-200'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span
                  className={`text-sm font-bold ${
                    selectedOption === q.correctIndex ? 'text-emerald-800' : 'text-rose-800'
                  }`}
                >
                  {selectedOption === q.correctIndex
                    ? '答對了！獲得 +20 獎勵點數！'
                    : `答錯囉！正確答案是 (${OPTION_LETTERS[q.correctIndex]})`}
                </span>
                <button
                  onClick={() =>
                    soundEngine.speakText(`${q.explanation}。${q.mnemonic ? `口訣：${q.mnemonic}` : ''}`)
                  }
                  className="px-2.5 py-1 rounded-md bg-white border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 inline-flex items-center gap-1 cursor-pointer"
                >
                  <Volume2 className="w-3.5 h-3.5" /> 唸解析
                </button>
              </div>
              <p className="text-xs md:text-sm text-slate-700 leading-relaxed">{q.explanation}</p>
              {q.mnemonic && (
                <div className="rounded-lg bg-[#0B1526] text-amber-200 px-3 py-2 text-xs font-semibold inline-flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                  <span>記憶口訣：{q.mnemonic}</span>
                </div>
              )}

              <div className="pt-2 flex justify-end">
                <button
                  onClick={handleNextQuestion}
                  className="px-5 py-2.5 rounded-xl text-xs font-bold text-white bg-slate-900 hover:bg-rose-600 transition-colors cursor-pointer"
                >
                  {currentIndex + 1 >= activeQuestions.length ? '查看成績結算 →' : '下一題 →'}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    );
  }

  // VIEW 3: SUMMARY
  if (view === 'summary') {
    const rate = Math.round((correctCount / Math.max(1, activeQuestions.length)) * 100);
    return (
      <div className="max-w-3xl mx-auto space-y-6">
        <div className="bg-white border border-slate-200 rounded-2xl p-8 text-center space-y-5 animate-pop-in">
          <div className="w-14 h-14 rounded-2xl bg-amber-100 text-amber-600 mx-auto flex items-center justify-center">
            <Award className="w-8 h-8" />
          </div>
          <div>
            <h2 className="text-2xl font-bold text-slate-900">測驗完成！</h2>
            <p className="text-sm text-slate-500 mt-1">
              答對 {correctCount} / {activeQuestions.length} 題（正確率 {rate}%）
            </p>
          </div>
          <div className="inline-block px-5 py-2.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-800 font-bold font-mono text-lg">
            本次共獲得 +{earnedPoints} 獎勵點數！
          </div>
          <div className="flex flex-wrap justify-center gap-3 pt-2">
            <button
              onClick={() => {
                soundEngine.playClick();
                setView('setup');
              }}
              className="px-5 py-2.5 rounded-xl text-xs font-semibold bg-slate-100 hover:bg-slate-200 text-slate-800 inline-flex items-center gap-1.5 cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" /> 返回選擇範圍
            </button>
            <button
              onClick={() => {
                soundEngine.playClick();
                onGoToShop();
              }}
              className="px-6 py-2.5 rounded-xl text-xs font-bold bg-rose-600 hover:bg-rose-700 text-white cursor-pointer"
            >
              去獎勵商店換道具 →
            </button>
          </div>
        </div>

        {/* Review Wrong Answers */}
        {answerHistory.some((h) => !h.isCorrect) && (
          <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
            <h3 className="text-base font-bold text-slate-900">本次答錯題目與口訣回顧</h3>
            <div className="space-y-3">
              {answerHistory
                .filter((h) => !h.isCorrect)
                .map((h, i) => (
                  <div key={i} className="rounded-xl bg-rose-50/60 border border-rose-200 p-4 space-y-1.5">
                    <div className="text-sm font-bold text-slate-900">{h.question.question}</div>
                    <div className="text-xs text-emerald-700 font-semibold">
                      正確答案：({OPTION_LETTERS[h.question.correctIndex]}){' '}
                      {h.question.options[h.question.correctIndex]}
                    </div>
                    <div className="text-xs text-slate-600">{h.question.explanation}</div>
                    {h.question.mnemonic && (
                      <div className="text-xs font-bold text-amber-800">口訣：{h.question.mnemonic}</div>
                    )}
                  </div>
                ))}
            </div>
          </div>
        )}
      </div>
    );
  }

  // VIEW 4: MANAGE CUSTOM QUESTIONS
  const customOnly = questions.filter((q) => q.isCustom);
  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-5">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl font-bold text-slate-900">新增／管理自訂題庫</h2>
            <p className="text-xs text-slate-500">老師或家長可隨時補充學校小考題目，儲存在本機瀏覽器中。</p>
          </div>
          <button
            onClick={() => setView('setup')}
            className="px-4 py-2 rounded-lg text-xs font-semibold bg-slate-100 hover:bg-slate-200 text-slate-700 cursor-pointer"
          >
            返回測驗設定
          </button>
        </div>

        <form onSubmit={handleCreateCustom} className="space-y-4 pt-2 border-t border-slate-100">
          {formError && <div className="text-xs text-rose-600 font-semibold">{formError}</div>}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <select
              value={newCategory}
              onChange={(e) => setNewCategory(e.target.value as EndoQuizCategory)}
              className="px-3 py-2 rounded-lg border border-slate-200 text-sm"
            >
              <option value="同步演練 Lv.1">同步演練 Lv.1</option>
              <option value="同步演練 Lv.2">同步演練 Lv.2</option>
              <option value="基礎養成">基礎養成</option>
              <option value="精熟挑戰">精熟挑戰</option>
            </select>
            <select
              value={newTopic}
              onChange={(e) => setNewTopic(e.target.value as EndoQuizQuestion['topic'])}
              className="px-3 py-2 rounded-lg border border-slate-200 text-sm"
            >
              <option value="激素與系統比較">激素與系統比較</option>
              <option value="腦垂腺與甲狀腺">腦垂腺與甲狀腺</option>
              <option value="副甲狀腺與腎上腺">副甲狀腺與腎上腺</option>
              <option value="胰島與血糖調節">胰島與血糖調節</option>
              <option value="性腺與綜合應用">性腺與綜合應用</option>
            </select>
          </div>
          <textarea
            value={newQuestion}
            onChange={(e) => setNewQuestion(e.target.value)}
            placeholder="輸入題目敘述..."
            rows={2}
            className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm"
          />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {OPTION_LETTERS.map((letter, idx) => (
              <div key={letter} className="flex items-center gap-2">
                <input
                  type="radio"
                  name="correctIdx"
                  checked={newCorrectIndex === idx}
                  onChange={() => setNewCorrectIndex(idx)}
                />
                <input
                  type="text"
                  value={newOptions[idx]}
                  onChange={(e) => {
                    const next = [...newOptions] as [string, string, string, string];
                    next[idx] = e.target.value;
                    setNewOptions(next);
                  }}
                  placeholder={`選項 (${letter})`}
                  className="flex-1 px-3 py-2 rounded-lg border border-slate-200 text-sm"
                />
              </div>
            ))}
          </div>
          <input
            type="text"
            value={newExplanation}
            onChange={(e) => setNewExplanation(e.target.value)}
            placeholder="解析與口訣（選填）"
            className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm"
          />
          <button
            type="submit"
            className="px-5 py-2.5 rounded-xl text-xs font-bold text-white bg-rose-600 hover:bg-rose-700 cursor-pointer"
          >
            加入測驗題庫
          </button>
        </form>

        {customOnly.length > 0 && (
          <div className="pt-4 border-t border-slate-100 space-y-2">
            <div className="text-sm font-bold text-slate-800">已新增的自訂題目 ({customOnly.length})</div>
            {customOnly.map((cq) => (
              <div
                key={cq.id}
                className="flex items-center justify-between gap-3 p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs"
              >
                <span className="font-medium text-slate-800">{cq.question}</span>
                <button
                  onClick={() => onDeleteCustomQuestion(cq.id)}
                  className="text-rose-600 hover:text-rose-800 p-1 cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
