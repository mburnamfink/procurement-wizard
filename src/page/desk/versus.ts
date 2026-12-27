/** Two planes, nose to nose: the one being drawn, against anything in service. */
import { ui } from '../state.ts';
import { asks } from './outlook.ts';
import { $, SHORT, slices, about, draw, n0, usd } from '../parts.ts';
import type { Batch, Design, Need, State } from '../../rules/types.ts';
import * as M from '../../rules/model.ts';

interface Plane {
  id: string;
  name: string;
  sub: string;
  d: Design;
  b: Batch;
  price: number;
}
interface Axis {
  name: string;
  /** 1 is just good enough. */
  of: (p: Plane) => number;
  say: (p: Plane) => string;
  /** The war, or the next crisis, may be this. */
  hot?: boolean;
}
const NEW = 'new';
const low = (t: string) => t[0]!.toLowerCase() + t.slice(1);
/** The year the new plane would arrive, which is when it has to be good enough. */
const when = (g: State) => (g.next ? g.ready : g.year + M.YEARS);

/** The next plane with these things on it, whether or not it can be started this year. */
interface Sheet {
  long: boolean;
  old: boolean;
  items: string[];
}
/** What's chosen on the page now. */
export const now = (): Sheet => ({ long: ui.long, old: ui.old, items: ui.picks ?? [] });
export const drawn = (g: State, x: Sheet): Design =>
  g.next ?? M.act({ ...g, fixed: null }, { t: 'clean', ...x }).next ?? M.blank(g.year, x.long);
const made = (g: State, d: Design): Plane => ({
  id: NEW,
  name: d.name,
  sub: g.next ? `ready ${g.ready}` : 'new',
  d,
  b: M.batch(g, d, 1),
  price: M.price(d),
});
/** The new plane, the one on sale now, and every version in service, newest first. */
function planes(g: State, d: Design): Plane[] {
  const all = [made(g, d)],
    now = M.batch(g, g.plane, 1);
  for (const b of [...g.fleet].reverse()) {
    const name = M.titled(b) + (b.guard ? ' (Guard)' : ''),
      n = g.fleet.filter((x) => M.titled(x) === M.titled(b) && !x.guard === !b.guard).reduce((t, x) => t + x.n, 0);
    if (!all.some((p) => p.id === name)) all.push({ id: name, name, sub: `${n0(n)} flying`, d: b.d, b, price: M.price(b.d) });
  }
  if (!all.some((p) => p.id === M.titled(now)) && g.plane.built < g.plane.plan)
    all.splice(1, 0, { id: M.titled(now), name: M.titled(now), sub: 'on sale', d: g.plane, b: now, price: M.price(g.plane) });
  return all;
}
/** The two being compared. Anything that's gone is replaced. */
function pair(all: Plane[]): [Plane, Plane] {
  const [i, j] = ui.pair ?? [NEW, ''],
    a = all.find((p) => p.id === i) ?? all.find((p) => p.id !== j)!,
    b = all.find((p) => p.id === j && p !== a) ?? all.find((p) => p !== a) ?? a;
  return [a, b];
}

function performance(g: State): Axis[] {
  const y = when(g),
    r = M.guessAt(g, y)[1],
    foe = M.foe(r),
    gun = Math.max(...M.sends(r, 9).map((x) => M.RIVALS.find((e) => e.name === x.name)!.kills));
  return [
    { name: 'Speed', of: (p) => p.b.speed / foe.speed, say: (p) => `${n0(p.b.speed)} mph` },
    { name: 'Climb', of: (p) => p.b.climb / foe.climb, say: (p) => `${n0(p.b.climb)} ft/min` },
    { name: 'Turn', of: (p) => p.b.turn / foe.turn, say: (p) => `${p.b.turn.toFixed(1)}°/s` },
    { name: 'Gun', of: (p) => p.b.kills[0] / gun, say: (p) => p.b.kills[0].toFixed(2) },
    { name: 'Load', of: (p) => p.b.load / M.loadNeeded(y), say: (p) => `${n0(p.b.load)} lb` },
    { name: 'Bombs hit', of: (p) => p.b.precise / M.PRECISE.share, say: (p) => `${Math.round(p.b.precise * 100)} in 100` },
    { name: 'Range', of: (p) => p.b.radius / M.FAR, say: (p) => `${n0(p.b.radius)} miles` },
    { name: 'Ready', of: (p) => M.fitNow(p.b) / 0.8, say: (p) => `${Math.round(M.fitNow(p.b) * 100)} in 100` },
  ];
}
function missions(g: State, money: boolean): Axis[] {
  const y = when(g),
    r = M.guessAt(g, y)[1],
    worth = (p: Plane, k: Need) => M.there(p.b, [k], y).share * M.duel(p.b, [k], r, y) * M.fitNow(p.b) * (money ? 1e6 / p.price : 1);
  return (['dogfight', 'pole', 'long', 'small', 'front'] as Need[]).map((k) => ({
    name: SHORT[k],
    of: (p) => worth(p, k),
    say: (p) => worth(p, k).toFixed(2),
    hot: M.kinds(g).includes(k),
  }));
}
const axes = (g: State) => (ui.jobs ? missions(g, ui.perMoney) : performance(g));
/** From the middle to the edge. The ring, where a plane is just good enough, is halfway. Missions vary so much that they need a gentler scale. */
const reach = (v: number) => Math.min(1, Math.max(0, ui.jobs ? Math.sqrt(v / 4) : v / 2));

