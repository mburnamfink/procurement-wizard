/** What a campaign is made of, and everything a player can do to it. */

/** Raise this when a change breaks old logs. */
export const RULES = 32;
/** The kinds of war. Each is a real one: NORAD, Korea, Vietnam, the German war that never came, and Malaya or Algeria. */
export type Need = 'pole' | 'dogfight' | 'long' | 'front' | 'small';
export type Who =
  | 'crandall'
  | 'thackeray'
  | 'oakes'
  | 'pruitt'
  | 'whitehouse'
  | 'okafor'
  | 'lyle'
  | 'admiral'
  | 'colonel'
  | 'stroud'
  | 'moody'
  | 'lindqvist';
export interface Design {
  name: string;
  begun: number;
  tech: number;
  /** How far gadgets had come when it was begun, in years since 1949. Research adds to it. */
  gadgetry: number;
  /** Drawn around the engine and airframe of some years before. */
  old?: boolean;
  long: boolean;
  retool: number;
  marks: number;
  sold: string;
  friends: string[];
  thrust: number;
  weight: number;
  frame: number;
  fuel: number;
  engines: number;
  items: string[];
  faults: string[];
  gear: number;
  bill: number;
  plan: number;
  built: number;
  asked: string[];
  warned?: boolean;
}
/** `turn` is degrees a second, `load` is pounds of bombs, `precise` is the share of them that hit, and `ready` is the share that can fly on a given day. */
export interface Stats {
  speed: number;
  climb: number;
  radius: number;
  kills: [number, number];
  gun: string;
  turn: number;
  load: number;
  precise: number;
  ready: number;
}
export interface Batch extends Stats {
  name: string;
  mark: string;
  year: number;
  n: number;
  items: string[];
  faults: string[];
  keep: number;
  friends: string[];
  d: Design;
  early?: boolean;
  away?: boolean;
  guard?: boolean;
  since?: number;
  /** Years in service, on average. The Guard's count for half, and an overhaul sets it back to none. */
  used?: number;
}
export interface Crisis {
  year: number;
  need: Need;
  maybe: Need[];
  place: string;
}
/** A crisis that's over: what was predicted, what came, how it went, and which half of the war that settled. `half` is what the Rival means to try, even if the player has since given it away. */
export interface Fought {
  year: number;
  place: string;
  said: Need[];
  kind: Need;
  how: 'held' | 'beaten' | 'absent';
  sent: number;
  worth: number;
  lost: number;
  shot: number;
  half: Need;
}
export interface News {
  head: string;
  body: string;
  tone?: 'good' | 'bad';
}
export type Fix = 'engine' | 'stretch' | 'corner' | `fit:${string}` | `drop:${string}` | `mend:${string}`;
export interface Row {
  of: number;
  kind: Need;
  name: string;
  n: number;
  flying: number;
  there: number;
  front: number;
  why: string[];
  speed: number;
  climb: number;
  gun: string;
  duel: number;
  worth: number;
  lost: number;
  shot: number;
}
/** `halves` is for when there's more than one fight at once: what each asked for, what they sent there, and what yours were worth. */
export interface Report {
  need: Need[];
  halves?: { kind: Need; sent: number; worth: number }[];
  rival: number;
  sent: number;
  rows: Row[];
  total: number;
  navy: number;
  lost: number;
  shot: number;
}
export type Lab = 'engines' | 'wings' | 'gadgets';
/** Assisted, the fight is gone for good. Sabotaged, it comes every time. */
export type Stance = 'assist' | 'let' | 'sabotage';
export interface State {
  seed: number;
  year: number;
  phase: 'choice' | 'desk' | 'news' | 'end';
  crises: Crisis[];
  /** The crises that are over. Each settles half of the war. */
  fought: Fought[];
  past: number;
  quiet: number;
  arrive: number[];
  early: number[];
  late: number[];
  breaks: number[];
  heard: number[];
  /** When each breakthrough would have come with no research. Congress goes by these. And how many years each lab has been paid for. */
  due: number[];
  funded: Record<Lab, number>;
  lab: Lab | null;
  /** Gadgets that research has hurried, and the year each comes now. */
  moved: Record<string, number>;
  labBill: number;
  /** Tenths of the defense budget the player holds: their income, and their score. */
  slices: number;
  /** Poachers are other services' programs that want one of the player's fights. When they turn up, whose offer is on the desk, and what was decided. */
  offers: { year: number; kind: Need }[];
  poacher: Need | null;
  stance: Partial<Record<Need, Stance>>;
  navy: number;
  carry: number;
  extra: number;
  plane: Design;
  old: Design[];
  next: Design | null;
  ready: number;
  fleet: Batch[];
  guard: Batch[];
  visitor: string | null;
  answer: string | null;
  owed: { id: string; due: number }[];
  fixed: string | null;
  corner: string;
  order: number;
  /** The depot's one job this year, what it cost in $M, and how many of the next plane are bought before it's finished. */
  refit: string | null;
  /** The old planes somebody has already warned about. */
  told: string[];
  spent: number;
  ahead: number;
  /** $M put aside this year for the plane being drawn, what's in the jar already, and what came out of it this year. */
  save: number;
  jar: number;
  saved: number;
  news: News[];
  card: { year: number; name: string; key: string; text: string }[];
  trail: { year: number; name: string; weight: number; price: number }[];
  report: Report | null;
  end: { country: string; line: string; you: string; youLine: string } | null;
}
export type Act =
  | { t: 'choose'; heavy: boolean }
  | { t: 'answer'; a: 'fit' | 'later' | 'no' | 'legs' | 'climb' }
  | { t: 'poach'; a: Stance }
  | { t: 'fix'; f: Fix }
  | { t: 'order'; n: number }
  | { t: 'scrap'; v: string; no: string[] }
  | { t: 'guard'; v: string }
  | { t: 'clean'; long: boolean; old?: boolean; items: string[] }
  | { t: 'refit'; id: string; v?: string }
  | { t: 'early'; n: number }
  | { t: 'save'; n: number }
  | { t: 'research'; lab: Lab }
  | { t: 'submit' }
  | { t: 'read' };
