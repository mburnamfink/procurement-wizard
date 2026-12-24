import './style.css';
import { VISITOR_TEXT } from '../content/visitors.ts';
import { changeCost, decide, newCampaign, VISITS } from '../core/campaign.ts';
import { HELPS, HURTS, STAGES } from '../core/aircraft.ts';
import { ATTRS, type Attr, type Decision, type Requirement, type StageName, type VisitorId } from '../core/types.ts';
import { ATTR_NAMES, bestLikely, forecast, middle, viewOf, type Forecast, type Range, type Report, type View } from '../core/view.ts';
import { dollars, inUnits } from './units.ts';

const app = document.querySelector<HTMLElement>('#app')!;
const params = new URLSearchParams(location.search);
let state = newCampaign(Number(params.get('seed')) || Math.floor(Math.random() * 1e6) + 1);
let draft: Requirement = structuredClone(state.wishList);
let visiting: VisitorId | null = null;

const firm = (v: View, id: string) => v.contractors.find((c) => c.id === id)!.name;
const button = (act: string, label: string, arg = '', extra = '') =>
  `<button data-act="${act}" data-arg="${arg}" ${extra}>${label}</button>`;
const pips = (n: number) => `<span class="pips" aria-label="${n}">${'●'.repeat(Math.max(0, n)) || '○'}</span>`;

function send(d: Decision) {
  state = decide(state, d);
  if (d.t !== 'fly') scrollTo(0, 0);
}

function header(v: View): string {
  return `<header>
    <h1>Procurement Wizard</h1>
    <dl>
      <div><dt>Year</dt><dd>${v.year}</dd></div>
      <div title="Spend it to change the Wish List"><dt>Political Capital</dt><dd>${pips(v.capital)}</dd></div>
      <div><dt>Services</dt><dd>${pips(v.standing.services)}</dd></div>
      <div><dt>Congress</dt><dd>${pips(v.standing.congress)}</dd></div>
      <div><dt>Paper Trail</dt><dd>${v.paperTrail.length} ${v.paperTrail.length === 1 ? 'entry' : 'entries'}</dd></div>
    </dl>
  </header>`;
}

/** Everything the player has learned or promised, kept in sight. */
function notebook(v: View): string {
  const items = [
    `<b>Major Okafor's briefing:</b> “${v.need.hint}”`,
    ...v.obligations.map((o) =>
      o.kind === 'award'
        ? `<b>You promised ${o.from}:</b> the contract goes to ${firm(v, o.to)}.`
        : `<b>You promised ${o.from}:</b> ${ATTR_NAMES[o.line]} stays as written.`,
    ),
    ...v.notes,
  ];
  return `<aside class="paper notebook"><h2>Your notebook</h2>
    <p class="headline">${v.headline}</p>
    ${items.length ? `<ul>${items.map((i) => `<li>${i}</li>`).join('')}</ul>` : '<p class="quiet">Nothing else yet.</p>'}
  </aside>`;
}

function dossiers(v: View): string {
  return `<section class="paper"><h2>Contractors</h2><table class="firms">
    <thead><tr><th>Company</th><th>Known for</th><th>Finances</th><th>Miss Pruitt's table</th></tr></thead><tbody>
    ${v.contractors
      .map(
        (c) => `<tr><td><b>${c.name}</b><br><span class="quiet">${c.character}</span></td>
        <td>${c.reputation.map((a) => ATTR_NAMES[a]).join(', ') || 'Nothing in particular'}</td><td>${c.finances}</td>
        <td>${c.audit ? `${c.audit.efficiency}, ${c.audit.salesmanship.toLowerCase()}` : '<span class="quiet">Not seen</span>'}</td></tr>`,
      )
      .join('')}</tbody></table></section>`;
}

