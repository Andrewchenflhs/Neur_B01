export type EndoActiveSection = 'game' | 'quiz' | 'atlas' | 'shop';

export type EndoStageId = 1 | 2 | 3 | 4;

export type EndoThemeId = 'rose-hormone' | 'amber-adrenaline' | 'emerald-islet' | 'violet-master';

export interface EndoTheme {
  id: EndoThemeId;
  name: string;
  description: string;
  cost: number;
  primaryColor: string;
  secondaryColor: string;
  glowColor: string;
  particleColor: string;
}

export interface EndoPowerUpItem {
  id: 'mnemonic-lens' | 'combo-shield' | 'point-catalyst';
  name: string;
  description: string;
  effectText: string;
  cost: number;
}

export type EndoStageRecord = {
  completed: boolean;
  bestScore: number;
  stars: number; // 0-3
};

export interface EndoPlayerProgress {
  points: number;
  totalEarnedPoints: number;
  stages: Record<EndoStageId, EndoStageRecord>;
  unlockedThemes: EndoThemeId[];
  activeTheme: EndoThemeId;
  unlockedPowerUps: string[];
  quizzesCompleted: number;
  totalCorrectAnswers: number;
  masteredFlashcards: string[];
  wrongQuestionIds: string[];
}

export type GlandId =
  | 'pituitary'
  | 'thyroid'
  | 'parathyroid'
  | 'adrenal'
  | 'islets'
  | 'gonads';

export interface GlandInfo {
  id: GlandId;
  name: string;
  subtitle: string;
  location: string;
  shapeHint: string;
  hormones: string[];
  mainFunction: string;
  excessEffect: string;
  deficiencyEffect: string;
  mnemonic: string;
  color: string;
  svgX: number;
  svgY: number;
}

export interface SpecificityMission {
  id: string;
  glandName: string;
  hormoneName: string;
  shape: 'circle' | 'triangle' | 'diamond' | 'star';
  color: string;
  targetName: string;
  effect: string;
  mnemonic: string;
}

export interface SecretionSortCard {
  id: string;
  name: string;
  secretion: string;
  type: 'endocrine' | 'exocrine';
  explanation: string;
}

export interface RadarMission {
  id: string;
  targetGland: GlandId;
  clueTitle: string;
  clueDetail: string;
  mnemonicHint: string;
  successSlogan: string;
}

export type HormoneActionId =
  | 'insulin'
  | 'glucagon'
  | 'adrenaline'
  | 'thyroxine'
  | 'parathyroid';

export interface HomeostasisScenario {
  id: string;
  emoji: string;
  situation: string;
  vitalTag: string;
  glucoseLevel: number; // 0-100 (50 normal)
  heartRate: number; // 60-150
  calciumLevel: number; // 0-100 (50 normal)
  metabolismLevel: number; // 0-100 (50 normal)
  correctHormone: HormoneActionId;
  afterGlucose: number;
  afterHeartRate: number;
  afterCalcium: number;
  afterMetabolism: number;
  effectHeadline: string;
  explanation: string;
  mnemonic: string;
}

export interface ClinicCase {
  id: string;
  patientName: string;
  ageTag: string;
  symptoms: string[];
  question: string;
  options: [string, string, string, string];
  correctIndex: number;
  diagnosisTitle: string;
  explanation: string;
  trapTip: string;
}

export type EndoQuizCategory =
  | '同步演練 Lv.1'
  | '同步演練 Lv.2'
  | '基礎養成'
  | '精熟挑戰'
  | '題組演練';

export type EndoDiagramType = 'body-4glands-sync' | 'body-4glands-eval' | 'glucose-flow';

export interface EndoQuizQuestion {
  id: string;
  category: EndoQuizCategory;
  topic: '激素與系統比較' | '腦垂腺與甲狀腺' | '副甲狀腺與腎上腺' | '胰島與血糖調節' | '性腺與綜合應用';
  passageTitle?: string;
  passageText?: string;
  diagramType?: EndoDiagramType;
  question: string;
  options: [string, string, string, string];
  correctIndex: number;
  explanation: string;
  mnemonic?: string;
  isCustom?: boolean;
}

export interface MnemonicFlashcard {
  id: string;
  tag: string;
  frontTitle: string;
  frontQuestion: string;
  backAnswer: string;
  chant: string;
  color: string;
}
