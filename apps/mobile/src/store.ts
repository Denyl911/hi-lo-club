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
import { dueSrsKeys, starsForResult, todayKey, type Skill } from './progress';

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

export interface TelemetryCounters {
  sessions: number;
  drillsFinished: number;
  lessonsCompleted: number;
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
  stars: Record<string, number>;
  completedLessons: string[];
  completedExercises: Record<string, boolean>;
  srsCards: Record<string, StoredSrsCard>;
  telemetryOptIn: boolean;
  telemetry: TelemetryCounters;
  load: () => Promise<void>;
  completeOnboarding: (goalXp: number) => void;
  completeLesson: (id: string) => void;
  recordItem: (skill: Skill, correct: boolean, responseMs: number) => void;
  recordSrsReview: (key: string, correct: boolean, responseMs: number) => void;
  setTelemetryOptIn: (value: boolean) => void;
  finishDrill: (key: string, best: Best, perfect: boolean, lessonId?: string, exerciseKey?: string) => void;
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
  | 'stars'
  | 'completedLessons'
  | 'completedExercises'
  | 'srsCards'
  | 'telemetryOptIn'
  | 'telemetry'
>;

function reminderState(state: ProgressState) {
  return {
    goalMetToday: (state.daily[todayKey()] ?? 0) >= state.goalXp,
    hasDueCards: dueSrsKeys(state.srsCards).length > 0,
  };
}

function syncReminderNow(state: ProgressState) {
  void import('./notifications')
    .then((m) => m.syncDailyReminder(reminderState(state)))
    .catch(() => undefined);
}

function requestReminderNow(state: ProgressState) {
  void import('./notifications')
    .then((m) => m.requestPermissionAndSync(reminderState(state)))
    .catch(() => undefined);
}

function persist(state: ProgressState) {
  const data: Persisted = {
    onboarded: state.onboarded,
    goalXp: state.goalXp,
    xp: state.xp,
    daily: state.daily,
    mastery: state.mastery,
    bests: state.bests,
    shoeExact: state.shoeExact,
    stars: state.stars,
    completedLessons: state.completedLessons,
    completedExercises: state.completedExercises,
    srsCards: state.srsCards,
    telemetryOptIn: state.telemetryOptIn,
    telemetry: state.telemetry,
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
  stars: {},
  completedLessons: [],
  completedExercises: {},
  srsCards: {},
  telemetryOptIn: false,
  telemetry: { sessions: 0, drillsFinished: 0, lessonsCompleted: 0 },

  load: async () => {
    try {
      const raw = await Storage.get(KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<Persisted>;
        set({
          ...parsed,
          completedLessons: parsed.completedLessons ?? [],
          stars: parsed.stars ?? {},
          completedExercises: parsed.completedExercises ?? {},
          srsCards: parsed.srsCards ?? {},
          telemetryOptIn: parsed.telemetryOptIn ?? false,
          telemetry: {
            sessions: 0,
            drillsFinished: 0,
            lessonsCompleted: 0,
            ...(parsed.telemetry ?? {}),
          },
        });
      }
    } catch {
      // Sin datos persistidos todavía: se arranca con el estado inicial.
    }
    if (get().telemetryOptIn) {
      set({ telemetry: { ...get().telemetry, sessions: get().telemetry.sessions + 1 } });
      persist(get());
    }
    set({ loaded: true });
    if (get().onboarded) syncReminderNow(get());
  },

  completeOnboarding: (goalXp) => {
    set({ onboarded: true, goalXp });
    persist(get());
    syncReminderNow(get());
  },

  setTelemetryOptIn: (value) => {
    set({ telemetryOptIn: value });
    persist(get());
  },

  completeLesson: (id) => {
    const state = get();
    if (state.completedLessons.includes(id)) return;
    const firstCompletion = state.completedLessons.length === 0;
    set({
      completedLessons: [...state.completedLessons, id],
      telemetry: state.telemetryOptIn
        ? { ...state.telemetry, lessonsCompleted: state.telemetry.lessonsCompleted + 1 }
        : state.telemetry,
    });
    persist(get());
    // Permiso del recordatorio: solo tras completar la primera lección (DESIGN.md §9).
    if (firstCompletion) requestReminderNow(get());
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
    const crossedGoal =
      gained > 0 &&
      (state.daily[day] ?? 0) < state.goalXp &&
      (state.daily[day] ?? 0) + gained >= state.goalXp;
    if (crossedGoal) syncReminderNow(get());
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

  finishDrill: (key, best, perfect, lessonId, exerciseKey) => {
    const state = get();
    const gained = perfect ? 5 : 0;
    const day = todayKey();
    const firstCompletion =
      !!lessonId &&
      state.completedLessons.length === 0 &&
      !state.completedLessons.includes(lessonId);
    const lessonCompletedNow =
      !!lessonId && !state.completedLessons.includes(lessonId);
    const newBest = isBetter(key, best, state.bests[key]);
    const earned = starsForResult(key, best, state.bests['count-shoe']?.seconds);
    let stars = state.stars;
    if (earned > 0) {
      stars = { ...state.stars, [key]: Math.max(state.stars[key] ?? 0, earned) };
      if (lessonCompletedNow) stars[lessonId!] = Math.max(stars[lessonId!] ?? 0, earned);
      if (exerciseKey) stars[exerciseKey] = Math.max(stars[exerciseKey] ?? 0, earned);
    }
    const completedExercises =
      lessonId && exerciseKey
        ? { ...state.completedExercises, [exerciseKey]: true }
        : state.completedExercises;
    set({
      stars,
      completedExercises,
      bests: newBest ? { ...state.bests, [key]: best } : state.bests,
      telemetry: state.telemetryOptIn
        ? {
            ...state.telemetry,
            drillsFinished: state.telemetry.drillsFinished + 1,
            lessonsCompleted: state.telemetry.lessonsCompleted + (lessonCompletedNow ? 1 : 0),
          }
        : state.telemetry,
      completedLessons: lessonCompletedNow
        ? [...state.completedLessons, lessonId!]
        : state.completedLessons,
      shoeExact: state.shoeExact || (key === 'count-shoe' && perfect),
      xp: state.xp + gained,
      daily: gained ? { ...state.daily, [day]: (state.daily[day] ?? 0) + gained } : state.daily,
    });
    persist(get());
    if (firstCompletion) requestReminderNow(get());
    else syncReminderNow(get());
  },
}));
