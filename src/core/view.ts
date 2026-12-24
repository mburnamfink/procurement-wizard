/** What the player may see. The interface and the bots use this, never the State itself. */
import {
  capacityOf,
  demanded,
  design,
  exchangeRatio,
  flawOdds,
  generationGap,
  invest,
  luckOf,
  makeBid,
  missionScore,
  outcomeOf,
  STAGES,
  stageScore,
  WEAR,
  workloadOf,
  type Outcome,
} from './aircraft.ts';
import { biddersFor, VISITORS, VISITS } from './campaign.ts';
import { stream } from './rng.ts';
import {
  ATTRS,
  type Attr,
  type Bid,
  type Contractor,
  type Levels,
  type Need,
  type Requirement,
  type StageName,
  type State,
  type Testable,
} from './types.ts';

export type Range = [low: number, high: number];
export type Strain = 'Comfortable' | 'Working hard' | 'Overreaching' | 'Fantasy';

/** Your staff's honest estimate of what a company would build. The truth is always inside the ranges, unless there is a Flaw. */
export interface Forecast {
  contractor: string;
  willBid: boolean;
  strain: Strain;
  lines: Record<Attr, Range>;
  reliability: Range;
  stages: Record<StageName, Range>;
  /** Generations against the Rival intelligence expects. */
  gap: Range;
  flawOdds: number;
}

export interface ContractorView {
  id: string;
  name: string;
  character: string;
  reputation: Attr[];
  finances: 'Healthy' | 'Stretched' | 'Desperate';
  audit: { efficiency: string; salesmanship: string } | null;
}

export interface BidView {
  contractor: string;
  claims: Partial<Levels>;
  price: number;
  compliant: boolean;
  staff: Forecast;
  /** The truth, for aircraft that have been flight-tested. */
  flight: { lines: Levels; reliability: number; flaw: boolean; stages: Record<StageName, number>; gap: number } | null;
}

export interface Report {
  need: Need;
  winner: string;
  outcome: Outcome;
  gap: number;
  ratio: number;
  stages: { stage: StageName; score: number }[];
  weakest: StageName;
  /** What each change to the Wish List was worth, in generations, for this winner. */
  changes: { text: string; worth: number }[];
  wishListGap: number;
  causes: string[];
  planned: number;
  delivered: number;
  truth: { contractor: string; actual: Levels; reliability: number; flaw: boolean; price: number; cost: number; gap: number }[];
}

export const ATTR_NAMES: Record<Testable, string> = {
  speed: 'Top Speed',
  climb: 'Climb Rate',
  ceiling: 'Ceiling',
  range: 'Range',
  maxG: 'Max G',
  payload: 'Payload',
  radar: 'Radar',
  nav: 'Navigation',
  reliability: 'Reliability',
};

const FLEET = 6000;
const unitsFor = (cost: number) => Math.round(FLEET / cost / 10) * 10;
const stagesOf = (need: Need, of: Levels) =>
  Object.fromEntries(STAGES.map((stage) => [stage, stageScore(need, stage, of)])) as Record<StageName, number>;

/** What would happen if this Requirement went out today, for all six companies. */
export function forecast(s: State, req: Requirement): Forecast[] {
  const bidders = biddersFor(s, req).map((c) => c.id);
  return s.contractors.map((c) => forecastFor(s, c, req, bidders.includes(c.id)));
}

