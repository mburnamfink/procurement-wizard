/** The rules of one Program: `newCampaign` and `decide`. Pure and deterministic. */
import { CONTRACTORS } from '../content/contractors.ts';
import { NEEDS } from '../content/needs.ts';
import { fit, makeBid } from './aircraft.ts';
import { between, intBetween, pick, shuffled, stream } from './rng.ts';
import { ATTRS, type Attr, type Contractor, type Decision, type Need, type Requirement, type State, type VisitorId } from './types.ts';

export const START_CAPITAL = 4;
export const START_TESTS = 1;
export const VISITS = 2;
export const BIDDERS = 4;
export const VISITORS: VisitorId[] = ['senator', 'salesman', 'auditor', 'engineer', 'general'];

/** The Attributes a Need rewards most, best first. */
export function keyAttrs(need: Need): Attr[] {
  const total = (a: Attr) => Object.values(need.stages).reduce((sum, w) => sum + (w[a] ?? 0), 0);
  return ATTRS.filter((a) => total(a) > 0).sort((a, b) => total(b) - total(a));
}

export function newCampaign(seed: number): State {
  const r = stream(seed, 'setup');
  const need = pick(r, NEEDS);
  const contractors = CONTRACTORS.map((c) => ({
    ...c,
    strengths: Object.fromEntries(
      ATTRS.map((a) => [a, Math.max(1, Math.min(6, c.strengths[a] + between(r, -0.7, 0.7)))]),
    ) as State['contractors'][number]['strengths'],
    cash: c.cash * between(r, 0.75, 1.25),
    efficiency: c.efficiency * between(r, 0.9, 1.1),
  }));
  // The Service remembers the last war: it asks for two of the three things that will matter, and four that won't.
  const key = shuffled(r, keyAttrs(need).slice(0, 3));
  const rest = shuffled(r, ATTRS.filter((a) => !key.includes(a)));
  const wanted = [...key.slice(0, 2), ...rest.slice(0, 4)];
  // The senator backs a company with a plausible case, not a random one.
  const ideal: Requirement = { lines: Object.fromEntries(key.map((a) => [a, 7])), costCap: null };
  const plausible = [...contractors].sort((a, b) => fit(b, ideal) - fit(a, ideal)).slice(0, 3);
  const wishList: Requirement = { lines: {}, costCap: null };
  for (const a of ATTRS) if (wanted.includes(a)) wishList.lines[a] = intBetween(r, 6, 8);
  return {
    seed,
    year: 1951,
    phase: 'visitors',
    need,
    rival: between(stream(seed, 'rival'), -0.25, 0.25),
    contractors,
    wishList,
    requirement: structuredClone(wishList),
    capital: START_CAPITAL,
    standing: { services: 3, congress: 3 },
    paperTrail: [],
    obligations: [],
    notes: [],
    audited: false,
    scared: 0,
    met: [],
    offers: {
      senatorFirm: pick(r, plausible).id,
      salesFirm: pick(r, ['amalgamated', 'meridian', 'stratton']),
      petLine: rest[0]!,
    },
    creep: null,
    bids: [],
    flown: [],
    testsLeft: START_TESTS,
    award: null,
  };
}

/** Each line that differs from the Wish List costs 1, and so does a Cost Cap. */
export function changeCost(wish: Requirement, req: Requirement): number {
  return ATTRS.filter((a) => wish.lines[a] !== req.lines[a]).length + (req.costCap === wish.costCap ? 0 : 1);
}

function illegal(why: string): never {
  throw new Error(`Illegal decision: ${why}`);
}

