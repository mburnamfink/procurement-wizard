/** Fighting: who gets there, what each is worth, how the fleet is split between fights, and who's lost. */
import { EARLY } from '../content/economy.ts';
import { climbNeeded, EVEN, FAR, loadNeeded, PRECISE, RIVALS, SMALL_LOAD, TALL } from '../content/wars.ts';
import { batch, fitNow, item, join, times, titled, total, works } from './plane.ts';
import type { Batch, Design, Need, Report, Row, State, Stats } from './types.ts';
import { crisis, fronts, isWar, parts } from './war.ts';

/** Two in three of the Guard's planes are ready when the war comes. The rest are in pieces in a hangar somewhere. */
export const flying = (b: { n: number; ready: number; guard?: boolean; early?: boolean; away?: boolean; used?: number }) =>
  b.away ? 0 : Math.round(b.n * (b.guard ? 2 / 3 : 1) * (b.early ? EARLY.fly : 1) * fitNow(b));
/** The share of what the Rival sends that's too fast for this plane to fight at all. Nobody comes up to meet it in a small war. */
export function outrun(b: { speed: number }, r: number, kind?: Need): number {
  const [i, f] = parts(r),
    slow = (k: number) => b.speed < TALL * (RIVALS[k]?.speed ?? 0);
  return kind === 'small' ? 0 : (slow(i) ? 1 - f : 0) + (f && slow(i + 1) ? f : 0);
}
/** How many of every ten get to the fight, and why the rest don't. */
export function there(
  b: { items: string[]; radius: number; climb: number; ready: number; used?: number },
  needs: Need[],
  year: number,
): { share: number; why: string[] } {
  let share = 1;
  const why: string[] = [],
    cut = (f: number, t: string) => {
      if (f < 0.995) {
        share *= f;
        why.push(`${Math.round(f * 100)}% ${t}`);
      }
    };
  for (const n of needs) {
    if (n === 'long')
      cut(Math.min(1, (b.radius / FAR) ** 2), `had the fuel to stay: it goes ${b.radius} miles, and the fight was ${FAR} away`);
    if (n === 'pole') {
      cut(
        Math.min(1, b.climb / climbNeeded(year)),
        `got up in time: it climbs ${b.climb.toLocaleString('en-US')} feet a minute, and needed ${climbNeeded(year).toLocaleString('en-US')}`,
      );
      const found = Math.max(0.35, ...b.items.map((id) => (works(b, item(id)) && item(id).find) || 0));
      cut(found, found > 0.35 ? 'found a bomber, with a radar and nobody to work it' : 'found a bomber, with no radar');
    }
    if (n === 'small')
      cut(
        fitNow(b) ** 2,
        `kept up with a war that needed them every day, because ${Math.round(fitNow(b) * 100)} in 100 are ready on any one of them`,
      );
  }
  const away = total(b, (i) => i.away);
  if (away) cut(1 - away, 'weren’t off carrying the Bomb');
  return { share, why };
}
/** What one is worth against one of theirs. Each kind of war cares about different things, and a war that's two kinds at once takes the average. */
export function duel(b: Stats & { items: string[]; d?: Design; early?: boolean }, needs: Need[], r: number, year: number): number {
  const [i, f] = parts(r),
    k = b.early ? EARLY.worth : 1;
  return k * (f ? versus(b, needs, i, year) * (1 - f) + versus(b, needs, i + 1, year) * f : versus(b, needs, i, year));
}
function versus(b: Stats & { items: string[]; d?: Design }, needs: Need[], i: number, year: number): number {
  const e = RIVALS[i]!,
    speed = b.speed / e.speed,
    climb = (b.climb / e.climb) ** 0.4,
    turn = b.turn / e.turn,
    gun = b.kills[0] / e.kills,
    tough = times(b, (i) => i.tough),
    hits = b.precise / PRECISE.share,
    tall = +(b.speed >= TALL * e.speed);
  const any = speed ** 2 * climb * turn * gun * tough;
  const each: Record<Need, number> = {
    pole: tall * speed ** 1.5 * (b.d?.long ? times(b, (i) => i.onHeavy) : 1) * (b.kills[1] / e.kills) * tough,
    dogfight: tall * speed ** 1.5 * turn ** 2.5 * climb * gun * tough,
    long: tall * any ** 0.5 * Math.max(0.25, Math.min(2, b.load / loadNeeded(year))),
    // Some air combat, because their fighters are there too. Then it's bombs on target, and getting home.
    front: tall * any ** 0.25 * (hits * Math.min(2, b.load / loadNeeded(year))) ** 0.5 * times(b, (i) => i.low),
    // Nobody to fight, and not much to carry.
    small: hits * Math.min(1, b.load / SMALL_LOAD),
  };
  return needs.reduce((t, n) => t * each[n] * EVEN[n], 1) ** (1 / needs.length);
}
type Seen = { b: Batch; of: number; f: number; share: number[]; why: string[][]; duel: number[] };
/** Splits planes between two fights, so as to match as much as possible of what's sent to each. `v` is what each kind of plane is worth in the first and the second, and `f` is how many there are.
 *  Sorted by which fight they're better at, the best split is always a single cut through the list. */
