import { MISSION } from './world.ts';
import type { AircraftType, Bloc, Mission, Plan, Program, State } from '../core/types.ts';

export interface Demand {
  id: string;
  text: string;
  when?: (s: State) => boolean;
  ok: (s: State, p: Plan, left: number) => boolean;
}

const firmBuy = (s: State, p: Plan, firm: string) => s.types.some((x) => x.firm === firm && (p.buys[x.id] ?? 0) > 0) || s.programs.some((x) => x.firm === firm && moving(p, x));
export const moving = (p: Plan, x: Program) => p.programs[x.id] === 'fund' || p.programs[x.id] === 'slow';
export const working = (s: State, p: Plan, m: Mission) => s.programs.some((x) => x.mission === m && moving(p, x)) || p.starts.some((x) => x.mission === m);
const bought = (s: State, p: Plan, ...m: Mission[]) => s.types.filter((x) => m.includes(x.mission)).reduce((a, x) => a + (p.buys[x.id] ?? 0), 0) + s.programs.filter((x) => m.includes(x.mission)).reduce((a, x) => a + (p.pre[x.id] ?? 0), 0);
export const spentOn = (s: State, p: Plan, m: Mission) => working(s, p, m) || bought(s, p, m) > 0 || s.types.some((x: AircraftType) => x.mission === m && (p.refits.includes(x.id) || p.improve.includes(x.id)));
const running = (s: State, p: Plan) => s.programs.filter((x) => p.programs[x.id] !== 'kill').length + p.starts.length;

export const FACTORY: Demand = { id: 'factory', text: 'The letter: Meridian Heavy gets an order or a funded program, every time.', ok: (s, p) => firmBuy(s, p, 'meridian') };

/** While the Rival is showing off, one vote wants an answer and nothing else. */
export const answered = (s: State, p: Plan) => !s.parade || (s.parade.known && !s.parade.real) || spentOn(s, p, s.parade.mission) || (p.show.kind === 'boast' && p.show.mission === s.parade.mission);
export const paradeDemand = (m: Mission): Demand => ({ id: 'parade', text: `An answer to the Rival: money for ${MISSION[m].name}, a boast about it, or proof that it’s a fake.`, ok: answered });

export const DEMANDS: Record<Bloc, Demand[]> = {
  thackeray: [
    { id: 't-prog', text: 'A fighter or interceptor program, funded.', ok: (s, p) => working(s, p, 'fighter') || working(s, p, 'defense') },
    { id: 't-buy', text: 'At least four new squadrons of fighters or interceptors.', ok: (s, p) => bought(s, p, 'fighter', 'defense') >= 4 },
    { id: 't-close', text: 'Fighters get something, and Close Support gets nothing. “The Army has legs.”', ok: (s, p) => !spentOn(s, p, 'close') && (spentOn(s, p, 'fighter') || spentOn(s, p, 'defense')) },
  ],
  oakes: [
    { id: 'o-prog', text: 'A bomber program, funded. Not an ICBM. “An ICBM has no crew to salute.”', ok: (s, p) => s.programs.some((x) => x.mission === 'bomber' && x.tech !== 'icbm' && moving(p, x)) || p.starts.some((x) => x.mission === 'bomber' && x.tech !== 'icbm') },
    { id: 'o-buy', text: 'At least two new squadrons of bombers.', ok: (s, p) => bought(s, p, 'bomber') >= 2 },
    { id: 'o-any', text: 'Something for the bombers. New, refitted or on paper.', ok: (s, p) => spentOn(s, p, 'bomber') },
  ],
  pruitt: [
    { id: 'p-ops', text: 'Operations paid in full, and no more than two programs running.', ok: (s, p) => p.ops === 'full' && running(s, p) <= 2 },
    { id: 'p-save', text: 'Operations paid in full, and $100M left unspent.', ok: (_s, p, left) => p.ops === 'full' && left >= 0.0999 },
    { id: 'p-fixed', text: 'Any contract signed this time at a fixed price.', when: (s) => s.programs.some((x) => x.stage === 'development' && !x.contract), ok: (s, p) => s.programs.every((x) => x.stage !== 'development' || x.contract || !moving(p, x) || p.contracts[x.id] === 'fixed') },
    { id: 'p-old', text: 'Retire something, or refit something. “We’re feeding six kinds of aircraft.”', ok: (_s, p) => p.retire.length + p.refits.length > 0 },
  ],
  crandall: [
    { id: 'c-buy', text: 'An order for anything Meridian Heavy makes. “I’m not particular.”', ok: (s, p) => firmBuy(s, p, 'meridian') },
    { id: 'c-many', text: 'At least six squadrons of anything. “Six is a number I can put on a sign.”', ok: (s, p) => bought(s, p, 'fighter', 'defense', 'bomber', 'close', 'naval', 'lift') >= 6 },
    { id: 'c-plus', text: 'No new contracts at a fixed price. “They make the companies nervous.”', when: (s) => s.programs.some((x) => x.stage === 'development' && !x.contract), ok: (s, p) => s.programs.every((x) => x.stage !== 'development' || x.contract || !moving(p, x) || p.contracts[x.id] !== 'fixed') },
  ],
  whitehouse: [
    { id: 'w-calm', text: 'Operations paid in full, and no boasting abroad.', when: (s) => s.tension >= 45, ok: (_s, p) => p.ops === 'full' && p.show.kind !== 'boast' },
    { id: 'w-save', text: 'Hand back $150M. There’s a highway in it.', when: (s) => s.tension < 55, ok: (_s, _p, left) => left >= 0.1499 },
    { id: 'w-lift', text: 'Something for Airlift or the Navy. “The President was embarrassed by a map.”', ok: (s, p) => spentOn(s, p, 'lift') || spentOn(s, p, 'naval') },
    { id: 'w-new', text: 'Something new to announce: a program started, or basic research.', ok: (_s, p) => p.starts.length > 0 || p.research },
  ],
};
