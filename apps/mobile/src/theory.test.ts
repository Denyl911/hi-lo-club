import { describe, expect, test } from 'bun:test';
import { splitBold } from './theory';

describe('splitBold', () => {
  test('plain text stays a single segment', () => {
    expect(splitBold('Sin destacados.')).toEqual([{ text: 'Sin destacados.', bold: false }]);
  });

  test('alternating bold markers', () => {
    expect(splitBold('vale **+1** y **−1**')).toEqual([
      { text: 'vale ', bold: false },
      { text: '+1', bold: true },
      { text: ' y ', bold: false },
      { text: '−1', bold: true },
    ]);
  });

  test('unclosed marker bolds the rest; empty segments drop', () => {
    expect(splitBold('a **** b **c')).toEqual([
      { text: 'a ', bold: false },
      { text: ' b ', bold: false },
      { text: 'c', bold: true },
    ]);
  });
});
