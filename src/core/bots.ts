import { assess } from './assess.ts';
import { decide, newCampaign } from './campaign.ts';
import { stream } from './rng.ts';
import { emptyPlan } from './rules.ts';
import type { Mission, Plan, State } from './types.ts';
import { viewOf, type MissionView, type View } from './view.ts';

interface Style {
  /** Which missions to look after, most urgent first. */
  care: (v: View) => Mission[];
  running: number;
  newTech: boolean;
  rush: boolean;
  thin?: boolean;
  boast?: boolean;
  deals: 'none' | 'clean' | 'all';
  event: Record<string, number>;
  killAt?: number;
  buy: boolean;
  /** Hold a Fly-off for every prototype. */
  fly?: boolean;
  /** Order early, before development ends. */
  early?: boolean;
  /** Answer the Rival's parades. */
  answer?: boolean;
  start: boolean;
}
const mid = (x: MissionView) => (x.gap[0] + x.gap[1]) / 2;
const named = (v: View): Mission[] => {
  const seen = [...v.theatres].sort((a, b) => a.guess - b.guess).flatMap((x) => x.missions);
  return [...new Set(seen)];
};
const byGap = (v: View): Mission[] => [...v.missions].sort((a, b) => mid(a) - mid(b)).map((x) => x.mission);

const base: Style = { care: (v) => named(v).sort((a, b) => mid(v.missions.find((x) => x.mission === a)!) - mid(v.missions.find((x) => x.mission === b)!)), running: 2, newTech: true, rush: false, deals: 'clean', event: { foreignwar: 1, hearing: 0, bailout: 0 }, killAt: 0.75, buy: true, start: true, early: true, answer: true };
export const BOTS: Record<string, Style> = {
  'does nothing': { ...base, running: 0, buy: false, start: false, deals: 'none', killAt: 0 },
  'generals’ friend': { ...base, care: () => ['fighter', 'bomber', 'defense'], deals: 'none' },
  'only the future': { ...base, running: 5, buy: false, deals: 'clean' },
  'only the present': { ...base, start: false, deals: 'clean' },
  'zoo keeper': { ...base, care: byGap, running: 6 },
  'warmonger': { ...base, care: () => ['bomber', 'fighter', 'defense'], boast: true, deals: 'all', event: { foreignwar: 3, hearing: 0, bailout: 0 } },
  'careful, three at once': { ...base, running: 3 },
  'careful, clean': { ...base, deals: 'none' },
  'careful': base,
  'careful, rushes': { ...base, rush: true },
  'careful, boasts': { ...base, boast: true },
  'careful, corrupt': { ...base, deals: 'all', event: { foreignwar: 2, hearing: 1, bailout: 0 } },
  'careful, starves operations': { ...base, thin: true },
  'careful, holds fly-offs': { ...base, fly: true },
  'careful, ignores parades': { ...base, answer: false },
  'careful, never orders early': { ...base, early: false },
  'adventurer': { ...base, event: { foreignwar: 3, hearing: 0, bailout: 0 } },
};