function visitors(v: View): string {
  if (visiting) {
    const t = VISITOR_TEXT[visiting];
    return `<section class="paper letter"><h2>${t.name}</h2><p class="speech">“${t.says(v)}”</p>
      <p class="terms">${t.offer(v)}</p>
      <div class="row">${button('accept', t.accept, '', 'class="primary"')}${t.refuse ? button('refuse', t.refuse) : ''}</div></section>`;
  }
  const waiting = v.visitsLeft
    ? v.visitors
        .map((id) => `<li><button class="card" data-act="visit" data-arg="${id}"><b>${VISITOR_TEXT[id].name}</b><span>${VISITOR_TEXT[id].waiting}</span></button></li>`)
        .join('')
    : '';
  return `<section class="paper"><h2>Outside your office</h2>
    <p>The Air Service wants a new <b>Air Superiority Fighter</b>. ${v.met.length ? `You have time for ${v.visitsLeft || 'no'} more ${v.visitsLeft === 1 ? 'visitor' : 'visitors'}.` : `Five people want to talk to you first. You have time for ${VISITS}.`}</p>
    ${v.met.length ? '' : `<p>Major Okafor is just back from a squadron, and has left you a briefing:</p><p class="speech">“${v.need.hint}”</p>`}
    <ul class="cards">${waiting}</ul>
    <div class="row">${button('closeDoor', v.visitsLeft ? 'Close the door and get to work' : 'Get to work', '', v.visitsLeft ? '' : 'class="primary"')}</div>
  </section>${v.contractors.some((c) => c.audit) ? dossiers(v) : ''}`;
}

const STAGE: Record<StageName, string> = { reach: 'Reach the fight', fight: 'Win the fight', survive: 'Come home' };
const matters = (v: View, a: Attr) => Object.values(v.need.stages).some((w) => a in w);
const names = (list: Attr[]) => list.map((a) => ATTR_NAMES[a]).join(', ');
const helps = (a: Attr) => HELPS.flatMap(([x, y]) => (x === a ? [y] : y === a ? [x] : []));

/** "0.8 behind to 0.1 ahead" */
function gapText([low, high]: Range): string {
  const side = (x: number) => (Math.abs(x) < 0.05 ? 'level' : `${Math.abs(x).toFixed(1)} ${x > 0 ? 'ahead' : 'behind'}`);
  return side(low) === side(high) ? side(low) : `${side(low)} to ${side(high)}`;
}
/** Where an aircraft falls between two generations behind and one and a half ahead. The line is the Rival. */
function gapBar([low, high]: Range): string {
  const at = (x: number) => Math.max(0, Math.min(100, ((x + 2.5) / 4) * 100));
  const mid = middle([low, high]);
  const mood = mid >= 0.4 ? 'g-triumph' : mid >= -0.5 ? 'g-even' : mid >= -1.6 ? 'g-costly' : 'g-disaster';
  return `<div class="gap ${mood}" role="img" aria-label="${gapText([low, high])}"><i style="left:${at(low)}%;width:${Math.max(2, at(high) - at(low))}%"></i></div>`;
}
const levelRange = ([low, high]: Range) => (high - low < 0.15 ? high.toFixed(1) : `${low.toFixed(1)}–${high.toFixed(1)}`);
const odds = (p: number) => `1 in ${Math.round(1 / p)}`;

