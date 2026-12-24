import type { Card, Rank } from './types';

export interface HandEvaluation {
  readonly total: number;
  readonly isSoft: boolean;
  readonly isBlackjack: boolean;
}

export function nonAceValue(rank: Rank): number {
  return rank === 'A' ? 1 : rank === '10' || rank === 'J' || rank === 'Q' || rank === 'K' ? 10 : Number(rank);
}

/**
 * Evaluates a hand with all aces flexible. A hand is "soft" when at least one
 * ace is counted as 11 and the total is below 21 (so A+10 is a blackjack,
 * not a soft 21).
 */
export function evaluateHand(cards: readonly Card[]): HandEvaluation {
  if (cards.length === 0) throw new Error('Cannot evaluate an empty hand');

  let nonAce = 0;
  let aces = 0;
  for (const card of cards) {
    if (card.rank === 'A') aces += 1;
    else nonAce += nonAceValue(card.rank);
  }

  let total = nonAce + aces;
  let acesAsEleven = 0;
  while (acesAsEleven < aces && total + 10 <= 21) {
    total += 10;
    acesAsEleven += 1;
  }

  return {
    total,
    isSoft: acesAsEleven > 0 && total < 21,
    isBlackjack: cards.length === 2 && total === 21 && aces === 1,
  };
}

export function isPair(cards: readonly Card[]): boolean {
  return cards.length === 2 && cards[0]!.rank === cards[1]!.rank;
}

export function cardRankValue(rank: Rank): number {
  return nonAceValue(rank);
}