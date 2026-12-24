import { expect, it } from 'vitest';
import { mean, runs } from './runs.ts';

it('punishes the rubber stamp, holds the line for newcomers and lets careful players win', () => {
  const newcomer = runs('newcomer');
  const careful = runs('careful, alone');
  expect(mean(runs('rubber stamp'))).toBeLessThan(-0.8);
  expect(Math.abs(mean(newcomer))).toBeLessThan(0.25);
  expect(newcomer.filter((g) => g < -0.5).length / newcomer.length).toBeLessThan(0.35);
  expect(mean(careful)).toBeGreaterThan(mean(newcomer) + 0.2);
}, 30_000);