function requirement(v: View): string {
  const cost = changeCost(v.wishList, draft);
  const over = cost > v.capital;
  const now = forecast(state, draft);
  const wish = bestLikely(forecast(state, v.wishList));
  const best = bestLikely(now);
  const spanned = (a: Attr): Range => {
    const bids = now.filter((f) => f.willBid);
    return [Math.min(...bids.map((f) => middle(f.lines[a]))), Math.max(...bids.map((f) => middle(f.lines[a])))];
  };
  const rows = ATTRS.map((a) => {
    const asked = v.wishList.lines[a];
    const mine = draft.lines[a];
    const star = matters(v, a) ? ' <span class="star" title="Matters in the coming war">★</span>' : '';
    const pet = v.obligations.some((o) => o.kind === 'keep' && o.line === a) ? '<br><span class="bad">promised</span>' : '';
    return `<tr class="${asked !== mine ? 'changed' : ''} ${mine === undefined ? 'blank' : ''}">
      <th scope="row">${ATTR_NAMES[a]}${star}${asked !== mine ? ' <span class="bad tag">changed</span>' : ''}${pet}<br><span class="side">${HURTS[a].length ? `hurts ${names(HURTS[a])}` : 'hurts nothing'}<br>helps with ${names(helps(a))}</span></th>
      <td>${asked === undefined ? '<span class="quiet">not mentioned</span>' : `${inUnits(a, asked)} <span class="level">${asked}</span>`}</td>
      <td>${mine === undefined ? '<span class="quiet">left blank</span>' : `${inUnits(a, mine)} <span class="level">${mine}</span>`}</td>
      <td><b>${levelRange(spanned(a))}</b></td>
      <td class="tools">${
        mine === undefined
          ? button('add', asked === undefined ? 'Demand' : 'Restore', a)
          : `${button('less', '−', a, `aria-label="Lower ${ATTR_NAMES[a]}" ${mine <= 3 ? 'disabled' : ''}`)}${button('more', '+', a, `aria-label="Raise ${ATTR_NAMES[a]}" ${mine >= 9 ? 'disabled' : ''}`)}${button('strike', 'Strike', a, `aria-label="Strike ${ATTR_NAMES[a]}"`)}`
      }</td></tr>`;
  }).join('');
  const caps = [null, 11, 12, 13, 14, 16, 18, 20];
  return `<section class="paper"><h2>Requirement: Air Superiority Fighter</h2>
    <p>This is what the Air Service wants. Each line you change costs 1 Political Capital, however far you move it.
    Level 3 is the last generation, 6 is the current one and 9 is the next. <b>Likely result</b> shows what the companies would really build, and updates as you edit.</p>
    <div class="live"><div class="compare"><span>Best likely aircraft</span>${gapBar(best.gap)}<b>${gapText(best.gap)}</b>
      <span>Under the original Wish List</span>${gapBar(wish.gap)}<span>${gapText(wish.gap)}</span></div>
      <p class="${over ? 'bad' : ''}">Cost so far: ${cost} of your ${v.capital} Political Capital.${over ? ' You cannot afford this.' : ''}</p></div>
    <table class="form"><thead><tr><th>Line (★ matters in this war)</th><th>Wish List</th><th>Your Requirement</th><th>Likely result</th><th></th></tr></thead><tbody>${rows}</tbody></table>
    <p><label>Cost Cap, per aircraft: <select data-change="cap">${caps
      .map((c) => `<option value="${c ?? ''}" ${c === draft.costCap ? 'selected' : ''}>${c === null ? 'None' : dollars(c)}</option>`)
      .join('')}</select></label></p>
  </section>
  <section class="paper"><h2>If you issued this today</h2>
    <p class="quiet">The bars show generations against the Rival's fighter, which is the vertical line. Estimates are by your own staff, who have nothing to sell.</p>
    ${forecastTable(v, now)}
    <div class="row">${button('issue', 'Issue the Requirement', '', `class="primary" ${over ? 'disabled' : ''}`)}
      <span class="${over ? 'bad' : ''}">Cost: ${cost} of your ${v.capital} Political Capital.${over ? ' You cannot afford this.' : ''}</span>
      ${cost ? button('reset', 'Start over') : ''}</div>
    <p class="quiet">Keep 1 in hand if you can. The Service sometimes adds a line afterwards, and refusing costs 1.</p></section>`;
}

