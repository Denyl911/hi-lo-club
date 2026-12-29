import type { ExerciseType, MasteryState } from '@bcg/engine';

/** skillId de contenido (JSON) → skill de dominio de la app. */
export const CONTENT_SKILLS: Record<string, Skill> = {
  'hilo.valores': 'valores',
  'hilo.cancelacion': 'pares',
  'hilo.corrida': 'corrida',
  'hilo.mazo': 'mazo',
  'estrategia.duros': 'est-duros',
  'estrategia.suaves': 'est-suaves',
  'estrategia.pares': 'est-pares',
  'estrategia.rendirse': 'est-rendirse',
};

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
      // Dominar la skill cuenta la lección como hecha (el Camino desbloquea así).
      if (
        completedLessons.includes(entry.lessonId) ||
        (entry.skill !== null && isSkillDone(mastery[entry.skill]))
      ) {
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

/**
 * Estrellas de un resultado (DESIGN.md §5/§6): precisión y velocidad.
 * Mazo exacto: ≤40 s = 3; si no, contra tu marca anterior: primer mazo
 * exacto = 2, mejorarla ≥10 % = 3, mejorarla = 2, repetir sin mejorar = 1.
 * shortcut: umbrales provisionales; calibrar con testers.
 */
const SPEED_LIMIT_MS: Record<string, number> = {
  'value-rapid': 1200,
  'cancel-pair': 1500,
  'count-sequence': 1000,
  strategy: 3000,
};

export function starsForResult(
  key: string,
  result: { correct: number; total: number; avgMs: number; seconds?: number },
  prevBestSeconds?: number,
): number {
  if (key === 'count-shoe') {
    if (result.correct < 1) return 0;
    const seconds = result.seconds ?? Infinity;
    if (seconds <= 40) return 3;
    if (prevBestSeconds === undefined) return 2;
    if (seconds < prevBestSeconds * 0.9) return 3;
    return seconds < prevBestSeconds ? 2 : 1;
  }
  if (result.total === 0) return 0;
  const accuracy = result.correct / result.total;
  if (accuracy < 0.8) return 0;
  if (accuracy < 0.95) return 1;
  return result.avgMs <= (SPEED_LIMIT_MS[key] ?? 2000) ? 3 : 2;
}

export interface StreakResult {
  streak: number;
  freezes: number;
  longest: number;
  metDays: number;
}

/**
 * Racha con protectores (DESIGN.md §5): se gana 1 por cada 7 días cumplidos
 * (máx. 2 en stock); un día pasado sin cumplir lo consume y mantiene la
 * racha, o la corta si no hay protectores. Hoy sin cumplir aún no consume.
 * Se recalcula desde el historial diario: sin estado nuevo que persistir.
 */
export function applyStreakFreezes(
  daily: Record<string, number>,
  goalXp: number,
  today: string = todayKey(),
): StreakResult {
  const firstDay = Object.keys(daily).sort()[0];
  if (!firstDay) return { streak: 0, freezes: 0, longest: 0, metDays: 0 };
  let streak = 0;
  let freezes = 0;
  let longest = 0;
  let metDays = 0;
  let cursor = firstDay;
  for (;;) {
    const met = (daily[cursor] ?? 0) >= goalXp;
    if (met) {
      streak += 1;
      longest = Math.max(longest, streak);
      metDays += 1;
      if (metDays % 7 === 0) freezes = Math.min(2, freezes + 1);
    } else if (cursor !== today) {
      if (streak > 0 && freezes > 0) freezes -= 1;
      else streak = 0;
    }
    if (cursor === today) break;
    cursor = shiftKey(cursor, 1);
  }
  return { streak, freezes, longest, metDays };
}

export interface Achievement {
  id: string;
  label: string;
  icon: string;
  unlocked: boolean;
}

/** Los 5 logros del MVP (DESIGN.md §6), derivados del estado persistido. */
export function evaluateAchievements(input: {
  shoeExact: boolean;
  shoeSeconds?: number;
  strategyBestStreak: number;
  longestStreak: number;
}): Achievement[] {
  return [
    { id: 'first-shoe', label: 'Primer mazo exacto', icon: 'target', unlocked: input.shoeExact },
    {
      id: 'fast-shoe',
      label: 'Mazo en menos de 40 s',
      icon: 'zap',
      unlocked: input.shoeSeconds !== undefined && input.shoeSeconds <= 40,
    },
    {
      id: 'streak-50',
      label: '50 decisiones seguidas',
      icon: 'repeat',
      unlocked: input.strategyBestStreak >= 50,
    },
    { id: 'streak-7', label: 'Racha de 7 días', icon: 'calendar', unlocked: input.longestStreak >= 7 },
    { id: 'streak-30', label: 'Racha de 30 días', icon: 'award', unlocked: input.longestStreak >= 30 },
  ];
}
