import { describe, expect, test } from 'bun:test';
import type { Card } from '@bcg/engine';
import { cellForHand } from './strategyTable';

const card = (rank: Card['rank']): Card => ({ rank, suit: 'spades' });

describe('cellForHand', () => {
  test('pair of 8s against a 10', () => {
    expect(cellForHand([card('8'), card('8')], card('10'))).toEqual({ tab: 'Pares', row: '8,8', col: '10' });
  });

  test('face pair counts as tens, ace dealer stays ace', () => {
    expect(cellForHand([card('K'), card('K')], card('A'))).toEqual({ tab: 'Pares', row: '10,10', col: 'A' });
  });

  test('soft 18 against 6', () => {
    expect(cellForHand([card('A'), card('7')], card('6'))).toEqual({ tab: 'Suaves', row: 'A,7', col: '6' });
  });

  test('soft 13 falls in the A,2–3 bucket', () => {
    expect(cellForHand([card('A'), card('2')], card('5'))).toEqual({ tab: 'Suaves', row: 'A,2–3', col: '5' });
  });

  test('hard 16 against a face card maps to column 10', () => {
    expect(cellForHand([card('9'), card('7')], card('Q'))).toEqual({ tab: 'Duros', row: '16', col: '10' });
  });

  test('low hard totals bucket into 5–8 and blackjack into 17+', () => {
    expect(cellForHand([card('2'), card('3')], card('6'))).toEqual({ tab: 'Duros', row: '5–8', col: '6' });
    expect(cellForHand([card('A'), card('K')], card('6'))).toEqual({ tab: 'Duros', row: '17+', col: '6' });
  });
});
