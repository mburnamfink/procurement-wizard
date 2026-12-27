// Bots play with light planes, heavy planes, or whichever suits the next fight. A fourth picks the plane that suits, but says yes to everybody.
// Usage: npm run sim [-- campaigns]. Four workers share the campaigns, and the results don't depend on how.
import { isMainThread, parentPort, Worker, workerData } from 'node:worker_threads';
import * as M from '../src/rules/model.ts';
import type { Act, Design, Need, Stance, State } from '../src/rules/model.ts';

type Size = 'light' | 'heavy' | 'suits' | 'yes';
const N = Number(process.argv.find((a) => /^\d+$/.test(a)) ?? 240),
  KINDS = Object.keys(M.NEED) as Need[];

/** What a year's money buys against the fights that may be coming. The war needs both halves, so the worse one counts double. */
function value(s: State, d: Design, year: number): number {
  const w = M.prospects(s, d, year).map((p) => Math.max(1e-6, p.worth)),
    mean = w.reduce((t, x) => t * x, 1) ** (1 / w.length);
  return ((M.isWar(s) ? (mean * mean * Math.min(...w)) ** (1 / 3) : mean) / M.price(d)) * (M.price(d) > M.limit(d) ? 0.6 : 1);
}
/** The best sheet with any main weapon: the best gun, or a special one if there might be bombers. */
function sheet(s: State, long: boolean, old: boolean): Act {
  const guns = [
    M.bestGun(s.year) ?? '',
    ...M.ITEMS.filter((i) => i.gun?.special && i.from <= s.year && i.helps.some((n) => M.kinds(s).includes(n))).map((i) => i.id),
  ];
  return guns
    .map((g) => {
      const a = armed(s, long, old, g),
        n = M.act(s, a).next;
      return { a, v: n ? value(s, n, s.year + M.YEARS) : 0 };
    })
    .reduce((p, q) => (q.v > p.v ? q : p)).a;
}
function armed(s: State, long: boolean, old: boolean, gun: string): Act {
  const owed = s.owed.map((o) => o.id).filter((i) => !M.item(i).gun || i === gun);
  let items = [...new Set([...owed, gun, 'tooling', ...M.kit(s.year, M.kinds(s))])].filter(Boolean);
  // Leave out anything that isn't worth its price.
  for (const id of [...items]) {
    const less = items.filter((x) => x !== id && M.item(x).needs !== id),
      a = M.act(s, { t: 'clean', long, old, items }).next,
      b = M.act(s, { t: 'clean', long, old, items: less }).next;
    if (a && b && !s.owed.some((o) => o.id === id) && value(s, b, s.year + M.YEARS) > value(s, a, s.year + M.YEARS)) items = less;
  }
  return { t: 'clean', long, old, items };
}
function play(
  seed: number,
  size: Size,
  stance: Stance | 'judge' = 'let',
): { end: State; heavy: number; drawn: number; olds: number; fixed: number; held: boolean[] } {
  let s = M.newGame(seed),
    heavy = 0,
    drawn = 0,
    olds = 0,
    fixed = 0;
  const held: boolean[] = [];
  const pick = (light: number, big: number) => {
    const h = size === 'heavy' || ((size === 'suits' || size === 'yes') && big > light);
    drawn++;
    heavy += +h;
    return h;
  };
  while (s.phase !== 'end') {
    if (s.phase === 'choice') {
      const v = [false, true].map((h) => value(s, M.lancer(h), s.year));
      s = M.act(s, { t: 'choose', heavy: pick(v[0]!, v[1]!) });
      continue;
    }
    if (s.phase === 'news') {
      s = M.act(s, { t: 'read' });
      continue;
    }
    if (s.poacher && !s.stance[s.poacher]) {
      const near = M.maybe(s).includes(s.poacher) || s.crises.slice(0, s.past).some((c) => c.need === s.poacher);
      s = M.act(s, { t: 'poach', a: stance === 'judge' ? (near ? 'assist' : 'sabotage') : stance });
    }
    if (!s.next && s.year > s.plane.begun && (s.breaks.some((y) => y > s.plane.begun && y <= s.year) || s.plane.built >= s.plane.plan)) {
      const xs = [false, true].map((long) => {
        return [false, ...(M.aged(s) ? [true] : [])]
          .map((old) => {
            const a = sheet(s, long, old),
              n = M.act(s, a).next;
            // However good a bargain it is, Congress stops buying them. Three years' money is about what a plane gets.
            const enough = n ? Math.min(1, (n.plan * M.price(n)) / 1e6 / (3 * M.congress(s))) : 0;
            return { a, old, v: n ? value(s, n, s.year + M.YEARS) * enough : 0 };
          })
          .reduce((p, q) => (q.v > p.v ? q : p));
      });
      const x = xs[+pick(xs[0]!.v, xs[1]!.v)]!;
      olds += +x.old;
      s = M.act(s, x.a);
    }
    if (s.visitor) {
      const year = s.next ? s.ready : s.year,
        was = value(s, M.drawing(s), year);
      const xs = (s.visitor === 'contest' ? (['legs', 'climb'] as const) : (['fit'] as const))
        .map((a) => {
          const n = M.act(s, { t: 'answer', a });
          return { a, v: n === s ? 0 : value(s, M.drawing(n), year) / was };
        })
        .sort((p, q) => q.v - p.v);
      s = M.act(s, {
        t: 'answer',
        a:
          size === 'yes'
            ? M.refuse(s, { t: 'answer', a: xs[0]!.a })
              ? 'later'
              : xs[0]!.a
            : xs[0]!.v > (s.slices < 5 ? 0.88 : 0.95)
              ? xs[0]!.a
              : 'no',
      });
    }
    if (!s.next && !s.fixed) {
      const was = value(s, s.plane, s.year),
        best = M.fixes(s)
          .filter((f) => !f.startsWith('drop'))
          .map((f) => ({ f, v: value(s, M.act(s, { t: 'fix', f }).plane, s.year) }))
          .sort((a, b) => b.v - a.v)[0];
      if (best && best.v > was * 1.02) s = M.act(s, { t: 'fix', f: best.f });
    }
    if (s.next && s.ready - s.year === 1 && M.odds(s) <= 25 && value(s, s.next, s.ready) > value(s, s.plane, s.year) * 1.5)
      s = M.act(s, { t: 'save', n: Math.min(M.mostSave(s), Math.max(0, Math.round(M.congress(s) * M.JAR) - s.jar)) });
    // Overhaul worn planes in a quiet year, if a dollar does more there than on new ones.
    if (!s.refit && M.odds(s) <= 25) {
      const now = M.outlook(s).lo,
        v = s.fleet
          .map((b) => ({ v: M.titled(b), job: M.overhaul(s, M.titled(b)) }))
          .filter((x) => x.job && x.job.cost <= M.cash(s))
          .map((x) => {
            const a: Act = { t: 'refit', id: 'overhaul', v: x.v },
              buys = M.outlook(M.act(s, { t: 'order', n: Math.min(M.most(s), Math.floor((x.job!.cost * 1e6) / M.price(s.plane))) })).lo;
            return { a, gain: M.outlook(M.returned(M.act(s, a))).lo - Math.max(buys, now) };
          })
          .sort((p, q) => q.gain - p.gain)[0];
      if (v && v.gain > 0 && !M.refuse(s, v.a)) {
        s = M.act(s, v.a);
        fixed++;
      }
    }
    s = M.act(s, { t: 'order', n: M.most(s) });
    const past = s.past;
    s = M.act(s, { t: 'submit' });
    if (s.past > past) held.push(s.report!.total >= s.report!.sent);
  }
  return { end: s, heavy, drawn, olds, fixed, held };
}
const SIZES: Size[] = ['light', 'heavy', 'suits', 'yes'],
  STANCES = ['assist', 'let', 'sabotage', 'judge'] as const,
  // Letting them be is what every bot does anyway, so 'suits' covers it.
  JOBS = [
    ...SIZES.map((size) => ({ size, stance: 'let' as const })),
    ...STANCES.filter((a) => a !== 'let').map((stance) => ({ size: 'suits' as Size, stance })),
  ];
