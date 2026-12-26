/** PROTOTYPE, throwaway. Replays a finished campaign with one decision changed, to find the ones that mattered. */
import * as M from './model.ts';
import type { Act, State } from './model.ts';

/** One year of decisions. Orders remember whether you bought all you could. */
interface Year { acts: Exclude<Act, { t: 'order' | 'early' | 'submit' | 'read' }>[]; order: number; all: boolean; early: number }
export interface Plan { years: Year[] }
/** `about` groups changes to the same decision, so that only the best of each group is shown. */
export interface Change { text: string; about: string; plan: Plan }
export interface Result { country: string; total: number; sent: number; score: number }

export function planOf(seed: number, log: Act[]): Plan {
  let s = M.newGame(seed); const years: Year[] = []; let y: Year = { acts: [], order: 0, all: false, early: 0 };
  for (const a of log) {
    if (a.t === 'submit') { y.order = s.order; y.all = s.order >= M.most(s) * 0.95; y.early = s.ahead; years.push(y); y = { acts: [], order: 0, all: false, early: 0 }; }
    else if (a.t !== 'order' && a.t !== 'early' && a.t !== 'read') y.acts.push(a);
    s = M.act(s, a);
  }
  return { years };
}
export function replay(seed: number, plan: Plan, watch?: (s: State) => void): State {
  let s = M.newGame(seed);
  while (s.phase !== 'end') {
    if (s.phase === 'choice') { s = M.act(s, plan.years[0]?.acts.find((a) => a.t === 'choose') ?? { t: 'choose', heavy: false }); continue; }
    if (s.phase === 'news') { s = M.act(s, { t: 'read' }); continue; }
    const y = plan.years[s.year - M.FIRST];
    for (const a of y?.acts ?? []) s = M.act(s, a);
    if (s.visitor && !s.answer) s = M.act(s, { t: 'answer', a: 'no' });
    if (y?.early) s = M.act(s, { t: 'early', n: Math.min(y.early, M.mostEarly(s)) });
    const most = M.most(s);
    s = M.act(s, { t: 'order', n: !y || y.all ? most : Math.min(most, y.order) });
    watch?.(s);
    s = M.act(s, { t: 'submit' });
  }
  return s;
}
export function result(s: State): Result {
  if (s.end!.country === 'NO VERDICT') return { country: 'NO VERDICT', total: 0, sent: 0, score: -10 + (s.year - M.FIRST) / 10 };
  return { country: s.end!.country, total: s.report!.total, sent: s.report!.sent, score: s.report!.total / s.report!.sent };
}
/** Every single change worth trying. */
function changes(seed: number, plan: Plan): Change[] {
  const out: Change[] = [], seen: State[] = [];
  replay(seed, plan, (s) => seen.push(s));
  let about = 'visitors';
  const alter = (text: string, f: (years: Year[]) => void) => { const p = structuredClone(plan); while (p.years.length < seen.length) p.years.push({ acts: [], order: 0, all: true, early: 0 }); f(p.years); out.push({ text, about, plan: p }); };
  const answer = (a: 'fit' | 'later' | 'no' | 'legs' | 'climb') => (y: Year) => { y.acts = [...y.acts.filter((x) => x.t !== 'answer'), { t: 'answer', a }]; const at = (x: Act) => (x.t === 'choose' ? 0 : x.t === 'answer' ? 1 : 2); y.acts.sort((p, q) => at(p) - at(q)); };
  const heavy = plan.years[0]?.acts.some((a) => a.t === 'choose' && a.heavy);
  about = 'the first choice'; alter(`you’d picked the ${heavy ? 'light' : 'heavy'} Lancer`, (ys) => { ys[0]!.acts = ys[0]!.acts.map((a) => (a.t === 'choose' ? { ...a, heavy: !heavy } : a)); }); about = 'visitors';
  const yes = (s: State) => (s.visitor === 'contest' ? 'legs' as const : 'fit' as const);
  const no = seen.filter((s) => s.visitor && s.answer === 'no').length;
  if (no > 1) alter(`you’d said yes each of the ${no} times you said no`, (ys) => seen.forEach((s, i) => { if (s.answer === 'no') answer(yes(s))(ys[i]!); }));
  if (seen.filter((s) => s.answer === 'fit').length > 2) alter('you’d said no to everybody', (ys) => seen.forEach((s, i) => { if (s.visitor) answer('no')(ys[i]!); }));
  seen.forEach((s, i) => {
    const y = plan.years[i], in_ = `in ${s.year}`, name = s.plane.name;
    about = `door ${s.year}`;
    if (s.visitor && s.visitor !== 'contest') {
      const v = M.item(s.visitor), what = M.low(v.name);
      if (s.answer === 'no') alter(`you’d said yes to ${v.by} about ${what} ${in_}`, (ys) => answer('fit')(ys[i]!));
      else if (s.answer) alter(`you’d said no to ${v.by} about ${what} ${in_}`, (ys) => answer('no')(ys[i]!));
    } else if (s.visitor) for (const a of ['legs', 'climb'] as const) if (s.answer !== a) alter(`you’d built the ${M.drawing(s).name} for ${a === 'legs' ? 'range' : 'climb'} in the ${s.year} contest`, (ys) => answer(a)(ys[i]!));
    about = `drawing ${s.year}`;
    const begun = y?.acts.find((a) => a.t === 'clean'), fix = y?.acts.find((a) => a.t === 'fix');
    if (s.next && s.next.begun === s.year && begun) {
      const move = (to: number, text: string) => { if (to >= 0 && to < seen.length) alter(text, (ys) => { ys[i]!.acts = ys[i]!.acts.filter((a) => a.t !== 'clean' && a.t !== 'rush'); if (to < i) ys[to]!.acts = ys[to]!.acts.filter((a) => a.t !== 'fix'); for (let j = Math.min(i, to); j <= Math.max(i, to); j++) if (j !== i) ys[j]!.acts = ys[j]!.acts.filter((a) => a.t !== 'clean'); ys[to]!.acts.push(begun); const r = plan.years.findIndex((q, j) => j >= i && j < i + 3 && q.acts.some((a) => a.t === 'rush')); if (r >= 0) { for (const q of ys.slice(i, i + 3)) q.acts = q.acts.filter((a) => a.t !== 'rush'); ys[to]!.acts.push({ t: 'rush' }); } }); };
      const nm = s.next.name;
      move(i - 1, `you’d started the ${nm} a year sooner, in ${s.year - 1}`); move(i - 2, `you’d started the ${nm} two years sooner, in ${s.year - 2}`); move(i + 1, `you’d started the ${nm} a year later, in ${s.year + 1}`);
      alter(`you’d never started the ${nm}`, (ys) => { ys[i]!.acts = ys[i]!.acts.filter((a) => a.t !== 'clean' && a.t !== 'rush'); });
      if (begun.t === 'clean') {
        alter(`you’d made the ${nm} ${begun.long ? 'light' : 'long'}`, (ys) => { ys[i]!.acts = ys[i]!.acts.map((a) => (a.t === 'clean' ? { ...a, long: !a.long } : a)); });
        for (const id of ['radar', 'tanks', 'hardy', 'bombs', 'cannon', 'gatling', 'missiles', 'tail', 'tooling']) if (!begun.items.includes(id) && M.item(id).from <= s.year) alter(`you’d designed ${M.low(M.item(id).name)} into the ${nm}`, (ys) => { ys[i]!.acts = ys[i]!.acts.map((a) => (a.t === 'clean' ? { ...a, items: [...a.items, id] } : a)); });
      }
    } else if (!s.next && !begun) {
      about = 'starting again';
      if (s.year > M.FIRST) for (const long of [false, true]) { const b = M.maybe(s), items = [...new Set([...s.plane.items.filter((x) => x !== 'legs' && x !== 'climb'), ...['radar', 'crew', 'tanks', 'bombs', 'hardy'].filter((x) => M.helps(x).some((n) => b.includes(n)))])]; alter(`you’d started a new ${long ? 'long' : 'light'} plane ${in_}`, (ys) => { ys[i]!.acts = [...ys[i]!.acts.filter((a) => a.t !== 'fix'), { t: 'clean', long, items }]; }); }
      const before = structuredClone(s); before.fixed = null;
      for (const f of M.fixes(before)) { about = `${f} ${name}`; if (/^(engine|stretch|fit:(hardy|bombs|tanks|radar|cannon|gatling|tail|sight|tooling))$/.test(f) && !(fix?.t === 'fix' && fix.f === f)) alter(`you’d ${f === 'engine' ? `given the ${name} another engine` : f === 'stretch' ? `made the ${name} longer` : `fitted ${M.low(M.item(f.slice(4)).name)} to the ${name}`} ${in_}`, (ys) => { ys[i]!.acts = [...ys[i]!.acts.filter((a) => a.t !== 'fix'), { t: 'fix', f }]; }); }
    }
    for (const a of y?.acts ?? []) if (a.t === 'scrap' || a.t === 'guard') {
      about = `retiring ${a.v}`;
      alter(`you’d kept the ${a.v} in ${s.year}`, (ys) => { ys[i]!.acts = ys[i]!.acts.filter((x) => JSON.stringify(x) !== JSON.stringify(a)); });
      alter(a.t === 'guard' ? `you’d scrapped the ${a.v} in ${s.year}` : `you’d sent the ${a.v} to the Guard in ${s.year}`, (ys) => { ys[i]!.acts = ys[i]!.acts.map((x) => (JSON.stringify(x) !== JSON.stringify(a) ? x : a.t === 'guard' ? { t: 'scrap', v: a.v, no: [] } : { t: 'guard', v: a.v })); });
    }
    about = `buying ${s.year}`;
    if (y && !y.all && M.most(s) > 20) alter(`you’d bought every ${name} you could ${in_}`, (ys) => { ys[i]!.all = true; });
    if (s.order > 20) alter(`you’d bought no ${name}s ${in_}, and saved the money`, (ys) => { ys[i]!.all = false; ys[i]!.order = 0; });
    if (M.canEarly(s) && !s.ahead) alter(`you’d bought the ${s.next!.name} in ${s.year}, before it was finished`, (ys) => { ys[i]!.early = 9999; ys[i]!.order = 0; ys[i]!.all = false; });
    about = `depot ${s.year}`;
    if (!s.refit) for (const r of M.refits(s)) if (r.cost <= M.cash(s)) alter(`you’d refitted the ${name}s with ${r.id === 'engine' ? 'a new engine' : M.low(M.item(r.id).name)} ${in_}`, (ys) => { ys[i]!.acts.push({ t: 'refit', id: r.id }); });
    about = `research ${s.year}`;
    if (s.lab) alter(`you hadn’t paid for research into ${s.lab} ${in_}`, (ys) => { ys[i]!.acts = ys[i]!.acts.filter((a) => a.t !== 'research'); });
    else for (const lab of ['engines', 'wings'] as const) if (!M.refuse({ ...s, order: 0, ahead: 0 }, { t: 'research', lab })) alter(`you’d paid for research into ${lab} ${in_}`, (ys) => { ys[i]!.acts.push({ t: 'research', lab }); });
    about = 'rushing';
    if (s.next && !s.rushed && s.ready - s.year >= 2) alter(`you’d finished the ${s.next.name} a year early`, (ys) => { ys[i]!.acts.push({ t: 'rush' }); });
    if (y?.acts.some((a) => a.t === 'rush')) alter(`you hadn’t rushed the ${s.next?.name ?? name}`, (ys) => { ys[i]!.acts = ys[i]!.acts.filter((a) => a.t !== 'rush'); });
  });
  return out;
}
export interface Lesson { text: string; r: Result }
export interface Lessons { base: Result; best: Lesson[]; together: Lesson[]; worst: Lesson[] }
/** The changes that would have helped most, then the best few together; or, after a win, the ones that would have lost it.
 *  It takes hundreds of replays, so it yields between them and the page can stay awake. */
