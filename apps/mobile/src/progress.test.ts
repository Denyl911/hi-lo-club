import { describe, expect, test } from 'bun:test';
import { createMastery, recordAttempt } from '@bcg/engine';
import { dueSrsKeys, isSkillDone, levelInfo, streakDays } from './progress';

describe('progress helpers', () => {
  test('streak counts consecutive goal days ending today', () => {
    const daily = { '2026-12-22': 20, '2026-12-23': 25, '2026-12-24': 20 };
    expect(streakDays(daily, 20, '2026-12-24')).toBe(3);
  });

  test('streak survives a pending today but breaks after a missed day', () => {
    const daily = { '2026-12-22': 20, '2026-12-23': 20 };
    expect(streakDays(daily, 20, '2026-12-24')).toBe(2);
    expect(streakDays(daily, 20, '2026-12-25')).toBe(0);
    expect(streakDays({ '2026-12-24': 5 }, 20, '2026-12-24')).toBe(0);
  });

  test('level info cycles every 100 XP', () => {
    expect(levelInfo(0)).toEqual({ level: 1, into: 0, faltan: 100 });
    expect(levelInfo(65)).toEqual({ level: 1, into: 65, faltan: 35 });
    expect(levelInfo(100)).toEqual({ level: 2, into: 0, faltan: 100 });
  });

  test('dueSrsKeys returns due cards earliest first', () => {
    const now = Date.parse('2026-12-24T12:00:00Z');
    const cards = {
      b: { dueAt: '2026-12-24T10:00:00Z' },
      a: { dueAt: '2026-12-24T09:00:00Z' },
      future: { dueAt: '2026-12-25T09:00:00Z' },
    };
    expect(dueSrsKeys(cards, now)).toEqual(['a', 'b']);
    expect(dueSrsKeys({}, now)).toEqual([]);
  });

  test('skill is done after 10 attempts with mastery >= 0.8', () => {
    let state = createMastery('valores', 'hilo');
    expect(isSkillDone(state)).toBe(false);
    for (let i = 0; i < 10; i += 1) {
      state = recordAttempt(state, { correct: true, responseMs: 800, now: 1000 * 60 * 60 * 24 * i });
    }
    expect(isSkillDone(state)).toBe(true);
  });
});
