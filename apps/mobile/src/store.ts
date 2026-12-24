import { create } from 'zustand';
import { storage as Storage } from './storage';
import { createMastery, recordAttempt, type MasteryState } from '@bcg/engine';
import { todayKey, type Skill } from './progress';

const KEY = 'bcg-progress-v1';

export interface Best {
  correct: number;
  total: number;
  avgMs: number;
  seconds?: number;
}

interface ProgressState {
  loaded: boolean;
  onboarded: boolean;
  goalXp: number;
  xp: number;
  daily: Record<string, number>;
  mastery: Partial<Record<Skill, MasteryState>>;
  bests: Partial<Record<string, Best>>;
  shoeExact: boolean;
  completedLessons: string[];
  load: () => Promise<void>;
  completeOnboarding: (goalXp: number) => void;
  completeLesson: (id: string) => void;
  recordItem: (skill: Skill, correct: boolean, responseMs: number) => void;
  finishDrill: (key: string, best: Best, perfect: boolean, lessonId?: string) => void;
}

type Persisted = Pick<
  ProgressState,
  'onboarded' | 'goalXp' | 'xp' | 'daily' | 'mastery' | 'bests' | 'shoeExact' | 'completedLessons'
>;

function persist(state: ProgressState) {
  const data: Persisted = {
    onboarded: state.onboarded,
    goalXp: state.goalXp,
    xp: state.xp,
    daily: state.daily,
    mastery: state.mastery,
    bests: state.bests,
    shoeExact: state.shoeExact,
    completedLessons: state.completedLessons,
  };
  // shortcut: escritura completa en cada cambio; suficiente para el volumen de una sesión de 3-5 min.
  Storage.set(KEY, JSON.stringify(data)).catch(() => undefined);
}

function isBetter(key: string, incoming: Best, prev: Best | undefined): boolean {
  if (!prev) return true;
  if (key === 'count-shoe') return (incoming.seconds ?? Infinity) < (prev.seconds ?? Infinity);
  if (incoming.correct !== prev.correct) return incoming.correct > prev.correct;
  return incoming.avgMs < prev.avgMs;
}

export const useProgress = create<ProgressState>((set, get) => ({
  loaded: false,
  onboarded: false,
  goalXp: 20,
  xp: 0,
  daily: {},
  mastery: {},
  bests: {},
  shoeExact: false,
  completedLessons: [],

  load: async () => {
    try {
      const raw = await Storage.get(KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<Persisted>;
        set({ ...parsed, completedLessons: parsed.completedLessons ?? [] });
      }
    } catch {
      // Sin datos persistidos todavía: se arranca con el estado inicial.
    }
    set({ loaded: true });
  },

  completeOnboarding: (goalXp) => {
    set({ onboarded: true, goalXp });
    persist(get());
  },

  completeLesson: (id) => {
    const state = get();
    if (state.completedLessons.includes(id)) return;
    set({ completedLessons: [...state.completedLessons, id] });
    persist(get());
  },

  recordItem: (skill, correct, responseMs) => {
    const state = get();
    const prev = state.mastery[skill] ?? createMastery(skill, 'hilo');
    const next = recordAttempt(prev, { correct, responseMs, now: Date.now() });
    const gained = correct ? 2 : 0;
    const day = todayKey();
    set({
      mastery: { ...state.mastery, [skill]: next },
      xp: state.xp + gained,
      daily: { ...state.daily, [day]: (state.daily[day] ?? 0) + gained },
    });
    persist(get());
  },

  finishDrill: (key, best, perfect, lessonId) => {
    const state = get();
    const gained = perfect ? 5 : 0;
    const day = todayKey();
    set({
      bests: isBetter(key, best, state.bests[key]) ? { ...state.bests, [key]: best } : state.bests,
      completedLessons:
        lessonId && !state.completedLessons.includes(lessonId)
          ? [...state.completedLessons, lessonId]
          : state.completedLessons,
      shoeExact: state.shoeExact || (key === 'count-shoe' && perfect),
      xp: state.xp + gained,
      daily: gained ? { ...state.daily, [day]: (state.daily[day] ?? 0) + gained } : state.daily,
    });
    persist(get());
  },
}));
