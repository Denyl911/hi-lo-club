import { z } from 'zod';

const difficulty = z.number().int().min(1).max(5).default(1);

const exerciseSchema = z.discriminatedUnion('type', [
  z.object({
    type: z.literal('value-rapid'),
    count: z.number().int().positive(),
    difficulty,
  }),
  z.object({
    type: z.literal('cancel-pair'),
    count: z.number().int().positive(),
    difficulty,
  }),
  z.object({
    type: z.literal('count-sequence'),
    cards: z.number().int().min(2).max(20),
    speedMs: z.number().positive(),
    difficulty,
  }),
  z.object({
    type: z.literal('count-shoe'),
    decks: z.number().int().min(1).max(8),
    timeLimitSec: z.number().positive().optional(),
    difficulty,
  }),
  z.object({
    type: z.literal('count-round'),
    decks: z.number().int().min(1).max(8),
    includeDealerUp: z.boolean().default(true),
    difficulty,
  }),
  z.object({
    type: z.literal('strategy'),
    hands: z.number().int().positive(),
    rules: z.string(),
    difficulty,
  }),
  z.object({
    type: z.literal('convert-tc'),
    count: z.number().int(),
    decksRemaining: z.number().positive(),
    difficulty,
  }),
  z.object({
    type: z.literal('bet'),
    trueCount: z.number(),
    bankroll: z.number().positive(),
    baseBet: z.number().positive(),
    difficulty,
  }),
  z.object({
    type: z.literal('deviation'),
    system: z.enum(['hilo', 'ko', 'omega2', 'wong-halves']),
    difficulty,
  }),
  z.object({
    type: z.literal('table'),
    decks: z.number().int().min(1).max(8),
    showTrueCount: z.boolean().default(true),
    difficulty,
  }),
]);

export const lessonSchema = z.object({
  id: z.string().regex(/^u[1-4]-l[1-9][0-9]*-[a-z0-9-]+$/),
  unitId: z.string().min(1),
  title: z.string().min(1).max(80),
  skillIds: z.array(z.string().min(1)).min(1),
  theoryCards: z.number().int().min(0).max(3),
  exercises: z.array(exerciseSchema).min(1),
  masteryThreshold: z.number().min(0).max(1),
});

export type Exercise = z.infer<typeof exerciseSchema>;
export type Lesson = z.infer<typeof lessonSchema>;