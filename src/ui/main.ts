import { PERSON } from '../content/people.ts';
import { FIRM, MISSION } from '../content/world.ts';
import { assess, type Assessment } from '../core/assess.ts';
import { decide, newCampaign } from '../core/campaign.ts';
import { emptyPlan, maxOrder, RESEARCH, startCost } from '../core/rules.ts';
import type { Decision, Funding, Mission, PersonId, Plan, State } from '../core/types.ts';
import { forecast, gapWord, viewOf, type Card, type MissionView, type ProgramView, type TypeView, type View } from '../core/view.ts';
import { plane, portrait } from './art.ts';
import './style.css';

const app = document.querySelector<HTMLDivElement>('#app')!;
const KEY = 'procurement-wizard-act-one';
const B = (x: number) => `$${x.toFixed(2)}B`;
const range = (r: [number, number], f: (x: number) => string) => (f(r[0]) === f(r[1]) ? f(r[0]) : `${f(r[0])} to ${f(r[1])}`);
const md = (t: string) => t.replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/\*(.+?)\*/g, '<em>$1</em>');
const btn = (act: string, arg: string, label: string, more = '') => `<button type="button" data-act="${act}" data-arg="${arg}" ${more}>${label}</button>`;
const on = (x: boolean) => `aria-pressed="${x}"${x ? ' class="on"' : ''}`;

let log: Decision[] = [];
let seed = 1;
let s: State;
let plan: Plan;
let museumOpen = false;
let note = '';

function store(): void {
  try { localStorage.setItem(KEY, JSON.stringify({ seed, log })); } catch { /* private window: play on without saving */ }
}
function start(n: number, replay: Decision[] = []): void {
  seed = n; log = []; note = ''; museumOpen = false;
  s = newCampaign(seed);
  for (const d of replay) { s = decide(s, d); log.push(d); }
  plan = emptyPlan(s);
  store();
}
function act(d: Decision): void {
  const t = s.t;
  s = decide(s, d);
  log.push(d);
  if (s.t !== t) plan = emptyPlan(s);
  store();
}

// ---- Pieces

const TENSION = (x: number): string => (x >= 85 ? 'One bad phone call away' : x >= 65 ? 'Very high' : x >= 45 ? 'High' : x >= 25 ? 'Uneasy' : 'Calm');
function header(v: View): string {
  const trust = Math.round(v.trust);
  const trail = Math.round(v.trailWeight * 10) / 10;
  return `<header><div class="year"><b>${v.year}</b><span>Budget ${Math.min(v.t + 1, v.cycles)} of ${v.cycles}</span></div>
    <div class="gauge" title="At zero you’re fired"><span>Trust</span><div class="pips">${Array.from({ length: 10 }, (_, i) => `<i class="${i < trust ? 'full' : ''}"></i>`).join('')}</div><em class="${trust <= 3 ? 'bad' : ''}">${trust <= 3 ? 'You may be fired' : `${trust} of 10`}</em></div>
    <div class="gauge" title="At the end of this bar is a nuclear war"><span>Tension</span><div class="meter"><i style="width:${v.tension}%"></i></div><em class="${v.tension >= 65 ? 'bad' : ''}">${TENSION(v.tension)}</em></div>
    <div class="gauge" title="At five, somebody calls a Hearing"><span>Paper Trail</span><div class="pips trailing">${Array.from({ length: 5 }, (_, i) => `<i class="${i < trail ? 'full' : ''}"></i>`).join('')}</div><em class="${trail >= 3 ? 'bad' : ''}">${trail === 0 ? 'Clean' : trail >= 5 ? 'A Hearing is likely' : trail}</em></div>
    ${btn('museum', '', museumOpen ? 'Back to work' : 'Museum', 'class="quiet"')}</header>`;
}

