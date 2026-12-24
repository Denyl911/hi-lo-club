import type { Card, Rank, Suit } from './types';
import { shuffle } from './rng';

export const RANKS: readonly Rank[] = [
  '2',
  '3',
  '4',
  '5',
  '6',
  '7',
  '8',
  '9',
  '10',
  'J',
  'Q',
  'K',
  'A',
];

export const SUITS: readonly Suit[] = ['spades', 'hearts', 'diamonds', 'clubs'];

export function createDeck(): Card[] {
  return SUITS.flatMap((suit) => RANKS.map((rank) => ({ rank, suit })));
}

export interface Shoe {
  readonly decks: number;
  readonly penetration: number;
  readonly cardsRemaining: number;
  draw(): Card;
  exhausted(): boolean;
}

/**
 * Creates a shuffled shoe with an injectable seed. The same seed always
 * produces the same order, which is what makes daily shoes reproducible.
 */
export function createShoe(decks: number, penetration: number, seed: number): Shoe {
  if (!Number.isInteger(decks) || decks < 1 || decks > 8) {
    throw new RangeError('decks must be an integer between 1 and 8');
  }
  if (!(penetration >= 0 && penetration <= 1)) {
    throw new RangeError('penetration must be between 0 and 1');
  }

  const physicalCards = Array.from({ length: decks }, () => createDeck()).flat();
  const order = shuffle(physicalCards, seed);
  let cursor = 0;

  return {
    decks,
    penetration,
    get cardsRemaining() {
      return order.length - cursor;
    },
    draw() {
      if (cursor >= order.length) {
        throw new Error('Shoe exhausted');
      }
      return order[cursor++]!;
    },
    exhausted() {
      return cursor >= order.length;
    },
  };
}