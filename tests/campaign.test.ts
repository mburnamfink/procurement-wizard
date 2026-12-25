import { describe, expect, it } from 'vitest';
import { SCENES } from '../src/content/people.ts';
import { MISSION, QUESTIONS } from '../src/content/world.ts';
import { afterDeal, assess, questions, settled } from '../src/core/assess.ts';
import { BOTS, play, stumble } from '../src/core/bots.ts';
import { decide, newCampaign } from '../src/core/campaign.ts';
import { emptyPlan, gapIn, programQuality } from '../src/core/rules.ts';
import { MISSIONS, type State } from '../src/core/types.ts';
import { viewOf } from '../src/core/view.ts';

const seeds = (n: number) => Array.from({ length: n }, (_, i) => i + 1);
const toDesk = (seed: number): State => decide(newCampaign(seed), { t: 'read' });
/** Every state a careful campaign passes through. */
function states(seed: number): State[] {
  const out: State[] = [];
  let s = newCampaign(seed);
  while (!s.end) {
    out.push(s);
    if (s.phase === 'paper') s = decide(s, { t: 'read' });
    else if (s.phase === 'event') s = decide(s, { t: 'event', choice: 0 });
    else {
      const p = emptyPlan(s);
      for (const x of viewOf(s).missions.flatMap((m) => m.programs)) { p.answers[x.id] = 0; p.picks[x.id] = 1; if (x.stage === 'prototype') p.flyoffs.push(x.id); }
      if (s.t % 2 === 0) p.starts.push({ mission: MISSIONS[(seed + s.t) % 6]!, tech: 'proven', rush: false });
      if (assess(s, p).left < 0) for (const x of s.programs) p.programs[x.id] = 'kill';
      if (assess(s, p).left < 0) p.starts = [];
      s = decide(s, { t: 'submit', plan: p });
    }
  }
  return out;
}

describe('campaign', () => {
  it('is deterministic and never mutates the state it is given', () => {
    const s = toDesk(7);
    const copy = structuredClone(s);
    decide(s, { t: 'submit', plan: { ...emptyPlan(s), answers: { [s.programs[0]!.id]: 0 } } });
    expect(s).toEqual(copy);
    expect(play(BOTS['careful']!, 7)).toEqual(play(BOTS['careful']!, 7));
  });

  it('survives random play and always ends', () => {
    for (const seed of seeds(150)) expect(stumble(seed).end, `seed ${seed}`).not.toBeNull();
  }, 30_000);

  it('refuses to overspend, and stalls programs when a budget fails', () => {
    const s = toDesk(3);
    const p = emptyPlan(s);
    p.answers[s.programs[0]!.id] = 0;
    for (const x of s.types) p.buys[x.id] = 6;
    expect(() => decide(s, { t: 'submit', plan: p })).toThrow('over');
    for (const seed of seeds(40)) {
      const t = toDesk(seed);
      const none = emptyPlan(t);
      none.programs[t.programs[0]!.id] = 'kill';
      if (assess(t, none).yes >= 3) continue;
      const after = decide(t, { t: 'submit', plan: none });
      expect(after.programs).toHaveLength(1);
      expect(after.programs[0]!.stage).toBe('development');
    }
  });
});

/** Paths of every number that isn't finite. */
const broken = (x: unknown, path = ''): string[] =>
  typeof x === 'number' ? (Number.isFinite(x) ? [] : [path]) : x && typeof x === 'object' ? Object.entries(x).flatMap(([k, v]) => broken(v, `${path}.${k}`)) : [];

it('keeps every number finite, including when a new plane enters service', () => {
  let entered = 0;
  for (const seed of seeds(30)) {
    for (const s of states(seed)) { entered += s.types.filter((x) => x.gen > 0).length; expect(broken(s), `seed ${seed}, ${s.t}`).toEqual([]); }
    expect(broken(stumble(seed)), `random seed ${seed}`).toEqual([]);
    expect(broken(play(BOTS['careful, rushes']!, seed))).toEqual([]);
  }
  expect(entered).toBeGreaterThan(20);
}, 30_000);

describe('the corridor', () => {
  const visit = (s: State, id: string) => decide(s, { t: 'call', scene: id });
  it('allows two closed doors, and free talk with everyone', () => {
    let s = toDesk(2);
    for (const id of s.corridor.slice(0, 2)) s = decide(decide(decide(visit(s, id), { t: 'door' }), { t: 'deal', accept: false }), { t: 'dismiss' });
    s = visit(s, s.corridor[2]!);
    expect(() => decide(s, { t: 'door' })).toThrow();
  });

  it('charges more for going back, and the favor is collected', () => {
    let s = toDesk(5);
    const id = s.corridor[0]!;
    s = decide(visit(s, id), { t: 'dismiss' });
    const fresh = viewOf(decide(visit(toDesk(5), id), { t: 'door' })).room!;
    s = decide(visit(s, id), { t: 'door' });
    const late = viewOf(s).room!;
    expect(late.spend).toBeGreaterThan(fresh.spend);
    s = decide(decide(s, { t: 'deal', accept: true }), { t: 'dismiss' });
    const p = emptyPlan(s);
    for (const x of s.programs) p.programs[x.id] = 'kill';
    s = decide(s, { t: 'submit', plan: p });
    if (!s.end) expect(s.doors).toBe(1);
  });
});

