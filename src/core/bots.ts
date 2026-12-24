/** Bots play through the same view as a person. */
import { decide, newCampaign, changeCost } from './campaign.ts';
import { pick, shuffled, stream, type Rng } from './rng.ts';
import { ATTRS, type Attr, type Requirement, type State, type VisitorId } from './types.ts';
import { bestLikely, forecast, middle, viewOf, type BidView, type Forecast, type View } from './view.ts';

/** The live forecast a person sees while editing. */
type Preview = (req: Requirement) => Forecast[];

export interface Bot {
  visits: VisitorId[];
  write(v: View, preview: Preview, r: Rng): Requirement;
  /** Whether to accept Requirement Creep. */
  creep(v: View, preview: Preview): boolean;
  /** Fly the most promising aircraft before choosing. */
  flies: boolean;
  award(v: View, r: Rng): string;
}

const cheapest = (v: View) => v.bids.filter((b) => b.compliant).reduce((a, b) => (b.price < a.price ? b : a)).contractor;
const estimate = (b: BidView) =>
  (b.flight ? b.flight.gap : middle(b.staff.gap) - 0.8 * b.staff.flawOdds) - (b.compliant ? 0 : 0.2);
const promised = (v: View) => v.obligations.find((o) => o.kind === 'award')?.to;
const best = (v: View) => promised(v) ?? v.bids.reduce((a, b) => (estimate(b) > estimate(a) ? b : a)).contractor;

const matters = (v: View) => {
  const weight = (a: Attr) => Object.values(v.need.stages).reduce((sum, w) => sum + (w[a] ?? 0), 0);
  return ATTRS.filter((a) => weight(a) > 0).sort((a, b) => weight(b) - weight(a)).slice(0, 3);
};
const kept = (v: View) => v.obligations.flatMap((o) => (o.kind === 'keep' ? [o.line] : []));

/** Keep these lines, then strike the rest as far as Political Capital allows. */
function trim(v: View, keep: Attr[], budget: number, demandMissing: boolean): Requirement {
  const req = structuredClone(v.wishList);
  let left = budget;
  if (demandMissing) for (const a of keep) if (req.lines[a] === undefined && left-- > 0) req.lines[a] = 7;
  for (const a of ATTRS) if (req.lines[a] !== undefined && !keep.includes(a) && left > 0) {
    delete req.lines[a];
    left--;
  }
  return req;
}

/** Try single changes and keep the one the forecast likes best, as a patient person would. */
function tinker(v: View, preview: Preview, budget: number): Requirement {
  const target = promised(v);
  const value = (req: Requirement) => {
    const rows = preview(req);
    const row = target ? rows.find((f) => f.contractor === target)! : bestLikely(rows);
    return middle(row.gap) - 0.8 * row.flawOdds;
  };
  let req = v.wishList;
  for (;;) {
    const options: Requirement[] = [];
    for (const a of ATTRS) {
      if (kept(v).includes(a)) continue;
      for (const level of [undefined, 5, 6, 7, 8]) {
        if (level === req.lines[a]) continue;
        const next = structuredClone(req);
        if (level === undefined) delete next.lines[a];
        else next.lines[a] = level;
        if (changeCost(v.wishList, next) <= budget) options.push(next);
      }
    }
    const top = options.reduce((a, b) => (value(b) > value(a) ? b : a), req);
    if (value(top) <= value(req) + 0.01) return req;
    req = top;
  }
}

const passive = { visits: [] as VisitorId[], creep: () => true, flies: false, award: cheapest };
const careful: Bot = {
  visits: [],
  write: (v, preview) => tinker(v, preview, v.capital),
  creep: (v) => v.capital < 1,
  flies: true,
  award: best,
};

export const BOTS: Record<string, Bot> = {
  'rubber stamp': { ...passive, write: (v) => v.wishList },
  'random picks': { ...passive, write: (v) => v.wishList, award: (v, r) => pick(r, v.bids).contractor },
  'blind cutter': { ...passive, write: (v, _, r) => trim(v, shuffled(r, ATTRS).slice(0, 3), v.capital, false) },
  // Listens to the Major, strikes some junk, trusts the staff estimate. Roughly a first-time player.
  newcomer: { ...passive, write: (v) => trim(v, matters(v), 3, false), award: best },
  'careful, no flights': { ...careful, flies: false },
  'careful, alone': careful,
  'careful + auditor': { ...careful, visits: ['auditor'] },
  'careful + flight test': { ...careful, visits: ['engineer'] },
  'careful + general': { ...careful, visits: ['general'] },
  'careful + senator': { ...careful, visits: ['senator'] },
  'careful + lodge': { ...careful, visits: ['salesman'] },
  'careful + senator, general': { ...careful, visits: ['senator', 'general'] },
};

export function play(bot: Bot, seed: number): State {
  const r = stream(seed, 'bot');
  let s = newCampaign(seed);
  const preview: Preview = (req) => forecast(s, req);
  for (const visitor of bot.visits) s = decide(s, { t: 'see', visitor, accept: true });
  s = decide(s, { t: 'closeDoor' });
  s = decide(s, { t: 'issue', requirement: bot.write(viewOf(s), preview, r) });
  if (s.phase === 'creep') s = decide(s, { t: 'creep', accept: bot.creep(viewOf(s), preview) });
  while (bot.flies && s.testsLeft > 0) {
    const v = viewOf(s);
    const next = v.bids.filter((b) => !b.flight).sort((a, b) => estimate(b) - estimate(a))[0];
    if (!next) break;
    s = decide(s, { t: 'fly', contractor: next.contractor });
  }
  return decide(s, { t: 'award', contractor: bot.award(viewOf(s), r) });
}
