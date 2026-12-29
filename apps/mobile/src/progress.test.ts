import { describe, expect, test } from 'bun:test';
import { createMastery, recordAttempt } from '@bcg/engine';
import {
  applyStreakFreezes,
  dueSrsKeys,
  evaluateAchievements,
  isSkillDone,
  levelInfo,
  recommendToday,
  starsForResult,
  streakDays,
  type Skill,
} from './progress';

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

  const skillState = (skill: Skill, mastery: number, attempts = 20) => ({
    ...createMastery(skill, 'hilo'),
    mastery,
    attempts,
  });

  const ALL_LESSONS = [
    'u0-l1-que-es-contar', 'u0-l2-cuando-funciona',
    'u1-l1-valores', 'u1-l2-pares-que-se-cancelan', 'u1-l3-cuenta-corrida', 'u1-l4-cuenta-el-mazo',
    'u2-l1-duros', 'u2-l2-suaves', 'u2-l3-pares', 'u2-l4-rendirse',
  ];

  test('recommendToday starts with the first Camino lesson', () => {
    expect(recommendToday({ completedLessons: [], mastery: {}, dueSrsCount: 0 })).toEqual({
      kind: 'lesson',
      lessonId: 'u0-l1-que-es-contar',
    });
    expect(
      recommendToday({ completedLessons: ['u0-l1-que-es-contar'], mastery: {}, dueSrsCount: 0 }),
    ).toEqual({ kind: 'lesson', lessonId: 'u0-l2-cuando-funciona' });
  });

  test('recommendToday drills the blocking skill when the next lesson is gated', () => {
    const rec = recommendToday({
      completedLessons: ['u0-l1-que-es-contar', 'u0-l2-cuando-funciona', 'u1-l1-valores'],
      mastery: { valores: skillState('valores', 0.4) },
      dueSrsCount: 0,
    });
    expect(rec).toEqual({ kind: 'drill', type: 'value-rapid', skill: 'valores', reason: 'blocked' });
  });

  test('recommendToday unlocks the next lesson once the skill is done', () => {
    const rec = recommendToday({
      completedLessons: ['u0-l1-que-es-contar', 'u0-l2-cuando-funciona', 'u1-l1-valores'],
      mastery: { valores: skillState('valores', 0.9) },
      dueSrsCount: 0,
    });
    expect(rec).toEqual({ kind: 'lesson', lessonId: 'u1-l2-pares-que-se-cancelan' });
  });

  test('recommendToday skips lessons whose skill is already mastered', () => {
    const rec = recommendToday({
      completedLessons: ['u0-l1-que-es-contar', 'u0-l2-cuando-funciona'],
      mastery: { valores: skillState('valores', 0.9), pares: skillState('pares', 0.9) },
      dueSrsCount: 0,
    });
    expect(rec).toEqual({ kind: 'lesson', lessonId: 'u1-l3-cuenta-corrida' });
  });

  test('recommendToday prefers due SRS review after the path, otherwise the weakest skill', () => {
    expect(recommendToday({ completedLessons: ALL_LESSONS, mastery: {}, dueSrsCount: 3 })).toEqual({
      kind: 'drill', type: 'strategy', skill: 'estrategia', srs: true, reason: 'due',
    });
    expect(
      recommendToday({
        completedLessons: ALL_LESSONS,
        mastery: { pares: skillState('pares', 0.3), valores: skillState('valores', 0.9) },
        dueSrsCount: 0,
      }),
    ).toEqual({ kind: 'drill', type: 'cancel-pair', skill: 'pares', reason: 'weakest' });
  });

  test('skill is done after 10 attempts with mastery >= 0.8', () => {
    let state = createMastery('valores', 'hilo');
    expect(isSkillDone(state)).toBe(false);
    for (let i = 0; i < 10; i += 1) {
      state = recordAttempt(state, { correct: true, responseMs: 800, now: 1000 * 60 * 60 * 24 * i });
    }
    expect(isSkillDone(state)).toBe(true);
  });

  test('starsForResult rewards accuracy and speed; exact shoe by time', () => {
    expect(starsForResult('value-rapid', { correct: 7, total: 10, avgMs: 900 })).toBe(0);
    expect(starsForResult('value-rapid', { correct: 9, total: 10, avgMs: 900 })).toBe(1);
    expect(starsForResult('value-rapid', { correct: 10, total: 10, avgMs: 2500 })).toBe(2);
    expect(starsForResult('value-rapid', { correct: 10, total: 10, avgMs: 900 })).toBe(3);
    expect(starsForResult('strategy', { correct: 10, total: 10, avgMs: 2900 })).toBe(3);
    expect(starsForResult('count-shoe', { correct: 1, total: 1, avgMs: 45000, seconds: 45 })).toBe(2);
    expect(starsForResult('count-shoe', { correct: 1, total: 1, avgMs: 35000, seconds: 35 })).toBe(3);
    expect(starsForResult('count-shoe', { correct: 0, total: 1, avgMs: 35000, seconds: 35 })).toBe(0);
    // Marca personal: primer exacto vale 2 aunque sea lento; mejorarla premia.
    expect(starsForResult('count-shoe', { correct: 1, total: 1, avgMs: 110000, seconds: 110 })).toBe(2);
    expect(starsForResult('count-shoe', { correct: 1, total: 1, avgMs: 100000, seconds: 100 }, 120)).toBe(3);
    expect(starsForResult('count-shoe', { correct: 1, total: 1, avgMs: 115000, seconds: 115 }, 120)).toBe(2);
    expect(starsForResult('count-shoe', { correct: 1, total: 1, avgMs: 130000, seconds: 130 }, 120)).toBe(1);
  });

  const met = (days: string[]) => Object.fromEntries(days.map((d) => [d, 20]));

  test('applyStreakFreezes earns a freeze every 7 met days, capped at 2', () => {
    const seven: string[] = [];
    for (let i = 1; i <= 7; i += 1) seven.push(`2026-12-${String(i).padStart(2, '0')}`);
    expect(applyStreakFreezes(met(seven), 20, '2026-12-07')).toEqual({ streak: 7, freezes: 1, longest: 7, metDays: 7 });
    const twentyEight = [...seven];
    for (let i = 8; i <= 28; i += 1) twentyEight.push(`2026-12-${String(i).padStart(2, '0')}`);
    expect(applyStreakFreezes(met(twentyEight), 20, '2026-12-28').freezes).toBe(2);
  });

  test('applyStreakFreezes spends a freeze on a missed day and keeps the streak', () => {
    const days = ['2026-12-01', '2026-12-02', '2026-12-03', '2026-12-04', '2026-12-05', '2026-12-06', '2026-12-07', '2026-12-09'];
    // 8 días cumplidos (falta el 08) y hoy 09 cumplido: protector ganado y gastado.
    expect(applyStreakFreezes(met(days), 20, '2026-12-09')).toEqual({ streak: 8, freezes: 0, longest: 8, metDays: 8 });
  });

  test('applyStreakFreezes resets without freezes and ignores a pending today', () => {
    const days = ['2026-12-01', '2026-12-02', '2026-12-04'];
    expect(applyStreakFreezes(met(days), 20, '2026-12-04')).toEqual({ streak: 1, freezes: 0, longest: 2, metDays: 3 });
    expect(applyStreakFreezes(met(days), 20, '2026-12-05')).toEqual({ streak: 1, freezes: 0, longest: 2, metDays: 3 });
  });

  test('evaluateAchievements unlocks the five MVP achievements', () => {
    const none = evaluateAchievements({ shoeExact: false, strategyBestStreak: 0, longestStreak: 0 });
    expect(none.every((a) => !a.unlocked)).toBe(true);
    const all = evaluateAchievements({ shoeExact: true, shoeSeconds: 39, strategyBestStreak: 50, longestStreak: 30 });
    expect(all.every((a) => a.unlocked)).toBe(true);
    expect(all.map((a) => a.id)).toEqual(['first-shoe', 'fast-shoe', 'streak-50', 'streak-7', 'streak-30']);
  });
});
