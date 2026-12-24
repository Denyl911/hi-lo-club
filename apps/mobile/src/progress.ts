import type { MasteryState } from '@bcg/engine';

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
