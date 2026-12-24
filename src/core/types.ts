export const ATTRS = ['speed', 'climb', 'ceiling', 'range', 'maxG', 'payload', 'radar', 'nav'] as const;
export type Attr = (typeof ATTRS)[number];
export type Levels = Record<Attr, number>;
/** Anything that can be measured on an aircraft. */
export type Testable = Attr | 'reliability';

export type Weights = Partial<Record<Attr, number>>;
export type StageName = 'reach' | 'fight' | 'survive';

/** The Conflict that is coming. Hidden from the player until the report. */
export interface Need {
  id: string;
  name: string;
  stages: Record<StageName, Weights>;
  /** What Major Okafor says about it. */
  hint: string;
  /** Ambiguous press coverage. */
  headline: string;
  /** Opening line of the After-Action Report. */
  story: string;
}

export interface Contractor {
  id: string;
  name: string;
  character: string;
  strengths: Levels;
  cash: number;
  efficiency: number;
  appetite: number;
  salesmanship: number;
}

/** A missing line is a Blank Line. */
export interface Requirement {
  lines: Partial<Levels>;
  costCap: number | null;
}

export interface Bid {
  contractor: string;
  /** The brochure. Covers only demanded lines. */
  claims: Partial<Levels>;
  price: number;
  compliant: boolean;
  /** Everything below is hidden until the report. */
  actual: Levels;
  reliability: number;
  flaw: boolean;
  cost: number;
  investment: number;
  capacity: number;
  overreach: number;
}

export type VisitorId = 'senator' | 'salesman' | 'auditor' | 'engineer' | 'general';

export type Obligation =
  | { kind: 'award'; to: string; from: string }
  | { kind: 'keep'; line: Attr; from: string };

export type Phase = 'visitors' | 'requirement' | 'creep' | 'flyoff' | 'report';

export interface State {
  seed: number;
  year: number;
  phase: Phase;
  need: Need;
  /** How far the Rival's fighter differs from what intelligence expects, in generations. Hidden. */
  rival: number;
  contractors: Contractor[];
  wishList: Requirement;
  requirement: Requirement;
  capital: number;
  standing: { services: number; congress: number };
  paperTrail: string[];
  obligations: Obligation[];
  /** Things the player has been told. */
  notes: string[];
  audited: boolean;
  /** Bidders scared off by the hunting weekend. */
  scared: number;
  met: { id: VisitorId; accepted: boolean }[];
  offers: { senatorFirm: string; salesFirm: string; petLine: Attr };
  creep: { line: Attr; level: number; accepted: boolean | null } | null;
  bids: Bid[];
  /** Contractors whose aircraft have been flight-tested. */
  flown: string[];
  testsLeft: number;
  award: { contractor: string; waiver: boolean } | null;
}

export type Decision =
  | { t: 'see'; visitor: VisitorId; accept: boolean }
  | { t: 'closeDoor' }
  | { t: 'issue'; requirement: Requirement }
  | { t: 'creep'; accept: boolean }
  | { t: 'fly'; contractor: string }
  | { t: 'award'; contractor: string };
