/** PROTOTYPE, throwaway. The page around model.ts. */
import './style.css';
import { portrait } from '../../src/ui/art.ts';
import * as M from './model.ts';
import { lessons, type Lessons, type Result } from './whatif.ts';
import type { Act, Design, Fix, Need, State } from './model.ts';

const app = document.getElementById('app')!;
/** `begin` is the desk as it was on 1 January, and `today` is everything decided since. Undoing replays the year without one of them. */
let s: State | null = null, begin: State | null = null, today: Act[] = [], log: Act[] = [], lesson: Lessons | null = null, game = 0, msg = '', copied = false;
let picks: string[] | null = null, long = false;
/** Which version is being retired, and who's going to be told no. */
let retiring: { v: string; guard: boolean } | null = null, snub: string[] = [];

const md = (t: string) => t.replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/\*(.+?)\*/g, '<em>$1</em>');
const $ = (n: number) => `${n < 0 ? '−' : ''}$${Math.abs(Math.round(n))}M`;
const usd = (n: number) => `$${Math.round(n).toLocaleString('en-US')}`;
const n0 = (n: number) => Math.round(n).toLocaleString('en-US');
const span = (a: number, b: number) => (a === b ? n0(a) : `${n0(a)} to ${n0(b)}`);
const them = (g: State) => { const [a, b] = M.guess(g); return M.RIVALS.slice(a, b + 1); };
const pips = (n: number, of: number) => `<span class="pips">${Array.from({ length: of }, (_, i) => `<i class="${i < n ? 'full' : ''}"></i>`).join('')}</span>`;

function go(a: Act): void {
  if (!s) return;
  const no = M.refuse(s, a);
  if (no) { msg = no; render(); return; }
  const next = M.act(s, a);
  if (next === s) return;
  if (a.t === 'order') today = today.filter((x) => x.t !== 'order');
  if (a.t === 'scrap' || a.t === 'guard') { retiring = null; snub = []; }
  today.push(a); s = next; msg = '';
  if (a.t === 'submit' || a.t === 'read') { log.push(...today); today = []; begin = s; retiring = null; picks = null; long = false; }
  if (s.phase === 'end') study();
  render();
  if (a.t === 'submit' || a.t === 'read') scrollTo(0, 0);
}
const TOLD: Record<string, string> = { answer: 'your answer at the door', fix: 'this year’s fix', clean: 'the clean sheet', rush: 'the hurry', order: 'the order', choose: 'the choice of Lancer', scrap: 'the scrapping', guard: 'the move to the Guard' };
/** Takes back one decision made this year, and anything that only made sense because of it. */
function undo(i: number): void {
  if (!begin || !today[i]) return;
  const rest = today.filter((_, j) => j !== i), kept: Act[] = [], lost: string[] = [], gone = today[i]!;
  let g = begin;
  for (const a of rest) {
    const n = M.act(g, a.t === 'order' ? { ...a, n: Math.min(a.n, M.most(g)) } : a);
    if (n === g) lost.push(TOLD[a.t]!); else { g = n; kept.push(a.t === 'order' ? { ...a, n: g.order } : a); }
  }
  if (g.order < (s?.order ?? 0) && gone.t !== 'order') lost.push(`${s!.order - g.order} of the planes you were buying`);
  s = g; today = kept; msg = lost.length ? `Undone. That also undid ${lost.join(' and ')}.` : ''; render();
}
const undoBtn = (t: Act['t'], label = 'Undo') => { const i = today.findIndex((a) => a.t === t); return i < 0 ? '' : `<button class="undo" data-undo="${i}">${label}</button>`; };
/** Works out what would have changed the ending, a little at a time. */
function study(): void {
  const mine = ++game, work = lessons(s!.seed, log); lesson = null;
  const step = () => {
    if (mine !== game) return;
    const t = performance.now();
    while (performance.now() - t < 40) { const r = work.next(); if (r.done) { lesson = r.value; const el = document.getElementById('lessons'); if (el) el.innerHTML = studied(); return; } }
    setTimeout(step);
  };
  setTimeout(step);
}
const less = (g: State, n: number) => `$${Math.round(n * M.worthOf(g))}M a year less`;
const costs = (g: State, n: number) => `Support −${n}: ${less(g, n)}`;
function btn(a: Act, label: string, cls = '', forced = false): string {
  const no = s ? M.refuse(s, a) : null;
  return `<button class="${cls}" data-act='${JSON.stringify(a)}' ${no || forced ? `disabled title="${no ?? ''}"` : ''}>${label}</button>`;
}

