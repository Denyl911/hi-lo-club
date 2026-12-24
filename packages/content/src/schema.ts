import { z } from 'zod';

const difficulty = z.number().int().min(1).max(5).default(1);

/** Skills taught by the current units; extend when adding a unit. */
export const skill = z.enum([
  'hilo.valores',
  'hilo.cancelacion',
  'hilo.corrida',
  'hilo.mazo',
  'estrategia.duros',
  'estrategia.suaves',
  'estrategia.pares',
  'estrategia.rendirse',
]);

/** Dominio medible por ejercicio: accuracy sobre una ventana, velocidad mediana y/o racha. */
export const masterySchema = z.strictObject({
  accuracy: z.number().gt(0).max(1),
  window: z.number().int().positive(),
  medianMs: z.number().positive().optional(),
  streak: z.number().int().positive().optional(),
});

const skillFields = { skillId: skill, mastery: masterySchema };

export const exerciseSchema = z.discriminatedUnion('type', [
  z.strictObject({
    type: z.literal('value-rapid'),
    count: z.number().int().positive(),
    difficulty,
    ...skillFields,
  }),
  z.strictObject({
    type: z.literal('cancel-pair'),
    count: z.number().int().positive(),
    difficulty,
    ...skillFields,
  }),
  z.strictObject({
    type: z.literal('count-sequence'),
    cards: z.number().int().min(2).max(20),
    speedMs: z.number().int().min(200).max(60_000),
    difficulty,
    ...skillFields,
  }),
  z.strictObject({
    type: z.literal('count-shoe'),
    decks: z.number().int().min(1).max(8),
    timeLimitSec: z.number().positive().optional(),
    difficulty,
    ...skillFields,
  }),
  z.strictObject({
    type: z.literal('count-round'),
    decks: z.number().int().min(1).max(8),
    includeDealerUp: z.boolean().default(true),
    difficulty,
    ...skillFields,
  }),
  z.strictObject({
    type: z.literal('strategy'),
    hands: z.number().int().positive(),
    rules: z.enum(['s17-das-late-surrender']),
    difficulty,
    ...skillFields,
  }),
  z.strictObject({
    type: z.literal('convert-tc'),
    count: z.number().int(),
    decksRemaining: z.number().positive(),
    difficulty,
    ...skillFields,
  }),
  z.strictObject({
    type: z.literal('bet'),
    trueCount: z.number(),
    bankroll: z.number().positive(),
    baseBet: z.number().positive(),
    difficulty,
    ...skillFields,
  }),
  z.strictObject({
    type: z.literal('deviation'),
    system: z.literal('hilo'),
    difficulty,
    ...skillFields,
  }),
  z.strictObject({
    type: z.literal('table'),
    decks: z.number().int().min(1).max(8),
    showTrueCount: z.boolean().default(true),
    difficulty,
    ...skillFields,
  }),
]);

const UNIT_BY_PREFIX: Record<string, string> = {
  u0: 'u0-antes-de-empezar',
  u1: 'u1-hilo',
  u2: 'u2-estrategia',
  u3: 'u3-cuenta-verdadera',
  u4: 'u4-mesa',
};

export const lessonSchema = z
  .strictObject({
    id: z.string().regex(/^u[0-4]-l[1-9][0-9]*-[a-z0-9-]+$/),
    unitId: z.string().min(1),
    title: z.string().min(1).max(80),
    // Short on-screen explanations: at most 3 cards, <= 15 words each (DESIGN.md §7).
    theory: z.array(z.string().min(1).max(140)).max(3).default([]),
    exercises: z.array(exerciseSchema),
  })
  .refine((lesson) => UNIT_BY_PREFIX[lesson.id.slice(0, 2)] === lesson.unitId, {
    message: 'unitId no coincide con el prefijo de la lección (u0/u1/...)',
    path: ['unitId'],
  });

export type Exercise = z.infer<typeof exerciseSchema>;
export type Lesson = z.infer<typeof lessonSchema>;
export type Mastery = z.infer<typeof masterySchema>;
export type SkillId = z.infer<typeof skill>;