function spider(ax: Axis[], lines: [Plane, 'a' | 'b' | 'one' | 'ghost'][], big: boolean): string {
  const W = big ? 316 : 84,
    H = big ? 290 : 78,
    R = big ? 112 : 36,
    cx = W / 2,
    cy = H / 2 + (big ? 6 : 1);
  const at = (i: number, f: number): [number, number] => {
      const t = (i / ax.length) * Math.PI * 2 - Math.PI / 2;
      return [cx + Math.cos(t) * R * f, cy + Math.sin(t) * R * f];
    },
    poly = (f: (x: Axis) => number, cls: string) =>
      `<polygon class="${cls}" points="${ax
        .map((x, i) =>
          at(i, f(x))
            .map((n) => n.toFixed(1))
            .join(),
        )
        .join(' ')}"/>`;
  const web = (big ? [0.25, 0.75, 1] : [1]).map((f) => poly(() => f, 'web')).join(''),
    spokes = ax
      .map((x, i) => {
        const [px, py] = at(i, 1);
        return `<line class="web ${x.hot ? 'hot' : ''}" x1="${cx}" y1="${cy}" x2="${px.toFixed(1)}" y2="${py.toFixed(1)}"/>`;
      })
      .join('');
  const dots = ([p, cls]: (typeof lines)[0]) =>
    !big || cls === 'ghost'
      ? ''
      : ax
          .map((x, i) => {
            const [px, py] = at(i, reach(x.of(p)));
            return cls === 'b'
              ? `<rect class="dot b" x="${px - 4.5}" y="${py - 4.5}" width="9" height="9"/>`
              : `<circle class="dot ${cls}" cx="${px}" cy="${py}" r="5"/>`;
          })
          .join('');
  const words = big
    ? ax
        .map((x, i) => {
          const [px, py] = at(i, 1.09),
            side = px > cx + 12 ? 'start' : px < cx - 12 ? 'end' : 'middle';
          return `<text x="${px.toFixed(1)}" y="${(py + 5).toFixed(1)}" text-anchor="${side}" class="${x.hot ? 'hot' : ''}">${x.name}</text>`;
        })
        .join('')
    : '';
  const said = lines
    .filter(([, cls]) => cls !== 'ghost')
    .map(([p]) => `${p.name}: ${ax.map((x) => `${x.name} ${x.say(p)}`).join(', ')}`)
    .join('. ');
  return `<svg class="spider ${big ? 'big' : ''}" viewBox="0 0 ${W} ${H}" ${big ? `role="img" aria-label="${said}"` : 'aria-hidden="true"'}>${web}${spokes}${poly(() => 0.5, 'ring')}${lines.map((l) => poly((x) => reach(x.of(l[0])), `shape ${l[1]}`) + dots(l)).join('')}${words}</svg>`;
}

/** What's ticked once this is pressed. One main weapon fits, a thing brings what it needs, and what can't work without it goes with it. */
const LABELS: Record<string, string> = { light: 'Light', heavy: 'Heavy', new: 'New', old: 'Previous generation' };
function press(key: string): Sheet {
  const x = now();
  if (key === 'light' || key === 'heavy') return { ...x, long: key === 'heavy' };
  if (key === 'new' || key === 'old') return { ...x, old: key === 'old' };
  const it = M.item(key);
  if (x.items.includes(key)) return { ...x, items: x.items.filter((i) => i !== key && M.item(i).needs !== key) };
  return {
    ...x,
    items: [...x.items.filter((i) => !(it.gun && M.item(i).gun)), ...(it.needs && !x.items.includes(it.needs) ? [it.needs] : []), key],
  };
}
/** Whether pressing it would change nothing, because that half of a switch is on already. */
const idle = (key: string) => key === (ui.long ? 'heavy' : 'light') || key === (ui.old ? 'old' : 'new');
/** Presses it, and remembers how things were, so that the page can go on showing what changed. */
export function choose(key: string): void {
  if (idle(key)) return;
  const x = press(key);
  ui.done = { key, ...now(), fresh: true };
  ui.long = x.long;
  ui.old = x.old;
  ui.picks = x.items;
  if (ui.pair && !ui.pair.includes(NEW)) ui.pair = [NEW, ui.pair[1]];
}
/** Puts a plane on the right. The one already there moves to the left. */
export function face(g: State, id: string): void {
  const [a, b] = pair(planes(g, drawn(g, now())));
  ui.pair = id === a.id || id === b.id ? [b.id, a.id] : [a.id, id];
}

