import { expect, it } from 'vitest';
import * as M from '../src/rules/model.ts';

/** What a dollar of a heavy plane does in one kind of war, against a dollar of a light one with the same equipment. */
function heavy(kind: M.Need, items: string[], begun: number): number {
  const year = begun + M.YEARS,
    one = (long: boolean) => {
      const s = { ...M.act(M.newGame(3), { t: 'choose', heavy: false }), year: begun },
        d = M.act(s, { t: 'clean', long, items }).next!,
        b = M.batch(s, d, 100);
      return (M.there(b, [kind], year).share * M.duel(b, [kind], M.guessAt(s, year)[1], year) * b.ready) / M.price(d);
    };
  return one(true) / one(false);
}
it.each([1951, 1953, 1955])('gives light and heavy planes begun in %i different wars to win', (begun) => {
  expect(heavy('pole', ['radar', 'crew'], begun)).toBeGreaterThan(1.05);
  expect(heavy('long', ['tanks', 'bombs'], begun)).toBeGreaterThan(1.15);
  expect(heavy('dogfight', [], begun)).toBeLessThan(0.8);
  // Since bombs have to hit, a heavy plane's bigger load makes up for its size at the front.
  expect(heavy('front', [], begun)).toBeLessThan(1.15);
  expect(heavy('small', [], begun)).toBeLessThan(0.95);
});
it('won’t let a year end while a visitor is waiting', () => {
  const s = { ...M.act(M.newGame(3), { t: 'choose', heavy: false }), visitor: 'radar', answer: null };
  expect(M.refuse(s, { t: 'submit' })).toBe('You still have a decision to make');
});
it.each([1951, 1954, 1957])('leaves a normally equipped plane begun in %i room under Congress’s limit', (begun) => {
  const s = { ...M.act(M.newGame(3), { t: 'choose', heavy: false }), year: begun };
  for (const long of [false, true]) {
    const d = M.act(s, { t: 'clean', long, items: [begun >= 1956 ? 'gatling' : 'cannon', 'tooling', 'hardy', 'tail', 'sight'] }).next!;
    expect(M.price(d) / M.limit(d)).toBeLessThan(0.9);
  }
});
it('has Congress warn about a price for a year before it cuts the order', () => {
  let s: M.State = { ...M.act(M.newGame(3), { t: 'choose', heavy: false }), visitor: null, slices: 10 };
  s = { ...s, crises: s.crises.map((c) => ({ ...c, year: 1990 })), plane: { ...s.plane, gear: 200000 } };
  s = M.act(s, { t: 'submit' });
  expect(s.plane).toMatchObject({ warned: true, plan: 800 });
  s = M.act({ ...M.act(s, { t: 'read' }), visitor: null }, { t: 'submit' });
  expect(s.plane.plan).toBe(600);
});
const offered = (seed: number, past: number, maybe: M.Need[], stance?: M.Stance): M.State => {
  const s = M.act(M.newGame(seed), { t: 'choose', heavy: false }),
    t: M.State = {
      ...s,
      year: 1953,
      past,
      visitor: null,
      poacher: 'small',
      crises: s.crises.map((c) => ({ ...c, year: 1990, need: maybe[0]!, maybe })),
    };
  return stance ? M.act(t, { t: 'poach', a: stance }) : t;
};
it('makes the player answer another service before the year can end', () => {
  expect(M.refuse(offered(3, 1, ['small', 'pole']), { t: 'submit' })).toBe('You still have a decision to make');
  expect(M.refuse(offered(3, 1, ['small', 'pole'], 'let'), { t: 'submit' })).toBeNull();
});
it('takes a fight away for good when the player helps', () => {
  const s = offered(3, 1, ['small', 'pole'], 'assist'),
    war = offered(3, 2, ['small', 'pole'], 'assist');
  expect(s.slices).toBe(5);
  expect(M.top(s)).toBe(9);
  expect(M.crisis(s).need).toBe('pole');
  expect(M.fronts(war, M.maybe(war))).toEqual([{ kind: 'pole', sent: 615 }]);
});
it('adds a fight that has to be won too when the player undercuts them, or makes one that was coming bigger', () => {
  const s = offered(3, 1, ['long', 'pole'], 'sabotage'),
    war = offered(3, 2, ['small', 'pole'], 'sabotage');
  expect(s.slices).toBe(7);
  expect(M.fronts(s, ['pole']).map((x) => x.kind)).toEqual(['pole', 'small']);
  expect(M.fronts(war, M.maybe(war)).map((x) => x.sent)).toEqual([512.5, 410]);
  for (const g of [s, war])
    for (const k of M.sets(g)) expect(M.fronts(g, k).reduce((t, x) => t + x.sent, 0)).toBeCloseTo(M.crisis(g).sent, -1);
  // Plenty of planes, but none that can reach it: winning the other fight isn't enough.
  const r = M.fight({ ...s, order: 0, fleet: [] }, ['pole'], 1);
  expect(r.total).toBeLessThan(r.sent);
});
const flown = (used: number): M.State => {
  const s = { ...M.act(M.newGame(3), { t: 'choose', heavy: false }), visitor: null };
  return { ...s, crises: s.crises.map((c) => ({ ...c, year: 1990 })), fleet: [{ ...M.batch(s, s.plane, 200), used }] };
};
it('makes planes wear out after five years, and an overhaul makes them new', () => {
  const [fresh, five, eight] = [0, 5, 8].map((n) => flown(n).fleet[0]!) as [M.Batch, M.Batch, M.Batch];
  expect(M.fitNow(five)).toBe(M.fitNow(fresh));
  expect(M.keeping(five)).toBe(M.keeping(fresh));
  expect(M.fitNow(eight)).toBeCloseTo(fresh.ready - 0.18);
  expect(M.keeping(eight) / M.keeping(fresh)).toBeCloseTo(1.6);
  const s = flown(8),
    v = M.titled(s.fleet[0]!),
    after = M.act(s, { t: 'refit', id: 'overhaul', v });
  expect(M.overhaul(flown(5), v)).toBeNull();
  expect(after.fleet[0]).toMatchObject({ used: 0, away: true });
  expect(after.spent).toBeGreaterThan(0);
  expect(M.refuse(after, { t: 'refit', id: 'overhaul', v })).toBeTruthy();
});
it('ages planes a year at a time, and the Guard’s at half speed', () => {
  const s = flown(4),
    g = M.act(M.act(s, { t: 'guard', v: M.titled(s.fleet[0]!) }), { t: 'submit' });
  expect(M.act(s, { t: 'submit' }).fleet[0]!.used).toBe(5);
  expect(g.guard[0]!.used).toBe(4.5);
});
it('warns once, a year before planes wear out', () => {
  const heads = (s: M.State) => s.news.map((n) => n.head),
    a = M.act(flown(4), { t: 'submit' }),
    b = M.act({ ...M.act(a, { t: 'read' }), visitor: null, poacher: null }, { t: 'submit' });
  expect(heads(a)).toContain('MISS PRUITT IS LOOKING FOR WHEELS');
  expect(M.worn(a.fleet[0]!)).toBe(0);
  expect(heads(b)).not.toContain('MISS PRUITT IS LOOKING FOR WHEELS');
  expect(M.worn(b.fleet[0]!)).toBe(1);
});
it('makes a plane too slow for theirs worth nothing except in a small war', () => {
  const s = flown(0),
    last = M.RIVALS.length - 1,
    b = { ...s.fleet[0]!, speed: M.TALL * M.RIVALS[last]!.speed - 1 };
  expect(M.outrun(b, last)).toBe(1);
  expect(M.outrun({ ...b, speed: b.speed + 2 }, last)).toBe(0);
  for (const k of ['pole', 'dogfight', 'long', 'front'] as const) expect(M.duel(b, [k], last, 1960)).toBe(0);
  expect(M.duel(b, ['small'], last, 1960)).toBeGreaterThan(0);
});
it('describes every development completely', () => {
  const ids = M.ITEMS.map((i) => i.id);
  expect(new Set(ids).size).toBe(ids.length);
  for (const i of M.ITEMS) {
    if (i.needs) expect(ids).toContain(i.needs);
    expect(i.good && i.card && i.by, i.id).toBeTruthy();
    if (!i.contest) expect(i.say && i.no && i.later, i.id).toBeTruthy();
    // The page adds the full stop.
    expect(`${i.good}${i.bad ?? ''}`, i.id).not.toMatch(/\.$/);
  }
});
