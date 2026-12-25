export const MISSIONS = ['fighter', 'defense', 'bomber', 'close', 'naval', 'lift'] as const;
export type Mission = (typeof MISSIONS)[number];

export const BLOCS = ['thackeray', 'oakes', 'pruitt', 'crandall', 'whitehouse'] as const;
export type Bloc = (typeof BLOCS)[number];
export type PersonId = Bloc | 'whitlock' | 'okafor' | 'lyle' | 'admiral';

export type Firm = 'meridian' | 'stratton' | 'halvorsen';
export type Tech = 'proven' | 'new' | 'icbm' | 'atomic';
export const STAGES = ['study', 'prototype', 'development'] as const;
export type StageId = (typeof STAGES)[number];

/** What a drawing needs to know. Every field comes from a decision or a design. */
export interface Look {
  shape: 'jet' | 'delta' | 'big' | 'prop' | 'bigprop' | 'icbm';
  gun: 'none' | 'internal' | 'pod';
  hook: boolean;
  tanks: boolean;
  hump: boolean;
  rockets: boolean;
  nose: 0 | 1 | 2;
}

export interface Line {
  year: number;
  text: string;
}

export interface Program {
  id: string;
  name: string;
  mission: Mission;
  tech: Tech;
  gen: number;
  firm: Firm;
  stage: StageId;
  /** 0, or 0.5 after one Cycle of slow funding. */
  progress: number;
  from: number;
  rushed: boolean;
  /** Signed when development starts. */
  contract: 'fixed' | 'plus' | null;
  /** Stages at which this Program has already had its question. */
  quizzed: StageId[];
  /** Late now, and has it ever been late. A Program is late at most once. */
  late: boolean;
  delayed: boolean;
  /** Paying two companies for prototypes. */
  fly: boolean;
  /** The second company's aircraft, waiting for the player's choice. */
  other: { firm: Firm; mult: number; bias: number } | null;
  /** A Fly-off was held, so its results are known. */
  flown: boolean;
  /** Squadrons ordered before it was finished. */
  pre: number;
  /** Hidden: true cost against the first estimate, and quality against the brochure. */
  mult: number;
  bias: number;
  /** Changes made by the player's answers. */
  mods: { q: number; unit: number; room: number };
  asked: string[];
  audited: boolean;
  spent: number;
  look: Look;
  history: Line[];
}

export interface AircraftType {
  id: string;
  name: string;
  mission: Mission;
  firm: Firm;
  gen: number;
  q: number;
  squadrons: number;
  /** Price of one Squadron, in billions. */
  unit: number;
  room: number;
  service: number;
  from: number;
  /** Whether the factory can still build it. 'gone' can't be reopened. */
  line: 'open' | 'closed' | 'gone';
  /** The company says it could be better, if you stop ordering for a Cycle. */
  offer: { cost: number; q: number } | null;
  since: number;
  retired: number | null;
  proven: boolean;
  look: Look;
  history: Line[];
}

/** A finished story: a killed Program. Types in service carry their own. */
export interface DeadProgram {
  name: string;
  mission: Mission;
  look: Look;
  from: number;
  to: number;
  spent: number;
  history: Line[];
}

export type Funding = 'fund' | 'slow' | 'hold' | 'kill';
export interface Start {
  mission: Mission;
  tech: Tech;
  rush: boolean;
}
export interface Plan {
  ops: 'full' | 'thin';
  programs: Record<string, Funding>;
  contracts: Record<string, 'fixed' | 'plus'>;
  answers: Record<string, 0 | 1>;
  buys: Record<string, number>;
  /** Squadrons ordered before the aircraft is finished, by Program. */
  pre: Record<string, number>;
  flyoffs: string[];
  picks: Record<string, 0 | 1>;
  improve: string[];
  /** Doctrine to reverse, by question. */
  reverse: string | null;
  refits: string[];
  retire: string[];
  starts: Start[];
  research: boolean;
  show: { kind: 'quiet' | 'boast' | 'reveal'; mission: Mission | null };
}

export interface Promise_ {
  to: Bloc;
  due: number;
  mission: Mission;
}

export interface News {
  kind: 'lead' | 'plane' | 'world' | 'trouble' | 'small';
  head: string;
  body: string;
}

export type Outcome = 'triumph' | 'held' | 'costly' | 'disaster';
export interface Battle {
  place: string;
  missions: { mission: Mission; gap: number; types: string }[];
  outcome: Outcome;
  causes: string[];
  lost: number;
}

export type EndKind = 'survived' | 'defeat' | 'fired' | 'convicted' | 'nuclear';

export interface State {
  seed: number;
  /** Cycle, from 0. The year is 1947 + 2t. */
  t: number;
  phase: 'paper' | 'event' | 'desk' | 'end';
  trust: number;
  trail: { year: number; text: string; weight: number }[];
  tension: number;
  extra: number;
  nextExtra: number;
  sota: number;
  researched: number;
  ready: number;
  strainLater: number[];
  types: AircraftType[];
  programs: Program[];
  dead: DeadProgram[];
  lastFunded: Record<Mission, number>;
  known: { supersonic: number; missiles: number; icbm: number };
  theatres: string[];
  rival: { q: Record<Mission, number>; n: Record<Mission, number>; believes: Record<Mission, number> };
  boasts: number;
  /** Compromises already settled, by question. */
  doctrine: Record<string, { pick: 0 | 1; year: number; plane: string }>;
  /** What the Rival is showing off this Cycle. `known` once you've learned the truth. */
  parade: { mission: Mission; real: boolean; known: boolean } | null;
  parades: number;
  reserves: string | null;
  /** Every loss of Trust and rise in Tension that a decision caused. */
  blame: { kind: 'trust' | 'tension'; year: number; by: number; text: string }[];
  keepLines: boolean;
  believed: boolean;
  own: Line[];
  strained: { program: string; firm: Firm } | null;
  inflation: boolean;
  corridor: string[];
  seen: string[];
  room: { scene: string; door: boolean; done: boolean; back: boolean } | null;
  doors: number;
  used: string[];
  votesSold: Bloc[];
  owed: PersonId[];
  /** Someone you went back to will take one of next Cycle's closed doors. */
  collecting: PersonId | null;
  factory: boolean;
  promises: Promise_[];
  bitter: Partial<Record<Bloc, number>>;
  revealed: Partial<Record<Mission, number>>;
  toldBelief: number;
  event: string | null;
  eventFacts: Record<string, string | number>;
  warDone: boolean;
  blowback: { due: number; mission: Mission; how: 'captured' | 'turned'; name: string; year: number } | null;
  lesson: { mission: Mission; until: number } | null;
  hearings: number;
  news: News[];
  crises: number;
  battles: Battle[];
  end: { kind: EndKind; head: string; body: string } | null;
}

export type Decision =
  | { t: 'read' }
  | { t: 'event'; choice: number }
  | { t: 'call'; scene: string }
  | { t: 'door' }
  | { t: 'deal'; accept: boolean }
  | { t: 'dismiss' }
  | { t: 'submit'; plan: Plan };
