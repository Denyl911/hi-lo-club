import { describe, expect, test } from 'bun:test';
import { Rating } from 'ts-fsrs';
import {
  basicStrategy,
  createShoe,
  createSrsCard,
  evaluateHand,
  getCountingSystem,
  gradeForAnswer,
  isPair,
  recommendedBet,
  recordAttempt,
  reviewSrsCard,
  runningCount,
  trueCount,
  type Action,
  type Card,
  type DecisionContext,
  type SystemId,
  type TableRules,
} from '../index';

const rules: TableRules = {
  decks: 6,
  dealerStandsSoft17: true,
  doubleAfterSplit: true,
  surrender: 'none',
  blackjackPays: '3:2',
};

const lateSurrender: TableRules = { ...rules, surrender: 'late' };

function card(rank: Card['rank'], suit: Card['suit'] = 'hearts'): Card {
  return { rank, suit };
}

function hand(...ranks: Card['rank'][]): Card[] {
  return ranks.map((rank, index) => card(rank, (['hearts', 'spades', 'diamonds', 'clubs'] as const)[index % 4]!));
}

function decide(
  cards: Card[],
  dealer: Card['rank'],
  options: { allowed?: Action[]; rules?: TableRules } = {},
): Action {
  const ctx: DecisionContext = {
    hand: cards,
    dealerUp: card(dealer),
    rules: options.rules ?? rules,
    allowed: options.allowed ?? ['hit', 'stand', 'double', 'split', 'surrender'],
  };
  return basicStrategy(ctx);
}

describe('shoes and counting', () => {
  test('a seeded shoe is deterministic and exhausts in order', () => {
    const a = createShoe(6, 0.75, 42);
    const b = createShoe(6, 0.75, 42);
    const drawnA = Array.from({ length: 312 }, () => a.draw());
    const drawnB = Array.from({ length: 312 }, () => b.draw());
    expect(drawnA).toEqual(drawnB);
    expect(a.cardsRemaining).toBe(0);
    expect(a.exhausted()).toBe(true);
    expect(() => a.draw()).toThrow('Shoe exhausted');
  });

  test('different seeds produce different shoes', () => {
    const a = createShoe(1, 1, 1);
    const b = createShoe(1, 1, 2);
    const drawAll = (shoe: ReturnType<typeof createShoe>) => {
      const cards: Card[] = [];
      while (!shoe.exhausted()) cards.push(shoe.draw());
      return cards;
    };
    expect(drawAll(a)).not.toEqual(drawAll(b));
  });

  test('Hi-Lo values and a full balanced shoe return to zero', () => {
    const shoe = createShoe(6, 1, 7);
    const seen: Card[] = [];
    while (!shoe.exhausted()) seen.push(shoe.draw());
    expect(runningCount(seen, getCountingSystem('hilo'), 6)).toBe(0);
  });

  test('KO values: 7 counts +1 and a full shoe ends at +4 (IRC -20 + net +24)', () => {
    const ko = getCountingSystem('ko');
    expect(ko.values['7']).toBe(1);
    expect(ko.initialRunningCount(6)).toBe(-20);
    const shoe = createShoe(6, 1, 9);
    const seen: Card[] = [];
    while (!shoe.exhausted()) seen.push(shoe.draw());
    expect(runningCount(seen, ko, 6)).toBe(4);
  });

  test('all counting system values match BASES.md §1', () => {
    const expected: Record<string, Record<string, number>> = {
      hilo: { '2': 1, '3': 1, '4': 1, '5': 1, '6': 1, '7': 0, '8': 0, '9': 0, '10': -1, J: -1, Q: -1, K: -1, A: -1 },
      ko: { '2': 1, '3': 1, '4': 1, '5': 1, '6': 1, '7': 1, '8': 0, '9': 0, '10': -1, J: -1, Q: -1, K: -1, A: -1 },
      omega2: { '2': 1, '3': 1, '4': 2, '5': 2, '6': 2, '7': 1, '8': 0, '9': -1, '10': -2, J: -2, Q: -2, K: -2, A: 0 },
      'wong-halves': { '2': 0.5, '3': 1, '4': 1, '5': 1.5, '6': 1, '7': 0.5, '8': 0, '9': -0.5, '10': -1, J: -1, Q: -1, K: -1, A: -1 },
    };
    for (const [id, values] of Object.entries(expected)) {
      expect(getCountingSystem(id as SystemId).values).toEqual(values);
    }
    expect(getCountingSystem('omega2').sideCounts).toEqual(['A']);
  });

  test('true count floors (BASES.md §3): -7 / 2 -> -4', () => {
    expect(trueCount(7, 2)).toBe(3);
    expect(trueCount(-7, 2)).toBe(-4);
    expect(trueCount(-1, 2)).toBe(-1);
    expect(trueCount(6, 2)).toBe(3);
    expect(() => trueCount(5, 0)).toThrow(RangeError);
  });
});

