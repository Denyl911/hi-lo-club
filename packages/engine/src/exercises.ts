import { createShoe } from './cards';
import { getCountingSystem, runningCount } from './counting';
import { mulberry32 } from './rng';
import { evaluateHand, isPair } from './hand';
import {
  allowedActions,
  basicStrategy,
  createDefaultRules,
  isSurrenderHand,
} from './strategy';

/** Strategy practice block (Unidad 2 lessons teach one block at a time). */
export type StrategyBlock = 'hard' | 'soft' | 'pair' | 'surrender';
import type { Action, Card, SystemId, TableRules } from './types';

export type ExerciseType =
  | 'value-rapid'
  | 'cancel-pair'
  | 'count-sequence'
  | 'count-shoe'
  | 'count-round'
  | 'strategy';

interface ExerciseBase {
  readonly id: string;
  readonly difficulty: number;
}

export interface ValueRapidExercise extends ExerciseBase {
  readonly type: 'value-rapid';
  readonly card: Card;
  readonly answer: number;
  readonly options: number[];
}

export interface CancelPairExercise extends ExerciseBase {
  readonly type: 'cancel-pair';
  readonly cards: [Card, Card];
  readonly answer: number;
  readonly options: number[];
}

export interface CountSequenceExercise extends ExerciseBase {
  readonly type: 'count-sequence';
  readonly cards: Card[];
  readonly answer: number;
}

export interface CountShoeExercise extends ExerciseBase {
  readonly type: 'count-shoe';
  /** All cards except the hidden one. */
  readonly cards: Card[];
  readonly hiddenCard: Card;
  /** Count of the visible cards, not including the hidden card. */
  readonly answer: number;
}

export interface CountRoundExercise extends ExerciseBase {
  readonly type: 'count-round';
  readonly playerCards: [Card, Card];
  readonly dealerUp: Card;
  readonly dealerHole: Card;
  readonly answerAfterUp: number;
  /** Count after the hole card is revealed. */
  readonly answer: number;
}

export interface StrategyExercise extends ExerciseBase {
  readonly type: 'strategy';
  readonly hand: [Card, Card];
  readonly dealerUp: Card;
  readonly rules: TableRules;
  readonly allowed: Action[];
  readonly answer: Action;
}

export type Exercise =
  | ValueRapidExercise
  | CancelPairExercise
  | CountSequenceExercise
  | CountShoeExercise
  | CountRoundExercise
  | StrategyExercise;

export interface ExerciseOptions {
  /** Base seed; every item in a session gets a deterministic derived seed. */
  readonly seed: number;
  readonly systemId?: SystemId;
  readonly decks?: number;
  readonly rules?: TableRules;
  readonly difficulty?: number;
  /** Override for count-sequence length (default: 5 + difficulty, capped 10). */
  readonly sequenceLength?: number;
  /** For strategy exercises: only draw hands from this block. */
  readonly block?: StrategyBlock;
}

function strategyBlockOf(hand: readonly Card[], dealerUp: Card, rules: TableRules): StrategyBlock {
  if (isPair(hand)) return 'pair';
  const evaluation = evaluateHand(hand);
  if (evaluation.isSoft) return 'soft';
  if (isSurrenderHand(evaluation.total, dealerUp.rank, rules)) return 'surrender';
  return 'hard';
}

function randomInt(random: () => number, min: number, max: number): number {
  return min + Math.floor(random() * (max - min + 1));
}

function drawMany(shoe: ReturnType<typeof createShoe>, count: number): Card[] {
  return Array.from({ length: count }, () => shoe.draw());
}

function uniqueSorted(values: Iterable<number>): number[] {
  return [...new Set(values)].sort((a, b) => a - b);
}

/**
 * Generates deterministic exercises. The same seed, type and options always
 * produce the same items, which is required for daily challenges and tests.
 */
export function generateExercise(
  type: ExerciseType,
  options: ExerciseOptions,
  index = 0,
): Exercise {
  const seed = options.seed + index * 1_000_003;
  const random = mulberry32(seed);
  const system = getCountingSystem(options.systemId ?? 'hilo');
  const decks = options.decks ?? 6;
  const rules = options.rules ?? createDefaultRules(decks);
  const difficulty = options.difficulty ?? 1;
  const id = `${type}-${options.seed}-${index}`;
  const shoe = createShoe(decks, 1, seed);

  switch (type) {
    case 'value-rapid': {
      const card = drawMany(shoe, 1)[0]!;
      const answer = system.values[card.rank];
      return {
        id,
        type,
        difficulty,
        card,
        answer,
        options: uniqueSorted(Object.values(system.values)),
      };
    }
    case 'cancel-pair': {
      const cards = drawMany(shoe, 2) as [Card, Card];
      const answer = system.values[cards[0]!.rank] + system.values[cards[1]!.rank];
      const values = Object.values(system.values);
      return {
        id,
        type,
        difficulty,
        cards,
        answer,
        options: uniqueSorted(
          values.flatMap((left) => values.map((right) => left + right)),
        ),
      };
    }
    case 'count-sequence': {
      const length = Math.max(
        2,
        Math.min(12, options.sequenceLength ?? 5 + (difficulty - 1)),
      );
      const cards = drawMany(shoe, length);
      return {
        id,
        type,
        difficulty,
        cards,
        answer: runningCount(cards, system, decks),
      };
    }
    case 'count-shoe': {
      const all = drawMany(shoe, decks * 52);
      const hiddenIndex = randomInt(random, 0, all.length - 1);
      const hiddenCard = all[hiddenIndex]!;
      const cards = all.filter((_, index) => index !== hiddenIndex);
      return {
        id,
        type,
        difficulty,
        cards,
        hiddenCard,
        answer: runningCount(cards, system, decks),
      };
    }
    case 'count-round': {
      const cards = drawMany(shoe, 4) as [Card, Card, Card, Card];
      const [playerCard1, playerCard2, dealerUp, dealerHole] = cards;
      const playerCards: [Card, Card] = [playerCard1, playerCard2];
      const visible = [playerCard1, playerCard2, dealerUp];
      return {
        id,
        type,
        difficulty,
        playerCards,
        dealerUp,
        dealerHole,
        answerAfterUp: runningCount(visible, system, decks),
        answer: runningCount(cards, system, decks),
      };
    }
    case 'strategy': {
      let cards = drawMany(shoe, 3);
      if (options.block) {
        let drawn = cards;
        for (let attempt = 0; attempt < 500; attempt += 1) {
          const [h0, h1] = drawn as [Card, Card];
          if (strategyBlockOf([h0, h1], drawn[2]!, rules) === options.block) break;
          drawn = drawMany(shoe, 3);
        }
        cards = drawn;
      }
      const hand = [cards[0]!, cards[1]!] as [Card, Card];
      const dealerUp = cards[2]!;
      const allowed = allowedActions(hand, dealerUp, rules);
      const answer = basicStrategy({ hand, dealerUp, rules, allowed });
      if (!allowed.includes(answer)) {
        throw new Error(`Generator produced a non-legal action: ${answer}`);
      }
      return {
        id,
        type,
        difficulty,
        hand,
        dealerUp,
        rules,
        allowed,
        answer,
      };
    }
  }
}

export function generateExercises(
  type: ExerciseType,
  options: ExerciseOptions,
  count = 1,
): Exercise[] {
  return Array.from({ length: count }, (_, index) =>
    generateExercise(type, options, index),
  );
}