const lo = -2.4, hi = 1.4;
const at = (g: number) => Math.max(0, Math.min(100, ((g - lo) / (hi - lo)) * 100));
function gapBar(m: MissionView, after: [number, number]): string {
  const mid = (after[0] + after[1]) / 2;
  const moved = Math.abs(after[0] - m.gap[0]) > 0.02;
  return `<div class="gap"><div class="track" aria-hidden="true"><i class="zone lost" style="width:${at(-1.6)}%"></i><i class="zone even" style="left:${at(-0.5)}%;width:${at(0.4) - at(-0.5)}%"></i><i class="zone won" style="left:${at(0.4)}%;right:0"></i>
    ${moved ? `<i class="ghost" style="left:${at(m.gap[0])}%;width:${at(m.gap[1]) - at(m.gap[0])}%"></i>` : ''}<i class="now" style="left:${at(after[0])}%;width:${Math.max(2, at(after[1]) - at(after[0]))}%"></i><i class="them" style="left:${at(m.belief)}%"></i></div>
    <p><b>${gapWord(mid)[0]!.toUpperCase()}${gapWord(mid).slice(1)}</b>${moved ? ' after this budget' : ''}${m.sure ? ', and you know it' : ''}. <span class="think">They think you’re <b>${gapWord(m.belief)}</b>${m.beliefSure ? '' : ', probably'}.</span></p></div>`;
}

const GEN = (g: number) => (g === 0 ? 'Last war' : g === 1 ? 'Early jet age' : 'Supersonic age');
function typeRow(x: TypeView): string {
  const n = plan.buys[x.id] ?? 0;
  const gone = plan.retire.includes(x.id);
  const genName = x.look.shape === 'icbm' ? 'ICBM' : x.mission === 'close' || x.mission === 'lift' ? (x.gen === 0 ? 'Last war' : 'New design') : GEN(x.gen);
  return `<div class="type ${gone ? 'gone' : ''}"><div class="pic">${plane(x.look, x.name)}</div><div class="what"><h4>${x.name}</h4><p class="fact">${genName} · ${FIRM[x.firm].name}<br>${Math.round(x.squadrons)} squadrons${x.teething ? ' · still teething' : ''}${x.proven && x.gen > 0 ? ' · proven in war' : ''} · ${x.room ? `room to grow: ${x.room}` : 'no room left'}</p>
    <div class="acts">${x.onSale ? `<span class="step">${btn('buy', `${x.id}|-1`, '−', `aria-label="One squadron fewer" ${n <= 0 || gone ? 'disabled' : ''}`)}<output>${n ? `Buy ${n}` : 'Buy'}</output>${btn('buy', `${x.id}|1`, '+', `aria-label="One squadron more" ${n >= maxOrder || gone ? 'disabled' : ''}`)}</span><span class="fact">${B(x.unit)} each</span>` : '<span class="fact">The production line has closed</span>'}
    ${x.room > 0 ? btn('refit', x.id, `Refit ${B(x.refit)}`, `${on(plan.refits.includes(x.id))} ${gone ? 'disabled' : ''}`) : ''}${btn('retire', x.id, gone ? 'Retiring' : 'Retire', on(gone))}</div></div></div>`;
}

