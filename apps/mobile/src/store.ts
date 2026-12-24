import { create } from 'zustand';
import { storage as Storage } from './storage';
import {
  createMastery,
  createSrsCard,
  gradeForAnswer,
  recordAttempt,
  reviewSrsCard,
  type MasteryState,
} from '@bcg/engine';
import { todayKey, type Skill } from './progress';

const KEY = 'bcg-progress-v1';

export interface Best {
  correct: number;
  total: number;
  avgMs: number;
  seconds?: number;
}

/** FSRS card as persisted (dates as ISO strings); revived before reviewing. */
export interface StoredSrsCard {
  stability: number;
  difficulty: number;
  dueAt: string;
  lastReviewAt: string | null;
  state: number;
  scheduleStatus: string;
  cardId: string;
  reps: number;
  lapses: number;
  scheduledDays: number;
  learningStep: number;
}

type SrsCard = Awaited<ReturnType<typeof createSrsCard>>;

export function reviveSrsCard(card: StoredSrsCard): SrsCard {
  return {
    ...card,
    dueAt: new Date(card.dueAt),
    lastReviewAt: card.lastReviewAt ? new Date(card.lastReviewAt) : null,
  } as unknown as SrsCard;
}

export function serializeSrsCard(card: SrsCard): StoredSrsCard {
  return JSON.parse(JSON.stringify(card)) as StoredSrsCard;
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
  srsCards: Record<string, StoredSrsCard>;
  load: () => Promise<void>;
  completeOnboarding: (goalXp: number) => void;
  completeLesson: (id: string) => void;
  recordItem: (skill: Skill, correct: boolean, responseMs: number) => void;
  recordSrsReview: (key: string, correct: boolean, responseMs: number) => void;
  finishDrill: (key: string, best: Best, perfect: boolean, lessonId?: string) => void;
}

type Persisted = Pick<
  ProgressState,
  | 'onboarded'
  | 'goalXp'
  | 'xp'
  | 'daily'
  | 'mastery'
  | 'bests'
  | 'shoeExact'
  | 'completedLessons'
  | 'srsCards'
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
    srsCards: state.srsCards,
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
  srsCards: {},

  load: async () => {
    try {
      const raw = await Storage.get(KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<Persisted>;
        set({
          ...parsed,
          completedLessons: parsed.completedLessons ?? [],
          srsCards: parsed.srsCards ?? {},
        });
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

  recordSrsReview: (key, correct, responseMs) => {
    void (async () => {
      try {
        const existing = get().srsCards[key];
        const card = existing ? reviveSrsCard(existing) : await createSrsCard(new Date());
        const result = await reviewSrsCard({
          card,
          grade: gradeForAnswer(correct, responseMs, 3000),
          now: new Date(),
        });
        set({ srsCards: { ...get().srsCards, [key]: serializeSrsCard(result.card) } });
        persist(get());
      } catch (error) {
        // El SRS nunca debe bloquear el drill, pero el fallo debe verse.
        console.warn('recordSrsReview failed', error);
      }
    })();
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
