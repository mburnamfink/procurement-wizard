/** The five kinds of war, how big each fight is, and what the Rival flies. */
import type { Need } from '../rules/types.ts';
import { FIRST } from './economy.ts';

/** Where each is fought, and what it asks for. */
export const NEED: Record<Need, { where: string; ask: string }> = {
  pole: { where: 'as a bomber interception', ask: 'needs climb and radar' },
  dogfight: { where: 'as one big dogfight', ask: 'needs turning and speed' },
  long: { where: 'a long way from home', ask: 'needs range, and a load to drop' },
  front: { where: 'along a crowded front', ask: 'needs bombs that hit, and planes that can take one' },
  small: { where: 'as a small war that won’t end', ask: 'needs planes that fly every day, and bombs that hit' },
};
/** Each one's name in the middle of a sentence. */
export const FIGHT: Record<Need, string> = {
  pole: 'intercepting bombers',
  dogfight: 'the dogfight',
  long: 'the long way',
  front: 'the crowded front',
  small: 'the small war',
};
/** Each one as a thing, after "a" or "the". */
export const NOUN: Record<Need, string> = {
  pole: 'bomber interception',
  dogfight: 'dogfight',
  long: 'long-distance fight',
  front: 'crowded front',
  small: 'small war',
};

/** The chance of a crisis in each quiet year, in 100. It starts again after each one. */
export const ODDS = [10, 25, 45, 70, 100];
/** Where the two crises and the war are fought. */
export const PLACES = ['the Eastern corridor', 'the Gulf', 'the front'] as const;

/** The Rival is building too, so a later war is a bigger one, and so is a later crisis: planes in the first year it could come, and more for each year after. */
export const WAR = [820, 50] as const,
  CRISES = [
    [150, 40],
    [260, 60],
  ] as const;
/** Next to the usual fight, a claimed one is a quarter of the size. If it was coming anyway, it's a quarter bigger.
 *  Give half of the war away, and half of the planes that would have come to it go to the other half. */
export const EXTRA = 0.25,
  MOVE = 0.5;
/** How the war goes: match them and you win, manage half and nobody does. */
export const HALF = 0.5;

/** The Rival's planes. Each arrives in `from`, or a year either side. */
export const RIVALS: { name: string; from?: number; speed: number; climb: number; kills: number; turn: number }[] = [
  { name: 'Sickle', speed: 670, climb: 10100, kills: 1, turn: 15 },
  { name: 'Scythe', from: 1952, speed: 685, climb: 12800, kills: 1, turn: 16 },
  { name: 'Thresher', from: 1955, speed: 900, climb: 35000, kills: 1.2, turn: 16 },
  { name: 'Harvester', from: 1959, speed: 1350, climb: 36000, kills: 1.2, turn: 15 },
];

/** Slower than this share of an enemy plane's speed, and yours never gets to fight it. It's worth nothing against that plane, and is shot down. */
export const TALL = 0.6;
/** How far away the Long Way is, in miles. */
export const FAR = 450;
/** Bombers get higher and faster every year. */
export const climbNeeded = (year: number) => {
  const y = year - FIRST;
  return Math.min(36000, 10000 + 1000 * y + 140 * y * y);
};
/** What a load worth sending weighs. */
export const loadNeeded = (year: number) => 2000 + 400 * (year - FIRST);
/** The share of bombs that hit from a plane doing `speed` mph, which is about what a Lancer does. A faster one goes past before anybody has seen the target. */
export const PRECISE = { share: 0.3, speed: 680 };
/** The load that's plenty for a small war, in pounds. */
export const SMALL_LOAD = 2000;
/** Keeps the five wars about as hard as each other. Bombers don't shoot back much, and a crowded front is crowded for you too. */
export const EVEN: Record<Need, number> = { pole: 2.3, dogfight: 0.88, long: 1.6, front: 0.9, small: 0.9 };
/** A plane in the front line that's worth less than this against one of theirs is a death trap. Losing enough of them costs a slice. */
export const TRAP = 0.25;