const STAGE = { study: 'On paper', prototype: 'Prototype', development: 'Development' };
function programRow(v: View, x: ProgramView): string {
  const how = plan.programs[x.id] ?? 'fund';
  const contract = plan.contracts[x.id];
  const fund: [Funding, string][] = [['fund', `Fund ${B(x.ask * (contract === 'fixed' ? 1.1 : 1))}`], ['slow', `Slowly ${B(x.slowAsk * (contract === 'fixed' ? 1.1 : 1))}`], ['hold', 'Keep warm $0.02B'], ['kill', 'Kill']];
  const active = how === 'fund' || how === 'slow';
  const q = x.question;
  const eta = x.stage === 'prototype' ? v.year + 4 : v.year + 2;
  return `<div class="program ${how === 'kill' ? 'gone' : ''}"><div class="pic">${plane(x.look, x.name)}</div><div class="what"><h4>${x.name} <small>${STAGE[x.stage]}${x.halfway ? ', half done' : ''}</small></h4>
    <p class="fact">${x.tech === 'icbm' ? 'An ICBM: a nuclear rocket in a silo, with no crew' : x.tech === 'atomic' ? 'Atomic-powered. May never work' : x.tech === 'new' ? 'Supersonic' : 'Proven technology'} · ${FIRM[x.firm].name}<br>${B(x.spent)} spent · ${x.stage === 'prototype' ? `then about ${range(x.toCome, B)} to finish` : 'this finishes it'} · in service ${eta} at the earliest</p>
    <p class="fact">${x.audited ? 'Audited: ' : 'Estimate: '}${quality(x)}${x.tech === 'atomic' ? '' : ` · then ${range(x.unit, B)} a squadron`}</p>
    <div class="acts seg" role="group" aria-label="Funding for ${x.name}">${fund.map(([k, l]) => btn('fund', `${x.id}|${k}`, l, on(how === k))).join('')}</div>
    ${x.stage === 'development' && active ? `<div class="acts seg" role="group" aria-label="Contract for ${x.name}">${btn('contract', `${x.id}|plus`, 'Cost-plus', `${on(contract !== 'fixed')} title="You pay if prices rise"`)}${btn('contract', `${x.id}|fixed`, 'Fixed price +10%', `${on(contract === 'fixed')} title="They pay if prices rise, and may go broke"`)}</div><p class="fact">${contract === 'fixed' ? 'If prices rise, they pay. They may go broke.' : 'If prices rise, you pay.'}</p>` : ''}
    ${q && active ? `<div class="question"><p>${q.ask}</p><div>${q.options.map((o, i) => btn('answer', `${x.id}|${i}`, `<b>${o.label}</b><span>${o.note}</span>${o.likes || o.hates ? `<small>${[o.likes ? `Pleases ${PERSON[o.likes as PersonId].name}` : '', o.hates ? `annoys ${PERSON[o.hates as PersonId].name}` : ''].filter(Boolean).join(', ')}</small>` : ''}`, on(plan.answers[x.id] === i))).join('')}</div></div>` : ''}</div></div>`;
}
const quality = (x: ProgramView) => {
  if (x.tech === 'atomic') return 'the physicists say one chance in three';
  const word = (g: number) => (g < 0.6 ? 'barely better than the last war' : g < 1 ? 'a poor jet' : g < 1.35 ? 'a good early jet' : g < 1.75 ? 'a very good jet' : g < 2.2 ? 'a good supersonic plane' : 'the best in the world');
  const words = x.mission === 'close' || x.mission === 'lift' ? (g: number) => (g < 0.9 ? 'a modest improvement' : g < 1.3 ? 'a good new plane' : 'an excellent one') : x.tech === 'icbm' ? (g: number) => (g < 1.9 ? 'an unreliable ICBM' : 'a good ICBM') : word;
  const [a, b] = [words(x.quality[0]), words(x.quality[1])];
  return a === b ? a : `somewhere from ${a} to ${b}`;
};

function missionCard(v: View, m: MissionView, after: [number, number]): string {
  const info = MISSION[m.mission];
  const where = v.theatres.filter((t) => t.missions.includes(m.mission));
  const starting = plan.starts.filter((x) => x.mission === m.mission);
  return `<section class="mission" id="m-${m.mission}"><div class="mhead"><div><h3>${info.name}</h3><p>${info.job}</p></div>${where.length ? `<span class="tag">${where.map((t) => t.name.replace(/^the /, '')).join(' · ')}</span>` : '<span class="tag none">Not in the forecast</span>'}</div>
    ${gapBar(m, after)}${m.programs.map((x) => programRow(v, x)).join('')}${m.types.map((x) => typeRow(x)).join('') || '<p class="fact">Nothing does this job any more.</p>'}
    <div class="start"><span>Start something:</span>${m.techs.map((tech) => [false, true].map((rush) => {
      const picked = starting.some((x) => x.tech === tech && x.rush === rush);
      const name = tech === 'new' ? 'Supersonic ' : tech === 'icbm' ? 'ICBM ' : tech === 'atomic' ? 'Atomic-powered ' : '';
      if (tech === 'atomic' && rush) return '';
      const label = `${name}${rush ? 'prototype, no study' : 'study'}`;
      return btn('start', `${m.mission}|${tech}|${rush}`, `${label[0]!.toUpperCase()}${label.slice(1)} ${B(startCost({ mission: m.mission, tech, rush }))}`, on(picked));
    }).join('')).join('')}</div></section>`;
}

