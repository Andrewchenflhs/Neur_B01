export type ActiveSection = 'game' | 'quiz' | 'atlas' | 'shop';

export type StageId = 1 | 2 | 3 | 4;

export type PulseThemeId = 'teal-bio' | 'amber-myelin' | 'coral-plasma' | 'azure-deep';

export interface PulseTheme {
  id: PulseThemeId;
  name: string;
  description: string;
  cost: number;
  primaryColor: string;
  secondaryColor: string;
  glowColor: string;
  particleColor: string;
}

export interface PowerUpItem {
  id: 'wider-window' | 'combo-shield' | 'speed-booster';
  name: string;
  description: string;
  effectText: string;
  cost: number;
}

export interface QuizQuestion {
  id: string;
  level: 'Lv.1 基本概念' | 'Lv.2 概念延伸';
  topic: '刺激與反應' | '神經元構造' | '中樞神經' | '周圍神經';
  question: string;
  options: [string, string, string, string];
  correctIndex: number;
  explanation: string;
  isCustom?: boolean;
}

export interface StageRecord {
  completed: boolean;
  bestScore: number;
  stars: number; // 0-3
}

export interface PlayerProgress {
  points: number;
  totalEarnedPoints: number;
  stages: Record<StageId, StageRecord>;
  unlockedThemes: PulseThemeId[];
  activeTheme: PulseThemeId;
  unlockedPowerUps: string[];
  quizzesCompleted: number;
  totalCorrectAnswers: number;
}

export interface Stage1Scenario {
  id: string;
  title: string;
  stimulusDetail: string;
  stimulusType: string;
  receptorId: 'eye' | 'ear' | 'nose' | 'tongue' | 'skin';
  effectorId: 'eye-muscle-tear' | 'hand-muscle' | 'leg-muscle' | 'salivary-gland' | 'arm-muscle';
  explanation: string;
}

export type BrainRegionId = 'left-cerebrum' | 'right-cerebrum' | 'cerebellum' | 'brainstem' | 'spinal-cord';

export interface Stage3Mission {
  id: string;
  situation: string;
  clue: string;
  targetRegion: BrainRegionId;
  explanation: string;
}

export interface Stage4Puzzle {
  id: string;
  title: string;
  scenario: string;
  reactionCategory: '意識反應' | '反射作用';
  correctSteps: [string, string, string, string];
  pool: string[];
  explanation: string;
  bodyRoute: 'eye-brain-leg' | 'eye-brain-hand' | 'foot-spine-leg' | 'eye-stem-gland';
}
