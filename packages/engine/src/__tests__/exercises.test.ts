import { describe, expect, test } from 'bun:test';
import {
  generateExercises,
  type ExerciseType,
} from '../exercises';
import { getCountingSystem, runningCount } from '../counting';
import { basicStrategy, isSurrenderHand } from '../strategy';
import { createDefaultRules } from '../strategy';
import { evaluateHand, isPair } from '../hand';
import type { Card } from '../types';

const base = {
  seed: 12345,
  systemId: 'hilo' as const,
  decks: 6,
};

const cardKey = (card: Card) => `${card.rank}-${card.suit}`;

describe('exercise generation', () => {
  test('sessions are deterministic and have unique ids', () => {
    const types: ExerciseType[] = [
      'value-rapid',
      'cancel-pair',
      'count-sequence',
      'count-shoe',
      'count-round',
      'strategy',
    ];
    for (const type of types) {
      const a = generateExercises(type, { ...base, sequenceLength: 8 }, 8);
      const b = generateExercises(type, { ...base, sequenceLength: 8 }, 8);
      expect(a).toEqual(b);
      expect(new Set(a.map((exercise) => exercise.id)).size).toBe(8);
    }
  });

  test('value exercises return the system value and include it in options', () => {
    const system = getCountingSystem('hilo');
    for (const exercise of generateExercises('value-rapid', base, 30)) {
      if (exercise.type !== 'value-rapid') continue;
      expect(exercise.answer).toBe(system.values[exercise.card.rank]);
      expect(exercise.options).toContain(exercise.answer);
      expect(exercise.options).toEqual([-1, 0, 1]);
    }
  });

  test('cancel-pair exercises return the sum and offer five answers', () => {
    const system = getCountingSystem('hilo');
    for (const exercise of generateExercises('cancel-pair', base, 30)) {
      if (exercise.type !== 'cancel-pair') continue;
      expect(exercise.answer).toBe(
        system.values[exercise.cards[0]!.rank] +
          system.values[exercise.cards[1]!.rank],
      );
      expect(exercise.options).toEqual([-2, -1, 0, 1, 2]);
    }
  });

  test('count-sequence exercises match the running count', () => {
    const system = getCountingSystem('hilo');
    for (const exercise of generateExercises(
      'count-sequence',
      { ...base, sequenceLength: 9 },
      20,
    )) {
      if (exercise.type !== 'count-sequence') continue;
      expect(exercise.cards).toHaveLength(9);
      expect(exercise.answer).toBe(runningCount(exercise.cards, system, 6));
    }
  });

  test('count-shoe hides one card and counts the visible rest', () => {
    const system = getCountingSystem('hilo');
    for (const exercise of generateExercises('count-shoe', base, 5)) {
      if (exercise.type !== 'count-shoe') continue;
      expect(exercise.cards).toHaveLength(6 * 52 - 1);
      expect(exercise.cards).not.toContain(exercise.hiddenCard);
      expect(exercise.answer).toBe(
        runningCount(exercise.cards, system, 6),
      );

      const ranks = new Map<string, number>();
      for (const card of [...exercise.cards, exercise.hiddenCard]) {
        const key = card.rank;
        ranks.set(key, (ranks.get(key) ?? 0) + 1);
      }
      for (const rank of ranks.keys()) {
        expect(ranks.get(rank)).toBe(24);
      }
    }
  });

  test('count-round counts up and after the hole card', () => {
    const system = getCountingSystem('hilo');
    for (const exercise of generateExercises('count-round', base, 20)) {
      if (exercise.type !== 'count-round') continue;
      const all = [
        ...exercise.playerCards,
        exercise.dealerUp,
        exercise.dealerHole,
      ];
      expect(new Set(all.map(cardKey)).size).toBe(4);
      expect(exercise.answerAfterUp).toBe(
        runningCount(
          [exercise.playerCards[0], exercise.playerCards[1], exercise.dealerUp],
          system,
          6,
        ),
      );
      expect(exercise.answer).toBe(runningCount(all, system, 6));
    }
  });

  test('strategy exercises return an allowed, correct action', () => {
    const rules = createDefaultRules(6);
    for (const exercise of generateExercises(
      'strategy',
      { ...base, rules },
      200,
    )) {
      if (exercise.type !== 'strategy') continue;
      expect(exercise.hand).toHaveLength(2);
      expect(exercise.allowed.length).toBeGreaterThan(0);
      expect(exercise.allowed).toContain(exercise.answer);
      expect(exercise.answer).toBe(
        basicStrategy({
          hand: exercise.hand,
          dealerUp: exercise.dealerUp,
          rules: exercise.rules,
          allowed: exercise.allowed,
        }),
      );
    }
  });

  test('strategy exercises include pairs, doubles and splits', () => {
    const rules = createDefaultRules(6);
    const answers = new Set(
      generateExercises('strategy', { ...base, rules }, 300).map(
        (exercise) => (exercise.type === 'strategy' ? exercise.answer : null),
      ).filter((answer): answer is NonNullable<typeof answer> => answer !== null),
    );
    expect(answers.size).toBeGreaterThan(3);
  });

  test('strategy block filter only draws hands from that block', () => {
    const rules = createDefaultRules(6);
    for (const block of ['hard', 'soft', 'pair', 'surrender'] as const) {
      for (const exercise of generateExercises('strategy', { ...base, rules, block }, 25)) {
        if (exercise.type !== 'strategy') continue;
        const ev = evaluateHand(exercise.hand);
        if (block === 'pair') expect(isPair(exercise.hand)).toBe(true);
        if (block === 'soft') expect(ev.isSoft).toBe(true);
        if (block === 'hard') {
          expect(ev.isSoft).toBe(false);
          expect(isPair(exercise.hand)).toBe(false);
          expect(isSurrenderHand(ev.total, exercise.dealerUp.rank, rules)).toBe(false);
        }
        if (block === 'surrender') {
          expect(isSurrenderHand(ev.total, exercise.dealerUp.rank, rules)).toBe(true);
          expect(isPair(exercise.hand)).toBe(false);
        }
      }
    }
  });
});