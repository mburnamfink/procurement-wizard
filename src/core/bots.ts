/** Bots play through the same view as a person. */
import { generationGap, missionScore } from './aircraft.ts';
import { decide, keyAttrs, newCampaign } from './campaign.ts';
import { pick, shuffled, stream, type Rng } from './rng.ts';
import { ATTRS, type Attr, type Requirement, type State, type Testable, type VisitorId } from './types.ts';
import { viewOf, type BidView, type View } from './view.ts';

export interface Bot {
  visits: VisitorId[];
  /** Defaults to taking every offer. */
  accepts?(v: View, visitor: VisitorId): boolean;
  write(v: View, r: Rng): Requirement;
  creep(v: View): boolean;
  tests(v: View): Testable[];
  award(v: View, r: Rng): string;
}

const cheapest = (v: View) => v.bids.filter((b) => b.compliant).reduce((a, b) => (b.price < a.price ? b : a)).contractor;

/** Keep what matters for the likeliest war, then strike as much of the rest as Political Capital allows. */
function focus(v: View, keep: Attr[], spare: number): Requirement {
  const req = structuredClone(v.wishList);
  let left = v.capital - spare;
  const missing = keep.filter((a) => req.lines[a] === undefined);
  const junk = ATTRS.filter((a) => req.lines[a] !== undefined && !keep.includes(a));
  for (const a of missing) if (left-- > 0) req.lines[a] = 7;
  for (const a of junk) if (left-- > 0) delete req.lines[a];
  return req;
}
const wanted = (v: View) => keyAttrs(v.possibleNeeds[0]!).slice(0, 3);

function estimate(v: View, b: BidView): number {
  const of = Object.fromEntries(ATTRS.map((a) => [a, b.measured[a] ?? b.claims[a] - 1])) as typeof b.claims;
  const total = v.possibleNeeds.reduce((sum, n) => sum + generationGap(missionScore(n, of, b.measured.reliability ?? 5.5), b.price), 0);
  return total / v.possibleNeeds.length - (b.compliant ? 0 : 0.3);
}
const best = (v: View) => v.bids.reduce((a, b) => (estimate(v, b) > estimate(v, a) ? b : a)).contractor;

const keepWord = (v: View) => v.obligations.find((o) => o.kind === 'award')?.to ?? best(v);

const passive = { visits: [] as VisitorId[], creep: () => true, tests: () => [] as Testable[] };
const careful: Bot = {
  visits: ['pilot', 'engineer', 'general'],
  write: (v) => focus(v, [...wanted(v), ...v.obligations.flatMap((o) => (o.kind === 'keep' ? [o.line] : []))], 1),
  creep: (v) => v.capital < 1,
  tests: (v) => ['reliability', ...wanted(v)],
  award: best,
};

export const BOTS: Record<string, Bot> = {
  'rubber stamp': { ...passive, write: (v) => v.wishList, award: cheapest },
  'random picks': { ...passive, write: (v) => v.wishList, award: (v, r) => pick(r, v.bids).contractor },
  'blind cutter': { ...passive, write: (v, r) => focus(v, shuffled(r, ATTRS).slice(0, 3), 0), award: cheapest },
  'headline reader': { ...passive, write: (v) => focus(v, wanted(v), 0), award: cheapest },
  'good paper, cheapest bid': { ...careful, tests: () => [], award: cheapest },
  careful,
  'for sale': { ...careful, visits: ['pilot', 'senator', 'salesman'], award: keepWord },
  // Takes the senator's deal only when the company is known for something this war needs.
  shrewd: {
    ...careful,
    visits: ['pilot', 'senator', 'salesman'],
    accepts: (v, who) =>
      who !== 'senator' ||
      v.contractors.find((c) => c.id === v.offers.senatorFirm)!.reputation.some((a) => wanted(v).includes(a)),
    award: keepWord,
  },
};

export function play(bot: Bot, seed: number): State {
  const r = stream(seed, 'bot');
  let s = newCampaign(seed);
  for (const visitor of bot.visits) s = decide(s, { t: 'see', visitor, accept: bot.accepts?.(viewOf(s), visitor) ?? true });
  s = decide(s, { t: 'closeDoor' });
  s = decide(s, { t: 'issue', requirement: bot.write(viewOf(s), r) });
  if (s.phase === 'creep') s = decide(s, { t: 'creep', accept: bot.creep(viewOf(s)) });
  for (const what of bot.tests(viewOf(s))) if (s.testsLeft > 0) s = decide(s, { t: 'test', what });
  return decide(s, { t: 'award', contractor: bot.award(viewOf(s), r) });
}
