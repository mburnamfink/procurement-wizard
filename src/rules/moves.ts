/** Everything a player can do. `refuse` says why not, and `act` does it to a copy. */
import { ENGINES, type Gun, type Item, ITEMS, PEOPLE } from '../content/developments.ts';
import { AGAIN, BUDGET, CLEAN, DEPOT, FIRST, NAMES, WEAR, YEARS } from '../content/economy.ts';
import { POACHERS } from '../content/services.ts';
import { FIGHT } from '../content/wars.ts';
import { canEarly, certain, labCost, left, most, mostEarly, mostSave, nextBreak, slice } from './money.ts';
import {
  aboard,
  blank,
  CONTEST,
  corner,
  dearer,
  drawing,
  each,
  growth,
  join,
  price,
  worn,
  gunOf,
  item,
  lancer,
  low,
  some,
  stats,
  techFor,
  gadgetryAt,
  pounds,
  since,
  titled,
  works,
} from './plane.ts';
import type { Act, Batch, Design, Fix, State } from './types.ts';
import { isWar, kinds } from './war.ts';
import { submit } from './year.ts';

/** Things that could go on this design now. A worse gun is never offered. */
export function possible(s: State, d: Design): Item[] {
  const g = gunOf(d),
    wanted = (n: Gun) => n.rank > g.rank || (!!n.special && kinds(s).includes('pole') && n.kills[1] > g.kills[1]);
  return ITEMS.filter(
    (i) =>
      (!i.contest || s.owed.some((o) => o.id === i.id)) &&
      since(s, i.id) <= s.year &&
      !d.items.includes(i.id) &&
      (!i.gun || wanted(i.gun)) &&
      works(d, i),
  );
}
export const note = (s: State, d: Design, text: string) => s.card.push({ year: s.year, name: d.name, text });
export function fixes(s: State): Fix[] {
  const d = s.plane;
  return [
    ...(d.engines < ENGINES.length ? ['engine' as Fix] : []),
    ...(d.weight >= d.frame - 800 ? ['stretch' as Fix] : []),
    ...(s.corner ? ['corner' as Fix] : []),
    ...possible(s, d).map((i) => `fit:${i.id}` as Fix),
    ...d.items.filter((i) => !item(i).stays).map((i) => `drop:${i}` as Fix),
    ...d.faults.map((i) => `mend:${i}` as Fix),
  ];
}
/** Bolts something on, wherever it goes. A new gun takes the place of the old one. */
function fit(s: State, d: Design, id: string): void {
  const i = item(id),
    clean = !!s.next;
  if (i.gun)
    for (const g of d.items.filter((x) => item(x).gun)) {
      d.items = d.items.filter((x) => x !== g);
      d.weight -= pounds(d, g);
      d.gear -= each(d, g);
    }
  d.frame += i.room ?? 0;
  d.weight += growth(d, pounds(d, id), clean);
  d.gear += each(d, id);
  d.items.push(id);
  d.bill += (clean ? i.dev / 2 : i.dev) * dearer(d, id);
  note(s, d, i.card);
  s.owed = s.owed.filter((o) => o.id !== id);
}
const closed = (s: State) => !s.next && s.plane.built >= s.plane.plan;
/** When the engineers can't change the plane you're making, the depot can still change the ones you've got: one job a year, on every one of the current type. */
export const depot = (s: State) => !!s.next || s.plane.built >= s.plane.plan;
const suits = (s: State, b: Batch, id: string) =>
  b.name === s.plane.name && !b.early && (id === 'engine' ? b.d.engines < ENGINES.length : possible(s, b.d).some((i) => i.id === id));
