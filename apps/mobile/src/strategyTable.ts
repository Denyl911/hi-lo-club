import { evaluateHand, isPair, type Card } from '@bcg/engine';

export type StrategyTab = 'Duros' | 'Suaves' | 'Pares';

export interface StrategyCellRef {
  tab: StrategyTab;
  row: string;
  col: string;
}

export const HEADER = ['2', '3', '4', '5', '6', '7', '8', '9', '10', 'A'];

export const TABLES: Record<StrategyTab, Array<[string, string[]]>> = {
  Duros: [
    ['5–8', Array(10).fill('H')],
    ['9', ['H', 'D', 'D', 'D', 'D', 'H', 'H', 'H', 'H', 'H']],
    ['10', ['D', 'D', 'D', 'D', 'D', 'D', 'D', 'D', 'H', 'H']],
    ['11', ['D', 'D', 'D', 'D', 'D', 'D', 'D', 'D', 'D', 'H']],
    ['12', ['H', 'H', 'S', 'S', 'S', 'H', 'H', 'H', 'H', 'H']],
    ['13–14', ['S', 'S', 'S', 'S', 'S', 'H', 'H', 'H', 'H', 'H']],
    ['15', ['S', 'S', 'S', 'S', 'S', 'H', 'H', 'H', 'R', 'H']],
    ['16', ['S', 'S', 'S', 'S', 'S', 'H', 'H', 'R', 'R', 'R']],
    ['17+', Array(10).fill('S')],
  ],
  Suaves: [
    ['A,2–3', ['H', 'H', 'H', 'D', 'D', 'H', 'H', 'H', 'H', 'H']],
    ['A,4–5', ['H', 'H', 'D', 'D', 'D', 'H', 'H', 'H', 'H', 'H']],
    ['A,6', ['H', 'D', 'D', 'D', 'D', 'H', 'H', 'H', 'H', 'H']],
    ['A,7', ['S', 'Ds', 'Ds', 'Ds', 'Ds', 'S', 'S', 'H', 'H', 'H']],
    ['A,8', Array(10).fill('S')],
    ['A,9', Array(10).fill('S')],
  ],
  Pares: [
    ['2,2', ['P', 'P', 'P', 'P', 'P', 'P', 'H', 'H', 'H', 'H']],
    ['3,3', ['P', 'P', 'P', 'P', 'P', 'P', 'H', 'H', 'H', 'H']],
    ['4,4', ['H', 'H', 'H', 'P', 'P', 'H', 'H', 'H', 'H', 'H']],
    ['5,5', ['D', 'D', 'D', 'D', 'D', 'D', 'D', 'D', 'H', 'H']],
    ['6,6', ['P', 'P', 'P', 'P', 'P', 'H', 'H', 'H', 'H', 'H']],
    ['7,7', ['P', 'P', 'P', 'P', 'P', 'P', 'H', 'H', 'H', 'H']],
    ['8,8', Array(10).fill('P')],
    ['9,9', ['P', 'P', 'P', 'P', 'P', 'S', 'P', 'P', 'S', 'S']],
    ['10,10', Array(10).fill('S')],
    ['A,A', Array(10).fill('P')],
  ],
};

function dealerColumn(rank: Card['rank']): string {
  return rank === '10' || rank === 'J' || rank === 'Q' || rank === 'K' ? '10' : rank;
}

function hardRow(total: number): string {
  if (total <= 8) return '5–8';
  if (total === 9) return '9';
  if (total === 10) return '10';
  if (total === 11) return '11';
  if (total === 12) return '12';
  if (total <= 14) return '13–14';
  if (total === 15) return '15';
  if (total === 16) return '16';
  return '17+';
}

function softRow(total: number): string {
  if (total <= 14) return 'A,2–3';
  if (total <= 16) return 'A,4–5';
  if (total === 17) return 'A,6';
  if (total === 18) return 'A,7';
  if (total === 19) return 'A,8';
  return 'A,9';
}

/** Celda de la tabla que corresponde a una mano contra la carta visible del dealer. */
export function cellForHand(hand: readonly Card[], dealerUp: Card): StrategyCellRef {
  const col = dealerColumn(dealerUp.rank);
  if (hand.length === 2 && isPair(hand)) {
    const rank = dealerColumn(hand[0]!.rank) === 'A' ? 'A' : dealerColumn(hand[0]!.rank);
    return { tab: 'Pares', row: `${rank},${rank}`, col };
  }
  const ev = evaluateHand(hand);
  if (ev.isBlackjack) return { tab: 'Duros', row: '17+', col };
  return ev.isSoft
    ? { tab: 'Suaves', row: softRow(ev.total), col }
    : { tab: 'Duros', row: hardRow(ev.total), col };
}