/** A change to the new plane: how it was, how it is, and what did it. `maybe` is something only pointed at. */
interface Change {
  was: Plane;
  now: Plane;
  key: string;
  on: boolean;
  maybe: boolean;
}
function change(g: State, key: string | null): Change | null {
  if (g.next) return null;
  const is = made(g, drawn(g, now())),
    done = ui.done;
  if (key && !(done?.fresh && done.key === key)) {
    if (idle(key)) return null;
    return { was: is, now: made(g, drawn(g, press(key))), key, on: !ui.picks?.includes(key), maybe: true };
  }
  return done && { was: made(g, drawn(g, done)), now: is, key: done.key, on: !done.items.includes(done.key), maybe: false };
}
const percent = (now: number, was: number) => (was ? Math.round((now / was - 1) * 100) : now ? 100 : 0);
const signed = (n: number, better = n > 0) => `<b class="${better ? 'good' : 'bad'}">${n > 0 ? '+' : '−'}${Math.abs(n)}%</b>`;

function stage(g: State, key: string | null): string {
  const c = change(g, key),
    all = planes(g, c?.now.d ?? drawn(g, now())),
    [a, b] = pair(all),
    ax = axes(g);
  const corner = (p: Plane, q: Plane, cls: 'a' | 'b') => {
    const moved = p.id === NEW ? c : null,
      row = (name: string, say: string, ahead: boolean, by: number, better: boolean, hot = false) =>
        `<div class="${ahead ? 'ahead' : ''} ${by ? 'moved' : ''}"><dt class="${hot ? 'hot' : ''}">${name}</dt><dd>${say}</dd><dd class="by">${by ? signed(by, better) : ''}</dd></div>`;
    return `<div class="corner ${cls}"><h3><i class="mark ${cls}"></i>${p.name}</h3><div class="bloat">${draw(p.d)}</div><dl>${ax
      .map((x) => {
        const by = moved ? percent(x.of(moved.now), x.of(moved.was)) : 0;
        return row(x.name, x.say(p), x.of(p) > x.of(q) * 1.005, by, by > 0, x.hot);
      })
      .join(
        '',
      )}${row('Price', usd(p.price), p.price < q.price, moved ? percent(moved.now.price, moved.was.price) : 0, !!moved && moved.now.price < moved.was.price)}</dl></div>`;
  };
  // While pointing, the dashed line is what would be. After pressing, it's what was.
  const fresh = c && (a.id === NEW || b.id === NEW),
    solid = (p: Plane) => (c?.maybe && p.id === NEW ? c.was : p),
    ghost: [Plane, 'ghost'][] = fresh ? [[c.maybe ? c.now : c.was, 'ghost']] : [];
  return `${corner(a, b, 'a')}<div class="mid">${spider(ax, [[solid(b), 'b'], [solid(a), 'a'], ...ghost], true)}<p class="fact">${ui.jobs ? 'Ring: one Rival plane. Gold: coming' : `Ring: just good enough for ${when(g)}`}</p>${asks(g, all[0]!.d, when(g))}</div>${corner(b, a, 'b')}`;
}
/** What the last thing did, or what the one being pointed at would do, whichever numbers are showing. */
function whatif(g: State, key: string | null): string {
  const c = change(g, key);
  if (!c) return '<span class="fact">Point at something to see what it would do. Press it to put it on, or to take it off.</span>';
  const label = LABELS[c.key],
    it = label ? null : M.item(c.key),
    list = [...performance(g), ...missions(g, false).filter((x) => x.hot)]
      .map((x) => [low(x.name), percent(x.of(c.now), x.of(c.was))] as const)
      .filter(([, by]) => by)
      .map(([name, by]) => `${name} ${signed(by)}`),
    price = percent(c.now.price, c.was.price),
    brought = c.on && it?.needs && !c.was.d.items.includes(it.needs) ? ` and ${low(M.item(it.needs).name)}` : '';
  const verb = c.maybe ? (c.on ? 'With' : 'Without') : c.on ? '✓ Added' : '✓ Took off',
    title = label ? `${c.maybe ? '' : '✓ '}${label}` : `${verb} ${low(it!.name)}${brought}`;
  return `<b>${title}:</b> ${[...list, ...(price ? [`price ${signed(price, price < 0)}`] : []), ...(it?.gift ? [`<b class="${c.on ? 'good' : 'bad'}">${c.on ? '+' : '−'}${slices(it.gift)}</b> when you start it`] : [])].join(', ') || 'none of these numbers change'}.${
    c.key === 'old'
      ? ` <span class="fact">The engine and airframe of ${M.BACK} years ago, with this year’s gadgets. Congress will only buy ${M.AGAIN}.</span>`
      : ''
  }${it ? ` <span class="fact">${about(c.key)}. ${n0(M.pounds(c.now.d, c.key))} lb, ${usd(M.each(c.now.d, c.key))}.</span>` : ''}`;
}
/** Shows what something would do without redrawing the page, so that nothing moves under the pointer. */
export function peek(g: State, key: string | null): void {
  if (key && ui.done && ui.done.key !== key) ui.done.fresh = false;
  const s = document.getElementById('stage'),
    w = document.getElementById('whatif');
  if (s) s.innerHTML = stage(g, key);
  if (w) w.innerHTML = whatif(g, key);
}

