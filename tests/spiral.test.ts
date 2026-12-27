import { expect, it } from 'vitest';
import * as M from '../prototype/spiral/model.ts';

/** What a dollar of a heavy plane does in one kind of war, against a dollar of a light one with the same equipment. */
function heavy(kind: M.Need, items: string[], begun: number): number {
  const year = begun + M.YEARS, one = (long: boolean) => {
    const s = { ...M.act(M.newGame(3), { t: 'choose', heavy: false }), year: begun }, d = M.act(s, { t: 'clean', long, items }).next!, b = M.batch(s, d, 100);
    return (M.there(b, [kind], year).share * M.duel(b, [kind], M.guessAt(s, year)[1], year) * b.ready) / M.price(d);
  };
  return one(true) / one(false);
}
it.each([1951, 1953, 1955])('gives light and heavy planes begun in %i different wars to win', (begun) => {
  expect(heavy('pole', ['radar', 'crew'], begun)).toBeGreaterThan(1.05);
  expect(heavy('long', ['tanks', 'bombs'], begun)).toBeGreaterThan(1.15);
  expect(heavy('dogfight', [], begun)).toBeLessThan(0.8);
  expect(heavy('front', [], begun)).toBeLessThan(0.9);
  expect(heavy('small', [], begun)).toBeLessThan(0.95);
});
it('won’t let a year end while a visitor is waiting', () => {
  const s = { ...M.act(M.newGame(3), { t: 'choose', heavy: false }), visitor: 'radar', answer: null };
  expect(M.refuse(s, { t: 'submit' })).toBe('You still have a decision to make');
});
it.each([1951, 1954, 1957])('leaves a normally equipped plane begun in %i room under Congress’s limit', (begun) => {
  const s = { ...M.act(M.newGame(3), { t: 'choose', heavy: false }), year: begun };
  for (const long of [false, true]) { const d = M.act(s, { t: 'clean', long, items: [begun >= 1956 ? 'gatling' : 'cannon', 'tooling', 'hardy', 'tail', 'sight'] }).next!; expect(M.price(d) / M.limit(d)).toBeLessThan(0.9); }
});
it('has Congress warn about a price for a year before it cuts the order', () => {
  let s: M.State = { ...M.act(M.newGame(3), { t: 'choose', heavy: false }), visitor: null, support: 10 };
  s = { ...s, crises: s.crises.map((c) => ({ ...c, year: 1990 })), plane: { ...s.plane, gear: 200000 } };
  s = M.act(s, { t: 'submit' }); expect(s.plane).toMatchObject({ warned: true, plan: 800 });
  s = M.act({ ...M.act(s, { t: 'read' }), visitor: null }, { t: 'submit' }); expect(s.plane.plan).toBe(600);
});
