import { describe, expect, it } from 'vitest';
import { makeBid, outcomeOf } from '../src/core/aircraft.ts';
import { BOTS, play } from '../src/core/bots.ts';
import { changeCost, decide, keyAttrs, newCampaign } from '../src/core/campaign.ts';
import { ATTRS, type Requirement, type State } from '../src/core/types.ts';
import { gapOf, viewOf } from '../src/core/view.ts';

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
    expect(play(BOTS.careful!, 7)).toEqual(play(BOTS.careful!, 7));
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

  it('limits visits and tests', () => {
    let s = newCampaign(1);
    for (const visitor of ['pilot', 'auditor', 'engineer'] as const) s = decide(s, { t: 'see', visitor, accept: true });
    expect(() => decide(s, { t: 'see', visitor: 'general', accept: true })).toThrow();
    let f = issued(1);
    f = decide(decide(f, { t: 'test', what: 'reliability' }), { t: 'test', what: 'radar' });
    expect(() => decide(f, { t: 'test', what: 'speed' })).toThrow();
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
    for (const secret of ['actual', '"cost"', 'flaw', 'overreach', '"rival"', '"efficiency"']) expect(text).not.toContain(secret);
    expect(v.report).toBeNull();
    expect(v.possibleNeeds).toHaveLength(2);
    for (const b of v.bids) expect(b.measured).toEqual({});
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
    for (const seed of seeds) for (const b of issued(seed).bids) for (const a of ATTRS) expect(b.claims[a]).toBeGreaterThanOrEqual(b.actual[a] - 1e-9);
  });

  it('makes one generation behind costly and two a disaster', () => {
    expect([0.5, 0, -1, -2].map(outcomeOf)).toEqual(['triumph', 'even', 'costly', 'disaster']);
  });
});

describe('balance', () => {
  const mean = (name: string) => {
    const gaps = Array.from({ length: 1500 }, (_, i) => {
      const s = play(BOTS[name]!, i + 1);
      return gapOf(s, s.bids.find((b) => b.contractor === s.award!.contractor)!);
    });
    return { gap: gaps.reduce((a, b) => a + b) / gaps.length, disaster: gaps.filter((g) => outcomeOf(g) === 'disaster').length / gaps.length };
  };
  it('rewards care, tempts the shrewd with favors and lets stinkers be survivable', () => {
    const rubber = mean('rubber stamp');
    const careful = mean('careful');
    expect(careful.gap).toBeGreaterThan(rubber.gap + 0.8);
    expect(careful.gap).toBeGreaterThan(mean('blind cutter').gap + 0.4);
    expect(careful.gap).toBeGreaterThan(mean('good paper, cheapest bid').gap + 0.1);
    expect(mean('shrewd').gap).toBeGreaterThan(careful.gap);
    expect(mean('shrewd').gap).toBeGreaterThan(mean('for sale').gap);
    expect(rubber.disaster).toBeGreaterThan(0.08);
    expect(rubber.disaster).toBeLessThan(0.4);
    expect(careful.disaster).toBeLessThan(0.03);
  });
});
