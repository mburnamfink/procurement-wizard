import { FIRM, MISSION } from '../content/world.ts';
import { between, stream } from './rng.ts';
import { MISSIONS, type AircraftType, type Firm, type Mission, type Outcome, type Plan, type Program, type StageId, type Start, type State, type Tech } from './types.ts';

export const CYCLES = 7;
/** Raise this when a change means old logs no longer replay. */
export const RULES = 2;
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
/** Stage bills are exact when they arrive; only later ones are guesses. A late Program owes a quarter of its last bill. */
export const askOf = (p: Program) => money(stageCost(p.stage, p.mission, p.tech, p.mult) * (p.late ? 0.25 : 1));
export const startCost = (x: Start) => money(stageCost(x.rush ? 'prototype' : 'study', x.mission, x.tech, 1) * (x.rush ? 1.2 : 1));

export const FLYOFF = 1.6;
export const SWITCH = 0.15;
export const contractOf = (p: Program, plan?: Plan) => plan?.contracts[p.id] ?? p.contract ?? 'plus';
export const switching = (p: Program, plan: Plan) => p.contract !== null && contractOf(p, plan) !== p.contract;
/** The Program as it stands if the player's Fly-off choice in this draft goes through. */
export const picked = (p: Program, plan?: Plan): Program => (p.other && plan?.picks[p.id] === 1 ? { ...p, ...p.other, other: { firm: p.firm, mult: p.mult, bias: p.bias } } : p);
export function fundCost(prog: Program, how: string, plan?: Plan): number {
  if (how === 'kill') return 0;
  if (how === 'hold') return 0.02;
  const p = picked(prog, plan);
  const dev = p.stage === 'development';
  const fly = p.stage === 'prototype' && (p.fly || !!plan?.flyoffs.includes(p.id));
  return money(askOf(p) * (how === 'slow' ? 0.6 : 1) * (dev && contractOf(p, plan) === 'fixed' ? 1.1 : 1) * (fly ? FLYOFF : 1) * (dev && plan && switching(p, plan) ? 1 + SWITCH : 1));
}

export const multRange = (tech: Tech, rushed: boolean, firm: Firm): [number, number] => {
  const extra = (tech === 'proven' ? 0 : 0.3) + (rushed ? 0.2 : 0) + FIRM[firm].mult;
  return [0.9 + extra, 1.9 + extra];
};
export const biasRange = (tech: Tech, rushed: boolean): [number, number] => {
  const low = (tech === 'proven' ? -0.3 : -0.45) - (rushed ? 0.1 : 0);
  return [low, tech === 'proven' ? 0.2 : 0.25];
};
export function hiddenTruth(seed: number, id: string, tech: Tech, rushed: boolean, firm: Firm) {
  const r = stream(seed, `truth ${id}`);
  const [a, b] = multRange(tech, rushed, firm);
  const [c, d] = biasRange(tech, rushed);
  const x = r();
  return { mult: a + x * x * (b - a), bias: between(r, c, d) };
}

/** The chance that finishing development runs a Cycle late, and the reasons. */
export function lateOdds(prog: Program, plan?: Plan): { odds: number; why: string[] } {
  const p = picked(prog, plan);
  if (p.delayed || p.stage !== 'development') return { odds: 0, why: [] };
  const why: string[] = [];
  let odds = 0.15;
  if (p.tech !== 'proven') { odds += 0.12; why.push('new technology'); }
  if (p.rushed) { odds += 0.15; why.push('no study was done'); }
  if (FIRM[p.firm].late > 0) why.push(`${FIRM[p.firm].name} is often late`);
  odds += FIRM[p.firm].late;
  if (contractOf(p, plan) === 'fixed' && p.mult > 1.6) { odds += 0.2; why.push('the company is losing money on a fixed price'); }
  if (p.flown) odds -= 0.05;
  return { odds: clamp(odds, 0.05, 0.6), why };
}

/** Quality in generations: 0 is the last war, 1 the first jets, 2 supersonic. */
export const programQuality = (s: State, p: Program) => p.gen + s.sota + p.bias + p.mods.q + FIRM[p.firm].q;
export const programUnit = (p: Program) =>
  money(MISSION[p.mission].unit * Math.max(0.6, 1 + p.mods.unit + FIRM[p.firm].unit) * (p.gen >= 2 ? 1.5 : p.gen === 1 ? 1.1 : 1) * (0.6 + 0.4 * p.mult));

export const opsCost = (s: State, p?: Plan) => {
  const alive = s.types.filter((x) => x.retired === null && !p?.retire.includes(x.id));
  const full = alive.reduce((a, x) => a + (x.squadrons + (p?.buys[x.id] ?? 0)) * (x.mission === 'bomber' ? 0.02 : 0.01) + 0.03, 0);
  return money(full * (p?.ops === 'thin' ? 0.7 : 1));
};
export const refitCost = (x: AircraftType) => money(0.02 + x.squadrons * x.unit * 0.25);
export const refitGain = (s: State, m: Mission) => (s.t >= s.known.missiles && (m === 'fighter' || m === 'defense' || m === 'naval') ? 0.5 : 0.35);
export const RESEARCH = 0.08;

/** The last war's aircraft are on sale until 1951. Newer ones for as long as you like, at a price if the line has closed. */
export const onSale = (_s: State, x: AircraftType) => x.retired === null && x.line !== 'gone';
export const maxOrder = (s: State) => (s.t >= CYCLES - 2 ? 10 : 6);
export const reopenCost = (x: AircraftType) => (x.line === 'closed' ? money(0.03 + x.unit * 2) : 0);
export const buyCost = (x: AircraftType, n: number) => (n > 0 ? money(n * x.unit + reopenCost(x)) : 0);
/** Ordering an aircraft before it's finished costs a fifth more. */
export const PRE = 1.2;
export const maxPre = 6;
export const preUnit = (p: Program, plan?: Plan) => money(programUnit(picked(p, plan)) * PRE);
export const canPre = (p: Pick<Program, 'stage' | 'tech' | 'progress'>, how: string | undefined) => p.stage === 'development' && p.tech !== 'atomic' && (how === 'fund' || (how === 'slow' && p.progress > 0));

/** The chance the Rival believes a Boast about this Mission. */
export const boastOdds = (s: State, m: Mission) => {
  if (s.believed) return 1;
  const real = s.programs.some((x) => x.mission === m && x.stage !== 'study') || s.types.some((x) => x.mission === m && x.gen >= 1 && x.retired === null);
  return clamp((real ? 0.8 : 0.45) - s.boasts * 0.12, 0.15, 0.9);
};
export const PARADE_Q = 0.35;

/** $40M below a billion, $1.85B above. */
export const cash = (x: number) => (Math.abs(x) < 0.9995 ? `$${Math.round(Math.abs(x) * 1000)}M` : `$${Math.abs(x).toFixed(2)}B`);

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
  contracts: Object.fromEntries(s.programs.filter((p) => p.stage === 'development').map((p) => [p.id, p.contract ?? ('plus' as const)])),
  answers: {}, buys: {}, pre: {}, flyoffs: [], picks: {}, improve: [], reverse: null, refits: [], retire: [], starts: [], research: false, show: { kind: 'quiet', mission: null },
});
