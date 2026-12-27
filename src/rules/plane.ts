/** One design: what it weighs, how it flies, what it costs, and what's fitted to it. */
import { CORNERS, CREEP, ENGINES, GADGETS, type Gun, type Item, ITEMS, JUMP, LEVELS, PLAIN_GUN } from '../content/developments.ts';
import { BACK, FAULT, FIRST, HEAVY, OVER, PLANS, WEAR } from '../content/economy.ts';
import { PRECISE } from '../content/wars.ts';
import type { Batch, Design, Need, State, Stats } from './types.ts';

const BY_ID = new Map(ITEMS.map((i) => [i.id, i]));
export const item = (id: string): Item => BY_ID.get(id)!;
type Fitted = { items: string[] };
export const total = (d: Fitted, f: (i: Item) => number | undefined) => d.items.reduce((t, id) => t + (f(item(id)) ?? 0), 0),
  times = (d: Fitted, f: (i: Item) => number | undefined) => d.items.reduce((t, id) => t * (f(item(id)) ?? 1), 1);
export const some = (d: Fitted, f: (i: Item) => unknown) => d.items.some((id) => f(item(id)));
/** Whether something fitted has what it needs to work. */
export const works = (d: Fitted, i: Item) => !i.needs || d.items.includes(i.needs);
export const CONTEST = ITEMS.filter((i) => i.contest).map((i) => i.id);
export const corner = (id: string) => CORNERS.find((c) => c.id === id)!;
export const at = (xs: number[], tech: number) => {
  const t = Math.max(0, Math.min(xs.length - 1, tech)),
    i = Math.min(xs.length - 2, Math.floor(t));
  return xs[i]! + (xs[i + 1]! - xs[i]!) * (t - i);
};
export const techAt = (breaks: number[], year: number) => CREEP * (year - FIRST) + JUMP * breaks.filter((y) => y <= year).length;
/** The technology a new design gets: this year's, or some years older. */
export const techFor = (s: State, old = false) => techAt(s.breaks, old ? Math.max(FIRST, s.year - BACK) : s.year);
/** Whether a previous generation is worth the name yet: some breakthrough has come since. */
export const aged = (s: State) => techFor(s) - techFor(s, true) > JUMP;
/** What a gadget adds to the price. The same gadget costs far more on a later, faster plane. */
export const dearer = (d: Design, id: string) => Math.max(1, at(LEVELS.pound, d.tech) / at(LEVELS.pound, item(id).from - FIRST)) ** 0.75;
/** What's left of a gadget's weight, price and time in the hangar, on this design. What wins a contest is part of the airframe, so it stays the same. */
export const shrunk = (d: { gadgetry: number }, id: string) => (item(id).contest ? 1 : (1 - GADGETS.step) ** d.gadgetry);
export const each = (d: Design, id: string) => Math.round((item(id).each * dearer(d, id) * shrunk(d, id)) / 1000) * 1000;
/** What a gadget weighs on this design. */
export const pounds = (d: Design, id: string) => (item(id).lb > 0 ? Math.round((item(id).lb * shrunk(d, id)) / 10) * 10 : item(id).lb);
/** How far gadgets have come: a year for every year, and more for research. */
export const gadgetryAt = (s: State) => s.year - FIRST + GADGETS.push * s.funded.gadgets;
/** The year a gadget is invented in this campaign. */
export const since = (s: State, id: string) => s.moved[id] ?? item(id).from;
/** Only one main weapon fits. */
const gunItem = (d: Fitted) => {
  const id = d.items.find((i) => item(i).gun);
  return id ? item(id) : undefined;
};
export const gunOf = (d: Fitted): Gun => gunItem(d)?.gun ?? PLAIN_GUN;
/** The best ordinary gun there is in a year, if there's a better one than machine guns. */
export const bestGun = (year: number): string | undefined =>
  ITEMS.filter((i) => i.gun && !i.gun.special && i.from <= year).sort((a, b) => b.gun!.rank - a.gun!.rank)[0]?.id;