export function decide(before: State, d: Decision): State {
  const s = structuredClone(before);
  switch (d.t) {
    case 'see': {
      if (s.phase !== 'visitors') illegal('no visitors now');
      if (s.met.length >= VISITS || s.met.some((m) => m.id === d.visitor)) illegal('cannot see that visitor');
      s.met.push({ id: d.visitor, accepted: d.accept });
      if (d.accept) receive(s, d.visitor);
      break;
    }
    case 'closeDoor':
      if (s.phase !== 'visitors') illegal('the door is already closed');
      s.phase = 'requirement';
      break;
    case 'issue': {
      if (s.phase !== 'requirement') illegal('no Requirement to issue');
      for (const v of Object.values(d.requirement.lines))
        if (!Number.isInteger(v) || v < 1 || v > 10) illegal('lines run from 1 to 10');
      const cost = changeCost(s.wishList, d.requirement);
      if (cost > s.capital) illegal('not enough Political Capital');
      s.capital -= cost;
      s.requirement = structuredClone(d.requirement);
      for (const o of s.obligations)
        if (o.kind === 'keep' && s.requirement.lines[o.line] !== s.wishList.lines[o.line]) {
          s.standing.services -= 2;
          s.notes.push('You broke your word to General Thackeray.');
        }
      const r = stream(s.seed, 'creep');
      const blanks = shuffled(r, ATTRS.filter((a) => s.requirement.lines[a] === undefined));
      if (blanks.length && r() < 0.4) {
        s.creep = { line: blanks[0]!, level: intBetween(r, 6, 8), accepted: null };
        s.phase = 'creep';
      } else openBids(s);
      break;
    }
    case 'creep': {
      if (s.phase !== 'creep' || !s.creep) illegal('nothing to answer');
      s.creep!.accepted = d.accept;
      if (d.accept) s.requirement.lines[s.creep!.line] = s.creep!.level;
      else if (s.capital > 0) s.capital--;
      else s.standing.services--;
      openBids(s);
      break;
    }
    case 'fly':
      if (s.phase !== 'flyoff') illegal('no Fly-off');
      if (s.testsLeft < 1 || s.flown.includes(d.contractor) || !s.bids.some((b) => b.contractor === d.contractor))
        illegal('cannot fly that aircraft');
      s.testsLeft--;
      s.flown.push(d.contractor);
      break;
    case 'award': {
      if (s.phase !== 'flyoff') illegal('no Fly-off');
      const bid = s.bids.find((b) => b.contractor === d.contractor) ?? illegal('they did not bid');
      if (!bid.compliant) {
        if (s.capital > 0) s.capital--;
        else s.standing.congress--;
      }
      s.award = { contractor: d.contractor, waiver: !bid.compliant };
      for (const o of s.obligations)
        if (o.kind === 'award' && o.to !== d.contractor) {
          s.standing.congress -= 2;
          s.notes.push('You broke your word to Senator Crandall.');
        }
      s.phase = 'report';
      break;
    }
  }
  return s;
}

/** Who will bid on this Requirement, keenest first. */
export function biddersFor(s: State, req: Requirement): Contractor[] {
  // Companies with a promise, or a friend at the lodge, always turn up.
  const sure = (id: string) =>
    s.obligations.some((o) => o.kind === 'award' && o.to === id) || (s.scared > 0 && s.offers.salesFirm === id);
  const eagerness = (c: Contractor) => (sure(c.id) ? 1000 : 0) + fit(c, req) * Math.sqrt(c.cash);
  return [...s.contractors].sort((a, b) => eagerness(b) - eagerness(a)).slice(0, BIDDERS - s.scared);
}

function openBids(s: State) {
  s.bids = biddersFor(s, s.requirement).map((c) => makeBid(s.seed, c, s.requirement));
  // If nobody complies, everyone is admitted rather than admitting the Requirement was impossible.
  if (!s.bids.some((b) => b.compliant)) {
    s.notes.push('No Bid met the Requirement, so every Bid was admitted.');
    for (const b of s.bids) b.compliant = true;
  }
  s.phase = 'flyoff';
}

function receive(s: State, v: VisitorId) {
  switch (v) {
    case 'senator':
      s.capital += 2;
      s.obligations.push({ kind: 'award', to: s.offers.senatorFirm, from: 'Senator Crandall' });
      s.paperTrail.push('Discussed a live contract with Senator Crandall in private.');
      break;
    case 'salesman':
      s.capital += 1;
      s.scared = 1;
      s.paperTrail.push('Accepted a hunting weekend from a bidder.');
      break;
    case 'general':
      s.capital += 2;
      s.obligations.push({ kind: 'keep', line: s.offers.petLine, from: 'General Thackeray' });
      break;
    case 'engineer':
      s.testsLeft += 1;
      break;
    case 'auditor':
      s.audited = true;
      break;
  }
}
