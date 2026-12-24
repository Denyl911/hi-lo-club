import u0l1 from './lessons/u0-l1-que-es-contar.json';
import u0l2 from './lessons/u0-l2-cuando-funciona.json';
import u1l1 from './lessons/u1-l1-valores.json';
import u1l2 from './lessons/u1-l2-pares-que-se-cancelan.json';
import u1l3 from './lessons/u1-l3-cuenta-corrida.json';
import u1l4 from './lessons/u1-l4-cuenta-el-mazo.json';
import { lessonSchema, type Lesson } from './schema';

/** All published lessons, in roadmap order (Unidad 0, then Unidad 1). */
export const lessons: Lesson[] = [u0l1, u0l2, u1l1, u1l2, u1l3, u1l4].map((raw) =>
  lessonSchema.parse(raw),
);

export const firstLesson = lessons[2]!;

export const lessonsById: ReadonlyMap<string, Lesson> = new Map(lessons.map((l) => [l.id, l]));

export const unit0Lessons = lessons.filter((l) => l.unitId === 'u0-antes-de-empezar');
export const unit1Lessons = lessons.filter((l) => l.unitId === 'u1-hilo');

export { lessonSchema };
export type { Exercise, Lesson } from './schema';
