import seedVocab from '../data/seed_vocab.json';
import type { AppState, SkillKey, VocabItem } from '../types';

export const STORAGE_KEY = 'engstudio_state_v1';

export function todayStr(d = new Date()): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function createDefaultState(): AppState {
  return {
    dailyGoal: 50,
    xpByDay: {},
    streak: 0,
    lastActiveDay: null,
    stats: {
      grammar: { ok: 0, total: 0 },
      vocab: { ok: 0, total: 0 },
      structure: { ok: 0, total: 0 },
      reading: { ok: 0, total: 0 },
      dictation: { ok: 0, total: 0 },
    },
    history: [],
    customQuestions: [],
    vocab: (seedVocab as VocabItem[]).map((v) => ({ ...v })),
    drafts: {},
    checklist: {},
    cloud: {
      sbUrl: import.meta.env.VITE_SUPABASE_URL || '',
      sbKey: import.meta.env.VITE_SUPABASE_ANON_KEY || '',
      aiUrl: import.meta.env.VITE_AI_WORKER_URL || '',
      lastSync: '',
    },
    dictBookmarks: [],
    theme: 'light',
  };
}

export function loadState(): AppState {
  const base = createDefaultState();
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return base;
    const parsed = JSON.parse(raw) as Partial<AppState>;
    const merged: AppState = {
      ...base,
      ...parsed,
      stats: { ...base.stats, ...(parsed.stats || {}) },
      cloud: { ...base.cloud, ...(parsed.cloud || {}) },
      drafts: parsed.drafts || {},
      checklist: parsed.checklist || {},
      history: Array.isArray(parsed.history) ? parsed.history : [],
      customQuestions: Array.isArray(parsed.customQuestions) ? parsed.customQuestions : [],
      dictBookmarks: Array.isArray(parsed.dictBookmarks) ? parsed.dictBookmarks : [],
      theme: parsed.theme === 'dark' ? 'dark' : 'light',
    };
    if (!Array.isArray(parsed.vocab) || !parsed.vocab.length) {
      merged.vocab = base.vocab;
    } else {
      const ids = new Set(parsed.vocab.map((v) => v.id));
      merged.vocab = [...parsed.vocab];
      base.vocab.forEach((sv) => {
        if (!ids.has(sv.id)) merged.vocab.push({ ...sv });
      });
    }
    return merged;
  } catch {
    return base;
  }
}

export function saveState(state: AppState): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore quota errors
  }
}

export function addXpToState(prev: AppState, amount: number): AppState {
  const today = todayStr();
  const xpByDay = { ...prev.xpByDay, [today]: (prev.xpByDay[today] || 0) + amount };
  let streak = prev.streak;
  if (prev.lastActiveDay !== today) {
    const yest = new Date();
    yest.setDate(yest.getDate() - 1);
    streak = prev.lastActiveDay === todayStr(yest) ? streak + 1 : 1;
  }
  return { ...prev, xpByDay, streak, lastActiveDay: today };
}

export function recordStat(prev: AppState, skill: SkillKey, ok: number, total: number): AppState {
  const cur = prev.stats[skill] || { ok: 0, total: 0 };
  return {
    ...prev,
    stats: {
      ...prev.stats,
      [skill]: { ok: cur.ok + ok, total: cur.total + total },
    },
  };
}
