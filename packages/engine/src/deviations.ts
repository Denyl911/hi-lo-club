import { evaluateHand, isPair, nonAceValue } from './hand';
import type { Action, DecisionContext, Rank, TableRules } from './types';
import type { CountingSystem } from './counting';

export class UnsupportedSystemError extends Error {
  constructor(system: string) {
    super(`No verified index/deviation rule for system "${system}" yet`);
    this.name = 'UnsupportedSystemError';
  }
}

/**
 * Insurance is the first deviation and is system-dependent. Only the Hi-Lo
 * index (+3 true count) is implemented; other systems must not reuse it.
 */
export function takeInsurance(
  tc: number,
  system: CountingSystem,
  _rules: TableRules,
): boolean {
  if (system.id !== 'hilo') {
    throw new UnsupportedSystemError(system.id);
  }
  return tc >= 3;
}

interface DeviationRow {
  readonly total?: number;
  readonly pairTens?: boolean;
  readonly dealerTen?: boolean;
  readonly dealer?: Rank;
  readonly index: number;
  readonly action: Action;
}

const isTenRank = (rank: Rank): boolean => nonAceValue(rank) === 10;

// Schlesinger's Illustrious 18 (Hi-Lo, 6 decks S17), via Wizard of Odds.
// `index` is the true-count threshold with floor rounding (see BASES.md §3-4).
const ILLUSTRIOUS_18: readonly DeviationRow[] = [
  { total: 16, dealerTen: true, index: 0, action: 'stand' },
  { total: 15, dealerTen: true, index: 4, action: 'stand' },
  { pairTens: true, dealer: '5', index: 5, action: 'split' },
  { pairTens: true, dealer: '6', index: 4, action: 'split' },
  { total: 10, dealerTen: true, index: 4, action: 'double' },
  { total: 12, dealer: '3', index: 2, action: 'stand' },
  { total: 12, dealer: '2', index: 3, action: 'stand' },
  { total: 11, dealer: 'A', index: 1, action: 'double' },
  { total: 9, dealer: '2', index: 1, action: 'double' },
  { total: 10, dealer: 'A', index: 4, action: 'double' },
  { total: 9, dealer: '7', index: 3, action: 'double' },
  { total: 16, dealer: '9', index: 5, action: 'stand' },
  { total: 13, dealer: '2', index: -1, action: 'stand' },
  { total: 12, dealer: '4', index: 0, action: 'stand' },
  { total: 12, dealer: '5', index: -2, action: 'stand' },
  { total: 12, dealer: '6', index: -1, action: 'stand' },
  { total: 13, dealer: '3', index: -2, action: 'stand' },
];

// Fab 4: surrender when the true count reaches the index.
const FAB_4: readonly DeviationRow[] = [
  { total: 14, dealerTen: true, index: 3, action: 'surrender' },
  { total: 15, dealerTen: true, index: 0, action: 'surrender' },
  { total: 15, dealer: '9', index: 2, action: 'surrender' },
  { total: 15, dealer: 'A', index: 1, action: 'surrender' },
];

function matches(row: DeviationRow, ctx: DecisionContext, total: number): boolean {
  const dealer = ctx.dealerUp.rank;
  if (row.dealerTen && !isTenRank(dealer)) return false;
  if (row.dealer && dealer !== row.dealer) return false;
  if (row.pairTens) {
    return (
      ctx.hand.length === 2 &&
      ctx.hand.every((card) => isTenRank(card.rank))
    );
  }
  return row.total === total;
}

/**
 * Hi-Lo deviation for the given floored true count. Returns the deviation
 * action when the count reaches the index (and the action is allowed), or
 * null to play basic strategy. Surrender (Fab 4) takes priority over stands.
 * Other systems have no verified indices yet and throw (BASES.md §7).
 */
export function deviation(
  ctx: DecisionContext,
  tc: number,
  system: CountingSystem,
): Action | null {
  if (system.id !== 'hilo') {
    throw new UnsupportedSystemError(system.id);
  }
  const evaluation = evaluateHand(ctx.hand);
  if (evaluation.isSoft || evaluation.isBlackjack) return null;
  const tensPair =
    ctx.hand.length === 2 && ctx.hand.every((card) => isTenRank(card.rank));
  if (tensPair) {
    const tensRow = ILLUSTRIOUS_18.find(
      (row) => row.pairTens && matches(row, ctx, evaluation.total),
    );
    if (!tensRow) return null;
    return tc >= tensRow.index && ctx.allowed.includes(tensRow.action)
      ? tensRow.action
      : null;
  }
  if (isPair(ctx.hand)) return null;

  const total = evaluation.total;
  for (const row of FAB_4) {
    if (matches(row, ctx, total)) {
      return tc >= row.index && ctx.allowed.includes('surrender')
        ? 'surrender'
        : null;
    }
  }
  const row = ILLUSTRIOUS_18.find((candidate) => matches(candidate, ctx, total));
  if (!row) return null;
  return tc >= row.index && ctx.allowed.includes(row.action) ? row.action : null;
}