// ---- The plane, drawn from its weight. The wings never grow.
const INK = '#22303c', RED = '#a8321f', MID = '#8d9a9c', PALE = '#c9cdbf', PAPER = '#efe6d0';
function draw(d: Design): string {
  const plain = d.name === 'Lancer' ? M.lancer(d.long) : M.blank(d.begun, d.long, d.tech), fat = d.weight / plain.weight, y = 105, h = Math.max(8, Math.min(62, (d.long ? 17 : 11) + (fat - 1) * 48)), x1 = 96 - Math.min(14, (d.begun - 1949) * 5), x2 = 330 + (d.long ? 34 : 0) + Math.min(40, Math.max(0, d.frame - plain.frame) / 150), has = (i: string) => d.items.includes(i), e = Math.min(h * 0.95, 11 + d.engines * 5), top = y - h, bot = y + h;
  const nose = has('radar') ? 19 : 7, seat2 = has('crew'), L = x2 - x1;
  const p: string[] = [];
  p.push(`<path d="M ${x2 - 62} ${top + 6} L ${x2 - 22} ${top - 42} L ${x2 + 4} ${top - 42} L ${x2 + 2} ${y} Z" fill="${INK}"/><path d="M ${x2 - 17} ${top - 37} l 18 0 l -1 13 l -25 0 Z" fill="${RED}"/>`);
  if (has('camera')) p.push(`<rect x="${x1 + 172}" y="${top - 15}" width="28" height="19" fill="${INK}"/><circle cx="${x1 + 180}" cy="${top - 20}" r="8" fill="${MID}" stroke="${INK}" stroke-width="2.5"/><circle cx="${x1 + 194}" cy="${top - 18}" r="6" fill="${MID}" stroke="${INK}" stroke-width="2.5"/>`);
  for (const cx of seat2 ? [x1 + 24, x1 + 68] : [x1 + 24]) p.push(`<path d="M ${cx} ${top + 10} Q ${cx + 10} ${top - 22} ${cx + 30} ${top - 20} Q ${cx + 48} ${top - 15} ${cx + 54} ${top + 10} Z" fill="${PALE}" stroke="${INK}" stroke-width="3"/>`);
  p.push(`<path d="M ${x1 - 48} ${y + 2} Q ${x1 - 34} ${y - nose} ${x1} ${y - Math.max(nose, h * 0.8)} Q ${x1 + 30} ${top} ${x1 + 76} ${top} L ${x2 - 70} ${top + 1} Q ${x2 - 18} ${top + 4} ${x2} ${y - e} L ${x2} ${y + e} Q ${x2 - 20} ${bot - 2} ${x2 - 74} ${bot} L ${x1 + 66} ${bot} Q ${x1} ${bot} ${x1 - 26} ${y + Math.max(nose, 8)} Q ${x1 - 44} ${y + 8} ${x1 - 48} ${y + 2} Z" fill="${INK}"/>`);
  if (has('radar')) p.push(`<ellipse cx="${x1 - 32}" cy="${y + 1}" rx="22" ry="19" fill="${MID}"/><path d="M ${x1 - 36} ${y - 27} q 5 -6 0 -12 q -5 -6 0 -12 M ${x1 - 26} ${y - 25} q 5 -6 0 -12" stroke="${MID}" stroke-width="2.5" fill="none"/>`);
  p.push(`<path d="M ${x2} ${y - e} l 16 4 l 0 ${2 * e - 8} l -16 4 Z" fill="${MID}"/>`);
  if (d.engines > 1) p.push(`<path d="M ${x2 + 18} ${y - e / 2} l ${10 + 6 * d.engines} ${e / 2} l ${-10 - 6 * d.engines} ${e / 2} Z" fill="${RED}"/>`);
  p.push(`<path d="M ${x1 + L * 0.36} ${y + 5} L ${x1 + L * 0.68} ${y} L ${x1 + L * 0.72} ${y + 7} L ${x1 + L * 0.44} ${y + 13} Z" fill="${MID}" stroke="${PAPER}" stroke-width="1.5"/>`);
  p.push(`<circle cx="${x1 + L * 0.78}" cy="${y - 6}" r="9" fill="${PAPER}"/><circle cx="${x1 + L * 0.78}" cy="${y - 6}" r="4" fill="${RED}"/>`);
  if (has('earl')) p.push([0.2, 0.32].map((f) => `<path d="M ${x1 + L * f} ${y - 4} q 9 13 18 0" stroke="#d2a84a" stroke-width="4" fill="none"/>`).join(''));
  if (has('armor')) p.push(`<path d="M ${x1 + 20} ${bot - 1} L ${x2 - 60} ${bot - 1}" stroke="${MID}" stroke-width="8"/>`);
  if (has('tanks')) p.push(`<path d="M ${x1 + 118} ${bot + 8} q 40 -10 86 3 q -46 14 -86 -3" fill="${INK}" stroke="${PAPER}" stroke-width="1.5"/><path d="M ${x1 + 158} ${bot - 4} v 10" stroke="${INK}" stroke-width="5"/>`);
  if (has('rockets')) p.push(`<path d="M ${x1 + 44} ${bot + 9} l 58 0 l 9 3 l -9 3 l -58 0 l -8 -7 l 0 9 Z" fill="${RED}"/><path d="M ${x1 + 74} ${bot - 2} v 11" stroke="${INK}" stroke-width="3"/>`);
  if (has('missiles')) p.push(`<path d="M ${x1 + 150} ${y + 22} l 54 0 l 10 3 l -10 3 l -54 0 l -9 -7 l 0 8 Z" fill="${PAPER}" stroke="${INK}" stroke-width="1.5"/>`);
  if (has('gatling')) p.push(`<path d="M ${x1 - 34} ${y + 15} h 34 M ${x1 - 34} ${y + 19} h 34 M ${x1 - 34} ${y + 23} h 34" stroke="${RED}" stroke-width="2.5"/>`);
  else if (has('cannon')) p.push(`<path d="M ${x1 - 26} ${y + 14} h 30 M ${x1 - 20} ${y + 21} h 28" stroke="${MID}" stroke-width="4.5"/>`);
  else if (!has('rockets')) p.push(`<path d="M ${x1 - 6} ${y + 6} h 18 M ${x1 - 4} ${y + 11} h 18" stroke="${PALE}" stroke-width="2"/>`);
  if (has('bombs')) p.push(`<path d="M ${x1 + 92} ${bot + 16} q 10 -13 38 -12 l 14 -8 l 0 40 l -14 -8 q -28 1 -38 -12" fill="${MID}" stroke="${INK}" stroke-width="2.5"/>`);
  if (has('hook')) p.push(`<path d="M ${x2 - 42} ${bot - 4} L ${x2 - 4} ${bot + 20} q 9 3 8 -7" stroke="${RED}" stroke-width="5" fill="none" stroke-linecap="round"/>`);
  if (has('wheels')) p.push([x1 + 26, x2 - 92].map((x) => `<path d="M ${x} ${bot - 4} v 22" stroke="${INK}" stroke-width="5"/><circle cx="${x}" cy="${bot + 24}" r="13" fill="${INK}"/><circle cx="${x}" cy="${bot + 24}" r="5" fill="${PALE}"/>`).join(''));
  d.faults.forEach((_, i) => { const px = x1 + 86 + i * 44; p.push(`<g transform="rotate(${i % 2 ? 9 : -8} ${px} ${y - 10})"><rect x="${px}" y="${y - 17}" width="24" height="16" fill="${PALE}"/><path d="M ${px + 4} ${y - 13} h 16 M ${px + 4} ${y - 5} h 16" stroke="${INK}" stroke-width="1.5" stroke-dasharray="2 3"/></g>`); });
  return `<svg viewBox="20 ${Math.min(30, top - 48)} 440 ${Math.max(178, bot + 42) - Math.min(30, top - 48)}" role="img" aria-label="Side view of the ${d.name}, weight ${n0(d.weight)} pounds">${p.join('')}</svg>`;
}

