import React, { useMemo, useState } from 'react';
import {
  Activity,
  ArrowRight,
  Brain,
  Sparkles,
  Volume2,
  VolumeX,
  Zap,
} from 'lucide-react';
import { loadEndoProgress } from './endocrine/EndocrineUnit';
import { soundEngine } from '../utils/soundEngine';

interface HomePortalProps {
  onEnterNervous: () => void;
  onEnterEndocrine: () => void;
}

function readNeuroSummary() {
  try {
    const raw = localStorage.getItem('neuropulse_progress_v1');
    if (!raw) return { completed: 0, stars: 0, points: 40 };
    const parsed = JSON.parse(raw);
    const stages = parsed.stages || {};
    const vals = Object.values(stages) as { completed?: boolean; stars?: number }[];
    return {
      completed: vals.filter((s) => s?.completed).length,
      stars: vals.reduce((acc, s) => acc + (s?.stars || 0), 0),
      points: typeof parsed.points === 'number' ? parsed.points : 40,
    };
  } catch {
    return { completed: 0, stars: 0, points: 40 };
  }
}

export const HomePortal: React.FC<HomePortalProps> = ({
  onEnterNervous,
  onEnterEndocrine,
}) => {
  const [muted, setMuted] = useState(soundEngine.isMuted());
  const [compareFocus, setCompareFocus] = useState<'both' | 'nervous' | 'endocrine'>('both');

  const neuroSummary = useMemo(() => readNeuroSummary(), []);
  const endoSummary = useMemo(() => {
    const p = loadEndoProgress();
    const vals = Object.values(p.stages);
    return {
      completed: vals.filter((s) => s.completed).length,
      stars: vals.reduce((acc, s) => acc + s.stars, 0),
      points: p.points,
    };
  }, []);

  const toggleMute = () => {
    const next = !muted;
    setMuted(next);
    soundEngine.setMuted(next);
    if (next) soundEngine.stopSpeech();
    if (!next) soundEngine.playClick();
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F6F8FB] lab-grid-bg text-slate-900">
      {/* Top Portal Header */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur border-b border-slate-200">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <span className="w-8 h-8 rounded-xl bg-slate-900 text-white flex items-center justify-center">
              <Sparkles className="w-4 h-4 text-teal-300" />
            </span>
            <div>
              <div className="text-base font-bold tracking-tight text-slate-900 leading-none">
                國一生物・生理協調互動實驗室
              </div>
              <div className="text-[11px] text-slate-500 mt-0.5">
                第四章 生物體的協調作用（4-1 神經系統 ＆ 4-2 內分泌系統）
              </div>
            </div>
          </div>

          <button
            onClick={toggleMute}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-xs font-medium text-slate-700 transition-colors cursor-pointer"
          >
            {muted ? <VolumeX className="w-4 h-4 text-slate-400" /> : <Volume2 className="w-4 h-4 text-teal-600" />}
            <span>{muted ? '音效靜音' : '聲光音效開啟'}</span>
          </button>
        </div>
      </header>

      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-8 md:py-10 space-y-8">
        {/* Hero Welcome Banner */}
        <section className="bg-[#0B1526] text-white rounded-3xl p-6 md:p-10 arena-grid-bg border border-slate-800 relative overflow-hidden">
          <div className="max-w-3xl space-y-3 relative z-10">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-white/10 text-teal-300 border border-white/10">
              <Zap className="w-3.5 h-3.5" /> 聲光互動遊戲 × 圖像口訣 × 隨堂題庫
            </span>
            <h1 className="text-3xl md:text-4xl font-bold tracking-tight leading-tight">
              選擇今天要挑戰的生物協調單元！
            </h1>
            <p className="text-sm md:text-base text-slate-300 leading-relaxed">
              人體的生理反應由「神經系統」與「內分泌系統」聯手指揮。請點選下方任一實驗室進入互動闖關與題庫測驗，透過電訊號、血液光效、語音口訣與獎勵點數輕鬆記住全部重點！
            </p>
          </div>
        </section>

        {/* Two Primary Unit Entry Cards */}
        <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Card 1: 4-1 Nervous System */}
          <div className="group bg-white border-2 border-slate-200 hover:border-teal-500 rounded-3xl p-6 md:p-7 flex flex-col justify-between gap-6 transition-all shadow-sm hover:shadow-lg">
            <div className="space-y-5">
              <div className="flex items-start justify-between gap-3">
                <div className="space-y-1">
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold bg-teal-50 text-teal-700 border border-teal-200">
                    <Brain className="w-3.5 h-3.5" /> 單元 4-1
                  </span>
                  <h2 className="text-2xl font-bold text-slate-900 pt-1">神經系統練習</h2>
                  <p className="text-xs font-semibold text-teal-700">神經脈衝實驗室 · 快速・局部・短暫</p>
                </div>
                <div className="text-right text-xs font-mono text-slate-500">
                  <div className="text-amber-600 font-bold">{neuroSummary.points} 點</div>
                  <div>{neuroSummary.completed}/4 關・{neuroSummary.stars}/12 ★</div>
                </div>
              </div>

              {/* Mini Animated Neuron Banner */}
              <div className="bg-[#0B1526] rounded-2xl p-4 border border-slate-800">
                <svg viewBox="0 0 360 96" className="w-full h-auto" aria-label="神經系統電訊號示意">
                  <path d="M 20 30 Q 52 40 72 48" stroke="#334155" strokeWidth="2.5" fill="none" />
                  <path d="M 16 48 L 68 48" stroke="#334155" strokeWidth="3" fill="none" />
                  <path d="M 22 68 Q 52 56 72 48" stroke="#334155" strokeWidth="2.5" fill="none" />
                  <path
                    d="M 102 48 L 320 48"
                    stroke="#14B8A6"
                    strokeWidth="4"
                    strokeDasharray="10 8"
                    className="animate-dash-flow"
                  />
                  <rect x="136" y="38" width="38" height="20" rx="8" fill="#182E4D" stroke="#334155" />
                  <rect x="192" y="38" width="38" height="20" rx="8" fill="#182E4D" stroke="#334155" />
                  <rect x="248" y="38" width="38" height="20" rx="8" fill="#182E4D" stroke="#334155" />
                  <circle cx="84" cy="48" r="18" fill="#152B47" stroke="#14B8A6" strokeWidth="2.5" />
                  <circle cx="84" cy="48" r="7" fill="#5EEAD4" />
                  <circle r="5.5" fill="#FFFFFF">
                    <animateMotion dur="1.6s" repeatCount="indefinite" path="M 16 48 L 336 48" />
                  </circle>
                  <text x="180" y="84" textAnchor="middle" fill="#99F6E4" fontSize="11" fontWeight="600">
                    受器連線 ・ 神經元電脈衝 ・ 中樞調度 ・ 反射路徑組裝
                  </text>
                </svg>
              </div>

              <p className="text-sm text-slate-600 leading-relaxed">
                包含四大互動關卡（受器與刺激配對、神經元脈衝跑酷、中樞神經指揮中心、意識與反射路徑組裝）、知識圖鑑、課後測驗與電弧特效商店。
              </p>
            </div>

            <button
              onClick={() => {
                soundEngine.playImpulseZap();
                onEnterNervous();
              }}
              className="w-full py-3.5 px-5 rounded-xl text-sm font-bold text-white bg-teal-600 hover:bg-teal-700 transition-colors inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              進入神經系統練習
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          {/* Card 2: 4-2 Endocrine System */}
          <div className="group bg-white border-2 border-rose-200 hover:border-rose-500 rounded-3xl p-6 md:p-7 flex flex-col justify-between gap-6 transition-all shadow-sm hover:shadow-lg relative">
            <div className="space-y-5">
              <div className="flex items-start justify-between gap-3">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold bg-rose-50 text-rose-700 border border-rose-200">
                      <Activity className="w-3.5 h-3.5" /> 單元 4-2
                    </span>
                    <span className="px-2 py-0.5 rounded-full text-[11px] font-bold bg-amber-100 text-amber-800">
                      NEW 聲光記憶版
                    </span>
                  </div>
                  <h2 className="text-2xl font-bold text-slate-900 pt-1">內分泌系統練習</h2>
                  <p className="text-xs font-semibold text-rose-600">荷爾蒙特攻隊實驗室 · 緩慢・廣泛・持久</p>
                </div>
                <div className="text-right text-xs font-mono text-slate-500">
                  <div className="text-amber-600 font-bold">{endoSummary.points} 點</div>
                  <div>{endoSummary.completed}/4 關・{endoSummary.stars}/12 ★</div>
                </div>
              </div>

              {/* Mini Animated Bloodstream Banner */}
              <div className="bg-[#0B1526] rounded-2xl p-4 border border-slate-800">
                <svg viewBox="0 0 360 96" className="w-full h-auto" aria-label="內分泌系統血液運送激素示意">
                  <path
                    d="M 18 44 Q 95 20 180 44 T 342 44"
                    fill="none"
                    stroke="#7F1D1D"
                    strokeWidth="22"
                    strokeLinecap="round"
                  />
                  <path
                    d="M 18 44 Q 95 20 180 44 T 342 44"
                    fill="none"
                    stroke="#F43F5E"
                    strokeWidth="4"
                    strokeDasharray="10 8"
                    className="animate-dash-flow"
                  />
                  <circle r="6" fill="#FDA4AF">
                    <animateMotion dur="2.1s" repeatCount="indefinite" path="M 18 44 Q 95 20 180 44 T 342 44" />
                  </circle>
                  <circle r="5" fill="#FDE047">
                    <animateMotion dur="2.1s" begin="1s" repeatCount="indefinite" path="M 18 44 Q 95 20 180 44 T 342 44" />
                  </circle>
                  <text x="180" y="84" textAnchor="middle" fill="#FECDD3" fontSize="11" fontWeight="600">
                    專一鎖鑰 ・ 腺體雷達 ・ 血糖儀表板 ・ 荷爾蒙急診室 ・ 31 題庫
                  </text>
                </svg>
              </div>

              <p className="text-sm text-slate-600 leading-relaxed">
                專為減輕死背負擔設計！結合四大聲光闖關遊戲、語音朗讀記憶口訣翻牌卡、六大腺體點擊解剖圖，並完整收錄 31 題課本同步演練、看圖挑戰與閱讀題組。
              </p>
            </div>

            <button
              onClick={() => {
                soundEngine.playHormoneFlow();
                onEnterEndocrine();
              }}
              className="w-full py-3.5 px-5 rounded-xl text-sm font-bold text-white bg-rose-600 hover:bg-rose-700 transition-colors inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              進入內分泌系統練習
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </section>

        {/* Quick Interactive Comparison Strip right on Homepage */}
        <section className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="text-base font-bold text-slate-900">
                一秒複習：神經系統 vs. 內分泌系統（段考必考比較表）
              </h3>
              <p className="text-xs text-slate-500">
                口訣：神經「快、短、小」靠神經元；內分泌「慢、長、大」靠血液！
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() =>
                  soundEngine.speakText('神經系統靠神經元，快、短、小；內分泌系統靠血液，慢、長、大！')
                }
                className="px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-xs font-semibold text-slate-700 inline-flex items-center gap-1 cursor-pointer"
              >
                <Volume2 className="w-3.5 h-3.5" /> 聽口訣
              </button>
              <div className="inline-flex p-0.5 bg-slate-100 rounded-lg text-xs">
                {(
                  [
                    { id: 'both', label: '對照' },
                    { id: 'nervous', label: '神經' },
                    { id: 'endocrine', label: '內分泌' },
                  ] as const
                ).map((t) => (
                  <button
                    key={t.id}
                    onClick={() => {
                      soundEngine.playClick();
                      setCompareFocus(t.id);
                    }}
                    className={`px-2.5 py-1 rounded-md font-semibold cursor-pointer ${
                      compareFocus === t.id ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-500'
                    }`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 text-slate-500 text-xs">
                  <th className="py-2.5 pr-4">比較項目</th>
                  <th className="py-2.5 px-4">傳遞媒介</th>
                  <th className="py-2.5 px-4">傳遞速率</th>
                  <th className="py-2.5 px-4">作用時效</th>
                  <th className="py-2.5 pl-4">作用範圍</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                <tr className={compareFocus === 'endocrine' ? 'opacity-35 transition-opacity' : 'transition-opacity'}>
                  <td className="py-3 pr-4 font-bold text-teal-700">4-1 神經系統</td>
                  <td className="py-3 px-4 font-medium">神經元</td>
                  <td className="py-3 px-4 font-bold text-teal-700">快</td>
                  <td className="py-3 px-4">短</td>
                  <td className="py-3 pl-4">小（局部）</td>
                </tr>
                <tr className={compareFocus === 'nervous' ? 'opacity-35 transition-opacity' : 'transition-opacity'}>
                  <td className="py-3 pr-4 font-bold text-rose-600">4-2 內分泌系統</td>
                  <td className="py-3 px-4 font-medium">血液</td>
                  <td className="py-3 px-4 font-bold text-rose-600">慢</td>
                  <td className="py-3 px-4">長（持久）</td>
                  <td className="py-3 pl-4">大（廣泛）</td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>
      </main>

      <footer className="border-t border-slate-200 bg-white mt-auto">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-5 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-500">
          <span>國一生物・生理協調互動實驗室（4-1 神經系統 × 4-2 內分泌系統）</span>
          <span>兩單元學習進度與獎勵點數皆自動保存在本機瀏覽器</span>
        </div>
      </footer>
    </div>
  );
};