function forecastFor(s: State, c: Contractor, req: Requirement, willBid: boolean): Forecast {
  // Staff know the company's engineering to within a margin, and put the truth somewhere inside it.
  const r = stream(s.seed, `staff:${c.id}`);
  const spread = s.audited ? 0.12 : 0.35;
  const luckSpread = s.audited ? 0.5 : 1.4;
  const at = r();
  const truth = luckOf(s.seed, c).blanks;
  const capacity = capacityOf(c, invest(c, req));
  const lowLuck = {} as Levels;
  const highLuck = {} as Levels;
  for (const a of ATTRS) {
    const where = r();
    lowLuck[a] = truth[a] - luckSpread * where;
    highLuck[a] = truth[a] + luckSpread * (1 - where);
  }
  const low = design(c, req, capacity * (1 - spread * at), lowLuck, WEAR, false);
  const high = design(c, req, capacity * (1 + spread * (1 - at)), highLuck, 0, false);
  const middle = capacity * (1 + spread * (0.5 - at));
  const load = workloadOf(c, req).workload / middle;
  const lowStages = stagesOf(s.need, low.actual);
  const highStages = stagesOf(s.need, high.actual);
  return {
    contractor: c.id,
    willBid,
    strain: load <= 0.8 ? 'Comfortable' : load <= 1.1 ? 'Working hard' : load <= 1.6 ? 'Overreaching' : 'Fantasy',
    lines: Object.fromEntries(ATTRS.map((a) => [a, [low.actual[a], high.actual[a]]])) as Record<Attr, Range>,
    reliability: [low.reliability, high.reliability],
    stages: Object.fromEntries(STAGES.map((x) => [x, [lowStages[x], highStages[x]]])) as Record<StageName, Range>,
    gap: [
      generationGap(missionScore(s.need, low.actual, low.reliability), low.cost),
      generationGap(missionScore(s.need, high.actual, high.reliability), high.cost),
    ],
    flawOdds: flawOdds(middle),
  };
}

export const middle = ([low, high]: Range) => (low + high) / 2;
/** The best middle estimate among companies that will bid. */
export const bestLikely = (rows: Forecast[]) =>
  rows.filter((f) => f.willBid).reduce((a, b) => (middle(b.gap) > middle(a.gap) ? b : a));

export function viewOf(s: State) {
  const staff = forecast(s, s.requirement);
  return {
    seed: s.seed,
    year: s.year,
    phase: s.phase,
    headline: s.need.headline,
    /** Major Okafor's briefing. Everyone gets it. */
    need: { name: s.need.name, hint: s.need.hint, stages: s.need.stages },
    wishList: s.wishList,
    requirement: s.requirement,
    capital: s.capital,
    standing: s.standing,
    paperTrail: s.paperTrail,
    obligations: s.obligations,
    notes: s.notes,
    visitors: VISITORS.filter((v) => !s.met.some((m) => m.id === v)),
    met: s.met,
    visitsLeft: VISITS - s.met.length,
    offers: s.offers,
    creep: s.creep,
    flown: s.flown,
    testsLeft: s.testsLeft,
    audited: s.audited,
    contractors: s.contractors.map((c): ContractorView => ({
      id: c.id,
      name: c.name,
      character: c.character,
      reputation: ATTRS.filter((a) => c.strengths[a] >= 4)
        .sort((a, b) => c.strengths[b] - c.strengths[a])
        .slice(0, 3),
      finances: c.cash > 50 ? 'Healthy' : c.cash > 30 ? 'Stretched' : 'Desperate',
      audit: s.audited
        ? {
            efficiency: c.efficiency > 1.1 ? 'Thrifty' : c.efficiency > 0.85 ? 'Average' : 'Wasteful',
            salesmanship: c.salesmanship > 0.7 ? 'Shameless' : c.salesmanship > 0.35 ? 'Optimistic' : 'Honest',
          }
        : null,
    })),
    bids: s.bids.map((b): BidView => ({
      contractor: b.contractor,
      claims: b.claims,
      price: b.price,
      compliant: b.compliant,
      staff: staff.find((f) => f.contractor === b.contractor)!,
      flight: s.flown.includes(b.contractor)
        ? {
            lines: b.actual,
            reliability: b.reliability,
            flaw: b.flaw,
            stages: stagesOf(s.need, b.actual),
            gap: generationGap(missionScore(s.need, b.actual, b.reliability), b.cost),
          }
        : null,
    })),
    report: s.phase === 'report' ? reportOf(s) : null,
  };
}
export type View = ReturnType<typeof viewOf>;

export const gapOf = (s: State, b: Bid) =>
  generationGap(missionScore(s.need, b.actual, b.reliability), b.cost, s.rival);

