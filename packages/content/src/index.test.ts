import { describe, expect, test } from 'bun:test';
import { firstLesson, lessonSchema } from './index';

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

  test('unknown exercise types are rejected', () => {
    expect(() =>
      lessonSchema.parse({
        ...firstLesson,
        exercises: [{ type: 'blackjack-betting-system' }],
      }),
    ).toThrow();
  });
});