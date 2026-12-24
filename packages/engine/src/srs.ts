import {
  DefaultScheduler,
  Rating,
  type Grade,
} from 'ts-fsrs';

type Card = Awaited<ReturnType<Scheduler['newCard']>>;
type Scheduler = Awaited<ReturnType<typeof DefaultScheduler<'FSRS-6'>>>;

let schedulerPromise: Promise<Scheduler> | null = null;

function getScheduler(): Promise<Scheduler> {
  schedulerPromise ??= DefaultScheduler({
    version: 'FSRS-6',
    desiredRetention: 0.9,
    enableFuzz: false,
  });
  return schedulerPromise;
}

export interface SrsReviewResult {
  card: Card;
  nextReviewAt: Date;
  stability: number;
  difficulty: number;
  repetitions: number;
}

export async function createSrsCard(now: Date = new Date()): Promise<Card> {
  return (await getScheduler()).newCard({ now });
}

export async function reviewSrsCard(input: {
  card: Card;
  grade: Grade | number;
  now?: Date;
}): Promise<SrsReviewResult> {
  const scheduler = await getScheduler();
  const now = input.now ?? new Date();
  const result = scheduler.review({
    card: input.card,
    grade: input.grade as Grade,
    now,
  });

  return {
    card: result.card,
    nextReviewAt: result.card.dueAt,
    stability: result.card.stability,
    difficulty: result.card.difficulty,
    repetitions: result.card.reps,
  };
}

/** Automatic grading: fail = Again, slow = Hard, normal = Good. */
export function gradeForAnswer(
  correct: boolean,
  responseMs: number,
  baselineMs: number,
): Grade {
  if (!correct) return Rating.Again;
  if (responseMs > baselineMs * 1.5) return Rating.Hard;
  return Rating.Good;
}