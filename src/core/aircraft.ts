/** The aircraft model: how a Contractor's work and a Requirement become an aircraft. See docs/attributes.md. */
import { between, stream } from './rng.ts';
import { ATTRS, type Attr, type Bid, type Contractor, type Levels, type Need, type Requirement, type StageName } from './types.ts';

/** Levels are relative to the times: 3 is last generation, 6 is current, 9 is the next one. */
export const LAST_GENERATION = 3;
export const COMPLIANCE_SLACK = 2;
export const STAGES: StageName[] = ['reach', 'fight', 'survive'];

export const HURTS: Record<Attr, Attr[]> = {
  speed: ['range', 'maxG'],
  climb: ['range', 'payload'],
  ceiling: ['maxG', 'payload'],
  range: ['maxG', 'speed'],
  maxG: ['range', 'payload'],
  payload: ['speed', 'maxG'],
  radar: ['maxG'],
  nav: [],
};
export const HELPS: [Attr, Attr][] = [
  ['speed', 'climb'],
  ['climb', 'maxG'],
  ['ceiling', 'range'],
  ['range', 'payload'],
  ['radar', 'nav'],
];

const clamp = (x: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, x));
function levels(f: (a: Attr) => number): Levels {
  const out = {} as Levels;
  for (const a of ATTRS) out[a] = f(a);
  return out;
}

export const demanded = (req: Requirement) => ATTRS.filter((a) => req.lines[a] !== undefined);

export function fit(c: Contractor, req: Requirement): number {
  const lines = demanded(req);
  const over: readonly Attr[] = lines.length ? lines : ATTRS;
  return over.reduce((sum, a) => sum + c.strengths[a], 0) / over.length / LAST_GENERATION;
}

export function invest(c: Contractor, req: Requirement): number {
  return Math.min(c.cash * 0.5, c.appetite * c.cash * fit(c, req));
}

export function capacityOf(c: Contractor, investment: number): number {
  return 2 + 2.8 * Math.sqrt(investment * (1 - 0.5 * c.salesmanship) * c.efficiency);
}

/** The luck of the drawing board: what a company does with lines nobody specified, and how well it is built. */
export interface Luck {
  blanks: Levels;
  wear: number;
  flawRoll: number;
}
export const WEAR = 1.5;

export function luckOf(seed: number, c: Contractor): Luck {
  const r = stream(seed, `bid:${c.id}`);
  return { blanks: levels(() => between(r, 0.5, 2.5)), flawRoll: r(), wear: between(r, 0, WEAR) };
}

export const flawOdds = (capacity: number) => clamp(0.9 - 0.06 * capacity, 0.15, 0.5);

/** How much engineering a Requirement asks of a company, and what its demands do to the lines left blank. */
export function workloadOf(c: Contractor, req: Requirement) {
  const lines = demanded(req);
  const gap = levels((a) => Math.max(0, (req.lines[a] ?? 0) - c.strengths[a]));
  const push = lines.reduce((sum, a) => sum + gap[a], 0);
  const drag = levels(() => 0);
  let workload = push;
  for (const a of lines)
    for (const hurt of HURTS[a]) {
      if (req.lines[hurt] !== undefined) workload += 0.2 * gap[a];
      else drag[hurt] += 0.2 * gap[a];
    }
  for (const [a, b] of HELPS)
    if (req.lines[a] !== undefined && req.lines[b] !== undefined) workload -= 0.5 * Math.min(gap[a], gap[b]);
  return { gap, push, drag, workload };
}

/** What a company builds, given its capacity and luck. More capacity or luck never makes it worse. */
export function design(c: Contractor, req: Requirement, capacity: number, luck: Levels, wear: number, flaw: boolean) {
  const { gap, push, drag, workload } = workloadOf(c, req);
  const overreach = Math.max(0, workload - capacity);
  const actual = levels((a) => {
    const asked = req.lines[a];
    return asked === undefined
      ? clamp(luck[a] + c.strengths[a] * 0.5 - drag[a], 0.5, 10)
      : Math.max(1, Math.max(c.strengths[a], asked) - (push ? (overreach * gap[a]) / Math.max(workload, push) : 0));
  });
  const reliability = clamp(7.5 - wear - 0.5 * overreach - (flaw ? 3.5 : 0), 1, 9);
  const cost = 10 * (1 + 0.025 * workload + 0.08 * overreach) * (1.15 - 0.15 * c.efficiency);
  return { actual, reliability, cost, overreach };
}

export function makeBid(seed: number, c: Contractor, req: Requirement): Bid {
  const luck = luckOf(seed, c);
  const investment = invest(c, req);
  const capacity = capacityOf(c, investment);
  const flaw = luck.flawRoll < flawOdds(capacity);
  const { actual, reliability, cost, overreach } = design(c, req, capacity, luck.blanks, luck.wear, flaw);
  // Brochures only cover what was asked for, and stretch only where the aircraft falls short.
  const claims = Object.fromEntries(
    demanded(req).map((a) => [a, actual[a] + Math.max(0, req.lines[a]! - actual[a]) * c.salesmanship]),
  ) as Partial<Levels>;
  const price = cost * 1.12 * (1 - 0.3 * c.salesmanship);
  const compliant =
    demanded(req).every((a) => claims[a]! >= req.lines[a]! - COMPLIANCE_SLACK) &&
    (req.costCap === null || price <= req.costCap);
  return { contractor: c.id, claims, price, compliant, actual, reliability, flaw, cost, investment, capacity, overreach };
}

export function stageScore(need: Need, stage: StageName, of: Levels): number {
  const weights = need.stages[stage];
  let sum = 0;
  for (const a in weights) sum += weights[a as Attr]! * of[a as Attr];
  return sum;
}

/** One terrible Stage ruins the aircraft. */
export function missionScore(need: Need, of: Levels, reliability: number): number {
  const product = STAGES.reduce((p, s) => p * stageScore(need, s, of), 1);
  return Math.cbrt(product) * (0.4 + 0.06 * reliability);
}

/**
 * Generations ahead of (+) or behind (-) the Rival's fighter, including how many were delivered.
 * `rival` is how much better or worse its fighter is than intelligence expected, also in generations.
 */
export function generationGap(score: number, cost: number, rival = 0): number {
  return (score - PAR_SCORE) / SCORE_PER_GENERATION + 0.3 * Math.log2(PAR_COST / cost) - rival;
}
/** A competent, unremarkable aircraft of the current generation. */
export const PAR_SCORE = 3.2;
export const PAR_COST = 12;
/** Mission score separating one generation from the next. */
const SCORE_PER_GENERATION = 2;

export type Outcome = 'triumph' | 'even' | 'costly' | 'disaster';
/** One generation behind is bad. Two is a disaster. */
export function outcomeOf(gap: number): Outcome {
  if (gap >= 0.4) return 'triumph';
  if (gap >= -0.5) return 'even';
  if (gap >= -1.6) return 'costly';
  return 'disaster';
}
/** Aircraft the Rival loses for each of ours. */
export const exchangeRatio = (gap: number) => 4 ** gap;