function forecastTable(v: View, rows: Forecast[]): string {
  const promised = v.obligations.find((o) => o.kind === 'award')?.to;
  const sorted = [...rows].sort((a, b) => Number(b.willBid) - Number(a.willBid) || middle(b.gap) - middle(a.gap));
  return `<div class="scroll"><table class="firms"><thead><tr><th>Company</th><th>Workload</th>${STAGES.map((s) => `<th>${STAGE[s]}</th>`).join('')}<th>Flaw risk</th><th>Against the Rival</th></tr></thead><tbody>${sorted
    .map((f) => {
      const c = v.contractors.find((x) => x.id === f.contractor)!;
      return `<tr class="${f.willBid ? '' : 'blank'}"><td><b>${c.name}</b>${promised === c.id ? ' <span class="bad">promised</span>' : ''}<br><span class="side">${f.willBid ? '' : 'Unlikely to bid. '}${c.reputation.length ? `Good at ${names(c.reputation)}` : 'No special strength'}. ${c.finances}.${c.audit ? ` ${c.audit.efficiency}, ${c.audit.salesmanship.toLowerCase()}.` : ''}</span></td>
      <td class="s-${f.strain.split(' ')[0]!.toLowerCase()}">${f.strain}</td>${STAGES.map((s) => `<td>${levelRange(f.stages[s])}</td>`).join('')}
      <td>${odds(f.flawOdds)}</td><td>${gapBar(f.gap)}<span class="side">${gapText(f.gap)}</span></td></tr>`;
    })
    .join('')}</tbody></table></div>`;
}

function creep(v: View): string {
  const c = v.creep!;
  return `<section class="paper letter"><h2>Memorandum. Urgent.</h2>
    <p>The Requirement went out this morning. The Air Service has had another meeting.</p>
    <p class="speech">“On reflection, the aircraft must also have ${ATTR_NAMES[c.line]} of ${inUnits(c.line, c.level)} (level ${c.level}). This is a clarification.”</p>
    <p class="terms">Refusing costs ${v.capital > 0 ? '1 Political Capital' : '1 Standing with the Services, since you have no Political Capital left'}.</p>
    <div class="row">${button('creepYes', 'Add the line')}${button('creepNo', 'Refuse')}</div></section>`;
}

function flyoff(v: View): string {
  const lines = [...ATTRS].sort((a, b) => Number(matters(v, b)) - Number(matters(v, a)));
  const cell = (a: Attr, b: View['bids'][number]) => {
    const claim = b.claims[a];
    const brochure = claim === undefined ? '' : `<span class="side">brochure: ${claim.toFixed(1)}</span>`;
    if (b.flight) return `<td class="flown"><b>${b.flight.lines[a].toFixed(1)}</b> <span class="side">${inUnits(a, b.flight.lines[a])}</span><br>${brochure}</td>`;
    return `<td>${levelRange(b.staff.lines[a])}<br>${brochure}</td>`;
  };
  const each = (f: (b: View['bids'][number]) => string) => v.bids.map((b) => `<td class="${b.flight ? 'flown' : ''}">${f(b)}</td>`).join('');
  return `<section class="paper"><h2>Fly-off</h2>
    <p>The Bids are in. Ranges are your staff's estimates, and the truth is inside them. The one thing they can't see is a hidden Flaw.
    A flight test reveals <b>everything</b> about one aircraft, including Flaws. You have <b>${v.testsLeft || 'no'} flight ${v.testsLeft === 1 ? 'test' : 'tests'}</b> left.</p>
    <div class="scroll"><table class="bids"><thead><tr><th></th>${v.bids.map((b) => `<th>${firm(v, b.contractor)}</th>`).join('')}</tr></thead><tbody>
    <tr><th scope="row">Against the Rival</th>${each((b) => (b.flight ? `${gapBar([b.flight.gap, b.flight.gap])}<b>${gapText([b.flight.gap, b.flight.gap])}</b>` : `${gapBar(b.staff.gap)}${gapText(b.staff.gap)}`))}</tr>
    <tr><th scope="row">Hidden Flaw</th>${each((b) => (b.flight ? (b.flight.flaw ? '<b class="bad">Yes. Often grounded.</b>' : '<b class="good">None</b>') : `${odds(b.staff.flawOdds)} risk<br><span class="side">about 1 generation worse if so</span>`))}</tr>
    <tr><th scope="row">Quoted price</th>${each((b) => dollars(b.price))}</tr>
    <tr><th scope="row">Flight test</th>${each((b) => (b.flight ? 'Flown' : button('fly', 'Fly it', b.contractor, `aria-label="Flight-test ${firm(v, b.contractor)}" ${v.testsLeft ? '' : 'disabled'}`)))}</tr>
    <tr class="award"><th scope="row">Award</th>${each((b) => `${button('award', 'Award', b.contractor, `class="primary" aria-label="Award to ${firm(v, b.contractor)}"`)}${b.compliant ? '' : `<br><span class="bad">Fails the Requirement. A waiver costs 1 ${v.capital ? 'Political Capital' : 'Standing with Congress'}.</span>`}`)}</tr>
    ${lines.map((a) => `<tr class="${matters(v, a) ? '' : 'blank'}"><th scope="row">${ATTR_NAMES[a]}${matters(v, a) ? ' <span class="star">★</span>' : ''}<br><span class="side">${v.requirement.lines[a] === undefined ? 'left blank' : `you asked for ${v.requirement.lines[a]}`}</span></th>${v.bids.map((b) => cell(a, b)).join('')}</tr>`).join('')}
    </tbody></table></div></section>`;
}

