import type { ExerciseType, MasteryState } from '@bcg/engine';

export type Skill =
  | 'valores'
  | 'pares'
  | 'corrida'
  | 'mazo'
  | 'ronda'
  | 'estrategia'
  | 'est-duros'
  | 'est-suaves'
  | 'est-pares'
  | 'est-rendirse';

export function todayKey(date = new Date()): string {
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${date.getFullYear()}-${month}-${day}`;
}

function shiftKey(key: string, days: number): string {
  const [y, m, d] = key.split('-').map(Number);
  return todayKey(new Date(y!, m! - 1, d! + days));
}

/** Consecutive days meeting the XP goal, ending today (or yesterday if today is still pending). */
export function streakDays(daily: Record<string, number>, goalXp: number, today = todayKey()): number {
  let cursor = shiftKey(today, daily[today] !== undefined && daily[today]! >= goalXp ? 0 : -1);
  let streak = 0;
  while ((daily[cursor] ?? 0) >= goalXp) {
    streak += 1;
    cursor = shiftKey(cursor, -1);
  }
  return streak;
}

export function levelInfo(xp: number): { level: number; into: number; faltan: number } {
  const level = Math.floor(xp / 100) + 1;
  const into = xp % 100;
  return { level, into, faltan: 100 - into };
}

/** Keys of SRS cards due at or before now, earliest first. */
export function dueSrsKeys(
  cards: Record<string, { dueAt: string }>,
  nowMs: number = Date.now(),
): string[] {
  return Object.entries(cards)
    .filter(([, card]) => Date.parse(card.dueAt) <= nowMs)
    .sort((a, b) => Date.parse(a[1].dueAt) - Date.parse(b[1].dueAt))
    .map(([key]) => key);
}

// shortcut: criterio provisional de nodo completado; calibrar umbrales con testers (BASES.md §7).
export function isSkillDone(state: MasteryState | undefined): boolean {
  return !!state && state.attempts >= 10 && state.mastery >= 0.8;
}

export type Recommendation =
  | { kind: 'lesson'; lessonId: string }
  | { kind: 'drill'; type: ExerciseType; skill: Skill; srs?: boolean; reason: 'blocked' | 'due' | 'weakest' };

const SKILL_DRILL: Record<Skill, ExerciseType> = {
  valores: 'value-rapid',
  pares: 'cancel-pair',
  corrida: 'count-sequence',
  mazo: 'count-shoe',
  ronda: 'count-round',
  estrategia: 'strategy',
  'est-duros': 'strategy',
  'est-suaves': 'strategy',
  'est-pares': 'strategy',
  'est-rendirse': 'strategy',
};

/** Cadenas del Camino en orden: U0 por lección completada, U1/U2 por maestría de la skill previa. */
const LESSON_PATH: { lessonId: string; skill: Skill | null }[][] = [
  [
    { lessonId: 'u0-l1-que-es-contar', skill: null },
    { lessonId: 'u0-l2-cuando-funciona', skill: null },
  ],
  [
    { lessonId: 'u1-l1-valores', skill: 'valores' },
    { lessonId: 'u1-l2-pares-que-se-cancelan', skill: 'pares' },
    { lessonId: 'u1-l3-cuenta-corrida', skill: 'corrida' },
    { lessonId: 'u1-l4-cuenta-el-mazo', skill: 'mazo' },
  ],
  [
    { lessonId: 'u2-l1-duros', skill: 'est-duros' },
    { lessonId: 'u2-l2-suaves', skill: 'est-suaves' },
    { lessonId: 'u2-l3-pares', skill: 'est-pares' },
    { lessonId: 'u2-l4-rendirse', skill: 'est-rendirse' },
  ],
];

/**
 * Siguiente paso recomendado para Hoy: la primera lección del Camino cuyo
 * requisito esté abierto; si la bloquea una skill, el drill de esa skill.
 * Con el Camino completo: repaso SRS vencido o el punto más débil.
 */
export function recommendToday(input: {
  completedLessons: string[];
  mastery: Partial<Record<Skill, MasteryState>>;
  dueSrsCount: number;
}): Recommendation {
  const { completedLessons, mastery, dueSrsCount } = input;
  for (const section of LESSON_PATH) {
    let prevSkill: Skill | null = null;
    for (const entry of section) {
      if (completedLessons.includes(entry.lessonId)) {
        prevSkill = entry.skill;
        continue;
      }
      if (prevSkill === null || isSkillDone(mastery[prevSkill])) {
        return { kind: 'lesson', lessonId: entry.lessonId };
      }
      return { kind: 'drill', type: SKILL_DRILL[prevSkill], skill: prevSkill, reason: 'blocked' };
    }
  }
  if (dueSrsCount > 0) {
    return { kind: 'drill', type: 'strategy', skill: 'estrategia', srs: true, reason: 'due' };
  }
  const practiced = Object.entries(mastery).filter(([, state]) => state && state.attempts > 0);
  practiced.sort((a, b) => a[1].mastery - b[1].mastery);
  const skill = (practiced[0]?.[0] as Skill | undefined) ?? 'pares';
  return { kind: 'drill', type: SKILL_DRILL[skill], skill, reason: 'weakest' };
}
