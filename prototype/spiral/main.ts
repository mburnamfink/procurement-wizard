/** PROTOTYPE, throwaway. The page around model.ts. */
import './style.css';
import './pixel.css';
import * as M from './model.ts';
import { side } from './art-side.ts';
import { above } from './art-top.ts';
import { pixelPlane, pixelPortrait } from './art-pixel.ts';
import { INK, RED } from './art-ink.ts';
import { lessons, type Lessons, type Result } from './whatif.ts';
import type { Act, Design, Fix, Need, State } from './model.ts';

const app = document.getElementById('app')!;
/** `begin` is the desk as it was on 1 January, and `today` is everything decided since. Undoing replays the year without one of them. */
let s: State | null = null, begin: State | null = null, today: Act[] = [], log: Act[] = [], lesson: Lessons | null = null, game = 0, msg = '', copied = false;
let picks: string[] | null = null, long = false;
/** Which part of the desk is showing. Buying has a tab only on a phone; on anything wider it's always beside the others. */
type Tab = 'door' | 'plane' | 'next' | 'lab' | 'fleet' | 'buy';
let tab: Tab = 'door';
/** The folded lists that are open, so that redrawing the page doesn't shut them. */
const unfolded = new Set<string>();
const fold = (id: string, title: string, body: string) => `<details data-fold="${id}" ${unfolded.has(id) ? 'open' : ''}><summary>${title}</summary>${body}</details>`;
/** Which version is being retired, and who's going to be told no. */
let sending: string | null = null;
let retiring: { v: string } | null = null, snub: string[] = [];

const md = (t: string) => t.replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/\*(.+?)\*/g, '<em>$1</em>');
const $ = (n: number) => `${n < 0 ? '−' : ''}$${Math.abs(Math.round(n))}M`;
const usd = (n: number) => `$${Math.round(n).toLocaleString('en-US')}`;
const n0 = (n: number) => Math.round(n).toLocaleString('en-US');
const span = (a: number, b: number) => (a === b ? n0(a) : `${n0(a)} to ${n0(b)}`);
const them = (g: State) => { const [a, b] = M.guess(g), names = [...M.sends(a, 99), ...M.sends(b, 99)].map((x) => x.name); return M.RIVALS.filter((r) => names.includes(r.name)); };
/** What they'd bring: exactly, if you know, or the least and most of the newest. */
const theirs = (g: State, n: number) => { const [a, b] = M.guess(g), hi = M.sends(b, n).at(-1)!, lo = M.sends(a, n).find((x) => x.name === hi.name)?.n ?? 0; return a === b ? M.listed(a, n) : `${n} ${them(g).map((e) => `${e.name}s`).join(' or ')} (${lo} to ${hi.n} of them ${hi.name}s)`; };
const pips = (n: number, of: number, lost = 0) => `<span class="pips">${Array.from({ length: of }, (_, i) => `<i class="${i < n ? 'full' : i >= of - lost ? 'lost' : ''}"></i>`).join('')}</span>`;

