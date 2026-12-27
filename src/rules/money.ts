/** Each year's budget: where it comes from, what's already spent, and what's left to spend. */
import { BREAKS, ITEMS } from '../content/developments.ts';
import { BOOM, BUDGET, DRAW, EARLY, FIRST, JAR, LAB, STUDY } from '../content/economy.ts';
import { GRANT, POACHERS } from '../content/services.ts';
import { item, keeping, price, since } from './plane.ts';
import type { Batch, Design, Lab, State } from './types.ts';
import { gone, sworn } from './war.ts';

const all = (bs: Batch[]) => bs.reduce((t, b) => t + keeping(b), 0);
/** The Guard flies at weekends, so it costs half as much, once the first year has gone on hangars. */
export const running = (s: State, b: Batch) => keeping(b) * (b.guard && (b.since ?? 0) < s.year ? 0.5 : 1);
const guarding = (s: State) => s.guard.reduce((t, b) => t + running(s, b), 0);
export const upkeep = (s: State) => Math.round(all(s.fleet)) + Math.round(guarding(s));
export const grown = (s: State, n: number) => Math.round(n * (1 + BUDGET.grows * (s.year - FIRST)));
export const congress = (s: State, year = s.year) =>
  Math.round(grown({ ...s, year }, BUDGET.base) * (1 + BOOM * s.due.filter((y) => y <= year).length) + worthOf({ ...s, year }) * s.slices);
export function income(s: State): [string, number][] {
  const l: [string, number][] = [[`Congress, for ${s.slices} slices of 10`, congress(s)]];
  for (const id of s.plane.items) {
    const p = item(id).pays;
    if (p) l.push([p.who, Math.round(l[0]![1] * p.share)]);
  }
  for (const k of sworn(s)) l.push([`What ${POACHERS[k]!.name} used to get`, Math.round(l[0]![1] * GRANT)]);
  if (s.extra) l.push(['Money from fright', s.extra]);
  if (s.saved) l.push([`Saved for the ${s.plane.name}`, s.saved]);
  if (s.carry) l.push(['Hidden from last year', s.carry]);
  if (s.navy) l.push(['The Navy got it instead', -s.navy]);
  if (s.fleet.length) l.push(['Keeping planes flying', -Math.round(all(s.fleet))]);
  if (s.guard.length) l.push(['The Guard, at weekends', -Math.round(guarding(s))]);
  if (s.next) l.push(['The clean sheet', -DRAW]);
  if (s.labBill) l.push([`Research into ${s.lab}`, -s.labBill]);
  if (s.spent) l.push(['The depot', -s.spent]);
  if (s.owed.length) l.push([`Studies into ${s.owed.length} promise${s.owed.length > 1 ? 's' : ''}`, -studies(s)]);
  return l;
}
/** What one slice is worth, in $M a year. */
export const worthOf = (s: State) => Math.round(BUDGET.slice * (1 + BUDGET.sliceGrows * (s.year - FIRST)) * 10) / 10;
/** Every open promise is kept alive by a study, paid each year until it's aboard. The people holding them compare notes, so each costs more than the last:
 *  three quarters of what a slice is worth, then one and a half times it, and so on. That way only the first is cheaper than saying no. */
export const studies = (s: State, more = 0) => {
  const n = s.owed.length + more;
  return Math.round((worthOf(s) * STUDY * n * (n + 1)) / 2);
};
export const cash = (s: State) =>
  Math.max(
    0,
    income(s).reduce((t, [, n]) => t + n, 0),
  );
/** The yearly budget to expect later, with today's slices and without this year's windfalls. */
export const steady = (s: State, year: number) => {
  const t = { ...s, year, due: s.due.filter((_, i) => s.breaks[i]! <= s.year) };
  return Math.max(0, Math.round(congress(t) * (1 + sworn(s).length * GRANT)) - s.navy - upkeep(s) - studies(t));
};
/** Research: a share of Congress's budget, for one year, brings the next breakthrough of one kind a year closer. */
export const labs = (lab: Lab) => BREAKS.flatMap((b, i) => (b.lab === lab ? [i] : []));
export const labCost = (s: State) => Math.round(congress(s) * LAB);
export const nextBreak = (s: State, lab: Lab) => labs(lab).find((i) => s.breaks[i]! > s.year);
/** The gadget that research would hurry. One that's coming next year anyway is left alone, so this money is never wasted. */
export const nextGadget = (s: State): string | undefined =>
  ITEMS.filter((i) => !i.contest && since(s, i.id) > s.year + 1).sort((a, b) => since(s, a.id) - since(s, b.id))[0]?.id;
/** Whether people already know it's coming next year, so that money can't hurry it. */
export const certain = (s: State, i: number) => s.year < s.breaks[i]! && s.year > Math.max(FIRST, s.heard[i]!);
export const earlyPrice = (d: Design) => Math.round((price(d) * EARLY.cost) / 1000) * 1000;
export const canEarly = (s: State) => !!s.next && s.ready - s.year === 1;
const earlyCost = (s: State) => (s.next && s.ahead ? (s.ahead * earlyPrice(s.next)) / 1e6 : 0);
export const mostEarly = (s: State) =>
  canEarly(s)
    ? Math.max(
        0,
        Math.min(s.next!.plan, Math.floor(((cash(s) - s.save - (s.order * price(s.plane)) / 1e6) * 1e6) / earlyPrice(s.next!) + 1e-9)),
      )
    : 0;
export const left = (s: State) => cash(s) - (s.order * price(s.plane)) / 1e6 - earlyCost(s) - s.save;
/** The most that could go in the jar this year. There has to be a plane to save for. */
export const mostSave = (s: State) => (s.next ? Math.max(0, Math.floor(left(s) + s.save + 1e-9)) : 0);
export const jarred = (s: State) => {
  const t = s.jar + s.save,
    top = Math.round(congress(s) * JAR);
  return t > top ? { jar: top + Math.floor((t - top) / 2), navy: Math.ceil((t - top) / 2) } : { jar: t, navy: 0 };
};
export const most = (s: State) =>
  Math.max(0, Math.min(s.plane.plan - s.plane.built, Math.floor(((cash(s) - earlyCost(s) - s.save) * 1e6) / price(s.plane) + 1e-9)));
/** The most slices there are to have. Every fight given away takes one with it, for good. */
export const top = (s: State) => 10 - gone(s).length;
export const slice = (s: State, n: number) => {
  s.slices = Math.max(0, Math.min(top(s), s.slices + n));
};
