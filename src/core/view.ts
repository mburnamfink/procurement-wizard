import { EVENT, PERSON, type Fx } from '../content/people.ts';
import { THEATRE, type Question } from '../content/world.ts';
import { questionFor, techOpen } from './assess.ts';
import { believedGap, sceneOf, termsOf } from './campaign.ts';
import { between, stream } from './rng.ts';
import * as R from './rules.ts';
import { MISSIONS, type AircraftType, type Line, type Look, type Mission, type Plan, type Program, type State } from './types.ts';

/** Everything the player may see. Hidden: true mult and bias, the Rival's numbers, and what it believes. */
export interface ProgramView {
  id: string; name: string; mission: Mission; tech: Program['tech']; firm: Program['firm']; stage: Program['stage']; halfway: boolean; ask: number; slowAsk: number; fixedAsk: number;
  toCome: [number, number]; quality: [number, number]; unit: [number, number]; audited: boolean; spent: number; question: Question | null; look: Look; history: Line[];
}
export interface TypeView extends Omit<AircraftType, 'service'> { refit: number; teething: boolean; onSale: boolean }
export interface MissionView {
  mission: Mission; types: TypeView[]; programs: ProgramView[];
  /** Staff estimate against the Rival, in generations. Always contains the truth. */
  gap: [number, number]; sure: boolean;
  /** Intelligence's guess at what the Rival thinks of you, in the same units. */
  belief: number; beliefSure: boolean; techs: Program['tech'][];
}
export interface Card { name: string; mission: Mission; look: Look; years: string; status: string; lines: Line[]; unit: number | null; spent: number | null }

const programView = (s: State, p: Program): ProgramView => {
  const [ma, mb] = p.audited || p.stage === 'development' ? [p.mult, p.mult] : R.multRange(p.tech, p.rushed);
  const [ba, bb] = R.biasRange(p.tech, p.rushed);
  const spread = p.audited ? 0 : p.stage === 'study' ? 1 : p.stage === 'prototype' ? 0.7 : 0.35;
  const base = p.gen + s.sota + p.mods.q;
  const lo = p.bias + (ba - p.bias) * spread, hi = p.bias + (bb - p.bias) * spread;
  const atomic = p.tech === 'atomic';
  const later = (mult: number) => (p.stage === 'prototype' ? R.askOf({ ...p, stage: 'development', mult }) : 0);
  const { mult: _m, bias: _b, ...open } = { mult: 0, bias: 0, id: p.id, name: p.name, mission: p.mission, tech: p.tech, firm: p.firm, stage: p.stage, audited: p.audited, spent: p.spent, look: p.look, history: p.history };
  return {
    ...open, halfway: p.progress > 0, ask: R.askOf(p), slowAsk: R.fundCost(p, 'slow', 'plus'), fixedAsk: R.fundCost(p, 'fund', 'fixed'), toCome: [later(ma), later(mb)],
    quality: atomic ? [0, 3] : [base + lo, base + hi + 0.1], unit: [R.programUnit({ ...p, mult: ma }), R.programUnit({ ...p, mult: mb })], question: questionFor(s, p),
  };
};

export function museum(s: State): Card[] {
  const live = s.types.map((x): Card => ({ name: x.name, mission: x.mission, look: x.look, years: `${x.since}–${x.retired ?? ''}`, status: x.retired ? 'Retired' : `${Math.round(x.squadrons)} squadrons in service`, lines: x.history, unit: x.unit, spent: null }));
  const dead = s.dead.map((x): Card => ({ name: x.name, mission: x.mission, look: x.look, years: `${x.from}–${x.to}`, status: 'Never entered service', lines: x.history, unit: null, spent: x.spent }));
  return [...live.filter((x) => x.lines[0]!.year !== 1943), ...dead, ...live.filter((x) => x.lines[0]!.year === 1943)];
}