const VERDICT: Record<Report['outcome'], [string, string]> = {
  triumph: ['Triumph', 'Our fighter outclassed theirs. The generals say they planned it this way.'],
  even: ['Holding the line', 'Our fighter was a match for theirs. The war was decided elsewhere.'],
  costly: ['A costly war', 'Our fighter was about a generation behind. Pilots made up the difference, and paid for it.'],
  disaster: ['Disaster', 'Our fighter was about two generations behind. Squadrons were withdrawn within a month.'],
};

function report(v: View): string {
  const r = v.report!;
  const [title, text] = VERDICT[r.outcome];
  const exchange =
    r.ratio >= 1 ? `For each aircraft we lost, they lost ${r.ratio.toFixed(1)}.` : `For each aircraft they lost, we lost ${(1 / r.ratio).toFixed(1)}.`;
  const gap = Math.abs(r.gap) < 0.15 ? 'level with' : `${Math.abs(r.gap).toFixed(1)} generations ${r.gap > 0 ? 'ahead of' : 'behind'}`;
  return `<section class="paper report ${r.outcome}"><p class="quiet">After-Action Report. ${r.need.name}.</p><h2>${title}</h2>
    <p>${r.need.story} ${text}</p>
    <p><b>${firm(v, r.winner)}</b>'s aircraft was <b>${gap}</b> the Rival's. ${exchange} You were promised ${r.planned} aircraft, and received ${r.delivered}.</p>
    <div class="stages">${r.stages
      .map((s) => `<div class="${s.stage === r.weakest ? 'weakest' : ''}"><span>${STAGE[s.stage]}${s.stage === r.weakest ? ' (weakest)' : ''}</span><meter min="0" max="10" low="4" high="5.5" optimum="9" value="${s.score}"></meter><span class="level">${s.score.toFixed(1)}</span></div>`)
      .join('')}</div>
    <h3>What your Requirement did</h3>
    <p>Had you issued the original Wish List, ${firm(v, r.winner)}'s aircraft would have been <b>${gapText([r.wishListGap, r.wishListGap])}</b>.${r.changes.length ? ' Each change, on its own:' : ' You changed nothing.'}</p>
    ${r.changes.length ? `<table class="changes"><tbody>${r.changes.map((c) => `<tr><td>${c.text}</td><td class="${c.worth > 0.04 ? 'good' : c.worth < -0.04 ? 'bad' : 'quiet'}">${Math.abs(c.worth) < 0.05 ? 'made no difference' : `${c.worth > 0 ? '+' : '−'}${Math.abs(c.worth).toFixed(1)} generations`}</td></tr>`).join('')}</tbody></table>` : ''}
    <h3>Why it ended this way</h3><ul>${r.causes.map((c) => `<li>${c}</li>`).join('')}</ul></section>
  <section class="paper"><h2>What was really on the table</h2><div class="scroll"><table class="bids"><thead><tr><th>True performance</th>${r.truth.map((t) => `<th>${firm(v, t.contractor)}${t.contractor === r.winner ? '<br>(your choice)' : ''}</th>`).join('')}</tr></thead><tbody>
    ${ATTRS.map((a) => {
      const matters = Object.values(r.need.stages).some((w) => w[a as Attr]);
      return `<tr class="${matters ? '' : 'blank'}"><th scope="row">${ATTR_NAMES[a]}${matters ? ' ★' : ''}</th>${r.truth.map((t) => `<td>${inUnits(a, t.actual[a])} <span class="level">${t.actual[a].toFixed(1)}</span></td>`).join('')}</tr>`;
    }).join('')}
    <tr><th scope="row">Reliability ★</th>${r.truth.map((t) => `<td class="${t.flaw ? 'bad' : ''}">${inUnits('reliability', t.reliability)}${t.flaw ? '<br>hidden Flaw' : ''}</td>`).join('')}</tr>
    <tr><th scope="row">Quoted, then real cost</th>${r.truth.map((t) => `<td>${dollars(t.price)}<br>${dollars(t.cost)}</td>`).join('')}</tr>
    <tr><th scope="row">Generations against the Rival</th>${r.truth.map((t) => `<td><b>${t.gap >= 0 ? '+' : '−'}${Math.abs(t.gap).toFixed(1)}</b></td>`).join('')}</tr>
    </tbody></table></div><p class="quiet">★ mattered in this war.</p>
    ${v.notes.length ? `<h3>For the record</h3><ul>${v.notes.map((n) => `<li>${n}</li>`).join('')}</ul>` : ''}
    ${v.paperTrail.length ? `<h3>Paper Trail</h3><ul>${v.paperTrail.map((p) => `<li>${p}</li>`).join('')}</ul>` : ''}
    <div class="row">${button('again', 'New Program', '', 'class="primary"')}${button('retry', 'Try this one again')}<span class="quiet">Program no. ${v.seed}</span></div></section>`;
}