function split(v: [number, number][], f: number[], need: [number, number]): number[] {
  const order = v.map((_, i) => i).sort((p, q) => v[q]![0] * v[p]![1] - v[p]![0] * v[q]![1] || p - q),
    total = f.reduce((t, x) => t + x, 0);
  const at = (cut: number) => {
    const m = v.map(() => 0);
    let k = cut,
      a = 0,
      b = 0;
    for (const i of order) {
      const n = Math.min(f[i]!, k);
      k -= n;
      m[i] = n;
      a += n * v[i]![0];
      b += (f[i]! - n) * v[i]![1];
    }
    return { m, score: Math.min(need[0], a) + Math.min(need[1], b) + Math.min(a / need[0], b / need[1]) * need[0] * 1e-3 };
  };
  // The first gains and the second loses as the cut moves, so the score climbs to one peak.
  let lo = 0,
    hi = total;
  while (hi - lo > 2) {
    const p = Math.floor(lo + (hi - lo) / 3),
      q = Math.ceil(hi - (hi - lo) / 3);
    if (at(p).score < at(q).score) lo = p;
    else hi = q;
  }
  let best = at(lo);
  for (let c = lo + 1; c <= hi; c++) {
    const x = at(c);
    if (x.score > best.score) best = x;
  }
  return best.m;
}
/** How many of each kind of plane go to each fight. With three or more, it starts from a fair guess, weighting whichever fight is going worst, then settles each pair in turn. */
export function spread(v: number[][], f: number[], need: number[]): number[][] {
  const K = need.length;
  if (K === 1) return f.map((n) => [n]);
  if (K === 2) {
    const m = split(v as [number, number][], f, need as [number, number]);
    return f.map((n, i) => [m[i]!, n - m[i]!]);
  }
  const w = need.map(() => 1),
    sum = f.map(() => need.map(() => 0)),
    T = 60;
  for (let t = 0; t < T; t++) {
    const got = need.map(() => 0);
    f.forEach((n, i) => {
      let b = 0;
      for (let k = 1; k < K; k++) if ((w[k]! * v[i]![k]!) / need[k]! > (w[b]! * v[i]![b]!) / need[b]!) b = k;
      got[b]! += n * v[i]![b]!;
      sum[i]![b]! += n / T;
    });
    const mean = got.reduce((q, x, k) => q + x / need[k]!, 0) / K || 1;
    got.forEach((x, k) => {
      w[k]! *= Math.exp(-0.25 * Math.min(3, x / need[k]! / mean));
    });
  }
  const m = sum.map((row, i) => {
    const q = row.map(Math.floor);
    q[row.indexOf(Math.max(...row))]! += f[i]! - q.reduce((a, b) => a + b, 0);
    return q;
  });
  for (let t = 0; t < 4; t++)
    for (let a = 0; a < K; a++)
      for (let b = a + 1; b < K; b++) {
        const n = m.map((row) => row[a]! + row[b]!),
          x = split(
            v.map((q) => [q[a]!, q[b]!]),
            n,
            [need[a]!, need[b]!],
          );
        m.forEach((row, i) => {
          row[a] = x[i]!;
          row[b] = n[i]! - x[i]!;
        });
      }
  return m;
}
export function fight(s: State, base: Need[], r: number, withOrder = false): Report {
  const all = force(s, withOrder),
    sent = crisis(s).sent,
    parts = fronts(s, base),
    needs = parts.map((x) => x.kind),
    many = parts.length > 1;
  const seen = all.map((b, of): Seen => {
    const t = needs.map((n) => {
      const x = there(b, [n], s.year),
        out = outrun(b, r, n);
      if (out)
        x.why.push(
          `${Math.round((1 - out) * 100)}% of theirs were slow enough for it to fight: it does ${b.speed} mph, and a ${RIVALS[Math.min(RIVALS.length - 1, Math.ceil(r - 0.01))]!.name} does ${RIVALS[Math.min(RIVALS.length - 1, Math.ceil(r - 0.01))]!.speed.toLocaleString('en-US')}`,
        );
      return x;
    });
    return { b, of, f: flying(b), share: t.map((x) => x.share), why: t.map((x) => x.why), duel: needs.map((n) => duel(b, [n], r, s.year)) };
  });
  const goes = spread(
      seen.map((x) => needs.map((_, k) => x.share[k]! * x.duel[k]!)),
      seen.map((x) => x.f),
      parts.map((x) => x.sent),
    ),
    rows: Row[] = [];
  for (const [i, x] of seen.entries()) {
    let rest = x.b.n;
    const used = needs.map((_, k) => k).filter((k) => goes[i]![k]! > 0);
    if (!used.length) used.push(0);
    used.forEach((k, q) => {
      const m = goes[i]![k]!,
        b = x.b,
        n = q === used.length - 1 ? rest : Math.round((b.n * m) / x.f);
      rest -= n;
      rows.push({
        of: x.of,
        kind: needs[k]!,
        name: titled(b) + (b.guard ? ' (Guard)' : ''),
        front: 0,
        n,
        flying: m,
        there: Math.round(m * x.share[k]!),
        why: b.away ? ['were in pieces at the depot, being improved'] : x.why[k]!,
        speed: b.speed,
        climb: b.climb,
        gun: b.gun,
        duel: x.duel[k]!,
        worth: m * x.share[k]! * x.duel[k]!,
        lost: 0,
        shot: 0,
      });
    });
  }
  // The best planes that got there take the front line, one against each of theirs. The rest stay behind them.
  for (const part of parts) {
    let gap = Math.round(part.sent);
    for (const x of rows.filter((y) => y.kind === part.kind).sort((p, q) => q.duel - p.duel)) {
      x.front = Math.min(x.there, gap);
      gap -= x.front;
    }
  }
  const navy = isWar(s) ? Math.round(s.navy / 2) : 0,
    report = { need: needs, rival: r, sent, rows, navy, lost: 0, shot: 0 };
  if (!many) return { ...report, total: Math.round(rows.reduce((t, x) => t + x.worth, 0)) + navy };
  const worth = needs.map((kind) => rows.filter((x) => x.kind === kind).reduce((t, x) => t + x.worth, 0)),
    short = worth.map((w, k) => w / parts[k]!.sent);
  worth[short.indexOf(Math.min(...short))]! += navy; // The Navy turns up where it's most noticeable.
  // Winning one fight twice over doesn't win the others.
  const won = worth.every((w, k) => w >= parts[k]!.sent),
    total = won
      ? Math.round(worth.reduce((t, w) => t + w, 0))
      : Math.min(sent - 1, Math.round(worth.reduce((t, w, k) => t + Math.min(w, parts[k]!.sent), 0)));
  return {
    ...report,
    halves: parts.map((x, k) => ({ kind: x.kind, sent: Math.round(x.sent), worth: Math.floor(worth[k]! + 1e-6) })),
    total,
  };
}
/** Fills in who shot down whom. Planes in the front line are lost more often the worse they are. Behind it, few are.
 *  Theirs grow with how well you did, and are only for the record: what they send next time doesn't change. */