function corridor(v: View): string {
  const r = v.room;
  if (r) {
    const p = PERSON[r.who];
    const terms = [r.spend ? `−${B(r.spend)} now` : '', r.budget ? `+${B(r.budget)} now` : '', r.trail > 0 ? `Paper Trail +${r.trail}` : r.trail < 0 ? `Paper Trail ${r.trail}` : ''].filter(Boolean).join(' · ');
    return `<section class="room ${r.door ? 'shut' : ''}"><div class="face">${portrait(r.who, r.door)}</div><div class="talk"><h2>${p.name}</h2><p class="fact">${p.job}. ${p.lean}</p>
      <p class="say">${md(r.free)}</p>${r.door ? '' : `<p class="hint">${md(r.hint)}</p>`}
      ${r.secret ? `<p class="say secret">${md(r.secret)}</p>` : ''}
      ${r.door && !r.done ? `<div class="deal"><p><b>The deal.</b> ${md(r.ask!)}</p><p><b>You get:</b> ${md(r.gain!)}</p>${r.back ? `<p class="bad">You came back, so it costs more, and ${p.name} will take one of next cycle’s closed doors.</p>` : ''}${terms ? `<p class="fact">${terms}</p>` : ''}<div class="acts">${btn('deal', 'yes', 'Shake on it', 'class="main"')}${btn('deal', 'no', 'Decline')}</div></div>` : ''}
      ${r.done ? `<p class="say">${md(note)}</p><div class="acts">${btn('dismiss', '', 'Open the door', 'class="main"')}</div>` : ''}
      ${!r.door ? `<div class="acts">${v.doors > 0 ? btn('door', '', `Close the door <small>${v.doors} left</small>`, 'class="main"') : '<span class="fact">You’ve run out of closed doors this cycle.</span>'}${btn('dismiss', '', 'Thank you. Next, please')}</div>${r.back ? '<p class="fact">You’ve come back down the corridor. It will cost about double.</p>' : '<p class="fact">Close it now, or come back later and pay about double.</p>'}` : ''}</div></section>`;
  }
  return `<section class="corridor"><div class="chead"><h2>The corridor</h2><p>Talk is free. You may close the door ${v.doors === 0 ? 'no more times' : v.doors === 1 ? 'once more' : 'twice'} this cycle.</p></div><div class="queue">${v.corridor.map((c) => {
    const dead = c.spent || (c.seen && v.doors < 1);
    return btn('call', c.id, `${portrait(c.who, false)}<b>${c.name}</b><span>${c.job}</span><em>${c.spent ? 'You have an understanding' : c.seen ? (dead ? 'Gone home' : 'Go back, for about double') : 'Waiting'}</em>`, `class="visitor ${c.seen ? 'seen' : ''}" ${dead ? 'disabled' : ''}`);
  }).join('')}</div></section>`;
}