describe('hand evaluation', () => {
  test('aces flex and soft hands are distinguished', () => {
    expect(evaluateHand(hand('A', 'A'))).toMatchObject({ total: 12, isSoft: true, isBlackjack: false });
    expect(evaluateHand(hand('A', '6'))).toMatchObject({ total: 17, isSoft: true });
    expect(evaluateHand(hand('A', '10'))).toMatchObject({ total: 21, isSoft: false, isBlackjack: true });
    expect(evaluateHand(hand('K', 'Q'))).toMatchObject({ total: 20, isSoft: false });
    expect(evaluateHand(hand('A', 'A', '6'))).toMatchObject({ total: 18, isSoft: true });
  });

  test('pairs are detected only on two-card hands', () => {
    expect(isPair(hand('8', '8'))).toBe(true);
    expect(isPair(hand('8', '8', '8'))).toBe(false);
  });
});

describe('basic strategy', () => {
  test('hard totals follow the S17 table', () => {
    expect(decide(hand('6', '10'), '10')).toBe('hit');
    expect(decide(hand('6', '10'), '10', { rules: lateSurrender })).toBe('surrender');
    expect(decide(hand('5', '10'), '10', { rules: lateSurrender })).toBe('surrender');
    expect(decide(hand('2', '10'), '4')).toBe('stand');
    expect(decide(hand('2', '10'), '7')).toBe('hit');
    expect(decide(hand('2', '9'), 'A')).toBe('hit');
    expect(decide(hand('8', '10'), '9')).toBe('stand');
    expect(decide(hand('A', '7'), '9')).toBe('hit');
  });

  test('doubles and soft hands', () => {
    expect(decide(hand('5', '6'), '6')).toBe('double');
    expect(decide(hand('A', '7'), '3')).toBe('double');
    expect(decide(hand('A', '7'), '9')).toBe('hit');
    expect(decide(hand('A', '7'), '2')).toBe('stand');
  });

  test('eleven vs ace depends on S17/H17', () => {
    expect(decide(hand('5', '6'), 'A')).toBe('hit');
    expect(decide(hand('5', '6'), 'A', { rules: { ...rules, dealerStandsSoft17: false } })).toBe('double');
  });

  test('pairs follow the DAS rules', () => {
    expect(decide(hand('8', '8'), '10')).toBe('split');
    expect(decide(hand('5', '5'), '9')).toBe('double');
    expect(decide(hand('5', '5'), '10')).toBe('hit');
    expect(decide(hand('10', '10'), '6')).toBe('stand');
    expect(decide(hand('A', 'A'), '6')).toBe('split');
    expect(decide(hand('9', '9'), '9')).toBe('split');
    expect(decide(hand('9', '9'), '10')).toBe('stand');
    expect(decide(hand('2', '2'), '2')).toBe('split');
    expect(decide(hand('2', '2'), '2', { rules: { ...rules, doubleAfterSplit: false } })).toBe('hit');
    expect(decide(hand('6', '6'), '2', { rules: { ...rules, doubleAfterSplit: false } })).toBe('hit');
    expect(decide(hand('4', '4'), '5', { rules: { ...rules, doubleAfterSplit: false } })).toBe('hit');
  });

  test('every covered combination returns an allowed action', () => {
    const allowed: Action[] = ['hit', 'stand', 'double', 'split', 'surrender'];
    const hardCards: Partial<Record<number, Card[]>> = {
      4: hand('2', '2'), 5: hand('2', '3'), 6: hand('2', '4'), 7: hand('2', '5'),
      8: hand('2', '6'), 9: hand('2', '7'), 10: hand('2', '8'), 11: hand('2', '9'),
      12: hand('2', '10'), 13: hand('3', '10'), 14: hand('4', '10'), 15: hand('5', '10'),
      16: hand('6', '10'), 17: hand('7', '10'), 18: hand('8', '10'), 19: hand('9', '10'),
      20: hand('K', 'Q'), 21: hand('7', '7', '7'),
    };
    for (const [total, cards] of Object.entries(hardCards)) {
      for (let dealer = 2; dealer <= 14; dealer++) {
        const rank = String(dealer) as Card['rank'];
        expect(allowed).toContain(decide(cards!, rank));
      }
    }
    for (let total = 13; total <= 20; total++) {
      const cards = hand('A', String(total - 11) as Card['rank']);
      for (let dealer = 2; dealer <= 14; dealer++) {
        expect(allowed).toContain(decide(cards, String(dealer) as Card['rank']));
      }
    }
    const pairRanks: Card['rank'][] = ['2', '3', '4', '5', '6', '7', '8', '9', '10', 'A'];
    for (const rank of pairRanks) {
      const cards = hand(rank, rank);
      for (let dealer = 2; dealer <= 14; dealer++) {
        expect(allowed).toContain(decide(cards, String(dealer) as Card['rank']));
      }
    }
  });
});