export function toll(s: State, r: Report, f: number): void {
  const down = r.sent * Math.min(0.6, (0.3 * r.total) / r.sent);
  const all = force(s),
    won = r.total >= r.sent,
    pull = (x: Row) => x.duel * (x.front + 0.3 * (x.there - x.front)),
    pulls = r.rows.reduce((t, x) => t + pull(x), 0),
    yours = r.total ? (r.total - r.navy) / r.total : 0;
  r.rows.forEach((x) => {
    const b = all[x.of]!,
      rate = Math.min(won ? 0.35 : 0.7, f / Math.sqrt(Math.max(0.1, x.duel))),
      doomed = x.front * outrun(b, r.rival, x.kind);
    x.lost = b.away
      ? 0
      : f === 1
        ? b.n
        : Math.round(doomed + ((x.front - doomed) * rate + (x.there - x.front) * f * 0.15) * times(b, (i) => i.losses));
    x.shot = pulls ? Math.round((down * yours * pull(x)) / pulls) : 0;
  });
  r.lost = r.rows.reduce((t, x) => t + x.lost, 0);
  r.shot = r.rows.reduce((t, x) => t + x.shot, 0) + (r.total ? Math.round((down * r.navy) / r.total) : 0);
}
/** The fleet with this year's order in it. More of the same version join the ones already in service. */
export function mustered(s: State): Batch[] {
  const all = s.fleet.map((b) => ({ ...b }));
  // Bought off the drawing board. The X is for "experimental", which is one word for it.
  if (s.ahead && s.next) all.push({ ...batch(s, s.next, s.ahead), mark: 'X', early: true });
  if (!s.order) return all;
  const b = batch(s),
    same = all.find((x) => x.name === b.name && x.mark === b.mark);
  if (same) join(same, b);
  else all.push(b);
  return all;
}
/** Everything that would fight: the fleet, and the Guard if it's the war. */
export const force = (s: State, withOrder = false): Batch[] => [...(withOrder ? mustered(s) : s.fleet), ...(isWar(s) ? s.guard : [])];
