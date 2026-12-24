import { describe, expect, test } from 'bun:test';
import { readdirSync } from 'node:fs';
import { join } from 'node:path';
import { lessonSchema, lessons, lessonsById, unit0Lessons, unit1Lessons, unit2Lessons, valoresLesson } from './index';

const validExercise = {
  type: 'count-sequence',
  cards: 5,
  speedMs: 1000,
  difficulty: 1,
  skillId: 'hilo.corrida',
  mastery: { accuracy: 0.9, window: 10 },
} as const;

describe('content schema', () => {
  test('la lección de valores es válida y se busca por id', () => {
    expect(valoresLesson.id).toBe('u1-l1-valores');
    expect(valoresLesson.exercises.length).toBeGreaterThan(0);
    expect(valoresLesson.theory.length).toBeLessThanOrEqual(3);
  });

  test('Unidades 0 y 1 están completas y sin ids duplicados', () => {
    expect(unit0Lessons.map((l) => l.id)).toEqual(['u0-l1-que-es-contar', 'u0-l2-cuando-funciona']);
    expect(unit1Lessons).toHaveLength(4);
    expect(new Set(lessons.map((l) => l.id)).size).toBe(lessons.length);
  });

  test('cada tarjeta de teoría tiene como máximo 15 palabras', () => {
    for (const lesson of lessons) {
      for (const card of lesson.theory) {
        expect(card.trim().split(/\s+/).length).toBeLessThanOrEqual(15);
      }
    }
  });

  test('todo JSON de la carpeta lessons/ está importado en lessons', () => {
    const dir = join(import.meta.dir, 'lessons');
    const files = readdirSync(dir)
      .filter((f) => f.endsWith('.json'))
      .sort();
    const expected = lessons.map((l) => `${l.id}.json`).sort();
    expect(files).toEqual(expected);
  });

  test('la Unidad 1 cubre valores, pares, secuencia y mazo en orden', () => {
    const types = unit1Lessons.map((l) => l.exercises.map((e) => e.type));
    expect(types[0]).toEqual(['value-rapid']);
    expect(types[1]).toContain('cancel-pair');
    expect(types[2]).toEqual(['count-sequence', 'count-sequence']);
    expect(types[3]).toEqual(['count-shoe']);
    // u1-l1 ya no evalúa pares antes de que u1-l2 los enseñe.
    expect(types[0]).not.toContain('cancel-pair');
  });

  test('claves mal escritas se rechazan (strictObject), no se descartan', () => {
    expect(() =>
      lessonSchema.parse({
        ...valoresLesson,
        exercises: [{ ...validExercise, type: 'count-shoe', timeLimitsec: 60 }],
      }),
    ).toThrow();
    expect(() => lessonSchema.parse({ ...valoresLesson, theoryCards: 2 })).toThrow();
  });

  test('skillId, unitId, speedMs, reglas y umbral imposibles se rechazan', () => {
    expect(() => lessonSchema.parse({ ...valoresLesson, exercises: [{ ...validExercise, skillId: 'inventada' }] })).toThrow();
    expect(() => lessonSchema.parse({ ...valoresLesson, unitId: 'u2-estrategia' })).toThrow();
    expect(() => lessonSchema.parse({ ...valoresLesson, exercises: [{ ...validExercise, speedMs: 1 }] })).toThrow();
    expect(() =>
      lessonSchema.parse({
        ...valoresLesson,
        exercises: [{ type: 'strategy', hands: 5, rules: 'xyz', difficulty: 1, skillId: 'hilo.valores', mastery: { accuracy: 0.9, window: 10 } }],
      }),
    ).toThrow();
    expect(() =>
      lessonSchema.parse({
        ...valoresLesson,
        exercises: [{ ...validExercise, mastery: { accuracy: 0, window: 10 } }],
      }),
    ).toThrow();
  });

  test('desviaciones solo para Hi-Lo', () => {
    const base = { type: 'deviation', difficulty: 1, skillId: 'hilo.valores', mastery: { accuracy: 0.9, window: 10 } };
    expect(() => lessonSchema.parse({ ...valoresLesson, exercises: [{ ...base, system: 'ko' }] })).toThrow();
    expect(() => lessonSchema.parse({ ...valoresLesson, exercises: [{ ...base, system: 'hilo' }] })).not.toThrow();
  });

  test('la Unidad 2 cubre duros, suaves, pares y rendirse en orden', () => {
    expect(unit2Lessons.map((l) => l.id)).toEqual([
      'u2-l1-duros',
      'u2-l2-suaves',
      'u2-l3-pares',
      'u2-l4-rendirse',
    ]);
    expect(unit2Lessons.map((l) => l.exercises[0]?.skillId)).toEqual([
      'estrategia.duros',
      'estrategia.suaves',
      'estrategia.pares',
      'estrategia.rendirse',
    ]);
    for (const lesson of unit2Lessons) {
      expect(lesson.exercises[0]?.type).toBe('strategy');
      expect(lesson.exercises[0]?.mastery.accuracy).toBe(0.95);
      expect(lesson.exercises[0]?.mastery.window).toBe(50);
    }
  });

  test('cada ejercicio lleva su skillId y su criterio de maestría', () => {
    for (const lesson of lessons) {
      for (const exercise of lesson.exercises) {
        expect([
          'hilo.valores',
          'hilo.cancelacion',
          'hilo.corrida',
          'hilo.mazo',
          'estrategia.duros',
          'estrategia.suaves',
          'estrategia.pares',
          'estrategia.rendirse',
        ]).toContain(exercise.skillId);
        expect(exercise.mastery.accuracy).toBeGreaterThan(0);
        expect(exercise.mastery.window).toBeGreaterThan(0);
      }
    }
    expect(lessonsById.get('u0-l1-que-es-contar')?.exercises[0]?.skillId).toBe('hilo.valores');
  });

  test('unknown exercise types are rejected', () => {
    expect(() =>
      lessonSchema.parse({
        ...valoresLesson,
        exercises: [{ type: 'blackjack-betting-system' }],
      }),
    ).toThrow();
  });
});
