/** The one useful thing each person tells you for free. Always true, always chosen to suit them. */
import { PERSON } from '../content/people.ts';
import { FIRM, MISSION, THEATRE } from '../content/world.ts';
import { nextDemand } from './assess.ts';
import * as R from './rules.ts';
import { stream } from './rng.ts';
import { BLOCS, type Mission, type PersonId, type State } from './types.ts';

const list = (xs: string[]) => (xs.length < 2 ? xs.join('') : `${xs.slice(0, -1).join(', ')} and ${xs.at(-1)}`);

/** Is the trouble the aircraft, or how many there are? */
function trouble(s: State, m: Mission): string {
  const mine = R.typesIn(s, m);
  const name = MISSION[m].name;
  if (!mine.length) return `Nothing you own does ${name}.`;
  const best = mine.reduce((a, x) => (x.q > a.q ? x : a));
  const n = mine.reduce((a, x) => a + x.squadrons, 0);
  const better = best.q >= s.rival.q[m] - 0.1, enough = n >= s.rival.n[m] - 1;
  if (better && enough) return `In ${name}, ${best.name} is as good as anything the Rival flies, and there are enough aircraft.`;
  if (better) return `In ${name}, ${best.name} is good enough. There are too few aircraft. Buy more.`;
  if (enough) return `In ${name}, there are enough aircraft. They’re just worse than the Rival’s. More of the same won’t fix it.`;
  return `In ${name}, the Rival has better aircraft and more of them.`;
}

export function tipFor(s: State, who: PersonId): string {
  const wars = [...new Set(s.theatres.flatMap((id) => THEATRE[id]!.missions))];
  const worst = (ms: Mission[]) => ms.reduce((a, m) => (R.gapIn(s, m) < R.gapIn(s, a) ? m : a));
  switch (who) {
    case 'thackeray': return trouble(s, worst(['fighter', 'defense']));
    case 'oakes': return trouble(s, 'bomber');
    case 'admiral': return trouble(s, 'naval');
    case 'okafor': return trouble(s, worst(wars));
    case 'whitlock': {
      if (s.parade && !s.parade.known) return 'Whitlock knows whether the Rival’s parade was real, and won’t say so with the door open.';
      const keen = (Object.keys(MISSION) as Mission[]).filter((m) => s.rival.n[m] === Math.max(...Object.values(s.rival.n)));
      return `The Rival has more squadrons in ${list(keen.map((m) => MISSION[m].name))} than in anything else.`;
    }
    case 'pruitt': {
      const p = s.programs.filter((x) => x.stage !== 'development').sort((a, b) => b.mult - a.mult)[0];
      if (p) {
        const [a, b] = R.multRange(p.tech, p.rushed, p.firm);
        return `${p.name} will cost ${p.mult > a + (b - a) / 3 ? 'well over the low estimate' : 'close to the low estimate'}. She won’t say how far without the door closed.`;
      }
      const t = s.types.filter((x) => R.onSale(s, x)).sort((a, b) => R.typePower(b, 1) / b.squadrons / b.unit - R.typePower(a, 1) / a.squadrons / a.unit)[0];
      return t ? `${t.name} gives you the most for each dollar of anything you can order.` : 'Nothing you own is still being made.';
    }
    case 'crandall': {
      const known = BLOCS.map((b) => [b, nextDemand(s, b)] as const).filter(([b, d]) => d && b !== 'crandall');
      const one = known[Math.floor(stream(s.seed, `gossip ${s.t}`)() * known.length)];
      return one && s.t + 1 < R.CYCLES ? `Unless the Rival changes the subject, next cycle ${PERSON[one[0]].name} will want: ${one[1]}` : 'Nobody has decided what they want next. They’ll let you know.';
    }
    case 'whitehouse': return s.t + 1 < R.CYCLES ? `If Tension stays where it is, your next budget will be about ${R.cash(R.baseBudget(s))}. It rises with Tension, which nobody likes to say.` : 'This is the last budget before the war. The President has stopped sleeping.';
    case 'lyle': {
      const soon = ([['supersonic', 'Supersonic aircraft'], ['missiles', 'Guided rockets for refits'], ['icbm', 'ICBMs']] as const).find(([k]) => s.known[k] > s.t);
      return soon ? `${soon[1]} will work by ${R.yearOf(s.known[soon[0]])}, or sooner if you pay for research. ${FIRM.stratton.name} would like you to wait for theirs.` : 'There’s nothing left to announce. He’ll announce something anyway.';
    }
  }
}
