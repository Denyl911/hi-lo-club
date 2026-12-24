import type { SystemId } from './types';

export interface MasteryState {
  readonly skillId: string;
  readonly system: SystemId;
  /** 0-1, exponentially decayed recent accuracy. */
  mastery: number;
  attempts: number;
  correct: number;
  currentStreak: number;
  bestStreak: number;
  avgResponseMs: number;
  lastPracticedAt?: number;
}

const MASTERY_HALF_LIFE_DAYS = 30;
const DAY_MS = 24 * 60 * 60 * 1000;

function clamp(value: number): number {
  return Math.max(0, Math.min(1, value));
}

export function createMastery(skillId: string, system: SystemId): MasteryState {
  return {
    skillId,
    system,
    mastery: 0,
    attempts: 0,
    correct: 0,
    currentStreak: 0,
    bestStreak: 0,
    avgResponseMs: 0,
  };
}

/**
 * Mastery is a weighted average of recent results where older attempts decay
 * with a 30-day half-life. This keeps the roadmap honest: a good old result
 * does not mask a current gap, but it also does not punish a long break.
 */
export function recordAttempt(
  state: MasteryState,
  input: { correct: boolean; responseMs: number; now: number },
): MasteryState {
  const daysSinceLast = state.lastPracticedAt
    ? Math.max(0, (input.now - state.lastPracticedAt) / DAY_MS)
    : 0;
  const decay = 0.5 ** (daysSinceLast / MASTERY_HALF_LIFE_DAYS);
  const denominator = state.attempts * decay + 1;
  const numerator = state.correct * decay + (input.correct ? 1 : 0);
  const attempts = state.attempts + 1;

  return {
    ...state,
    mastery: clamp(numerator / denominator),
    attempts,
    correct: state.correct + (input.correct ? 1 : 0),
    currentStreak: input.correct ? state.currentStreak + 1 : 0,
    bestStreak: Math.max(state.bestStreak, input.correct ? state.currentStreak + 1 : state.bestStreak),
    avgResponseMs:
      state.attempts === 0
        ? input.responseMs
        : (state.avgResponseMs * state.attempts + input.responseMs) / attempts,
    lastPracticedAt: input.now,
  };
}