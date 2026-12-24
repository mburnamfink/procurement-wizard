import { expect, it } from 'vitest';
import { mean, runs } from './runs.ts';

it('has no Visitor who is always right or always a trap', () => {
  const base = mean(runs('careful, alone'));
  for (const who of ['senator', 'lodge', 'general', 'flight test', 'auditor'])
    expect(Math.abs(mean(runs(`careful + ${who}`)) - base), who).toBeLessThan(0.2);
}, 30_000);
