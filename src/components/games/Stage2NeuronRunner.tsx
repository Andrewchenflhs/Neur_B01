import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowRight, Play, RotateCcw, Zap } from 'lucide-react';
import { PulseTheme } from '../../types/neuro';
import { soundEngine } from '../../utils/soundEngine';

interface Stage2Props {
  theme: PulseTheme;
  hasWiderWindow: boolean;
  hasSpeedBooster: boolean;
  onStageComplete: (score: number, stars: number, earnedPoints: number) => void;
  onBackToMap: () => void;
}

interface ImpulseOrb {
  id: number;
  x: number; // 0..1000 logical width
  speed: number;
  hitZones: [boolean, boolean, boolean]; // Cell Body, Fiber Node 1, Fiber Node 2
  active: boolean;
  label: string;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  color: string;
  size: number;
}

interface FloatingText {
  x: number;
  y: number;
  text: string;
  color: string;
  life: number;
}

const TARGET_ZONES = [
  { x: 250, keyHint: '1', name: '細胞本體', desc: '整合訊息（含細胞核）', radius: 42 },
  { x: 520, keyHint: '2', name: '神經纖維 · 中繼', desc: '高速傳遞電訊號', radius: 34 },
  { x: 785, keyHint: '3', name: '神經纖維 · 末端', desc: '釋放訊號給下一個細胞', radius: 34 },
];

const SIGNAL_LABELS = [
  '光線訊號',
  '聽覺脈衝',
  '冷熱觸覺',
  '痛覺警報',
  '平衡訊號',
  '運動指令',
  '嗅覺訊息',
  '味覺脈衝',
];

const TOTAL_WAVES = 8;

