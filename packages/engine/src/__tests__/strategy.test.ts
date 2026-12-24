import { describe, expect, test } from 'bun:test';
import {
  allowedActions,
  basicStrategy,
  createDefaultRules,
} from '../strategy';
import type { Action, Card, TableRules } from '../types';

const DEALERS: Card['rank'][] = [
  '2',
  '3',
  '4',
  '5',
  '6',
  '7',
  '8',
  '9',
  '10',
  'A',
];

function card(rank: Card['rank'], suit: Card['suit'] = 'hearts'): Card {
  return { rank, suit };
}

function hand(...ranks: Card['rank'][]): Card[] {
  return ranks.map((rank, index) =>
    card(rank, (['hearts', 'spades', 'diamonds', 'clubs'] as const)[index % 4]!),
  );
}

function decide(
  cards: Card[],
  dealer: Card['rank'],
  rules: TableRules = createDefaultRules(6),
): Action {
  const dealerUp = card(dealer);
  return basicStrategy({
    hand: cards,
    dealerUp,
    rules,
    allowed: allowedActions(cards, dealerUp, rules),
  });
}

function expectPattern(
  cards: Card[],
  pattern: string,
  rules: TableRules = createDefaultRules(6),
) {
  expect(pattern).toHaveLength(10);
  const ACTION_FROM_CODE: Record<string, Action> = {
    P: 'split',
    S: 'stand',
    H: 'hit',
    D: 'double',
    R: 'surrender',
  };

  DEALERS.forEach((dealer, index) => {
    const expected = ACTION_FROM_CODE[pattern[index]]!;
    const actual = decide(cards, dealer, rules);
    if (actual !== expected) {
      throw new Error(
        `${cards.map((c) => c.rank).join('')} vs ${dealer}: expected ${expected}, got ${actual}`,
      );
    }
    expect(actual).toBe(expected);
  });
}

describe('basic strategy reference matrix (6 decks, S17, DAS, late surrender)', () => {
  const hard: Array<{ total: number; cards: Card[]; pattern: string }> = [
    { total: 5, cards: hand('2', '3'), pattern: 'HHHHHHHHHH' },
    { total: 6, cards: hand('2', '4'), pattern: 'HHHHHHHHHH' },
    { total: 7, cards: hand('2', '5'), pattern: 'HHHHHHHHHH' },
    { total: 8, cards: hand('2', '6'), pattern: 'HHHHHHHHHH' },
    { total: 9, cards: hand('2', '7'), pattern: 'HDDDDHHHHH' },
    { total: 10, cards: hand('2', '8'), pattern: 'DDDDDDDDHH' },
    { total: 11, cards: hand('2', '9'), pattern: 'DDDDDDDDDH' },
    { total: 12, cards: hand('2', '10'), pattern: 'HHSSSHHHHH' },
    { total: 13, cards: hand('3', '10'), pattern: 'SSSSSHHHHH' },
    { total: 14, cards: hand('4', '10'), pattern: 'SSSSSHHHHH' },
    { total: 15, cards: hand('5', '10'), pattern: 'SSSSSHHHRH' },
    { total: 16, cards: hand('6', '10'), pattern: 'SSSSSHHRRR' },
    { total: 17, cards: hand('7', '10'), pattern: 'SSSSSSSSSS' },
    { total: 18, cards: hand('8', '10'), pattern: 'SSSSSSSSSS' },
    { total: 19, cards: hand('9', '10'), pattern: 'SSSSSSSSSS' },
    { total: 20, cards: hand('K', 'Q'), pattern: 'SSSSSSSSSS' },
  ];

  for (const { total, cards, pattern } of hard) {
    test(`hard ${total}`, () => expectPattern(cards, pattern));
  }

  const soft: Array<{ total: number; cards: Card[]; pattern: string }> = [
    { total: 13, cards: hand('A', '2'), pattern: 'HHHDDHHHHH' },
    { total: 14, cards: hand('A', '3'), pattern: 'HHHDDHHHHH' },
    { total: 15, cards: hand('A', '4'), pattern: 'HHDDDHHHHH' },
    { total: 16, cards: hand('A', '5'), pattern: 'HHDDDHHHHH' },
    { total: 17, cards: hand('A', '6'), pattern: 'HDDDDHHHHH' },
    { total: 18, cards: hand('A', '7'), pattern: 'SDDDDSSHHH' },
    { total: 19, cards: hand('A', '8'), pattern: 'SSSSSSSSSS' },
    { total: 20, cards: hand('A', '9'), pattern: 'SSSSSSSSSS' },
  ];

  for (const { total, cards, pattern } of soft) {
    test(`soft ${total}`, () => expectPattern(cards, pattern));
  }

  const pairs: Array<{ rank: Card['rank']; pattern: string }> = [
    { rank: 'A', pattern: 'PPPPPPPPPP' },
    { rank: '2', pattern: 'PPPPPPHHHH' },
    { rank: '3', pattern: 'PPPPPPHHHH' },
    { rank: '4', pattern: 'HHHPPHHHHH' },
    { rank: '5', pattern: 'DDDDDDDDHH' },
    { rank: '6', pattern: 'PPPPPHHHHH' },
    { rank: '7', pattern: 'PPPPPPHHHH' },
    { rank: '8', pattern: 'PPPPPPPPPP' },
    { rank: '9', pattern: 'PPPPPSPPSS' },
    { rank: '10', pattern: 'SSSSSSSSSS' },
  ];

  for (const { rank, pattern } of pairs) {
    test(`pair ${rank}`, () => expectPattern(hand(rank, rank), pattern));
  }
});

