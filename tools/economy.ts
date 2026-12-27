// Prints what everything costs, and what there is to pay for it, in every year. Read from the rules, so it can't go out of date.
// Usage: npm run economy             the tables in docs/economy.md
//        npm run economy -- --csv    one row a year, for plotting
import * as M from '../src/rules/model.ts';
import type { Design, State } from '../src/rules/model.ts';

/** The average campaign: each breakthrough comes in one of three years, and the Rival's planes within a year either side of these. */
const BREAKS = [1951, 1954, 1957],
  ARRIVE = [1952, 1955, 1959],
  YEARS = Array.from({ length: 13 }, (_, i) => M.FIRST + i);
const at = (year: number, slices = 6): State => ({ ...M.newGame(1), year, breaks: BREAKS, due: BREAKS, arrive: ARRIVE, slices });
function drawn(year: number, long: boolean, items: string[]): Design {
  const d = { ...(year === M.FIRST ? M.lancer(long) : M.blank(year, long, M.techAt(BREAKS, year))), gadgetry: year - M.FIRST };
  for (const id of items.filter((i) => M.item(i).from <= year)) {
    const i = M.item(id);
    d.weight += M.pounds(d, id);
    d.gear += M.each(d, id);
    d.items.push(id);
    d.bill += (i.dev / 2) * M.dearer(d, id);
  }
  return d;
}
const kit = (year: number) => [M.bestGun(year) ?? 'cannon', 'tooling', 'hardy', 'tail', 'sight'];
const rows = YEARS.map((year) => {
  const s = at(year),
    light = drawn(year, false, []),
    full = drawn(year, false, kit(year)),
    rival = M.foe(M.rival(s));
  const war = M.sentIn({ ...s, past: 2 }, year),
    first = M.sentIn({ ...s, past: 0 }, year),
    second = M.sentIn({ ...s, past: 1 }, year);
  return {
    year,
    tech: M.techAt(BREAKS, year),
    light: M.price(light),
    heavy: M.price(drawn(year, true, [])),
    full: M.price(full),
    limit: M.limit(full),
    low: M.congress(at(year, 3)),
    mid: M.congress(s),
    high: M.congress(at(year, 9)),
    buys: Math.floor((M.congress(s) * 1e6) / M.price(full)),
    mph: M.stats(light).speed,
    rival: Math.round(rival.speed),
    first,
    second,
    war,
  };
});
const k = (n: number) => `$${Math.round(n / 1000).toLocaleString('en-US')}k`,
  table = (head: string[], body: (string | number)[][]) =>
    [head, head.map(() => '---'), ...body].map((r) => `| ${r.join(' | ')} |`).join('\n');
if (process.argv.includes('--csv'))
  console.log(
    [
      Object.keys(rows[0]!).join(','),
      ...rows.map((r) =>
        Object.values(r)
          .map((v) => (Number.isInteger(v) ? v : v.toFixed(2)))
          .join(','),
      ),
    ].join('\n'),
  );
else {
  console.log(
    '### Prices of a plane begun that year\n\n' +
      table(
        ['Year', 'Technology', 'Plain light', 'Plain heavy', 'Equipped light', 'Congress’s limit for it', 'Plain light, mph', 'Rival, mph'],
        rows.map((r) => [r.year, r.tech.toFixed(1), k(r.light), k(r.heavy), k(r.full), k(r.limit), r.mph, r.rival]),
      ),
  );
  console.log(
    '\n### Budgets, and what has to be matched\n\n' +
      table(
        ['Year', '3 slices', '6 slices', '9 slices', 'Equipped light planes a year, with 6', 'First crisis', 'Second crisis', 'War'],
        rows.map((r) => [
          r.year,
          `$${r.low}M`,
          `$${r.mid}M`,
          `$${r.high}M`,
          r.buys,
          r.first,
          r.year > M.FIRST ? r.second : '–',
          r.year > M.FIRST + 1 ? r.war : '–',
        ]),
      ),
  );
}
