import { answered, DEMANDS, FACTORY, moving, paradeDemand, spentOn, type Demand } from '../content/demands.ts';
import { MISSION, PARADE_VOTE, QUESTIONS, THEATRE, type Question } from '../content/world.ts';
import { buyCost, canPre, cash, fundCost, funds, money, opsCost, preUnit, refitCost, RESEARCH, startCost, typesIn } from './rules.ts';
import { shuffled, stream } from './rng.ts';
import { BLOCS, MISSIONS, type Bloc, type Mission, type Plan, type Program, type State, type Tech } from './types.ts';

/** Every question that could apply to a Program at its present stage. */
export const fitting = (p: Program): Question[] => (p.tech === 'icbm' || p.tech === 'atomic' ? [] : QUESTIONS.filter((q) => q.stage === p.stage && q.missions.includes(p.mission)));

/** A Program with every settled compromise built in. Later aircraft get half the effect of the first. */
export function settled(s: State, p: Program): Program {
  let { q, unit, room } = p.mods, look = p.look;
  const asked = [...p.asked];
  for (const x of fitting(p)) {
    const d = s.doctrine[x.id];
    if (!d || asked.includes(x.id)) continue;
    const o = x.options[d.pick], first = d.plane === p.name, k = first ? 1 : 0.5;
    asked.push(x.id);
    q += o.q * k; unit += o.unit * k; if (first) room += o.room;
    look = { ...look, ...o.look };
  }
  return { ...p, asked, look, mods: { q, unit, room } };
}

/** One new compromise per Program and stage. Anything already settled is Doctrine, and isn't asked again. */
export function questions(s: State): Record<string, Question | null> {
  const out: Record<string, Question | null> = {};
  const taken = new Set(Object.keys(s.doctrine));
  for (const p of s.programs) {
    const open = p.progress > 0 || p.late || p.quizzed.includes(p.stage) ? [] : fitting(p).filter((q) => !taken.has(q.id));
    const q = open.length ? open[Math.floor(stream(s.seed, `question ${p.id} ${p.stage}`)() * open.length)]! : null;
    out[p.id] = q;
    if (q) taken.add(q.id);
  }
  return out;
}
export const questionFor = (s: State, p: Program): Question | null => questions(s)[p.id] ?? null;

/** Each Bloc shuffles its demands every Cycle and asks for the first that makes sense. */
const ranked = (s: State, b: Bloc, t: number) => shuffled(stream(s.seed, `demand ${b} ${t}`), DEMANDS[b]);
export function demandOf(s: State, b: Bloc): Demand {
  if (s.parade && PARADE_VOTE[s.parade.mission] === b) return paradeDemand(s.parade.mission);
  if (b === 'crandall' && s.factory) return FACTORY;
  return ranked(s, b, s.t).find((d) => !d.when || d.when(s))!;
}
/** What a Bloc will want next Cycle, when that's already certain. */
export function nextDemand(s: State, b: Bloc): string | null {
  const d = ranked(s, b, s.t + 1)[0]!;
  return d.when || (b === 'crandall' && s.factory) ? null : d.text;
}

export const KINDS = ['ops', 'develop', 'buy', 'refit', 'research'] as const;
export type Kind = (typeof KINDS)[number];
export interface Assessment {
  funds: number;
  lines: { label: string; cost: number; kind: Kind; mission: Mission | null }[];
  spent: number;
  left: number;
  votes: { bloc: Bloc; demand: string; yes: boolean; why: string }[];
  yes: number;
  problems: { text: string; at: string | null }[];
  /** Money for Missions that none of the possible wars will test. */
  outside: number;
}

export const techOpen = (s: State, tech: Tech) =>
  tech === 'proven' || tech === 'atomic' ? s.t >= (tech === 'atomic' ? 1 : 0) : tech === 'new' ? s.t >= s.known.supersonic - 1 : s.t >= s.known.icbm - 1;