describe('basic strategy rule variations', () => {
  test('no late surrender hits 15/16 instead of surrendering', () => {
    const rules = { ...createDefaultRules(6), surrender: 'none' as const };
    expect(decide(hand('6', '10'), '10', rules)).toBe('hit');
    expect(decide(hand('5', '10'), '10', rules)).toBe('hit');
    expect(decide(hand('6', '10'), '9', rules)).toBe('hit');
  });

  test('H17 doubles 11 against an ace', () => {
    const rules = { ...createDefaultRules(6), dealerStandsSoft17: false };
    expect(decide(hand('5', '6'), 'A', rules)).toBe('double');
  });

  test('H17 rule variations from BASES.md §2', () => {
    const rules = { ...createDefaultRules(6), dealerStandsSoft17: false };
    expect(decide(hand('5', '10'), 'A', rules)).toBe('surrender');
    expect(decide(hand('7', '10'), 'A', rules)).toBe('surrender');
    expect(decide(hand('8', '8'), 'A', rules)).toBe('split');
    expect(decide(hand('A', '7'), '2', rules)).toBe('double');
    expect(decide(hand('A', '8'), '6', rules)).toBe('double');
    // S17 keeps the Guide plays for the same spots.
    expect(decide(hand('5', '10'), 'A')).toBe('hit');
    expect(decide(hand('7', '10'), 'A')).toBe('stand');
    expect(decide(hand('A', '7'), '2')).toBe('stand');
    expect(decide(hand('A', '8'), '6')).toBe('stand');
  });

  test('no DAS changes the low pairs against a two', () => {
    const rules = { ...createDefaultRules(6), doubleAfterSplit: false };
    expect(decide(hand('2', '2'), '2', rules)).toBe('hit');
    expect(decide(hand('6', '6'), '2', rules)).toBe('hit');
    expect(decide(hand('4', '4'), '5', rules)).toBe('hit');
  });
});

describe('allowed actions', () => {
  test('blackjack only allows stand', () => {
    expect(allowedActions(hand('A', '10'), card('6'), createDefaultRules(6))).toEqual([
      'stand',
    ]);
  });

  test('pairs offer split and doubles, and surrender when eligible', () => {
    const allowed = allowedActions(
      hand('8', '8'),
      card('10'),
      createDefaultRules(6),
    );
    expect(allowed).toContain('split');
    expect(allowed).toContain('double');
    expect(allowed).toContain('surrender');
  });

  test('surrender is not offered without the rule', () => {
    const rules = { ...createDefaultRules(6), surrender: 'none' as const };
    const allowed = allowedActions(hand('6', '10'), card('10'), rules);
    expect(allowed).not.toContain('surrender');
  });

  test('a post-split hand does not split again and plays as a total', () => {
    const rules = { ...createDefaultRules(6), surrender: 'none' as const };
    const splitHand = hand('8', '8');
    const allowed = allowedActions(splitHand, card('10'), rules, false);
    expect(allowed).not.toContain('split');
    expect(allowed).toContain('double');
    expect(
      basicStrategy({
        hand: splitHand,
        dealerUp: card('10'),
        rules,
        allowed,
        initial: false,
      }),
    ).toBe('hit');
  });
});