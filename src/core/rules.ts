import { FIRM, MISSION } from '../content/world.ts';
import { between, stream } from './rng.ts';
import { MISSIONS, type AircraftType, type Firm, type Mission, type Outcome, type Plan, type Program, type StageId, type Start, type State, type Tech } from './types.ts';

export const CYCLES = 7;
export const yearOf = (t: number) => 1947 + 2 * t;
export const money = (x: number) => Math.round(x * 100) / 100;
export const clamp = (x: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, x));

/** Two years of budget, before anybody does you a favor. */
export const baseBudget = (s: State) => money(1.25 + s.tension * 0.02);
export const funds = (s: State) => money(baseBudget(s) + s.extra);

const STAGE_COST: Record<StageId, number> = { study: 0.05, prototype: 0.13, development: 0.3 };
const TECH_COST: Record<Tech, number> = { proven: 1, new: 1.25, icbm: 1.15, atomic: 1.3 };

const stageCost = (stage: StageId, m: Mission, tech: Tech, mult: number) => {
  const felt = stage === 'study' ? 1 : stage === 'prototype' ? 1 + (mult - 1) * 0.3 : mult;
  return STAGE_COST[stage] * MISSION[m].cost * TECH_COST[tech] * felt;
};
/** What this Cycle's stage costs. Each bill is exact when it arrives; only later ones are guesses. */
export const askOf = (p: Program) => money(stageCost(p.stage, p.mission, p.tech, p.mult));
export const startCost = (x: Start) => money(stageCost(x.rush ? 'prototype' : 'study', x.mission, x.tech, 1) * (x.rush ? 1.2 : 1));
export const fundCost = (p: Program, how: string, contract: string | undefined) =>
  how === 'kill' ? 0 : how === 'hold' ? 0.02 : money(askOf(p) * (how === 'slow' ? 0.6 : 1) * (p.stage === 'development' && contract === 'fixed' ? 1.1 : 1));

export const multRange = (tech: Tech, rushed: boolean): [number, number] => {
  const extra = (tech === 'proven' ? 0 : 0.3) + (rushed ? 0.2 : 0);
  return [0.9 + extra, 1.9 + extra];
};
export const biasRange = (tech: Tech, rushed: boolean): [number, number] => {
  const low = (tech === 'proven' ? -0.3 : -0.45) - (rushed ? 0.1 : 0);
  return [low, tech === 'proven' ? 0.2 : 0.25];
};
export function hiddenTruth(seed: number, id: string, tech: Tech, rushed: boolean) {
  const r = stream(seed, `truth ${id}`);
  const [a, b] = multRange(tech, rushed);
  const [c, d] = biasRange(tech, rushed);
  const x = r();
  return { mult: a + x * x * (b - a), bias: between(r, c, d) };
}

/** Quality in generations: 0 is the last war, 1 the first jets, 2 supersonic. */
export const programQuality = (s: State, p: Program) => p.gen + s.sota + p.bias + p.mods.q;
export const programUnit = (p: Program) =>
  money(MISSION[p.mission].unit * (1 + p.mods.unit) * (p.gen >= 2 ? 1.5 : p.gen === 1 ? 1.1 : 1) * (0.6 + 0.4 * p.mult));

export const opsCost = (s: State, p?: Plan) => {
  const alive = s.types.filter((x) => x.retired === null && !p?.retire.includes(x.id));
  const full = alive.reduce((a, x) => a + (x.squadrons + (p?.buys[x.id] ?? 0)) * (x.mission === 'bomber' ? 0.02 : 0.01) + 0.03, 0);
  return money(full * (p?.ops === 'thin' ? 0.7 : 1));
};
export const refitCost = (x: AircraftType) => money(0.02 + x.squadrons * x.unit * 0.25);
export const RESEARCH = 0.08;

/** Factories stop making the last war's aircraft in 1951. */
export const onSale = (s: State, x: AircraftType) => x.retired === null && (x.gen > 0 || s.t < 2);
export const maxOrder = 6;

const TEETHING = [0.75, 0.9, 1];
export const typePower = (x: AircraftType, ready: number) => x.squadrons * ready * TEETHING[clamp(x.service, 0, 2)]! * 4 ** (x.q + (x.proven ? 0.15 : 0));
export const typesIn = (s: State, m: Mission) => s.types.filter((x) => x.mission === m && x.retired === null);
/** Strength in generations: four times the aircraft are worth one generation. */
export const ourPower = (s: State, m: Mission) => {
  const sum = typesIn(s, m).reduce((a, x) => a + typePower(x, s.ready), 0);
  return Math.log(Math.max(sum, 0.5)) / Math.log(4);
};
export const rivalPower = (s: State, m: Mission) => Math.log(s.rival.n[m] * 4 ** s.rival.q[m]) / Math.log(4);
export const gapIn = (s: State, m: Mission) => ourPower(s, m) - rivalPower(s, m);

export const outcomeOf = (gap: number): Outcome => (gap >= 0.4 ? 'triumph' : gap >= -0.5 ? 'held' : gap >= -1.6 ? 'costly' : 'disaster');
/** The weaker half counts for more than the stronger: a war finds the gap. */
export const pairGap = (a: number, b: number) => 0.4 * ((a + b) / 2) + 0.6 * Math.min(a, b);

export const trailWeight = (s: State) => s.trail.reduce((a, x) => a + x.weight, 0);
export const convictionOdds = (s: State, scapegoat = false) =>
  Math.round(clamp(trailWeight(s) * 9 - s.trust * 2 - (scapegoat ? 15 : 0), 5, 90));

export const firmFor = (seed: number, m: Mission, n: number, tech: Tech): Firm => {
  if (tech === 'icbm') return 'halvorsen';
  const firms = Object.keys(FIRM) as Firm[];
  return firms[(Math.floor(stream(seed, `firm ${m}`)() * 3) + n) % 3]!;
};

export const byMission = <T>(f: (m: Mission) => T) => Object.fromEntries(MISSIONS.map((m) => [m, f(m)])) as Record<Mission, T>;
export const worstOf = (f: (m: Mission) => number) => MISSIONS.reduce((a, m) => (f(m) < f(a) ? m : a));
export const emptyPlan = (s: State): Plan => ({
  ops: 'full',
  programs: Object.fromEntries(s.programs.map((p) => [p.id, 'fund' as const])),
  contracts: Object.fromEntries(s.programs.filter((p) => p.stage === 'development').map((p) => [p.id, 'plus' as const])),
  answers: {}, buys: {}, refits: [], retire: [], starts: [], research: false, show: { kind: 'quiet', mission: null },
});