/** Everything the player may know about a draft budget. Uses no hidden values. */
export function assess(s: State, p: Plan): Assessment {
  const lines: Assessment['lines'] = [{ label: p.ops === 'full' ? 'Operations' : 'Operations, thinly', cost: opsCost(s, p), kind: 'ops', mission: null }];
  const problems: Assessment['problems'] = [];
  const asked = questions(s);
  for (const x of s.programs) {
    const how = p.programs[x.id] ?? 'fund';
    if (how !== 'kill') lines.push({ label: `${x.name}, ${how === 'hold' ? 'kept warm' : `${x.late ? 'finishing late' : x.stage}${how === 'slow' ? ', slowly' : ''}`}`, cost: fundCost(x, how, p), kind: 'develop', mission: x.mission });
    if (moving(p, x) && x.other && p.picks[x.id] === undefined) problems.push({ text: `${x.name}: pick the fly-off winner`, at: x.id });
    if (moving(p, x) && asked[x.id] && p.answers[x.id] === undefined) problems.push({ text: `${x.name} needs a decision`, at: x.id });
    const n = canPre(x, how) ? p.pre[x.id] ?? 0 : 0;
    if (n > 0) lines.push({ label: `${n} × ${x.name}, early`, cost: money(n * preUnit(x, p)), kind: 'buy', mission: x.mission });
  }
  for (const x of p.starts) lines.push({ label: `${MISSION[x.mission].name}, new ${x.rush ? 'prototype' : 'study'}`, cost: startCost(x), kind: 'develop', mission: x.mission });
  for (const x of s.types) {
    const n = p.buys[x.id] ?? 0;
    if (n > 0) lines.push({ label: `${n} × ${x.name}${x.line === 'closed' ? ', reopening the line' : ''}`, cost: buyCost(x, n), kind: 'buy', mission: x.mission });
    if (p.refits.includes(x.id)) lines.push({ label: `Refit ${x.name}`, cost: refitCost(x), kind: 'refit', mission: x.mission });
    if (x.offer && p.improve.includes(x.id)) lines.push({ label: `Improve ${x.name}`, cost: x.offer.cost, kind: 'develop', mission: x.mission });
  }
  if (p.research) lines.push({ label: 'Basic research', cost: RESEARCH, kind: 'research', mission: null });
  const spent = money(lines.reduce((a, l) => a + l.cost, 0));
  const have = funds(s);
  const left = money(have - spent);
  if (left < 0) problems.push({ text: `You’re ${cash(-left)} over`, at: null });
  const votes = BLOCS.map((bloc) => {
    const d = demandOf(s, bloc);
    const sold = s.votesSold.includes(bloc);
    const bitter = (s.bitter[bloc] ?? -1) >= s.t && !sold;
    const yes = sold || (!bitter && d.ok(s, p, left));
    return { bloc, demand: d.text, yes, why: sold ? 'A deal is a deal' : bitter ? 'You broke a promise' : yes ? 'Satisfied' : 'Not yet' };
  });
  const wars = new Set(s.theatres.flatMap((id) => THEATRE[id]!.missions));
  return { funds: have, lines, spent, left, votes, yes: votes.filter((v) => v.yes).length, problems, outside: money(lines.filter((l) => l.mission && !wars.has(l.mission)).reduce((a, l) => a + l.cost, 0)) };
}

/** Things that will go wrong if this draft is submitted as it is. */
export function warnings(s: State, p: Plan): { text: string; at: string | null }[] {
  const out: { text: string; at: string | null }[] = [];
  if (s.parade && !answered(s, p)) out.push({ text: `Nobody has answered the Rival’s parade about ${MISSION[s.parade.mission].name}. Ignoring it costs 1 Trust.`, at: `m-${s.parade.mission}` });
  for (const x of s.promises.filter((y) => y.due === s.t)) {
    const m: Mission[] = x.mission === 'fighter' ? ['fighter', 'defense'] : [x.mission];
    if (!m.some((k) => spentOn(s, p, k))) out.push({ text: `You promised money for ${MISSION[x.mission].name} this cycle.`, at: `m-${x.mission}` });
  }
  if (s.factory && !FACTORY.ok(s, p, 0)) out.push({ text: 'The letter: Meridian Heavy has no work in this budget.', at: null });
  for (const m of MISSIONS) if (!typesIn(s, m).some((x) => !p.retire.includes(x.id))) out.push({ text: `Nothing will do ${MISSION[m].name}. The Rival will notice. −1 Trust, and Tension rises.`, at: `m-${m}` });
  if (!s.keepLines) for (const x of s.types) if (closing(p, x)) out.push({ text: `${x.name}’s production line will close. Order one to keep it open.`, at: x.id });
  return out;
}
/** An open line with no order and no improvement closes. */
export const closing = (p: Plan, x: State['types'][number]) => x.gen > 0 && x.line === 'open' && x.retired === null && !p.retire.includes(x.id) && !(p.buys[x.id] ?? 0) && !p.improve.includes(x.id);

/** The same draft, if the deal on offer were accepted. */
export const afterDeal = (s: State, p: Plan, fx: { spend?: number; budget?: number; vote?: boolean }, who: string): Assessment =>
  assess({ ...s, extra: money(s.extra + (fx.budget ?? 0) - (fx.spend ?? 0)), votesSold: fx.vote ? [...s.votesSold, who as Bloc] : s.votesSold }, p);