describe('view', () => {
  it('never shows hidden numbers', () => {
    for (const s of states(4)) {
      const text = JSON.stringify(viewOf(s));
      for (const secret of ['"mult"', '"bias"', '"rival"', '"believes"', '"inflation"', '"known"']) expect(text).not.toContain(secret);
    }
  });

  it('gives estimates that contain the truth', () => {
    for (const seed of seeds(30)) for (const s of states(seed)) for (const m of viewOf(s).missions) {
      const g = gapIn(s, m.mission);
      expect(g).toBeGreaterThanOrEqual(m.gap[0]);
      expect(g).toBeLessThanOrEqual(m.gap[1]);
      expect(s.rival.q[m.mission]).toBeGreaterThanOrEqual(m.foe.quality[0]);
      expect(s.rival.q[m.mission]).toBeLessThanOrEqual(m.foe.quality[1]);
      expect(s.rival.n[m.mission]).toBeGreaterThanOrEqual(m.foe.squadrons[0]);
      expect(s.rival.n[m.mission]).toBeLessThanOrEqual(m.foe.squadrons[1]);
      for (const x of m.programs) {
        const p = s.programs.find((y) => y.id === x.id)!;
        const q = programQuality(s, settled(s, p));
        expect(q).toBeGreaterThanOrEqual(x.quality[0] - 1e-9);
        expect(q).toBeLessThanOrEqual(x.quality[1] + 1e-9);
      }
    }
  }, 30_000);
});

describe('decisions stay made', () => {
  it('never asks the same question twice in a campaign, even after a failed budget', () => {
    for (const seed of seeds(40)) {
      const settledBefore = new Set<string>();
      for (const s of states(seed)) {
        if (s.phase !== 'desk') continue;
        const now = Object.values(questions(s)).filter((q) => q !== null).map((q) => q.id);
        expect(new Set(now).size).toBe(now.length);
        for (const id of now) expect(settledBefore.has(id), `${id} again, seed ${seed}`).toBe(false);
        for (const id of now) settledBefore.add(id);
      }
    }
  });

  it('keeps an answer when the program is only kept warm', () => {
    const s = toDesk(3), p = emptyPlan(s), id = s.programs[0]!.id;
    p.answers[id] = 1;
    p.programs[id] = 'hold';
    const next = decide(s, { t: 'submit', plan: p });
    expect(Object.values(next.doctrine)).toHaveLength(1);
    expect(questions(next)[id]).toBeNull();
  });

  it('charges for changing a signed contract', () => {
    const s = toDesk(3), x = s.programs[0]!;
    x.contract = 'plus';
    x.quizzed = ['development'];
    const same = emptyPlan(s), changed = emptyPlan(s);
    changed.contracts[x.id] = 'fixed';
    expect(assess(s, changed).spent).toBeGreaterThan(assess(s, same).spent * 1.05);
  });
});

/** The first state, in any seed, where something is true at the desk. */
function find(test: (s: State) => boolean): State {
  for (const seed of seeds(200)) for (const s of states(seed)) if (s.phase === 'desk' && test(s)) return s;
  throw new Error('never happens');
}

describe('time', () => {
  it('closes a line nobody orders from, keeps one with an order, and charges to reopen it', () => {
    const s = find((x) => x.types.some((y) => y.gen > 0 && y.line === 'open' && !y.offer) && x.t < 5 && !x.parade);
    const t = s.types.find((y) => y.gen > 0 && y.line === 'open')!;
    const none = emptyPlan(s), one = emptyPlan(s);
    for (const p of [none, one]) { p.ops = 'thin'; for (const y of s.programs) p.programs[y.id] = 'kill'; }
    s.votesSold = ['oakes', 'pruitt', 'crandall'];
    one.buys[t.id] = 1;
    const line = (x: State) => x.types.find((y) => y.id === t.id)!.line;
    const closed = decide(s, { t: 'submit', plan: none });
    expect(line(closed)).toBe('closed');
    expect(line(decide(s, { t: 'submit', plan: one }))).toBe('open');
    if (closed.phase !== 'end') expect(viewOf(closed).missions.flatMap((m) => m.types).find((y) => y.id === t.id)!.reopen).toBeGreaterThan(0);
  });

  it('sometimes runs late, at most once, and says why in the news', () => {
    let late = 0, done = 0;
    for (const seed of seeds(120)) for (const s of states(seed)) {
      late += s.programs.filter((x) => x.late).length;
      done += s.types.filter((x) => x.gen > 0 && x.service === 0).length;
      for (const x of s.programs) if (x.late && s.phase === 'paper') expect(s.news.some((n) => n.head.includes('LATE') || n.head.includes('BUDGET FAILS'))).toBe(true);
    }
    expect(late).toBeGreaterThan(10);
    expect(done).toBeGreaterThan(late);
  }, 30_000);
});

