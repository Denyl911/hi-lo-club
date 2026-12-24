import { describe, expect, test } from 'bun:test';
import { firstLesson, lessonSchema, lessons, unit0Lessons, unit1Lessons } from './index';

describe('content schema', () => {
  test('the first lesson is valid', () => {
    expect(firstLesson.id).toBe('u1-l1-valores');
    expect(firstLesson.exercises.length).toBeGreaterThan(0);
    expect(firstLesson.theoryCards).toBeLessThanOrEqual(3);
  });

  test('theory cards are capped at three screens', () => {
    expect(() =>
      lessonSchema.parse({ ...firstLesson, theoryCards: 4 }),
    ).toThrow();
  });

  test('Unidades 0 y 1 están completas y sin ids duplicados', () => {
    expect(unit0Lessons.map((l) => l.id)).toEqual(['u0-l1-que-es-contar', 'u0-l2-cuando-funciona']);
    expect(unit1Lessons).toHaveLength(4);
    expect(new Set(lessons.map((l) => l.id)).size).toBe(lessons.length);
    for (const lesson of lessons) {
      expect(lesson.theory.length).toBe(lesson.theoryCards);
      expect(lesson.theory.length).toBeLessThanOrEqual(3);
    }
  });

  test('la Unidad 1 cubre valores, pares, secuencia y mazo', () => {
    const types = new Set(unit1Lessons.flatMap((l) => l.exercises.map((e) => e.type)));
    expect(types.has('value-rapid')).toBe(true);
    expect(types.has('cancel-pair')).toBe(true);
    expect(types.has('count-sequence')).toBe(true);
    expect(types.has('count-shoe')).toBe(true);
  });

  test('unknown exercise types are rejected', () => {
    expect(() =>
      lessonSchema.parse({
        ...firstLesson,
        exercises: [{ type: 'blackjack-betting-system' }],
      }),
    ).toThrow();
  });
});