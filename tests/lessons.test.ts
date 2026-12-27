import { expect, it } from 'vitest';
import * as M from '../src/rules/model.ts';
import { COVERS, due, LESSONS, type Lesson } from '../src/page/lessons.ts';

/** Plays simple campaigns with him, and collects everything he says. */
function taught(seeds: number): Map<string, string[]> {
  const said = new Map<string, string[]>();
  for (let seed = 1; seed <= seeds; seed++) {
    const done = new Set<string>();
    let s = M.newGame(seed);
    const listen = () => {
      for (let l = due(s, done); l; l = due(s, done)) {
        const say = typeof l.say === 'string' ? l.say : l.say(s);
        said.set(l.id, [...(said.get(l.id) ?? []), `${say} ${l.fact(s)}`]);
        // Whatever he tells people to press has to be allowed.
        if (l.at && 'act' in l.at) expect(allowed(s, l.at.act), `${l.id}, seed ${seed}, ${s.year}`).toBe(true);
        done.add(l.id);
      }
    };
    const go = (a: M.Act) => {
      const n = M.refuse(s, a) ? s : M.act(s, a),
        moved = n !== s;
      s = n;
      return moved;
    };
    while (s.phase !== 'end') {
      listen();
      if (go({ t: 'choose', heavy: seed % 2 === 0 }) || go({ t: 'read' })) continue;
      go({ t: 'poach', a: (['assist', 'let', 'sabotage'] as const)[seed % 3]! });
      if (s.visitor) go({ t: 'answer', a: 'later' }) || go({ t: 'answer', a: 'fit' }) || go({ t: 'answer', a: 'no' });
      if (s.year > M.FIRST + 3) go({ t: 'clean', long: false, items: ['cannon'] });
      listen();
      go({ t: 'order', n: M.most(s) });
      listen();
      expect(go({ t: 'submit' })).toBe(true);
    }
  }
  return said;
}
function allowed(s: M.State, t: M.Act['t']): boolean {
  const tries: Partial<Record<M.Act['t'], M.Act[]>> = {
    choose: [{ t, heavy: false } as M.Act],
    answer: (['fit', 'no', 'legs'] as const).map((a) => ({ t: 'answer', a })),
    poach: [{ t: 'poach', a: 'let' }],
    fix: M.fixes(s).map((f) => ({ t: 'fix', f })),
    order: [{ t: 'order', n: 1 }],
    save: [{ t: 'save', n: 1 }],
    submit: [{ t: 'submit' }],
    read: [{ t: 'read' }],
  };
  return (tries[t] ?? []).some((a) => !M.refuse(s, a));
}
const said = taught(60);
it.each(LESSONS.map((l) => l.id))('teaches “%s” in an ordinary campaign, in whole sentences', (id) => {
  expect(said.get(id)?.length ?? 0).toBeGreaterThan(0);
  for (const t of said.get(id) ?? []) expect(t).not.toMatch(/undefined|NaN|null|\[object|\*\*\*\*/);
});
it('leaves every number to the rules', () => {
  for (const l of LESSONS as readonly Lesson[]) if (typeof l.say === 'string') expect(l.say, l.id).not.toMatch(/\d/);
});
it('uses every lesson that’s about doing something', () => {
  for (const l of LESSONS as readonly Lesson[]) if (l.at && 'act' in l.at) expect(COVERS[l.at.act], l.id).toBe(l.id);
});
