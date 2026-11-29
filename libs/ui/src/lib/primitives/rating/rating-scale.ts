import { clampNumber } from '../shared/number-utils';

export function normalizeRatingMax(max: number): number {
  return Number.isFinite(max) ? clampNumber(Math.trunc(max), 2, 10) : 5;
}
