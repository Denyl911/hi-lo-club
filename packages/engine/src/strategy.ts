import { evaluateHand, isPair } from './hand';
import type { Action, Card, DecisionContext, Rank, TableRules } from './types';

const RANK_INDEX: Record<Rank, number> = {
  '2': 2,
  '3': 3,
  '4': 4,
  '5': 5,
  '6': 6,
  '7': 7,
  '8': 8,
  '9': 9,
  '10': 10,
  J: 11,
  Q: 12,
  K: 13,
  A: 14,
};

function inRange(rank: Rank, low: Rank, high: Rank): boolean {
  return RANK_INDEX[rank] >= RANK_INDEX[low] && RANK_INDEX[rank] <= RANK_INDEX[high];
}

function can(ctx: DecisionContext, action: Action): boolean {
  return ctx.allowed.includes(action);
}

export function isSurrenderHand(
  total: number,
  dealer: Rank,
  rules: TableRules,
): boolean {
  return (
    rules.surrender === 'late' &&
    ((total === 16 && inRange(dealer, '9', 'A')) ||
      (total === 15 && dealer === '10') ||
      (!rules.dealerStandsSoft17 &&
        dealer === 'A' &&
        (total === 15 || total === 17)))
  );
}

function choose(
  ctx: DecisionContext,
  preferred: readonly Action[],
  fallback: readonly Action[],
): Action {
  for (const action of preferred) if (can(ctx, action)) return action;
  for (const action of fallback) if (can(ctx, action)) return action;
  const ordered: Action[] = ['stand', 'hit', 'double', 'split', 'surrender'];
  return ordered.find((action) => can(ctx, action)) ?? 'stand';
}

function hardTotal(
  total: number,
  dealer: Rank,
  ctx: DecisionContext,
): Action {
  const { rules } = ctx;
  const double = can(ctx, 'double');

  if (total <= 8) return choose(ctx, ['hit'], []);
  if (total === 9) {
    return double && inRange(dealer, '3', '6')
      ? choose(ctx, ['double'], ['hit'])
      : choose(ctx, ['hit'], []);
  }
  if (total === 10) {
    return double && inRange(dealer, '2', '9')
      ? choose(ctx, ['double'], ['hit'])
      : choose(ctx, ['hit'], []);
  }
  if (total === 11) {
    const canDoubleVsAce = rules.dealerStandsSoft17 ? false : true;
    return double && (dealer !== 'A' || canDoubleVsAce)
      ? choose(ctx, ['double'], ['hit'])
      : choose(ctx, ['hit'], []);
  }
  if (total === 12) {
    return inRange(dealer, '4', '6')
      ? choose(ctx, ['stand'], ['hit'])
      : choose(ctx, ['hit'], []);
  }
  if (total >= 13 && total <= 16) {
    if (can(ctx, 'surrender') && isSurrenderHand(total, dealer, rules)) {
      return 'surrender';
    }
    return inRange(dealer, '2', '6')
      ? choose(ctx, ['stand'], ['hit'])
      : choose(ctx, ['hit'], []);
  }
  if (total === 17) {
    if (can(ctx, 'surrender') && isSurrenderHand(total, dealer, rules)) {
      return 'surrender';
    }
    return choose(ctx, ['stand'], ['hit']);
  }
  if (total === 18) {
    // Hard 18 always stands; soft 18 is handled by softTotal.
    return choose(ctx, ['stand'], ['hit']);
  }
  return choose(ctx, ['stand'], ['hit']);
}

function softTotal(total: number, dealer: Rank, ctx: DecisionContext): Action {
  const double = can(ctx, 'double');
  const doubleAgainst = (low: Rank, high: Rank): boolean =>
    double && inRange(dealer, low, high);

  switch (total) {
    case 13:
    case 14:
      return doubleAgainst('5', '6')
        ? choose(ctx, ['double'], ['hit'])
        : choose(ctx, ['hit'], []);
    case 15:
    case 16:
      return doubleAgainst('4', '6')
        ? choose(ctx, ['double'], ['hit'])
        : choose(ctx, ['hit'], []);
    case 17:
      return doubleAgainst('3', '6')
        ? choose(ctx, ['double'], ['hit'])
        : choose(ctx, ['hit'], []);
    case 18:
      if (doubleAgainst('3', '6')) return choose(ctx, ['double'], ['hit']);
      if (!ctx.rules.dealerStandsSoft17 && dealer === '2' && double) {
        return choose(ctx, ['double'], ['hit']);
      }
      return inRange(dealer, '2', '8')
        ? choose(ctx, ['stand'], ['hit'])
        : choose(ctx, ['hit'], ['stand']);
    case 19:
      if (!ctx.rules.dealerStandsSoft17 && dealer === '6' && double) {
        return choose(ctx, ['double'], ['hit']);
      }
      return choose(ctx, ['stand'], ['hit']);
    case 20:
      return choose(ctx, ['stand'], ['hit']);
    default:
      return choose(ctx, ['hit'], []);
  }
}

