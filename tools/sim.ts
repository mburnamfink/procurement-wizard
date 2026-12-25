/** Bots play many campaigns, several bots at once. Usage: npm run sim -- [campaigns per bot] [name filter] */
import { availableParallelism } from 'node:os';
import { isMainThread, parentPort, Worker, workerData } from 'node:worker_threads';
import { BOTS, play } from '../src/core/bots.ts';
import { viewOf } from '../src/core/view.ts';

function run(name: string, n: number): string {
  const tally: Record<string, number> = { VICTORY: 0, 'THE LINE HOLDS': 0, 'A COSTLY PEACE': 0, DEFEAT: 0, FIRED: 0, CONVICTED: 0, 'THE LAST EDITION': 0 };
  let trust = 0, crises = 0, kinds = 0;
  for (let seed = 1; seed <= n; seed++) {
    const s = play(BOTS[name]!, seed);
    tally[viewOf(s).end!.head]!++;
    trust += s.trust / n; crises += s.crises / n; kinds += s.types.filter((x) => x.gen > 0).length / n;
  }
  return [name.padEnd(28), ...Object.values(tally).map((x) => `${Math.round((100 * x) / n)}%`.padStart(8)), trust.toFixed(1).padStart(8), crises.toFixed(1).padStart(7), kinds.toFixed(1).padStart(6)].join('');
}

if (isMainThread) {
  const n = Number(process.argv[2] ?? 300);
  const names = Object.keys(BOTS).filter((b) => b.includes(process.argv[3] ?? ''));
  const rows = new Map<string, string>();
  const queue = [...names];
  const next = async (): Promise<void> => {
    const name = queue.pop();
    if (!name) return;
    rows.set(name, await new Promise((resolve, reject) => {
      const w = new Worker(new URL(import.meta.url), { workerData: { name, n } });
      w.once('message', resolve);
      w.once('error', reject);
    }));
    return next();
  };
  await Promise.all(Array.from({ length: Math.max(1, availableParallelism() - 2) }, next));
  console.log(`${'bot'.padEnd(28)} victory   holds  costly  defeat   fired convict nuclear   trust crises  jets`);
  for (const name of names) console.log(rows.get(name));
} else parentPort!.postMessage(run(workerData.name, workerData.n));