type Played = ReturnType<typeof play>;
type Out = [string, number, Played][];
const WORKERS = 4,
  all: Record<string, Played[]> = {};
if (!isMainThread) {
  const out: Out = [];
  for (let i = workerData as number; i < N; i += WORKERS)
    for (const j of JOBS) out.push([`${j.size} ${j.stance}`, i, play(i + 1, j.size, j.stance)]);
  parentPort!.postMessage(out);
} else {
  await Promise.all(
    Array.from(
      { length: WORKERS },
      (_, w) =>
        new Promise<void>((done, fail) => {
          const k = new Worker(new URL(import.meta.url), { workerData: w, argv: process.argv.slice(2) });
          k.on('error', fail);
          k.on('message', (out: Out) => {
            for (const [key, i, x] of out) (all[key] ??= [])[i] = x;
            done();
          });
        }),
    ),
  );
  report();
}
function report(): void {
  const pc = (n: number, of: number) => (of ? `${Math.round((100 * n) / of)}%` : '–').padStart(6);
  console.log(
    `${N} campaigns each. Wins, then wins in wars that include each kind.\n${''.padEnd(8)}${['all', ...KINDS].map((k) => k.padStart(9)).join('')}   heavy drawn  previous generation  overhauls each  crises held   won by year of war: to 1954, 1955 to 1957, later`,
  );
  for (const size of SIZES) {
    const r = all[`${size} let`]!,
      sum = (f: (x: Played) => number) => r.reduce((t, x) => t + f(x), 0),
      won = (xs: typeof r) => pc(xs.filter((x) => x.end.end!.country === 'VICTORY').length, xs.length).padStart(9);
    console.log(
      size.padEnd(8) +
        won(r) +
        KINDS.map((k) => won(r.filter((x) => x.end.crises[2]!.maybe.includes(k)))).join('') +
        `   ${pc(
          sum((x) => x.heavy),
          sum((x) => x.drawn),
        )}      ${pc(
          sum((x) => x.olds),
          sum((x) => x.drawn),
        )}               ${(sum((x) => x.fixed) / N).toFixed(1)}             ${[0, 1]
          .map((k) => {
            const h = r.filter((x) => x.held.length > k);
            return pc(h.filter((x) => x.held[k]).length, h.length);
          })
          .join('')}   ${[
          [0, 1954],
          [1955, 1957],
          [1958, 9999],
        ]
          .map(([a, z]) =>
            won(
              r.filter((x) => {
                const y = x.end.crises[2]!.year;
                return y >= a! && y <= z!;
              }),
            ),
          )
          .join('')}`,
    );
  }

  // The same player in the same campaigns, treating every Poacher the same of three ways. A fourth helps if that fight has come or may be next, and undercuts it if not. Only campaigns where one turned up count.
  const trio = Array.from({ length: N }, (_, i) => STANCES.map((a) => all[`suits ${a}`]![i]!.end)).filter(
    (x) => Object.keys(x[1]!.stance).length,
  );
  const won = (s: State) => s.end!.country === 'VICTORY',
    half = (s: State) => s.crises[2]!.maybe.some((k) => s.stance[k]),
    some = (f: (x: State[]) => boolean) => trio.filter(f),
    mean = (xs: number[]) => (xs.reduce((t, x) => t + x, 0) / Math.max(1, xs.length)).toFixed(1);
  console.log(
    `\nAnother service turned up in ${trio.length} of ${N}, before the first crisis in ${some((x) => x[1]!.crises[0]!.year >= x[1]!.offers[0]!.year).length}. One of them wanted half of the war in ${some((x) => half(x[1]!)).length}.\n${''.padEnd(10)}wins   if one wanted half of it   if not   slices at the end   won with 7 or more   only this one won`,
  );
  STANCES.forEach((a, k) => {
    const w = (xs: State[][]) => pc(xs.filter((x) => won(x[k]!)).length, xs.length);
    console.log(
      a.padEnd(9),
      w(trio),
      w(some((x) => half(x[1]!))).padStart(20),
      w(some((x) => !half(x[1]!))).padStart(14),
      mean(trio.map((x) => x[k]!.slices)).padStart(14),
      pc(some((x) => won(x[k]!) && x[k]!.slices >= 7).length, trio.length).padStart(18),
      pc(some((x) => k < 3 && x.slice(0, 3).every((s, j) => won(s) === (j === k))).length, trio.length).padStart(19),
    );
  });
}