function pairAction(rank: Rank, dealer: Rank, ctx: DecisionContext): Action {
  const { rules } = ctx;
  const canSplit = can(ctx, 'split');
  const das = rules.doubleAfterSplit;

  switch (rank) {
    case 'A':
      return canSplit ? 'split' : choose(ctx, ['hit'], []);
    case '10':
      return choose(ctx, ['stand'], ['hit']);
    case '9':
      if (canSplit && (inRange(dealer, '2', '6') || inRange(dealer, '8', '9'))) {
        return 'split';
      }
      return hardTotal(18, dealer, ctx);
    case '8':
      if (canSplit) return 'split';
      return hardTotal(16, dealer, ctx);
    case '7':
      if (canSplit && inRange(dealer, '2', '7')) return 'split';
      return hardTotal(14, dealer, ctx);
    case '6':
      if (
        canSplit &&
        (das ? inRange(dealer, '2', '6') : inRange(dealer, '3', '6'))
      ) {
        return 'split';
      }
      return hardTotal(12, dealer, ctx);
    case '5':
      // Never split fives; play them as a hard 10.
      return hardTotal(10, dealer, ctx);
    case '4':
      if (canSplit && das && inRange(dealer, '5', '6')) return 'split';
      return hardTotal(8, dealer, ctx);
    case '3':
      if (
        canSplit &&
        (das ? inRange(dealer, '2', '7') : inRange(dealer, '3', '7'))
      ) {
        return 'split';
      }
      return hardTotal(6, dealer, ctx);
    case '2':
      if (
        canSplit &&
        (das ? inRange(dealer, '2', '7') : inRange(dealer, '3', '7'))
      ) {
        return 'split';
      }
      return hardTotal(4, dealer, ctx);
    default:
      return choose(ctx, ['hit'], []);
  }
}

/**
 * Basic strategy for 4-8 decks. The default table assumes double any two
 * cards, double after split when the rules allow it, and late surrender.
 * H17 additionally surrenders 15 and hard 17 against an ace, doubles
 * soft 18 against 2 and soft 19 against 6 (see BASES.md §2).
 */
export function basicStrategy(ctx: DecisionContext): Action {
  if (ctx.allowed.length === 0) throw new Error('DecisionContext has no allowed actions');
  const evaluation = evaluateHand(ctx.hand);

  if (evaluation.isBlackjack) {
    return can(ctx, 'stand') ? 'stand' : 'hit';
  }

  if (ctx.initial !== false && ctx.hand.length === 2 && isPair(ctx.hand)) {
    return pairAction(ctx.hand[0]!.rank, ctx.dealerUp.rank, ctx);
  }

  return evaluation.isSoft
    ? softTotal(evaluation.total, ctx.dealerUp.rank, ctx)
    : hardTotal(evaluation.total, ctx.dealerUp.rank, ctx);
}

export function isSurrenderAllowed(rules: TableRules): boolean {
  return rules.surrender === 'late';
}

export function createDefaultRules(decks = 6): TableRules {
  return {
    decks,
    dealerStandsSoft17: true,
    doubleAfterSplit: true,
    surrender: 'late',
    blackjackPays: '3:2',
  };
}

/**
 * Actions the player may legally request for an initial two-card hand.
 * Basic strategy still chooses the best among these; this helper is for drills
 * and UI enabling/disabling buttons.
 */
export function allowedActions(
  hand: readonly Card[],
  dealerUp: Card,
  rules: TableRules,
  initial = true,
): Action[] {
  const evaluation = evaluateHand(hand);
  if (evaluation.isBlackjack) return ['stand'];

  const actions: Action[] = ['hit', 'stand'];
  if (!initial) {
    if (hand.length === 2 && rules.doubleAfterSplit) actions.push('double');
    return actions;
  }
  if (hand.length === 2) {
    actions.push('double');
    if (isPair(hand)) actions.push('split');
    if (!evaluation.isSoft && isSurrenderHand(evaluation.total, dealerUp.rank, rules)) {
      actions.push('surrender');
    }
  }
  return actions;
}