describe('fly-offs', () => {
  it('shows two entries and delivers the one that was picked', () => {
    const s = find((x) => x.programs.some((y) => y.other));
    const x = s.programs.find((y) => y.other)!;
    const v = viewOf(s).missions.flatMap((m) => m.programs).find((y) => y.id === x.id)!;
    expect(v.entries).toHaveLength(2);
    expect(v.entries![0].firm).not.toBe(v.entries![1].firm);
    const p = emptyPlan(s);
    for (const y of s.programs) { p.answers[y.id] = 0; if (y.id !== x.id) p.programs[y.id] = 'kill'; }
    expect(assess(s, p).problems.some((y) => y.at === x.id)).toBe(true);
    p.picks[x.id] = 1;
    s.votesSold = ['oakes', 'pruitt', 'crandall'];
    s.extra = 2;
    const next = decide(s, { t: 'submit', plan: p });
    const after = next.types.find((y) => y.name === x.name) ?? next.programs.find((y) => y.id === x.id) ?? next.dead.find((y) => y.name === x.name)!;
    if ('firm' in after) expect(after.firm).toBe(x.other!.firm);
    expect(after.history.some((h) => /fly-off/.test(h.text))).toBe(true);
  });
});

describe('the Rival', () => {
  it('shows the same estimate whether a parade is real or fake', () => {
    const s = find((x) => !!x.parade && !x.parade.known && !Object.keys(x.revealed).length);
    const m = s.parade!.mission;
    const other = structuredClone(s);
    other.parade!.real = !s.parade!.real;
    other.rival.q[m] += s.parade!.real ? -0.35 : 0.35;
    const [a, b] = [s, other].map((x) => viewOf(x).missions.find((y) => y.mission === m)!);
    for (const k of [0, 1] as const) {
      expect(a!.gap[k]).toBeCloseTo(b!.gap[k], 6);
      expect(a!.foe.quality[k]).toBeCloseTo(b!.foe.quality[k], 6);
    }
    expect(a!.belief).toBeCloseTo(b!.belief, 6);
    expect(viewOf(s).parade!.truth).toBeNull();
    expect(viewOf(s).corridor.some((c) => c.who === 'whitlock')).toBe(true);
  });

  it('punishes a Mission left empty, and names the decision', () => {
    const s = toDesk(3), p = emptyPlan(s);
    p.answers[s.programs[0]!.id] = 0;
    p.retire = ['old-bomber'];
    s.votesSold = ['oakes', 'pruitt', 'crandall'];
    const next = decide(s, { t: 'submit', plan: p });
    const story = next.news.find((n) => n.head.includes('HOLE'))!;
    expect(story.body).toContain(`${MISSION.bomber.old.name} in 1947`);
  });
});

describe('free talk', () => {
  it('always teaches something, and shows what a deal would do to the budget', () => {
    for (const seed of seeds(40)) for (const s of states(seed)) if (s.phase === 'desk') for (const id of s.corridor) {
      const r = viewOf(decide(s, { t: 'call', scene: id })).room!;
      expect(r.tip.length).toBeGreaterThan(20);
      expect(r.tip).not.toMatch(/undefined|NaN/);
      expect(r.secret).toBeNull();
      const p = emptyPlan(s);
      if (r.fx.vote) expect(afterDeal(s, p, r.fx, r.who).yes).toBeGreaterThanOrEqual(assess(s, p).yes);
    }
  }, 30_000);
});

describe('history', () => {
  it('names a cause for every battle and puts only dated events on cards', () => {
    for (const seed of seeds(60)) {
      const s = play(BOTS[seed % 2 ? 'careful, corrupt' : 'warmonger']!, seed);
      if (s.end!.kind === 'fired' || s.end!.kind === 'nuclear') expect(viewOf(s).blame.length).toBeGreaterThan(0);
      for (const b of s.battles) for (const c of b.causes) expect(c.length).toBeGreaterThan(20);
      for (const c of viewOf(s).museum) for (const l of c.lines) { expect(l.year).toBeGreaterThanOrEqual(1943); expect(l.text).not.toMatch(/undefined|NaN|\{/); }
    }
  }, 30_000);

  it('has no unfilled blanks in anything a visitor says', () => {
    for (const x of SCENES) for (const t of [x.free, x.hint, x.ask, x.gain, x.yes, x.no]) expect(t, x.id).not.toMatch(/\{/);
    expect(new Set(SCENES.map((x) => x.id)).size).toBe(SCENES.length);
    expect(new Set(QUESTIONS.map((x) => x.id)).size).toBe(QUESTIONS.length);
    for (const seed of seeds(40)) {
      let s = toDesk(seed);
      for (const id of s.corridor.slice(0, 2)) {
        s = decide(decide(s, { t: 'call', scene: id }), { t: 'door' });
        expect(viewOf(s).room!.secret).not.toMatch(/undefined|\{|\*\*\*\*/);
        s = decide(decide(s, { t: 'deal', accept: false }), { t: 'dismiss' });
      }
    }
  });
});
