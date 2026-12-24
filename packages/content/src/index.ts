import lesson from './lessons/u1-l1-valores.json';
import { lessonSchema, type Lesson } from './schema';

export const firstLesson = lessonSchema.parse(lesson) as Lesson;

export { lessonSchema };
export type { Exercise, Lesson } from './schema';