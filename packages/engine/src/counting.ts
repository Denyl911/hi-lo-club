import type { Card, Rank, SystemId } from './types';

export interface CountingSystem {
  readonly id: SystemId;
  readonly values: Record<Rank, number>;
  readonly balanced: boolean;
  /** Running count before any card is seen. */
  initialRunningCount(decks: number): number;
  /** Ranks tracked separately (Omega II counts aces apart). */
  readonly sideCounts?: readonly Rank[];
}

const HILO: Record<Rank, number> = {
  '2': 1,
  '3': 1,
  '4': 1,
  '5': 1,
  '6': 1,
  '7': 0,
  '8': 0,
  '9': 0,
  '10': -1,
  J: -1,
  Q: -1,
  K: -1,
  A: -1,
};

const KO: Record<Rank, number> = { ...HILO, '7': 1 };

const OMEGA_II: Record<Rank, number> = {
  '2': 1,
  '3': 1,
  '4': 2,
  '5': 2,
  '6': 2,
  '7': 1,
  '8': 0,
  '9': -1,
  '10': -2,
  J: -2,
  Q: -2,
  K: -2,
  A: 0,
};

const WONG_HALVES: Record<Rank, number> = {
  '2': 0.5,
  '3': 1,
  '4': 1,
  '5': 1.5,
  '6': 1,
  '7': 0.5,
  '8': 0,
  '9': -0.5,
  '10': -1,
  J: -1,
  Q: -1,
  K: -1,
  A: -1,
};

export const COUNTING_SYSTEMS: Record<SystemId, CountingSystem> = {
  hilo: {
    id: 'hilo',
    values: HILO,
    balanced: true,
    initialRunningCount: () => 0,
  },
  ko: {
    id: 'ko',
    values: KO,
    balanced: false,
    initialRunningCount: (decks) => 4 - 4 * decks,
  },
  omega2: {
    id: 'omega2',
    values: OMEGA_II,
    balanced: true,
    initialRunningCount: () => 0,
    sideCounts: ['A'],
  },
  'wong-halves': {
    id: 'wong-halves',
    values: WONG_HALVES,
    balanced: true,
    initialRunningCount: () => 0,
  },
};

export function getCountingSystem(id: SystemId): CountingSystem {
  return COUNTING_SYSTEMS[id];
}

export function runningCount(
  visible: readonly Card[],
  system: CountingSystem,
  decks: number,
): number {
  let count = system.initialRunningCount(decks);
  for (const card of visible) {
    count += system.values[card.rank];
  }
  return count;
}

/**
 * Single rounding convention: floor (toward negative infinity).
 * 7 / 2 -> 3, -7 / 2 -> -4. Deviation indices assume this convention.
 */
export function trueCount(rc: number, decksRemaining: number): number {
  if (decksRemaining <= 0) {
    throw new RangeError('decksRemaining must be greater than zero');
  }
  return Math.floor(rc / decksRemaining);
}