function reportOf(s: State): Report {
  const bid = s.bids.find((b) => b.contractor === s.award!.contractor)!;
  const gap = gapOf(s, bid);
  const scores = stagesOf(s.need, bid.actual);
  const stages = STAGES.map((stage) => ({ stage, score: scores[stage] }));
  const weakest = stages.reduce((a, b) => (b.score < a.score ? b : a)).stage;
  return {
    need: s.need,
    winner: bid.contractor,
    outcome: outcomeOf(gap),
    gap,
    ratio: exchangeRatio(gap),
    stages,
    weakest,
    ...changesOf(s, bid, gap),
    causes: causesOf(s, bid, weakest),
    planned: unitsFor(bid.price),
    delivered: Math.min(unitsFor(bid.price), unitsFor(bid.cost)),
    truth: s.bids.map((b) => ({
      contractor: b.contractor,
      actual: b.actual,
      reliability: b.reliability,
      flaw: b.flaw,
      price: b.price,
      cost: b.cost,
      gap: gapOf(s, b),
    })),
  };
}

/** Rebuild the winner's aircraft with each change undone, and see what the change was worth. */
function changesOf(s: State, bid: Bid, gap: number): Pick<Report, 'changes' | 'wishListGap'> {
  const c = s.contractors.find((x) => x.id === bid.contractor)!;
  const without = (req: Requirement) => gapOf(s, makeBid(s.seed, c, req));
  const changes = ATTRS.filter((a) => s.wishList.lines[a] !== s.requirement.lines[a]).map((a) => {
    const req = structuredClone(s.requirement);
    const wish = s.wishList.lines[a];
    const now = s.requirement.lines[a];
    if (wish === undefined) delete req.lines[a];
    else req.lines[a] = wish;
    const crept = s.creep?.accepted && s.creep.line === a;
    const verb = crept ? 'Letting the Service add' : now === undefined ? 'Striking' : wish === undefined ? 'Demanding' : now > wish ? 'Raising' : 'Lowering';
    return { text: `${verb} ${ATTR_NAMES[a]}`, worth: gap - without(req) };
  });
  return { changes, wishListGap: without(s.wishList) };
}

/** Trace the result back to decisions the player made. */
function causesOf(s: State, bid: Bid, weakest: StageName): string[] {
  const out: string[] = [];
  const name = s.contractors.find((c) => c.id === bid.contractor)!.name;
  const flown = s.flown.includes(bid.contractor);
  for (const a of Object.keys(s.need.stages[weakest]) as Attr[]) {
    const label = ATTR_NAMES[a];
    if (bid.actual[a] >= 4.5) continue;
    if (s.requirement.lines[a] === undefined)
      out.push(
        s.wishList.lines[a] !== undefined
          ? `${label} let the aircraft down. The Service asked for it, and you struck it from the Requirement.`
          : `${label} let the aircraft down. Nobody asked for it: not the Service, and not you.`,
      );
    else out.push(`${name} could not reach the ${label} you demanded. ${flown ? 'Your flight test showed this.' : 'You did not fly the aircraft before buying it.'}`);
  }
  if (bid.overreach > 3)
    out.push(`The Requirement made ${demanded(s.requirement).length} demands, more than ${name} could engineer. Everything came in heavy and unreliable.`);
  const ready = Math.round(bid.reliability * 10);
  if (bid.flaw)
    out.push(`A hidden Flaw left only ${ready}% of the fleet ready. ${flown ? 'Your flight test found it, and you bought it anyway.' : 'A flight test would have found it.'}`);
  if (bid.cost > bid.price * 1.08) out.push(`It cost ${Math.round((bid.cost / bid.price - 1) * 100)}% more than quoted, so fewer were delivered.`);
  if (Math.abs(s.rival) > 0.12)
    out.push(`The Rival's new fighter was ${Math.abs(s.rival).toFixed(1)} generations ${s.rival > 0 ? 'better' : 'worse'} than intelligence expected.`);
  const best = s.bids.reduce((a, b) => (gapOf(s, b) > gapOf(s, a) ? b : a));
  if (best !== bid && gapOf(s, best) - gapOf(s, bid) > 0.3) {
    const promised = s.obligations.some((o) => o.kind === 'award' && o.to === bid.contractor);
    const other = s.contractors.find((c) => c.id === best.contractor)!.name;
    out.push(`${other} had offered a clearly better aircraft.${promised ? ' You had already promised the contract to someone else.' : ''}`);
  }
  if (!out.length)
    out.push(
      outcomeOf(gapOf(s, bid)) === 'costly'
        ? 'Nothing went badly wrong. Nothing was good enough either.'
        : 'You asked for the right things and bought them from people who could build them. Nobody will remember this.',
    );
  return out;
}
