/** PROTOTYPE, throwaway. The page around model.ts. */
import './style.css';
import { plane, portrait } from '../../src/ui/art.ts';
import * as M from './model.ts';
import type { Act, Ax, State, V } from './model.ts';

const app = document.getElementById('app')!;
let s: State | null = null, undo: State[] = [], log: Act[] = [], marks: number[] = [], msg = '', copied = false;

const md = (t: string) => t.replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/\*(.+?)\*/g, '<em>$1</em>');
const cap = (t: string) => t[0]!.toUpperCase() + t.slice(1);
const $ = (n: number) => `${n < 0 ? '−' : ''}$${Math.abs(n)}M`;
const pips = (n: number, of: number) => `<span class="pips">${Array.from({ length: of }, (_, i) => `<i class="${i < n ? 'full' : ''}"></i>`).join('')}</span>`;
const range = (g: State, k: Ax) => (g.lo[k] === g.hi[k] ? `${g.lo[k]}` : `${g.lo[k]}–${g.hi[k]}`);
/** Things you can't unlearn can't be undone. */
const FINAL = new Set(['bench', 'answer', 'spy', 'steer', 'help', 'truce', 'soften', 'submit', 'read']);

function go(a: Act): void {
  if (!s) return;
  const no = M.refuse(s, a);
  if (no) { msg = no; render(); return; }
  const next = M.act(s, a);
  if (next === s) return;
  if (FINAL.has(a.t)) { undo = []; marks = []; } else { undo.push(s); marks.push(log.length); }
  log.push(a); s = next; msg = '';
  render();
  if (a.t === 'submit' || a.t === 'read') scrollTo(0, 0);
}
function btn(a: Act, label: string, cls = ''): string {
  const no = s ? M.refuse(s, a) : null;
  return `<button class="${cls}" data-act='${JSON.stringify(a)}' ${no ? `disabled title="${no}"` : ''}>${label}</button>`;
}

