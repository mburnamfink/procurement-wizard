import { describe, expect, it } from 'vitest';
import { SCENES } from '../src/content/people.ts';
import { QUESTIONS } from '../src/content/world.ts';
import { assess } from '../src/core/assess.ts';
import { BOTS, play, stumble } from '../src/core/bots.ts';
import { decide, newCampaign } from '../src/core/campaign.ts';
import { emptyPlan, gapIn } from '../src/core/rules.ts';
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
      for (const x of viewOf(s).missions.flatMap((m) => m.programs)) p.answers[x.id] = 0;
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
      for (const x of m.programs) {
        const p = s.programs.find((y) => y.id === x.id)!;
        const q = p.gen + s.sota + p.bias + p.mods.q;
        expect(q).toBeGreaterThanOrEqual(x.quality[0] - 1e-9);
        expect(q).toBeLessThanOrEqual(x.quality[1] + 1e-9);
      }
    }
  }, 30_000);
});

describe('history', () => {
  it('names a cause for every battle and puts only dated events on cards', () => {
    for (const seed of seeds(60)) {
      const s = play(BOTS['careful, corrupt']!, seed);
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