function ledger(v: View, a: Assessment): string {
  const boast = plan.show;
  const ready = a.problems.length === 0;
  return `<aside class="ledger"><h2>The budget</h2><table><tr><td>Budget</td><td>${B(v.base)}</td></tr>${v.extra ? `<tr><td>${v.extra > 0 ? 'Favors' : 'Already promised'}</td><td>${v.extra > 0 ? '+' : '−'}${B(Math.abs(v.extra))}</td></tr>` : ''}
    ${a.lines.map((l) => `<tr class="line"><td>${l.label}</td><td>−${B(l.cost)}</td></tr>`).join('')}<tr class="total ${a.left < 0 ? 'bad' : ''}"><td>${a.left < 0 ? 'Over by' : 'Left'}</td><td>${B(Math.abs(a.left))}</td></tr></table>
    <div class="acts seg" role="group" aria-label="Operations">${btn('ops', 'full', 'Operations in full', on(plan.ops === 'full'))}${btn('ops', 'thin', 'Thinly −30%', on(plan.ops === 'thin'))}</div>${plan.ops === 'thin' ? '<p class="fact bad">Saves money now. The squadrons fall apart over the next two cycles.</p>' : ''}
    <div class="acts">${btn('research', '', `Basic research ${B(RESEARCH)}`, on(plan.research))}</div>
    <h3>Votes: ${a.yes} of 5 <small>you need 3</small></h3><ul class="votes">${a.votes.map((x) => `<li class="${x.yes ? 'yes' : 'no'}"><i>${x.yes ? 'YES' : 'NO'}</i><div><b>${PERSON[x.bloc].name}</b><span>${x.demand}</span>${x.why === 'A deal is a deal' || x.why === 'You broke a promise' ? `<em>${x.why}</em>` : ''}</div></li>`).join('')}</ul>
    <h3>What does the Rival see?</h3><div class="acts seg">${btn('show', 'quiet', 'Nothing', on(boast.kind === 'quiet'))}${btn('show', 'boast', 'A boast', on(boast.kind === 'boast'))}${btn('show', 'reveal', 'The truth', on(boast.kind === 'reveal'))}</div>
    ${boast.kind === 'quiet' ? '' : `<label class="fact">${boast.kind === 'boast' ? 'Invent a record for' : 'Give their attaché a tour of'} <select data-act="showm">${v.missions.map((m) => `<option value="${m.mission}" ${boast.mission === m.mission ? 'selected' : ''}>${MISSION[m.mission].name}</option>`).join('')}</select></label><p class="fact">${boast.kind === 'boast' ? 'If believed, they’ll push somewhere else. More likely if you have something new there. Tension rises.' : 'They’ll believe exactly what’s true.'}</p>`}
    ${v.promises.map((p) => `<p class="fact bad">Promised for ${v.year + 2 * (p.due - v.t)}: money for ${MISSION[p.mission].name}${p.mission === 'fighter' ? ' or Air Defense' : ''}.</p>`).join('')}
    ${a.problems.length ? `<ul class="problems">${a.problems.map((p) => `<li>${p}</li>`).join('')}</ul>` : ''}
    ${btn('submit', '', a.yes >= 3 ? 'Submit the budget' : 'Submit it anyway, and lose', `class="main big ${a.yes >= 3 ? '' : 'risky'}" ${ready ? '' : 'disabled'}`)}${ready && a.yes < 3 ? '<p class="fact bad">If it fails, nothing is bought, every program loses two years, and you lose Trust.</p>' : ''}</aside>`;
}

function forecastStrip(v: View): string {
  return `<section class="war"><h2>The shape of the next war</h2><p>It will come after the 1959 budget, in one of these places. The Rival will choose wherever it <em>believes</em> you’re weakest.</p><div>${v.theatres.map((t) => `<div class="place ${t.id === v.likely ? 'likely' : ''}"><b>${t.name[0]!.toUpperCase()}${t.name.slice(1)}</b><span>${t.missions.map((m) => MISSION[m].name).join(' + ')}</span><p>${t.line}</p>${t.id === v.likely ? '<em>Where they’d probably push today</em>' : ''}</div>`).join('')}</div></section>`;
}

const paper = (v: View) => {
  const [lead, ...rest] = [...v.news].sort((a, b) => (a.kind === 'lead' ? 0 : 1) - (b.kind === 'lead' ? 0 : 1));
  return `<article class="paper"><div class="mast"><span>${v.year}</span><h1>The Daily Deterrent</h1><span>Ten cents</span></div><div class="lead"><h2>${lead!.head}</h2><p>${lead!.body}</p></div><div class="cols">${rest.map((n) => `<div class="story"><h3>${n.head}</h3><p>${n.body}</p></div>`).join('')}</div>${btn('read', '', v.event ? 'Something is on your desk' : 'To work', 'class="main big"')}</article>`;
};
const eventPage = (v: View) => `<article class="memo"><p class="stamp">For your decision</p><h1>${v.event!.head}</h1><p>${md(v.event!.body)}</p><div class="choices">${v.event!.choices.map((c, i) => btn('event', String(i), `<b>${c.label}</b><span>${c.note}</span>`)).join('')}</div></article>`;