// ---- The triangle. One point is always the same size, so more points make a bigger triangle.
const U = 31, H = U * 0.866, W = 640, FOOT = 26;
const floor = (P: number) => ({ x: W / 2 - (P * U) / 2, y: 30 + Math.max(P, 11) * H });
function at(P: number, v: V): [number, number] { const o = floor(P); return [o.x + v.r * U + (v.s * U) / 2, o.y - v.s * H]; }
/** The space left inside three walls, or null if there's none. */
function space(P: number, w: V): string | null {
  const g = P - M.sum(w);
  if (g < 0) return null;
  return [at(P, { ...w, s: w.s + g }), at(P, { ...w, r: w.r + g }), at(P, { ...w, a: w.a + g })].map((p) => p.join(',')).join(' ');
}
function triangle(g: State): string {
  const P = M.points(g), o = floor(P), top = at(P, { s: P, a: 0, r: 0 }), right = at(P, { s: 0, a: 0, r: P });
  const pr = { s: M.duePromise(g, 's'), a: M.duePromise(g, 'a'), r: M.duePromise(g, 'r') };
  const keep = space(P, pr), maybe = space(P, g.lo), sure = space(P, g.hi);
  const wall = (k: Ax, n: number) => {
    if (n > P) return '';
    const [b, c] = k === 's' ? [{ s: n, a: P - n, r: 0 }, { s: n, a: 0, r: P - n }] : k === 'a' ? [{ a: n, s: P - n, r: 0 }, { a: n, s: 0, r: P - n }] : [{ r: n, s: P - n, a: 0 }, { r: n, s: 0, a: P - n }];
    const [x1, y1] = at(P, b), [x2, y2] = at(P, c);
    return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" class="wall"/>`;
  };
  let dots = '';
  for (let a = 0; a <= P; a++) for (let r = 0; r + a <= P; r++) { const v = { s: P - a - r, a, r }; const [x, y] = at(P, v); dots += `<circle cx="${x}" cy="${y}" r="2.6" class="dot"/>`; }
  const [dx, dy] = at(P, g.design);
  const same = M.sum(g.start) === P && M.steps(g) > 0 ? at(P, g.start) : null;
  return `<svg id="tri" viewBox="0 0 ${W} ${o.y + FOOT + 12}" data-p="${P}" role="img" aria-label="Design triangle: speed ${g.design.s}, agility ${g.design.a}, range ${g.design.r}">
    <polygon points="${[top, right, [o.x, o.y]].map((p) => p.join(',')).join(' ')}" class="sheet"/>
    ${maybe ? `<polygon points="${maybe}" class="maybe"/>` : ''}${sure ? `<polygon points="${sure}" class="sure"/>` : ''}
    ${keep ? `<polygon points="${keep}" class="keep"/>` : ''}${dots}${M.AX.map((k) => wall(k, pr[k])).join('')}
    ${same ? `<line x1="${same[0]}" y1="${same[1]}" x2="${dx}" y2="${dy}" class="trail"/>` : ''}
    <circle cx="${dx}" cy="${dy}" r="13" class="you"/><text x="${dx}" y="${dy + 4}" class="youtext">you</text>
    <text x="${top[0]}" y="${top[1] - 9}" text-anchor="middle" class="corner">SPEED</text><text x="${o.x - 4}" y="${o.y + FOOT}" text-anchor="middle" class="corner">AGILITY</text><text x="${right[0] + 4}" y="${right[1] + FOOT}" text-anchor="middle" class="corner">RANGE</text></svg>`;
}
function bars(g: State): string {
  const N = 12, pc = (n: number) => (Math.min(n, N) / N) * 100;
  return `<div class="bars">${M.AX.map((k) => {
    const want = M.duePromise(g, k), has = g.design[k], serv = g.service?.v[k];
    return `<div class="bar"><b>${cap(M.AXIS[k])}</b><div class="track"><i class="need" style="left:${pc(g.lo[k] - 0.15)}%;width:${Math.max(2.5, pc(g.hi[k] - g.lo[k] + 0.3))}%"></i><i class="has ${has < want ? 'short' : ''}" style="width:${pc(has)}%"></i><i class="want" style="left:${pc(want)}%"></i>${serv !== undefined ? `<i class="serv" style="left:${pc(serv)}%"></i>` : ''}</div>
      <span>Has <b>${has}</b>. Promised <b class="${has < want ? 'bad' : ''}">${want}</b>. War needs <b>${range(g, k)}</b>${serv !== undefined ? `. In service <b>${serv}</b>` : ''}</span></div>`;
  }).join('')}<p class="key"><i class="k has"></i> on the drawing <i class="k want"></i> promised <i class="k need"></i> what the war needs${g.service ? ' <i class="k serv"></i> in service' : ''}</p></div>`;
}
const look = (v: V, faults: string[], hook = false) => ({ shape: v.s >= 6 ? 'delta' as const : 'jet' as const, gun: faults.includes('crowd') ? 'pod' as const : 'internal' as const, hook, tanks: v.r >= 5, hump: faults.includes('night') || faults.includes('long'), rockets: false, nose: (v.s >= 6 ? 0 : v.s >= 4 ? 1 : 2) as 0 | 1 | 2 });