function go(a: Act): void {
  if (!s) return;
  const no = M.refuse(s, a);
  if (no) { msg = no; render(); return; }
  const next = M.act(s, a);
  if (next === s) return;
  if (a.t === 'order' || a.t === 'early' || a.t === 'save') today = today.filter((x) => x.t !== a.t);
  if (a.t === 'scrap' || a.t === 'guard') { retiring = null; snub = []; }
  today.push(a); s = next; msg = '';
  if (a.t === 'submit' || a.t === 'read') { log.push(...today); today = []; begin = s; retiring = null; sending = null; picks = null; long = false; tab = 'door'; }
  if (s.phase === 'end') study();
  render();
  if (a.t === 'submit' || a.t === 'read') scrollTo(0, 0);
}
const TOLD: Record<string, string> = { answer: 'your answer to the visitor', fix: 'this year’s fix', clean: 'the clean sheet', order: 'the order', choose: 'the choice of Lancer', poach: 'your answer to the other service', scrap: 'the scrapping', guard: 'the move to the Guard', refit: 'the depot’s job', early: 'the unfinished planes', research: 'the research', save: 'the saving' };
/** Takes back one decision made this year, and anything that only made sense because of it. */
function undo(i: number): void {
  if (!begin || !today[i]) return;
  const rest = today.filter((_, j) => j !== i), kept: Act[] = [], lost: string[] = [], gone = today[i]!;
  let g = begin;
  for (const a of rest) {
    const n = M.act(g, a.t === 'order' ? { ...a, n: Math.min(a.n, M.most(g)) } : a.t === 'early' ? { ...a, n: Math.min(a.n, M.mostEarly(g)) } : a.t === 'save' ? { ...a, n: Math.min(a.n, M.mostSave(g)) } : a);
    if (n === g) lost.push(TOLD[a.t]!); else { g = n; kept.push(a.t === 'order' ? { ...a, n: g.order } : a.t === 'early' ? { ...a, n: g.ahead } : a.t === 'save' ? { ...a, n: g.save } : a); }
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
const slices = (n: number) => `${n} slice${n === 1 ? '' : 's'}`;
const costs = (g: State, n: number) => `−${slices(n)}: ${less(g, n)}`;
function btn(a: Act, label: string, cls = '', forced = false): string {
  const no = s ? M.refuse(s, a) : null;
  return `<button class="${cls}" data-act='${JSON.stringify(a)}' ${no || forced ? `disabled title="${no ?? ''}"` : ''}>${label}</button>`;
}

// ---- The plane. The older drawings are still here to compare: add `?art=top` or `?art=side` to the address.
const ART = new URLSearchParams(location.search).get('art');
const draw = ART === 'side' ? side : ART === 'top' ? above : pixelPlane;

// ---- Pages
function start(): string {
  return `<main class="intro first"><section class="sheetbox"><p class="stamp">Prototype</p><h1>It’s 1949. You have a sensible plane.</h1>
    <p>The Lancer is finished, on time, and does what it’s supposed to. You’re the civilian at the Pentagon who buys planes for the Air Force, and everybody has had an idea.</p>
    <div class="rules"><div><h3>Winning and Losing</h3>
    <ul><li>There are five kinds of war. Different planes are good at different wars.</li>
    <li>There will be two crises and then a war. A crisis will be one of two predicted conflicts. The war will test two at the same time, and you have to win both.</li>
    <li>No one knows when a crisis will hit, but the odds rise every quiet year.</li>
    <li>The Rival gets stronger every year.</li>
    <li>Only planes in the air can fight. Planes on the drawing board or in the depot don’t count.</li></ul></div>
    <div><h3>Plane Design</h3>
    <ul><li>Every pound costs you speed, climb and range.</li>
    <li>Gadgets reduce reliability.</li>
    <li>You get one engineering choice a year.</li>
    <li>There will be breakthroughs in engines and aerodynamics. You can fund research to bring them sooner. You need a clean sheet design to use them.</li>
    <li>You can retire old planes, or send them to the National Guard. The Guard costs half as much to run, and only fights in the war.</li></ul></div>
    <div><h3>Politics</h3>
    <ul><li>You start with six of the ten slices of the defense budget. Lose them all and you’re out. How many you have at the end is your score.</li>
    <li>Other services will want to do your fighting for you. Help them, leave them alone, or undercut them.</li>
    <li>People will come to you with their own ideas for planes. Sometimes they’re bad.</li>
    <li>You can defer an idea by promising to study it. Studies cost money every year, and breaking a promise really hurts.</li>
    <li>Each plane has a maximum price. Stay over it for two years and Congress will cut the number you can buy.</li>
    <li>You can save money for a plane on the drawing board.</li></ul></div></div>
    <p class="fact">The weights, speeds and prices are based on real American fighters of the 1950s. The light Lancer is very nearly an F-86A.</p>
    <div class="acts"><button class="main big" data-new>Go to work</button></div></section></main>`;
}
/** The first decision: which Lancer. */
function choice(g: State): string {
  const w = M.maybe(g).map((n) => `<b>${M.NEED[n].where}</b> (${M.NEED[n].ask})`);
  const card = (heavy: boolean) => { const d = M.lancer(heavy), t = { ...g, plane: d }, [a, b] = M.enough(t, d, g.year);
    return `<section class="panel"><h2>The ${heavy ? 'heavy' : 'light'} Lancer</h2><div class="bloat">${draw(d)}</div><p>${heavy ? 'For bombers and long distances. It goes further, its radar sees further, and gadgets ground it half as often. It turns worse and costs more.' : 'For dogfights, and for buying in numbers. It’s cheaper, and turns and climbs better. It’s short of fuel, and has 2,000 lb of room before the frame is full.'}</p>${stats(d)}
      <p class="afford">This year’s money would buy <b>${n0(M.most(t))}</b>. On their own, it would take <b>${span(a, b)}</b> to match the Rival in a crisis this year.</p>${btn({ t: 'choose', heavy }, `Build the ${heavy ? 'heavy' : 'light'} one`, 'main big wide')}</section>`; };
  return `<main class="intro choose"><section class="sheetbox"><p class="stamp">1949</p><h1>Which Lancer?</h1><p>Both are sensible. The factory can only build one. Whitlock thinks the first crisis will be fought ${w[0]} or ${w[1]}.</p></section><div class="two">${card(false)}${card(true)}</div></main>`;
}
/** Why each of yours was worth so little, in one paragraph. */
function because(g: State): string {
  const r = g.report!, e = M.foe(r.rival), sum = (f: (x: M.Row) => number) => r.rows.reduce((t, x) => t + f(x), 0), n = sum((x) => x.n), got = sum((x) => x.there), up = sum((x) => x.flying), worth = sum((x) => x.worth), air = r.need.some((n) => n !== 'small');
  if (!n || !got) return '<p>You had nothing there to fight with.</p>';
  const mean = (f: (x: M.Row) => number) => sum((x) => f(x) * x.there) / got, speed = mean((x) => x.speed), climb = mean((x) => x.climb), one = worth / got;
  const lost = [
    { by: 1 - up / n, t: `**Staying ready.** Only ${n0(up)} of your ${n0(n)} could fly. The rest were in the hangar.` },
    { by: up ? 1 - got / up : 0, t: `**Getting there.** Only ${n0(got)} of the ${n0(up)} that could fly reached the fight.` },
    { by: air ? 1 - (speed / e.speed) ** 2 : 0, t: `**Speed.** Yours averaged ${n0(speed)} mph against ${n0(e.speed)}. That took away` },
    { by: air ? 1 - (climb / e.climb) ** 0.4 : 0, t: `**Climb.** Yours averaged ${n0(climb)} feet a minute against ${n0(e.climb)}. That took away` },
  ].filter((x) => x.by > 0.1).sort((a, b) => b.by - a.by).slice(0, 2);
  const main = [...r.rows].sort((a, b) => b.n - a.n)[0]!.name.split(' ')[0]!, d = [...g.old, g.plane].find((x) => x.name === main), missed = d ? g.breaks.flatMap((y, i) => (y > d.begun && y <= g.year ? [`${M.BREAKS[i]!.name} arrived in ${y}`] : [])) : [];
  return `<p>You had <b>${n0(n)}</b> planes. Each one that got there was worth <b>${one.toFixed(2)}</b> of one of theirs${worth < r.sent ? `, so you’d have needed about <b>${n0((r.sent * n) / worth)}</b>` : ''}.</p>
    ${lost.length ? `<ul>${lost.map((x) => `<li>${md(x.t)}${x.t.endsWith('away') ? ` ${Math.round(x.by * 100)}% of what each was worth.` : ''}</li>`).join('')}</ul>` : ''}${d && missed.length && worth < r.sent ? `<p>Most of them were ${main}s, drawn in ${d.begun}. After that, ${missed.join(', and ')}. The ${main} never got ${missed.length > 1 ? 'them' : 'it'}.</p>` : ''}`;
}
/** Good planes in front keep the old ones alive. */
const behind = (r: M.Report) => { const back = r.rows.filter((x) => x.there && !x.front), n = back.reduce((t, x) => t + x.there, 0), dead = back.reduce((t, x) => t + x.lost, 0); return n ? ` The ${back.map((x) => x.name).join(' and the ')} stayed in the second line, behind better planes, and ${n - dead} of ${n} came home.` : ''; };
function fightTable(g: State): string {
  const r = g.report; if (!r) return '';
  return `<table class="fight"><tr><th></th><th>Could fly</th><th>Got there</th><th>Speed, climb, gun</th><th>Each worth</th><th>In all</th><th>Lost</th><th>Shot down</th></tr>${r.rows.map((x) => `<tr><td>${x.name}${r.halves ? `<br><span class="fact">to ${GOES[x.kind]}</span>` : ''}</td><td>${x.flying} of ${x.n}</td><td>${x.there}${x.there ? `<br><span class="fact">${x.front === x.there ? 'all in front' : x.front ? `${x.front} in front` : 'second line'}</span>` : ''}</td><td>${x.speed} mph, ${n0(x.climb)} ft/min, ${x.gun}</td><td>${x.duel.toFixed(2)}</td><td><b>${n0(x.worth)}</b></td><td>${x.lost}</td><td>${x.shot}</td></tr>${x.why.length ? `<tr class="why"><td></td><td colspan="7">Only ${x.why.join('. Only ')}.</td></tr>` : ''}`).join('') || '<tr><td colspan="8">Nothing new.</td></tr>'}
    ${M.sends(r.rival, r.sent).map((x) => { const e = M.RIVALS.find((y) => y.name === x.name)!; return `<tr><td>Their ${e.name}</td><td>${x.n}</td><td>${x.n}</td><td>${e.speed} mph, ${n0(e.climb)} ft/min, cannon</td><td>1.00</td><td><b>${x.n}</b></td><td></td><td></td></tr>`; }).join('')}</table>
    <p class="tally">You shot down <b>${r.shot}</b> of their ${r.sent}. They shot down <b>${r.lost}</b> of yours.${behind(r)}</p>
    ${r.halves ? `<ul>${r.halves.map((h) => `<li><b>${SHORT[h.kind]}:</b> they sent ${h.sent}, and yours were worth <b class="${h.worth >= h.sent ? 'good' : 'bad'}">${n0(h.worth)}</b>. ${h.worth >= h.sent ? 'You won it.' : h.worth >= h.sent * M.HALF ? 'You held some of it.' : 'You lost it.'}</li>`).join('')}</ul><p class="fact">Winning one fight by more than you need doesn’t help the others.</p>` : ''}
    <p>They sent <b>${r.sent}</b>. Yours were worth <b>${r.total}</b> of them${r.navy ? `, counting ${r.navy} from the Navy, who’ll mention it` : ''}.</p>`;
}
function newsPage(g: State): string {
  const fought = g.quiet === 0 && g.past > 0 && g.crises[g.past - 1]!.year === g.year - 1;
  return `<section class="sheetbox news"><p class="stamp">${g.year - 1}</p>${g.news.map((n, i) => `<article class="${n.tone ?? ''}"><h${i ? 3 : 1}>${n.head}</h${i ? 3 : 1}><p>${md(n.body)}</p>${i === 0 && fought ? fightTable(g) : ''}</article>`).join('')}<div class="acts">${btn({ t: 'read' }, `On to ${g.year}`, 'main big')}</div></section>`;
}
/** What the coming fight asks of a plane, and how near this one is. */
function asks(g: State, d: Design, year: number): string {
  const s = M.stats(d), has = (i: string) => d.items.includes(i), tick = (ok: boolean, t: string) => `<span class="pin ${ok ? 'ok' : 'short'}">${ok ? '✓' : '✗'} ${t}</span>`;
  const e = M.foe(M.guessAt(g, year)[1]), ready = Math.round(s.ready * 100), asked: Record<Need, () => string> = {
    pole: () => tick(s.climb >= M.climbNeeded(year), `climb ${n0(s.climb)} of ${n0(M.climbNeeded(year))}`) + tick(has('radar'), 'radar') + tick(has('crew'), 'second crewman') + tick(s.kills[1] >= 1, 'gun for bombers'),
    dogfight: () => tick(s.turn >= e.turn, `turn ${s.turn} against ${e.turn.toFixed(1)}`) + tick(s.speed >= e.speed, `speed ${s.speed} against ${n0(e.speed)}`),
    long: () => tick(s.radius >= M.FAR, `${s.radius} of ${M.FAR} miles`) + tick(s.load >= M.loadNeeded(year), `load ${n0(s.load)} of ${n0(M.loadNeeded(year))} lb`),
    front: () => tick(M.price(d) <= M.price(M.blank(d.begun, false, d.tech)) * 1.15, 'cheap enough to buy plenty'),
    small: () => tick(ready >= 80, `ready ${ready} of 80`),
  };
  return M.kinds(g).map((n) => asked[n]()).join('');
}
/** Pinned under the year, so the numbers a decision turns on are always in sight. */
function pins(g: State): string {
  const o = M.outlook(g), w = (M.isWar(g) ? M.kinds(g) : M.maybe(g)).map((n) => M.NEED[n].where), extra = M.isWar(g) ? [] : M.sworn(g).filter((k) => !M.maybe(g).includes(k)), closed = g.plane.built >= g.plane.plan;
  const plane = (d: Design, year: number, tag: string, gone = false) => { const p = M.price(d), lim = M.limit(d); return `<div class="pinrow ${d === g.next ? 'nxt' : 'now'}"><b>${d.name}${gone ? '' : ` ${M.mark(d)}`}</b>${tag ? ` <span>${tag}</span>` : ''}${asks(g, d, year)}${gone ? '<span class="pin">line closed</span>' : `<span class="pin ${p > lim ? 'short' : ''}">${usd(p)}${d.plan > M.PLANS.at(-1)! ? `, Congress’s limit ${usd(lim)}` : ''}</span>`}</div>`; };
  return `<div class="pinrow"><b>${M.isWar(g) ? 'The war' : 'Next crisis'}</b> <span>${w.join(M.isWar(g) ? ' and ' : ' or ')}${extra.map((k) => `, and ${M.FIGHT[k]}`).join('')}</span><span class="pin ${o.lo >= o.sent ? 'ok' : o.hi < o.sent ? 'short' : ''}">yours worth ${span(o.lo, o.hi)} of ${o.sent} ${them(g).map((e) => `${e.name}s`).join(' or ')}</span><span class="pin">${$(M.left(g))} left of ${$(M.cash(g))}</span>${g.owed.length ? `<span class="pin ${g.owed.some((o) => o.due <= g.year + 1) ? 'short' : ''}">${g.owed.length} promised, ${g.owed.length > 1 ? 'first ' : ''}by ${Math.min(...g.owed.map((o) => o.due))}</span>` : ''}</div>${plane(g.plane, g.year, '', closed)}${g.next ? plane(g.next, g.ready, `ready ${g.ready}`) : ''}`;
}
const KIND: Record<Need, string> = { pole: 'Bomber interception', dogfight: 'Dogfight', long: 'The Long Way', front: 'Crowded front', small: 'Small war' };
/** The bars, in the box where planes are bought: one for each kind it might be, or for each half of the war. The scale never moves, so only your planes do. */
function outlook(g: State): string {
  const o = M.outlook(g), war = M.isWar(g), en = them(g), cls = o.lo >= o.sent ? 'good' : o.hi < o.sent ? 'bad' : '', buying = g.order + g.ahead;
  const verdict = o.lo >= o.sent ? (war ? 'You’d win.' : 'You’d hold.') : o.hi < o.sent ? (o.hi < 1 ? 'You’d have nothing there.' : war ? (o.lo >= o.sent * M.HALF ? 'A costly stalemate.' : o.hi < o.sent * M.HALF ? 'A humiliating defeat.' : 'A stalemate, or worse.') : 'You’d be beaten.') : 'It could go either way.';
  const bar = (b: ReturnType<typeof M.bars>[0]) => {
    const pc = (n: number) => Math.min(100, (n / (b.need * 1.5)) * 100), seg = (c: string, a: number, z: number) => `<i class="${c}" style="left:${pc(a)}%;width:${pc(z) - pc(a)}%"></i>`;
    return `<div class="kind"><p><b>${KIND[b.kind]}</b><b class="num ${b.lo >= b.need ? 'good' : b.hi < b.need ? 'bad' : ''}">${span(b.lo, b.hi)} of ${b.need}</b></p><p class="ask">${M.NEED[b.kind].ask[0]!.toUpperCase()}${M.NEED[b.kind].ask.slice(1)}</p><div class="outbar" role="img" aria-label="${KIND[b.kind]}: yours would be worth ${span(b.lo, b.hi)}, and you need ${b.need}. You have ${n0(b.have)} without this year’s order">${seg('sure', 0, b.have)}${seg('add', b.have, b.lo)}${seg('maybe', b.lo, b.hi)}<i class="need" style="left:${pc(b.need)}%"></i></div></div>`;
  };
  const bs = M.bars(g), extra = bs.some((b) => b.join === 'and'), one = M.maybe(g).length > 1 ? 'One of these. Nobody knows which.' : 'This one, for certain.';
  const how = war ? (bs.length > 2 ? 'All at once, and you have to win them all.' : bs.length > 1 ? 'Both at once, and you have to win both.' : 'Just the one fight, and a bigger one.') : extra ? `${one} And the one you claimed, which you have to win too.` : one;
  return `<div class="coming ${cls}" id="outlook"><h3>If ${war ? 'the war' : 'a crisis'} comes this year <span class="fact">${M.odds(g)}% chance</span></h3><p class="verdict ${cls}">${verdict}</p>
    <p class="how">${how}</p>${bs.map((b, i) => `${i ? `<p class="join">${b.join}${!war && b.join === 'and' ? ' always' : ''}</p>` : ''}${bar(b)}`).join('')}
    <p class="fact key"><i class="k sure"></i>have <i class="k add"></i>${buying ? `buying ${n0(buying)}` : 'buying'} <i class="k maybe"></i>maybe <i class="k need"></i>needed</p>
    ${fold('them', `They’d send ${o.sent}`, `<p class="fact">${theirs(g, o.sent)}. ${en.map((e) => `${e.name}: ${e.speed} mph, climbs ${n0(e.climb)}`).join('. ')}.</p>`)}${war ? `<p class="hint">${M.hint(M.kinds(g))}</p>` : ''}</div>`;
}
/** How many of the plane on sale it would take, on top of what's in service. */
function wanted(g: State): string {
  const w = M.wanted(g), of = M.isWar(g) ? 'win' : 'hold';
  return w.chance === null ? `No number of these would ${of}.` : w.sure === 0 ? `You’d ${of} without buying any.` : w.sure === null ? `${w.chance ? `<b>${n0(w.chance)}</b> of these might ${of}` : `You might ${of} without any`}. No number is sure to.` : w.chance === w.sure ? `It would take <b>${n0(w.sure)}</b> of these to ${of}.` : `${w.chance ? `<b>${n0(w.chance)}</b> of these might ${of}` : `You might ${of} without any`}. <b>${n0(w.sure)}</b> would be sure to.`;
}
const useful = (g: State, id: string) => { const h = M.helps(id).filter((n: Need) => M.kinds(g).includes(n)); return h.length ? ` <b class="good">${M.isWar(g) ? 'The war' : 'The next one'} ${M.isWar(g) ? 'will be' : 'may be'} fought ${M.NEED[h[0]!].where}</b>` : ''; };
const GOES: Record<Need, string> = { pole: 'intercept bombers', dogfight: 'the dogfight', long: 'the far war', front: 'the crowded front', small: 'the small war' };
const SHORT: Record<Need, string> = { pole: 'Bombers', dogfight: 'Dogfight', long: 'Long way', front: 'Crowded', small: 'Small war' };
/** What a change is worth in each fight that may be coming, and what it does to the price. Always the same cells in the same order, so that they line up. */
function cells(g: State, was: Design, now: Design, year: number): string {
  const a = M.prospects(g, was, year), b = M.prospects(g, now, year), names = M.kinds(g).map((n) => SHORT[n]);
  const cell = (label: string, n: number, up: boolean) => `<span class="cell"><i>${label}</i><b class="${n === 0 ? '' : n > 0 === up ? 'good' : 'bad'}">${n > 0 ? '+' : n < 0 ? '−' : ''}${Math.abs(n)}%</b></span>`;
  return `<span class="cells n${names.length + 1}">${names.map((x, i) => cell(x, Math.round((b[i]!.worth / a[i]!.worth - 1) * 100), true)).join('')}${cell('Price', Math.round((M.price(now) / M.price(was) - 1) * 100), false)}</span>`;
}
/** The small print: what changed on the plane itself. */
function detail(g: State, a: Act): string {
  const was = M.drawing(g), x = M.act(g, a), now = M.drawing(x), p = M.stats(was), q = M.stats(now), sup = x.slices - g.slices, over = M.price(now) > M.limit(now) && now.plan > M.PLANS.at(-1)!;
  const d = (v0: number, v1: number, unit: string) => (Math.round(v0) === Math.round(v1) ? '' : `${v1 > v0 ? '+' : '−'}${n0(Math.abs(v1 - v0))} ${unit}`);
  return [`${usd(M.price(now))} each${over ? ' <b class="bad">over Congress’s limit</b>' : ''}`, d(was.weight, now.weight, 'lb'), d(was.frame - was.weight, now.frame - now.weight, 'lb of room') && was.frame !== now.frame ? d(was.frame - was.weight, now.frame - now.weight, 'lb of room') : '', d(p.speed, q.speed, 'mph'), d(p.climb, q.climb, 'ft/min'), d(p.radius, q.radius, 'miles'), Math.abs(q.turn - p.turn) >= 0.1 ? `${q.turn > p.turn ? '+' : '−'}${Math.abs(q.turn - p.turn).toFixed(1)} turn` : '', d(p.load, q.load, 'lb load'), d(p.ready * 100, q.ready * 100, 'ready'),
    sup ? `${sup > 0 ? '+' : '−'}${slices(Math.abs(sup))}, <b class="${sup > 0 ? 'good' : 'bad'}">$${Math.round(Math.abs(sup) * M.worthOf(g))}M a year ${sup > 0 ? 'more' : 'less'}</b>` : g.slices >= M.top(g) && a.t === 'answer' ? 'no slices left to win' : ''].filter(Boolean).join(' · ');
}
/** Name, then what it does in a fight and to the price, then what it is. */
function feature(g: State, a: Act, name: string, what: string, to = ''): string {
  const no = M.refuse(g, a);
  return btn(a, `<span class="line"><b>${name}</b>${to ? `<span class="to">${to}</span>` : ''}</span>${no ? `<span class="what">${no}</span>` : `${cells(g, M.drawing(g), M.drawing(M.act(g, a)), g.next ? g.ready : g.year)}${what ? `<span class="what">${what}</span>` : ''}<span class="what fact">${detail(g, a)}</span>`}`, 'feature');
}
const about = (id: string) => { const i = M.item(id); return `${i.good}${i.bad ? `. <span class="bad">${i.bad}</span>` : ''}`; };
/** Another service wants one of your fights. Each answer shows what it does to this year's forecast and to everything after. */
function poacher(g: State): string {
  const k = g.poacher!, p = M.POACHERS[k]!, a = g.stance[k], war = M.isWar(g), due = M.crisis(a ? { ...g, stance: { ...g.stance, [k]: undefined } } : g).maybe.includes(k), fight = M.FIGHT[k];
  const row = (how: M.Stance, name: string, what: string) => {
    const x = M.act(g, { t: 'poach', a: how }), o = M.outlook(x), was = M.outlook(g), n = x.slices - g.slices, grant = how === 'sabotage' ? Math.round(M.congress(x) * M.GRANT) : 0, lost = how === 'assist' ? 1 : 0;
    const cell = (l: string, b: string, cls = '') => `<span class="cell"><i>${l}</i><b class="${cls}">${b}</b></span>`, money = M.cash(x) - M.cash(g);
    return btn({ t: 'poach', a: how }, `<span class="line"><b>${name}</b></span><span class="cells n3 offer">${cell('Slices', n ? `${n > 0 ? '+' : '−'}${Math.abs(n)}` : lost ? '−1' : '0', n > 0 ? 'good' : n < 0 ? 'bad' : '')}${cell('Money', `${money > 0 ? '+' : ''}${$(money)} a year`, money > 0 ? 'good' : money < 0 ? 'bad' : '')}${cell(war ? 'The war' : 'Next crisis', o.sent === was.sent ? 'no bigger' : `${was.sent} → ${o.sent}`, o.sent > was.sent ? 'bad' : o.sent < was.sent ? 'good' : '')}</span><span class="what">${what}${grant && g.slices >= M.top(g) ? ' <span class="fact">You have every slice there is, so you only get the money.</span>' : ''}</span>`, 'feature');
  };
  const never = `<b>You’ll never have to win ${fight} again</b>, and that slice is gone for good.${due ? (war ? ` Half of the war disappears, and half of the planes in it go to the other half.` : ' So the next one will be the other kind.') : ' It isn’t what’s coming next.'}`;
  const always = `You get a slice and their money. In return, <b>${fight} ${due ? (war ? 'gets a quarter bigger' : 'is a quarter bigger if it comes, and comes anyway if it doesn’t') : 'comes with every crisis, and with the war'}</b>. Lose it, and you’ve lost.`;
  return `<section class="panel"><h2>${p.offer}</h2><div class="visitor ${a ? 'done' : ''}"><div class="face">${pixelPortrait(p.who, !!a)}</div><div><h3>${p.by}</h3><p class="say">${md(p.say)}</p>
    ${a ? `<p class="reply">${p[a]}</p>${undoBtn('poach')}` : `<div class="rowbtns">${row('assist', `Help them: the small wars are theirs`, never)}${row('let', 'Leave them alone', 'Nothing changes. They do what they do, and so do you.')}${row('sabotage', `Undercut them: “${p.boast}”`, always)}</div>`}</div></div></section>`;
}
function visitor(g: State): string {
  if (g.poacher) return poacher(g);
  if (!g.visitor) return '<section class="panel"><h2>A visitor</h2><p>Nobody. You check the corridor twice.</p></section>';
  if (g.visitor === 'contest') return contest(g);
  const v = M.item(g.visitor), a = g.answer, d = M.drawing(g);
  return `<section class="panel"><h2>A visitor</h2><div class="visitor ${a ? 'done' : ''}"><div class="face">${pixelPortrait(v.who, !!a)}</div><div><h3>${v.by}</h3><p class="say">${md(v.say)}</p>
    ${a ? `<p class="reply">${md(a === 'fit' ? v.card : a === 'later' ? v.later : v.no)}</p>${undoBtn('answer')}` : `<p><b>Wants: ${v.name[0]!.toLowerCase() === '2' ? v.name : v.name.replace(/^[A-Z](?=[a-z ])/, (c) => c.toLowerCase())} on the ${d.name}.</b> ${about(v.id)}.${useful(g, v.id)}</p><div class="rowbtns">
      ${M.aboard(d, v.id) ? btn({ t: 'answer', a: 'fit' }, `<span>Tell them ${d.items.includes(v.id) ? 'it’s already aboard' : 'it already has something better'}</span><span class="fact good">Costs nothing. +${slices(v.likes ?? 1)}</span>`) : feature(g, { t: 'answer', a: 'fit' }, 'Fit it', '')}
      ${M.aboard(d, v.id) ? '' : btn({ t: 'answer', a: 'later' }, `<span>“It’ll be in the next version”</span><span class="fact">A study: <b class="bad">$${M.studies(g, 1) - M.studies(g)}M a year</b>, from now until it’s aboard. If it isn’t by ${g.year + 3}: −3 slices, or ${less(g, 3)}</span>`)}
      ${btn({ t: 'answer', a: 'no' }, `<span>Say no</span><span class="fact">${costs(g, 1)}</span>`)}</div>`}</div></div></section>`;
}
/** Who's been promised what. Red in the last year there is to keep it. */
function owed(g: State): string {
  const last = (o: { due: number }) => o.due <= g.year + 1, xs = [...g.owed].sort((a, b) => a.due - b.due);
  return `<div class="owed ${xs.some(last) ? 'late' : ''}"><h3>Promised <span class="fact">${xs.length ? `studies cost $${M.studies(g)}M a year` : ''}</span></h3>${xs.length ? `<ul>${xs.map((o) => { const it = M.item(o.id); return `<li class="${last(o) ? 'bad' : ''}"><b>${it.name}</b> to ${it.by}<span class="when">${last(o) ? 'this year, or else' : `by ${o.due}`}</span></li>`; }).join('')}</ul><p class="fact">Fit it before then, or lose 3 slices for each.</p>` : '<p class="fact">Nothing, to anybody. It won’t last.</p>'}</div>`;
}
/** Range against climb: each General wants the other's plane to lose. */
function contest(g: State): string {
  const a = g.answer, d = M.drawing(g);
  const row = (id: 'legs' | 'climb', label: string) => feature(g, { t: 'answer', a: id }, label, `${about(id)}.`);
  return `<section class="panel"><h2>Two visitors, both at once</h2><div class="visitor ${a ? 'done' : ''}"><div class="face">${pixelPortrait('oakes', !!a)}${a ? '' : pixelPortrait('thackeray', false)}</div><div><h3>Gen. Oakes and Gen. Thackeray</h3><p class="say">“It should go <em>further</em>,” says General Oakes. “It should go <em>up</em>,” says General Thackeray. They’ve arranged a contest, for Saturday. There’s a cup. Each has already had his name put on it.</p>
    ${a ? `<p class="reply">${a === 'legs' ? 'General Oakes wins the cup. General Thackeray says it’s a long way to go for a cup.' : a === 'climb' ? 'General Thackeray wins the cup. General Oakes says it came down again awfully soon.' : 'You cancel Saturday. They leave together, which is worse.'}</p>${undoBtn('answer')}` : `<p><b>The ${d.name} can be built to win one of them.</b></p><div class="rowbtns">${row('legs', 'Build it for range')}${row('climb', 'Build it for climb')}${btn({ t: 'answer', a: 'no' }, `<span>Cancel the contest</span><span class="fact">${costs(g, 1)}</span>`)}</div>`}</div></div></section>`;
}
function stats(d: Design): string {
  const s = M.stats(d), over = d.weight - d.frame, p = M.price(d), lim = M.limit(d);
  return `<div class="stats"><div><span>Speed</span><b>${s.speed}</b><span>mph</span></div><div><span>Climb</span><b>${n0(s.climb)}</b><span>feet a minute</span></div><div><span>Range</span><b>${s.radius}</b><span>miles out</span></div>
    <div><span>Weight, empty</span><b class="${over > 0 ? 'bad' : ''}">${n0(d.weight)}</b><span>${over > 0 ? 'lb. Overloaded: each pound added needs another' : `lb, of ${n0(d.frame)}`}</span></div><div><span>Turn</span><b>${s.turn}</b><span>degrees a second</span></div>
    <div><span>Load</span><b>${n0(s.load)}</b><span>lb of bombs</span></div><div><span>Ready</span><b class="${s.ready < 0.6 ? 'bad' : ''}">${Math.round(s.ready * 100)}</b><span>of 100 can fly</span></div>
    <div><span>Price each</span><b class="${p > lim ? 'bad' : ''}">${usd(p)}</b><span>${d.plan > M.PLANS.at(-1)! ? `limit ${usd(lim)}` : 'can’t be cut further'}</span></div></div>
    <p class="fact">In the hangar because of: ${M.downtime(d).slice(0, 5).map(([w, n]) => `${w} (${n})`).join(', ')}.${d.items.includes('hardy') ? ' Easy maintenance wins back 4 in 10.' : ''}</p>
    <p class="fact">Armed with ${s.gun}.${d.items.length ? ` Aboard: ${d.items.filter((i) => !M.item(i).gun).map((i) => M.item(i).name.toLowerCase()).join(', ') || 'nothing else'}.` : ''}</p>`;
}
function fixLabel(g: State, f: Fix): [string, string, string?] {
  const [k, id] = f.split(':') as [string, string], d = g.plane, c = M.corner(id ?? ''), now = M.corner(g.corner), promised = g.owed.find((o) => o.id === id);
  if (k === 'engine') return [M.ENGINES[d.engines]!.name, `More thrust${d.engines === 1 ? '. Shorter range' : ''}.`];
  if (k === 'stretch') return ['Make it longer', 'The frame takes 3,000 lb more, and there’s room for fuel.'];
  if (k === 'corner') return [`Cut a corner: ${now.cut[0]!.toLowerCase()}${now.cut.slice(1)}`, `<span class="bad">${now.fault}: ${M.FAULT} in 100 can’t fly.</span>`];
  if (k === 'fit') return [M.item(id).name, `${about(id)}.`, promised ? `Promised to ${M.item(id).by} by ${promised.due}` : ''];
  if (k === 'drop') return [`Take out ${M.item(id).name.toLowerCase().replace(/^an? /, 'the ')}`, ''];
  return [`Fix “${c.fault.toLowerCase()}”`, `${M.FAULT} in 100 more can fly.`];
}
/** One job for the depot: what it does to everything you have, and what it costs. */
function job(g: State, x: ReturnType<typeof M.refits>[0], v?: string): string {
  const a: Act = { t: 'refit', id: x.id, ...(v ? { v } : {}) }, no = M.refuse(g, a), sets = M.sets(g), [, r] = M.guess(g), after = no ? g : M.returned(M.act(g, a));
  const cell = (label: string, b: string, cls = '') => `<span class="cell"><i>${label}</i><b class="${cls}">${b}</b></span>`;
  const nums = sets.map((n) => { const p = M.fight(g, n, r).total, q = M.fight(after, n, r).total; return cell(M.isWar(g) ? 'In the war' : SHORT[n[0]!], p === q ? n0(p) : `${n0(p)} → ${n0(q)}`, q > p ? 'good' : q < p ? 'bad' : ''); });
  const e = x.id === 'engine', it = e ? null : M.item(x.id), owes = g.owed.find((o) => o.id === x.id);
  return btn(a, `<span class="line"><b>${e ? 'A new engine' : it!.name}</b>${owes ? `<span class="to">Promised to ${it!.by} by ${owes.due}</span>` : ''}</span>${no ? '' : `<span class="cells jobs n${sets.length + 1}">${nums.join('')}${cell('Cost', `$${x.cost}M`)}</span>`}<span class="what">${e ? 'More thrust, and more weight.' : `${about(x.id)}.`} <span class="fact">On ${x.n} planes${no ? `. ${no}` : ''}</span></span>`, 'feature');
}
function depot(g: State): string {
  const o = M.outlook(g), helps = (id: string) => { const a: Act = { t: 'refit', id, ...(v ? { v } : {}) }, q = M.outlook(M.returned(M.act(g, a))); return !M.refuse(g, a) && (q.lo > o.lo || q.hi > o.hi); };
  const kinds = g.fleet.filter((b) => b.name === g.plane.name && !b.early), v = kinds.length > 1 && kinds.some((b) => M.titled(b) === sending) ? sending! : undefined;
  const all = M.refits(g, v), can = all.filter((x) => helps(x.id) || g.owed.some((y) => y.id === x.id)), rest = all.filter((x) => !can.includes(x));
  if (!M.refits(g).length && !g.refit) return '';
  const now = M.outlook(g), gone = M.outlook({ ...g, fleet: g.fleet.map((b) => (kinds.includes(b) && (!v || M.titled(b) === v) ? { ...b, away: true } : b)) }), n = kinds.filter((b) => !v || M.titled(b) === v).reduce((t, b) => t + b.n, 0);
  const pick = kinds.length > 1 ? `<div class="acts send" role="group" aria-label="Which ones to send"><button data-send="" class="${v ? '' : 'picked'}">All of them</button>${kinds.map((b) => `<button data-send="${M.titled(b)}" class="${v === M.titled(b) ? 'picked' : ''}">Only the ${M.titled(b)}s</button>`).join('')}</div>` : '';
  const list = (xs: typeof all) => `<div class="rowbtns">${xs.map((x) => job(g, x, v)).join('')}</div>`;
  return `<h3>Refit the ones you’ve got <span class="fact">${g.refit ? 'Done for this year' : 'One job a year. Numbers are what your whole fleet would be worth when they’re back'}</span></h3>${g.refit ? `<p class="reply">They’re in pieces at the depot until ${g.year + 1}. Everybody has been asked not to have a crisis.</p>${undoBtn('refit')}` : `${pick}<p class="away">These <b>${n0(n)}</b> would be at the depot until ${g.year + 1}. If it comes this year (<b>${M.odds(g)}%</b>), what’s left would be worth <b class="bad">${span(gone.lo, gone.hi)}</b> of ${gone.sent}, not ${span(now.lo, now.hi)}.</p>${list(can)}${rest.length ? fold('jobs', 'Jobs that wouldn’t help, or that you can’t afford', list(rest)) : ''}`}`;
}
function workshop(g: State): string {
  const d = g.plane, closed = d.built >= d.plan;
  const list = (fs: Fix[]) => `<div class="rowbtns">${fs.map((f) => feature(g, { t: 'fix', f }, ...fixLabel(g, f))).join('')}</div>`;
  const fs = M.fixes(g), offered = fs.filter((f) => f.startsWith('fit:')).map((f) => f.slice(4)), want = (f: string) => !(f.startsWith('fit:') && M.outgunned(f.slice(4), offered) && !g.owed.some((o) => o.id === f.slice(4))) && (/^(engine|stretch)/.test(f) || (f.startsWith('fit:') && (M.helps(f.slice(4)).some((n) => M.kinds(g).includes(n)) || M.item(f.slice(4)).gun || g.owed.some((o) => o.id === f.slice(4)))));
  const add = fs.filter(want), more = fs.filter((f) => f.startsWith('fit:') && !want(f)), off = fs.filter((f) => /^(corner|drop|mend)/.test(f)), folded = (id: string, title: string, x: Fix[]) => (x.length && !g.fixed ? fold(id, title, list(x)) : '');
  return `<section class="panel"><div class="chead"><h2>The ${d.name}${closed ? '' : ` ${M.mark(d)}`}</h2><span class="fact">Designed in ${d.begun}. ${d.built} bought, of ${Math.max(d.plan, d.built)} ordered</span></div>
    ${g.year === M.FIRST ? undoBtn('choose', 'Undo: pick a Lancer again') : ''}<div class="look"><div class="bloat">${draw(d)}</div><div>${stats(d)}</div></div>
    ${closed ? `<p class="bad"><b>The line has closed.</b> Congress won’t buy any more of these, whatever you do to them.${g.next ? '' : ' Start again, or fight with what you have.'}</p>` : ''}
    ${M.depot(g) ? `${g.next ? `<p>Your engineers are all working on the ${g.next.name}.${closed ? '' : ' You can still buy this one, as it is.'}</p>` : ''}${depot(g)}` : `<h3>One more fix <span class="fact">One a year. ${g.fixed ? 'Done for this year' : 'Percentages are what each plane is worth in a fight, and its price'}</span></h3>${g.fixed ? '<p class="reply">It’s done. The engineers are looking at it from different angles.</p>' + undoBtn('fix') : list(add)}${folded('more', 'Fit something else', more)}${folded('off', 'Cut a corner, take something out, or fix a fault', off)}`}</section>`;
}
/** How far today's money would go on the plane being drawn, against how many it would take. */
function afford(g: State): string {
  const n = g.next!, y = g.ready, [a, b] = M.enough(g, n, y), many = Math.min(n.plan, Math.floor(((M.steady(g, y) + M.jarred(g).jar) * 1e6) / M.price(n)));
  return `<p class="afford">By ${y}, a year’s budget${g.jar + g.save ? ' and the jar' : ''} would buy about <b>${n0(many)}</b> of these. On their own, it would take <b>${span(a, b)}</b> to match the Rival in ${M.isWar(g) ? 'the war' : 'the next crisis'}.</p>`;
}
function clean(g: State): string {
  const n = g.next;
  if (n) return `<section class="panel clean"><div class="chead"><h2>The ${n.name}</h2><span class="fact">A clean sheet from ${n.begun}. Ready in ${g.ready}</span></div><div class="look"><div class="bloat">${draw(n)}</div><div>${stats(n)}</div></div>${afford(g)}${undoBtn('clean', `Undo: don’t start the ${n.name}`)}</section>`;
  const can = M.possible(g, M.blank(g.year, false)).map((i) => i.id), all = [...new Set([...M.ITEMS.flatMap((i) => (i.needs ? [i.needs, i.id] : [])), ...can])].filter((i) => M.item(i).from <= g.year);
  picks ??= all.filter((i) => g.owed.some((o) => o.id === i));
  const a: Act = { t: 'clean', long, items: picks }, no = M.refuse(g, a), t = no ? null : M.act(g, a).next!, q = t && M.stats(t);
  const row = (id: string) => {
    const it = M.item(id), o = g.owed.find((x) => x.id === id), rest = picks!.filter((i) => i !== id && M.item(i).needs !== id);
    const base = M.act(g, { t: 'clean', long, items: rest }).next, more = M.act(g, { t: 'clean', long, items: [...rest, id] }).next;
    return `<label class="feature pickrow"><input type="checkbox" data-pick="${id}" ${picks!.includes(id) ? 'checked' : ''}><span class="body"><span class="line"><b>${it.name}</b>${o ? `<span class="to">Promised to ${it.by} by ${o.due}</span>` : ''}</span>${base && more ? cells(g, base, more, g.year + M.YEARS) : ''}<span class="what">${about(id)}. <span class="fact weigh">${it.lb || it.each ? `${n0(it.lb)} lb, ${usd(more ? M.each(more, id) : it.each)}` : ''}</span></span></span></label>`;
  };
  // What the coming fight wants, guns, promises and anything chosen. The rest is folded away.
  const main = (id: string) => picks!.includes(id) || g.owed.some((o) => o.id === id) || ((!M.item(id).needs || picks!.includes(M.item(id).needs!)) && !M.outgunned(id, all) && (id === 'tooling' || !!M.item(id).gun || M.helps(id).some((n) => M.kinds(g).includes(n)))), rest = all.filter((id) => !main(id));
  return `<section class="panel clean"><h2>Start again</h2><p>${g.year > g.plane.begun ? `Engines and wings have moved on since you began the ${g.plane.name}. A clean sheet begun now` : 'Next year’s engines will be better than this year’s. A clean sheet begun now'} will be ready in <b>${g.year + M.YEARS}</b>. Until then it costs <b>${$(M.DRAW)} a year</b>, and the ${g.plane.name} gets no more fixes.</p>
    ${M.rumors(g).map((r) => `<div class="rumor"><p><b>${r.rumor}</b></p><p>A breakthrough is coming ${r.sure ? `in <b>${g.year + 1}</b>` : `in <b>${g.year + 1} or ${g.year + 2}</b>`}. A plain light plane begun now would do ${r.now.speed} mph. Begun after it, <b>about ${r.then.speed} mph</b>, and it would cost more.</p></div>`).join('')}
    <div class="acts"><label class="pick"><input type="radio" name="size" data-long="0" ${long ? '' : 'checked'}> Light, for dogfights and numbers</label><label class="pick"><input type="radio" name="size" data-long="1" ${long ? 'checked' : ''}> Heavy, for bombers and long distances</label></div>
    <h3>Design in from the start</h3><p class="fact">Cheaper and lighter than adding it later. What people got onto the last plane doesn’t bind this one, unless you’ve promised it.</p><div class="picks">${all.filter(main).map(row).join('')}</div>${rest.length ? fold('picks', `${rest.length} more ideas`, `<div class="picks">${rest.map(row).join('')}</div>`) : ''}
    ${t && q ? `<table><tr><th></th><th>Speed</th><th>Climb</th><th>Turn</th><th>Range</th><th>Load</th><th>Ready</th><th>Price</th></tr>${[[t.name, q, M.price(t)] as const, [g.plane.name, M.stats(g.plane), M.price(g.plane)] as const].map(([n1, x, p], i) => `<tr><td>${i ? `${n1}, now` : `<b>${n1}</b>, if nobody has any more ideas`}</td><td>${x.speed} mph</td><td>${n0(x.climb)}</td><td>${x.turn}</td><td>${x.radius} miles</td><td>${n0(x.load)} lb</td><td>${Math.round(x.ready * 100)}</td><td>${usd(p)}</td></tr>`).join('')}</table>${afford(M.act(g, a))}` : ''}
    ${btn(a, `Start the ${t?.name ?? 'next one'}<br><span class="fact">${costs(g, M.CLEAN)}</span>`, 'wide')}${no ? `<p class="fact">${no}.</p>` : ''}</section>`;
}
function money(g: State): string {
  return `<p class="left"><span>Left</span><b>${$(M.left(g))}</b></p>${M.left(g) >= 1 ? '<p class="fact">Half of what’s left disappears. The other half is hidden until next year.</p>' : ''}`;
}
/** The people who find things out. They can't say when. */
function research(g: State): string {
  const said = { engines: ['The engine people would like some money. They won’t say what for, in case it works.', 'The engine people report that it’s going very well. They can’t say what “it” is.', 'The engine people report that it’s going very well. They’ve asked for a bigger building, further away.', 'The engine people report that it’s going very well. The report is singed.'],
    wings: ['The wing people have a tunnel with nothing in it but wind. They’d like more wind.', 'The wing people report that it’s going very well. They’ve worn out the wind.', 'The wing people report that it’s going very well. The new wing is so thin that they’ve mislaid it.', 'The wing people report that it’s going very well. They’d rather you didn’t visit.'] };
  const row = (lab: M.Lab) => { const a: Act = { t: 'research', lab }, no = M.refuse(g, a), n = g.funded[lab]; return `<p class="reply">${said[lab][Math.min(n, 3)]}</p>${btn(a, `<span class="line"><b>Fund the ${lab === 'engines' ? 'engine' : 'wing'} people for a year</b><span class="to">$${M.labCost(g)}M</span></span><span class="what">The next ${lab === 'engines' ? 'engine' : 'wing'} breakthrough comes a year sooner.${n ? ` You’ve paid for ${n} year${n > 1 ? 's' : ''} so far.` : ''}${no ? ` <span class="fact">${no}</span>` : ''}</span>`, 'feature')}`; };
  return `<section class="panel lab"><h2>Research</h2><p>Nobody knows how close they are. If it was coming next year anyway, the money’s wasted.${g.next ? ` <b class="bad">The ${g.next.name} is already drawn, and won’t get it.</b>` : ''}</p>
    ${g.lab ? `<p class="reply">You’ve paid the ${g.lab === 'engines' ? 'engine' : 'wing'} people for ${g.year}. They’ve closed the door.</p>${undoBtn('research')}` : `<div class="rowbtns">${row('engines')}${row('wings')}</div>`}
    <p class="fact">A breakthrough makes new planes better and dearer. If you’ve hurried it, Congress pays no more until the year it would have come anyway.</p></section>`;
}
const goLabel = (g: State) => `${g.order || g.ahead ? `Buy ${g.order + g.ahead}${g.save ? `, save ${$(g.save)},` : ''} and go` : g.save ? `Save ${$(g.save)} and go` : 'Buy nothing and go'} on to ${g.year + 1}`;
/** The next plane, bought while people are still drawing it. */
function ahead(g: State): string {
  const n = g.next; if (!n) return '';
  if (!M.canEarly(g)) return `<p class="fact">You can buy the ${n.name} from ${g.ready - 1}, a year before it’s finished, if you can’t wait.</p>`;
  const m = M.mostEarly(g);
  if (g.ahead) unfolded.add('early');
  return fold('early', `Or buy the ${n.name} X now, unfinished, at ${usd(M.earlyPrice(n))} <span class="fact" id="many2">${g.ahead} of ${m}</span>`, `<p class="fact">They fight this year. They cost a quarter more, one in four can’t fly, and the rest fight half as well as finished ones. Nobody will ever finish them.</p>
    <div class="slide"><input type="range" min="0" max="${m}" value="${g.ahead}" id="early" aria-label="How many to buy before it’s finished" ${m ? '' : 'disabled'}><div class="acts">${btn({ t: 'early', n: 0 }, 'None')}${btn({ t: 'early', n: Math.floor(m / 2) }, 'Half')}${btn({ t: 'early', n: m }, 'All')}${undoBtn('early')}</div></div>`);
}
/** The jar: money for the plane that's still being drawn. */
function jar(g: State): string {
  const n = g.next; if (!n) return '';
  const m = M.mostSave(g);
  return `<h3>Save for the ${n.name} <span class="fact" id="many3">${$(g.save)} of ${$(m)}</span></h3>
    <div class="slide"><input type="range" min="0" max="${m}" value="${g.save}" id="save" aria-label="How much to save, in millions" ${m ? '' : 'disabled'}><div class="acts">${btn({ t: 'save', n: 0 }, 'None')}${btn({ t: 'save', n: Math.floor(m / 2) }, 'Half')}${btn({ t: 'save', n: m }, 'All')}${undoBtn('save')}</div></div>
    <p id="injar">${injar(g)}</p>`;
}
function injar(g: State): string {
  const n = g.next!, j = M.jarred(g), many = (x: number) => Math.min(n.plan, Math.floor(((M.steady(g, g.ready) + x) * 1e6) / M.price(n)));
  return `${j.jar ? `<b>${$(j.jar)}</b> in the jar. ` : 'It goes in a jar, and you get all of it back. '}In ${g.ready} you could buy about <b>${n0(many(j.jar))}</b> ${n.name}s${j.jar ? `, not ${n0(many(0))}` : ''}. A jar can’t fight if something comes first.${j.navy ? ` <b class="bad">It’s more than a year’s budget, so the Navy will take ${$(j.navy)}.</b>` : ''}`;
}
function ledger(g: State): string {
  const m = M.most(g), d = g.plane;
  return `<aside class="panel ledger"><h2 class="only-phone">Buy planes</h2>${outlook(g)}
    ${d.built >= d.plan ? `<p class="fact">The ${d.name} line has closed.</p>` : `<h3>Buy the ${d.name} ${M.mark(d)}, at ${usd(M.price(d))} <span class="fact" id="many">${g.order} of ${m}</span></h3>
    <div class="slide"><input type="range" min="0" max="${m}" value="${g.order}" id="order" aria-label="How many to buy" ${m ? '' : 'disabled'}><div class="acts">${btn({ t: 'order', n: 0 }, 'None')}${btn({ t: 'order', n: Math.floor(m / 2) }, 'Half')}${btn({ t: 'order', n: m }, 'All')}${undoBtn('order')}</div></div>
    <p id="wanted">${wanted(g)}</p>`}
    ${ahead(g)}
    ${jar(g)}
    <div id="money">${money(g)}</div>
    ${fold('money', `This year’s money: ${$(M.cash(g))}`, `<ul class="money">${M.income(g).map(([n, x]) => `<li><span>${n}</span><b class="${x < 0 ? 'bad' : ''}">${$(x)}</b></li>`).join('')}</ul><p class="fact">${g.plane.items.some((i) => M.item(i).navyLeaves) ? 'The Navy is leaving your money alone, because of the hook.' : 'Buy nothing, and the Navy gets $3M a year more of what was yours.'}</p>`)}
    ${g.owed.length ? owed(g) : ''}</aside>`;
}
/** Always at the bottom of the screen: on to next year, or whatever has to be decided first. */
function goBar(g: State): string {
  const no = M.refuse(g, { t: 'submit' });
  return `${today.length ? `<button class="undo" data-reset>Start ${g.year} again</button>` : '<span></span>'}${no ? `${tab === 'door' ? `<p><b>${no}</b></p>` : `<button class="main big" data-tab="door" data-top>${no}</button>`}` : `<button class="main big" id="go" data-act='{"t":"submit"}'>${goLabel(g)}</button>`}`;
}
/** Saying goodbye to a version: who minds, and what they'd settle for. */
function goodbye(g: State): string {
  const b = retiring && g.fleet.find((x) => M.titled(x) === retiring!.v); if (!b || !retiring) return '';
  const gone = g.guard.filter((x) => x.name !== b.name), fs = M.friends(g, b), v = retiring.v, cost = M.scrapCost(g, b, snub), save = (b.n * b.keep) / 1e6, next = M.drawing(g).name, promises = fs.filter((f) => f.wants && !snub.includes(f.id));
  const row = (f: (typeof fs)[0]) => `<li><b>${f.by}</b>, for ${M.low(M.item(f.id).name)}. ${f.why === 'aboard' ? `<span class="good">Doesn’t mind. It’s still being made, for the ${next}.</span>` : f.why === 'promised' ? `<span class="good">Has your promise already.</span>` : `<button data-snub="${f.id}" class="${snub.includes(f.id) ? '' : 'picked'}">Promise it by ${g.year + 3}</button> <button data-snub="${f.id}" class="${snub.includes(f.id) ? 'picked' : ''}">Say no</button>`}</li>`;
  return `<div class="goodbye"><h3>Goodbye to the ${v}?</h3>${fs.length ? `<p>These people got something onto it:</p><ul>${fs.map(row).join('')}</ul>` : '<p>Nobody ever asked for anything on it, so nobody will miss it.</p>'}
    <div class="rowbtns">${btn({ t: 'scrap', v, no: snub }, `<span>Scrap all ${b.n}</span><span class="fact">${$(save)} a year saved${cost ? ` · ${costs(g, cost)}` : ''}${promises.length ? ` · ${promises.length} promise${promises.length > 1 ? 's' : ''} to study, <b class="bad">$${M.studies(g, promises.length) - M.studies(g)}M a year</b>, and 3 slices for each you break` : ''}</span>`)}
      ${btn({ t: 'guard', v }, `<span>Send them to the Guard</span><span class="fact">${$(save / 2)} a year saved, starting next year. Nobody minds. They stay out of crises, and two in three are called up for the war.${gone.length ? ` The Governor gives up his ${gone.map(M.titled).join(' and ')}` : ''}</span>`)}<button data-retire="">Keep them</button></div></div>`;
}
function fleet(g: State): string {
  const [ra, rb] = M.guess(g), sets = M.sets(g), fights = sets.flatMap((n) => [ra, rb].map((r) => M.fight(g, n, r, true)));
  const row = (b: M.Batch) => {
    const name = M.titled(b) + (b.guard ? ' (Guard)' : ''), mine = fights.map((f) => f.rows.filter((x) => x.name === name)).filter((x) => x.length);
    const xs = mine.map((q) => ({ worth: q.reduce((t, x) => t + x.worth, 0), n: q.reduce((t, x) => t + x.n, 0), front: q.reduce((t, x) => t + x.front, 0), duel: Math.min(...q.filter((x) => x.front > 0).map((x) => x.duel), 99) })), goes = (M.isWar(g) || M.sworn(g).length) && mine.length ? `${mine.at(-1)!.map((x) => `${x.n} to ${GOES[x.kind]}`).join(', ')}. ` : '', v = xs.map((x) => x.worth / x.n), a = Math.min(...v).toFixed(1), z = Math.max(...v).toFixed(1);
    const front = Math.max(0, ...xs.map((x) => x.front)), trap = xs.some((x) => x.front > 0 && x.duel < M.TRAP);
    const role = b.away ? `<b>At the depot until ${g.year + 1}</b>` : !xs.length ? 'Not in this one' : trap ? `<b class="bad">Death trap: up to ${front} at the front</b>` : front ? `${goes}Up to ${front} at the front` : `${goes}Second line, behind better planes`;
    return `<tr><td>${M.titled(b)}<br><span class="fact">${role}</span></td><td>${b.n}</td><td>${xs.length ? (a === z ? a : `${a} to ${z}`) : '–'}</td><td>${b.guard ? '' : `<button data-retire="${M.titled(b)}">Retire</button>`}</td></tr>${retiring && retiring.v === M.titled(b) && !b.guard ? `<tr><td colspan="4">${goodbye(g)}</td></tr>` : ''}`;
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
/** The report of the inquiry. There are no dice, so the same campaign can be run again with one thing changed. */
function studied(): string {
  const l = lesson, head = '<p class="stamp">Report of the inquiry</p>'; if (!l) return `${head}<h2>Findings</h2><p class="fact" role="status">The inquiry is running your campaign again, with one thing different each time…</p>`;
  const won = l.base.country === 'VICTORY', cap = (x: string) => x[0]!.toUpperCase() + x.slice(1);
  const finding = (x: Lessons['best'][0], i: number) => `<li><h3>${i + 1}. If ${x.text}</h3>${x.why ? `<p>${x.why}</p>` : ''}<p class="then">${ended(x.r)}</p></li>`;
  const list = won ? l.worst : l.best, last = l.together.at(-1);
  const dear = l.spent.filter((x) => x.cost > 5), rate = (x: (typeof dear)[0]) => (x.worth / x.cost) * 10, order = [...dear].sort((a, b) => rate(b) - rate(a));
  return `${head}<h2>${won ? 'How it nearly went wrong' : 'What it would have taken'}</h2><p class="fact">Finished eleven years later, and delivered to the wrong building. Yours: ${ended(l.base)}.</p>
    ${list.length ? `<ol class="findings">${list.map(finding).join('')}</ol>` : `<p>${won ? 'No single change would have lost it. Nobody will ever believe you.' : 'No single decision would have made much difference. It took all of them.'}</p>`}
    ${last && l.together.length > 1 ? `<h3>${last.r.country === 'VICTORY' ? 'All it would have taken to win' : 'All of these together'}</h3><ol class="steps">${l.together.map((x) => `<li>${cap(x.text)}: ${ended(x.r)}.</li>`).join('')}</ol><p class="fact">Each one is added to those above it.</p>` : ''}
    ${dear.length > 1 ? `<h3>What the money bought</h3><table><tr><th></th><th>Bought</th><th>Cost</th><th>Worth in the war</th><th>For every $10M</th></tr>${dear.map((x) => `<tr><td>${x.name}</td><td>${n0(x.bought)}</td><td>${$(x.cost)}</td><td>${n0(x.worth)}</td><td><b>${rate(x).toFixed(1)}</b></td></tr>`).join('')}</table><p class="fact">${rate(order[0]!) >= rate(order.at(-1)!) * 1.5 ? `In this war, a dollar of ${order[0]!.name} did ${(rate(order[0]!) / Math.max(0.1, rate(order.at(-1)!))).toFixed(1)} times as much as a dollar of ${order.at(-1)!.name}. ` : ''}Older planes also fought the crises, and lost some there.</p>` : ''}
    <h3>Could it have been won?</h3><p>${l.wins ? `The inquiry tried ${l.tried} simple plans, knowing what kind of war was coming. <b>${l.wins}</b> of them won it.` : `The inquiry tried ${l.tried} simple plans, knowing what kind of war was coming. <b>None of them won it.</b> ${won ? 'It has asked how you did.' : 'It would like that noted, in your defense.'}`}</p>`;
}
function ending(g: State): string {
  const e = g.end!, names = [...new Set(g.card.map((c) => c.name))], cur = [...g.old, g.plane, ...(g.next ? [g.next] : [])];
  return `<main class="intro">${g.news.length ? `<section class="sheetbox news">${g.news.map((n) => `<article><h3>${n.head}</h3><p>${md(n.body)}</p></article>`).join('')}</section>` : ''}<section class="sheetbox"><p class="stamp">${g.year}</p><div class="two"><div><p class="stamp">The country</p><h1>${e.country}</h1><p>${e.line}</p></div><div><p class="stamp">You</p><h1>${e.you}</h1><p>${pips(g.slices, 10)} <b>${g.slices} of 10 slices</b></p><p>${e.youLine}</p></div></div>
    ${M.isWar(g) && g.report && e.country !== 'NO VERDICT' ? `<h2>Why</h2>${because(g)}${fightTable(g)}<p class="fact">Match them, and it’s a victory. Manage half, and it’s a costly stalemate. Below that, it’s a humiliating defeat.</p><p class="fact">You finished with ${g.slices} of the 10 slices${g.owed.length ? `, after ${g.owed.length} promise${g.owed.length > 1 ? 's' : ''} you hadn’t kept` : ''}. That’s the size of your empire. It and the war decided what became of you.</p>` : ''}</section>
    <section class="sheetbox" id="lessons">${studied()}</section>
    <section class="sheetbox card">${chart(g)}${names.map((n) => { const d = cur.find((c) => c.name === n); return `<h2>${n.toUpperCase()}</h2>${d ? `<div class="bloat">${draw(d)}</div>` : ''}<ul>${g.card.filter((c) => c.name === n).map((c) => `<li><b>${c.year}</b> ${c.text}</li>`).join('')}</ul>`; }).join('')}
    <div class="acts"><button class="main big" data-new>Again</button><button data-copy>${copied ? 'Copied' : 'Copy the log'}</button></div></section></main>`;
}
function tabs(g: State): string {
  const closed = g.plane.built >= g.plane.plan, wait = M.waiting(g), n = g.fleet.reduce((q, b) => q + b.n, 0);
  const all: [Tab, string, string, boolean?][] = [['door', g.visitor === 'contest' ? 'Visitors' : g.poacher ? 'Another service' : 'Visitor', wait ? 'Needs a decision' : g.visitor || g.poacher ? 'Answered' : 'Nobody', wait],
    ['plane', `The ${g.plane.name}`, closed ? 'Line closed' : g.next ? 'No more fixes' : g.fixed ? 'Fixed this year' : 'One fix to make'],
    ['next', g.next ? `The ${g.next.name}` : 'Next plane', g.next ? `Ready ${g.ready}` : 'Not started', closed && !g.next],
    ['lab', 'Research', g.lab ? 'Paid for' : M.rumors(g).length ? 'A rumor' : 'Quiet'], ['fleet', 'In service', `${n0(n)} planes`], ['buy', 'Buy planes', `${$(M.left(g))} left`]];
  return all.map(([id, name, sub, hot]) => `<button role="tab" aria-selected="${tab === id}" data-tab="${id}" data-top class="${tab === id ? 'on' : ''} ${hot ? 'hot' : ''}"><b>${name}</b><span>${sub}</span></button>`).join('');
}
/** One line about the next plane, so that starting again isn't forgotten. */
function nextLine(g: State): string {
  const closed = g.plane.built >= g.plane.plan, r = M.rumors(g);
  const say = g.next ? `The <b>${g.next.name}</b> is being drawn, and will be ready in <b>${g.ready}</b>.` : `${closed ? `<b class="bad">The ${g.plane.name} line has closed, and nothing is being drawn.</b>` : 'Nothing is being drawn.'} Started now, a new plane would be ready in <b>${g.year + M.YEARS}</b>.`;
  return `<section class="panel nextline ${closed && !g.next ? 'alarmed' : ''}"><p>${say}${g.lab ? ` The ${g.lab === 'engines' ? 'engine' : 'wing'} people have been paid.` : ''}${r.map((x) => ` <em>${x.rumor}</em> Something’s coming in <b>${x.sure ? g.year + 1 : `${g.year + 1} or ${g.year + 2}`}</b>.`).join('')}</p><button data-tab="next" data-top>${g.next ? `See the ${g.next.name}` : 'The next plane'}</button></section>`;
}
/** What's in the chosen tab. A phone hides this while the buying tab is open. */
function body(g: State, now: number): string {
  if (tab === 'plane') return workshop(g);
  if (tab === 'next') return clean(g);
  if (tab === 'lab') return research(g);
  if (tab === 'fleet') return `${fleet(g)}${g.trail.length > 1 ? `<section class="panel"><h2>So far</h2>${chart(g)}</section>` : ''}`;
  return `${g.quiet ? `<p class="quiet">${['', 'A quiet year. Whitlock says he didn’t care for it.', 'Another quiet year. People have started to whistle.', 'A third quiet year. The whistling has stopped.', 'Four quiet years. Whitlock has bought a boat.'][now]}</p>` : ''}${visitor(g)}${nextLine(g)}`;
}
function render(): void {
  const g = s;
  if (!g) { app.innerHTML = start(); return; }
  if (g.phase === 'choice') { app.innerHTML = choice(g); return; }
  if (g.phase === 'end') { app.innerHTML = ending(g); return; }
  const now = Math.min(g.quiet, 4);
  const head = `<header class="on-${tab}"><div class="year"><b>${g.year}</b><span>${['Two crises, then the war', 'One more crisis, then the war', 'The next one is the war'][g.past]}</span></div><div>Chance this year <span class="odds">${M.ODDS.map((o, i) => `<i class="${i === now ? 'now' : i < now ? 'past' : ''}">${o}</i>`).join('')}</span>%</div><div>Your slices ${pips(g.slices, 10, 10 - M.top(g))} <span class="worth">${g.slices} of 10${M.top(g) < 10 ? `, and ${10 - M.top(g)} gone for good` : ''}. Each is worth $${M.worthOf(g)}M a year</span> ${g.slices <= 2 ? '<b class="alarm">At 0 you’re out</b>' : ''}</div>${g.phase === 'desk' ? `<div id="pins">${pins(g)}</div>` : ''}</header>`;
  app.innerHTML = g.phase === 'news' ? `${head}<main class="intro">${newsPage(g)}</main>`
    : `${head}<main class="desk on-${tab}"><div class="tabs" role="tablist">${tabs(g)}</div><div class="side body">${body(g, now)}</div><div class="side buying">${ledger(g)}</div></main><div class="gobar" id="gobar">${goBar(g)}</div>${msg ? `<p class="toast" role="status">${msg}</p>` : ''}`;
  document.documentElement.style.setProperty('--head', `${document.querySelector('header')?.offsetHeight ?? 0}px`);
}
app.addEventListener('click', (e) => {
  const b = (e.target as Element).closest<HTMLElement>('button'); if (!b) return;
  if ('new' in b.dataset) { const q = new URLSearchParams(location.search).get('seed'); s = M.newGame(q ? Number(q) : Math.floor(Math.random() * 1e9)); begin = s; today = []; log = []; lesson = null; game++; msg = ''; copied = false; picks = null; long = false; tab = 'door'; render(); scrollTo(0, 0); }
  else if (b.dataset.retire !== undefined) { retiring = b.dataset.retire ? { v: b.dataset.retire } : null; snub = []; render(); }
  else if (b.dataset.tab) { tab = b.dataset.tab as typeof tab; render(); if (b.dataset.top !== undefined) scrollTo(0, 0); }
  else if (b.dataset.send !== undefined) { sending = b.dataset.send || null; render(); }
  else if (b.dataset.snub) { const id = b.dataset.snub; snub = snub.includes(id) ? snub.filter((x) => x !== id) : [...snub, id]; render(); }
  else if (b.dataset.undo) undo(Number(b.dataset.undo));
  else if ('reset' in b.dataset) { s = begin; retiring = null; today = []; msg = ''; picks = null; long = false; render(); scrollTo(0, 0); }
  else if ('copy' in b.dataset) { const t = JSON.stringify({ prototype: 'spiral', rules: M.RULES, seed: s!.seed, log }); navigator.clipboard.writeText(t).catch(() => prompt('Copy this:', t)); copied = true; render(); }
  else if (b.dataset.act) go(JSON.parse(b.dataset.act) as Act);
});
app.addEventListener('toggle', (e) => { const d = e.target as HTMLDetailsElement, id = d.dataset?.fold; if (id && d.isConnected) unfolded[d.open ? 'add' : 'delete'](id); }, true);
app.addEventListener('change', (e) => {
  const t = e.target as HTMLInputElement;
  if (t.dataset.long) { long = t.dataset.long === '1'; render(); }
  else if (t.dataset.pick) { const id = t.dataset.pick; // Only one main weapon fits, and what can't work without this goes with it.
    picks = picks!.includes(id) ? picks!.filter((x) => x !== id && M.item(x).needs !== id) : [...picks!.filter((x) => !(M.item(id).gun && M.item(x).gun)), id]; render(); }
  else if (t.id === 'order') { s = { ...s!, order: orderWas }; go({ t: 'order', n: Number(t.value) }); }
  else if (t.id === 'early') { s = { ...s!, ahead: orderWas }; go({ t: 'early', n: Number(t.value) }); }
  else if (t.id === 'save') { s = { ...s!, save: orderWas }; go({ t: 'save', n: Number(t.value) }); }
});
// While the slider moves, only the parts it changes are redrawn, so it isn't pulled out from under the finger.
let orderWas = 0;
const grab = (e: Event) => { const id = (e.target as Element).id; if (id === 'order') orderWas = s!.order; else if (id === 'early') orderWas = s!.ahead; else if (id === 'save') orderWas = s!.save; };
app.addEventListener('pointerdown', grab); app.addEventListener('keydown', grab);
app.addEventListener('input', (e) => {
  const t = e.target as HTMLInputElement; if (!['order', 'early', 'save'].includes(t.id) || !s) return;
  s = t.id === 'order' ? { ...s, order: Number(t.value) } : t.id === 'early' ? { ...s, ahead: Number(t.value) } : { ...s, save: Number(t.value) };
  document.getElementById('outlook')!.outerHTML = outlook(s); document.getElementById('money')!.innerHTML = money(s); document.getElementById('pins')!.innerHTML = pins(s);
  if (t.id === 'order') document.getElementById('many')!.textContent = `${s.order} of ${M.most(s)}`; else if (t.id === 'early') document.getElementById('many2')!.textContent = `${s.ahead} of ${M.mostEarly(s)}`; else { document.getElementById('many3')!.textContent = `${$(s.save)} of ${$(M.mostSave(s))}`; document.getElementById('injar')!.innerHTML = injar(s); }
  document.getElementById('gobar')!.innerHTML = goBar(s); if (t.id === 'early') { const w = document.getElementById('wanted'); if (w) w.innerHTML = wanted(s); }
});
render();