export function* lessons(seed: number, log: Act[]): Generator<number, Lessons> {
  const plan = planOf(seed, log), base = result(replay(seed, plan));
  function* rank(p: Plan): Generator<number, (Change & { r: Result })[]> {
    const out: (Change & { r: Result })[] = [], all = changes(seed, p);
    for (const c of all) { out.push({ ...c, r: result(replay(seed, c.plan)) }); yield out.length / all.length; }
    const seen = new Set<string>();
    return out.sort((a, b) => b.r.score - a.r.score).filter((c) => !seen.has(c.about + (c.r.score < base.score)) && seen.add(c.about + (c.r.score < base.score)));
  }
  const won = base.country === 'VICTORY', first = yield* rank(plan), best = won ? [] : first.filter((c) => c.r.score > base.score + 0.01).slice(0, 3), together: Lesson[] = [];
  if (best[0] && best[0].r.country !== 'VICTORY') {
    let now = first[0]!; together.push(now);
    for (let i = 0; i < 4 && now.r.country !== 'VICTORY'; i++) { const n = (yield* rank(now.plan))[0]; if (!n || n.r.score <= now.r.score + 0.01) break; now = n; together.push(n); }
  }
  return { base, best, together: together.length > 1 ? together : [], worst: won ? first.filter((c) => c.r.country !== 'VICTORY').sort((a, b) => a.r.score - b.r.score).slice(0, 3) : [] };
}
