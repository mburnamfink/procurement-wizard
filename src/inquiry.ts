/** PROTOTYPE, throwaway. Replays a finished campaign with one decision changed, to find the ones that mattered. */
import * as M from './rules/model.ts';
import type { Act, State } from './rules/model.ts';

/** One year of decisions. Orders remember whether you bought all you could. */
interface Year {
  acts: Exclude<Act, { t: 'order' | 'early' | 'save' | 'submit' | 'read' }>[];
  order: number;
  all: boolean;
  early: number;
  save: number;
}
export interface Plan {
  years: Year[];
}
/** `about` groups changes to the same decision, so that only the best of each group is shown. */
export interface Change {
  text: string;
  about: string;
  why: string;
  plan: Plan;
}
export interface Result {
  country: string;
  total: number;
  sent: number;
  score: number;
}

export function planOf(seed: number, log: Act[]): Plan {
  let s = M.newGame(seed);
  const years: Year[] = [];
  let y: Year = { acts: [], order: 0, all: false, early: 0, save: 0 };
  for (const a of log) {
    if (a.t === 'submit') {
      y.order = s.order;
      y.all = s.order >= M.most(s) * 0.95;
      y.early = s.ahead;
      y.save = s.save;
      years.push(y);
      y = { acts: [], order: 0, all: false, early: 0, save: 0 };
    } else if (a.t !== 'order' && a.t !== 'early' && a.t !== 'save' && a.t !== 'read') y.acts.push(a);
    s = M.act(s, a);
  }
  return { years };
}
export function replay(seed: number, plan: Plan, watch?: (s: State) => void): State {
  let s = M.newGame(seed);
  while (s.phase !== 'end') {
    if (s.phase === 'choice') {
      s = M.act(s, plan.years[0]?.acts.find((a) => a.t === 'choose') ?? { t: 'choose', heavy: false });
      continue;
    }
    if (s.phase === 'news') {
      s = M.act(s, { t: 'read' });
      continue;
    }
    const y = plan.years[s.year - M.FIRST];
    for (const a of y?.acts ?? []) s = M.act(s, a);
    if (s.poacher && !s.stance[s.poacher]) s = M.act(s, { t: 'poach', a: 'let' });
    if (s.visitor && !s.answer) s = M.act(s, { t: 'answer', a: 'no' });
    if (y?.early) s = M.act(s, { t: 'early', n: Math.min(y.early, M.mostEarly(s)) });
    if (y?.save) s = M.act(s, { t: 'save', n: Math.min(y.save, M.mostSave(s)) });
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
  const out: Change[] = [],
    seen: State[] = [];
  const end = replay(seed, plan, (s) => seen.push(s));
  // The facts behind each one, for the report.
  const usd = (n: number) => `$${Math.round(n)}M`,
    fightIn = (year: number) => end.crises.findIndex((c) => c.year === year),
    called = (k: number) => (k === 2 ? 'The war' : 'A crisis');
  const chance = (s: State) => {
    const k = fightIn(s.year);
    return k < 0 ? `Nothing came that year. The chance was ${M.odds(s)}%.` : `${called(k)} came that year. The chance was ${M.odds(s)}%.`;
  };
  const designs = [...end.old, end.plane, ...(end.next ? [end.next] : [])];
  const starts = (s: State) => {
    const n = s.next!,
      was = s.plane,
      b = end.breaks
        .map((y, i) => ({ y, i }))
        .filter((x) => x.y > was.begun && x.y < s.year)
        .at(-1),
      on = n === undefined ? 0 : s.ready;
    const nm = b && M.BREAKS[b.i]!.name;
    return `${nm ? `${nm[0]!.toUpperCase()}${nm.slice(1)} came in ${b.y}. You started the ${n.name} in ${s.year}.` : `It was ready in ${on}.`}${on > end.year ? ` The war came in ${end.year}, before it was finished.` : ''}`;
  };
  let about = 'visitors';
  const alter = (text: string, f: (years: Year[]) => void, why = '') => {
    const p = structuredClone(plan);
    while (p.years.length < seen.length) p.years.push({ acts: [], order: 0, all: true, early: 0, save: 0 });
    f(p.years);
    out.push({ text, about, why, plan: p });
  };
  const answer = (a: 'fit' | 'later' | 'no' | 'legs' | 'climb') => (y: Year) => {
    y.acts = [...y.acts.filter((x) => x.t !== 'answer'), { t: 'answer', a }];
    const at = (x: Act) => (x.t === 'choose' ? 0 : x.t === 'answer' ? 1 : 2);
    y.acts.sort((p, q) => at(p) - at(q));
  };
  /** What a year of research brought. */
  const found = (s: State, after: State): string => {
    if (s.lab === 'gadgets') {
      const id = Object.keys(after.moved).find((x) => after.moved[x] !== s.moved[x]),
        user = designs.find((d) => d.begun > s.year);
      return `It cost ${usd(s.labBill)}. ${id ? `It brought ${M.low(M.item(id).name)} forward to ${after.moved[id]}. ` : ''}${user ? `The first plane to get the better gadgets was the ${user.name}, started in ${user.begun}.` : 'No plane was started after it, so nothing got the better gadgets.'}`;
    }
    const k = s.breaks.findIndex((y, j) => after.breaks[j]! < y),
      bill = `It cost ${usd(s.labBill)}.`;
    if (k < 0) return `${bill} It did nothing, because the breakthrough was coming the next year anyway.`;
    const nm = M.BREAKS[k]!.name,
      came = end.breaks[k]!,
      user = designs.find((d) => d.begun >= came),
      Nm = nm[0]!.toUpperCase() + nm.slice(1);
    return came > end.year
      ? `${bill} ${Nm} still hadn’t come when the war did.`
      : !user
        ? `${bill} ${Nm} came in ${came}, and no plane was ever started after it.`
        : user.begun > came
          ? `${bill} ${Nm} came in ${came}, and nothing used it until the ${user.name}, started in ${user.begun}.`
          : `${bill} ${Nm} came in ${came}, in time for the ${user.name}.`;
  };
  if (seen.filter((s) => s.lab).length > 1) {
    about = 'research';
    alter(
      'you’d never paid for research',
      (ys) =>
        ys.forEach((y) => {
          y.acts = y.acts.filter((a) => a.t !== 'research');
        }),
      `You paid for ${seen.filter((s) => s.lab).length} years of it, for ${usd(seen.reduce((q, s) => q + s.labBill, 0))} in all.`,
    );
  }
  const heavy = plan.years[0]?.acts.some((a) => a.t === 'choose' && a.heavy);
  about = 'the first choice';
  alter(`you’d picked the ${heavy ? 'light' : 'heavy'} Lancer`, (ys) => {
    ys[0]!.acts = ys[0]!.acts.map((a) => (a.t === 'choose' ? { ...a, heavy: !heavy } : a));
  });
  about = 'visitors';
  const yes = (s: State) => (s.visitor === 'contest' ? ('legs' as const) : ('fit' as const));
  const no = seen.filter((s) => s.visitor && s.answer === 'no').length;
  if (no > 1)
    alter(`you’d said yes each of the ${no} times you said no`, (ys) =>
      seen.forEach((s, i) => {
        if (s.answer === 'no') answer(yes(s))(ys[i]!);
      }),
    );
  if (seen.filter((s) => s.answer === 'fit').length > 2)
    alter('you’d said no to everybody', (ys) =>
      seen.forEach((s, i) => {
        if (s.visitor) answer('no')(ys[i]!);
      }),
    );
  seen.forEach((s, i) => {
    const y = plan.years[i],
      in_ = `in ${s.year}`,
      name = s.plane.name;
    about = `door ${s.year}`;
    if (s.visitor && s.visitor !== 'contest') {
      const v = M.item(s.visitor),
        what = M.low(v.name);
      if (s.answer === 'no')
        alter(`you’d said yes to ${v.by} about ${what} ${in_}`, (ys) => answer('fit')(ys[i]!), `You said no, which cost 1 slice.`);
      else if (s.answer) alter(`you’d said no to ${v.by} about ${what} ${in_}`, (ys) => answer('no')(ys[i]!));
    } else if (s.visitor)
      for (const a of ['legs', 'climb'] as const)
        if (s.answer !== a)
          alter(`you’d built the ${M.drawing(s).name} for ${a === 'legs' ? 'range' : 'climb'} in the ${s.year} contest`, (ys) =>
            answer(a)(ys[i]!),
          );
    if (s.poacher) {
      about = `poacher ${s.poacher}`;
      const p = M.POACHERS[s.poacher]!,
        was = s.stance[s.poacher],
        said = { assist: `helped ${p.name}`, let: `left ${p.name} alone`, sabotage: `undercut ${p.name}` };
      for (const a of ['assist', 'let', 'sabotage'] as const)
        if (a !== was)
          alter(
            `you’d ${said[a]} ${in_}`,
            (ys) => {
              ys[i]!.acts = [...ys[i]!.acts.filter((x) => x.t !== 'poach'), { t: 'poach', a }];
            },
            `You ${said[was ?? 'let']}.`,
          );
    }
    about = `drawing ${s.year}`;
    const begun = y?.acts.find((a) => a.t === 'clean'),
      fix = y?.acts.find((a) => a.t === 'fix');
    if (s.next && s.next.begun === s.year && begun) {
      const move = (to: number, text: string, why: string) => {
        const busy = plan.years.some((q, k) => k < to && k !== i && to - k < M.YEARS && q.acts.some((a) => a.t === 'clean'));
        if (to >= 0 && to < seen.length && !busy)
          alter(
            text,
            (ys) => {
              ys[i]!.acts = ys[i]!.acts.filter((a) => a.t !== 'clean');
              if (to < i) ys[to]!.acts = ys[to]!.acts.filter((a) => a.t !== 'fix');
              for (let j = Math.min(i, to); j <= Math.max(i, to); j++)
                if (j !== i) ys[j]!.acts = ys[j]!.acts.filter((a) => a.t !== 'clean');
              ys[to]!.acts.push(begun);
            },
            why,
          );
      };
      const nm = s.next.name;
      const skipped = (to: number) => {
        const j = plan.years.findIndex((q, k) => k >= to && k < i && q.acts.some((a) => a.t === 'clean'));
        return j >= 0 ? seen[j]?.next?.name : undefined;
      };
      const sooner = (to: number, how: string) => {
        const x = skipped(to);
        return x
          ? `you’d skipped the ${x}, and started the ${nm} in ${M.FIRST + to}`
          : `you’d started the ${nm} ${how} sooner, in ${M.FIRST + to}`;
      };
      move(i - 1, sooner(i - 1, 'a year'), starts(s));
      move(i - 2, sooner(i - 2, 'two years'), starts(s));
      move(i + 1, `you’d started the ${nm} a year later, in ${s.year + 1}`, starts(s));
      const slicesFor = begun.t === 'clean' ? M.cleanCost(begun.items) : M.CLEAN;
      alter(
        `you’d never started the ${nm}`,
        (ys) => {
          ys[i]!.acts = ys[i]!.acts.filter((a) => a.t !== 'clean');
        },
        `Starting it cost $${M.DRAW}M a year and ${slicesFor} slice${slicesFor === 1 ? '' : 's'}, or about ${usd(slicesFor * M.worthOf(s))} more. ${s.ready > end.year ? `The war came in ${end.year}, before it was finished. ${s.year === end.year ? `The chance that year was ${M.odds(s)}%.` : ''}` : `It was ready in ${s.ready}.`}`,
      );
      if (begun.t === 'clean') {
        alter(`you’d made the ${nm} ${begun.long ? 'light' : 'heavy'}`, (ys) => {
          ys[i]!.acts = ys[i]!.acts.map((a) => (a.t === 'clean' ? { ...a, long: !a.long } : a));
        });
        if (begun.old || M.aged(s))
          alter(`you’d made the ${nm} ${begun.old ? 'the latest thing' : 'a previous-generation plane'}`, (ys) => {
            ys[i]!.acts = ys[i]!.acts.map((a) => (a.t === 'clean' ? { ...a, old: !a.old } : a));
          });
        for (const { id } of M.ITEMS.filter((x) => x.inquiry))
          if (!begun.items.includes(id) && M.since(s, id) <= s.year)
            alter(`you’d designed ${M.low(M.item(id).name)} into the ${nm}`, (ys) => {
              ys[i]!.acts = ys[i]!.acts.map((a) => (a.t === 'clean' ? { ...a, items: [...a.items, id] } : a));
            });
      }
    } else if (!s.next && !begun) {
      about = 'starting again';
      if (s.year > M.FIRST)
        for (const long of [false, true]) {
          const b = M.kinds(s),
            items = [...new Set([...s.plane.items.filter((x) => !M.item(x).contest), ...M.kit(s.year, b)])];
          alter(
            `you’d started a new ${long ? 'heavy' : 'light'} plane ${in_}`,
            (ys) => {
              ys[i]!.acts = [...ys[i]!.acts.filter((a) => a.t !== 'fix'), { t: 'clean', long, items }];
            },
            `Nothing was being drawn that year. The ${name} dated from ${s.plane.begun}.`,
          );
        }
      const before = structuredClone(s);
      before.fixed = null;
      for (const f of M.fixes(before)) {
        about = `${f} ${name}`;
        if (
          (f === 'engine' || f === 'stretch' || (f.startsWith('fit:') && M.item(f.slice(4)).inquiry)) &&
          !(fix?.t === 'fix' && fix.f === f)
        )
          alter(
            `you’d ${f === 'engine' ? `given the ${name} another engine` : f === 'stretch' ? `made the ${name} longer` : `fitted ${M.low(M.item(f.slice(4)).name)} to the ${name}`} ${in_}`,
            (ys) => {
              ys[i]!.acts = [...ys[i]!.acts.filter((a) => a.t !== 'fix'), { t: 'fix', f }];
            },
            s.fixed ? 'You spent that year’s fix on something else.' : 'You didn’t change it at all that year.',
          );
      }
    }
    for (const a of y?.acts ?? [])
      if (a.t === 'scrap' || a.t === 'guard') {
        about = `retiring ${a.v}`;
        alter(`you’d kept the ${a.v} in ${s.year}`, (ys) => {
          ys[i]!.acts = ys[i]!.acts.filter((x) => JSON.stringify(x) !== JSON.stringify(a));
        });
        alter(a.t === 'guard' ? `you’d scrapped the ${a.v} in ${s.year}` : `you’d sent the ${a.v} to the Guard in ${s.year}`, (ys) => {
          ys[i]!.acts = ys[i]!.acts.map((x) =>
            JSON.stringify(x) !== JSON.stringify(a) ? x : a.t === 'guard' ? { t: 'scrap', v: a.v, no: [] } : { t: 'guard', v: a.v },
          );
        });
      }
    about = `buying ${s.year}`;
    if (y && !y.all && M.most(s) > 20)
      alter(
        `you’d bought every ${name} you could ${in_}`,
        (ys) => {
          ys[i]!.all = true;
        },
        `You bought ${s.order} of the ${M.most(s)} you could have. ${chance(s)}`,
      );
    if (s.order > 20)
      alter(
        `you’d bought no ${name}s ${in_}, and saved the money`,
        (ys) => {
          ys[i]!.all = false;
          ys[i]!.order = 0;
        },
        `You bought ${s.order}, for ${usd((s.order * M.price(s.plane)) / 1e6)}. ${chance(s)}`,
      );
    if (M.canEarly(s) && !s.ahead)
      alter(
        `you’d bought the ${s.next!.name} in ${s.year}, before it was finished`,
        (ys) => {
          ys[i]!.early = 9999;
          ys[i]!.order = 0;
          ys[i]!.all = false;
        },
        chance(s),
      );
    if (s.ahead)
      alter(
        `you hadn’t bought unfinished ${s.next!.name}s ${in_}`,
        (ys) => {
          ys[i]!.early = 0;
          ys[i]!.all = true;
        },
        `You bought ${s.ahead}, for ${usd((s.ahead * M.earlyPrice(s.next!)) / 1e6)}. One in four couldn’t fly, and the rest fought half as well. ${chance(s)}`,
      );
    if (s.next && M.cash(s) > 5) {
      const can = Math.floor(M.cash(s));
      if (s.save < can * 0.9)
        alter(
          `you’d saved everything ${in_} for the ${s.next.name}`,
          (ys) => {
            ys[i]!.save = 9999;
            ys[i]!.order = 0;
            ys[i]!.all = false;
            ys[i]!.early = 0;
          },
          `${s.order ? `You bought ${s.order} ${name}s` : 'You bought nothing'}${M.left(s) >= 5 ? `, and lost half of the ${usd(M.left(s))} you had left` : ''}. ${chance(s)}`,
        );
      if (s.save)
        alter(
          `you’d bought ${M.most(s) || s.plane.built < s.plane.plan ? `${name}s` : 'nothing'} ${in_}, and saved nothing for the ${s.next.name}`,
          (ys) => {
            ys[i]!.save = 0;
            ys[i]!.all = true;
          },
          `You put ${usd(s.save)} in the jar. ${s.ready > end.year ? `The war came in ${end.year}, before you could spend it.` : chance(s)}`,
        );
    }
    about = `depot ${s.year}`;
    if (!s.refit) {
      for (const r of M.refits(s))
        if (r.cost <= M.cash(s))
          alter(
            `you’d refitted the ${name}s with ${r.id === 'engine' ? 'a new engine' : M.low(M.item(r.id).name)} ${in_}`,
            (ys) => {
              ys[i]!.acts.push({ t: 'refit', id: r.id });
            },
            `It would have cost ${usd(r.cost)}. ${chance(s)}`,
          );
      for (const b of s.fleet) {
        const v = M.titled(b),
          r = M.overhaul(s, v);
        if (r && r.cost <= M.cash(s))
          alter(
            `you’d had the ${v}s overhauled ${in_}`,
            (ys) => {
              ys[i]!.acts.push({ t: 'refit', id: 'overhaul', v });
            },
            `They were worn out: ${Math.round(M.fitNow(b) * 100)} in 100 could fly. It would have cost ${usd(r.cost)}. ${chance(s)}`,
          );
      }
    } else
      alter(
        `you hadn’t sent any planes to the depot ${in_}`,
        (ys) => {
          ys[i]!.acts = ys[i]!.acts.filter((a) => a.t !== 'refit');
        },
        `${s.fleet.filter((b) => b.away).reduce((q, b) => q + b.n, 0)} of them were away for the year. ${chance(s)}`,
      );
    about = `research ${s.year}`;
    if (s.lab)
      alter(
        `you hadn’t paid for research into ${s.lab} ${in_}`,
        (ys) => {
          ys[i]!.acts = ys[i]!.acts.filter((a) => a.t !== 'research');
        },
        found(s, seen[i + 1] ?? end),
      );
    else
      for (const lab of ['engines', 'wings', 'gadgets'] as const)
        if (!M.refuse({ ...s, order: 0, ahead: 0 }, { t: 'research', lab }))
          alter(`you’d paid for research into ${lab} ${in_}`, (ys) => {
            ys[i]!.acts.push({ t: 'research', lab });
          });
  });
  return out;
}
export interface Lesson {
  text: string;
  why: string;
  r: Result;
}
/** What each type cost over the campaign, and what it was worth when the war came. */
export interface Spent {
  name: string;
  bought: number;
  cost: number;
  worth: number;
}
export interface Lessons {
  spent: Spent[];
  tried: number;
  wins: number;
  top: Result;
  base: Result;
  best: Lesson[];
  together: Lesson[];
  worst: Lesson[];
}
/** The three findings: the changes that would have helped most, but always with any last-minute one that would have won it. */
function pick<T extends Change & { r: Result }>(all: T[], base: Result, plan: Plan): T[] {
  const good = all.filter((c) => c.r.score > base.score + 0.01 && c.r.country !== 'NO VERDICT'),
    whole = good.some((c) => c.about === 'research'),
    xs = good.filter((c) => !whole || !c.about.startsWith('research ')),
    top = xs.slice(0, 3);
  const last = xs.find((c) => c.r.country === 'VICTORY' && c.about.endsWith(` ${M.FIRST + plan.years.length - 1}`));
  return last && !top.includes(last) ? [...top.slice(0, 2), last] : top;
}
/** The changes that would have helped most, then the best few together; or, after a win, the ones that would have lost it.
 *  It takes hundreds of replays, so it yields between them and the page can stay awake. */
export function* lessons(seed: number, log: Act[]): Generator<number, Lessons> {
  const plan = planOf(seed, log),
    base = result(replay(seed, plan));
  function* rank(p: Plan): Generator<number, (Change & { r: Result })[]> {
    const out: (Change & { r: Result })[] = [],
      all = changes(seed, p);
    for (const c of all) {
      out.push({ ...c, r: result(replay(seed, c.plan)) });
      yield out.length / all.length;
    }
    const seen = new Set<string>();
    return out
      .sort((a, b) => b.r.score - a.r.score)
      .filter((c) => !seen.has(c.about + (c.r.score < base.score)) && seen.add(c.about + (c.r.score < base.score)));
  }
  const won = base.country === 'VICTORY',
    first = yield* rank(plan),
    best = won ? [] : pick(first, base, plan),
    together: Lesson[] = [];
  if (best[0] && best[0].r.country !== 'VICTORY') {
    let now = first[0]!;
    together.push(now);
    for (let i = 0; i < 4 && now.r.country !== 'VICTORY'; i++) {
      const n = (yield* rank(now.plan))[0];
      if (!n || n.r.score <= now.r.score + 0.01) break;
      now = n;
      together.push(n);
    }
  }
  // Whole other campaigns, started at other times, by somebody who knows what's coming.
  const others = hindsight(seed, plan);
  let wins = 0,
    top = base;
  for (const p of others) {
    const r = result(replay(seed, p));
    wins += +(r.country === 'VICTORY');
    if (r.score > top.score) top = r;
    yield 1;
  }
  return {
    spent: spending(seed, plan),
    tried: others.length,
    wins,
    top,
    base,
    best,
    together: together.length > 1 ? together : [],
    worst: won
      ? first
          .filter((c) => c.r.country !== 'VICTORY')
          .sort((a, b) => a.r.score - b.r.score)
          .slice(0, 3)
      : [],
  };
}
function spending(seed: number, plan: Plan): Spent[] {
  const by = new Map<string, Spent>(),
    add = (name: string) => {
      let x = by.get(name);
      if (!x) by.set(name, (x = { name, bought: 0, cost: 0, worth: 0 }));
      return x;
    };
  const end = replay(seed, plan, (s) => {
    if (s.order) {
      const x = add(s.plane.name);
      x.bought += s.order;
      x.cost += (s.order * M.price(s.plane)) / 1e6;
    }
    if (s.ahead) {
      const x = add(s.next!.name);
      x.bought += s.ahead;
      x.cost += (s.ahead * M.earlyPrice(s.next!)) / 1e6;
    }
  });
  for (const r of end.report?.halves ? end.report.rows : []) {
    const x = by.get(r.name.split(' ')[0]!);
    if (x) x.worth += r.worth;
  }
  return end.report?.halves ? [...by.values()] : [];
}
/** Sixty-four plain campaigns: the same Lancer and the same answers, no extras but what suits the war the player got, and one or two new planes begun in different years. */
function hindsight(seed: number, plan: Plan): Plan[] {
  const war = replay(seed, plan).crises[2]!,
    years = war.year - M.FIRST + 1,
    out: Plan[] = [],
    useful = M.kit(war.year, war.maybe);
  for (const first of [1, 2, 3, 4])
    for (const gap of [0, 2, 3, 4])
      for (const long of [false, true])
        for (const extra of [[], useful]) {
          const ys: Year[] = Array.from({ length: years }, (_, i) => ({
            acts: (plan.years[i]?.acts ?? []).filter((a) => a.t === 'choose' || a.t === 'answer' || a.t === 'poach'),
            order: 0,
            all: true,
            early: 0,
            save: 0,
          }));
          for (const at of gap ? [first, first + gap] : [first])
            if (ys[at]) {
              const y = M.FIRST + at,
                gun = M.bestGun(y) ?? 'cannon';
              ys[at]!.acts.push({ t: 'clean', long, items: [gun, 'tooling', ...extra].filter((i) => M.item(i).from <= y) });
            }
          out.push({ years: ys });
        }
  return out;
}
