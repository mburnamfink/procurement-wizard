/** Small pieces that several pages use: numbers, buttons, percentages, and a plane's figures. */
import { ui, unfolded } from './state.ts';
import { pixelPlane } from './art.ts';
import type { Act, Design, Need, State } from '../rules/types.ts';
import * as M from '../rules/model.ts';

export const fold = (id: string, title: string, body: string) =>
  `<details data-fold="${id}" ${unfolded.has(id) ? 'open' : ''}><summary>${title}</summary>${body}</details>`;
export const md = (t: string) => t.replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/\*(.+?)\*/g, '<em>$1</em>');
export const $ = (n: number) => `${n < 0 ? '−' : ''}$${Math.abs(Math.round(n))}M`;
export const usd = (n: number) => `$${Math.round(n).toLocaleString('en-US')}`;
export const n0 = (n: number) => Math.round(n).toLocaleString('en-US');
export const span = (a: number, b: number) => (a === b ? n0(a) : `${n0(a)} to ${n0(b)}`);
export const them = (g: State) => {
  const [a, b] = M.guess(g),
    names = [...M.sends(a, 99), ...M.sends(b, 99)].map((x) => x.name);
  return M.RIVALS.filter((r) => names.includes(r.name));
};
/** What they'd bring: exactly, if you know, or the least and most of the newest. */
export const theirs = (g: State, n: number) => {
  const [a, b] = M.guess(g),
    hi = M.sends(b, n).at(-1)!,
    lo = M.sends(a, n).find((x) => x.name === hi.name)?.n ?? 0;
  return a === b
    ? M.listed(a, n)
    : `${n} ${them(g)
        .map((e) => `${e.name}s`)
        .join(' or ')} (${lo} to ${hi.n} of them ${hi.name}s)`;
};
export const pips = (n: number, of: number, lost = 0) =>
  `<span class="pips">${Array.from({ length: of }, (_, i) => `<i class="${i < n ? 'full' : i >= of - lost ? 'lost' : ''}"></i>`).join('')}</span>`;