/** What becomes of you, from trust, Paper Trail and debts. */
export function fate(s: State): { name: string; text: string } {
  const trail = s.trail.reduce((a, x) => a + x.weight, 0);
  const firm = s.owed.includes('lyle') || s.used.includes('ly-lodge') && trail >= 2;
  if (s.end?.kind === 'convicted') return { name: 'A room with one window', text: 'The library is good. Your memoirs are popular with people who are named in them.' };
  if (s.end?.kind === 'nuclear') return { name: 'No further correspondence', text: 'There is nobody to forward your mail.' };
  if (s.end?.kind === 'defeat') return { name: 'The commission of inquiry', text: 'It sits for three years. You’re its first witness, and also its title.' };
  if (s.trust <= 3 && trail >= 3) return { name: 'The salesman', text: 'You sell your old planes to governments you once warned about. You’re very good. You know all their faults.' };
  if (s.trust <= 3) return { name: 'The Sunday shows', text: 'You explain, loudly, that everyone else was wrong. The record knows whether you’re right. The audience doesn’t ask.' };
  if (firm || (s.factory && trail >= 3)) return { name: 'The board seat', text: 'Four meetings a year, and very good lunches. You once asked what the company makes. It got a laugh.' };
  if (s.trust >= 8 && trail >= 2) return { name: 'Elder statesman', text: 'Presidents ask your advice. Certain countries are best avoided.' };
  return trail < 2
    ? { name: 'The house on the Chesapeake', text: 'It’s small, and paid for. Nobody calls. You find you don’t mind.' }
    : { name: 'A quiet pension', text: 'Nobody asks about the letters. You keep meaning to burn them.' };
}

/** Where a draft budget would leave each mission, if the Rival stood still. */
export function forecast(s: State, p: Plan, now: MissionView[]): Record<Mission, [number, number]> {
  const d = structuredClone(s);
  if (p.ops === 'thin') d.ready -= 0.03;
  for (const x of d.types) {
    if (p.retire.includes(x.id)) x.retired = 1;
    x.squadrons += p.buys[x.id] ?? 0;
    if (p.refits.includes(x.id)) x.q += s.t >= s.known.missiles && ['fighter', 'defense', 'naval'].includes(x.mission) ? 0.5 : 0.35;
  }
  for (const m of now) for (const x of m.programs)
    if (x.stage === 'development' && x.tech !== 'atomic' && (p.programs[x.id] === 'fund' || (p.programs[x.id] === 'slow' && x.halfway)))
      d.types.push({ id: x.id, name: x.name, mission: m.mission, firm: x.firm, gen: 1, q: (x.quality[0] + x.quality[1]) / 2, squadrons: 2, unit: 0, room: 0, service: 0, since: 0, retired: null, proven: false, look: x.look, history: [] });
  return R.byMission((m) => { const g = now.find((x) => x.mission === m)!.gap; const by = R.ourPower(d, m) - R.ourPower(s, m); return [g[0] + by, g[1] + by]; });
}

const fill = (text: string, facts: Record<string, string>) => text.replace(/\{(\w+)\}/g, (_, k: string) => facts[k] ?? '');

export const gapWord = (g: number) => (g >= 0.4 ? 'ahead' : g >= -0.5 ? 'about even' : g >= -1.6 ? 'a generation behind' : 'hopelessly behind');

