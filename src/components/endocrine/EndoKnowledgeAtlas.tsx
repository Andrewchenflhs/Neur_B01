import React, { useState } from 'react';
import { CheckCircle2, RotateCw, Sparkles, Volume2 } from 'lucide-react';
import { GLAND_ATLAS, MNEMONIC_FLASHCARDS } from '../../data/endocrineData';
import { GlandId } from '../../types/endocrine';
import { soundEngine } from '../../utils/soundEngine';

type AtlasTab = 'compare' | 'glands' | 'traps' | 'flashcards';

interface Props {
  masteredFlashcards: string[];
  onToggleMastered: (id: string) => void;
  onGoToQuiz: () => void;
}

export const EndoKnowledgeAtlas: React.FC<Props> = ({
  masteredFlashcards,
  onToggleMastered,
  onGoToQuiz,
}) => {
  const [tab, setTab] = useState<AtlasTab>('glands');
  const [selectedGlandId, setSelectedGlandId] = useState<GlandId>('pituitary');
  const [flippedIds, setFlippedIds] = useState<Record<string, boolean>>({});

  const selectedGland = GLAND_ATLAS.find((g) => g.id === selectedGlandId) || GLAND_ATLAS[0];

  const toggleFlip = (id: string, chant: string) => {
    const willBeFlipped = !flippedIds[id];
    setFlippedIds((prev) => ({ ...prev, [id]: willBeFlipped }));
    if (willBeFlipped) {
      soundEngine.playHormoneFlow();
    } else {
      soundEngine.playClick();
    }
    void chant;
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold text-rose-600 mb-1">4-2 內分泌系統 · 聲光圖像記憶整理</p>
          <h2 className="text-2xl font-bold text-slate-900">內分泌知識圖鑑與口訣記憶機</h2>
        </div>

        <div className="inline-flex flex-wrap items-center gap-1 p-1 bg-slate-200/70 rounded-xl">
          {[
            { id: 'glands' as const, label: '01. 六大腺體解剖圖' },
            { id: 'flashcards' as const, label: '02. 聲光口訣翻牌卡' },
            { id: 'compare' as const, label: '03. 系統與內外分泌比較' },
            { id: 'traps' as const, label: '04. 段考必考陷阱' },
          ].map((item) => (
            <button
              key={item.id}
              onClick={() => {
                soundEngine.playClick();
                setTab(item.id);
              }}
              className={`px-3.5 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                tab === item.id
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      {/* TAB 1: Interactive 6-Gland Body Diagram */}
      {tab === 'glands' && (
        <div className="bg-white border border-slate-200 rounded-2xl p-6 md:p-8 space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            {/* Clickable Body SVG */}
            <div className="lg:col-span-5 bg-[#0B1526] rounded-2xl p-5 flex flex-col items-center">
              <div className="text-xs text-slate-400 mb-2">點選任意發光腺體，立即查看功能與記憶口訣</div>
              <svg viewBox="0 0 300 345" className="w-full max-w-[280px] h-auto">
                <ellipse cx="150" cy="52" rx="32" ry="38" fill="#172A47" stroke="#334155" strokeWidth="2" />
                <rect x="135" y="88" width="30" height="28" rx="8" fill="#172A47" stroke="#334155" strokeWidth="2" />
                <path
                  d="M 92 120 Q 150 108 208 120 L 222 186 L 200 282 Q 150 315 100 282 L 78 186 Z"
                  fill="#172A47"
                  stroke="#334155"
                  strokeWidth="2"
                />
                <path d="M 92 122 L 54 205" stroke="#253A5C" strokeWidth="16" strokeLinecap="round" />
                <path d="M 208 122 L 246 205" stroke="#253A5C" strokeWidth="16" strokeLinecap="round" />
                <ellipse cx="122" cy="212" rx="11" ry="17" fill="#1E293B" stroke="#475569" strokeWidth="1.2" />
                <ellipse cx="178" cy="212" rx="11" ry="17" fill="#1E293B" stroke="#475569" strokeWidth="1.2" />

                {GLAND_ATLAS.map((g) => {
                  const active = g.id === selectedGland.id;
                  return (
                    <g
                      key={g.id}
                      onClick={() => {
                        soundEngine.playRadarPing();
                        setSelectedGlandId(g.id);
                      }}
                      className="cursor-pointer"
                    >
                      {active && (
                        <circle
                          cx={g.svgX}
                          cy={g.svgY}
                          r="20"
                          fill="none"
                          stroke={g.color}
                          strokeWidth="2.5"
                          className="animate-glow-beacon"
                        />
                      )}
                      <circle
                        cx={g.svgX}
                        cy={g.svgY}
                        r={active ? 11 : 8}
                        fill={g.color}
                        stroke="#FFFFFF"
                        strokeWidth={active ? 2.5 : 1.5}
                      />
                      <text
                        x={
                          g.id === 'adrenal' || g.id === 'thyroid'
                            ? g.svgX - 18
                            : g.svgX + 18
                        }
                        y={g.svgY + 4}
                        textAnchor={g.id === 'adrenal' || g.id === 'thyroid' ? 'end' : 'start'}
                        fill={active ? '#FFFFFF' : '#CBD5E1'}
                        fontSize={active ? '12' : '10.5'}
                        fontWeight={active ? '700' : '500'}
                      >
                        {g.name.replace('（睪丸／卵巢）', '')}
                      </text>
                    </g>
                  );
                })}
              </svg>
            </div>

            {/* Selected Gland Detail Card */}
            <div className="lg:col-span-7 space-y-5">
              <div className="flex flex-wrap gap-2">
                {GLAND_ATLAS.map((g) => (
                  <button
                    key={g.id}
                    onClick={() => {
                      soundEngine.playClick();
                      setSelectedGlandId(g.id);
                    }}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors cursor-pointer ${
                      g.id === selectedGland.id
                        ? 'bg-slate-900 text-white border-slate-900'
                        : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    {g.name.replace('（睪丸／卵巢）', '')}
                  </button>
                ))}
              </div>

              <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-5 space-y-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <span
                        className="w-3 h-3 rounded-full"
                        style={{ backgroundColor: selectedGland.color }}
                      />
                      <h3 className="text-xl font-bold text-slate-900">{selectedGland.name}</h3>
                      <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-rose-100 text-rose-700">
                        {selectedGland.subtitle}
                      </span>
                    </div>
                    <p className="text-xs text-slate-500 mt-1">
                      位置：{selectedGland.location}（{selectedGland.shapeHint}）
                    </p>
                  </div>
                  <button
                    onClick={() =>
                      soundEngine.speakText(
                        `${selectedGland.name}，位置在${selectedGland.location}。口訣：${selectedGland.mnemonic}`
                      )
                    }
                    className="px-3 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <Volume2 className="w-3.5 h-3.5" /> 唸口訣給我聽
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
                  <div className="bg-white rounded-xl p-3.5 border border-slate-200">
                    <div className="text-xs font-semibold text-slate-400 mb-1">分泌激素</div>
                    <div className="font-bold text-slate-900">{selectedGland.hormones.join('、')}</div>
                  </div>
                  <div className="bg-white rounded-xl p-3.5 border border-slate-200">
                    <div className="text-xs font-semibold text-slate-400 mb-1">主要功能</div>
                    <div className="text-slate-700 text-xs leading-relaxed">{selectedGland.mainFunction}</div>
                  </div>
                  <div className="bg-rose-50/70 rounded-xl p-3.5 border border-rose-200/70">
                    <div className="text-xs font-semibold text-rose-600 mb-1">分泌過多影響</div>
                    <div className="text-slate-800 text-xs leading-relaxed">{selectedGland.excessEffect}</div>
                  </div>
                  <div className="bg-amber-50/70 rounded-xl p-3.5 border border-amber-200/70">
                    <div className="text-xs font-semibold text-amber-700 mb-1">分泌過少影響</div>
                    <div className="text-slate-800 text-xs leading-relaxed">{selectedGland.deficiencyEffect}</div>
                  </div>
                </div>

                <div className="rounded-xl bg-[#0B1526] text-amber-200 px-4 py-3 text-sm font-semibold flex items-center gap-2.5">
                  <Sparkles className="w-4 h-4 text-amber-400 shrink-0" />
                  <span>超強記憶口訣：{selectedGland.mnemonic}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: Flashcard Mnemonic Trainer */}
      {tab === 'flashcards' && (
        <div className="space-y-4">
          <div className="bg-white border border-slate-200 rounded-2xl p-5 flex flex-wrap items-center justify-between gap-4">
            <div>
              <h3 className="text-base font-bold text-slate-900">
                聲光記憶翻牌卡（已熟記 {masteredFlashcards.length} / {MNEMONIC_FLASHCARDS.length} 張）
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                不用死背整頁課本！點擊卡片翻面看答案＋順口溜，點喇叭直接聽老師唸口訣！
              </p>
            </div>
            <div className="h-2.5 w-44 bg-slate-100 rounded-full overflow-hidden">
              <div
                className="h-full bg-emerald-500 transition-all duration-500"
                style={{
                  width: `${Math.round((masteredFlashcards.length / MNEMONIC_FLASHCARDS.length) * 100)}%`,
                }}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {MNEMONIC_FLASHCARDS.map((card) => {
              const flipped = !!flippedIds[card.id];
              const mastered = masteredFlashcards.includes(card.id);
              return (
                <div
                  key={card.id}
                  onClick={() => toggleFlip(card.id, card.chant)}
                  className={`rounded-2xl border-2 p-5 transition-all cursor-pointer select-none ${
                    flipped
                      ? 'bg-[#0B1526] text-white border-rose-500/70 shadow-md'
                      : mastered
                        ? 'bg-emerald-50/50 border-emerald-300 hover:border-emerald-400'
                        : 'bg-white border-slate-200 hover:border-rose-400'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <span
                      className="px-2.5 py-0.5 rounded-full text-[11px] font-bold text-white"
                      style={{ backgroundColor: card.color }}
                    >
                      {card.tag}
                    </span>
                    <div className="flex items-center gap-2">
                      {mastered && (
                        <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-500">
                          <CheckCircle2 className="w-3.5 h-3.5" /> 已記住
                        </span>
                      )}
                      <span className={`text-[11px] inline-flex items-center gap-1 ${flipped ? 'text-slate-400' : 'text-slate-400'}`}>
                        <RotateCw className="w-3 h-3" /> 點擊翻面
                      </span>
                    </div>
                  </div>

                  {!flipped ? (
                    <div className="space-y-2 py-3">
                      <h4 className="text-lg font-bold text-slate-900">{card.frontTitle}</h4>
                      <p className="text-sm text-slate-600">{card.frontQuestion}</p>
                      <p className="text-xs text-rose-600 font-medium pt-2">點一下揭曉答案與記憶口訣 →</p>
                    </div>
                  ) : (
                    <div className="space-y-3 py-1 animate-pop-in">
                      <p className="text-xs text-slate-200 whitespace-pre-line leading-relaxed">
                        {card.backAnswer}
                      </p>
                      <div className="rounded-xl bg-amber-400/15 border border-amber-400/40 px-3.5 py-2.5 text-sm font-bold text-amber-200">
                        🎵 口訣：{card.chant}
                      </div>
                      <div className="flex items-center justify-between pt-1">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            soundEngine.speakText(card.chant);
                          }}
                          className="px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-xs font-semibold text-white inline-flex items-center gap-1.5 cursor-pointer"
                        >
                          <Volume2 className="w-3.5 h-3.5" /> 朗讀口訣
                        </button>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            soundEngine.playRewardCoin();
                            onToggleMastered(card.id);
                          }}
                          className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer ${
                            mastered
                              ? 'bg-emerald-500 text-slate-950'
                              : 'bg-slate-800 hover:bg-emerald-500 hover:text-slate-950 text-emerald-300'
                          }`}
                        >
                          {mastered ? '✓ 已標記熟記' : '標記我記住了'}
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB 3: Nervous vs Endocrine + Endocrine vs Exocrine Comparison */}
      {tab === 'compare' && (
        <div className="bg-white border border-slate-200 rounded-2xl p-6 md:p-8 space-y-8">
          <div>
            <h3 className="text-lg font-bold text-slate-900 mb-3">神經系統 vs. 內分泌系統 比較表</h3>
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 text-slate-500">
                    <th className="py-3 pr-4 font-semibold">比較項目</th>
                    <th className="py-3 px-4 font-semibold">傳遞媒介</th>
                    <th className="py-3 px-4 font-semibold">傳遞速率</th>
                    <th className="py-3 px-4 font-semibold">作用時效</th>
                    <th className="py-3 pl-4 font-semibold">作用範圍</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  <tr>
                    <td className="py-3.5 pr-4 font-bold text-teal-700">神經系統 (4-1)</td>
                    <td className="py-3.5 px-4">神經元</td>
                    <td className="py-3.5 px-4 font-semibold">快</td>
                    <td className="py-3.5 px-4">短</td>
                    <td className="py-3.5 pl-4">小（局部）</td>
                  </tr>
                  <tr>
                    <td className="py-3.5 pr-4 font-bold text-rose-600">內分泌系統 (4-2)</td>
                    <td className="py-3.5 px-4">血液</td>
                    <td className="py-3.5 px-4 font-semibold">慢</td>
                    <td className="py-3.5 px-4">長（持久）</td>
                    <td className="py-3.5 pl-4">大（廣泛）</td>
                  </tr>
                </tbody>
              </table>
            </div>
            <p className="text-xs text-slate-500 mt-3">
              生活協同範例：狗吠叫接近時 → 神經系統控制腿部肌肉收縮跑開；內分泌系統分泌腎上腺素使肌肉血流量增加、血糖上升，讓人跑得更快！
            </p>
          </div>

          <div className="pt-6 border-t border-slate-100">
            <h3 className="text-lg font-bold text-slate-900 mb-3">內分泌腺 vs. 外分泌腺 比較表</h3>
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 text-slate-500">
                    <th className="py-3 pr-4 font-semibold">類型</th>
                    <th className="py-3 px-4 font-semibold">運送方式與物質差異</th>
                    <th className="py-3 pl-4 font-semibold">課本舉例</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  <tr>
                    <td className="py-3.5 pr-4 font-bold text-rose-600">內分泌腺</td>
                    <td className="py-3.5 px-4">1. 由「血液」運送　2. 分泌的物質稱為「激素（荷爾蒙）」</td>
                    <td className="py-3.5 pl-4">甲狀腺、腎上腺、腦垂腺、副甲狀腺、胰島、性腺</td>
                  </tr>
                  <tr>
                    <td className="py-3.5 pr-4 font-bold text-sky-700">外分泌腺</td>
                    <td className="py-3.5 px-4">1. 藉由「特定管道」運送　2. 分泌的物質「不是激素」</td>
                    <td className="py-3.5 pl-4">消化腺（分泌消化液）、汗腺（分泌汗液）</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          <div className="pt-6 border-t border-slate-100 grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="rounded-xl bg-slate-50 border border-slate-200 p-4 space-y-1.5">
              <div className="text-sm font-bold text-slate-900">激素的四大特性</div>
              <ul className="text-xs text-slate-600 space-y-1 list-disc pl-4">
                <li>由<strong>血液</strong>運送到<strong>目標細胞</strong>，調節代謝活動。</li>
                <li>對目標細胞具有<strong>專一性</strong>（如鎖與鑰匙，只影響對應目標細胞）。</li>
                <li>分泌量需<strong>適中</strong>，過多或過少都會有不良影響。</li>
                <li>其他動物也有激素：如<strong>毛毛蟲變蝴蝶、蝌蚪變青蛙</strong>。</li>
              </ul>
            </div>
            <div className="rounded-xl bg-emerald-50/70 border border-emerald-200 p-4 space-y-1.5">
              <div className="text-sm font-bold text-emerald-900">觀念焦點：胰臟的雙重身分</div>
              <p className="text-xs text-emerald-900/80 leading-relaxed">
                <strong>胰臟</strong>不但是<strong>消化腺（外分泌腺）</strong>，透過胰管運送胰液到小腸；同時裡面散布的<strong>胰島</strong>也是<strong>內分泌腺</strong>，分泌胰島素和升糖素直接進入血管！
              </p>
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: Top Exam Traps */}
      {tab === 'traps' && (
        <div className="bg-white border border-slate-200 rounded-2xl p-6 md:p-8 space-y-5">
          <h3 className="text-lg font-bold text-slate-900">國一生物 4-2 段考五大必考防雷指南</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {[
              {
                title: '陷阱 1：呆小症 vs. 侏儒症',
                body: '兩者共同點是「都長得較矮小」，但【侏儒症】是腦垂腺生長激素過少、智商正常；【呆小症】是孩童甲狀腺素過少、會智力受阻！',
                color: 'border-purple-200 bg-purple-50/60',
              },
              {
                title: '陷阱 2：誰會升高血糖？',
                body: '不是只有升糖素！緊急壓力時分泌的【腎上腺素】也會讓血糖濃度上升；降血糖則靠【胰島素】。',
                color: 'border-amber-200 bg-amber-50/60',
              },
              {
                title: '陷阱 3：減肥藥 vs. 強心針 vs. 運動禁藥',
                body: '減肥藥常偷加【甲狀腺素】（加速代謝變瘦）；強心針與運動禁藥則是【腎上腺素】（心跳血壓上升、肌肉強力收縮，且口服無效須注射）。',
                color: 'border-rose-200 bg-rose-50/60',
              },
              {
                title: '陷阱 4：長高 30 公分跟雄性激素無關！',
                body: '長喉結、聲音低沉、長鬍鬚是【雄性激素】；身高長高主要是腦垂腺的【生長激素】！',
                color: 'border-sky-200 bg-sky-50/60',
              },
            ].map((trap, i) => (
              <div key={i} className={`rounded-xl border p-4 space-y-1.5 ${trap.color}`}>
                <div className="text-sm font-bold text-slate-900">{trap.title}</div>
                <p className="text-xs text-slate-700 leading-relaxed">{trap.body}</p>
              </div>
            ))}
          </div>
          <div className="pt-2 flex justify-end">
            <button
              onClick={() => {
                soundEngine.playClick();
                onGoToQuiz();
              }}
              className="px-5 py-2.5 rounded-xl text-xs font-semibold text-white bg-rose-600 hover:bg-rose-700 cursor-pointer"
            >
              記熟了！馬上去寫 31 題課後測驗 →
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