/** Whether the same list has a gun of the same sort that's better at everything. */
export const outgunned = (id: string, ids: string[]) => {
  const g = item(id).gun;
  return (
    !!g &&
    ids.some((x) => {
      const o = item(x).gun;
      return !!o && x !== id && !!o.special === !!g.special && o.kills.every((k, i) => k > g.kills[i]!);
    })
  );
};
/** A pound added to a finished plane needs a third of a pound of structure, or a whole one once the frame is full. */
export function growth(d: Design, lb: number, clean = false): number {
  if (lb <= 0 || clean) return lb;
  const room = Math.max(0, d.frame - d.weight) / 1.3,
    light = Math.min(lb, room);
  return Math.round((light * 1.3 + (lb - light) * 2) / 10) * 10;
}
export const fuel = (d: Design) => d.fuel * (1 + total(d, (i) => i.fuel));
export const loaded = (d: Design) => d.weight + fuel(d) + 1000;
/** Everything that keeps this plane in its hangar, worst first, before easy maintenance wins some of it back. */
export function downtime(d: Design): [string, number][] {
  const l: [string, number][] = [
    ['being a plane', 8],
    ['new technology', Math.round(2 * d.tech)],
    [ENGINES[d.engines - 1]?.name.toLowerCase() ?? '', ENGINES[d.engines - 1]?.hangar ?? 0],
    ['being overloaded', Math.round(Math.max(0, d.weight / d.frame - 1) * 40)],
    ...d.items.map((i): [string, number] => [
      item(i).name.toLowerCase().replace(/^an? /, ''),
      Math.round(item(i).hangar * shrunk(d, i) * (d.long ? HEAVY.hangar : 1) * times(d, (x) => x.gadgets)),
    ]),
    ...d.faults.map((f): [string, number] => [`“${corner(f).fault.toLowerCase()}”`, FAULT]),
  ];
  return l.filter(([, n]) => n > 0).sort((a, b) => b[1] - a[1]);
}
const readiness = (d: Design) => Math.max(0.1, 1 - (downtime(d).reduce((t, [, n]) => t + n, 0) / 100) * times(d, (i) => i.repairs));
/** What a weapon that can't see hits. */
const BLIND: [number, number] = [0.1, 0.1];
export function stats(d: Design): Stats {
  const plain = blank(d.begun, d.long, d.tech),
    speed0 = at(LEVELS.wing, d.tech) * (d.thrust / loaded(d) / 0.5) ** 0.25;
  // The wing was drawn for the plain plane, so every pound since then makes it turn wider.
  const turn =
    Math.round(
      150 *
        (plain.weight / d.weight) ** 0.8 *
        (d.thrust / loaded(d) / 0.38) ** 0.35 *
        (1 - 0.03 * d.tech) *
        (d.long ? 0.92 : 1) *
        times(d, (i) => i.turn && (speed0 >= i.turn.over ? i.turn.fast : i.turn.slow)),
    ) / 10;
  const load =
    Math.round(
      Math.max(
        500,
        2000 * (d.long ? 1.6 : 1) * (d.thrust / 5200) ** 0.7 +
          total(d, (i) => i.load?.[d.long ? 1 : 0]) -
          Math.max(0, d.weight - plain.weight) * 0.4,
      ) / 100,
    ) * 100;
  const tw = d.thrust / loaded(d),
    gi = gunItem(d),
    g = gunOf(d),
    k = gi && !works(d, gi) ? BLIND : g.kills,
    aim = g.special ? 1 : times(d, (i) => i.aim),
    shot = (n: 0 | 1) => total(d, (i) => i.shot?.[n]);
  const speed = Math.round(at(LEVELS.wing, d.tech) * (tw / 0.5) ** 0.25);
  return {
    speed,
    climb: Math.round((60000 * tw * tw) / 100) * 100,
    radius: Math.round(((1443 * fuel(d)) / loaded(d)) * (d.engines > 1 ? 0.92 : 1) + total(d, (i) => i.miles)),
    kills: [k[0] * aim + shot(0), k[1] * aim + shot(1)],
    gun: g.name,
    turn,
    load,
    precise: Math.min(0.95, PRECISE.share * Math.min(1, PRECISE.speed / speed) * times(d, (i) => i.precise)),
    ready: readiness(d),
  };
}
const unit = (d: Design) =>
  (d.weight * at(LEVELS.pound, d.tech) + d.thrust * 11 + 24000 + d.gear) *
  times(d, (i) => i.tooling && i.tooling.build + i.tooling.change * d.retool);
