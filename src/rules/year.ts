/** The start of a campaign, the end of each year, and how it all ends. */
import { BREAKS, CORNERS, GADGETS, SPREAD } from '../content/developments.ts';
import { FIRST, PLANS, SLICES, WEAR } from '../content/economy.ts';
import { DECADES, POACHERS } from '../content/services.ts';
import { CRISES, HALF, ODDS, PLACES, RIVALS, TALL, TRAP, WAR } from '../content/wars.ts';
import { FATES, OUTCOMES, REMOVED, STORIES } from '../content/words.ts';
import { fight, mustered, outrun, toll } from './fight.ts';
import { hint } from './forecast.ts';
import { congress, grown, jarred, left, nextBreak, nextGadget, slice, worthOf } from './money.ts';
import { note, possible } from './moves.ts';
import { blank, CONTEST, drawing, item, lancer, limit, low, price, shape, since, some, stats, techAt, titled, worn } from './plane.ts';
import type { Batch, Need, News, State } from './types.ts';
import { crisis, gone, guessAt, isWar, kinds, listed, maybe, rival, sends, sentIn, sworn, vote } from './war.ts';

function rng(seed: number) {
  let a = (seed ^ 0x9e3779b9) >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let x = Math.imul(a ^ (a >>> 15), 1 | a);
    x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x;
    return ((x ^ (x >>> 14)) >>> 0) / 4294967296;
  };
}
const take = <T>(r: () => number, xs: T[]) => xs.splice(Math.floor(r() * xs.length), 1)[0]!;
/** Which Poacher turns up in each decade, and when. They have their own dice, so that they don't change the rest of the campaign. */
function poachers(seed: number): State['offers'] {
  const r = rng(seed * 97 + 13),
    pool = Object.keys(POACHERS) as Need[];
  return DECADES.map((decade) => {
    const kind = take(r, pool);
    return { kind, year: Math.max(decade, POACHERS[kind].from) + Math.floor(r() * SPREAD) };
  });
}
export function newGame(seed: number): State {
  const r = rng(seed),
    needs: Need[] = ['pole', 'dogfight', 'long', 'front', 'small'],
    a = take(r, needs),
    b = take(r, needs),
    x = take(r, needs),
    y = take(r, needs);
  const gap = () => {
    let q = 0;
    while (r() * 100 >= ODDS[q]!) q++;
    return q;
  };
  const y1 = FIRST + gap(),
    y2 = y1 + 1 + gap(),
    y3 = y2 + 1 + gap(),
    flip = <T>(p: T[]) => (r() < 0.5 ? p : p.reverse()),
    slip = () => Math.floor(r() * 3) - 1;
  const arrive = RIVALS.flatMap((v) => (v.from ? [v.from + slip()] : []));
  // One breakthrough every three years or so. Word gets out one or two years before.
  const breaks = BREAKS.map((b) => b.from + Math.floor(r() * SPREAD)),
    heard = breaks.map((y) => y - 1 - Math.floor(r() * 2));
  const s: State = {
    seed,
    year: FIRST,
    phase: 'choice',
    past: 0,
    quiet: 0,
    fought: [],
    crises: [
      { year: y1, need: a, maybe: flip([a, x]), place: PLACES[0] },
      { year: y2, need: b, maybe: flip([b, y]), place: PLACES[1] },
      { year: y3, need: a, maybe: [a, b], place: PLACES[2] },
    ],
    arrive,
    early: RIVALS.flatMap((v) => (v.from ? [v.from - 1] : [])),
    late: RIVALS.flatMap((v) => (v.from ? [v.from + 1] : [])),
    breaks,
    heard,
    due: [...breaks],
    funded: { engines: 0, wings: 0, gadgets: 0 },
    moved: {},
    lab: null,
    labBill: 0,
    save: 0,
    jar: 0,
    saved: 0,
    slices: SLICES,
    offers: poachers(seed),
    poacher: null,
    stance: {},
    navy: 0,
    carry: 0,
    extra: 0,
    plane: lancer(false),
    old: [],
    next: null,
    ready: 0,
    fleet: [],
    guard: [],
    visitor: null,
    answer: null,
    owed: [],
    fixed: null,
    corner: '',
    order: 0,
    refit: null,
    told: [],
    spent: 0,
    ahead: 0,
    news: [],
    card: [],
    trail: [],
    report: null,
    end: null,
  };
  open(s);
  return s;
}
function open(s: State): void {
  const r = rng(s.seed * 31 + s.year * 7919),
    d = drawing(s),
    pool = possible(s, d).filter((i) => !d.asked.includes(i.id) && !s.owed.some((o) => o.id === i.id));
  const contest =
    !CONTEST.some((c) => d.items.includes(c) || d.asked.includes(c)) &&
    r() < (kinds(s).some((n) => n === 'long' || n === 'pole') ? 0.35 : 0.15);
  const guns = pool.filter((i) => i.gun && since(s, i.id) >= s.year - 1);
  s.visitor = contest ? 'contest' : guns.length && r() < 0.5 ? take(r, guns).id : pool.length ? take(r, pool).id : null;
  // A Poacher takes that year's visit.
  s.poacher = s.offers.find((o) => o.year === s.year && !s.stance[o.kind])?.kind ?? null;
  if (s.poacher) s.visitor = null;
  s.answer = null;
  s.fixed = null;
  s.order = 0;
  s.refit = null;
  s.spent = 0;
  s.ahead = 0;
  s.lab = null;
  s.labBill = 0;
  s.save = 0;
  const cs = CORNERS.filter((c) => !d.faults.includes(c.id));
  s.corner = cs.length ? take(r, cs).id : '';
}
/** Old planes get a year's notice: the Major says when the Rival may outrun them, and Miss Pruitt when they start to wear out. */
function warnings(s: State): News[] {
  const news: News[] = [],
    next = guessAt(s, s.year + 1)[1],
    theirs = RIVALS[Math.min(RIVALS.length - 1, Math.ceil(next - 0.01))]!,
    tell = (bs: Batch[], key: (name: string) => string, say: (names: string[]) => News) => {
      const names = [...new Set(bs.map((b) => b.name))].filter((x) => !s.told.includes(key(x)));
      if (names.length) news.push(say(names));
      s.told.push(...names.map(key));
    };
  tell(
    s.fleet.filter((b) => outrun(b, next)),
    (x) => `slow ${x} ${theirs.name}`,
    (names) => STORIES.outrun(names, theirs.name, theirs.speed, Math.round(TALL * 100)),
  );
  tell(
    s.fleet.filter((b) => worn({ used: (b.used ?? 0) + 1 })),
    (x) => `worn ${x}`,
    (names) => STORIES.worn(names, Math.round(WEAR.ready * 100), Math.round(WEAR.keep * 100)),
  );
  return news;
}
export function submit(s: State): void {
  const p = s.plane,
    news: News[] = [];
  s.carry = Math.floor(left(s) / 2);
  s.extra = 0;
  s.saved = 0;
  {
    const j = jarred(s);
    s.jar = j.jar;
    if (j.navy) news.push(STORIES.jar(s.next!.name, j.navy, j.jar));
  }
  if (s.order || s.ahead) s.fleet = mustered(s);
  if (s.ahead) {
    s.next!.built += s.ahead;
    note(
      s,
      s.next!,
      `${s.ahead} were bought before the drawings were finished. The test pilots and the squadrons are now the same people.`,
    );
  }
  if (s.order) {
    if (p.sold !== shape(p)) {
      p.marks++;
      p.sold = shape(p);
    }
    if (!p.built)
      note(s, p, `Entered service${p.faults.length ? `, with ${p.faults.length} known fault${p.faults.length > 1 ? 's' : ''}` : ''}.`);
    p.built += s.order;
  }
  s.trail.push({ year: s.year, name: p.name, weight: p.weight, price: price(p) });
  const c = crisis(s);
  if (c.year === s.year) {
    const war = isWar(s),
      r = rival(s),
      rep = fight(s, war ? c.maybe : [c.need], r),
      ratio = rep.total / c.sent,
      present = s.fleet.reduce((t, b) => t + (b.away ? 0 : b.n), 0) >= 20,
      them = sends(r, c.sent).map((x) => x.name);
    s.report = rep;
    if (war) {
      toll(s, rep, [0.45, 0.3, 0.15][warEnds(ratio)]!);
      return ending(s, ratio);
    }
    const last = s.fleet.length ? titled(s.fleet.at(-1)!) : p.name,
      scene = STORIES.scene(
        c.place,
        listed(r, c.sent),
        rep.need,
        ratio < 1 ? (rep.halves ?? []).filter((h) => h.worth < h.sent).map((h) => h.kind) : [],
        sworn(s),
      );
    const lose = (f: number) => {
      toll(s, rep, f);
      for (const x of rep.rows) s.fleet[x.of]!.n -= x.lost;
      s.fleet = s.fleet.filter((b) => b.n > 0);
      return rep.lost;
    };
    const force0 = s.fleet.map((b) => ({ ...b }));
    const held = present && ratio >= 1,
      half = vote(s, held);
    s.fought.push({
      year: s.year,
      place: c.place,
      said: s.crises[s.past]!.maybe,
      kind: c.need,
      how: held ? 'held' : present ? 'beaten' : 'absent',
      sent: c.sent,
      worth: rep.total,
      lost: 0,
      shot: 0,
      half,
    });
    // The seed only decides the crises. What the war will be is up to how they went.
    s.crises[2]!.maybe = s.crises[2]!.maybe.map((n, i) => (i === s.past ? half : n));
    s.crises[2]!.need = s.crises[2]!.maybe[0]!;
    s.past++;
    s.quiet = 0;
    if (present)
      s.arrive.forEach((y, i) => {
        if (y <= s.year) s.late[i] = s.early[i] = y;
        else s.early[i] = Math.max(s.early[i]!, s.year + 1);
      });
    if (held) {
      const n = lose(0.15);
      slice(s, 3);
      s.navy = Math.max(0, s.navy - 6);
      let sooner = '';
      s.arrive.forEach((y, i) => {
        if (!sooner && y > s.year + 1) {
          s.arrive[i]!--;
          s.early[i]!--;
          s.late[i]!--;
          sooner = RIVALS[i + 1]!.name;
        }
      });
      news.push(STORIES.held(last, c.place, scene, rep.shot, n, sooner));
      note(s, p, `Held ${c.place}. The Rival took notes.`);
    } else if (present) {
      const seat = s.fleet.every((b) => some(b, (i) => i.crewsLive)),
        n = lose(0.45);
      slice(s, seat ? -1 : -2);
      s.extra = grown(s, 15);
      news.push(STORIES.beaten(c.place, scene, rep.shot, n, seat, s.extra, p.name));
      note(s, p, `Beaten over ${c.place}. ${seat ? 'Most of the crews got out.' : 'Crews were lost.'}`);
    } else {
      toll(s, rep, 1);
      s.fleet = s.fleet.filter((b) => b.away);
      slice(s, -4);
      s.navy += 6;
      news.push(STORIES.absent(c.place, scene, s.fleet.length > 0));
      note(s, p, `Wasn’t at ${c.place}. Others went, in older planes.`);
    }
    Object.assign(s.fought.at(-1)!, { lost: rep.lost, shot: rep.shot });
    news.push(STORIES.vote(c.need, half, held, gone(s).includes(half)));
    // Keeping a hopeless plane is a decision too.
    const trap = present
      ? rep.rows
          .map((x) => ({ x, b: force0[x.of]! }))
          .filter(({ x, b }) => x.front > 0 && x.duel < TRAP && x.lost >= 15 && !some(b, (i) => i.crewsLive))
          .sort((p, q) => q.x.lost - p.x.lost)[0]
      : undefined;
    if (trap) {
      slice(s, -1);
      news.push(STORIES.trap(trap.x.name, trap.x.duel, them, trap.x.lost, trap.b.year, worthOf(s)));
      note(
        s,
        s.old.find((d) => d.name === trap.b.name) ?? s.plane,
        `Sent to the front at ${c.place}, because there was nothing better to send.`,
      );
    }
    const sent = sentIn(s, s.year + 1),
      more = isWar(s) ? WAR[1] : CRISES[s.past]![1];
    news.push(
      isWar(s)
        ? STORIES.warNext(kinds(s), sent, more, hint(kinds(s)))
        : STORIES.crisisNext(
            maybe(s),
            sent,
            more,
            sworn(s).filter((k) => !maybe(s).includes(k)),
          ),
    );
  } else s.quiet++;
  for (const b of [...s.fleet, ...s.guard]) delete b.away;
  if (!some(p, (i) => i.navyLeaves)) s.navy = Math.max(0, s.navy + (s.order || s.ahead || s.spent || s.lab ? -3 : 3));
  if (s.lab === 'gadgets') {
    const id = nextGadget(s);
    s.funded.gadgets++;
    if (id) {
      const was = since(s, id);
      s.moved = { ...s.moved, [id]: Math.max(s.year + 1, was - GADGETS.sooner) };
      news.push(STORIES.hurried(item(id).name, since(s, id), was));
    }
  } else if (s.lab) {
    // Both move together, so a rumor stays true. Nothing can come in a year that's already over.
    const i = nextBreak(s, s.lab)!;
    s.funded[s.lab]++;
    if (s.breaks[i]! > s.year + 1) {
      s.breaks[i]!--;
      s.heard[i]!--;
    }
  }
  for (const b of s.fleet) b.used = (b.used ?? 0) + 1;
  for (const b of s.guard) b.used = (b.used ?? 0) + WEAR.guard;
  s.year++;
  news.push(...warnings(s));
  for (const o of s.owed.filter((x) => x.due <= s.year)) {
    slice(s, -3);
    s.owed = s.owed.filter((x) => x !== o);
    news.push(STORIES.letter(item(o.id).by, low(item(o.id).name), o.due - 3, worthOf(s)));
    note(s, drawing(s), `Was still without ${low(item(o.id).name)}. The promise was found in writing, and was genuine.`);
  }
  if (s.next && s.ready <= s.year) {
    const old = s.plane;
    s.old.push(old);
    s.plane = s.next;
    s.next = null;
    s.saved = s.jar;
    s.jar = 0;
    const st = stats(s.plane);
    news.push(STORIES.ready(s.plane.name, st.speed, st.climb, price(s.plane), old.name));
  }
  s.breaks.forEach((y, i) => {
    const b = BREAKS[i]!,
      due = s.due[i]!,
      more = congress(s) - congress({ ...s, due: s.due.filter((_, k) => k !== i) });
    if (y === s.year) {
      const x = stats(blank(y, false, techAt(s.breaks, y - 1))),
        z = stats(blank(y, false, techAt(s.breaks, y)));
      news.push(STORIES.breakthrough(b, due > y ? due : null, more, x.speed, z.speed, s.next?.name));
    } else if (due === s.year) news.push(STORIES.heard(b.name, y, more));
  });
  const q = s.plane;
  if (price(q) <= limit(q)) q.warned = false;
  else if (!q.warned) {
    q.warned = true;
    news.push(STORIES.warned(q.name, price(q), limit(q), q.plan, PLANS[PLANS.indexOf(q.plan) + 1]!));
  } else {
    q.warned = false;
    const was = q.plan,
      cost = price(q);
    q.plan = PLANS[PLANS.indexOf(q.plan) + 1]!;
    news.push(STORIES.cut(q.name, cost, was, q.plan, q.built, price(q)));
    note(s, q, `Congress cut the order from ${was} to ${q.plan}, because of the price. This raised the price.`);
  }
  if (s.slices <= 0) {
    s.news = news;
    finish(s, ...REMOVED);
    return;
  }
  s.news = news;
  s.phase = news.length ? 'news' : 'desk';
  open(s);
}
function finish(s: State, country: string, line: string, you: string, youLine: string): void {
  s.phase = 'end';
  s.end = { country, line, you, youLine };
}
export const warEnds = (ratio: number): 0 | 1 | 2 => (ratio >= 1 ? 2 : ratio >= HALF ? 1 : 0);
/** How big your empire is once it's over: 0 is small, 1 is fair, 2 is large. */
export const mood = (slices: number): 0 | 1 | 2 => (slices >= 7 ? 2 : slices >= 4 ? 1 : 0);
function ending(s: State, ratio: number): void {
  s.slices = Math.max(1, s.slices - s.owed.length); // everybody still holding a promise turns up at the end
  const w = warEnds(ratio),
    o = OUTCOMES[w]!,
    [you, youLine] = FATES[w]![mood(s.slices)]!;
  note(s, s.plane, o.card);
  finish(s, o.name, o.line, you, youLine);
}
