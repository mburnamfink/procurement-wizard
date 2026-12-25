import { DEMANDS, FACTORY, type Demand } from '../content/demands.ts';
import { QUESTIONS, type Question } from '../content/world.ts';
import { fundCost, funds, money, opsCost, refitCost, RESEARCH, startCost } from './rules.ts';
import { stream } from './rng.ts';
import { BLOCS, type Bloc, type Plan, type Program, type State, type Tech } from './types.ts';

/** The compromise a Program asks for at this stage, if any. */
export function questionFor(s: State, p: Program): Question | null {
  const open = QUESTIONS.filter((q) => q.stage === p.stage && q.missions.includes(p.mission) && !p.asked.includes(q.id) && p.tech !== 'icbm' && p.tech !== 'atomic');
  if (!open.length || p.progress > 0) return null;
  return open[Math.floor(stream(s.seed, `question ${p.id} ${p.stage}`)() * open.length)]!;
}

export function demandOf(s: State, b: Bloc): Demand {
  if (b === 'crandall' && s.factory) return FACTORY;
  const open = DEMANDS[b].filter((d) => !d.when || d.when(s));
  return open[Math.floor(stream(s.seed, `demand ${b} ${s.t}`)() * open.length)]!;
}

export interface Assessment {
  funds: number;
  lines: { label: string; cost: number }[];
  spent: number;
  left: number;
  votes: { bloc: Bloc; demand: string; yes: boolean; why: string }[];
  yes: number;
  problems: string[];
}

export const techOpen = (s: State, tech: Tech) =>
  tech === 'proven' || tech === 'atomic' ? s.t >= (tech === 'atomic' ? 1 : 0) : tech === 'new' ? s.t >= s.known.supersonic - 1 : s.t >= s.known.icbm - 1;

/** Everything the player may know about a draft budget. Uses no hidden values. */
export function assess(s: State, p: Plan): Assessment {
  const lines: Assessment['lines'] = [{ label: p.ops === 'full' ? 'Operations' : 'Operations, thinly', cost: opsCost(s, p) }];
  const problems: string[] = [];
  for (const x of s.programs) {
    const how = p.programs[x.id] ?? 'fund';
    if (how !== 'kill') lines.push({ label: `${x.name}, ${how === 'hold' ? 'kept warm' : how === 'slow' ? `${x.stage}, slowly` : x.stage}`, cost: fundCost(x, how, p.contracts[x.id]) });
    if ((how === 'fund' || how === 'slow') && questionFor(s, x) && p.answers[x.id] === undefined) problems.push(`${x.name} needs a decision.`);
  }
  for (const x of p.starts) lines.push({ label: `New ${x.rush ? 'prototype' : 'study'}`, cost: startCost(x) });
  for (const x of s.types) {
    const n = p.buys[x.id] ?? 0;
    if (n > 0) lines.push({ label: `${n} × ${x.name}`, cost: money(n * x.unit) });
    if (p.refits.includes(x.id)) lines.push({ label: `Refit ${x.name}`, cost: refitCost(x) });
  }
  if (p.research) lines.push({ label: 'Basic research', cost: RESEARCH });
  const spent = money(lines.reduce((a, l) => a + l.cost, 0));
  const have = funds(s);
  const left = money(have - spent);
  if (left < 0) problems.push(`You’re $${(-left).toFixed(2)}B over.`);
  const votes = BLOCS.map((bloc) => {
    const d = demandOf(s, bloc);
    const sold = s.votesSold.includes(bloc);
    const bitter = (s.bitter[bloc] ?? -1) >= s.t && !sold;
    const yes = sold || (!bitter && d.ok(s, p, left));
    return { bloc, demand: d.text, yes, why: sold ? 'A deal is a deal' : bitter ? 'You broke a promise' : yes ? 'Satisfied' : 'Not yet' };
  });
  return { funds: have, lines, spent, left, votes, yes: votes.filter((v) => v.yes).length, problems };
}
