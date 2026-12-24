/** Turns relative levels into 1951 figures. Levels 3, 6 and 9 are the last, current and next generation. */
import type { Testable } from '../core/types.ts';

const SCALE: Record<Testable, { at: number[]; unit: string; round: number }> = {
  speed: { at: [400, 650, 1000, 1500], unit: 'mph', round: 10 },
  climb: { at: [2000, 9000, 25000, 50000], unit: 'ft/min', round: 500 },
  ceiling: { at: [30000, 45000, 55000, 65000], unit: 'ft', round: 500 },
  range: { at: [100, 250, 450, 800], unit: 'mi radius', round: 10 },
  maxG: { at: [3, 5.5, 7, 9], unit: 'g', round: 0.1 },
  payload: { at: [500, 2000, 6000, 14000], unit: 'lb', round: 100 },
  radar: { at: [0, 4, 15, 50], unit: 'mi detection', round: 1 },
  nav: { at: [20, 8, 2, 0.3], unit: 'mi error', round: 0.1 },
  reliability: { at: [0, 30, 60, 90], unit: '% ready', round: 1 },
};

export function inUnits(what: Testable, level: number): string {
  const { at, unit, round } = SCALE[what];
  const i = Math.max(0, Math.min(2, Math.floor(level / 3)));
  const raw = Math.max(0.1, at[i]! + ((at[i + 1]! - at[i]!) * (level - 3 * i)) / 3);
  const n = Math.round(raw / round) * round;
  return `${n.toLocaleString('en-US', { maximumFractionDigits: round < 1 ? 1 : 0 })} ${unit}`.replace(' %', '%');
}
export const dollars = (cost: number) => `$${(Math.round(cost * 20) * 1000).toLocaleString('en-US')}`;
