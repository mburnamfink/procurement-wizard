/** What's coming: which fights, how many the Rival sends, and what it flies. */
import { FIRST } from '../content/economy.ts';
import { CRISES, EXTRA, MOVE, ODDS, RIVALS, WAR } from '../content/wars.ts';
import { some } from './plane.ts';
import type { Need, Stance, State } from './types.ts';

const ALL: Need[] = ['pole', 'dogfight', 'long', 'front', 'small'];

// ---- Numbers

export const odds = (s: State) => ODDS[Math.min(s.quiet, 4)]!;
const basic = (s: State, year: number) =>
  s.past === 2 ? WAR[0] + WAR[1] * Math.max(0, year - 1953) : CRISES[s.past]![0] + CRISES[s.past]![1] * Math.max(0, year - FIRST - s.past);
const stood = (s: State, how: Stance) => (Object.keys(s.stance) as Need[]).filter((k) => s.stance[k] === how);
/** Fights somebody else handles now, and fights the player has claimed, which come every time. */
export const gone = (s: State) => stood(s, 'assist'),
  sworn = (s: State) => stood(s, 'sabotage');
/** What the Rival does with a crisis's half of the war. What beat the player, it does again. If it was held, it tries the other thing that was predicted.
 *  If the player has given that away, there's nothing left to try, and that half never comes. */
export const vote = (s: State, held: boolean): Need => {
  const pair = s.crises[s.past]!.maybe,
    came = crisis(s).need;
  return held ? (pair.find((n) => n !== came && gone(s).includes(n)) ?? pair.find((n) => n !== came)!) : came;
};
/** The halves of the war that are settled so far, without any the player has given away. */
export const halves = (s: State): Need[] => [...new Set(s.fought.map((f) => f.half).filter((n) => !gone(s).includes(n)))];
const spared = (s: State) => isWar(s) && s.crises[2]!.maybe.some((n) => gone(s).includes(n));
export const sentIn = (s: State, year: number) =>
  Math.round(basic(s, year) * ((spared(s) ? (1 + MOVE) / 2 : 1) + sworn(s).length * EXTRA * (isWar(s) ? 0.5 : 1)));
/** If everything that might have come next has been given away, the Rival brings a kind that's still the player's. The seed decides which. */
const instead = (s: State): Need => {
  const i = (s.seed + s.past) % ALL.length;
  return [...ALL.slice(i), ...ALL.slice(0, i)].find((n) => !gone(s).includes(n))!;
};
export const crisis = (s: State) => {
  const c = s.crises[s.past]!,
    mine = [...new Set(c.maybe)].filter((n) => !gone(s).includes(n)),
    left = mine.length ? mine : [instead(s)];
  return { ...c, maybe: left, need: gone(s).includes(c.need) ? left[0]! : c.need, sent: sentIn(s, s.year) };
};
/** Everything that would have to be won at once, and how many the Rival sends to each. A crisis is one usual fight, and the war is two. */
export function fronts(s: State, kinds: Need[], year = s.year): { kind: Need; sent: number }[] {
  const each = spared(s) ? (basic(s, year) / 2) * (1 + MOVE) : basic(s, year) / kinds.length,
    l = kinds.map((kind) => ({ kind, sent: each })),
    more = (isWar(s) ? basic(s, year) / 2 : basic(s, year)) * EXTRA;
  for (const k of sworn(s)) {
    const x = l.find((y) => y.kind === k);
    if (x) x.sent += more;
    else l.push({ kind: k, sent: more });
  }
  return l;
}
/** What might come next, each as the kinds it would be: one or the other for a crisis, and both for the war. */
export const sets = (s: State): Need[][] => (isWar(s) ? [maybe(s)] : maybe(s).map((n) => [n]));
/** Every kind of fight worth building for: those that may come next, and those that always do. */
export const kinds = (s: State): Need[] => [...new Set([...maybe(s), ...sworn(s)])];
export const isWar = (s: State) => s.past === 2;
export const maybe = (s: State): Need[] => crisis(s).maybe;
/** The Rival has to build its new planes too: a third of what it sends the first year, two thirds the next, then all of it.
 *  So 1.33 means one in three is a RIVALS[2] and the rest are RIVALS[1]. */
const level = (arrive: number[], year: number) => Math.round(arrive.reduce((t, y) => t + Math.max(0, Math.min(3, year - y + 1)), 0)) / 3;
export const rival = (s: State) => level(s.arrive, s.year);
export const parts = (r: number): [number, number] => {
  const i = Math.min(RIVALS.length - 1, Math.floor(r + 0.01));
  return [i, i >= RIVALS.length - 1 ? 0 : Math.max(0, r - i)];
};
/** Which planes they'd send, and how many of each. */
export function sends(r: number, n: number): { name: string; n: number }[] {
  const [i, f] = parts(r),
    k = Math.round(n * f);
  return [{ name: RIVALS[i]!.name, n: n - k }, ...(k ? [{ name: RIVALS[i + 1]!.name, n: k }] : [])];
}
export const listed = (r: number, n: number) =>
  sends(r, n)
    .map((x) => `${x.n} ${x.name}s`)
    .join(' and ');
/** Their average plane. */
export function foe(r: number): { speed: number; climb: number; turn: number } {
  const [i, f] = parts(r),
    a = RIVALS[i]!,
    b = RIVALS[i + 1] ?? a;
  return { speed: a.speed + (b.speed - a.speed) * f, climb: a.climb + (b.climb - a.climb) * f, turn: a.turn + (b.turn - a.turn) * f };
}
/** The oldest and newest plane the Rival could have in a given year. */
export const guessAt = (s: State, year: number): [number, number] => [level(s.late, year), level(s.early, year)];
export const guess = (s: State): [number, number] =>
  s.fleet.some((b) => some(b, (i) => i.spies)) ? [rival(s), rival(s)] : guessAt(s, s.year);