// ---- Pages
function start(): string {
  return `<main class="intro"><section class="sheetbox"><p class="stamp">Prototype</p><h1>It’s 1949. You have a sensible plane.</h1>
    <p>The Lancer is finished, on time, and does what it’s supposed to. You’re the Air Force officer in charge of it, and everybody has had an idea.</p>
    <ul><li><b>Every pound costs you.</b> Weight takes away speed, climb and range. A bigger engine helps, and is also heavy.</li>
    <li><b>Only planes you’ve bought can fight.</b> They stay as they were on the day you bought them. Change the design and the next ones get a new letter: Lancer A, Lancer B.</li>
    <li><b>Support is money.</b> Every point of Congress’s support is worth $3M a year now, and twice that by 1960. Saying no costs support. So does starting again.</li>
    <li><b>The price can run away.</b> If a plane gets too expensive, Congress orders fewer, and then each costs more.</li>
    <li><b>You can always start again.</b> A clean sheet uses today’s technology. It takes three years, and the old plane gets no more fixes. Breakthroughs come without warning, or with a rumor.</li>
    <li><b>There’ll be three crises, and the third is the war.</b> Nobody knows when. The odds go up every quiet year. Having something there beats having nothing, even if it loses.</li></ul>
    <p class="fact">The weights, speeds and prices are based on real American fighters of the 1950s. The light Lancer is very nearly an F-86A.</p>
    <div class="acts"><button class="main big" data-new>Go to work</button></div></section></main>`;
}
/** The first decision: which Lancer. */
function choice(g: State): string {
  const w = M.maybe(g).map((n) => `<b>${M.NEED[n].where}</b> (${M.NEED[n].ask})`);
  const card = (heavy: boolean) => { const d = M.lancer(heavy), t = { ...g, plane: d }, [a, b] = M.enough(t, d, g.year);
    return `<section class="panel"><h2>The ${heavy ? 'heavy' : 'light'} Lancer</h2><div class="bloat">${draw(d)}</div><p>${heavy ? 'Goes further, and has 5,000 lb of room for other people’s ideas. Slower to climb, and costs more.' : 'Cheaper, and climbs better. It’s short of fuel, and it has 2,000 lb of room before the frame is full.'}</p>${stats(d)}
      <p class="afford">This year’s money would buy <b>${n0(M.most(t))}</b>. On their own, it would take <b>${span(a, b)}</b> to match the Rival in a crisis this year.</p>${btn({ t: 'choose', heavy }, `Build the ${heavy ? 'heavy' : 'light'} one`, 'main big wide')}</section>`; };
  return `<main class="intro choose"><section class="sheetbox"><p class="stamp">1949</p><h1>Which Lancer?</h1><p>Both are sensible. The factory can only build one. Whitlock thinks the first crisis will be fought ${w[0]} or ${w[1]}.</p></section><div class="two">${card(false)}${card(true)}</div></main>`;
}
/** Why each of yours was worth so little, in one paragraph. */
function because(g: State): string {
  const r = g.report!, e = M.RIVALS[r.rival]!, sum = (f: (x: M.Row) => number) => r.rows.reduce((t, x) => t + f(x), 0), n = sum((x) => x.n), got = sum((x) => x.there), worth = sum((x) => x.worth);
  if (!n || !got) return '<p>You had nothing there to fight with.</p>';
  const mean = (f: (x: M.Row) => number) => sum((x) => f(x) * x.there) / got, speed = mean((x) => x.speed), climb = mean((x) => x.climb), one = worth / got;
  const lost = [
    { by: 1 - got / n, t: `**Getting there.** Only ${n0(got)} of your ${n0(n)} reached the fight.` },
    { by: 1 - (speed / e.speed) ** 2.5, t: `**Speed.** Yours averaged ${n0(speed)} mph against ${n0(e.speed)}. That took away` },
    { by: 1 - (climb / e.climb) ** 0.5, t: `**Climb.** Yours averaged ${n0(climb)} feet a minute against ${n0(e.climb)}. That took away` },
  ].filter((x) => x.by > 0.1).sort((a, b) => b.by - a.by).slice(0, 2);
  const main = [...r.rows].sort((a, b) => b.n - a.n)[0]!.name.split(' ')[0]!, d = [...g.old, g.plane].find((x) => x.name === main), missed = d ? g.breaks.flatMap((y, i) => (y > d.begun && y <= g.year ? [`${M.BREAKS[i]!.name} arrived in ${y}`] : [])) : [];
  return `<p>You had <b>${n0(n)}</b> planes. Each one that got there was worth <b>${one.toFixed(2)}</b> of a ${e.name}${worth < r.sent ? `, so you’d have needed about <b>${n0((r.sent * n) / worth)}</b>` : ''}.</p>
    ${lost.length ? `<ul>${lost.map((x) => `<li>${md(x.t)}${x.t.endsWith('away') ? ` ${Math.round(x.by * 100)}% of what each was worth.` : ''}</li>`).join('')}</ul>` : ''}${d && missed.length && worth < r.sent ? `<p>Most of them were ${main}s, drawn in ${d.begun}. After that, ${missed.join(', and ')}. The ${main} never got ${missed.length > 1 ? 'them' : 'it'}.</p>` : ''}`;
}
/** Good planes in front keep the old ones alive. */
const behind = (r: M.Report) => { const back = r.rows.filter((x) => x.there && !x.front), n = back.reduce((t, x) => t + x.there, 0), dead = back.reduce((t, x) => t + x.lost, 0); return n ? ` The ${back.map((x) => x.name).join(' and the ')} stayed in the second line, behind better planes, and ${n - dead} of ${n} came home.` : ''; };
function fightTable(g: State): string {
  const r = g.report; if (!r) return '';
  const e = M.RIVALS[r.rival]!;
  return `<table class="fight"><tr><th></th><th>Could fly</th><th>Got there</th><th>Speed, climb, gun</th><th>Each worth</th><th>In all</th><th>Lost</th><th>Shot down</th></tr>${r.rows.map((x) => `<tr><td>${x.name}</td><td>${x.flying} of ${x.n}</td><td>${x.there}${x.there ? `<br><span class="fact">${x.front === x.there ? 'all in front' : x.front ? `${x.front} in front` : 'second line'}</span>` : ''}</td><td>${x.speed} mph, ${n0(x.climb)} ft/min, ${x.gun}</td><td>${x.duel.toFixed(2)}</td><td><b>${n0(x.worth)}</b></td><td>${x.lost}</td><td>${x.shot}</td></tr>${x.why.length ? `<tr class="why"><td></td><td colspan="7">Only ${x.why.join('. Only ')}.</td></tr>` : ''}`).join('') || '<tr><td colspan="8">Nothing new.</td></tr>'}
    <tr><td>Their ${e.name}</td><td>${r.sent}</td><td>${r.sent}</td><td>${e.speed} mph, ${n0(e.climb)} ft/min, cannon</td><td>1.00</td><td><b>${r.sent}</b></td><td>${r.shot}</td><td>${r.lost}</td></tr></table>
    <p class="tally">You shot down <b>${r.shot}</b> of their ${r.sent}. They shot down <b>${r.lost}</b> of yours.${behind(r)}</p>
    <p>They sent <b>${r.sent}</b>. Yours were worth <b>${r.total}</b> of them${r.navy ? `, counting ${r.navy} from the Navy, who’ll mention it` : ''}.</p>`;
}
function newsPage(g: State): string {
  const fought = g.quiet === 0 && g.past > 0 && g.crises[g.past - 1]!.year === g.year - 1;
  return `<section class="sheetbox news"><p class="stamp">${g.year - 1}</p>${g.news.map((n, i) => `<article class="${n.tone ?? ''}"><h${i ? 3 : 1}>${n.head}</h${i ? 3 : 1}><p>${md(n.body)}</p>${i === 0 && fought ? fightTable(g) : ''}</article>`).join('')}<div class="acts">${btn({ t: 'read' }, `On to ${g.year}`, 'main big')}</div></section>`;
}
/** What the coming fight asks of a plane, and how near this one is. */
function asks(g: State, d: Design, year: number): string {
  const s = M.stats(d), has = (i: string) => d.items.includes(i), tick = (ok: boolean, t: string) => `<span class="pin ${ok ? 'ok' : 'short'}">${ok ? '✓' : '✗'} ${t}</span>`;
  return M.maybe(g).map((n) => n === 'far' ? tick(s.radius >= M.FAR, `${s.radius} of ${M.FAR} miles`)
    : n === 'high' ? tick(s.climb >= M.climbNeeded(year), `climb ${n0(s.climb)} of ${n0(M.climbNeeded(year))}`) + tick(s.kills[1] >= 1, 'gun for bombers')
    : n === 'night' ? tick(has('radar'), 'radar') + tick(has('crew'), 'second crewman') : tick(has('wheels'), 'rough wheels')).join('');
}
/** Pinned under the year, so the numbers a decision turns on are always in sight. */
function pins(g: State): string {
  const o = M.outlook(g), w = M.maybe(g).map((n) => M.NEED[n].where), closed = g.plane.built >= g.plane.plan;
  const plane = (d: Design, year: number, tag: string, gone = false) => { const p = M.price(d), lim = M.limit(d); return `<div class="pinrow"><b>${d.name}${gone ? '' : ` ${M.mark(d)}`}</b>${tag ? ` <span>${tag}</span>` : ''}${asks(g, d, year)}${gone ? '<span class="pin">line closed</span>' : `<span class="pin ${p > lim ? 'short' : ''}">${usd(p)}${d.plan > M.PLANS.at(-1)! ? `, Congress’s limit ${usd(lim)}` : ''}</span>`}</div>`; };
  return `<div class="pinrow"><b>${M.isWar(g) ? 'The war' : 'Next crisis'}</b> <span>${w.join(M.isWar(g) ? ' and ' : ' or ')}</span><span class="pin ${o.lo >= o.sent ? 'ok' : o.hi < o.sent ? 'short' : ''}">yours worth ${span(o.lo, o.hi)} of ${o.sent} ${them(g).map((e) => `${e.name}s`).join(' or ')}</span><span class="pin">${$(M.left(g))} left of ${$(M.cash(g))}</span></div>${plane(g.plane, g.year, '', closed)}${g.next ? plane(g.next, g.ready, `ready ${g.ready}`) : ''}`;
}
function outlook(g: State): string {
  const o = M.outlook(g), max = Math.max(o.sent * 1.5, o.hi * 1.05), pc = (n: number) => Math.min(100, (n / max) * 100), w = M.maybe(g).map((n) => `<b>${M.NEED[n].where}</b> (${M.NEED[n].ask})`), en = them(g);
  const cls = o.lo >= o.sent ? 'good' : o.hi < o.sent ? 'bad' : '', war = M.isWar(g);
  const verdict = o.lo >= o.sent ? (war ? 'You’d win.' : 'You’d hold.') : o.hi < o.sent ? (o.hi < 1 ? 'You’d have nothing there.' : war ? (o.lo >= o.sent * 0.65 ? 'The line would just hold.' : 'You’d lose.') : 'You’d be beaten.') : 'It could go either way.';
  return `<section class="panel coming ${cls}" id="outlook"><h2>If ${war ? 'the war' : 'a crisis'} comes this year: <span class="${cls}">${verdict}</span></h2>
    <p>It’ll be fought ${w[0]} ${war ? 'and' : 'or'} ${w[1]}, against <b>${o.sent} ${en.map((e) => `${e.name}s`).join(' or ')}</b>. Yours would be worth <b>${span(o.lo, o.hi)}</b> of them.</p>
    <p class="fact">${en.map((e) => `${e.name}: ${e.speed} mph, climbs ${n0(e.climb)} feet a minute`).join('. ')}.</p>
    <div class="outbar" role="img" aria-label="Your planes would be worth ${o.lo} to ${o.hi}, and they would send ${o.sent}"><i class="sure" style="width:${pc(o.lo)}%"></i><i class="maybe" style="left:${pc(o.lo)}%;width:${pc(o.hi) - pc(o.lo)}%"></i><i class="need" style="left:${pc(o.sent)}%"></i></div><p class="fact">Dark: yours, for certain. Striped: maybe. Red line: what they’d send.${g.order ? ` Counts the ${g.order} you’re about to buy.` : ''}</p></section>`;
}
const useful = (g: State, id: string) => { const h = M.helps(id).filter((n: Need) => M.maybe(g).includes(n)); return h.length ? ` <b class="good">${M.isWar(g) ? 'The war' : 'The next one'} ${M.isWar(g) ? 'will be' : 'may be'} fought ${M.NEED[h[0]!].where}</b>` : ''; };
/** How much more or less one is worth in the fights that may be coming. */
function better(g: State, was: Design, now: Design, year: number): string {
  const a = M.prospects(g, was, year), pc = M.prospects(g, now, year).map((x, i) => ({ where: x.where, by: Math.round((x.worth / a[i]!.worth - 1) * 100) }));
  const show = (n: number) => `<b class="${n > 0 ? 'good' : n < 0 ? 'bad' : ''}">${n > 0 ? '+' : n < 0 ? '−' : ''}${Math.abs(n)}%</b>`;
  return pc.length > 1 && pc[0]!.by === pc[1]!.by ? (pc[0]!.by ? `in any fight ${show(pc[0]!.by)}` : 'no use in a fight') : pc.map((x) => `${x.where} ${show(x.by)}`).join(', ');
}
/** What a change does, leaving out whatever it doesn't. */
function effect(g: State, a: Act): string {
  const was = M.drawing(g), x = M.act(g, a), now = M.drawing(x), p = M.stats(was), q = M.stats(now), sup = x.support - g.support, over = M.price(now) > M.limit(now) && now.plan > M.PLANS.at(-1)!;
  const d = (v0: number, v1: number, unit: string, up = true) => (Math.round(v0) === Math.round(v1) ? '' : `<b class="${v1 > v0 === up ? 'good' : 'bad'}">${v1 > v0 ? '+' : '−'}${n0(Math.abs(v1 - v0))}</b> ${unit}`);
  const pay = Math.round((M.price(now) / M.price(was) - 1) * 100), fightLine = `<span class="worthit">${better(g, was, now, g.next ? g.ready : g.year)} · price <b class="${pay > 0 ? 'bad' : pay < 0 ? 'good' : ''}">${pay > 0 ? '+' : pay < 0 ? '−' : ''}${Math.abs(pay)}%</b></span><br>`;
  return fightLine + [d(was.weight, now.weight, 'lb', false), d(p.speed, q.speed, 'mph'), d(p.climb, q.climb, 'ft/min'), d(p.radius, q.radius, 'miles'), `${usd(M.price(now))} each${over ? ' <b class="bad">too expensive</b>' : ''}`, sup ? `support ${sup > 0 ? '+' : '−'}${Math.abs(sup)}: <b class="${sup > 0 ? 'good' : 'bad'}">$${Math.round(Math.abs(sup) * M.worthOf(g))}M a year ${sup > 0 ? 'more' : 'less'}</b>` : g.support >= 10 && a.t === 'answer' ? 'support already full' : ''].filter(Boolean).join(' · ');
}
const about = (id: string) => { const i = M.item(id); return `${i.good}${i.bad ? `. <span class="bad">${i.bad}</span>` : ''}`; };
function visitor(g: State): string {
  if (!g.visitor) return '<section class="panel"><h2>At the door</h2><p>Nobody. You check the corridor twice.</p></section>';
  if (g.visitor === 'contest') return contest(g);
  const v = M.item(g.visitor), a = g.answer, d = M.drawing(g), no = M.refuse(g, { t: 'answer', a: 'fit' });
  return `<section class="panel"><h2>At the door</h2><div class="visitor ${a ? 'done' : ''}"><div class="face">${portrait(v.who, !!a)}</div><div><h3>${v.by}</h3><p class="say">${md(v.say)}</p>
    ${a ? `<p class="reply">${md(a === 'fit' ? v.card : a === 'later' ? v.later : v.no)}</p>${undoBtn('answer')}` : `<p><b>Wants: ${v.name[0]!.toLowerCase() === '2' ? v.name : v.name.replace(/^[A-Z](?=[a-z ])/, (c) => c.toLowerCase())} on the ${d.name}.</b> ${about(v.id)}.${useful(g, v.id)}</p><div class="rowbtns">
      ${btn({ t: 'answer', a: 'fit' }, `<span>Fit it</span><span class="fact">${no ?? effect(g, { t: 'answer', a: 'fit' })}</span>`)}
      ${btn({ t: 'answer', a: 'later' }, `<span>“It’ll be in the next version”</span><span class="fact">Costs nothing now. If it isn’t aboard by ${g.year + 3}: support −3, or ${less(g, 3)}</span>`)}
      ${btn({ t: 'answer', a: 'no' }, `<span>Say no</span><span class="fact">${costs(g, 1)}</span>`)}</div>`}</div></div>
    ${owed(g)}</section>`;
}
const owed = (g: State) => (g.owed.length ? `<div class="owed"><b>Promised for “the next version”:</b> ${g.owed.map((o) => `${M.low(M.item(o.id).name)} to ${M.item(o.id).by}, by ${o.due}`).join('; ')}.</div>` : '');
/** Range against climb: each General wants the other's plane to lose. */
function contest(g: State): string {
  const a = g.answer, d = M.drawing(g), no = M.refuse(g, { t: 'answer', a: 'legs' });
  const row = (id: 'legs' | 'climb', label: string) => btn({ t: 'answer', a: id }, `<span>${label}<br><span class="fact">${about(id)}.${useful(g, id)}</span></span><span class="fact">${no ?? effect(g, { t: 'answer', a: id })}</span>`);
  return `<section class="panel"><h2>At the door, both at once</h2><div class="visitor ${a ? 'done' : ''}"><div class="face">${portrait('oakes', !!a)}${a ? '' : portrait('thackeray', false)}</div><div><h3>Gen. Oakes and Gen. Thackeray</h3><p class="say">“It should go <em>further</em>,” says General Oakes. “It should go <em>up</em>,” says General Thackeray. They’ve arranged a contest, for Saturday. There’s a cup. Each has already had his name put on it.</p>
    ${a ? `<p class="reply">${a === 'legs' ? 'General Oakes wins the cup. General Thackeray says it’s a long way to go for a cup.' : a === 'climb' ? 'General Thackeray wins the cup. General Oakes says it came down again awfully soon.' : 'You cancel Saturday. They leave together, which is worse.'}</p>${undoBtn('answer')}` : `<p><b>The ${d.name} can be built to win one of them.</b></p><div class="rowbtns">${row('legs', 'Build it for range')}${row('climb', 'Build it for climb')}${btn({ t: 'answer', a: 'no' }, `<span>Cancel the contest</span><span class="fact">${costs(g, 1)}</span>`)}</div>`}</div></div>${owed(g)}</section>`;
}
function stats(d: Design): string {
  const s = M.stats(d), over = d.weight - d.frame, p = M.price(d), lim = M.limit(d);
  return `<div class="stats"><div><span>Speed</span><b>${s.speed}</b><span>mph</span></div><div><span>Climb</span><b>${n0(s.climb)}</b><span>feet a minute</span></div><div><span>Range, there and back</span><b>${s.radius}</b><span>miles out</span></div>
    <div><span>Weight, empty</span><b class="${over > 0 ? 'bad' : ''}">${n0(d.weight)}</b><span>${over > 0 ? 'lb. The frame is overloaded, so each pound added needs another to hold it up' : `lb. The frame takes ${n0(d.frame)}`}</span></div><div><span>Thrust</span><b>${n0(d.thrust)}</b><span>lb</span></div>
    <div><span>Price each</span><b class="${p > lim ? 'bad' : ''}">${usd(p)}</b><span>${d.plan > M.PLANS.at(-1)! ? `Congress cuts the order above ${usd(lim)}` : 'Congress can’t cut it any further'}</span></div></div>
    <p class="fact">Armed with ${M.GUNS[s.gun]!.name}.${d.items.length ? ` Aboard: ${d.items.filter((i) => !M.item(i).gun).map((i) => M.item(i).name.toLowerCase()).join(', ') || 'nothing else'}.` : ''}</p>`;
}
function fixLabel(g: State, f: Fix): string {
  const [k, id] = f.split(':') as [string, string], d = g.plane, c = M.corner(id ?? ''), now = M.corner(g.corner);
  const l = k === 'engine' ? [M.ENGINES[d.engines]!.name, `More thrust${d.engines === 1 ? '. Burns more' : ''}`] : k === 'stretch' ? ['Make it longer', 'The frame takes 3,000 lb more, and there’s room for fuel'] : k === 'corner' ? [`Cut a corner: ${now.cut[0]!.toLowerCase()}${now.cut.slice(1)}`, `<span class="bad">${now.fault}: ${M.FAULT} in 100 can’t fly</span>`]
    : k === 'fit' ? [`Fit ${M.item(id).name.replace(/^A(n?) /, 'a$1 ').replace(/^([A-Z])(?=[a-z]+[- ]?)/, (x) => x.toLowerCase())}`, `${about(id)}.${useful(g, id)}`] : k === 'drop' ? [`Take out ${M.item(id).name.toLowerCase().replace(/^an? /, 'the ')}`, ''] : [`Fix “${c.fault.toLowerCase()}”`, `${M.FAULT} in 100 more can fly`];
  return `${l[0]}${l[1] ? `<br><span class="fact">${l[1]}</span>` : ''}`;
}
function workshop(g: State): string {
  const d = g.plane, closed = d.built >= d.plan;
  const list = (fs: Fix[]) => `<div class="rowbtns">${fs.map((f) => btn({ t: 'fix', f }, `<span>${fixLabel(g, f)}</span><span class="fact">${effect(g, { t: 'fix', f })}</span>`)).join('')}</div>`;
  const fs = M.fixes(g), want = (f: string) => /^(engine|corner|stretch)/.test(f) || (f.startsWith('fit:') && (M.helps(f.slice(4)).some((n) => M.maybe(g).includes(n)) || M.item(f.slice(4)).gun || g.owed.some((o) => o.id === f.slice(4))));
  const add = fs.filter(want), more = fs.filter((f) => f.startsWith('fit:') && !want(f)), off = fs.filter((f) => /^(drop|mend)/.test(f)), fold = (title: string, x: Fix[]) => (x.length && !g.fixed ? `<details><summary>${title}</summary>${list(x)}</details>` : '');
  return `<section class="panel"><div class="chead"><h2>The ${d.name}${closed ? '' : ` ${M.mark(d)}`}</h2><span class="fact">Designed in ${d.begun}. ${d.built} bought, of ${Math.max(d.plan, d.built)} ordered</span></div>
    ${g.year === M.FIRST ? undoBtn('choose', 'Undo: pick a Lancer again') : ''}<div class="bloat">${draw(d)}</div>${stats(d)}
    ${closed ? `<p class="bad"><b>The line has closed.</b> Congress won’t buy any more of these, whatever you do to them. Start again, or fight with what you have.</p>` : ''}
    ${closed && !g.next ? '' : g.next ? `<p>Your engineers are all working on the ${g.next.name}. You can still buy this one, as it is.</p>` : `<h3>One more fix <span class="fact">One a year. ${g.fixed ? 'Done for this year' : 'Percentages are what each plane would be worth in a fight'}</span></h3>${g.fixed ? '<p class="reply">It’s done. The engineers are looking at it from different angles.</p>' + undoBtn('fix') : list(add)}${fold('Fit something else', more)}${fold('Take something out, or fix a fault', off)}`}</section>`;
}
/** How far today's money would go on the plane being drawn, against how many it would take. */
function afford(g: State): string {
  const n = g.next!, y = g.ready, [a, b] = M.enough(g, n, y), many = Math.min(n.plan, Math.floor((M.steady(g, y) * 1e6) / M.price(n)));
  return `<p class="afford">By ${y}, a year’s budget would buy about <b>${n0(many)}</b> of these. On their own, it would take <b>${span(a, b)}</b> to match the Rival in ${M.isWar(g) ? 'the war' : 'the next crisis'}.</p>`;
}
function clean(g: State): string {
  const n = g.next;
  if (n) return `<section class="panel clean"><div class="chead"><h2>The ${n.name}</h2><span class="fact">A clean sheet from ${n.begun}. Ready in ${g.ready}</span></div><div class="bloat">${draw(n)}</div>${stats(n)}${afford(g)}${undoBtn('clean', `Undo: don’t start the ${n.name}`)}
    <div class="rowbtns">${btn({ t: 'rush' }, `<span>Finish it a year early</span><span class="fact">12% less thrust, and a fault: ${M.corner(g.corner)?.fault.toLowerCase() ?? ''}</span>`)}</div>${g.rushed ? '<p class="fact">Already rushed. It can’t be rushed any faster than that.</p>' : ''}${undoBtn('rush', 'Undo the hurry')}</section>`;
  const can = M.possible(g, M.blank(g.year, false)).map((i) => i.id), all = [...new Set(['radar', 'crew', ...can])].filter((i) => M.item(i).from <= g.year);
  picks ??= all.filter((i) => g.plane.items.includes(i) || g.owed.some((o) => o.id === i));
  const a: Act = { t: 'clean', long, items: picks }, no = M.refuse(g, a), t = no ? null : M.act(g, a).next!, q = t && M.stats(t), cost = M.cleanCost(g, picks);
  const gain = (id: string) => { const x = picks!.filter((i) => i !== id && !(id === 'radar' && i === 'crew')), base = M.act(g, { t: 'clean', long, items: x }).next, more = M.act(g, { t: 'clean', long, items: [...x, id] }).next; if (!base || !more) return ''; const pay = Math.round((M.price(more) / M.price(base) - 1) * 100); return `<br><span class="fact worthit">${better(g, base, more, g.year + M.YEARS)} · price ${pay < 0 ? '−' : '+'}${Math.abs(pay)}%</span>`; };
  const why = (id: string) => (g.owed.some((o) => o.id === id) ? `<span class="fact"> promised to ${M.item(id).by}</span>` : g.plane.items.includes(id) && g.plane.asked.includes(id) ? `<span class="fact"> ${M.item(id).by} has it now</span>` : '');
  return `<section class="panel clean"><h2>Or start again</h2><p>${g.year > g.plane.begun ? `Engines and wings have moved on since you began the ${g.plane.name}. A clean sheet begun now` : 'Next year’s engines will be better than this year’s. A clean sheet begun now'} will be ready in <b>${g.year + M.YEARS}</b>. Until then it costs <b>${$(M.DRAW)} a year</b>, and the ${g.plane.name} gets no more fixes.</p>
    ${M.rumors(g).map((r) => `<div class="rumor"><p><b>${r.rumor}</b></p><p>A breakthrough is coming ${r.sure ? `in <b>${g.year + 1}</b>` : `in <b>${g.year + 1} or ${g.year + 2}</b>`}. A plain light plane begun now would do ${r.now.speed} mph. Begun after it, <b>about ${r.then.speed} mph</b>, and it would cost more.</p></div>`).join('')}
    <div class="acts"><label class="pick"><input type="radio" name="size" data-long="0" ${long ? '' : 'checked'}> Light, for speed and climb</label><label class="pick"><input type="radio" name="size" data-long="1" ${long ? 'checked' : ''}> Long, for range and room to grow</label></div>
    <h3>Design in from the start <span class="fact">Cheaper and lighter than adding it later</span></h3><div class="picks">${all.map((id) => `<label class="pick"><input type="checkbox" data-pick="${id}" ${picks!.includes(id) ? 'checked' : ''}> <span>${M.item(id).name} <span class="fact">${id === 'tooling' ? 'a sixth off the price' : `${n0(M.item(id).lb)} lb, ${usd(M.item(id).each)}`}</span>${why(id)}${gain(id)}</span></label>`).join('')}</div>
    ${t && q ? `<table><tr><th></th><th>Speed</th><th>Climb</th><th>Range</th><th>Price</th></tr>${[[t.name, q, M.price(t)] as const, [g.plane.name, M.stats(g.plane), M.price(g.plane)] as const].map(([n1, x, p], i) => `<tr><td>${i ? `${n1}, now` : `<b>${n1}</b>, if nobody has any more ideas`}</td><td>${x.speed} mph</td><td>${n0(x.climb)}</td><td>${x.radius} miles</td><td>${usd(p)}</td></tr>`).join('')}</table>${afford(M.act(g, a))}` : ''}
    ${btn(a, `Start the ${t?.name ?? 'next one'}<br><span class="fact">${costs(g, cost)}${cost > 2 ? ', because you’re leaving off something somebody asked for' : ''}</span>`, 'wide')}${no ? `<p class="fact">${no}.</p>` : ''}</section>`;
}
function money(g: State): string {
  const l = M.left(g);
  return `<p class="left"><span>Left</span><b>${$(l)}</b></p><p class="fact">You can hide half of what’s left until next year.</p>`;
}
const goLabel = (g: State) => `${g.order ? `Buy ${g.order} and go` : 'Buy nothing and go'} on to ${g.year + 1}`;
function ledger(g: State): string {
  const m = M.most(g), d = g.plane;
  return `<aside class="panel ledger"><h2>Budget</h2><ul class="money">${M.income(g).map(([n, x]) => `<li><span>${n}</span><b class="${x < 0 ? 'bad' : ''}">${$(x)}</b></li>`).join('')}</ul>
    <h3>Buy the ${d.name} ${M.mark(d)}, at ${usd(M.price(d))} <span class="fact" id="many">${g.order} of ${m} possible</span></h3>
    <input type="range" min="0" max="${m}" value="${g.order}" id="order" aria-label="How many to buy" ${m ? '' : 'disabled'}>
    <div class="acts">${btn({ t: 'order', n: 0 }, 'None')}${btn({ t: 'order', n: Math.floor(m / 2) }, 'Half')}${btn({ t: 'order', n: m }, `All ${m}`)}${undoBtn('order')}</div>
    <p class="fact">${d.built < d.plan ? `If it came this year, it would take ${span(...M.enough(g, d, g.year))} of these, on their own, to match the Rival.` : ''}</p>
    <div id="money">${money(g)}</div>
    <button class="main big wide" id="go" data-act='{"t":"submit"}' ${M.refuse(g, { t: 'submit' }) ? 'disabled' : ''}>${goLabel(g)}</button>${M.refuse(g, { t: 'submit' }) ? `<p class="bad">${M.refuse(g, { t: 'submit' })}.</p>` : ''}<p class="fact">${g.plane.items.includes('hook') ? 'The Navy is leaving your money alone, because of the hook.' : 'Buy nothing, and the Navy gets $3M a year more of what was yours.'}</p>${today.length ? `<button class="undo wide" data-reset>Start ${g.year} again</button>` : ''}</aside>`;
}
/** Saying goodbye to a version: who minds, and what they'd settle for. */
function goodbye(g: State): string {
  const b = retiring && (retiring.guard ? g.guard : g.fleet).find((x) => M.titled(x) === retiring!.v); if (!b || !retiring) return '';
  const fs = M.friends(g, b), v = retiring.v, cost = M.scrapCost(g, b, snub), save = (b.n * b.keep) / 1e6, next = M.drawing(g).name, promises = fs.filter((f) => f.wants && !snub.includes(f.id));
  const row = (f: (typeof fs)[0]) => `<li><b>${f.by}</b>, for ${M.low(M.item(f.id).name)}. ${f.why === 'aboard' ? `<span class="good">Doesn’t mind. It’s still being made, for the ${next}.</span>` : f.why === 'promised' ? `<span class="good">Has your promise already.</span>` : `<button data-snub="${f.id}" class="${snub.includes(f.id) ? '' : 'picked'}">Promise it by ${g.year + 3}</button> <button data-snub="${f.id}" class="${snub.includes(f.id) ? 'picked' : ''}">Say no</button>`}</li>`;
  return `<div class="goodbye"><h3>Goodbye to the ${v}?</h3>${fs.length ? `<p>These people got something onto it:</p><ul>${fs.map(row).join('')}</ul>` : '<p>Nobody ever asked for anything on it, so nobody will miss it.</p>'}${b.guard ? '<p><b>The Governor</b> likes having them, and can’t be promised anything.</p>' : ''}
    <div class="rowbtns">${btn({ t: 'scrap', v, no: snub, ...(b.guard ? { guard: true } : {}) }, `<span>Scrap all ${b.n}</span><span class="fact">${$(b.guard ? save / 2 : save)} a year saved${cost ? ` · ${costs(g, cost)}` : ''}${promises.length ? ` · ${promises.length} promise${promises.length > 1 ? 's' : ''}, each worth 3 support if you break it` : ''}</span>`)}
      ${b.guard ? '' : btn({ t: 'guard', v }, `<span>Send them to the Guard</span><span class="fact">${$(save / 2)} a year saved, starting next year. Nobody minds. They stay out of crises, and two in three are called up for the war</span>`)}<button data-retire="">Keep them</button></div></div>`;
}
function fleet(g: State): string {
  const needs = M.maybe(g), [ra, rb] = M.guess(g), sets = M.isWar(g) ? [needs] : needs.map((n) => [n]), fights = sets.flatMap((n) => [ra, rb].map((r) => M.fight(g, n, r, true)));
  const row = (b: M.Batch) => {
    const name = M.titled(b) + (b.guard ? ' (Guard)' : ''), xs = fights.map((f) => f.rows.find((x) => x.name === name)).filter((x) => !!x), v = xs.map((x) => x.worth / x.n), a = Math.min(...v).toFixed(1), z = Math.max(...v).toFixed(1);
    const front = Math.max(0, ...xs.map((x) => x.front)), trap = xs.some((x) => x.front > 0 && x.duel < M.TRAP);
    const role = !xs.length ? 'Not in this one' : trap ? `<b class="bad">Death trap: up to ${front} at the front</b>` : front ? `Up to ${front} at the front` : 'Second line, behind better planes';
    return `<tr><td>${M.titled(b)}<br><span class="fact">${role}</span></td><td>${b.n}</td><td>${xs.length ? (a === z ? a : `${a} to ${z}`) : '–'}</td><td><button data-retire="${M.titled(b)}" data-from="${b.guard ? 'guard' : ''}">Retire</button></td></tr>${retiring && retiring.v === M.titled(b) && retiring.guard === !!b.guard ? `<tr><td colspan="4">${goodbye(g)}</td></tr>` : ''}`;
  };
  const table = (bs: M.Batch[]) => `<table><tr><th>Version</th><th>Number</th><th>Each worth</th><th></th></tr>${bs.map(row).join('')}</table>`;
  const undos = today.map((a, i) => (a.t === 'scrap' || a.t === 'guard' ? `<button class="undo" data-undo="${i}">Undo: ${a.t === 'scrap' ? 'don’t scrap' : 'keep'} the ${a.v}</button>` : '')).join(' ');
  return `<section class="panel fleet"><h2>In service</h2>${g.fleet.length ? `${table(g.fleet)}<p class="fact">Your best planes take the front line, one for each of theirs. The others stay behind them, where few are lost.</p>` : '<p>Nothing new. The crews are flying planes from the last war, and being polite about it.</p>'}${g.guard.length ? `<h3>With the Guard</h3>${table(g.guard)}<p class="fact">Half the upkeep. Two in three will be ready when the war comes, whatever they are by then.</p>` : ''}${undos}</section>`;
}
function chart(g: State): string {
  const t = g.trail; if (t.length < 2) return '';
  const W = 360, H = 150, x = (i: number) => 34 + (i * (W - 60)) / (t.length - 1), top = Math.max(...t.map((p) => p.price)), wmax = Math.max(...t.map((p) => p.weight));
  const line = (f: (p: (typeof t)[0]) => number, c: string) => { let o = ''; t.forEach((p, i) => { o += `${i && t[i - 1]!.name === p.name ? 'L' : 'M'} ${x(i).toFixed(1)} ${(H - 24 - f(p) * (H - 50)).toFixed(1)} `; }); return `<path d="${o}" fill="none" stroke="${c}" stroke-width="3.5"/>${t.map((p, i) => `<circle cx="${x(i)}" cy="${H - 24 - f(p) * (H - 50)}" r="3.5" fill="${c}"/>`).join('')}`; };
  return `<svg class="chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="Weight and price of the plane on sale, by year">${line((p) => p.weight / wmax, INK)}${line((p) => p.price / top, RED)}${t.map((p, i) => (t.length < 9 || i % 2 === 0 ? `<text x="${x(i)}" y="${H - 6}" text-anchor="middle">${p.year}</text>` : '')).join('')}<text x="4" y="13">Weight, up to ${n0(wmax)} lb</text><text x="${W - 4}" y="13" text-anchor="end" style="fill:${RED}">Price, up to ${usd(top)}</text></svg>`;
}
const ended = (r: Result) => (r.country === 'NO VERDICT' ? '<b>Removed before the war</b>' : `<b>${r.country[0]}${r.country.slice(1).toLowerCase()}</b>, worth ${r.total} of their ${r.sent}`);
/** There are no dice, so the same campaign can be run again with one thing changed. */
function studied(): string {
  const l = lesson; if (!l) return '<h2>What would have changed it</h2><p class="fact" role="status">Running your campaign again, with one thing different each time…</p>';
  const rows = (xs: Lessons['best']) => `<table><tr><th>If</th><th>Then</th></tr>${xs.map((x) => `<tr><td>${x.text}</td><td>${ended(x.r)}</td></tr>`).join('')}</table>`;
  if (l.base.country === 'VICTORY') return l.worst.length ? `<h2>What would have lost it</h2><p>The same campaign, with one thing changed.</p>${rows(l.worst)}` : '<h2>What would have lost it</h2><p>Nothing. No single change would have lost it. Nobody will ever believe you.</p>';
  if (!l.best.length) return '<h2>What would have changed it</h2><p>No single decision would have made much difference. It took all of them.</p>';
  return `<h2>What would have changed it</h2><p>The same campaign, with one thing changed. Yours: ${ended(l.base)}.</p>${rows(l.best)}${l.together.length ? `<h3>${l.together.at(-1)!.r.country === 'VICTORY' ? 'How you could have won' : 'All together'}</h3><ol>${l.together.map((x) => `<li>If ${x.text}: ${ended(x.r)}.</li>`).join('')}</ol><p class="fact">Each one is added to those above it.</p>` : ''}`;
}
function ending(g: State): string {
  const e = g.end!, names = [...new Set(g.card.map((c) => c.name))], cur = [...g.old, g.plane, ...(g.next ? [g.next] : [])];
  return `<main class="intro">${g.news.length ? `<section class="sheetbox news">${g.news.map((n) => `<article><h3>${n.head}</h3><p>${md(n.body)}</p></article>`).join('')}</section>` : ''}<section class="sheetbox"><p class="stamp">${g.year}</p><div class="two"><div><p class="stamp">The country</p><h1>${e.country}</h1><p>${e.line}</p></div><div><p class="stamp">You</p><h1>${e.you}</h1><p>${e.youLine}</p></div></div>
    ${M.isWar(g) && g.report && e.country !== 'NO VERDICT' ? `<h2>Why</h2>${because(g)}${fightTable(g)}<p class="fact">Even is a victory. Two thirds holds the line. A third is a costly peace.</p>` : ''}</section>
    <section class="sheetbox" id="lessons">${studied()}</section>
    <section class="sheetbox card">${chart(g)}${names.map((n) => { const d = cur.find((c) => c.name === n); return `<h2>${n.toUpperCase()}</h2>${d ? `<div class="bloat">${draw(d)}</div>` : ''}<ul>${g.card.filter((c) => c.name === n).map((c) => `<li><b>${c.year}</b> ${c.text}</li>`).join('')}</ul>`; }).join('')}
    <div class="acts"><button class="main big" data-new>Again</button><button data-copy>${copied ? 'Copied' : 'Copy the log'}</button></div></section></main>`;
}
function render(): void {
  const g = s;
  if (!g) { app.innerHTML = start(); return; }
  if (g.phase === 'choice') { app.innerHTML = choice(g); return; }
  if (g.phase === 'end') { app.innerHTML = ending(g); return; }
  const now = Math.min(g.quiet, 4);
  const head = `<header><div class="year"><b>${g.year}</b><span>${['Two crises, then the war', 'One more crisis, then the war', 'The next one is the war'][g.past]}</span></div><div>Chance this year <span class="odds">${M.ODDS.map((o, i) => `<i class="${i === now ? 'now' : i < now ? 'past' : ''}">${o}</i>`).join('')}</span>%</div><div>Congress’s support ${pips(g.support, 10)} <span class="worth">${g.support} of 10. Each is worth $${M.worthOf(g)}M a year</span> ${g.support <= 2 ? '<b class="alarm">At 0 you’re out</b>' : ''}</div>${g.phase === 'desk' ? `<div id="pins">${pins(g)}</div>` : ''}</header>`;
  app.innerHTML = g.phase === 'news' ? `${head}<main class="intro">${newsPage(g)}</main>`
    : `${head}<main class="desk">${g.quiet ? `<p class="quiet">${['', 'A quiet year. Whitlock says he didn’t care for it.', 'Another quiet year. People have started to whistle.', 'A third quiet year. The whistling has stopped.', 'Four quiet years. Whitlock has bought a boat.'][now]}</p>` : ''}<div class="wide2">${outlook(g)}${visitor(g)}</div><div class="side">${workshop(g)}${clean(g)}</div><div class="side">${ledger(g)}${fleet(g)}${g.trail.length > 1 ? `<section class="panel"><h2>So far</h2>${chart(g)}</section>` : ''}</div></main>${msg ? `<p class="toast" role="status">${msg}</p>` : ''}`;
  document.documentElement.style.setProperty('--head', `${document.querySelector('header')?.offsetHeight ?? 0}px`);
}
app.addEventListener('click', (e) => {
  const b = (e.target as Element).closest<HTMLElement>('button'); if (!b) return;
  if ('new' in b.dataset) { const q = new URLSearchParams(location.search).get('seed'); s = M.newGame(q ? Number(q) : Math.floor(Math.random() * 1e9)); begin = s; today = []; log = []; lesson = null; game++; msg = ''; copied = false; picks = null; long = false; render(); scrollTo(0, 0); }
  else if (b.dataset.retire !== undefined) { retiring = b.dataset.retire ? { v: b.dataset.retire, guard: b.dataset.from === 'guard' } : null; snub = []; render(); }
  else if (b.dataset.snub) { const id = b.dataset.snub; snub = snub.includes(id) ? snub.filter((x) => x !== id) : [...snub, id]; render(); }
  else if (b.dataset.undo) undo(Number(b.dataset.undo));
  else if ('reset' in b.dataset) { s = begin; retiring = null; today = []; msg = ''; picks = null; long = false; render(); scrollTo(0, 0); }
  else if ('copy' in b.dataset) { const t = JSON.stringify({ prototype: 'spiral', rules: 7, seed: s!.seed, log }); navigator.clipboard.writeText(t).catch(() => prompt('Copy this:', t)); copied = true; render(); }
  else if (b.dataset.act) go(JSON.parse(b.dataset.act) as Act);
});
app.addEventListener('change', (e) => {
  const t = e.target as HTMLInputElement;
  if (t.dataset.long) { long = t.dataset.long === '1'; render(); }
  else if (t.dataset.pick) { const id = t.dataset.pick; picks = picks!.includes(id) ? picks!.filter((x) => x !== id) : [...picks!, id]; render(); }
  else if (t.id === 'order') { s = { ...s!, order: orderWas }; go({ t: 'order', n: Number(t.value) }); }
});
// While the slider moves, only the parts it changes are redrawn, so it isn't pulled out from under the finger.
let orderWas = 0;
app.addEventListener('pointerdown', (e) => { if ((e.target as Element).id === 'order') orderWas = s!.order; });
app.addEventListener('keydown', (e) => { if ((e.target as Element).id === 'order') orderWas = s!.order; });
app.addEventListener('input', (e) => {
  const t = e.target as HTMLInputElement; if (t.id !== 'order' || !s) return;
  s = { ...s, order: Number(t.value) };
  document.getElementById('outlook')!.outerHTML = outlook(s); document.getElementById('money')!.innerHTML = money(s); document.getElementById('pins')!.innerHTML = pins(s);
  document.getElementById('many')!.textContent = `${s.order} of ${M.most(s)} possible`; document.getElementById('go')!.textContent = goLabel(s);
});
render();