function start(): string {
  return `<main class="intro"><section class="sheetbox"><p class="stamp">Prototype</p><h1>It’s 1947. You have a drawing.</h1>
    <p>You’re an Air Force officer in charge of one new fighter, the Lancer. There will be a war in 1957. Nobody knows what it will need. Everybody has told Congress anyway.</p>
    <ul><li><b>A design is a point in a triangle</b> of speed, agility and range. Drag it. Money makes the triangle bigger.</li>
    <li><b>Promises are walls.</b> They bring in money every budget. If the walls leave no room, you’ve promised a plane that can’t exist. Carry on.</li>
    <li><b>Cut a corner</b> for a free point and a fault. A fault only matters in the wrong weather.</li>
    <li><b>Ship it</b> whenever you like. Only the plane in service fights, and fighting is how you find out what the war needs.</li>
    <li><b>There are no dice.</b> What you choose happens. What you don’t know was true all along.</li></ul>
    <div class="acts"><button class="main big" data-new="1">Play, with the Navy arriving in 1949</button><button class="big" data-new="0">Just the fighter</button></div></section></main>`;
}
function newsPage(g: State, button: string): string {
  return `<section class="sheetbox news"><p class="stamp">${M.year(g)}</p>${g.news.map((n, i) => `<article class="${n.tone ?? ''}"><h${i ? 3 : 1}>${n.head}</h${i ? 3 : 1}><p>${md(n.body)}</p></article>`).join('')}${button}</section>`;
}
function visitors(g: State): string {
  return `<section class="panel"><h2>At the door</h2>${g.visitors.map((id) => {
    const v = M.visitor(id), a = g.answers[id], f = v.fx;
    const gets = [f.promise && `Promise <b>${M.AXIS[f.promise[0]]} ${g.promise[f.promise[0]]} → ${g.promise[f.promise[0]] + f.promise[1]}</b> (+${$(18 * f.promise[1])} every later budget)`, f.cash && `<b>${f.cash > 0 ? '+' : ''}${$(f.cash)}</b> now`, f.loan && `<b class="bad">−${$(f.loan)}</b> next budget`, f.favor && '<b>+1 favor</b>', f.conf && '<b>+1 confidence</b>', f.gift && '<b>+2 points</b>', f.fault && `<b class="bad">Fault:</b> ${M.COND[f.fault].fault.toLowerCase()}${weather(g, f.fault)}`, f.weight && `<b class="bad">−${f.weight} point</b>`, f.climate && 'Learn <b>the war’s weather</b>', f.truce && 'Stops <b>the Navy’s move</b> this budget'].filter(Boolean).join(' · ');
    return `<div class="visitor ${a !== undefined ? 'done' : ''}"><div class="face">${portrait(v.who, a !== undefined)}</div><div><h3>${v.name}</h3><p class="say">${md(v.say)}</p>
      ${a === undefined ? `<p><b>${v.ask}</b></p><p class="fact">${gets}</p><div class="acts">${btn({ t: 'answer', id, yes: true }, 'Agree')}${btn({ t: 'answer', id, yes: false }, 'Decline')}</div>` : `<p class="reply">${md(a ? v.yes : v.no)}</p>`}</div></div>`;
  }).join('')}</section>`;
}
function comingUp(g: State): string {
  const c = M.check(g), ax = M.testAx(g), o = M.outlook(g);
  const what = c.kind === 'inspection' ? `<b>Inspection.</b> ${cap(c.who)} will want to see its <b>${M.AXIS[ax]}</b>. This tests what you’ve <b>promised</b>.`
    : c.kind === 'crisis' ? `<b>Crisis over ${c.place}</b>, ${M.COND[c.cond].where}. It will be about <b>${M.AXIS[ax]}</b>${ax !== c.ax ? `, because the Navy is moving it from ${M.AXIS[c.ax]}` : ''}. This tests the plane <b>in service</b>, and the war will have the same weather.`
    : '<b>The war.</b> It tests everything about the plane <b>in service</b>.';
  return `<section class="panel coming ${o.word}"><h2>Coming in ${c.year}</h2><p>${what}</p><p class="outlook"><b>${{ pass: 'You’re ready.', fail: 'You’ll fail.', unsure: 'Could go either way.' }[o.word]}</b> ${o.text}</p>
    ${c.kind === 'inspection' && (o.word !== 'pass' || g.paint) ? btn({ t: 'paint' }, g.paint ? 'Cancel the paint and lunch' : `Paint and a good lunch ${$(M.PAINT)}`) + ' <span class="fact">Passes, but they’ll write the number down.</span>' : ''}</section>`;
}
function workshop(g: State): string {
  const P = M.points(g), want = M.AX.reduce((n, k) => n + M.duePromise(g, k), 0), st = M.steps(g);
  return `<section class="panel"><div class="chead"><h2>The Lancer</h2><span class="fact">${P} points to share out${g.engineKnown ? '' : ', says the brochure. The engine may give 1 to 4 fewer'}</span></div>
    <div class="planeart">${plane(look(g.design, g.faults, g.weight > 0), 'the Lancer')}</div>
    <p class="vapor ${want > P ? 'bad' : ''}">${want > P ? `You’ve promised <b>${want} points</b> of plane and have <b>${P}</b>. No such plane can exist.` : want === P ? 'Exactly one plane can keep every promise.' : `There’s room inside your promises: ${P - want} spare.`}</p>
    ${triangle(g)}<p class="key"><i class="k wall"></i> promises <i class="k keep"></i> keeps every promise <i class="k maybe"></i> might suit the war <i class="k sure"></i> certain to</p>
    <p class="fact center">Click or drag to redesign. ${g.t === 0 ? 'It’s free while it’s a drawing.' : `${$(M.stepPrice(g))} for each point moved.${st ? ` So far ${$(st * M.stepPrice(g))}.` : ''}`}</p>
    ${bars(g)}
    <div class="acts">${btn({ t: 'grow' }, `Buy a point <b>${$(M.price(g))}</b>`)}${g.engineKnown ? '' : btn({ t: 'bench' }, `Test the engine now <b>${$(M.BENCH)}</b>`)}</div>
    <h3>Cut a corner <span class="fact">+1 point now. Mechanics cost ${$(M.MECHANIC)} each budget. One a budget</span></h3>
    <div class="acts">${g.corners.map((c) => btn({ t: 'cut', c }, `${M.COND[c].cut}<br><span class="fact">${M.COND[c].fault}. Bad ${M.COND[c].where}${weather(g, c)}</span>`)).join('')}</div>
    ${g.faults.length ? `<h3>Known faults</h3><ul class="faults">${g.faults.map((c) => `<li><span>${M.COND[c].fault} <span class="fact">Bad ${M.COND[c].where}${weather(g, c)}</span></span>${btn({ t: 'fix', c }, `Fix ${$(M.fixPrice(g))}`)}</li>`).join('')}</ul>` : ''}</section>`;
}
const weather = (g: State, c: M.Cond) => (g.climateKnown.includes(c) ? '. <b class="bad">The war will be like that</b>' : g.climateKnown.length > 1 ? '. <b class="good">The war won’t be</b>' : '');
function politics(g: State): string {
  const n = g.navy, live = n && !n.dead;
  const each = (f: (k: Ax) => string) => M.AX.map(f).join('');
  const it = g.intent;
  return `<section class="panel"><div class="chead"><h2>Favors</h2><span class="fact">You’re owed ${g.favors}. One move each budget${g.politics ? '. Done for now' : ''}</span></div>
    <div class="pol"><p><b>Ask Whitlock</b> <span class="fact">Find out one thing the war needs</span></p><div class="acts">${each((k) => btn({ t: 'spy', what: k }, cap(M.AXIS[k])))}${btn({ t: 'spy', what: 'climate' }, 'The weather')}</div></div>
    <div class="pol"><p><b>Correct the brochure</b> <span class="fact">Take back 1 point of a promise. Loses ${$(18)} a budget</span></p><div class="acts">${each((k) => btn({ t: 'soften', ax: k }, `${cap(M.AXIS[k])} ${g.promise[k]} → ${g.promise[k] - 1}`))}</div></div>
    ${live ? `${it ? `<div class="threat"><b>The Navy is about to:</b> ${g.truce || (it.kind === 'steer' && g.steered) ? '<s>' : ''}${it.kind === 'wall' ? `tell Congress your plane needs more ${M.AXIS[it.ax]}. Promise +1, and no money for it.` : `move the crisis, so it’s about ${M.AXIS[it.ax]}. They think you’re weak there.`}${g.truce || (it.kind === 'steer' && g.steered) ? '</s> Not any more.' : ''} <div class="acts">${btn({ t: 'truce' }, 'Offer a truce')}</div></div>` : ''}
    <div class="pol"><p><b>Help the Navy</b> <span class="fact">Suggest their plane needs more of something. They’ll obey, and take it from something else</span></p><div class="acts">${each((k) => btn({ t: 'help', ax: k }, `${cap(M.AXIS[k])}<br><span class="fact">from ${M.AXIS[M.helpCost(n!, k)]}</span>`))}</div></div>
    ${M.check(g).kind === 'crisis' ? `<div class="pol"><p><b>Steer the crisis</b> <span class="fact">Choose what it tests. The Navy’s plane will be there too, with people in it</span></p><div class="acts">${each((k) => btn({ t: 'steer', ax: k }, cap(M.AXIS[k])))}</div></div>` : ''}` : ''}</section>`;
}
function navy(g: State): string {
  const n = g.navy; if (!n) return '';
  if (n.dead) return '<section class="panel navy"><h2>The Navy’s Marlin</h2><p>Cancelled. There’s a rectangle on the hangar floor where it was.</p></section>';
  return `<section class="panel navy"><div class="chead"><h2>The Navy’s Marlin</h2><span class="fact">Congress’s confidence ${pips(n.conf, 5)}</span></div>
    <div class="planeart small">${plane({ shape: 'jet', gun: 'internal', hook: true, tanks: true, hump: false, rockets: false, nose: 2 }, 'the Marlin')}</div>
    <table><tr><th></th><th>They say</th><th>Whitlock says</th><th>War needs</th></tr>${M.AX.map((k) => `<tr><td>${cap(M.AXIS[k])}</td><td>${n.promise[k]}</td><td>${n.seen[k] ? n.real[k] : `${Math.max(0, n.real[k] - 1)}–${n.real[k] + 1}`}</td><td>${range(g, k)}</td></tr>`).join('')}</table>
    <p class="fact">The war needs the Navy too. If its plane is bad or cancelled, that counts against the country.</p></section>`;
}
function ledger(g: State): string {
  const m = g.service;
  return `<aside class="panel ledger"><h2>Budget</h2><ul class="money">${g.income.map(([l, n]) => `<li><span>${l}</span><b class="${n < 0 ? 'bad' : ''}">${$(n)}</b></li>`).join('')}</ul>
    <p class="left"><span>Left</span><b>${$(M.left(g))}</b></p><p class="fact">What you don’t spend, you lose.</p>
    <h3>In service</h3><p>${m ? `<b>${m.name}</b>, ${m.year}. Speed ${m.v.s}, agility ${m.v.a}, range ${m.v.r}${m.faults.length ? `, ${m.faults.length} fault${m.faults.length > 1 ? 's' : ''}` : ''}` : '<b>Rapier</b>, from the last war. Speed 1, agility 3, range 2'}</p>
    ${btn({ t: 'ship' }, `Ship it ${m ? 'again ' : ''}<b>${$(M.SHIP)}</b><br><span class="fact">Puts today’s drawing into service, faults and all</span>`, 'wide')}
    <div class="acts">${undo.length ? '<button data-undo>Undo</button>' : ''}</div>
    <button class="main big wide" data-act='{"t":"submit"}'>${g.t === M.BUDGETS - 1 ? 'Go to war' : `On to ${M.check(g).year}`}</button></aside>`;
}
/** Where the design went, as shares of whatever it had: the program's whole life in one line. */
function trace(g: State): string {
  const at3 = (v: V): [number, number] => { const t = M.sum(v) || 1; return [30 + ((v.r + v.s / 2) / t) * 240, 226 - (v.s / t) * 200]; };
  const line = (p: { v: V }[]) => p.map((x) => at3(x.v).map((n) => n.toFixed(1)).join(',')).join(' ');
  return `<svg viewBox="0 0 300 250" class="trace" role="img" aria-label="How the design and the promises moved"><polygon points="30,226 270,226 150,26" class="sheet"/><polyline points="${line(g.promised)}" class="tp"/><polyline points="${line(g.path)}" class="tl"/>
    ${g.path.map((x) => { const [a, b] = at3(x.v); return `<circle cx="${a}" cy="${b}" r="4" class="td"/>`; }).join('')}<circle cx="${at3(g.need)[0]}" cy="${at3(g.need)[1]}" r="7" class="tn"/>
    <text x="150" y="18" text-anchor="middle" class="corner">SPEED</text><text x="36" y="243" text-anchor="middle" class="corner">AGILITY</text><text x="262" y="243" text-anchor="middle" class="corner">RANGE</text></svg>`;
}
function ending(g: State): string {
  const e = g.end!, m = M.flying(g);
  return `<main class="intro">${g.news.length ? newsPage(g, '') : ''}<section class="sheetbox"><div class="two"><div><p class="stamp">The country</p><h1>${e.country}</h1><p>${e.line}</p></div><div><p class="stamp">You</p><h1>${e.you}</h1><p>${e.youLine}</p></div></div>
    ${e.rows.length ? `<h3>Why</h3><ul class="why">${e.rows.map((r) => `<li>${md(r)}</li>`).join('')}</ul><p>${e.short ? `In all, <b>${e.short} short</b>.` : '<b>Nothing short.</b>'}${m.faults.length && e.short <= 2 ? ` And with <b>${m.faults.length} known fault${m.faults.length > 1 ? 's' : ''}</b> aboard, which is the part to be proud of.` : ''}</p>` : ''}</section>
    <section class="sheetbox card"><div class="planeart">${plane(look(m === g.service ? m.v : g.design, m === g.service ? m.faults : g.faults, g.weight > 0), 'the Lancer')}</div><h2>LANCER</h2><div class="two"><ul>${g.card.map((c) => `<li><b>${c.year}</b> ${c.text}</li>`).join('')}</ul><div>${trace(g)}<p class="key"><i class="k tl"></i> what you built <i class="k tp"></i> what you promised <i class="k tn"></i> what was needed</p></div></div>
    <div class="acts"><button class="main big" data-new="${g.withNavy ? 1 : 0}">Again</button><button class="big" data-new="${g.withNavy ? 0 : 1}">${g.withNavy ? 'Just the fighter' : 'With the Navy'}</button><button data-copy>${copied ? 'Copied' : 'Copy the log'}</button></div></section></main>`;
}
function render(): void {
  const g = s;
  if (!g) { app.innerHTML = start(); return; }
  if (g.phase === 'end') { app.innerHTML = ending(g); return; }
  const head = `<header><div class="year"><b>${M.year(g)}</b><span>Budget ${g.t + 1} of ${M.BUDGETS}. War in 1957</span></div><div>Congress’s confidence ${pips(g.conf, 5)} ${g.conf <= 1 ? '<b class="alarm">One more failure and you’re cancelled</b>' : ''}</div><div>Favors owed to you <b>${g.favors}</b></div></header>`;
  app.innerHTML = g.phase === 'news' ? `${head}<main class="intro">${newsPage(g, `<div class="acts">${btn({ t: 'read' }, 'To the desk', 'main big')}</div>`)}</main>`
    : `${head}<main class="desk"><div class="wide2">${comingUp(g)}${visitors(g)}</div>${workshop(g)}<div class="side">${ledger(g)}${politics(g)}${navy(g)}</div></main>${msg ? `<p class="toast" role="status">${msg}</p>` : ''}`;
}
function begin(withNavy: boolean): void {
  const q = new URLSearchParams(location.search).get('seed');
  s = M.newGame(q ? Number(q) : Math.floor(Math.random() * 1e9), withNavy); undo = []; log = []; marks = []; msg = ''; copied = false; render(); scrollTo(0, 0);
}
app.addEventListener('click', (e) => {
  const b = (e.target as Element).closest<HTMLElement>('button'); if (!b) return;
  if (b.dataset.new) begin(b.dataset.new === '1');
  else if ('undo' in b.dataset) { s = undo.pop()!; log.length = marks.pop()!; msg = ''; render(); }
  else if ('copy' in b.dataset) { const t = JSON.stringify({ prototype: 'triangle', seed: s!.seed, navy: s!.withNavy, log }); navigator.clipboard.writeText(t).catch(() => prompt('Copy this:', t)); copied = true; render(); }
  else if (b.dataset.act) go(JSON.parse(b.dataset.act) as Act);
});
// Dragging: follow the nearest point, and only count the move when it's dropped.
let drag: { from: State; to: V | null } | null = null;
function nearest(e: PointerEvent): V | null {
  const t = document.getElementById('tri'); if (!t || !s) return null;
  const b = t.getBoundingClientRect(), P = M.points(s), o = floor(P), k = W / b.width;
  const x = (e.clientX - b.left) * k, y = (e.clientY - b.top) * k;
  const sp = Math.max(0, Math.min(P, Math.round((o.y - y) / H))), r = Math.max(0, Math.min(P - sp, Math.round((x - o.x - (sp * U) / 2) / U)));
  return { s: sp, a: P - sp - r, r };
}
function drop(v: V | null): void { if (v && M.AX.some((k) => v[k] !== s!.design[k])) go({ t: 'move', v }); }
app.addEventListener('pointerdown', (e) => { if (s?.phase === 'desk' && (e.target as Element).closest('#tri')) { e.preventDefault(); drag = { from: s, to: nearest(e) }; preview(); } });
addEventListener('pointermove', (e) => { if (drag) { drag.to = nearest(e); preview(); } });
addEventListener('pointerup', () => { if (drag) { const v = drag.to; drag = null; render(); drop(v); } });
addEventListener('pointercancel', () => { drag = null; render(); });
function preview(): void {
  if (!drag?.to || !s) return;
  const real = s; s = { ...real, design: drag.to }; const over = M.left(s) < 0;
  document.getElementById('tri')!.outerHTML = triangle(s); document.querySelector('.bars')!.outerHTML = bars(s);
  document.getElementById('tri')!.classList.toggle('over', over); s = real;
}
render();
