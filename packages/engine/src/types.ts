export type Rank =
  | '2'
  | '3'
  | '4'
  | '5'
  | '6'
  | '7'
  | '8'
  | '9'
  | '10'
  | 'J'
  | 'Q'
  | 'K'
  | 'A';

export type Suit = 'spades' | 'hearts' | 'diamonds' | 'clubs';

export interface Card {
  readonly rank: Rank;
  readonly suit: Suit;
}

export type Action = 'hit' | 'stand' | 'double' | 'split' | 'surrender';

export interface TableRules {
  readonly decks: number;
  readonly dealerStandsSoft17: boolean;
  readonly doubleAfterSplit: boolean;
  readonly surrender: 'none' | 'late';
  readonly blackjackPays: '3:2' | '6:5';
}

export interface DecisionContext {
  readonly hand: readonly Card[];
  readonly dealerUp: Card;
  readonly rules: TableRules;
  readonly allowed: readonly Action[];
  /** False for a hand after a split; prevents splitting the same pair again. */
  readonly initial?: boolean;
}

export type SystemId = 'hilo' | 'ko' | 'omega2' | 'wong-halves';