export const Stage2NeuronRunner: React.FC<Stage2Props> = ({
  theme,
  hasWiderWindow,
  hasSpeedBooster,
  onStageComplete,
  onBackToMap,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [gameState, setGameState] = useState<'READY' | 'PLAYING' | 'FINISHED'>('READY');
  const [hudScore, setHudScore] = useState(0);
  const [hudCombo, setHudCombo] = useState(0);
  const [hudDelivered, setHudDelivered] = useState(0);
  const [activeNote, setActiveNote] = useState(
    '電脈衝進入神經元後，會先經過「細胞本體（有細胞核）」進行訊息整合，再沿著「神經纖維（無細胞核）」高速傳遞！'
  );

  // Mutable ref state for 60fps canvas loop
  const stateRef = useRef({
    orbs: [] as ImpulseOrb[],
    particles: [] as Particle[],
    floaters: [] as FloatingText[],
    spawnTimer: 0,
    spawnedCount: 0,
    completedCount: 0,
    deliveredCount: 0,
    score: 0,
    combo: 0,
    maxCombo: 0,
    flashZone: [0, 0, 0] as [number, number, number],
    time: 0,
  });

  const spawnBurst = useCallback(
    (x: number, y: number, color: string, count = 18) => {
      for (let i = 0; i < count; i++) {
        const angle = (Math.PI * 2 * i) / count + Math.random() * 0.4;
        const speed = 1.6 + Math.random() * 4.2;
        stateRef.current.particles.push({
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          life: 1,
          maxLife: 0.55 + Math.random() * 0.35,
          color,
          size: 2.5 + Math.random() * 3.5,
        });
      }
    },
    []
  );

  const triggerZone = useCallback(
    (zoneIdx: number) => {
      if (gameState !== 'PLAYING') return;
      const s = stateRef.current;
      const zone = TARGET_ZONES[zoneIdx];
      const tolerance = hasWiderWindow ? 78 : 58;

      s.flashZone[zoneIdx] = 1;

      // Find closest eligible orb in this zone
      let bestOrb: ImpulseOrb | null = null;
      let bestDist = Infinity;

      for (const orb of s.orbs) {
        if (!orb.active || orb.hitZones[zoneIdx]) continue;
        const dist = Math.abs(orb.x - zone.x);
        if (dist < tolerance && dist < bestDist) {
          bestDist = dist;
          bestOrb = orb;
        }
      }

      if (bestOrb) {
        bestOrb.hitZones[zoneIdx] = true;
        bestOrb.speed = Math.min(bestOrb.speed + 0.55, 5.2);
        const isPerfect = bestDist < tolerance * 0.48;
        const nextCombo = s.combo + 1;
        s.combo = nextCombo;
        s.maxCombo = Math.max(s.maxCombo, nextCombo);
        const gained = (isPerfect ? 60 : 40) + Math.min(nextCombo * 5, 40);
        s.score += gained;

        setHudScore(s.score);
        setHudCombo(s.combo);

        if (zoneIdx === 0) {
          setActiveNote('細胞本體（有細胞核）：完成神經元代謝調節與訊息整合，電訊號增強！');
        } else if (zoneIdx === 1) {
          setActiveNote('神經纖維（無細胞核）：電脈衝高速向前跳躍傳導！');
        } else {
          setActiveNote('神經纖維末端：成功把神經訊息傳遞至下一個神經元或動器！');
        }

        soundEngine.playSynapsePop(nextCombo);
        spawnBurst(zone.x, 190, isPerfect ? theme.particleColor : theme.primaryColor, isPerfect ? 24 : 14);
        s.floaters.push({
          x: zone.x,
          y: 130,
          text: isPerfect ? `完美傳導 +${gained}` : `加速 +${gained}`,
          color: isPerfect ? '#FDE047' : theme.particleColor,
          life: 1,
        });
      } else {
        soundEngine.playClick();
        s.floaters.push({
          x: zone.x,
          y: 140,
          text: '尚未抵達節點',
          color: '#94A3B8',
          life: 0.75,
        });
      }
    },
    [gameState, hasWiderWindow, spawnBurst, theme.particleColor, theme.primaryColor]
  );

  // Trigger nearest active zone via Spacebar or clicking anywhere on canvas
  const triggerNearestOrZone = useCallback(
    (specificZone?: number) => {
      if (typeof specificZone === 'number') {
        triggerZone(specificZone);
        return;
      }
      const s = stateRef.current;
      let chosenZone = 0;
      let minDist = Infinity;
      for (const orb of s.orbs) {
        if (!orb.active) continue;
        TARGET_ZONES.forEach((z, idx) => {
          if (!orb.hitZones[idx]) {
            const d = Math.abs(orb.x - z.x);
            if (d < minDist) {
              minDist = d;
              chosenZone = idx;
            }
          }
        });
      }
      triggerZone(chosenZone);
    },
    [triggerZone]
  );

  // Keyboard bindings (1, 2, 3 or Space)
  useEffect(() => {
    if (gameState !== 'PLAYING') return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'Space') {
        e.preventDefault();
        triggerNearestOrZone();
      } else if (e.key === '1' || e.key.toLowerCase() === 'a') {
        triggerZone(0);
      } else if (e.key === '2' || e.key.toLowerCase() === 's') {
        triggerZone(1);
      } else if (e.key === '3' || e.key.toLowerCase() === 'd') {
        triggerZone(2);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [gameState, triggerNearestOrZone, triggerZone]);

  const startGame = () => {
    soundEngine.playImpulseZap();
    stateRef.current = {
      orbs: [],
      particles: [],
      floaters: [],
      spawnTimer: 20,
      spawnedCount: 0,
      completedCount: 0,
      deliveredCount: 0,
      score: 0,
      combo: 0,
      maxCombo: 0,
      flashZone: [0, 0, 0],
      time: 0,
    };
    setHudScore(0);
    setHudCombo(0);
    setHudDelivered(0);
    setActiveNote('抓準電訊號進入圓環的瞬間，按空白鍵或點擊下方三個節點加速傳導！');
    setGameState('PLAYING');
  };

  // Main 60fps Canvas Render & Simulation Loop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId = 0;

    const drawNeuronBase = (time: number) => {
      // Background
      ctx.fillStyle = '#0B1526';
      ctx.fillRect(0, 0, 1000, 380);

      // Subtle laboratory grid
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.06)';
      ctx.lineWidth = 1;
      for (let gx = 0; gx < 1000; gx += 40) {
        ctx.beginPath();
        ctx.moveTo(gx, 0);
        ctx.lineTo(gx, 380);
        ctx.stroke();
      }
      for (let gy = 0; gy < 380; gy += 40) {
        ctx.beginPath();
        ctx.moveTo(0, gy);
        ctx.lineTo(1000, gy);
        ctx.stroke();
      }

      // Dendrites (left receiving branches)
      ctx.strokeStyle = '#334155';
      ctx.lineWidth = 4;
      ctx.lineCap = 'round';
      const dendritePaths = [
        [
          [35, 190],
          [130, 190],
          [210, 190],
        ],
        [
          [60, 105],
          [145, 145],
          [215, 175],
        ],
        [
          [75, 275],
          [155, 235],
          [215, 205],
        ],
        [
          [125, 80],
          [180, 130],
          [228, 160],
        ],
        [
          [130, 300],
          [185, 250],
          [228, 220],
        ],
      ];
      dendritePaths.forEach((pts) => {
        ctx.beginPath();
        ctx.moveTo(pts[0][0], pts[0][1]);
        ctx.quadraticCurveTo(pts[1][0], pts[1][1], pts[2][0], pts[2][1]);
        ctx.stroke();
      });

      // Main Axon Fiber (神經纖維)
      ctx.strokeStyle = '#1E293B';
      ctx.lineWidth = 22;
      ctx.beginPath();
      ctx.moveTo(280, 190);
      ctx.lineTo(860, 190);
      ctx.stroke();

      ctx.strokeStyle = '#38BDF8';
      ctx.globalAlpha = 0.28;
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(250, 190);
      ctx.lineTo(865, 190);
      ctx.stroke();
      ctx.globalAlpha = 1;

      // Myelin-like segments along the nerve fiber for clear visual landmarks
      const segments = [335, 425, 595, 685];
      segments.forEach((sx) => {
        ctx.fillStyle = '#162844';
        ctx.strokeStyle = '#334155';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.roundRect(sx, 172, 68, 36, 14);
        ctx.fill();
        ctx.stroke();
      });

      // Terminal branches on the right (synapse output)
      ctx.strokeStyle = '#475569';
      ctx.lineWidth = 4;
      const terminalEnds = [
        [940, 115],
        [960, 155],
        [965, 190],
        [960, 225],
        [940, 265],
      ];
      terminalEnds.forEach(([tx, ty]) => {
        ctx.beginPath();
        ctx.moveTo(855, 190);
        ctx.quadraticCurveTo(905, (190 + ty) / 2, tx, ty);
        ctx.stroke();

        ctx.fillStyle = theme.secondaryColor;
        ctx.beginPath();
        ctx.arc(tx, ty, 6, 0, Math.PI * 2);
        ctx.fill();
      });

      // Cell Body (細胞本體 - star/polygon soma at x=250, y=190)
      ctx.save();
      ctx.translate(250, 190);
      ctx.fillStyle = '#142A47';
      ctx.strokeStyle = theme.primaryColor;
      ctx.lineWidth = 3;
      ctx.beginPath();
      for (let i = 0; i < 12; i++) {
        const angle = (Math.PI * 2 * i) / 12;
        const r = i % 2 === 0 ? 54 : 42;
        const px = Math.cos(angle) * r;
        const py = Math.sin(angle) * r;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Nucleus (細胞核) inside Cell Body
      const pulseScale = 1 + Math.sin(time * 0.05) * 0.05;
      ctx.fillStyle = theme.primaryColor;
      ctx.globalAlpha = 0.28;
      ctx.beginPath();
      ctx.arc(0, 0, 23 * pulseScale, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;

      ctx.fillStyle = '#0F766E';
      ctx.strokeStyle = theme.particleColor;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, 0, 15, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#E2E8F0';
      ctx.font = '600 11px "Noto Sans TC", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('細胞核', 0, 4);
      ctx.restore();

      // Anatomical labels
      ctx.fillStyle = '#94A3B8';
      ctx.font = '500 12px "Noto Sans TC", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('接收端神經纖維', 95, 340);
      ctx.fillStyle = '#E2E8F0';
      ctx.font = '700 13px "Noto Sans TC", sans-serif';
      ctx.fillText('細胞本體（有細胞核）', 250, 315);
      ctx.fillText('神經纖維（無細胞核・傳遞訊息）', 625, 315);
      ctx.fillStyle = '#94A3B8';
      ctx.font = '500 12px "Noto Sans TC", sans-serif';
      ctx.fillText('輸出末端', 945, 340);
    };

    const tick = () => {
      const s = stateRef.current;
      s.time += 1;
      drawNeuronBase(s.time);

      // Draw interactive rhythm target rings
      TARGET_ZONES.forEach((zone, idx) => {
        const flash = s.flashZone[idx];
        if (flash > 0) s.flashZone[idx] = Math.max(0, flash - 0.07);

        const ringRadius = hasWiderWindow ? zone.radius + 10 : zone.radius;
        ctx.save();
        ctx.beginPath();
        ctx.arc(zone.x, 190, ringRadius + flash * 12, 0, Math.PI * 2);
        ctx.strokeStyle = flash > 0 ? theme.particleColor : 'rgba(148, 163, 184, 0.45)';
        ctx.lineWidth = flash > 0 ? 3.5 : 2;
        ctx.setLineDash([6, 6]);
        ctx.stroke();
        ctx.setLineDash([]);

        // Key badge above ring
        ctx.fillStyle = flash > 0 ? theme.primaryColor : '#1E293B';
        ctx.strokeStyle = flash > 0 ? theme.particleColor : '#475569';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.roundRect(zone.x - 42, 66, 84, 28, 8);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = '#F8FAFC';
        ctx.font = '600 12px "Noto Sans TC", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(`[${zone.keyHint}] ${zone.name.slice(0, 4)}`, zone.x, 84);
        ctx.restore();
      });

      if (gameState === 'PLAYING') {
        // Spawn new sensory impulse orbs
        s.spawnTimer -= 1;
        if (s.spawnTimer <= 0 && s.spawnedCount < TOTAL_WAVES) {
          s.orbs.push({
            id: s.spawnedCount,
            x: 35,
            speed: 2.35 + Math.min(s.spawnedCount * 0.14, 1.0),
            hitZones: [false, false, false],
            active: true,
            label: SIGNAL_LABELS[s.spawnedCount % SIGNAL_LABELS.length],
          });
          s.spawnedCount += 1;
          s.spawnTimer = 140; // ~2.3 seconds between signals
        }

        // Update orbs
        for (const orb of s.orbs) {
          if (!orb.active) continue;
          orb.x += orb.speed;

          // Trail particles
          if (s.time % 2 === 0) {
            s.particles.push({
              x: orb.x - 10,
              y: 190 + (Math.random() - 0.5) * 10,
              vx: -0.9 - Math.random(),
              vy: (Math.random() - 0.5) * 0.8,
              life: 0.5,
              maxLife: 0.5,
              color: theme.primaryColor,
              size: 3,
            });
          }

          // Check missed zone penalty
          TARGET_ZONES.forEach((zone, idx) => {
            if (!orb.hitZones[idx] && orb.x > zone.x + (hasWiderWindow ? 80 : 62)) {
              orb.hitZones[idx] = true; // mark processed as missed
              s.combo = 0;
              setHudCombo(0);
              s.floaters.push({
                x: zone.x,
                y: 145,
                text: '訊號減弱',
                color: '#FB7185',
                life: 0.85,
              });
            }
          });

          // Reached terminal synapse
          if (orb.x >= 935) {
            orb.active = false;
            s.completedCount += 1;
            s.deliveredCount += 1;
            setHudDelivered(s.deliveredCount);
            soundEngine.playImpulseZap();
            spawnBurst(945, 190, theme.secondaryColor, 20);

            if (s.completedCount >= TOTAL_WAVES) {
              setGameState('FINISHED');
              const stars = s.score >= 1200 ? 3 : s.score >= 700 ? 2 : 1;
              const basePoints = 30 + stars * 15;
              const earnedPoints = hasSpeedBooster ? Math.round(basePoints * 1.25) : basePoints;
              soundEngine.playSuccessChime();
              onStageComplete(s.score, stars, earnedPoints);
            }
          }
        }
      }

      // Draw active impulse orbs
      for (const orb of s.orbs) {
        if (!orb.active) continue;
        ctx.save();
        // Outer glow
        const grad = ctx.createRadialGradient(orb.x, 190, 4, orb.x, 190, 26);
        grad.addColorStop(0, '#FFFFFF');
        grad.addColorStop(0.35, theme.primaryColor);
        grad.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(orb.x, 190, 26, 0, Math.PI * 2);
        ctx.fill();

        // Core
        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath();
        ctx.arc(orb.x, 190, 9, 0, Math.PI * 2);
        ctx.fill();

        // Signal label above orb
        ctx.fillStyle = '#E2E8F0';
        ctx.font = '600 11px "Noto Sans TC", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(orb.label, orb.x, 158);
        ctx.restore();
      }

      // Update & draw particles
      for (let i = s.particles.length - 1; i >= 0; i--) {
        const p = s.particles[i];
        p.x += p.vx;
        p.y += p.vy;
        p.life -= 0.025;
        if (p.life <= 0) {
          s.particles.splice(i, 1);
          continue;
        }
        ctx.save();
        ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // Floating score text
      for (let i = s.floaters.length - 1; i >= 0; i--) {
        const f = s.floaters[i];
        f.y -= 0.9;
        f.life -= 0.022;
        if (f.life <= 0) {
          s.floaters.splice(i, 1);
          continue;
        }
        ctx.save();
        ctx.globalAlpha = Math.min(1, f.life * 1.4);
        ctx.fillStyle = f.color;
        ctx.font = '700 15px "Noto Sans TC", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(f.text, f.x, f.y);
        ctx.restore();
      }

      animId = requestAnimationFrame(tick);
    };

    animId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(animId);
  }, [gameState, hasSpeedBooster, hasWiderWindow, onStageComplete, spawnBurst, theme]);

  const handleCanvasClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (gameState !== 'PLAYING') return;
    const rect = e.currentTarget.getBoundingClientRect();
    const clickX = ((e.clientX - rect.left) / rect.width) * 1000;
    // Choose nearest zone to click
    let nearest = 0;
    let bestD = Infinity;
    TARGET_ZONES.forEach((z, idx) => {
      const d = Math.abs(clickX - z.x);
      if (d < bestD) {
        bestD = d;
        nearest = idx;
      }
    });
    triggerZone(nearest);
  };

  if (gameState === 'FINISHED') {
    const stars = hudScore >= 1200 ? 3 : hudScore >= 700 ? 2 : 1;
    const basePoints = 30 + stars * 15;
    const earnedPoints = hasSpeedBooster ? Math.round(basePoints * 1.25) : basePoints;

    return (
      <div className="bg-white border border-slate-200 rounded-2xl p-8 max-w-2xl mx-auto text-center">
        <p className="text-sm font-medium text-teal-700 mb-2">關卡 02 通關結算</p>
        <h2 className="text-2xl font-bold text-slate-900 mb-3">神經元電訊號傳導達成！</h2>
        <p className="text-slate-600 mb-6">
          你成功操作電脈衝通過「細胞本體（有細胞核・負責整合）」並沿「神經纖維（無細胞核・負責傳遞）」送達突觸末端！
        </p>

        <div className="grid grid-cols-3 gap-4 mb-8 py-5 border-y border-slate-100">
          <div>
            <div className="text-xs text-slate-500 mb-1">送達脈衝數</div>
            <div className="text-2xl font-bold font-mono tabular-nums text-slate-900">
              {hudDelivered} / {TOTAL_WAVES}
            </div>
          </div>
          <div>
            <div className="text-xs text-slate-500 mb-1">傳導總分</div>
            <div className="text-2xl font-bold font-mono tabular-nums text-teal-700">{hudScore}</div>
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
            onClick={startGame}
            className="px-5 py-2.5 text-sm font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors inline-flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            再玩一次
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
    <div className="space-y-4">
      {/* Main Interactive Neuron Canvas Container */}
      <div className="bg-[#0B1526] border border-slate-800 rounded-2xl overflow-hidden">
        {/* Top HUD Strip */}
        <div className="px-6 py-4 border-b border-slate-800 flex flex-wrap items-center justify-between gap-4 text-sm text-slate-200">
          <div className="flex items-center gap-4 font-mono tabular-nums">
            <span>送達脈衝 {hudDelivered} / {TOTAL_WAVES}</span>
            <span aria-hidden="true" className="text-slate-600">·</span>
            <span>得分 {hudScore}</span>
            <span aria-hidden="true" className="text-slate-600">·</span>
            <span className="text-amber-400">連擊 x{hudCombo}</span>
          </div>
          <div className="text-xs text-slate-400">
            特效主題：{theme.name}
            {hasWiderWindow ? ' · 節拍擴大器啟用中' : ''}
          </div>
        </div>

        {/* Canvas Stage */}
        <div className="relative">
          <canvas
            ref={canvasRef}
            width={1000}
            height={380}
            onClick={handleCanvasClick}
            className="w-full h-auto block cursor-pointer select-none"
          />

          {/* Ready Start Overlay */}
          {gameState === 'READY' && (
            <div className="absolute inset-0 bg-[#0B1526]/80 backdrop-blur-[2px] flex flex-col items-center justify-center p-6 text-center">
              <h3 className="text-2xl font-bold text-white mb-2">神經元脈衝奔馳</h3>
              <p className="text-sm text-slate-300 max-w-lg mb-6 leading-relaxed">
                神經訊息會由左側接收端進入。當光球通過「細胞本體」與兩個「神經纖維節點」的虛線圓環時，
                按下 <strong className="text-white">空白鍵</strong>、鍵盤 <strong className="text-white">1 / 2 / 3</strong> 或點擊節點按鈕，觸發加速特效與連擊音效！
              </p>
              <button
                onClick={startGame}
                className="px-7 py-3 rounded-xl text-sm font-semibold text-white bg-teal-500 hover:bg-teal-400 transition-colors inline-flex items-center gap-2 cursor-pointer"
              >
                <Play className="w-4 h-4 fill-current" />
                開始電訊號傳導
              </button>
            </div>
          )}
        </div>

        {/* Interactive Node Trigger Buttons for Touch / Mouse Play */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 p-4 bg-[#0F1D33] border-t border-slate-800">
          {TARGET_ZONES.map((zone, idx) => (
            <button
              key={zone.keyHint}
              disabled={gameState !== 'PLAYING'}
              onClick={() => triggerZone(idx)}
              className="py-3.5 px-4 rounded-xl bg-[#162844] hover:bg-[#1E3559] active:scale-[0.98] disabled:opacity-45 border border-slate-700 text-left transition-all cursor-pointer flex items-center justify-between"
            >
              <div>
                <div className="text-sm font-bold text-white">
                  [{zone.keyHint}] {zone.name}
                </div>
                <div className="text-xs text-slate-300 mt-0.5">{zone.desc}</div>
              </div>
              <Zap className="w-5 h-5 shrink-0" style={{ color: theme.primaryColor }} />
            </button>
          ))}
        </div>
      </div>

      {/* Live Concept Callout Bar */}
      <div className="bg-white border border-slate-200 rounded-xl px-5 py-3.5 flex items-center justify-between gap-4">
        <p className="text-sm text-slate-700">
          <span className="font-semibold text-teal-700 mr-2">即時重點提示：</span>
          {activeNote}
        </p>
        <span className="text-xs text-slate-400 whitespace-nowrap shrink-0 hidden md:inline">
          快捷鍵：空白鍵 或 1 / 2 / 3
        </span>
      </div>
    </div>
  );
};