const card = (c: Card) => `<article class="card"><div class="pic">${plane(c.look, c.name)}</div><h3>${c.name}</h3><p class="fact">${MISSION[c.mission].name} · ${c.years} · ${c.status}${c.unit ? ` · ${B(c.unit)} a squadron` : c.spent ? ` · ${B(c.spent)} spent` : ''}</p><ul>${c.lines.map((l) => `<li><b>${l.year}</b> ${l.text}</li>`).join('')}</ul></article>`;
const museum = (v: View) => `<section class="museum"><h1>The Museum</h1><p>Every aircraft you were responsible for, including the ones that never flew.</p><div class="cards">${v.museum.map(card).join('')}</div></section>`;

function ending(v: View): string {
  const b = v.battles.at(-1);
  const war = b && (v.end!.kind === 'survived' || v.end!.kind === 'defeat') ? b : null;
  const old = war ? v.battles.slice(0, -1) : v.battles;
  const crewLines = v.battles.reduce((a, x) => a + x.lost, 0);
  return `<article class="ending ${v.end!.kind}"><p class="stamp">${v.end!.kind === 'survived' ? 'End of Act One' : `${v.year}`}</p><h1>${v.end!.head}</h1><p class="sum">${v.end!.body}</p>
    ${war ? `<h2>Why</h2><ul class="why">${war.causes.map((c) => `<li>${c}</li>`).join('')}</ul>` : ''}
    ${old.length ? `<h2>Before that</h2><ul class="why">${old.map((x) => `<li><b>${x.place[0]!.toUpperCase()}${x.place.slice(1)}:</b> ${{ triumph: 'they backed down', held: 'the line held', costly: 'costly', disaster: 'lost' }[x.outcome]}. ${x.causes[0]}</li>`).join('')}</ul>` : ''}
    <p class="plain">${crewLines ? `${crewLines} squadrons’ worth of aircraft were lost in the wars you equipped, with many of their crews.` : 'No squadrons were lost in the wars you equipped.'}</p>
    <div class="own"><div><p class="stamp">And you?</p><h2>${v.fate.name}</h2><p>${v.fate.text}</p></div><div><h3>Your own card</h3><ul>${[...v.own, ...v.trail.map((x) => ({ year: x.year, text: x.text }))].sort((a, c) => a.year - c.year).map((l) => `<li><b>${l.year}</b> ${l.text}</li>`).join('') || '<li>Left almost no trace. This is either integrity or filing.</li>'}</ul></div></div>
    <div class="acts">${btn('again', '', 'Serve again', 'class="main big"')}</div></article>${museum(v)}`;
}

function desk(v: View): string {
  const a = assess(s, plan);
  const after = forecast(s, plan, v.missions);
  const order = [...v.missions].sort((x, y) => Number(v.theatres.some((t) => t.missions.includes(y.mission))) - Number(v.theatres.some((t) => t.missions.includes(x.mission))));
  return `${corridor(v)}${forecastStrip(v)}<div class="desk"><div class="missions">${order.map((m) => missionCard(v, m, after[m.mission])).join('')}</div>${ledger(v, a)}</div>
    <div class="bar"><span class="${a.left < 0 ? 'bad' : ''}">${a.left < 0 ? 'Over by' : 'Left'} <b>${B(Math.abs(a.left))}</b></span><span>Votes <b class="${a.yes >= 3 ? '' : 'bad'}">${a.yes} of 5</b></span>${btn('toledger', '', 'Budget')}</div>`;
}