const seg = (label: string, buttons: [string, string, boolean][]) =>
  `<div class="seg" role="group" aria-label="${label}">${buttons.map(([data, text, on]) => `<button ${data} aria-pressed="${on}" class="${on ? 'on' : ''}">${text}</button>`).join('')}</div>`;
const switches = (g: State) =>
  seg('Size', [
    ['data-part="light"', LABELS.light!, !ui.long],
    ['data-part="heavy"', LABELS.heavy!, ui.long],
  ]) +
  (M.aged(g) || ui.old
    ? seg('Engine and airframe', [
        ['data-part="new"', LABELS.new!, !ui.old],
        ['data-part="old"', LABELS.old!, ui.old],
      ])
    : '');
/** What the screen is showing. These only change the view, so they look like the screen's own tabs, and not like the buttons under it. */
const view = (label: string, tabs: [string, string, boolean][], cls = '') =>
  `<div class="view ${cls}" role="group" aria-label="${label}">${tabs.map(([data, text, on]) => `<button ${data} aria-pressed="${on}" class="${on ? 'on' : ''}">${text}</button>`).join('')}</div>`;
/** The screen: two planes, nose to nose. Under it, the row of plots to choose them from. */
export function versus(g: State, title: string): string {
  const all = planes(g, drawn(g, now())),
    [a, b] = pair(all),
    ax = axes(g);
  return `<div class="screen"><div class="bezel"><h2>${title}</h2>${
    ui.jobs
      ? view(
          'Counted how',
          [
            ['data-money="0"', 'each plane', !ui.perMoney],
            ['data-money="1"', `each ${$(1)}`, ui.perMoney],
          ],
          'small',
        )
      : ''
  }${view('What to show', [
    ['data-jobs="0"', 'Performance', !ui.jobs],
    ['data-jobs="1"', 'Missions', ui.jobs],
  ])}</div><div class="stage" id="stage">${stage(g, null)}</div></div>
    <div class="lineup" role="group" aria-label="Planes to compare">${all
      .map((p) => {
        const cls = p.id === a.id ? 'a' : p.id === b.id ? 'b' : '';
        return `<button data-face="${p.id}" class="thumb ${cls}" aria-pressed="${!!cls}">${spider(ax, [[p, cls || 'one']], false)}<span><b>${p.name}</b><span class="fact">${p.sub}</span></span></button>`;
      })
      .join('')}</div>`;
}
/** Everything that could go on it. What helps in the coming fight comes first. */
export function parts(g: State, all: string[], start: string): string {
  const helps = (id: string) => M.helps(id).some((k) => M.kinds(g).includes(k)),
    owed = (id: string) => g.owed.find((o) => o.id === id),
    order = (id: string) => (owed(id) ? 0 : M.item(id).gun ? 1 : helps(id) ? 2 : 3);
  return `<div class="under"><div class="partlist" data-see="gear">${switches(g)}${[...all]
    .sort((x, y) => order(x) - order(y))
    .map((id) => {
      const on = !!ui.picks?.includes(id),
        o = owed(id);
      return `<button data-part="${id}" aria-pressed="${on}" class="${on ? 'on' : ''} ${helps(id) ? 'helps' : ''}">${on ? '✓ ' : ''}${M.item(id).name}${o ? ` <span class="to">Promised by ${o.due}</span>` : ''}</button>`;
    })
    .join('')}</div><div class="console"><p class="whatif" id="whatif" aria-live="polite">${whatif(g, null)}</p>${start}</div></div>`;
}
