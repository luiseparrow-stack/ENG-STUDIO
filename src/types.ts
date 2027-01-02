export type ViewId =
  | 'dashboard'
  | 'quiz'
  | 'vocab'
  | 'writing'
  | 'listening'
  | 'reference'
  | 'dictionary'
  | 'profile';

export type SkillKey = 'grammar' | 'vocab' | 'structure' | 'reading' | 'dictation';
export type QuizCategory = 'grammar' | 'vocab' | 'structure' | 'reading';
export type DeckKey = 'descriptive' | 'academic' | 'daily' | 'phrasal';
export type ThemeMode = 'light' | 'dark';

export interface Question {
  id: string;
  cat: QuizCategory;
  level: string;
  prompt: string;
  passage?: string;
  options: string[];
  answer: number;
  exp?: string;
}

export interface VocabItem {
  id: string;
  word: string;
  ipa?: string;
  deck: DeckKey;
  vi: string;
  en?: string;
  ex?: string;
  due?: number;
  interval?: number;
  reps?: number;
}

export interface HistoryEntry {
  ts: number;
  type: string;
  title: string;
  score: string;
  xp: number;
}

export interface UserProfile {
  displayName: string;
  bio: string;
  targetLevel: 'A2-B1' | 'B1-B2' | 'B2-C1' | 'C1-C2';
  examGoal: string;
  avatarHue: number;
  joinedAt: number;
}

export interface CloudConfig {
  sbUrl: string;
  sbKey: string;
  aiUrl: string;
  lastSync: string;
}

export interface AppState {
  dailyGoal: number;
  xpByDay: Record<string, number>;
  streak: number;
  lastActiveDay: string | null;
  stats: Record<SkillKey, { ok: number; total: number }>;
  history: HistoryEntry[];
  customQuestions: Question[];
  vocab: VocabItem[];
  drafts: Record<string, string>;
  checklist: Record<string, boolean>;
  cloud: CloudConfig;
  dictBookmarks: string[];
  theme: ThemeMode;
  profile?: UserProfile;
}

export interface WritingPrompt {
  id: string;
  title: string;
  desc: string;
  model: string;
}

export interface DictationItem {
  id: string;
  level: string;
  hint: string;
  text: string;
}

export interface ShadowingPack {
  id: string;
  title: string;
  lines: { en: string; vi: string }[];
}

export interface DictPvItem {
  id: number;
  ch: number;
  v: string;
  m: string;
  e: string;
}

export interface DictColItem {
  id: number;
  ch: number;
  d?: string;
  g: { p: string; m: string; e: string };
  s: { t: string; p: string; m: string; e: string };
}

export interface ToastMessage {
  id: number;
  text: string;
}
