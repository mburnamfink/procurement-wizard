/** What the player may see. The interface and the bots use this, never the State itself. */
import { NEEDS } from '../content/needs.ts';
import { exchangeRatio, generationGap, missionScore, outcomeOf, STAGES, stageScore, type Outcome } from './aircraft.ts';
import { VISITORS, VISITS } from './campaign.ts';
import { ATTRS, type Attr, type Bid, type Levels, type Need, type StageName, type State, type Testable } from './types.ts';

export interface ContractorView {
  id: string;
  name: string;
  character: string;
  reputation: Attr[];
  finances: 'Healthy' | 'Stretched' | 'Desperate';
  /** Only after an audit. */
  audit: { efficiency: string; salesmanship: string } | null;
}

export interface BidView {
  contractor: string;
  claims: Levels;
  price: number;
  compliant: boolean;
  measured: Partial<Record<Testable, number>>;
}

export interface Report {
  need: Need;
  winner: string;
  outcome: Outcome;
  gap: number;
  ratio: number;
  stages: { stage: StageName; score: number }[];
  weakest: StageName;
  causes: string[];
  planned: number;
  delivered: number;
  truth: { contractor: string; actual: Levels; reliability: number; flaw: boolean; price: number; cost: number; gap: number }[];
}

const FLEET = 6000;
const unitsFor = (cost: number) => Math.round(FLEET / cost / 10) * 10;

export function viewOf(s: State) {
  return {
    seed: s.seed,
    year: s.year,
    phase: s.phase,
    headline: s.need.headline,
    /** Conflicts consistent with everything the player has been told. */
    possibleNeeds: NEEDS.filter((n) => (s.knowsNeed ? n.id === s.need.id : n.headline.split('.')[0] === s.need.headline.split('.')[0])),
    pilotHint: s.knowsNeed ? s.need.hint : null,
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
    tested: s.tested,
    testsLeft: s.testsLeft,
    contractors: s.contractors.map((c): ContractorView => ({
      id: c.id,
      name: c.name,
      character: c.character,
      reputation: ATTRS.filter((a) => c.strengths[a] >= 4.5).sort((a, b) => c.strengths[b] - c.strengths[a]).slice(0, 3),
      finances: c.cash > 50 ? 'Healthy' : c.cash > 30 ? 'Stretched' : 'Desperate',
      audit: s.audited.includes(c.id)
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
      measured: Object.fromEntries(s.tested.map((t) => [t, t === 'reliability' ? b.reliability : b.actual[t]])),
    })),
    report: s.phase === 'report' ? reportOf(s) : null,
  };
}
export type View = ReturnType<typeof viewOf>;

export const gapOf = (s: State, b: Bid) =>
  generationGap(missionScore(s.need, b.actual, b.reliability), b.cost, s.rival);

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

function reportOf(s: State): Report {
  const bid = s.bids.find((b) => b.contractor === s.award!.contractor)!;
  const gap = gapOf(s, bid);
  const stages = STAGES.map((stage) => ({ stage, score: stageScore(s.need, stage, bid.actual) }));
  const weakest = stages.reduce((a, b) => (b.score < a.score ? b : a)).stage;
  return {
    need: s.need,
    winner: bid.contractor,
    outcome: outcomeOf(gap),
    gap,
    ratio: exchangeRatio(gap),
    stages,
    weakest,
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

/** Trace the result back to decisions the player made. */
function causesOf(s: State, bid: Bid, weakest: StageName): string[] {
  const out: string[] = [];
  const name = s.contractors.find((c) => c.id === bid.contractor)!.name;
  for (const a of Object.keys(s.need.stages[weakest]) as Attr[]) {
    const label = ATTR_NAMES[a];
    const asked = s.requirement.lines[a];
    if (bid.actual[a] >= 5) continue;
    if (asked === undefined)
      out.push(
        s.wishList.lines[a] !== undefined
          ? `${label} let the aircraft down. The Service asked for it, and you struck it from the Requirement.`
          : `${label} let the aircraft down. Nobody asked for it: not the Service, and not you.`,
      );
    else if (bid.claims[a] - bid.actual[a] > 0.75)
      out.push(
        s.tested.includes(a)
          ? `${name} promised more ${label} than it delivered. Your own test showed this before the Award.`
          : `${name} promised more ${label} than it delivered. You did not test it.`,
      );
    else out.push(`${name} admitted it could not meet the ${label} line, and it was right.`);
  }
  const struck = ATTRS.filter(
    (a) =>
      !(a in s.need.stages[weakest]) &&
      Object.values(s.need.stages).some((w) => a in w) &&
      s.wishList.lines[a] !== undefined &&
      s.requirement.lines[a] === undefined &&
      bid.actual[a] < 5,
  );
  if (struck.length) out.push(`You also struck ${struck.map((a) => ATTR_NAMES[a]).join(' and ')}, which this war rewarded.`);
  if (bid.overreach > 3) {
    const n = Object.keys(s.requirement.lines).length;
    out.push(`The Requirement made ${n} demands, more than ${name} could engineer. Everything came in late, heavy and unreliable.`);
  }
  if (s.creep?.accepted) out.push(`You let the Service add ${ATTR_NAMES[s.creep.line]} after the Requirement was issued.`);
  const ready = Math.round(bid.reliability * 10);
  if (bid.reliability < 4.5)
    out.push(
      s.tested.includes('reliability')
        ? `Only ${ready}% of the fleet was ready on any given day. You had the figures and bought it anyway.`
        : `Only ${ready}% of the fleet was ready on any given day. Nobody had tested Reliability.`,
    );
  if (bid.cost > bid.price * 1.08) out.push(`It cost ${Math.round((bid.cost / bid.price - 1) * 100)}% more than quoted, so fewer were delivered.`);
  if (s.rival > 0.25) out.push("The Rival's new fighter was better than intelligence had told you.");
  if (s.rival < -0.25) out.push("The Rival's new fighter was worse than intelligence had told you. You were lucky.");
  const best = s.bids.reduce((a, b) => (gapOf(s, b) > gapOf(s, a) ? b : a));
  if (best !== bid && gapOf(s, best) - gapOf(s, bid) > 0.3) {
    const promised = s.obligations.some((o) => o.kind === 'award' && o.to === bid.contractor);
    const other = s.contractors.find((c) => c.id === best.contractor)!.name;
    out.push(`${other} had offered a clearly better aircraft.${promised ? ' You had already promised the contract to someone else.' : ''}`);
  }
  if (!out.length && outcomeOf(gapOf(s, bid)) === 'costly') out.push('Nothing went badly wrong. Nothing was good enough either.');
  if (!out.length) out.push('You asked for the right things and bought them from people who could build them. Nobody will remember this.');
  return out;
}