export const undoBtn = (t: Act['t'], label = 'Undo') => {
  const i = ui.today.findIndex((a) => a.t === t);
  return i < 0 ? '' : `<button class="undo" data-undo="${i}">${label}</button>`;
};
export const less = (g: State, n: number) => `$${Math.round(n * M.worthOf(g))}M a year less`;
export const slices = (n: number) => `${n} slice${n === 1 ? '' : 's'}`;
export const costs = (g: State, n: number) => `−${slices(n)}: ${less(g, n)}`;
export function btn(a: Act, label: string, cls = '', forced = false): string {
  const no = ui.state ? M.refuse(ui.state, a) : null;
  return `<button class="${cls}" data-act='${JSON.stringify(a)}' ${no || forced ? `disabled title="${no ?? ''}"` : ''}>${label}</button>`;
}
export const draw = pixelPlane;
export const useful = (g: State, id: string) => {
  const h = M.helps(id).filter((n: Need) => M.kinds(g).includes(n));
  return h.length
    ? ` <b class="good">${M.isWar(g) ? 'The war' : 'The next one'} ${M.isWar(g) ? 'will be' : 'may be'} fought ${M.NEED[h[0]!].where}</b>`
    : '';
};
export const GOES: Record<Need, string> = {
  pole: 'intercept bombers',
  dogfight: 'the dogfight',
  long: 'the far war',
  front: 'the crowded front',
  small: 'the small war',
};
export const SHORT: Record<Need, string> = {
  pole: 'Bombers',
  dogfight: 'Dogfight',
  long: 'Long way',
  front: 'Crowded',
  small: 'Small war',
};
/** What a change is worth in each fight that may be coming, and what it does to the price. Always the same cells in the same order, so that they line up. */
export function cells(g: State, was: Design, now: Design, year: number): string {
  const a = M.prospects(g, was, year),
    b = M.prospects(g, now, year),
    names = M.kinds(g).map((n) => SHORT[n]);
  const cell = (label: string, n: number, up: boolean) =>
    `<span class="cell"><i>${label}</i><b class="${n === 0 ? '' : n > 0 === up ? 'good' : 'bad'}">${n > 0 ? '+' : n < 0 ? '−' : ''}${Math.abs(n)}%</b></span>`;
  return `<span class="cells n${names.length + 1}">${names.map((x, i) => cell(x, Math.round((b[i]!.worth / a[i]!.worth - 1) * 100), true)).join('')}${cell('Price', Math.round((M.price(now) / M.price(was) - 1) * 100), false)}</span>`;
}
/** The small print: what changed on the plane itself. */
function detail(g: State, a: Act): string {
  const was = M.drawing(g),
    x = M.act(g, a),
    now = M.drawing(x),
    p = M.stats(was),
    q = M.stats(now),
    sup = x.slices - g.slices,
    over = M.price(now) > M.limit(now) && now.plan > M.PLANS.at(-1)!;
  const d = (v0: number, v1: number, unit: string) =>
    Math.round(v0) === Math.round(v1) ? '' : `${v1 > v0 ? '+' : '−'}${n0(Math.abs(v1 - v0))} ${unit}`;
  return [
    `${usd(M.price(now))} each${over ? ' <b class="bad">over Congress’s limit</b>' : ''}`,
    d(was.weight, now.weight, 'lb'),
    d(was.frame - was.weight, now.frame - now.weight, 'lb of room') && was.frame !== now.frame
      ? d(was.frame - was.weight, now.frame - now.weight, 'lb of room')
      : '',
    d(p.speed, q.speed, 'mph'),
    d(p.climb, q.climb, 'ft/min'),
    d(p.radius, q.radius, 'miles'),
    Math.abs(q.turn - p.turn) >= 0.1 ? `${q.turn > p.turn ? '+' : '−'}${Math.abs(q.turn - p.turn).toFixed(1)} turn` : '',
    d(p.load, q.load, 'lb load'),
    d(p.precise * 100, q.precise * 100, 'in 100 bombs hit'),
    d(p.ready * 100, q.ready * 100, 'ready'),
    sup
      ? `${sup > 0 ? '+' : '−'}${slices(Math.abs(sup))}, <b class="${sup > 0 ? 'good' : 'bad'}">$${Math.round(Math.abs(sup) * M.worthOf(g))}M a year ${sup > 0 ? 'more' : 'less'}</b>`
      : g.slices >= M.top(g) && a.t === 'answer'
        ? 'no slices left to win'
        : '',
  ]
    .filter(Boolean)
    .join(' · ');
}
/** Name, then what it does in a fight and to the price, then what it is. */
export function feature(g: State, a: Act, name: string, what: string, to = ''): string {
  const no = M.refuse(g, a);
  return btn(
    a,
    `<span class="line"><b>${name}</b>${to ? `<span class="to">${to}</span>` : ''}</span>${no ? `<span class="what">${no}</span>` : `${cells(g, M.drawing(g), M.drawing(M.act(g, a)), g.next ? g.ready : g.year)}${what ? `<span class="what">${what}</span>` : ''}<span class="what fact">${detail(g, a)}</span>`}`,
    'feature',
  );
}
export const about = (id: string) => {
  const i = M.item(id);
  return `${i.good}${i.bad ? `. <span class="bad">${i.bad}</span>` : ''}`;
};
export function stats(d: Design): string {
  const s = M.stats(d),
    over = d.weight - d.frame,
    p = M.price(d),
    lim = M.limit(d);
  return `<div class="stats"><div><span>Speed</span><b>${s.speed}</b><span>mph</span></div><div><span>Climb</span><b>${n0(s.climb)}</b><span>feet a minute</span></div><div><span>Range</span><b>${s.radius}</b><span>miles out</span></div>
    <div><span>Weight, empty</span><b class="${over > 0 ? 'bad' : ''}">${n0(d.weight)}</b><span>${over > 0 ? 'lb. Overloaded: each pound added needs another' : `lb, of ${n0(d.frame)}`}</span></div><div><span>Turn</span><b>${s.turn}</b><span>degrees a second</span></div>
    <div><span>Load</span><b>${n0(s.load)}</b><span>lb. ${Math.round(s.precise * 100)} in 100 hit</span></div><div><span>Ready</span><b class="${s.ready < 0.6 ? 'bad' : ''}">${Math.round(s.ready * 100)}</b><span>of 100 can fly</span></div>
    <div><span>Price each</span><b class="${p > lim ? 'bad' : ''}">${usd(p)}</b><span>${d.plan > M.PLANS.at(-1)! ? `limit ${usd(lim)}` : 'can’t be cut further'}</span></div></div>
    <p class="fact">In the hangar because of: ${M.downtime(d)
      .slice(0, 5)
      .map(([w, n]) => `${w} (${n})`)
      .join(', ')}.${d.items.includes('hardy') ? ' Easy maintenance wins back 4 in 10.' : ''}</p>
    <p class="fact">Armed with ${s.gun}.${
      d.items.length
        ? ` Aboard: ${
            d.items
              .filter((i) => !M.item(i).gun)
              .map((i) => M.item(i).name.toLowerCase())
              .join(', ') || 'nothing else'
          }.`
        : ''
    }</p>`;
}
const INK = '#22303c',
  RED = '#a8321f';
export function chart(g: State): string {
  const t = g.trail;
  if (t.length < 2) return '';
  const W = 360,
    H = 150,
    x = (i: number) => 34 + (i * (W - 60)) / (t.length - 1),
    top = Math.max(...t.map((p) => p.price)),
    wmax = Math.max(...t.map((p) => p.weight));
  const line = (f: (p: (typeof t)[0]) => number, c: string) => {
    let o = '';
    t.forEach((p, i) => {
      o += `${i && t[i - 1]!.name === p.name ? 'L' : 'M'} ${x(i).toFixed(1)} ${(H - 24 - f(p) * (H - 50)).toFixed(1)} `;
    });
    return `<path d="${o}" fill="none" stroke="${c}" stroke-width="3.5"/>${t.map((p, i) => `<circle cx="${x(i)}" cy="${H - 24 - f(p) * (H - 50)}" r="3.5" fill="${c}"/>`).join('')}`;
  };
  return `<svg class="chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="Weight and price of the plane on sale, by year">${line((p) => p.weight / wmax, INK)}${line((p) => p.price / top, RED)}${t.map((p, i) => (t.length < 9 || i % 2 === 0 ? `<text x="${x(i)}" y="${H - 6}" text-anchor="middle">${p.year}</text>` : '')).join('')}<text x="4" y="13">Weight, up to ${n0(wmax)} lb</text><text x="${W - 4}" y="13" text-anchor="end" style="fill:${RED}">Price, up to ${usd(top)}</text></svg>`;
}