function render() {
  const v = viewOf(state);
  const focused = document.activeElement instanceof HTMLElement ? document.activeElement.dataset : {};
  const body = { visitors, requirement, creep, flyoff, report }[v.phase](v);
  app.innerHTML = `${header(v)}<main><div>${body}</div>${v.phase === 'report' ? '' : notebook(v)}</main>`;
  if (focused.act) app.querySelector<HTMLElement>(`[data-act="${focused.act}"][data-arg="${focused.arg ?? ''}"]`)?.focus();
}

function restart(seed: number) {
  state = newCampaign(seed);
  draft = structuredClone(state.wishList);
  visiting = null;
  scrollTo(0, 0);
}

app.addEventListener('click', (e) => {
  const el = (e.target as HTMLElement).closest<HTMLElement>('[data-act]');
  if (!el) return;
  const arg = el.dataset.arg ?? '';
  const line = arg as Attr;
  const meet = (accept: boolean) => {
    send({ t: 'see', visitor: visiting!, accept });
    visiting = null;
  };
  const actions: Record<string, () => void> = {
    visit: () => void (visiting = arg as VisitorId),
    accept: () => meet(true),
    refuse: () => meet(false),
    closeDoor: () => send({ t: 'closeDoor' }),
    add: () => void (draft.lines[line] = state.wishList.lines[line] ?? 7),
    less: () => void draft.lines[line]!--,
    more: () => void draft.lines[line]!++,
    strike: () => void delete draft.lines[line],
    reset: () => void (draft = structuredClone(state.wishList)),
    issue: () => send({ t: 'issue', requirement: draft }),
    creepYes: () => send({ t: 'creep', accept: true }),
    creepNo: () => send({ t: 'creep', accept: false }),
    fly: () => send({ t: 'fly', contractor: arg }),
    award: () => send({ t: 'award', contractor: arg }),
    again: () => restart(Math.floor(Math.random() * 1e6) + 1),
    retry: () => restart(state.seed),
  };
  actions[el.dataset.act!]?.();
  render();
});
app.addEventListener('change', (e) => {
  const el = e.target as HTMLSelectElement;
  if (el.dataset.change === 'cap') draft.costCap = el.value ? Number(el.value) : null;
  render();
});

render();
