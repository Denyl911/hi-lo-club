import { describe, expect, test } from 'bun:test';
import { deviation, takeInsurance, UnsupportedSystemError } from '../deviations';
import { getCountingSystem } from '../counting';
import { allowedActions, createDefaultRules } from '../strategy';
import type { Action, Card } from '../types';

const HILO = getCountingSystem('hilo');

function card(rank: Card['rank'], suit: Card['suit'] = 'hearts'): Card {
  return { rank, suit };
}

function hand(...ranks: Card['rank'][]): Card[] {
  return ranks.map((rank, index) =>
    card(rank, (['hearts', 'spades', 'diamonds', 'clubs'] as const)[index % 4]!),
  );
}

function deviate(cards: Card[], dealer: Card['rank'], tc: number): Action | null {
  const rules = createDefaultRules(6);
  const dealerUp = card(dealer);
  const allowed = allowedActions(cards, dealerUp, rules);
  // Late-surrender games offer surrender on two-card hands even where basic
  // strategy would not choose it; deviation() only checks ctx.allowed.
  if (cards.length === 2 && !allowed.includes('surrender')) allowed.push('surrender');
  return deviation({ hand: cards, dealerUp, rules, allowed }, tc, HILO);
}

// BASES.md §4: rule, index, deviation action. Tested at index-1, index, index+1.
const ILLUSTRIOUS_18: Array<{
  ranks: Card['rank'][];
  dealer: Card['rank'];
  index: number;
  action: Action;
}> = [
  { ranks: ['6', '10'], dealer: '10', index: 0, action: 'stand' },
  { ranks: ['5', '10'], dealer: '10', index: 4, action: 'stand' },
  { ranks: ['10', '10'], dealer: '5', index: 5, action: 'split' },
  { ranks: ['10', '10'], dealer: '6', index: 4, action: 'split' },
  { ranks: ['2', '8'], dealer: '10', index: 4, action: 'double' },
  { ranks: ['2', '10'], dealer: '3', index: 2, action: 'stand' },
  { ranks: ['2', '10'], dealer: '2', index: 3, action: 'stand' },
  { ranks: ['5', '6'], dealer: 'A', index: 1, action: 'double' },
  { ranks: ['2', '7'], dealer: '2', index: 1, action: 'double' },
  { ranks: ['2', '8'], dealer: 'A', index: 4, action: 'double' },
  { ranks: ['2', '7'], dealer: '7', index: 3, action: 'double' },
  { ranks: ['6', '10'], dealer: '9', index: 5, action: 'stand' },
  { ranks: ['3', '10'], dealer: '2', index: -1, action: 'stand' },
  { ranks: ['2', '10'], dealer: '4', index: 0, action: 'stand' },
  { ranks: ['2', '10'], dealer: '5', index: -2, action: 'stand' },
  { ranks: ['2', '10'], dealer: '6', index: -1, action: 'stand' },
  { ranks: ['3', '10'], dealer: '3', index: -2, action: 'stand' },
];

for (const row of ILLUSTRIOUS_18) {
  const name = `${row.ranks.join('+')} vs ${row.dealer} @ ${row.index}`;
  test(`I18 ${name}: below index plays basic (null)`, () => {
    // 15 vs 10 below its stand index still surrenders via Fab 4 (index 0).
    const expected = row.ranks.join('+') === '5+10' && row.dealer === '10' ? 'surrender' : null;
    expect(deviate(hand(...row.ranks), row.dealer, row.index - 1)).toBe(expected);
  });
  test(`I18 ${name}: at and above index deviates`, () => {
    // 15 vs 10 at TC >= 4 hits both indices; Fab 4 surrender has priority.
    const expected =
      row.ranks.join('+') === '5+10' && row.dealer === '10' ? 'surrender' : row.action;
    expect(deviate(hand(...row.ranks), row.dealer, row.index)).toBe(expected);
    expect(deviate(hand(...row.ranks), row.dealer, row.index + 1)).toBe(expected);
  });
}

const FAB_4: Array<{ ranks: Card['rank'][]; dealer: Card['rank']; index: number }> = [
  { ranks: ['4', '10'], dealer: '10', index: 3 },
  { ranks: ['5', '10'], dealer: '10', index: 0 },
  { ranks: ['5', '10'], dealer: '9', index: 2 },
  { ranks: ['5', '10'], dealer: 'A', index: 1 },
];

for (const row of FAB_4) {
  const name = `${row.ranks.join('+')} vs ${row.dealer} @ ${row.index}`;
  test(`Fab4 ${name}: surrenders at and above index only`, () => {
    expect(deviate(hand(...row.ranks), row.dealer, row.index)).toBe('surrender');
    expect(deviate(hand(...row.ranks), row.dealer, row.index - 1)).not.toBe('surrender');
  });
}

test('surrender takes priority over the 15-vs-10 stand index', () => {
  expect(deviate(hand('5', '10'), '10', 4)).toBe('surrender');
});

test('pairs other than tens keep playing basic strategy', () => {
  expect(deviate(hand('8', '8'), '10', 10)).toBeNull();
});

test('insurance follows the Hi-Lo +3 index', () => {
  const rules = createDefaultRules(6);
  expect(takeInsurance(2, HILO, rules)).toBe(false);
  expect(takeInsurance(3, HILO, rules)).toBe(true);
});

test('other systems have no verified indices yet and throw', () => {
  const rules = createDefaultRules(6);
  const dealerUp = card('10');
  const cards = hand('6', '10');
  const ctx = { hand: cards, dealerUp, rules, allowed: allowedActions(cards, dealerUp, rules) };
  expect(() => deviation(ctx, 0, getCountingSystem('ko'))).toThrow(UnsupportedSystemError);
  expect(() => takeInsurance(3, getCountingSystem('omega2'), rules)).toThrow(
    UnsupportedSystemError,
  );
});
