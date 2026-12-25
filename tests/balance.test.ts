import { expect, it } from 'vitest';
import { BOTS, play } from '../src/core/bots.ts';

const run = (name: string, n = 80) => Array.from({ length: n }, (_, i) => play(BOTS[name]!, i + 1).end!);
const share = (name: string, ...heads: string[]) => { const r = run(name); return r.filter((e) => heads.includes(e.head)).length / r.length; };
const good = ['VICTORY', 'THE LINE HOLDS'];

it('rewards focus and balance over neglect, the zoo and either extreme', () => {
  const careful = share('careful', ...good);
  expect(careful).toBeGreaterThan(0.35);
  for (const name of ['does nothing', 'only the future', 'only the present', 'zoo keeper']) expect(share(name, ...good), name).toBeLessThan(careful);
  expect(share('does nothing', 'DEFEAT')).toBeGreaterThan(0.25);
}, 60_000);

it('makes recklessness and corruption dangerous, but not certain to end badly', () => {
  const nuclear = share('warmonger', 'THE LAST EDITION');
  expect(nuclear).toBeGreaterThan(0.2);
  expect(nuclear).toBeLessThan(0.8);
  const convicted = share('careful, corrupt', 'CONVICTED');
  expect(convicted).toBeGreaterThan(0.03);
  expect(convicted).toBeLessThan(0.4);
}, 60_000);
