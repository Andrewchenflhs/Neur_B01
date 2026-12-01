import React, { useState } from 'react';
import { soundEngine } from '../utils/soundEngine';

type AtlasTab = 'stimulus' | 'neuron' | 'cns' | 'pns';

export const KnowledgeAtlas: React.FC<{ onGoToQuiz: () => void }> = ({ onGoToQuiz }) => {
  const [tab, setTab] = useState<AtlasTab>('stimulus');

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold text-teal-700 mb-1">4-1 神經系統 · 課本核心整理</p>
          <h2 className="text-2xl font-bold text-slate-900">神經系統知識圖鑑</h2>
        </div>

        {/* Clean Segmented Tabs */}
        <div className="inline-flex flex-wrap items-center gap-1 p-1 bg-slate-200/70 rounded-xl">
          {[
            { id: 'stimulus' as const, label: '01. 刺激與反應' },
            { id: 'neuron' as const, label: '02. 神經元構造' },
            { id: 'cns' as const, label: '03. 中樞神經' },
            { id: 'pns' as const, label: '04. 周圍神經' },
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

      {/* Tab 1: 刺激與反應 */}
      {tab === 'stimulus' && (
        <div className="bg-white border border-slate-200 rounded-2xl p-6 md:p-8 space-y-8">
          <div>
            <h3 className="text-lg font-bold text-slate-900 mb-2">人體受器與環境刺激對照表</h3>
            <p className="text-sm text-slate-600 mb-4">
              受器負責接收環境中的各類刺激；動器則包含「肌肉」與「腺體」，負責因應刺激產生反應。
            </p>
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 text-slate-500">
                    <th className="py-3 pr-4 font-semibold">受器的位置</th>
                    <th className="py-3 px-4 font-semibold">眼</th>
                    <th className="py-3 px-4 font-semibold">耳</th>
                    <th className="py-3 px-4 font-semibold">鼻</th>
                    <th className="py-3 px-4 font-semibold">舌</th>
                    <th className="py-3 pl-4 font-semibold">皮膚</th>
                  </tr>
                </thead>
                <tbody>
                  <tr className="border-b border-slate-100">
                    <td className="py-3.5 pr-4 font-semibold text-slate-800">刺激的類型</td>
                    <td className="py-3.5 px-4 text-teal-700 font-medium">光線</td>
                    <td className="py-3.5 px-4 text-teal-700 font-medium">聲音</td>
                    <td className="py-3.5 px-4 text-teal-700 font-medium">氣味</td>
                    <td className="py-3.5 px-4 text-teal-700 font-medium">味道</td>
                    <td className="py-3.5 pl-4 text-teal-700 font-medium">冷、熱、觸、壓、痛</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          <div className="pt-6 border-t border-slate-100">
            <h3 className="text-lg font-bold text-slate-900 mb-4">刺激與反應的生理舉例</h3>
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 text-slate-500">
                    <th className="py-3 pr-4 font-semibold">生理現象舉例</th>
                    <th className="py-3 px-4 font-semibold">受器位置</th>
                    <th className="py-3 px-4 font-semibold">刺激類型</th>
                    <th className="py-3 pl-4 font-semibold">反應動器（肌肉／腺體）</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  <tr>
                    <td className="py-3.5 pr-4 font-medium text-slate-900">
                      眼睛進沙而不斷眨眼且淚流不止
                    </td>
                    <td className="py-3.5 px-4">眼</td>
                    <td className="py-3.5 px-4">觸、壓、痛</td>
                    <td className="py-3.5 pl-4 text-teal-800 font-medium">
                      眼部肌肉（眨眼）、淚腺（流眼淚）
                    </td>
                  </tr>
                  <tr>
                    <td className="py-3.5 pr-4 font-medium text-slate-900">
                      看到球靠近身體而用手接球
                    </td>
                    <td className="py-3.5 px-4">眼</td>
                    <td className="py-3.5 px-4">光線</td>
                    <td className="py-3.5 pl-4 text-teal-800 font-medium">手部肌肉（接球）</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Tab 2: 神經元構造 */}
      {tab === 'neuron' && (
        <div className="bg-white border border-slate-200 rounded-2xl p-6 md:p-8 space-y-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-6 space-y-3">
              <h3 className="text-lg font-bold text-slate-900">神經元（神經細胞）</h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                神經元是神經系統的基本單位，由「細胞本體」與「神經纖維」兩大構造組成。訊息通常由樹突端神經纖維接收，經細胞本體整合後，再由長神經纖維傳出。
              </p>
            </div>
            <div className="lg:col-span-6 bg-[#0B1526] rounded-xl p-5">
              <svg viewBox="0 0 420 140" className="w-full h-auto" role="img" aria-label="神經元構造圖">
                <line x1="25" y1="70" x2="95" y2="70" stroke="#38BDF8" strokeWidth="3" />
                <line x1="40" y1="35" x2="100" y2="58" stroke="#38BDF8" strokeWidth="2.5" />
                <line x1="40" y1="105" x2="100" y2="82" stroke="#38BDF8" strokeWidth="2.5" />
                <line x1="145" y1="70" x2="355" y2="70" stroke="#14B8A6" strokeWidth="5" />
                <line x1="355" y1="70" x2="395" y2="42" stroke="#14B8A6" strokeWidth="2.5" />
                <line x1="355" y1="70" x2="400" y2="70" stroke="#14B8A6" strokeWidth="2.5" />
                <line x1="355" y1="70" x2="395" y2="98" stroke="#14B8A6" strokeWidth="2.5" />
                <circle cx="118" cy="70" r="28" fill="#162844" stroke="#14B8A6" strokeWidth="2.5" />
                <circle cx="118" cy="70" r="10" fill="#5EEAD4" />
                <text x="118" y="122" textAnchor="middle" fill="#E2E8F0" fontSize="12" fontWeight="600">
                  細胞本體（內含細胞核）
                </text>
                <text x="265" y="122" textAnchor="middle" fill="#E2E8F0" fontSize="12" fontWeight="600">
                  神經纖維（傳遞訊息）
                </text>
              </svg>
            </div>
          </div>

          <div className="overflow-x-auto pt-4 border-t border-slate-100">
            <h4 className="text-base font-bold text-slate-900 mb-3">細胞本體與神經纖維的比較</h4>
            <table className="w-full text-sm text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 text-slate-500">
                  <th className="py-3 pr-4 font-semibold">構造名稱</th>
                  <th className="py-3 px-4 font-semibold">細胞核有無</th>
                  <th className="py-3 pl-4 font-semibold">主要功能</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                <tr>
                  <td className="py-3.5 pr-4 font-bold text-slate-900">細胞本體</td>
                  <td className="py-3.5 px-4 font-semibold text-teal-700">有</td>
                  <td className="py-3.5 pl-4 text-slate-700">控制整個神經元的代謝作用及訊息整合</td>
                </tr>
                <tr>
                  <td className="py-3.5 pr-4 font-bold text-slate-900">神經纖維</td>
                  <td className="py-3.5 px-4 font-semibold text-slate-500">無</td>
                  <td className="py-3.5 pl-4 text-slate-700">負責訊息的接收與傳遞</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Tab 3: 中樞神經 */}
      {tab === 'cns' && (
        <div className="bg-white border border-slate-200 rounded-2xl p-6 md:p-8 space-y-8">
          <div>
            <h3 className="text-lg font-bold text-slate-900 mb-2">中樞神經系統（腦與脊髓）</h3>
            <p className="text-sm text-slate-600 mb-5">
              包含「腦」與「脊髓」，皆有骨骼保護（頭骨保護腦、脊椎保護脊髓），負責像指揮官般整合與傳遞命令。
            </p>
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 text-slate-500">
                    <th className="py-3 pr-4 font-semibold">部位</th>
                    <th className="py-3 px-4 font-semibold">重要性</th>
                    <th className="py-3 px-4 font-semibold">位置與構造</th>
                    <th className="py-3 pl-4 font-semibold">主要功能</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  <tr>
                    <td className="py-4 pr-4 font-bold text-slate-900 whitespace-nowrap">大腦</td>
                    <td className="py-4 px-4 font-medium text-teal-700 whitespace-nowrap">意識中樞</td>
                    <td className="py-4 px-4 text-slate-600">占據顱腔大部分空間；分左右兩半球，表層有不同功能區</td>
                    <td className="py-4 pl-4 text-slate-700">
                      左半球控右半身、右半球控左半身；掌管感覺、運動、意識、記憶、思考與語言。
                    </td>
                  </tr>
                  <tr>
                    <td className="py-4 pr-4 font-bold text-slate-900 whitespace-nowrap">小腦</td>
                    <td className="py-4 px-4 font-medium text-teal-700 whitespace-nowrap">平衡中樞</td>
                    <td className="py-4 px-4 text-slate-600">位於大腦下後方；分左右兩半球</td>
                    <td className="py-4 pl-4 text-slate-700">
                      有助於全身肌肉的協調、維持身體的平衡。
                    </td>
                  </tr>
                  <tr>
                    <td className="py-4 pr-4 font-bold text-slate-900 whitespace-nowrap">腦幹</td>
                    <td className="py-4 px-4 font-medium text-rose-700 whitespace-nowrap">生命中樞</td>
                    <td className="py-4 px-4 text-slate-600">位於大腦下方、小腦前方</td>
                    <td className="py-4 pl-4 text-slate-700">
                      控制心跳、呼吸及血壓等維生機能（嚴重受損無法存活），亦負責眨眼、吞嚥等頭頸部反射。
                    </td>
                  </tr>
                  <tr>
                    <td className="py-4 pr-4 font-bold text-slate-900 whitespace-nowrap">脊髓</td>
                    <td className="py-4 px-4 font-medium text-amber-700 whitespace-nowrap">四肢反射中樞</td>
                    <td className="py-4 px-4 text-slate-600">連接在腦幹下方，位於身體背側中央，受脊椎保護</td>
                    <td className="py-4 pl-4 text-slate-700">
                      上下傳遞腦與軀幹四肢之間的訊息；亦能直接發布命令，控制頸部以下四肢的反射作用。
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Tab 4: 周圍神經 */}
      {tab === 'pns' && (
        <div className="bg-white border border-slate-200 rounded-2xl p-6 md:p-8 space-y-6">
          <div>
            <h3 className="text-lg font-bold text-slate-900 mb-2">人體的周圍神經系統</h3>
            <p className="text-sm text-slate-600 mb-5">
              分布於全身無數的神經，與中樞神經系統共同完成傳遞神經訊息的任務。
            </p>
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 text-slate-500">
                    <th className="py-3 pr-4 font-semibold">名稱</th>
                    <th className="py-3 px-4 font-semibold">連接部位</th>
                    <th className="py-3 px-4 font-semibold">對數</th>
                    <th className="py-3 pl-4 font-semibold">主要分布位置</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  <tr>
                    <td className="py-4 pr-4 font-bold text-slate-900">腦神經</td>
                    <td className="py-4 px-4 text-slate-700">腦</td>
                    <td className="py-4 px-4 font-mono tabular-nums font-bold text-teal-700">12 對</td>
                    <td className="py-4 pl-4 text-slate-700">頭、頸部、部分內臟</td>
                  </tr>
                  <tr>
                    <td className="py-4 pr-4 font-bold text-slate-900">脊神經</td>
                    <td className="py-4 px-4 text-slate-700">脊髓</td>
                    <td className="py-4 px-4 font-mono tabular-nums font-bold text-teal-700">31 對</td>
                    <td className="py-4 pl-4 text-slate-700">四肢、軀幹、內臟</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* CTA Banner to Quiz */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-slate-900 text-white rounded-2xl p-6">
        <div>
          <h3 className="text-base font-bold mb-1">複習完重點了嗎？</h3>
          <p className="text-xs text-slate-300">
            立即前往課後評量測驗檢驗理解度，答對每題立刻獲得 20 點遊戲獎勵！
          </p>
        </div>
        <button
          onClick={() => {
            soundEngine.playClick();
            onGoToQuiz();
          }}
          className="px-5 py-2.5 rounded-lg text-sm font-semibold bg-teal-500 hover:bg-teal-400 text-slate-950 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          前往課後測驗
        </button>
      </div>
    </div>
  );
};
