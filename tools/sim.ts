/** Bots play many Programs, several bots at once. Usage: npm run sim -- [programs per bot] [name filter] */
import { availableParallelism } from 'node:os';
import { isMainThread, parentPort, Worker, workerData } from 'node:worker_threads';
import { BOTS, play } from '../src/core/bots.ts';
import { gapOf, viewOf } from '../src/core/view.ts';

function run(name: string, n: number): string {
  const pct = (x: number) => `${Math.round((100 * x) / n)}%`.padStart(5);
  const tally = { triumph: 0, even: 0, costly: 0, disaster: 0 };
  let gap = 0;
  let best = 0;
  for (let seed = 1; seed <= n; seed++) {
    const s = play(BOTS[name]!, seed);
    const report = viewOf(s).report!;
    tally[report.outcome]++;
    gap += report.gap / n;
    best += Math.max(...s.bids.map((b) => gapOf(s, b))) / n;
  }
  return [name.padEnd(27), gap.toFixed(2).padStart(5), best.toFixed(2).padStart(6), '  ', ...Object.values(tally).map(pct)].join(' ');
}

if (isMainThread) {
  const n = Number(process.argv[2] ?? 300);
  const names = Object.keys(BOTS).filter((b) => b.includes(process.argv[3] ?? ''));
  const rows = new Map<string, string>();
  const queue = [...names];
  const next = async (): Promise<void> => {
    const name = queue.pop();
    if (!name) return;
    rows.set(
      name,
      await new Promise((resolve, reject) => {
        const w = new Worker(new URL(import.meta.url), { workerData: { name, n } });
        w.once('message', resolve);
        w.once('error', reject);
      }),
    );
    return next();
  };
  await Promise.all(Array.from({ length: Math.max(1, availableParallelism() - 2) }, next));
  console.log('bot                           gap  best*   triumph  even costly disaster');
  for (const name of names) console.log(rows.get(name));
  console.log('gap: generations ahead of the Rival. *the best Bid on the table, with hindsight.');
} else {
  parentPort!.postMessage(run(workerData.name, workerData.n));
}