export function viewOf(s: State) {
  const missions = MISSIONS.map((m): MissionView => {
    const g = R.gapIn(s, m);
    const sure = s.revealed[m] === s.t;
    const off = sure ? 0 : between(stream(s.seed, `staff ${m} ${s.t}`), -0.28, 0.28);
    const w = sure ? 0.05 : 0.35;
    const beliefSure = s.toldBelief === s.t;
    const bel = s.rival.believes[m] - R.rivalPower(s, m) + (beliefSure ? 0 : between(stream(s.seed, `belief ${m} ${s.t}`), -0.35, 0.35));
    const techs = (['proven', 'new', 'icbm', 'atomic'] as const).filter((x) => techOpen(s, x) && (x === 'proven' || (x === 'new' ? m !== 'close' && m !== 'lift' : m === 'bomber')));
    return {
      mission: m, gap: [g + off - w, g + off + w], sure, belief: bel, beliefSure, techs,
      types: R.typesIn(s, m).map(({ service, ...x }) => ({ ...x, refit: R.refitCost({ service, ...x }), teething: service < 2 && x.gen > 0, onSale: x.gen > 0 || s.t < 2 })),
      programs: s.programs.filter((p) => p.mission === m).map((p) => programView(s, p)),
    };
  });
  const guess = (id: string) => { const [a, b] = THEATRE[id]!.missions; const of = (m: Mission) => missions.find((x) => x.mission === m)!.belief; return R.pairGap(of(a), of(b)); };
  const theatres = s.theatres.map((id) => ({ id, ...THEATRE[id]!, guess: s.toldBelief === s.t ? believedGap(s, id) : guess(id) }));
  const likely = theatres.reduce((a, x) => (x.guess < a.guess ? x : a)).id;
  let room = null;
  if (s.room) {
    const x = sceneOf(s.room.scene);
    const worst = MISSIONS.filter((m) => s.revealed[m] === s.t)[0];
    const facts = {
      audit: s.programs.map((p) => `${p.name} will cost ${p.stage === 'development' ? `$${R.askOf(p).toFixed(2)}B to finish` : `$${R.askOf({ ...p, stage: 'development' }).toFixed(2)}B in development`}, and it’s ${p.bias > 0.05 ? 'better than the brochure' : p.bias > -0.15 ? 'about what the brochure says' : 'worse than anyone has admitted'}.`).join(' ') || 'Nothing is running.',
      worst: worst ? `In ${worst === 'fighter' ? 'Air Superiority' : { defense: 'Air Defense', bomber: 'Bombing', close: 'Close Support', naval: 'Naval Aviation', lift: 'Airlift' }[worst]}, you’re ${gapWord(R.gapIn(s, worst))}.` : '',
      belief: `If they pushed today, they’d push at ${THEATRE[s.theatres.reduce((a, b) => (believedGap(s, b) < believedGap(s, a) ? b : a))]!.name}.`,
    };
    const t: Fx = termsOf(s);
    room = { scene: x.id, who: x.who, free: x.free, hint: x.hint, door: s.room.door, done: s.room.done, back: s.room.back, secret: s.room.door ? fill(x.secret, facts) : null, ask: s.room.door ? x.ask : null, gain: s.room.door ? x.gain : null, yes: x.yes, no: x.no, spend: t.spend ?? 0, trail: t.trail ?? 0, budget: t.budget ?? 0 };
  }
  const e = s.event ? EVENT[s.event]! : null;
  const facts = Object.fromEntries(Object.entries(s.eventFacts).map(([k, x]) => [k, String(x)]));
  return {
    seed: s.seed, t: s.t, year: R.yearOf(s.t), cycles: R.CYCLES, phase: s.phase, trust: s.trust, tension: Math.round(s.tension), trail: s.trail.map((x) => ({ ...x })), trailWeight: R.trailWeight(s),
    ready: s.ready, base: R.baseBudget(s), extra: s.extra, funds: R.funds(s), factory: s.factory, promises: s.promises.map((x) => ({ ...x })), crises: s.crises,
    missions, theatres, likely, doors: s.doors,
    corridor: s.corridor.map((id) => { const who = sceneOf(id).who; const seen = s.seen.includes(id); return { id, who, ...PERSON[who], seen, spent: s.used.includes(id), here: s.room?.scene === id && !s.room.done }; }),
    room, event: e ? { id: s.event!, head: fill(e.head, facts), body: fill(e.body, facts), choices: e.choices.map((c) => ({ label: fill(c.label, facts), note: fill(c.note, facts) })) } : null,
    news: s.news, museum: museum(s), own: s.own, end: s.end, battles: s.end ? s.battles : [], fate: fate(s),
  };
}
export type View = ReturnType<typeof viewOf>;