describe('mastery and betting', () => {
  test('mastery moves with results and decays over time', () => {
    const now = new Date('2026-12-22T12:00:00Z').getTime();
    let state = recordAttempt(
      { skillId: 'hilo.valores', system: 'hilo', mastery: 0, attempts: 0, correct: 0, currentStreak: 0, bestStreak: 0, avgResponseMs: 0 },
      { correct: true, responseMs: 800, now },
    );
    expect(state.mastery).toBe(1);
    state = recordAttempt(state, { correct: false, responseMs: 2000, now: now + 1000 });
    expect(state.mastery).toBeLessThan(1);
    expect(state.currentStreak).toBe(0);
    const decayed = recordAttempt(
      { ...state, lastPracticedAt: now },
      { correct: true, responseMs: 800, now: now + 60 * 24 * 60 * 60 * 1000 },
    );
    expect(decayed.mastery).toBeGreaterThan(state.mastery);
  });

  test('bet ramp scales with true count and caps at bankroll', () => {
    expect(recommendedBet({ trueCount: 1, bankroll: 1000, baseBet: 10 })).toBe(10);
    expect(recommendedBet({ trueCount: 2, bankroll: 1000, baseBet: 10 })).toBe(15);
    expect(recommendedBet({ trueCount: 5, bankroll: 1000, baseBet: 10 })).toBe(40);
    expect(recommendedBet({ trueCount: 5, bankroll: 25, baseBet: 10 })).toBe(25);
  });

  test('FSRS schedules a new card and grades answers automatically', async () => {
    const now = new Date('2026-12-22T12:00:00Z');
    const card = await createSrsCard(now);
    const result = await reviewSrsCard({ card, grade: Rating.Again, now });
    expect(result.nextReviewAt.getTime()).toBeGreaterThan(now.getTime());
    expect(result.repetitions).toBeGreaterThan(0);
    expect(gradeForAnswer(false, 1000, 3000)).toBe(Rating.Again);
    expect(gradeForAnswer(true, 10000, 3000)).toBe(Rating.Hard);
    expect(gradeForAnswer(true, 1000, 3000)).toBe(Rating.Good);
  });

  test('FSRS card survives a JSON roundtrip (dueAt revived as Date)', async () => {
    const now = new Date('2026-12-22T12:00:00Z');
    const card = await createSrsCard(now);
    const reviewed = await reviewSrsCard({ card, grade: Rating.Good, now });
    const stored = JSON.parse(JSON.stringify(reviewed.card));
    const revived = {
      ...stored,
      dueAt: new Date(stored.dueAt),
      lastReviewAt: stored.lastReviewAt ? new Date(stored.lastReviewAt) : null,
    };
    const again = await reviewSrsCard({ card: revived, grade: Rating.Good, now });
    expect(again.repetitions).toBe(reviewed.repetitions + 1);
    expect(again.nextReviewAt.getTime()).toBeGreaterThan(now.getTime());
  });
});