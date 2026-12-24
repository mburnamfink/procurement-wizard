/** Bots play many Programs. Usage: npm run sim -- [programs per bot] */
import { BOTS, play } from '../src/core/bots.ts';
import { gapOf, viewOf } from '../src/core/view.ts';

const n = Number(process.argv[2] ?? 4000);
const pct = (x: number) => `${Math.round((100 * x) / n)}%`.padStart(5);
console.log('bot                        gap   best*   triumph  even costly disaster');
for (const [name, bot] of Object.entries(BOTS)) {
  const tally = { triumph: 0, even: 0, costly: 0, disaster: 0 };
  let gap = 0;
  let best = 0;
  for (let seed = 1; seed <= n; seed++) {
    const s = play(bot, seed);
    const report = viewOf(s).report!;
    tally[report.outcome]++;
    gap += report.gap / n;
    best += Math.max(...s.bids.map((b) => gapOf(s, b))) / n;
  }
  console.log(name.padEnd(25), gap.toFixed(2).padStart(5), best.toFixed(2).padStart(6), '  ', ...Object.values(tally).map(pct));
}
console.log('gap: generations ahead of the Rival. *the best Bid on the table, with hindsight.');