function planFor(s: State, b: Style): Plan {
  const v = viewOf(s);
  const p = emptyPlan(s);
  if (b.thin) p.ops = 'thin';
  const care = b.care(v);
  for (const m of v.missions) for (const x of m.programs) {
    if (x.entries) p.picks[x.id] = x.entries[1].quality[0] - x.entries[1].ask * 0.5 > x.entries[0].quality[0] - x.entries[0].ask * 0.5 ? 1 : 0;
    if (b.fly && x.stage === 'prototype' && !x.flying) p.flyoffs.push(x.id);
    if (x.question) p.answers[x.id] = x.question.options[0].q >= x.question.options[1].q ? 0 : 1;
    if (!care.includes(m.mission) || (b.killAt && x.ask > v.funds * b.killAt) || (v.t >= 6)) p.programs[x.id] = 'kill';
  }
  const fine0 = () => assess(s, p).left >= 0;
  if (!fine0()) p.flyoffs = [];
  const fine = () => assess(s, p).left >= 0;
  const undo = (f: () => void) => { const old = structuredClone(p); f(); if (!fine()) { Object.assign(p, old); return false; } return true; };
  for (const m of [...v.missions].reverse()) for (const x of m.programs) if (!fine() && p.programs[x.id] === 'fund') p.programs[x.id] = x.ask * 0.6 < x.ask ? 'slow' : 'hold';
  for (const m of [...v.missions].reverse()) for (const x of m.programs) if (!fine()) p.programs[x.id] = 'kill';
  if (!fine()) p.ops = 'thin';
  // Reserve votes first: try cheap things the blocs ask for, then spend on what matters.
  const alive = () => Object.values(p.programs).filter((x) => x !== 'kill').length + p.starts.length;
  for (const m of care) {
    const x = v.missions.find((y) => y.mission === m)!;
    if (b.start && v.t <= 4 && alive() < b.running && !x.programs.length && !x.types.some((y) => y.gen >= 1 && v.t < 3) && mid(x) < 0.5)
      undo(() => p.starts.push({ mission: m, tech: b.newTech && x.techs.includes('new') ? 'new' : 'proven', rush: b.rush || v.t >= 3 }));
  }
  const buyable = care.map((m) => v.missions.find((y) => y.mission === m)!).filter((x) => x.types.length);
  const best = (x: MissionView) => x.types.reduce((a, y) => (y.q > a.q ? y : a));
  const vote = () => {
    // Greedy repair: add the cheapest action that wins another vote.
    for (let n = 0; n < 6 && assess(s, p).yes < 3; n++) {
      const now = assess(s, p).yes;
      const tries: (() => void)[] = [
        () => { p.research = true; }, () => { p.show = { kind: 'quiet', mission: null }; },
        ...(b.answer && v.parade ? [() => { p.show = { kind: 'boast' as const, mission: v.parade!.mission }; }] : []),
        ...v.missions.flatMap((m) => m.types.flatMap((x) => [() => { if (x.room > 0) p.refits = [...new Set([...p.refits, x.id])]; }, ...(x.onSale ? [1, 2, 4, 6] : []).map((n) => () => { p.buys[x.id] = Math.max(p.buys[x.id] ?? 0, n); })])),
        ...v.missions.filter((m) => !m.programs.length).map((m) => () => { p.starts.push({ mission: m.mission, tech: 'proven', rush: false }); }),
        ...Object.keys(p.contracts).flatMap((id) => [() => { p.contracts[id] = 'fixed'; }, () => { p.contracts[id] = 'plus'; }]),
      ];
      let pickd: Plan | null = null, cost = Infinity;
      for (const f of tries) {
        const old = structuredClone(p); f(); const a = assess(s, p);
        if (a.left >= 0 && a.yes > now && a.spent < cost) { pickd = structuredClone(p); cost = a.spent; }
        Object.assign(p, old);
      }
      if (!pickd) break;
      Object.assign(p, pickd);
    }
  };
  vote();
  // Keep useful lines open, and order early in the last budgets.
  for (const x of v.missions.filter((y) => care.includes(y.mission))) {
    for (const y of x.types) if (b.buy && y.gen > 0 && y.line === 'open' && !(p.buys[y.id] ?? 0)) undo(() => { p.buys[y.id] = 1; });
    if (b.early && b.buy) for (const y of x.programs) if (y.stage === 'development' && p.programs[y.id] === 'fund' && v.t >= 4) for (let n = 0; n < 4; n++) undo(() => { p.pre[y.id] = (p.pre[y.id] ?? 0) + 1; });
  }
  if (b.buy) for (let round = 0; round < 8; round++) for (const x of buyable) {
    const y = best(x);
    const before = assess(s, p).yes;
    if ((p.buys[y.id] ?? 0) >= v.maxOrder || mid(x) > 0.9) continue;
    const old = structuredClone(p);
    if (y.room > 0 && !p.refits.includes(y.id) && y.gen > 0) p.refits.push(y.id); else if (!y.onSale) continue; else p.buys[y.id] = (p.buys[y.id] ?? 0) + 1;
    const a = assess(s, p);
    if (a.left < 0 || a.yes < Math.min(before, 3)) Object.assign(p, old);
  }
  if (b.boast) {
    const old = structuredClone(p); p.show = { kind: 'boast', mission: v.theatres.find((x) => x.id === v.likely)!.missions.reduce((a, m) => (v.missions.find((x) => x.mission === m)!.belief < v.missions.find((x) => x.mission === a)!.belief ? m : a)) };
    if (assess(s, p).yes < 3) Object.assign(p, old);
  }
  return p;
}

