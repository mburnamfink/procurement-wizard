import { expect, it } from 'vitest';
import * as M from '../src/rules/model.ts';
import { read, write } from '../tools/jokes.ts';

const lines = Object.fromEntries(Object.entries(M.JOKES).map(([k, e]) => [k, e.lines]));

it('has enough lines for everything that can happen to a plane', () => {
  for (const [k, e] of Object.entries(M.JOKES)) {
    expect(e.lines.length, k).toBeGreaterThanOrEqual(M.ENOUGH[e.often]);
    expect(new Set(e.lines).size, k).toBe(e.lines.length);
    for (const l of e.lines) for (const [, w] of l.matchAll(/\{(.*?)\}/g)) expect(e.uses, `${k}: ${l}`).toContain(w);
  }
  const needed = [
    ...M.ITEMS.map((i) => `fit:${i.id}`),
    ...M.ENGINES.map((_, i) => `engine:${i}`),
    ...M.CORNERS.map((c) => `corner:${c.id}`),
    ...M.OUTCOMES.map((_, i) => `end:${i}`),
  ];
  expect(needed.filter((k) => !M.JOKES[k])).toEqual([]);
});
it('never tells the same one twice until it has told them all', () => {
  const s = M.newGame(7),
    n = M.JOKES.promised!.lines.length,
    told = () => s.card.map((c) => c.text);
  for (let i = 0; i < n; i++) M.note(s, { name: 'Lancer' }, 'promised', { by: 'Somebody', thing: 'something' });
  expect(new Set(told()).size).toBe(n);
  M.note(s, { name: 'Lancer' }, 'promised', { by: 'Somebody', thing: 'something' });
  expect(told()[n]).toBe(told()[0]);
});
it('starts with a different one in different campaigns', () => {
  const first = (seed: number) => {
    const s = M.newGame(seed);
    M.note(s, { name: 'Lancer' }, 'held', { place: 'the Gulf' });
    return s.card[0]!.text;
  };
  expect(new Set(Array.from({ length: 40 }, (_, i) => first(i * 7919))).size).toBe(M.JOKES.held!.lines.length);
});
it('fills in every blank', () => {
  for (let seed = 1; seed <= 40; seed++) {
    let s = M.newGame(seed);
    const go = (a: M.Act) => {
      const n = M.refuse(s, a) ? s : M.act(s, a),
        moved = n !== s;
      s = n;
      return moved;
    };
    for (let i = 0; s.phase !== 'end'; i++) {
      if (go({ t: 'choose', heavy: seed % 2 === 0 }) || go({ t: 'read' })) continue;
      go({ t: 'poach', a: seed % 2 ? 'assist' : 'sabotage' });
      if (s.visitor) go({ t: 'answer', a: i % 2 ? 'later' : 'fit' }) || go({ t: 'answer', a: 'legs' }) || go({ t: 'answer', a: 'no' });
      const fs = M.fixes(s);
      if (s.year > M.FIRST + 4) go({ t: 'clean', long: false, items: ['cannon'] });
      if (fs.length) go({ t: 'fix', f: fs[(seed * 7 + i * 5) % fs.length]! });
      for (const b of s.fleet) {
        const v = M.titled(b);
        if (go({ t: 'refit', id: 'overhaul', v })) break;
        if (M.worn(b) > 1) go(seed % 3 ? { t: 'guard', v } : { t: 'scrap', v, no: [] });
      }
      const r = M.refits(s)[0];
      if (r) go({ t: 'refit', id: r.id });
      go({ t: 'early', n: Math.min(3, M.mostEarly(s)) });
      go({ t: 'order', n: M.most(s) });
      expect(go({ t: 'submit' })).toBe(true);
    }
    for (const c of s.card) expect(c.text, c.key).not.toMatch(/[{}]|undefined|NaN/);
  }
});
it('gets the same lines back out of the spreadsheet', () => {
  expect(read(write())).toEqual(lines);
});
