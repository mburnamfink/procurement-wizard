/** What the page shows before a decision. Nothing here changes a campaign. */
import { BREAKS, JUMP } from '../content/developments.ts';
import { FIRST } from '../content/economy.ts';
import { FIGHT, NEED } from '../content/wars.ts';
import { duel, fight, there } from './fight.ts';
import { batch, blank, stats, techAt } from './plane.ts';
import type { Design, Need, State } from './types.ts';
import { crisis, fronts, guess, guessAt, isWar, kinds, maybe, sets, sworn } from './war.ts';

/** How many of a design it would take to match what the Rival sends, if the next crisis came in that year. */
export function enough(s: State, d: Design, year: number): [number, number] {
  const b = batch(s, d, 100),
    [a, z] = guessAt(s, year),
    t: number[] = [];
  const need = (n: Need, r: number, of: number) => of / (there(b, [n], year).share * duel(b, [n], r, year) * b.ready);
  for (const r of [a, z]) for (const k of sets(s)) t.push(Math.ceil(fronts(s, k, year).reduce((x, f) => x + need(f.kind, r, f.sent), 0)));
  return [Math.min(...t), Math.max(...t)];
}
/** Breakthroughs people are whispering about. `sure` means you heard last year too, so it has to be next year. */
export const rumors = (s: State) =>
  BREAKS.flatMap((b, i) =>
    s.year < s.breaks[i]! && s.year >= s.heard[i]!
      ? [
          {
            ...b,
            sure: s.year > Math.max(FIRST, s.heard[i]!),
            now: stats(blank(s.year, false, techAt(s.breaks, s.year))),
            then: stats(blank(s.year, false, techAt(s.breaks, s.year) + JUMP)),
          },
        ]
      : [],
  );
/** What one of this design would be worth in each fight that may be coming, against the newest plane the Rival might have. */
export function prospects(s: State, d: Design, year: number): { where: string; worth: number }[] {
  const b = batch(s, d, 100),
    [, r] = guessAt(s, year),
    sets = kinds(s).map((n) => [n]);
  return sets.map((n) => ({ where: NEED[n[0]!].where, worth: there(b, n, year).share * duel(b, n, r, year) * b.ready }));
}
/** What a war's two kinds mean for what you buy. */
export function hint(needs: Need[]): string {
  const crowd = needs.filter((n) => n === 'front' || n === 'small'),
    fine = needs.filter((n) => n !== 'front' && n !== 'small');
  if (!fine.length) return 'It’s all about numbers, so it wants a lot of cheap planes. Nobody will ask how fast they were.';
  if (!crowd.length) return 'None of it is about numbers. A few good planes will do more than a crowd of old ones.';
  const all = (ks: Need[]) => ks.map((k) => FIGHT[k]).join(' and ');
  return `You’ll want a lot of cheap planes for ${all(crowd)}, and good ones for ${all(fine)}.`;
}
/** How each kind of fight would go this year: what's there already, the least and most with this year's order, and what's needed. `join` is how it goes with the one before: or else, or as well. */
export function bars(s: State): { kind: Need; have: number; lo: number; hi: number; need: number; join: 'or' | 'and' }[] {
  const rs = guess(s),
    bare = { ...s, order: 0, ahead: 0 },
    always = sworn(s).filter((k) => !maybe(s).includes(k)),
    last: ReturnType<typeof bars> = [];
  const parts = (g: State, base: Need[], r: number) => {
    const f = fight(g, base, r, true);
    return f.halves ?? [{ kind: f.need[0]!, sent: f.sent, worth: f.total }];
  };
  const all = sets(s).flatMap((base) => {
    const now = rs.map((r) => parts(s, base, r)),
      was = rs.map((r) => parts(bare, base, r));
    return now[0]!.map((x, k) => {
      const w = now.map((p) => p[k]!.worth),
        lo = Math.min(...w);
      return {
        kind: x.kind,
        have: Math.min(lo, ...was.map((p) => p[k]!.worth)),
        lo,
        hi: Math.max(...w),
        need: x.sent,
        join: k ? ('and' as const) : ('or' as const),
      };
    });
  });
  if (isWar(s)) return all;
  // A claimed fight that comes with either of two others is shown once, at its worst.
  for (const kind of always) {
    const xs = all.filter((x) => x.kind === kind);
    last.push({
      kind,
      have: Math.min(...xs.map((x) => x.have)),
      lo: Math.min(...xs.map((x) => x.lo)),
      hi: Math.min(...xs.map((x) => x.hi)),
      need: xs[0]!.need,
      join: 'and',
    });
  }
  return [...all.filter((x) => !always.includes(x.kind)), ...last];
}
/** The smallest order, with the fleet you have, that might be enough, and that would be enough whatever comes. Null if no number would do. */
export function wanted(s: State): { chance: number | null; sure: number | null } {
  const least = (ok: (o: { lo: number; hi: number; sent: number }) => boolean) => {
    const at = (n: number) => ok(outlook({ ...s, order: n }));
    if (!at(4000)) return null;
    let lo = 0,
      hi = 4000;
    while (lo < hi) {
      const n = (lo + hi) >> 1;
      if (at(n)) hi = n;
      else lo = n + 1;
    }
    return lo;
  };
  return { chance: least((o) => o.hi >= o.sent), sure: least((o) => o.lo >= o.sent) };
}
/** If it came this year: the worst and best it could go, given what isn't known. */
export function outlook(s: State): { lo: number; hi: number; sent: number } {
  const [a, b] = guess(s);
  const t = sets(s).flatMap((n) => {
    const o = [];
    for (const r of [a, b]) o.push(fight(s, n, r, true).total);
    return o;
  });
  return { lo: Math.min(...t), hi: Math.max(...t), sent: crisis(s).sent };
}
