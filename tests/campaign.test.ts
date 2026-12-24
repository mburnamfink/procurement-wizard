import { describe, expect, it } from 'vitest';
import { makeBid, outcomeOf } from '../src/core/aircraft.ts';
import { BOTS, play } from '../src/core/bots.ts';
import { changeCost, decide, keyAttrs, newCampaign } from '../src/core/campaign.ts';
import { ATTRS, type Requirement, type State } from '../src/core/types.ts';
import { forecast, gapOf, viewOf } from '../src/core/view.ts';

const seeds = Array.from({ length: 200 }, (_, i) => i + 1);
const only = (...lines: (typeof ATTRS)[number][]): Requirement => ({
  lines: Object.fromEntries(lines.map((a) => [a, 7])),
  costCap: null,
});
const toDesk = (seed: number) => decide(newCampaign(seed), { t: 'closeDoor' });
const issued = (seed: number): State => {
  let s = toDesk(seed);
  s = decide(s, { t: 'issue', requirement: s.wishList });
  return s.phase === 'creep' ? decide(s, { t: 'creep', accept: true }) : s;
};

describe('campaign', () => {
  it('is deterministic and never mutates the state it is given', () => {
    const s = newCampaign(7);
    const copy = structuredClone(s);
    decide(s, { t: 'see', visitor: 'senator', accept: true });
    expect(s).toEqual(copy);
    expect(play(BOTS['careful, alone']!, 7)).toEqual(play(BOTS['careful, alone']!, 7));
  });

  it('writes a six-line Wish List holding exactly two of the three Attributes that matter most', () => {
    for (const seed of seeds) {
      const s = newCampaign(seed);
      expect(Object.keys(s.wishList.lines)).toHaveLength(6);
      const key = keyAttrs(s.need).slice(0, 3);
      expect(key.filter((a) => s.wishList.lines[a] !== undefined)).toHaveLength(2);
    }
  });

  it('charges 1 Political Capital per changed line and refuses overspending', () => {
    const s = toDesk(3);
    const req = structuredClone(s.wishList);
    const [a, b] = ATTRS.filter((x) => req.lines[x] !== undefined);
    delete req.lines[a!];
    req.lines[b!] = 9;
    expect(changeCost(s.wishList, req)).toBe(2);
    expect(decide(s, { t: 'issue', requirement: req }).capital).toBe(s.capital - 2);
    expect(() => decide(s, { t: 'issue', requirement: { lines: {}, costCap: 12 } })).toThrow('Political Capital');
  });

  it('limits visits and flight tests', () => {
    let s = newCampaign(1);
    for (const visitor of ['auditor', 'engineer'] as const) s = decide(s, { t: 'see', visitor, accept: true });
    expect(() => decide(s, { t: 'see', visitor: 'general', accept: true })).toThrow();
    const f = issued(1);
    const [first, second] = f.bids.map((b) => b.contractor);
    const flown = decide(f, { t: 'fly', contractor: first! });
    expect(viewOf(flown).bids[0]!.flight).not.toBeNull();
    expect(() => decide(flown, { t: 'fly', contractor: second! })).toThrow();
  });

  it('always gives a promised company the chance to bid', () => {
    for (const seed of seeds) {
      let s = decide(newCampaign(seed), { t: 'see', visitor: 'senator', accept: true });
      s = decide(decide(s, { t: 'closeDoor' }), { t: 'issue', requirement: s.wishList });
      if (s.phase === 'creep') s = decide(s, { t: 'creep', accept: true });
      expect(s.bids.map((b) => b.contractor)).toContain(s.offers.senatorFirm);
      expect(s.bids).toHaveLength(4);
    }
  });

  it('punishes broken promises', () => {
    let s = decide(newCampaign(5), { t: 'see', visitor: 'senator', accept: true });
    s = decide(decide(s, { t: 'closeDoor' }), { t: 'issue', requirement: s.wishList });
    if (s.phase === 'creep') s = decide(s, { t: 'creep', accept: true });
    const other = s.bids.find((b) => b.compliant && b.contractor !== s.offers.senatorFirm)!;
    expect(decide(s, { t: 'award', contractor: other.contractor }).standing.congress).toBe(1);
  });
});

describe('view', () => {
  it('hides the truth until the report', () => {
    const v = viewOf(issued(2));
    const text = JSON.stringify(v);
    for (const secret of ['actual', '"cost"', '"flaw"', 'overreach', '"rival"', '"efficiency"']) expect(text).not.toContain(secret);
    expect(v.report).toBeNull();
    for (const b of v.bids) expect(b.flight).toBeNull();
  });

  it('gives staff estimates that contain the truth, unless there is a Flaw', () => {
    for (const seed of seeds) {
      const s = issued(seed);
      for (const b of viewOf(s).bids) {
        const real = s.bids.find((x) => x.contractor === b.contractor)!;
        for (const a of ATTRS) {
          expect(real.actual[a]).toBeGreaterThanOrEqual(b.staff.lines[a][0] - 1e-9);
          expect(real.actual[a]).toBeLessThanOrEqual(b.staff.lines[a][1] + 1e-9);
        }
        if (real.flaw) continue;
        const gap = gapOf({ ...s, rival: 0 }, real);
        expect(gap).toBeGreaterThanOrEqual(b.staff.gap[0] - 1e-9);
        expect(gap).toBeLessThanOrEqual(b.staff.gap[1] + 1e-9);
      }
    }
  });

  it('sharpens the estimates after an audit', () => {
    const width = (s: State) => forecast(s, s.wishList).reduce((sum, f) => sum + f.gap[1] - f.gap[0], 0);
    for (const seed of seeds) {
      const s = newCampaign(seed);
      expect(width(decide(s, { t: 'see', visitor: 'auditor', accept: true }))).toBeLessThan(width(s));
    }
  });

  it('always explains the result', () => {
    for (const seed of seeds) expect(viewOf(play(BOTS['rubber stamp']!, seed)).report!.causes.length).toBeGreaterThan(0);
  });
});

describe('aircraft', () => {
  it('gets worse and dearer when more is demanded', () => {
    let worse = 0;
    for (const seed of seeds) {
      const c = newCampaign(seed).contractors[0]!;
      const modest = makeBid(seed, c, only('maxG', 'climb'));
      const greedy = makeBid(seed, c, only(...ATTRS));
      expect(greedy.cost).toBeGreaterThan(modest.cost);
      if (greedy.reliability < modest.reliability) worse++;
    }
    expect(worse).toBeGreaterThan(190);
  });

  it('claims never fall below the truth', () => {
    for (const seed of seeds) for (const b of issued(seed).bids) for (const a of ATTRS) if (b.claims[a] !== undefined) expect(b.claims[a]).toBeGreaterThanOrEqual(b.actual[a] - 1e-9);
  });

  it('makes one generation behind costly and two a disaster', () => {
    expect([0.5, 0, -1, -2].map(outcomeOf)).toEqual(['triumph', 'even', 'costly', 'disaster']);
  });
});
