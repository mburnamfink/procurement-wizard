import { PERSON } from '../content/people.ts';
import { FIRM, MISSION } from '../content/world.ts';
import { afterDeal, assess, KINDS, warnings, type Assessment, type Kind } from '../core/assess.ts';
import { decide, newCampaign } from '../core/campaign.ts';
import { canPre, cash, emptyPlan, maxPre, PRE, RESEARCH, RULES, startCost } from '../core/rules.ts';
import type { Decision, Funding, Mission, PersonId, Plan, State } from '../core/types.ts';
import { forecast, gapWord, viewOf, type Card, type Entry, type MissionView, type ProgramView, type TypeView, type View } from '../core/view.ts';
import { plane, portrait } from './art.ts';
import './style.css';

const app = document.querySelector<HTMLDivElement>('#app')!;
const KEY = 'procurement-wizard-act-one';
const PAST = 'procurement-wizard-past';
const B = cash;
const cap = (x: string) => x[0]!.toUpperCase() + x.slice(1);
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
/** Missions outside the forecast stay folded until you open them. */
const unfolded = new Set<string>();

function store(): void {
  try { localStorage.setItem(KEY, JSON.stringify({ rules: RULES, seed, log })); } catch { /* private window: play on without saving */ }
}
/** Keep the last twenty campaigns, so a log is never lost by playing again. */
function archive(): void {
  try {
    const old = localStorage.getItem(KEY);
    if (!old || (JSON.parse(old).log ?? []).length < 3) return;
    localStorage.setItem(PAST, JSON.stringify([...JSON.parse(localStorage.getItem(PAST) ?? '[]'), JSON.parse(old)].slice(-20)));
  } catch { /* no storage, no archive */ }
}
function start(n: number, replay: Decision[] = []): void {
  seed = n; log = []; note = ''; unfolded.clear(); museumOpen = false;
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
const mid = (r: [number, number]) => (r[0] + r[1]) / 2;
/** How strong you are here, and how strong they think you are, on one labelled scale. */
function strength(m: MissionView, after: [number, number]): string {
  const now = gapWord(mid(m.gap)), then = gapWord(mid(after));
  const moved = Math.abs(after[0] - m.gap[0]) > 0.02;
  const left = at(after[0]), width = Math.max(3, at(after[1]) - left);
  return `<div class="scale" role="img" aria-label="You are ${then}. The Rival thinks you are ${gapWord(m.belief)}.">
    <div class="you" style="left:${left + width / 2}%">You${m.sure ? '' : ' (staff estimate)'}</div>
    <div class="track"><i class="zone lost" style="width:${at(-1.6)}%"></i><i class="zone behind" style="left:${at(-1.6)}%;width:${at(-0.5) - at(-1.6)}%"></i><i class="zone even" style="left:${at(-0.5)}%;width:${at(0.4) - at(-0.5)}%"></i><i class="zone won" style="left:${at(0.4)}%;right:0"></i>
    ${moved ? `<i class="ghost" style="left:${at(m.gap[0])}%;width:${at(m.gap[1]) - at(m.gap[0])}%"></i>` : ''}<i class="now" style="left:${left}%;width:${width}%"></i><i class="them" style="left:${at(m.belief)}%"></i></div>
    <div class="names" aria-hidden="true"><span style="width:${at(-1.6)}%">Hopeless</span><span style="width:${at(-0.5) - at(-1.6)}%">Behind</span><span style="width:${at(0.4) - at(-0.5)}%">Even</span><span>Ahead</span></div></div>
    <p class="verdict">Against the Rival you’re <b>${now}</b>${moved ? (now === then ? ', and this budget moves you a little' : `. With this budget: <b class="${mid(after) > mid(m.gap) ? 'good' : 'bad'}">${then}</b>`) : ''}. <span class="think">▲ They think you’re <b>${gapWord(m.belief)}</b>.</span></p>`;
}
const QMAX = 2.9;
const qbar = (r: [number, number], cls = '') => `<span class="qbar"><i class="${cls}" style="left:${Math.max(0, Math.min(97, (r[0] / QMAX) * 100))}%;width:${Math.max(3, Math.min(100, (r[1] / QMAX) * 100) - Math.max(0, (r[0] / QMAX) * 100))}%"></i></span>`;
/** Every aircraft that does this job, theirs and yours, on one line each. */
function compare(m: MissionView): string {
  const rows = [
    `<tr class="foe"><td>The Rival’s best</td><td>${qbar(m.foe.quality, 'foe')}</td><td>${m.foe.squadrons[0]} to ${m.foe.squadrons[1]}</td><td></td></tr>`,
    ...m.types.map((x) => `<tr><td>${x.name}</td><td>${qbar([x.q - 0.03, x.q + 0.03])}</td><td>${Math.round(x.squadrons)}</td><td>${x.onSale ? B(x.unit) : 'not made'}</td></tr>`),
    ...m.programs.filter((x) => x.tech !== 'atomic').flatMap((x) => (x.entries ? x.entries.map((e) => `<tr class="soon"><td>${x.name}, ${FIRM[e.firm].name}</td><td>${qbar(e.quality, 'soon')}</td><td>due ${x.eta}</td><td>${B(e.unit)}</td></tr>`) : [`<tr class="soon"><td>${x.name}</td><td>${qbar(x.quality, 'soon')}</td><td>due ${x.eta}</td><td>${range(x.unit, B)}</td></tr>`])),
  ];
  return `<table class="compare"><thead><tr><th>Aircraft</th><th>How good <small>last war → supersonic</small></th><th>Squadrons</th><th>Each</th></tr></thead><tbody>${rows.join('')}</tbody></table>`;
}

/** What a change to the draft would do to a Mission, in words. */
function wouldBe(v: View, m: MissionView, change: (p: Plan) => void): string {
  const p = structuredClone(plan);
  const from = forecast(s, p, v.missions)[m.mission];
  change(p);
  const to = forecast(s, p, v.missions)[m.mission];
  const a = gapWord(mid(from)), b = gapWord(mid(to));
  const by = mid(to) - mid(from);
  return a === b ? `${by < 0.05 ? 'no real change' : `${by < 0.2 ? 'a little stronger' : 'stronger'}, but still ${a}`}` : `${a} → <b>${b}</b>`;
}

const GEN = (g: number) => (g === 0 ? 'Last war' : g === 1 ? 'Early jet age' : 'Supersonic age');
function typeRow(v: View, m: MissionView, x: TypeView): string {
  const n = plan.buys[x.id] ?? 0;
  const gone = plan.retire.includes(x.id);
  const better = plan.improve.includes(x.id);
  const genName = x.look.shape === 'icbm' ? 'ICBM' : x.mission === 'close' || x.mission === 'lift' ? (x.gen === 0 ? 'Last war' : 'New design') : GEN(x.gen);
  const more = Math.min(4, v.maxOrder - n);
  const line = x.line === 'closed' ? `<p class="fact bad">The line has closed. Reopening it costs ${B(x.reopen)}.</p>` : x.gen > 0 && x.line === 'open' && !n && !better && !gone ? '<p class="fact">Order at least one, or the production line closes.</p>' : '';
  return `<div class="type ${gone ? 'gone' : ''}" id="${x.id}"><div class="pic">${plane(x.look, x.name)}</div><div class="what"><h4>${x.name}</h4><p class="fact">${genName} · ${FIRM[x.firm].name} · ${Math.round(x.squadrons)} squadrons${x.teething ? ' · still teething' : ''}${x.proven && x.gen > 0 ? ' · proven in war' : ''}</p>
    ${x.offer && !gone ? `<div class="question offer"><p>${FIRM[x.firm].name} says ${x.name} is good now, and could be a good deal better in two years.</p><div>${btn('improve', `${x.id}|no`, `<b>Take it as it is</b><span>Order as many as you like today.</span>`, on(!better))}${btn('improve', `${x.id}|yes`, `<b>Give it one more cycle, ${B(x.offer.cost)}</b><span>Every one improves. You can’t order any this time. ${cap(wouldBe(v, m, (p) => { if (!p.improve.includes(x.id)) p.improve.push(x.id); p.buys[x.id] = 0; }))}.</span>`, on(better))}</div></div>` : ''}
    <div class="acts">${x.onSale ? `<span class="step">${btn('buy', `${x.id}|-1`, '−', `aria-label="One squadron fewer" ${n <= 0 || gone || better ? 'disabled' : ''}`)}<output>${n ? `Buy ${n}` : 'Buy'}</output>${btn('buy', `${x.id}|1`, '+', `aria-label="One squadron more" ${n >= v.maxOrder || gone || better ? 'disabled' : ''}`)}</span><span class="fact">${B(x.unit)} each</span>` : '<span class="fact">No longer made</span>'}
    ${x.room > 0 ? btn('refit', x.id, `Refit ${B(x.refit)}`, `${on(plan.refits.includes(x.id))} ${gone ? 'disabled' : ''} title="Room for ${x.room} more"`) : '<span class="fact">No room left to refit</span>'}${btn('retire', x.id, gone ? 'Retiring' : 'Retire', on(gone))}</div>${line}
    ${x.onSale && more > 0 && !gone && !better ? `<p class="does">${more} more for ${B(x.unit * more + (n ? 0 : x.reopen))}: ${wouldBe(v, m, (p) => { p.buys[x.id] = n + more; })}</p>` : ''}${x.room > 0 && !gone && !plan.refits.includes(x.id) ? `<p class="does">Refit: ${wouldBe(v, m, (p) => { p.refits.push(x.id); })}</p>` : ''}</div></div>`;
}

const STAGE = { study: 'On paper', prototype: 'Prototype', development: 'Development' };
const odds = (x: number) => (x >= 0.45 ? 'about an even chance' : x >= 0.28 ? 'about 1 chance in 3' : x >= 0.2 ? 'about 1 chance in 4' : x >= 0.13 ? 'about 1 chance in 7' : 'a small chance');
/** Money gone, money due now, and money still to come. */
function costBar(x: ProgramView, now: number): string {
  const total = Math.max(0.01, x.spent + now + x.toCome[1]);
  const w = (n: number) => `width:${(n / total) * 100}%`;
  const sure = x.toCome[0], maybe = x.toCome[1] - x.toCome[0];
  return `<div class="costs"><div class="bar4" aria-hidden="true"><i class="spent" style="${w(x.spent)}"></i><i class="due" style="${w(now)}"></i><i class="later" style="${w(sure)}"></i><i class="maybe" style="${w(maybe)}"></i></div><p class="fact"><i class="k spent"></i>${B(x.spent)} spent <i class="k due"></i>${B(now)} now${x.toCome[1] ? ` <i class="k later"></i>${B(sure)} still to come${maybe > 0.004 ? ` <i class="k maybe"></i>or up to ${B(x.toCome[1])}` : ''}` : ''}</p></div>`;
}
function flyoff(m: MissionView, x: ProgramView): string {
  const [a, b] = x.entries!;
  const best = m.types.length ? m.types.reduce((p, q) => (q.q > p.q ? q : p)) : null;
  const word = (e: Entry, o: Entry) => { const d = mid(e.quality) - mid(o.quality); return d > 0.25 ? 'Clearly the better aircraft' : d > 0.08 ? 'A little better in the air' : d < -0.25 ? 'Clearly the worse aircraft' : d < -0.08 ? 'A little worse in the air' : 'Hard to tell apart'; };
  const one = (e: Entry, o: Entry, i: number) => btn('pick', `${x.id}|${i}`, `<b>${FIRM[e.firm].name}</b><span>${word(e, o)}</span>${qbar(e.quality, 'soon')}<table><tr><td>Finish it</td><td>${B(e.ask)}</td></tr><tr><td>Each squadron</td><td>${B(e.unit)}</td></tr><tr><td>Room to refit</td><td>${e.room}</td></tr><tr><td>Running late</td><td>${Math.round(e.odds * 100)}%</td></tr></table><small>${FIRM[e.firm].line}</small>`, on(plan.picks[x.id] === i));
  return `<div class="question fly"><p><b>The fly-off.</b> Two companies, one contract. These are test results, not brochures.</p><div>${one(a, b, 0)}${one(b, a, 1)}</div>${best ? `<p class="fact">For comparison, ${best.name}, which you fly now: ${qbar([best.q - 0.03, best.q + 0.03])} The Rival’s best: ${qbar(m.foe.quality, 'foe')}</p>` : ''}</div>`;
}
function programRow(v: View, m: MissionView, x: ProgramView): string {
  const how = plan.programs[x.id] ?? 'fund';
  const e = x.entries?.[plan.picks[x.id] ?? 0];
  const contract = plan.contracts[x.id] ?? 'plus';
  const switched = x.contract !== null && contract !== x.contract;
  const dev = x.stage === 'development';
  const fly = x.stage === 'prototype' && (x.flying || plan.flyoffs.includes(x.id));
  const k = (dev && contract === 'fixed' ? 1.1 : 1) * (fly ? 1.6 : 1) * (switched ? 1.15 : 1);
  const ask = (e?.ask ?? x.ask) * k;
  const fund: [Funding, string][] = [['fund', `Fund ${B(ask)}`], ['slow', `Half speed ${B(ask * 0.6)}`], ['hold', 'Keep warm $20M'], ['kill', 'Kill']];
  const active = how === 'fund' || how === 'slow';
  const q = x.question;
  const eta = x.eta + (how === 'slow' && !x.halfway ? 2 : how === 'hold' ? 2 : 0);
  const n = plan.pre[x.id] ?? 0;
  const pre = canPre({ stage: x.stage, tech: x.tech, progress: x.halfway ? 0.5 : 0 }, how) && (!x.entries || plan.picks[x.id] !== undefined);
  const each = (e?.unit ?? x.unit[0]) * PRE;
  return `<div class="program ${how === 'kill' ? 'gone' : ''}" id="${x.id}"><div class="pic">${plane(x.look, x.name)}</div><div class="what"><h4>${x.name} <small>${x.late ? 'Late' : STAGE[x.stage]}${x.halfway ? ', half done' : ''}</small></h4>
    <p class="fact">${x.tech === 'icbm' ? 'An ICBM: a nuclear rocket in a silo, with no crew' : x.tech === 'atomic' ? 'Atomic-powered. May never work' : x.tech === 'new' ? 'Supersonic' : 'Proven technology'} · ${x.entries ? 'two companies' : FIRM[x.firm].name}</p>
    <p class="fact">${x.audited ? 'Audited: ' : 'Estimate: '}${quality(x)}${x.tech === 'atomic' ? '' : ` · ${range(x.unit, B)} a squadron`}</p>
    <p class="fact ${eta > v.warYear ? 'bad' : ''}">In service ${eta}${eta > v.warYear ? ', after the war' : ''}${dev && !x.entries && !x.late ? `, with ${odds(x.odds[contract])} of being two years late` : x.stage === 'prototype' ? ' at the earliest' : ''}</p>
    ${x.doctrine.length ? `<p class="fact">Already settled: ${x.doctrine.join(', ').toLowerCase()}</p>` : ''}${costBar(x, active ? ask * (how === 'slow' ? 0.6 : 1) : how === 'hold' ? 0.02 : 0)}
    <div class="acts seg" role="group" aria-label="Funding for ${x.name}">${fund.map(([f, l]) => btn('fund', `${x.id}|${f}`, l, on(how === f))).join('')}</div>
    ${x.entries && active ? flyoff(m, x) : ''}
    ${x.stage === 'prototype' && active && !x.halfway && x.tech !== 'atomic' && x.tech !== 'icbm' ? `<div class="acts">${btn('fly', x.id, `Hold a fly-off, +${B(x.flyAsk - x.ask)}`, on(fly))}<span class="fact">A second company builds one too, and you pick the winner.</span></div>` : ''}
    ${dev && active ? (x.contract === null ? `<div class="acts seg" role="group" aria-label="Contract for ${x.name}">${btn('contract', `${x.id}|plus`, 'Cost-plus', on(contract !== 'fixed'))}${btn('contract', `${x.id}|fixed`, 'Fixed price +10%', on(contract === 'fixed'))}</div><p class="fact">${contract === 'fixed' ? 'If prices rise, they pay. If they lose money, they run late.' : 'If prices rise, you pay.'} You sign this once.</p>`
      : `<div class="acts"><span class="fact">Signed: ${x.contract === 'fixed' ? 'fixed price' : 'cost-plus'}</span>${btn('contract', `${x.id}|${contract === 'fixed' ? 'plus' : 'fixed'}`, switched ? 'Changing it: +15%, and a worse aircraft' : 'Change the contract', on(switched))}</div>`) : ''}
    ${q && active ? `<div class="question"><p>${q.ask}</p><div>${q.options.map((o, i) => btn('answer', `${x.id}|${i}`, `<b>${o.label}</b><span>${o.note}</span>${o.likes || o.hates ? `<small>${[o.likes ? `Pleases ${PERSON[o.likes as PersonId].name}` : '', o.hates ? `annoys ${PERSON[o.hates as PersonId].name}` : ''].filter(Boolean).join(', ')}</small>` : ''}`, on(plan.answers[x.id] === i))).join('')}</div><p class="fact">You decide this once. Later aircraft will follow it.</p></div>` : ''}
    ${pre ? `<div class="acts"><span class="step">${btn('pre', `${x.id}|-1`, '−', `aria-label="One early squadron fewer" ${n <= 0 ? 'disabled' : ''}`)}<output>${n ? `Early ${n}` : 'Early'}</output>${btn('pre', `${x.id}|1`, '+', `aria-label="One early squadron more" ${n >= maxPre ? 'disabled' : ''}`)}</span><span class="fact">${B(each)} each, a fifth extra to arrive with the first ones. If it’s late, so are they.${x.pre ? ` ${x.pre} already ordered.` : ''}</span></div>${n < maxPre ? `<p class="does">${Math.min(4, maxPre - n)} early for ${B(each * Math.min(4, maxPre - n))}: ${wouldBe(v, m, (p) => { p.pre[x.id] = n + Math.min(4, maxPre - n); })}</p>` : ''}` : ''}</div></div>`;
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
  const shown = v.parade?.mission === m.mission;
  const folded = !m.counts && !shown && !m.programs.length && !unfolded.has(m.mission);
  return `<section class="mission ${m.counts ? '' : 'aside'}" id="m-${m.mission}"><div class="mhead"><div><h3>${info.name}</h3><p>${info.job}</p></div>${where.length ? `<span class="tag">War: ${where.map((t) => t.name.replace(/^the /, '')).join(' or ')}</span>` : '<span class="tag none">Not in any war you expect</span>'}</div>
    ${shown ? `<p class="notice"><b>${v.parade!.head}.</b> ${v.parade!.truth === 'fake' ? 'You know it’s a fake.' : v.parade!.truth === 'real' ? 'You know it’s real.' : 'It may be a fake, so your staff’s estimate is wider than usual.'}</p>` : ''}
    ${strength(m, after)}${folded ? `<div class="acts">${btn('unfold', m.mission, `Show aircraft and orders for ${info.name}`)}</div></section>` : ''}`+(folded ? '' : `${compare(m)}${m.programs.map((x) => programRow(v, m, x)).join('')}${m.types.map((x) => typeRow(v, m, x)).join('') || '<p class="notice">Nothing does this job any more. The Rival has noticed.</p>'}
    <div class="start"><span>Start something:</span>${m.techs.map((tech) => [false, true].map((rush) => {
      const picked = starting.some((x) => x.tech === tech && x.rush === rush);
      const name = tech === 'new' ? 'Supersonic ' : tech === 'icbm' ? 'ICBM ' : tech === 'atomic' ? 'Atomic-powered ' : '';
      if (tech === 'atomic' && rush) return '';
      const eta = v.year + (rush ? 4 : 6);
      return btn('start', `${m.mission}|${tech}|${rush}`, `${cap(`${name}${rush ? 'prototype, no study' : 'study'}`)} ${B(startCost({ mission: m.mission, tech, rush }))} <small>${eta > v.warYear ? `${eta}: too late for the war` : `ready ${eta}`}</small>`, `${picked ? 'aria-pressed="true" class="on"' : `aria-pressed="false"${eta > v.warYear ? ' class="dull"' : ''}`}`);
    }).join('')).join('')}</div></section>`);
}

/** Where you stand, before anyone comes in to talk you out of it. */
function briefing(v: View, a: Assessment, after: Record<Mission, [number, number]>): string {
  const warn = warnings(s, plan);
  const left = v.cycles - v.t;
  const ops = a.lines.find((l) => l.kind === 'ops')!.cost;
  return `<section class="brief"><div class="chead"><h2>Where you stand</h2><p>${left === 1 ? 'This is the last budget before the war.' : `${left} budgets left, counting this one. The war comes in ${v.warYear}.`}</p></div>
    <p>It will come to <b>one of three places</b>. The Rival will pick wherever it <em>believes</em> you’re weakest.</p>
    <div class="places">${v.theatres.map((t) => `<div class="place ${t.id === v.likely ? 'likely' : ''}"><b>${cap(t.name)}</b>${t.missions.map((m) => { const x = v.missions.find((y) => y.mission === m)!; const g = mid(after[m]); return `<button type="button" data-act="goto" data-arg="m-${m}"><span>${MISSION[m].name}</span><em class="${g < -0.5 ? 'bad' : g >= 0.4 ? 'good' : ''}">${gapWord(g)}</em><small>They think: ${gapWord(x.belief)}</small></button>`; }).join('')}<p>${t.id === v.likely ? '<strong>Where they’d probably push today</strong>' : t.line}</p></div>`).join('')}</div>
    <div class="facts"><p><b>${B(v.funds)}</b> to spend. Operations take ${B(ops)}. Your draft leaves ${a.left < 0 ? `you <b class="bad">${B(-a.left)} over</b>` : `<b>${B(a.left)}</b>`}.</p><p><b class="${a.yes >= 3 ? 'good' : 'bad'}">${a.yes} of 5 votes</b> for this draft. You need 3.</p>${v.reserves ? `<p>Your reserve is at <b>${v.reserves}</b>.</p>` : ''}${a.outside > 0 ? `<p>${B(a.outside)} of it is for jobs no expected war will test.</p>` : ''}</div>
    ${warn.length ? `<ul class="warn">${warn.map((w) => `<li>${w.at ? btn('goto', w.at, w.text) : w.text}</li>`).join('')}</ul>` : ''}</section>`;
}

function corridor(v: View): string {
  const r = v.room;
  if (r) {
    const p = PERSON[r.who];
    const terms = [r.spend ? `−${B(r.spend)} now` : '', r.budget ? `+${B(r.budget)} now` : '', r.trail > 0 ? `Paper Trail +${r.trail}` : r.trail < 0 ? `Paper Trail ${r.trail}` : ''].filter(Boolean).join(' · ');
    const before = assess(s, plan), then = afterDeal(s, plan, r.fx, r.who);
    const impact = `<p class="fact">For your draft budget: votes ${before.yes}${then.yes !== before.yes ? ` → <b>${then.yes}</b>` : ', no change'} · ${before.left < 0 ? `${B(-before.left)} over` : `${B(before.left)} left`}${Math.abs(then.left - before.left) > 0.001 ? ` → <b>${then.left < 0 ? `${B(-then.left)} over` : `${B(then.left)} left`}</b>` : ''}</p>`;
    return `<section class="room ${r.door ? 'shut' : ''}"><div class="face">${portrait(r.who, r.door)}</div><div class="talk"><h2>${p.name}</h2><p class="fact">${p.job}. ${p.lean}</p>
      <p class="say">${md(r.free)}</p>${r.door ? '' : `<p class="hint">${md(r.hint)}</p>`}
      <p class="learn"><b>What you learn:</b> ${r.tip}</p>
      ${r.secret ? `<p class="say secret">${md(r.secret)}</p>` : ''}
      ${r.door && !r.done ? `<div class="deal"><p><b>The deal.</b> ${md(r.ask!)}</p><p><b>You get:</b> ${md(r.gain!)}</p>${r.back ? `<p class="bad">You came back, so it costs more, and ${p.name} will take one of next cycle’s closed doors.</p>` : ''}${terms ? `<p class="fact">${terms}</p>` : ''}${impact}<div class="acts">${btn('deal', 'yes', 'Shake on it', 'class="main"')}${btn('deal', 'no', 'Decline')}</div></div>` : ''}
      ${r.done ? `<p class="say">${md(note)}</p><div class="acts">${btn('dismiss', '', 'Open the door', 'class="main"')}</div>` : ''}
      ${!r.door ? `<div class="acts">${v.doors > 0 ? btn('door', '', `Close the door <small>${v.doors} left</small>`, 'class="main"') : '<span class="fact">You’ve run out of closed doors this cycle.</span>'}${btn('dismiss', '', 'Thank you. Next, please')}</div>${r.back ? '<p class="fact">You’ve come back down the corridor. It will cost about double.</p>' : '<p class="fact">Close it now, or come back later and pay about double.</p>'}` : ''}</div></section>`;
  }
  return `<section class="corridor"><div class="chead"><h2>The corridor</h2><p>Talk is free, and everyone tells you one true thing. You may close the door ${v.doors === 0 ? 'no more times' : v.doors === 1 ? 'once more' : 'twice'} this cycle.</p></div><div class="queue">${v.corridor.map((c) => {
    const dead = c.spent || (c.seen && v.doors < 1);
    return btn('call', c.id, `${portrait(c.who, false)}<b>${c.name}</b><span>${c.job}</span><em>${c.spent ? 'You have an understanding' : c.seen ? (dead ? 'Gone home' : 'Go back, for about double') : 'Waiting'}</em>`, `class="visitor ${c.seen ? 'seen' : ''}" ${dead ? 'disabled' : ''}`);
  }).join('')}</div></section>`;
}

const KIND: Record<Kind, string> = { ops: 'Operations', develop: 'New aircraft', buy: 'Squadrons', refit: 'Refits', research: 'Research' };
function spendBar(a: Assessment): string {
  const sum = KINDS.map((k) => [k, a.lines.filter((l) => l.kind === k).reduce((t, l) => t + l.cost, 0)] as const).filter(([, x]) => x > 0);
  const full = Math.max(a.funds, a.spent);
  return `<div class="spend"><div class="stack" aria-hidden="true">${sum.map(([k, x]) => `<i class="c-${k}" style="width:${(x / full) * 100}%"></i>`).join('')}${a.left < 0 ? `<b style="left:${(a.funds / full) * 100}%"></b>` : ''}</div><ul>${sum.map(([k, x]) => `<li><i class="k c-${k}"></i>${KIND[k]} <b>${B(x)}</b></li>`).join('')}${a.left >= 0 ? `<li><i class="k c-left"></i>Unspent <b>${B(a.left)}</b></li>` : ''}</ul></div>`;
}
function ledger(v: View, a: Assessment): string {
  const boast = plan.show;
  const ready = a.problems.length === 0;
  const target = boast.mission ? v.missions.find((m) => m.mission === boast.mission)! : null;
  return `<aside class="ledger"><h2>The budget</h2>${spendBar(a)}<details><summary>Every line</summary><table><tr><td>Budget</td><td>${B(v.base)}</td></tr>${v.extra ? `<tr><td>${v.extra > 0 ? 'Favors' : 'Already promised'}</td><td>${v.extra > 0 ? '+' : '−'}${B(v.extra)}</td></tr>` : ''}
    ${a.lines.map((l) => `<tr class="line"><td>${l.label}</td><td>−${B(l.cost)}</td></tr>`).join('')}</table></details><table><tr class="total ${a.left < 0 ? 'bad' : ''}"><td>${a.left < 0 ? 'Over by' : 'Left'}</td><td>${B(a.left)}</td></tr></table>
    <div class="acts seg" role="group" aria-label="Operations">${btn('ops', 'full', 'Operations in full', on(plan.ops === 'full'))}${btn('ops', 'thin', 'Thinly −30%', on(plan.ops === 'thin'))}</div>${plan.ops === 'thin' ? '<p class="fact bad">Saves money now. The squadrons fall apart over the next two cycles.</p>' : ''}
    <div class="acts">${btn('research', '', `Basic research ${B(RESEARCH)}`, on(plan.research))}</div>
    <h3>Votes: ${a.yes} of 5 <small>you need 3</small></h3><ul class="votes">${a.votes.map((x) => `<li class="${x.yes ? 'yes' : 'no'}"><i>${x.yes ? 'YES' : 'NO'}</i><div><b>${PERSON[x.bloc].name}</b><span>${x.demand}</span>${x.why === 'A deal is a deal' || x.why === 'You broke a promise' ? `<em>${x.why}</em>` : ''}</div></li>`).join('')}</ul>
    <h3>What does the Rival see?</h3><div class="acts seg">${btn('show', 'quiet', 'Nothing', on(boast.kind === 'quiet'))}${btn('show', 'boast', 'A boast', on(boast.kind === 'boast'))}${btn('show', 'reveal', 'The truth', on(boast.kind === 'reveal'))}</div>
    ${boast.kind === 'quiet' || !target ? '' : `<label class="fact">${boast.kind === 'boast' ? 'Invent a record for' : 'Give their attaché a tour of'} <select data-act="showm">${v.missions.map((m) => `<option value="${m.mission}" ${boast.mission === m.mission ? 'selected' : ''}>${MISSION[m.mission].name}</option>`).join('')}</select></label><p class="fact">${boast.kind === 'boast' ? `<b>${Math.round(target.boastOdds * 100)}% chance they believe it.</b> If they do, they’ll think you’re about a generation stronger there and look elsewhere. If not, they’ll think you’re weaker. Tension rises either way.` : 'They’ll believe exactly what’s true.'}</p>`}
    <div class="foot">${a.problems.length ? `<ul class="problems">${a.problems.map((p) => `<li>${p.at ? btn('goto', p.at, `${p.text} ›`) : p.text}</li>`).join('')}</ul>` : ''}
    ${btn('submit', '', a.yes >= 3 ? 'Submit the budget' : 'Submit it anyway, and lose', `class="main big ${a.yes >= 3 ? '' : 'risky'}" ${ready ? '' : 'disabled'}`)}${ready && a.yes < 3 ? '<p class="fact bad">If it fails, nothing is bought, every program loses two years, and you lose 1 Trust.</p>' : ''}</div></aside>`;
}
function doctrine(v: View): string {
  if (!v.doctrine.length) return '';
  return `<details class="doctrine" ${plan.reverse ? 'open' : ''}><summary>Settled decisions (${v.doctrine.length})</summary><p>New aircraft follow these without asking. Reversing one costs 1 Trust, and changes only aircraft that haven’t got there yet.</p><ul>${v.doctrine.map((d) => `<li><span><b>${d.label}</b> <small>${d.missions.map((m) => MISSION[m].short).join(', ')}, since ${d.year}</small></span>${btn('reverse', d.id, plan.reverse === d.id ? `Will become “${d.other}”` : 'Reverse', on(plan.reverse === d.id))}</li>`).join('')}</ul></details>`;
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
  return `<article class="ending ${v.end!.kind}"><p class="stamp">${v.end!.kind === 'survived' ? 'End of Act One' : `${v.year}`}</p><h1>${v.end!.head}</h1><p class="sum">${v.end!.body}</p>${war ? `<ol class="ladder">${[['DEFEAT', 'Defeat'], ['A COSTLY PEACE', 'A costly peace'], ['THE LINE HOLDS', 'The line holds'], ['VICTORY', 'Victory']].map(([h, l]) => `<li class="${h === v.end!.head ? 'here' : ''}">${l}</li>`).join('')}</ol>` : ''}
    ${war ? `<h2>Why</h2><ul class="why">${war.causes.map((c) => `<li>${c}</li>`).join('')}</ul>` : ''}
    ${v.blame.length ? `<h2>Why</h2><ul class="why">${v.blame.map((x) => `<li><b>${x.year}</b> ${x.text} ${v.end!.kind === 'fired' ? `−${x.by} Trust` : `Tension +${x.by}`}</li>`).join('')}</ul>` : ''}
    ${old.length ? `<h2>Before that</h2><ul class="why">${old.map((x) => `<li><b>${x.place[0]!.toUpperCase()}${x.place.slice(1)}:</b> ${{ triumph: 'they backed down', held: 'the line held', costly: 'costly', disaster: 'lost' }[x.outcome]}. ${x.causes[0]}</li>`).join('')}</ul>` : ''}
    <p class="plain">${crewLines ? `${crewLines} squadrons’ worth of aircraft were lost in the wars you equipped, with many of their crews.` : 'No squadrons were lost in the wars you equipped.'}</p>
    <div class="own"><div><p class="stamp">And you?</p><h2>${v.fate.name}</h2><p>${v.fate.text}</p></div><div><h3>Your own card</h3><ul>${[...v.own, ...v.trail.map((x) => ({ year: x.year, text: x.text }))].sort((a, c) => a.year - c.year).map((l) => `<li><b>${l.year}</b> ${l.text}</li>`).join('') || '<li>Left almost no trace. This is either integrity or filing.</li>'}</ul></div></div>
    <div class="acts">${btn('again', '', 'Serve again', 'class="main big"')}${btn('copylog', '', 'Copy the log of this campaign')}</div><textarea id="log" readonly hidden></textarea></article>${museum(v)}`;
}

function desk(v: View): string {
  const a = assess(s, plan);
  const after = forecast(s, plan, v.missions);
  const order = [...v.missions].sort((x, y) => Number(y.counts) - Number(x.counts));
  return `${v.room ? '' : briefing(v, a, after)}${corridor(v)}${v.room ? briefing(v, a, after) : ''}<div class="desk"><div class="missions">${order.map((m) => missionCard(v, m, after[m.mission])).join('')}${doctrine(v)}</div>${ledger(v, a)}</div>
    <div class="bar"><span class="${a.left < 0 ? 'bad' : ''}">${a.left < 0 ? 'Over by' : 'Left'} <b>${B(a.left)}</b></span><span>Votes <b class="${a.yes >= 3 ? '' : 'bad'}">${a.yes} of 5</b></span>${a.problems[0]?.at ? btn('goto', a.problems[0].at, 'Decide ›') : btn('toledger', '', 'Budget')}</div>`;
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
    case 'buy': plan.buys[id] = Math.max(0, Math.min(viewOf(s).maxOrder, (plan.buys[id] ?? 0) + Number(x))); break;
    case 'pre': plan.pre[id] = Math.max(0, Math.min(maxPre, (plan.pre[id] ?? 0) + Number(x))); break;
    case 'pick': plan.picks[id] = Number(x) as 0 | 1; break;
    case 'fly': plan.flyoffs = plan.flyoffs.includes(id) ? plan.flyoffs.filter((z) => z !== id) : [...plan.flyoffs, id]; break;
    case 'improve': plan.improve = plan.improve.filter((z) => z !== id); if (x === 'yes') { plan.improve.push(id); delete plan.buys[id]; } break;
    case 'reverse': plan.reverse = plan.reverse === id ? null : id; break;
    case 'unfold': unfolded.add(id); break;
    case 'goto': { if (id.startsWith('m-')) unfolded.add(id.slice(2)); else for (const m of viewOf(s).missions) if (m.types.some((z) => z.id === id)) unfolded.add(m.mission); render(); const el = document.getElementById(id); el?.scrollIntoView({ block: 'start', behavior: 'smooth' }); el?.classList.add('flash'); setTimeout(() => el?.classList.remove('flash'), 1600); return; }
    case 'copylog': {
      const text = JSON.stringify({ rules: RULES, seed, log });
      const box = app.querySelector<HTMLTextAreaElement>('#log')!;
      const show = () => { box.hidden = false; box.value = text; box.select(); };
      if (navigator.clipboard) navigator.clipboard.writeText(text).then(() => { b.textContent = 'Copied. Paste it anywhere'; }, show); else show();
      return;
    }
    case 'refit': plan.refits = plan.refits.includes(id) ? plan.refits.filter((z) => z !== id) : [...plan.refits, id]; break;
    case 'retire':
      if (plan.retire.includes(id)) plan.retire = plan.retire.filter((z) => z !== id);
      else { plan.retire = [...plan.retire, id]; delete plan.buys[id]; plan.refits = plan.refits.filter((z) => z !== id); plan.improve = plan.improve.filter((z) => z !== id); }
      break;
    case 'start': {
      const same = (z: Plan['starts'][number]) => z.mission === id && z.tech === x && String(z.rush) === y;
      if (plan.starts.some(same)) plan.starts = plan.starts.filter((z) => !same(z));
      else plan.starts = [...plan.starts.filter((z) => !(z.mission === id && z.tech === x)), { mission: id as Mission, tech: x as Plan['starts'][number]['tech'], rush: y === 'true' }];
      break;
    }
    case 'ops': plan.ops = id as 'full' | 'thin'; break;
    case 'research': plan.research = !plan.research; break;
    case 'show': plan.show = { kind: id as Plan['show']['kind'], mission: id === 'quiet' ? null : plan.show.mission ?? viewOf(s).parade?.mission ?? viewOf(s).theatres.find((t) => t.id === viewOf(s).likely)!.missions[0] }; break;
    case 'toledger': app.querySelector('.ledger')?.scrollIntoView({ block: 'start' }); return;
    case 'submit': act({ t: 'submit', plan: structuredClone(plan) }); top = true; break;
    case 'again': archive(); start(Math.floor(Math.random() * 1e9)); top = true; break;
  }
  render(top);
});

const asked = new URLSearchParams(location.search).get('seed');
let saved: { rules?: number; seed: number; log: Decision[] } | null = null;
try { saved = JSON.parse(localStorage.getItem(KEY) ?? 'null'); } catch { saved = null; }
if (saved && saved.rules !== RULES) { archive(); saved = null; }
if (asked) start(Number(asked));
else {
  // A save from older rules may no longer replay. Start again instead of failing.
  try { if (saved) start(saved.seed, saved.log); else start(Math.floor(Math.random() * 1e9)); } catch { start(Math.floor(Math.random() * 1e9)); }
}
render(true);