const CLEAN = new Set(['pr-mood', 'pr-six', 'ok-ditch', 'ok-spares', 'ad-vote', 'wk-belief', 'wh-map', 'wk-dents', 'wk-band', 'wk-roof', 'cr-closed']);
export function play(b: Style, seed: number): State {
  let s = newCampaign(seed);
  for (let guard = 0; !s.end && guard < 60; guard++) {
    if (s.phase === 'paper') s = decide(s, { t: 'read' });
    else if (s.phase === 'event') s = decide(s, { t: 'event', choice: b.event[s.event!] ?? (s.event === 'reserves' ? viewOf(s).theatres.findIndex((x) => x.id === viewOf(s).likely) : 0) });
    else {
      if (b.deals !== 'none') for (const id of [...s.corridor]) {
        if (s.end) break;
        s = decide(s, { t: 'call', scene: id });
        if (s.doors > 0 && (b.deals === 'all' || CLEAN.has(id))) { s = decide(s, { t: 'door' }); s = decide(s, { t: 'deal', accept: true }); }
        if (!s.end) s = decide(s, { t: 'dismiss' });
      }
      if (!s.end) s = decide(s, { t: 'submit', plan: planFor(s, b) });
    }
  }
  return s;
}

/** Presses random legal buttons, to shake out crashes. */
export function stumble(seed: number): State {
  const r = stream(seed, 'stumble');
  const one = <T>(xs: readonly T[]) => xs[Math.floor(r() * xs.length)]!;
  let s = newCampaign(seed);
  for (let guard = 0; !s.end && guard < 200; guard++) {
    if (s.phase === 'paper') { s = decide(s, { t: 'read' }); continue; }
    if (s.phase === 'event') { s = decide(s, { t: 'event', choice: Math.floor(r() * viewOf(s).event!.choices.length) }); continue; }
    for (const id of [...s.corridor, ...s.corridor]) {
      if (s.end || (s.seen.includes(id) && (s.used.includes(id) || s.doors < 1))) continue;
      s = decide(s, { t: 'call', scene: id });
      if (s.doors > 0 && r() < 0.6) { s = decide(s, { t: 'door' }); s = decide(s, { t: 'deal', accept: r() < 0.6 }); }
      if (!s.end) s = decide(s, { t: 'dismiss' });
    }
    if (s.end) break;
    const v = viewOf(s);
    const p = emptyPlan(s);
    p.ops = r() < 0.8 ? 'full' : 'thin';
    if (r() < 0.1) p.reverse = v.doctrine[0]?.id ?? null;
    for (const x of s.programs) { p.programs[x.id] = one(['fund', 'fund', 'slow', 'hold', 'kill']); p.answers[x.id] = one([0, 1]); p.contracts[x.id] = one(['fixed', 'plus']); p.picks[x.id] = one([0, 1]); if (r() < 0.3) p.flyoffs.push(x.id); if (r() < 0.3) p.pre[x.id] = Math.floor(r() * 4); }
    for (const m of v.missions) { if (r() < 0.25) p.starts.push({ mission: m.mission, tech: one(m.techs), rush: r() < 0.4 }); for (const x of m.types) { if (x.offer && r() < 0.4) p.improve.push(x.id); else if (x.onSale && r() < 0.3) p.buys[x.id] = Math.floor(r() * 4); if (x.room > 0 && r() < 0.2) p.refits.push(x.id); else if (r() < 0.08) p.retire.push(x.id); } }
    if (r() < 0.3) p.show = { kind: one(['boast', 'reveal']), mission: one(v.missions).mission };
    p.research = r() < 0.3;
    while (assess(s, p).left < 0) { const buy = Object.keys(p.buys)[0]; if (buy) delete p.buys[buy]; else if (p.starts.length) p.starts.pop(); else if (p.refits.length) p.refits.pop(); else if (p.improve.length) p.improve.pop(); else if (Object.keys(p.pre).length) p.pre = {}; else if (p.flyoffs.length) p.flyoffs = []; else if (p.research) p.research = false; else { const k = Object.keys(p.programs).find((x) => p.programs[x] !== 'kill'); if (k) p.programs[k] = 'kill'; else p.ops = 'thin'; if (!k && p.ops === 'thin' && assess(s, p).left < 0) p.retire = [...new Set([...p.retire, s.types.find((x) => x.retired === null && !p.retire.includes(x.id))!.id])]; } }
    s = decide(s, { t: 'submit', plan: p });
  }
  return s;
}