export const price = (d: Design) => Math.round((unit(d) + (d.bill * 1e6) / d.plan) / 1000) * 1000;
export const blank = (begun: number, long: boolean, tech = 0): Design => {
  const T = Math.round((at(LEVELS.thrust, tech) * (long ? HEAVY.thrust : 1)) / 50) * 50,
    w = Math.round(((6700 + 0.62 * T) * (long ? 1.15 : 1)) / 10) * 10;
  return {
    name: '',
    begun,
    tech,
    gadgetry: 0,
    long,
    retool: 0,
    marks: 0,
    sold: '',
    friends: [],
    thrust: T,
    weight: w,
    frame: w + (long ? 5000 : 2500),
    fuel: Math.round(w * (long ? 0.42 : 0.28)),
    engines: 0,
    items: [],
    faults: [],
    gear: 0,
    bill: 8,
    plan: 800,
    built: 0,
    asked: [],
  };
};
/** What Congress thinks a plane of that year and size should cost: a plain one with that year's best gun and a gunsight, once there are any. */
export function expected(d: Design): number {
  const e = { ...blank(d.begun, d.long, d.tech), gadgetry: d.gadgetry };
  for (const id of [bestGun(d.begun) ?? '', ...ITEMS.filter((i) => i.expected && i.from <= d.begun).map((i) => i.id)])
    if (id) {
      e.items.push(id);
      e.weight += pounds(e, id);
      e.gear += each(e, id);
    }
  return price(e);
}
/** The most Congress will pay without complaining: so many times what it expected. It warns you first, and cuts the order if you're still over a year later. */
export const limit = (d: Design) => Math.round((expected(d) * OVER[PLANS.indexOf(d.plan)]!) / 1000) * 1000;
export const drawing = (s: State) => s.next ?? s.plane;
export const lancer = (heavy: boolean): Design => ({
  ...blank(FIRST, heavy),
  name: 'Lancer',
  ...(heavy ? { weight: 12000, frame: 17000, fuel: 4700, thrust: 6400 } : { weight: 10000, frame: 12000, fuel: 2800 }),
});
export const helps = (id: string): Need[] => item(id).helps;
/** Equipment for the fights that may be coming, besides guns. What needs something else comes after it. */
export const kit = (year: number, needs: Need[]): string[] =>
  ITEMS.filter((i) => !i.gun && !i.contest && i.from <= year && i.helps.some((n) => needs.includes(n)))
    .sort((a, b) => +!!a.needs - +!!b.needs)
    .map((i) => i.id);
/** Whether somebody's idea, or a better gun, is on this design already. A special gun does a different job, so no gun is a better one. */
export function aboard(d: Design, id: string): boolean {
  const g = BY_ID.get(id)?.gun;
  return d.items.includes(id) || (!!g && !g.special && gunOf(d).rank > g.rank);
}
export const low = (t: string) => (/^[A-Z][a-z]* by|^The /.test(t) ? t : t[0]!.toLowerCase() + t.slice(1));
/** Everything about a design that makes it a different plane to fly. */
export const shape = (d: Design) => JSON.stringify([d.weight, d.thrust, d.fuel, [...d.items].sort(), [...d.faults].sort()]);
/** The letter the next ones bought will carry. It moves on when the design has changed since the last ones. The Air Force skips I and O. */
export const mark = (d: Design) => 'ABCDEFGHJKLMNPQRSTUVWXYZ'[Math.max(0, d.sold === shape(d) ? d.marks - 1 : d.marks)]!;
export const titled = (b: { name: string; mark: string }) => `${b.name} ${b.mark}`;
/** Years of wear, once they've been in service too long. */
export const worn = (b: { used?: number }) => Math.max(0, (b.used ?? 0) - WEAR.from);
/** The share of them that can fly on a given day, now that they're this old. */
export const fitNow = (b: { ready: number; used?: number }) => Math.max(0.1, b.ready - WEAR.ready * worn(b));
/** What keeping them costs a year, in $M. */
export const keeping = (b: Batch) => ((b.n * b.keep) / 1e6) * (1 + WEAR.keep * worn(b));
/** Puts new ones in with old ones of the same version, and averages their age and upkeep. */
export function join(to: Batch, more: Batch): void {
  const n = to.n + more.n,
    mean = (f: (b: Batch) => number) => (f(to) * to.n + f(more) * more.n) / n;
  to.keep = mean((b) => b.keep);
  to.used = mean((b) => b.used ?? 0);
  to.n = n;
}
export const batch = (s: State, d = s.plane, n = s.order): Batch => ({
  ...stats(d),
  name: d.name,
  mark: mark(d),
  year: s.year,
  n,
  items: [...d.items],
  faults: [...d.faults],
  keep: price(d) / 10,
  friends: d.friends.filter((i, k, l) => d.items.includes(i) && l.indexOf(i) === k),
  d: { ...d, items: [...d.items], faults: [...d.faults] },
});
