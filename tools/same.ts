// Checks that a change to the code didn't change the rules. The working copy and an earlier commit play the same random campaigns, move by move,
// and every state, forecast, refusal and inquiry has to match.
// Usage: npm run same [-- commit] [campaigns]     the commit is HEAD unless you say otherwise
import { execFileSync, spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import type * as Model from '../src/rules/model.ts';
import type { Act, State } from '../src/rules/model.ts';

type Rules = typeof Model;
/** Where the rules and the inquiry have lived, newest first. */
const HOMES = [
  ['src/rules/model.ts', 'src/inquiry.ts'],
  ['src/model.ts', 'src/inquiry.ts'],
  ['prototype/spiral/model.ts', 'prototype/spiral/whatif.ts'],
] as const;
const load = async (root: string) => {
  const home = HOMES.find(([m]) => fs.existsSync(path.join(root, m)));
  if (!home) throw new Error(`No rules in ${root}`);
  return {
    M: (await import(path.join(root, home[0]))) as Rules,
    lessons: (await import(path.join(root, home[1]))).lessons as (seed: number, log: Act[]) => Generator<number, unknown>,
  };
};
const finish = <T>(g: Generator<number, T>): T => {
  let r = g.next();
  while (!r.done) r = g.next();
  return r.value;
};
/** Everything the page could show before a decision. */
const shown = (M: Rules, s: State) => {
  const d = M.drawing(s);
  return {
    outlook: M.outlook(s),
    bars: M.bars(s),
    income: M.income(s),
    price: M.price(d),
    limit: M.limit(d),
    downtime: M.downtime(d),
    stats: M.stats(d),
    prospects: M.prospects(s, d, s.year),
    fixes: M.fixes(s),
    refits: M.refits(s),
    wanted: M.wanted(s),
    rumors: M.rumors(s),
    friends: s.fleet.map((b) => M.friends(s, b)),
    hint: M.hint(M.kinds(s)),
  };
};

/** The words in the history are free to change. When there's a line, and for which plane, isn't. */
const wordless = (s: State) => ({ ...s, card: s.card.map((c) => [c.year, c.name]) });

async function compare(before: string, first: number, count: number): Promise<number> {
  const old = await load(before),
    now = await load(process.cwd()),
    A = old.M,
    B = now.M;
  let moves = 0;
  for (let seed = first; seed < first + count; seed++) {
    let x = (seed * 7919) % 2147483647 || 1;
    const rnd = () => (x = (x * 48271) % 2147483647) / 2147483647,
      pick = <T>(l: readonly T[]): T => l[Math.floor(rnd() * l.length)]!;
    let a = A.newGame(seed),
      b = B.newGame(seed);
    const log: Act[] = [];
    const same = (what: string, p: unknown, q: unknown) => {
      const [i, j] = [JSON.stringify(p), JSON.stringify(q)];
      if (i !== j) {
        let k = 0;
        while (i?.[k] === j?.[k]) k++;
        throw new Error(
          `Seed ${seed}, ${a.year}: ${what} differs\n  before: …${i?.slice(Math.max(0, k - 60), k + 80)}\n  now:    …${j?.slice(Math.max(0, k - 60), k + 80)}`,
        );
      }
    };
    const go = (m: Act) => {
      const no = A.refuse(a, m);
      same(`the refusal of ${JSON.stringify(m)}`, no, B.refuse(b, m));
      if (no) return;
      a = A.act(a, m);
      b = B.act(b, m);
      log.push(m);
      moves++;
      same(`the state after ${JSON.stringify(m)}`, wordless(a), wordless(b));
    };
    while (a.phase !== 'end') {
      if (a.phase === 'choice') {
        go({ t: 'choose', heavy: rnd() < 0.5 });
        continue;
      }
      if (a.phase === 'news') {
        go({ t: 'read' });
        continue;
      }
      if (a.poacher) go({ t: 'poach', a: pick(['assist', 'let', 'sabotage'] as const) });
      if (a.visitor) {
        go({
          t: 'answer',
          a: a.visitor === 'contest' ? pick(['legs', 'climb', 'no'] as const) : pick(['fit', 'fit', 'later', 'no'] as const),
        });
        if (!a.answer) go({ t: 'answer', a: 'no' });
      }
      if (!a.next && a.year > a.plane.begun + 1 && rnd() < 0.4) {
        const can = A.ITEMS.filter((i) => i.from <= a.year && !i.contest),
          guns = can.filter((i) => i.gun);
        go({
          t: 'clean',
          long: rnd() < 0.5,
          items: [...can.filter((i) => !i.gun && rnd() < 0.35), ...(guns.length && rnd() < 0.7 ? [pick(guns)] : [])].map((i) => i.id),
        });
      }
      if (!a.next) {
        const f = A.fixes(a);
        if (f.length) go({ t: 'fix', f: pick(f) });
      }
      const jobs = A.refits(a);
      if (jobs.length && rnd() < 0.4) go({ t: 'refit', id: pick(jobs).id });
      if (rnd() < 0.2) go({ t: 'research', lab: pick(['engines', 'wings'] as const) });
      if (a.fleet.length && rnd() < 0.15) {
        const v = A.titled(pick(a.fleet));
        go(rnd() < 0.5 ? { t: 'scrap', v, no: [] } : { t: 'guard', v });
      }
      go({ t: 'order', n: Math.floor(A.most(a) * rnd() * 1.3) });
      if (A.canEarly(a) && rnd() < 0.3) go({ t: 'early', n: A.mostEarly(a) });
      if (a.next && rnd() < 0.3) go({ t: 'save', n: A.mostSave(a) });
      same('the forecast', shown(A, a), shown(B, b));
      go({ t: 'submit' });
    }
    // The inquiry replays each campaign hundreds of times, so only some get one.
    if (seed % 100 === 1) same('the inquiry', finish(old.lessons(seed, log)), finish(now.lessons(seed, log)));
  }
  return moves;
}

if (process.argv[2] === '--part') {
  const [before, first, count] = process.argv.slice(3) as [string, string, string];
  try {
    console.log(await compare(before, Number(first), Number(count)));
  } catch (e) {
    console.error((e as Error).message);
    process.exit(1);
  }
} else {
  const commit = process.argv[2] ?? 'HEAD',
    total = Number(process.argv[3] ?? 600),
    parts = Math.max(1, Math.min(6, os.availableParallelism() - 2)),
    each = Math.ceil(total / parts);
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'same-'));
  try {
    execFileSync('tar', ['-x', '-C', dir], { input: execFileSync('git', ['archive', commit], { maxBuffer: 1e9 }) });
    const done = await Promise.all(
      Array.from(
        { length: parts },
        (_, i) =>
          new Promise<number>((yes, no) => {
            let out = '',
              err = '';
            const p = spawn(process.execPath, [import.meta.filename, '--part', dir, String(i * each + 1), String(each)]);
            p.stdout.on('data', (d) => (out += d));
            p.stderr.on('data', (d) => (err += d));
            p.on('close', (c) => (c ? no(new Error(err)) : yes(Number(out))));
          }),
      ),
    );
    console.log(
      `The same as ${commit}: ${(parts * each).toLocaleString('en-US')} campaigns, ${done.reduce((t, n) => t + n, 0).toLocaleString('en-US')} moves.`,
    );
  } catch (e) {
    console.error((e as Error).message);
    process.exitCode = 1;
  } finally {
    fs.rmSync(dir, { recursive: true });
  }
}