/** Every job the depot could do, and its cost in $M, for one version or for all of them. */
export function refits(s: State, v?: string): { id: string; n: number; cost: number }[] {
  if (!depot(s)) return [];
  return ['engine', ...ITEMS.filter((i) => i.depot).map((i) => i.id)]
    .map((id) => {
      const bs = s.fleet.filter((b) => (!v || titled(b) === v) && suits(s, b, id));
      return {
        id,
        n: bs.reduce((t, b) => t + b.n, 0),
        cost: Math.ceil(
          bs.reduce((t, b) => t + (b.n * DEPOT * (id === 'engine' ? b.d.thrust * ENGINES[b.d.engines]!.by * 11 : each(b.d, id))) / 1e6, 0),
        ),
      };
    })
    .filter((x) => x.n > 0);
}
function refitted(s: State, b: Batch, id: string): Batch {
  const d: Design = { ...b.d, items: [...b.d.items], faults: [...b.d.faults] };
  if (id === 'engine') {
    const e = ENGINES[d.engines]!;
    d.weight += growth(d, e.lb);
    d.thrust = Math.round((d.thrust * e.by) / 50) * 50;
    d.engines++;
  } else {
    const i = item(id);
    if (i.gun)
      for (const g of d.items.filter((x) => item(x).gun)) {
        d.items = d.items.filter((x) => x !== g);
        d.weight -= pounds(d, g);
        d.gear -= each(d, g);
      }
    d.weight += growth(d, pounds(d, id));
    d.gear += each(d, id);
    d.items.push(id);
  }
  let m = `${b.mark}+`;
  while (s.fleet.some((x) => x !== b && x.name === b.name && x.mark === m)) m += '+';
  return { ...b, ...stats(d), mark: m, items: [...d.items], friends: b.friends.filter((f) => d.items.includes(f)), d, away: true };
}
/** Making one worn version new again: how many, and what it costs in $M. Null if they aren't worn. */
export function overhaul(s: State, v?: string): { id: string; n: number; cost: number } | null {
  const b = s.fleet.find((x) => titled(x) === v);
  return b && worn(b)
    ? { id: 'overhaul', n: b.n, cost: Math.ceil(((b.n * price(b.d)) / 1e6) * WEAR.overhaul * (1 + BUDGET.grows * (s.year - FIRST))) }
    : null;
}
const jobs = (s: State, id: string, v?: string) => (id === 'overhaul' ? overhaul(s, v) : refits(s, v).find((x) => x.id === id));
/** The same desk once the depot has given everything back, to see what a job is worth. */
export const returned = (s: State): State => ({ ...s, fleet: s.fleet.map((b) => ({ ...b, away: false })) });
/** Whether somebody still needs an answer. */
/** Slices for starting again, less what grateful people give back. */
export const cleanCost = (items: string[]) => Math.max(0, CLEAN - items.reduce((t, id) => t + (item(id).gift ?? 0), 0));
export const waiting = (s: State) => (!!s.visitor && !s.answer) || (!!s.poacher && !s.stance[s.poacher]);
export function refuse(s: State, a: Act): string | null {
  switch (a.t) {
    case 'choose':
      return s.phase === 'choice' ? null : 'Already chosen';
    case 'answer':
      return !s.visitor || s.answer
        ? 'Already answered'
        : a.a === 'later' && s.visitor !== 'contest' && aboard(drawing(s), s.visitor)
          ? 'It’s in this version'
          : (s.visitor === 'contest') !== ['legs', 'climb', 'no'].includes(a.a) && a.a !== 'no'
            ? 'Not on offer'
            : a.a !== 'no' && a.a !== 'later' && closed(s)
              ? 'Nobody is building any more of them, and they’ve noticed'
              : null;
    case 'poach':
      return !s.poacher || s.stance[s.poacher] ? 'Already answered' : null;
    case 'fix':
      return s.next
        ? 'Your engineers are busy with the clean sheet'
        : s.fixed
          ? 'One change a year'
          : fixes(s).includes(a.f)
            ? null
            : 'Not possible';
    case 'scrap':
      return s.fleet.some((b) => titled(b) === a.v) ? null : 'There aren’t any';
    case 'guard':
      return isWar(s) && s.quiet < 0 ? 'Too late' : s.fleet.some((b) => titled(b) === a.v) ? null : 'There aren’t any';
    case 'order':
      return a.n > most(s) ? `You can have ${most(s)} at most` : null;
    case 'clean':
      return s.next ? 'You’ve already started again' : s.fixed ? 'Your engineers have already changed something this year' : null;
    case 'refit': {
      const r = jobs(s, a.id, a.v);
      return s.refit
        ? 'The depot does one job a year'
        : !r
          ? 'Not possible'
          : r.cost > left(s)
            ? `It would cost $${r.cost}M, and you have $${Math.floor(left(s))}M left`
            : null;
    }
    case 'save':
      return !s.next ? 'There’s nothing to save for' : a.n > mostSave(s) ? `You have $${mostSave(s)}M at most` : null;
    case 'research': {
      const i = nextBreak(s, a.lab),
        c = labCost(s);
      return s.lab
        ? 'Congress will only pay for one mystery a year'
        : i === undefined && a.lab !== 'gadgets'
          ? `The ${PEOPLE[a.lab]} people have found everything they were looking for`
          : i !== undefined && certain(s, i)
            ? 'It’s coming next year, whatever you pay'
            : c > left(s)
              ? `It would cost $${c}M, and you have $${Math.floor(left(s))}M left`
              : null;
    }
    case 'early':
      return !canEarly(s) ? 'Not yet' : a.n > mostEarly(s) ? `You can have ${mostEarly(s)} at most` : null;
    case 'submit':
      return waiting(s) ? 'You still have a decision to make' : null;
    default:
      return null;
  }
}
export function act(prev: State, a: Act): State {
  if (
    prev.phase === 'end' ||
    (a.t === 'choose' ? prev.phase !== 'choice' : a.t !== 'read' && prev.phase !== 'desk') ||
    (a.t === 'read' && prev.phase !== 'news') ||
    refuse(prev, a)
  )
    return prev;
  const s = structuredClone(prev),
    d = drawing(s);
  const tooled = !s.next && some(d, (i) => i.tooling),
    changes = a.t === 'fix' || (a.t === 'answer' && a.a !== 'no' && a.a !== 'later' && !(a.a === 'fit' && aboard(d, s.visitor!)));
  if (tooled && changes) d.retool++;
  switch (a.t) {
    case 'choose':
      s.plane = lancer(a.heavy);
      s.phase = 'desk';
      note(
        s,
        s.plane,
        a.heavy
          ? 'Designed as a large, sensible fighter, with room to grow. This was heard as an invitation.'
          : 'Designed as a small, sensible fighter. It was finished on time, and nobody could account for it.',
      );
      break;
    case 'answer': {
      const v = s.visitor!;
      s.answer = a.a;
      d.asked.push(...(v === 'contest' ? CONTEST : [v]));
      if (a.a === 'fit') {
        d.friends.push(v);
        if (!aboard(d, v)) fit(s, d, v);
        slice(s, item(v).likes ?? 1);
      } else if (a.a === 'legs' || a.a === 'climb') {
        d.friends.push(a.a);
        fit(s, d, a.a);
        slice(s, 1);
      } else if (a.a === 'later') {
        s.owed.push({ id: v, due: s.year + 3 });
        note(s, d, `${item(v).by} was promised ${low(item(v).name)}, in the next version. There’s always a next version.`);
      } else slice(s, -1);
      break;
    }
    case 'poach': {
      const k = s.poacher!,
        p = POACHERS[k]!;
      s.stance[k] = a.a;
      if (a.a === 'assist') slice(s, -1);
      else if (a.a === 'sabotage') slice(s, 1);
      if (a.a !== 'let')
        note(
          s,
          s.plane,
          a.a === 'assist' ? `Excused from ${FIGHT[k]}, which went to ${p.name}.` : `Volunteered for ${FIGHT[k]}. It hadn’t been asked.`,
        );
      break;
    }
    case 'fix': {
      s.fixed = a.f;
      const [k, id] = a.f.split(':') as [string, string];
      if (k === 'engine') {
        const e = ENGINES[d.engines]!;
        d.weight += growth(d, e.lb);
        d.thrust = Math.round((d.thrust * e.by) / 50) * 50;
        d.engines++;
        d.bill += e.dev;
        note(s, d, e.card);
      } else if (k === 'stretch') {
        d.weight += 500;
        d.frame += 3000;
        d.fuel += 400;
        d.bill += 5;
        note(s, d, 'Made longer, so that more could be put in it. More was put in it.');
      } else if (k === 'corner') {
        const c = corner(s.corner);
        d.weight -= c.lb;
        d.gear -= c.each;
        d.faults.push(c.id);
        note(s, d, c.card);
      } else if (k === 'fit') {
        fit(s, d, id);
      } else if (k === 'drop') {
        d.items = d.items.filter((x) => x !== id);
        d.weight -= pounds(d, id);
        d.gear -= each(d, id);
        d.bill += 1;
        slice(s, -1);
        note(
          s,
          d,
          `${item(id)
            .name.replace(/^An? /, 'The ')
            .replace(/^The (.)/, (_, c: string) => `The ${c}`)} came out again. The brackets stayed in.`,
        );
      } else if (k === 'mend') {
        const c = corner(id);
        d.faults = d.faults.filter((x) => x !== id);
        d.weight += Math.round(c.lb * 1.3);
        d.gear += c.each;
        d.bill += 3;
        note(s, d, `Fixed: “${c.fault}.” It cost more than doing it properly would have.`);
      }
      break;
    }
    case 'order':
      s.order = Math.max(0, Math.floor(a.n));
      break;
    case 'guard': {
      const b = s.fleet.find((x) => titled(x) === a.v)!,
        g = s.guard.find((x) => titled(x) === a.v);
      s.fleet = s.fleet.filter((x) => x !== b);
      // The Governor only has so many hangars. A newer plane sends the last kind away, and he helps push.
      const gone = s.guard.filter((x) => x.name !== b.name);
      s.guard = s.guard.filter((x) => x.name === b.name);
      for (const x of gone)
        s.card.push({
          year: s.year,
          name: x.name,
          text: `The Guard gave up its last ${x.n} of the ${x.mark} model. The Governor had been offered something newer.`,
        });
      if (g) {
        join(g, b);
        g.since = s.year;
      } else s.guard.push({ ...b, guard: true, since: s.year });
      s.card.push({
        year: s.year,
        name: b.name,
        text: `The ${b.mark} model went to the Guard. The Governor has had his picture taken with all ${b.n} of them.`,
      });
      break;
    }
    case 'scrap': {
      const b = s.fleet.find((x) => titled(x) === a.v)!,
        them = friends(s, b),
        cross = them.filter((f) => f.wants && a.no.includes(f.id));
      slice(s, -scrapCost(s, b, a.no));
      for (const f of them) if (f.wants && !a.no.includes(f.id)) s.owed.push({ id: f.id, due: s.year + 3 });
      // Somebody who's been told no stops asking after the other versions too.
      for (const x of [...s.fleet, ...s.guard]) x.friends = x.friends.filter((id) => !cross.some((f) => f.id === id));
      s.fleet = s.fleet.filter((x) => titled(x) !== a.v);
      s.card.push({
        year: s.year,
        name: b.name,
        text: `The ${b.mark} model was scrapped. ${them.length ? `${them.length === 1 ? 'Somebody' : `${them.length} people`} came to the gate, ${them.length === 1 ? 'to ask about one part of it' : 'each about a different part'}.` : 'Nobody came.'}`,
      });
      break;
    }
    case 'clean': {
      const was = s.plane;
      slice(s, -cleanCost(a.items));
      s.next = {
        ...blank(s.year, a.long, techFor(s, a.old)),
        ...(a.old ? { old: true, plan: AGAIN } : {}),
        gadgetry: gadgetryAt(s),
        name: NAMES[NAMES.indexOf(was.name) + 1] ?? 'Last',
      };
      s.ready = s.year + YEARS;
      note(s, was, `Its engineers were moved to a new drawing, the ${s.next.name}. They took the kettle.`);
      note(s, s.next, `Begun as a sensible replacement for the ${was.name}, which had also been sensible.`);
      for (const id of a.items) fit(s, s.next, id);
      s.next.asked = [...a.items];
      s.next.friends.push(...a.items.filter((id) => item(id).gift));
      break;
    }
    case 'refit': {
      const r = jobs(s, a.id, a.v)!;
      if (a.id === 'overhaul') {
        const b = s.fleet.find((x) => titled(x) === a.v)!;
        s.refit = a.id;
        s.spent = r.cost;
        b.used = 0;
        b.away = true;
        s.told = s.told.filter((x) => x !== `worn ${b.name}`);
        s.card.push({
          year: s.year,
          name: b.name,
          text: `${r.n} of the ${b.mark} model were taken apart, cleaned and put back. There was a box of parts left over. Nobody has asked about the box.`,
        });
        break;
      }
      const name = a.id === 'engine' ? 'a new engine' : low(item(a.id).name);
      s.refit = a.id;
      s.spent = r.cost;
      // In reverse, so that a B+ has become a B++ before the B becomes a B+.
      for (let i = s.fleet.length - 1; i >= 0; i--)
        if ((!a.v || titled(s.fleet[i]!) === a.v) && suits(s, s.fleet[i]!, a.id)) s.fleet[i] = refitted(s, s.fleet[i]!, a.id);
      s.owed = s.owed.filter((o) => o.id !== a.id);
      note(s, s.plane, `${r.n} went back to the depot for ${name}. They came out heavier, with a plus sign.`);
      break;
    }
    case 'early':
      s.ahead = Math.max(0, Math.floor(a.n));
      break;
    case 'save':
      s.save = Math.max(0, Math.floor(a.n));
      break;
    case 'research':
      s.labBill = labCost(s);
      s.lab = a.lab;
      break;
    case 'submit':
      submit(s);
      break;
    case 'read':
      s.phase = 'desk';
      s.news = [];
      break;
  }
  if (s.save > mostSave(s)) s.save = mostSave(s);
  if (s.ahead > mostEarly(s)) s.ahead = mostEarly(s);
  if (s.order > most(s)) s.order = most(s);
  return s;
}
/** Who got something onto these, and whether they still want it. They don't mind losing the plane if their piece is on one that's still being drawn or built. */
export function friends(s: State, b: Batch): { id: string; by: string; wants: boolean; why: 'aboard' | 'promised' | 'wants' }[] {
  const d = drawing(s),
    gun = gunOf(d).rank;
  return b.friends.map((id) => {
    const why =
      !closed(s) && (d.items.includes(id) || (item(id).gun && gun >= item(id).gun!.rank))
        ? ('aboard' as const)
        : s.owed.some((o) => o.id === id)
          ? ('promised' as const)
          : ('wants' as const);
    return { id, by: item(id).by, wants: why === 'wants', why };
  });
}
/** One slice for everybody told no, up to 3. */
export const scrapCost = (s: State, b: Batch, no: string[]) =>
  Math.min(3, friends(s, b).filter((f) => f.wants && no.includes(f.id)).length);
