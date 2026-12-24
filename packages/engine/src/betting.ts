export interface BetRequest {
  readonly trueCount: number;
  readonly bankroll: number;
  readonly baseBet: number;
}

/**
 * Simple true-count ramp in base bets: 1x at TC <= 1, 1.5x at +2, 2x at +3,
 * 3x at +4 and 4x at +5 or higher. The final bet is floored and capped by
 * the bankroll. A fractionated-Kelly table should replace this once the
 * bankroll and risk-of-ruiny assumptions are explicit.
 */
export function recommendedBet(request: BetRequest): number {
  const { trueCount, bankroll, baseBet } = request;
  const units =
    trueCount >= 5 ? 4 : trueCount === 4 ? 3 : trueCount === 3 ? 2 : trueCount === 2 ? 1.5 : 1;
  const raw = baseBet * units;
  return Math.max(0, Math.min(bankroll, Math.floor(raw)));
}