function render(top = false): void {
  const v = viewOf(s);
  const held = document.activeElement as HTMLElement | null;
  const key = held?.dataset?.act ? `[data-act="${held.dataset.act}"][data-arg="${CSS.escape(held.dataset.arg ?? '')}"]` : null;
  const body = museumOpen ? museum(v) : v.phase === 'end' ? ending(v) : v.phase === 'paper' ? paper(v) : v.phase === 'event' ? eventPage(v) : desk(v);
  app.innerHTML = `${header(v)}<main class="at-${v.phase}">${body}</main>`;
  if (top) scrollTo(0, 0);
  else if (key) app.querySelector<HTMLElement>(key)?.focus({ preventScroll: true });
}

app.addEventListener('change', (e) => {
  const x = e.target as HTMLSelectElement;
  if (x.dataset.act === 'showm') { plan.show.mission = x.value as Mission; render(); }
});
app.addEventListener('click', (e) => {
  const b = (e.target as HTMLElement).closest<HTMLElement>('button[data-act]');
  if (!b) return;
  const [id = '', x = '', y = ''] = (b.dataset.arg ?? '').split('|');
  let top = false;
  switch (b.dataset.act) {
    case 'read': act({ t: 'read' }); top = true; break;
    case 'event': act({ t: 'event', choice: Number(id) }); top = true; break;
    case 'call': act({ t: 'call', scene: id }); top = true; break;
    case 'door': act({ t: 'door' }); break;
    case 'deal': { const r = viewOf(s).room!; note = id === 'yes' ? r.yes : r.no; act({ t: 'deal', accept: id === 'yes' }); break; }
    case 'dismiss': act({ t: 'dismiss' }); break;
    case 'museum': museumOpen = !museumOpen; top = true; break;
    case 'fund': plan.programs[id] = x as Funding; break;
    case 'contract': plan.contracts[id] = x as 'fixed' | 'plus'; break;
    case 'answer': plan.answers[id] = Number(x) as 0 | 1; break;
    case 'buy': plan.buys[id] = Math.max(0, Math.min(maxOrder, (plan.buys[id] ?? 0) + Number(x))); break;
    case 'refit': plan.refits = plan.refits.includes(id) ? plan.refits.filter((z) => z !== id) : [...plan.refits, id]; break;
    case 'retire':
      if (plan.retire.includes(id)) plan.retire = plan.retire.filter((z) => z !== id);
      else { plan.retire = [...plan.retire, id]; delete plan.buys[id]; plan.refits = plan.refits.filter((z) => z !== id); }
      break;
    case 'start': {
      const same = (z: Plan['starts'][number]) => z.mission === id && z.tech === x && String(z.rush) === y;
      if (plan.starts.some(same)) plan.starts = plan.starts.filter((z) => !same(z));
      else plan.starts = [...plan.starts.filter((z) => !(z.mission === id && z.tech === x)), { mission: id as Mission, tech: x as Plan['starts'][number]['tech'], rush: y === 'true' }];
      break;
    }
    case 'ops': plan.ops = id as 'full' | 'thin'; break;
    case 'research': plan.research = !plan.research; break;
    case 'show': plan.show = { kind: id as Plan['show']['kind'], mission: id === 'quiet' ? null : plan.show.mission ?? viewOf(s).theatres.find((t) => t.id === viewOf(s).likely)!.missions[0] }; break;
    case 'toledger': app.querySelector('.ledger')?.scrollIntoView({ block: 'start' }); return;
    case 'submit': act({ t: 'submit', plan: structuredClone(plan) }); top = true; break;
    case 'again': start(Math.floor(Math.random() * 1e9)); top = true; break;
  }
  render(top);
});

const asked = new URLSearchParams(location.search).get('seed');
let saved: { seed: number; log: Decision[] } | null = null;
try { saved = JSON.parse(localStorage.getItem(KEY) ?? 'null'); } catch { saved = null; }
if (asked) start(Number(asked));
else {
  // A save from older rules may no longer replay. Start again instead of failing.
  try { if (saved) start(saved.seed, saved.log); else start(Math.floor(Math.random() * 1e9)); } catch { start(Math.floor(Math.random() * 1e9)); }
}
render(true);
