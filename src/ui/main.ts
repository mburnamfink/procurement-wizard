import './style.css';
import { VISITOR_TEXT } from '../content/visitors.ts';
import { changeCost, decide, newCampaign, VISITS } from '../core/campaign.ts';
import { ATTRS, type Attr, type Decision, type Requirement, type Testable, type VisitorId } from '../core/types.ts';
import { ATTR_NAMES, viewOf, type Report, type View } from '../core/view.ts';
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
  if (d.t !== 'test') scrollTo(0, 0);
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
    ...(v.pilotHint ? [`<b>Major Okafor:</b> “${v.pilotHint}”`] : []),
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
  const last = v.met.at(-1);
  const waiting = v.visitsLeft
    ? v.visitors
        .map((id) => `<li><button class="card" data-act="visit" data-arg="${id}"><b>${VISITOR_TEXT[id].name}</b><span>${VISITOR_TEXT[id].waiting}</span></button></li>`)
        .join('')
    : '';
  return `<section class="paper"><h2>Outside your office</h2>
    <p>The Air Service wants a new <b>Air Superiority Fighter</b>. ${v.met.length ? `You have time for ${v.visitsLeft || 'no'} more ${v.visitsLeft === 1 ? 'visitor' : 'visitors'}.` : `Six people want to talk to you first. You have time for ${VISITS}.`}</p>
    ${last?.id === 'pilot' ? `<p class="speech">“${v.pilotHint}”</p>` : ''}
    <ul class="cards">${waiting}</ul>
    <div class="row">${button('closeDoor', v.visitsLeft ? 'Close the door and get to work' : 'Get to work', '', v.visitsLeft ? '' : 'class="primary"')}</div>
  </section>${v.contractors.some((c) => c.audit) ? dossiers(v) : ''}`;
}

function requirement(v: View): string {
  const cost = changeCost(v.wishList, draft);
  const over = cost > v.capital;
  const rows = ATTRS.map((a) => {
    const wish = v.wishList.lines[a];
    const now = draft.lines[a];
    const changed = wish !== now;
    return `<tr class="${changed ? 'changed' : ''} ${now === undefined ? 'blank' : ''}">
      <th scope="row">${ATTR_NAMES[a]}</th>
      <td>${wish === undefined ? '<span class="quiet">not mentioned</span>' : `${inUnits(a, wish)} <span class="level">${wish}</span>`}</td>
      <td>${now === undefined ? '<span class="quiet">left to chance</span>' : `${inUnits(a, now)} <span class="level">${now}</span>`}</td>
      <td class="tools">${
        now === undefined
          ? button('add', wish === undefined ? 'Demand' : 'Restore', a)
          : `${button('less', '−', a, `aria-label="Lower ${ATTR_NAMES[a]}" ${now <= 3 ? 'disabled' : ''}`)}${button('more', '+', a, `aria-label="Raise ${ATTR_NAMES[a]}" ${now >= 9 ? 'disabled' : ''}`)}${button('strike', 'Strike', a, `aria-label="Strike ${ATTR_NAMES[a]}"`)}`
      }</td></tr>`;
  }).join('');
  const caps = [null, 11, 12, 13, 14, 16, 18, 20];
  return `<section class="paper"><h2>Requirement: Air Superiority Fighter</h2>
    <p>This is what the Air Service wants. Change it if you can afford to: every line that differs from the Wish List costs 1 Political Capital.
    Level 3 is what the last generation could do, 6 is the current one, 9 is the next. Asking for everything has consequences.</p>
    <table class="form"><thead><tr><th>Line</th><th>Wish List</th><th>Your Requirement</th><th></th></tr></thead><tbody>${rows}</tbody></table>
    <p><label>Cost Cap, per aircraft: <select data-change="cap">${caps
      .map((c) => `<option value="${c ?? ''}" ${c === draft.costCap ? 'selected' : ''}>${c === null ? 'None' : dollars(c)}</option>`)
      .join('')}</select></label></p>
    <div class="row">${button('issue', 'Issue the Requirement', '', `class="primary" ${over ? 'disabled' : ''}`)}
      <span class="${over ? 'bad' : ''}">Cost: ${cost} of your ${v.capital} Political Capital.${over ? ' You cannot afford this.' : ''}</span>
      ${cost ? button('reset', 'Start over') : ''}</div>
  </section>${dossiers(v)}`;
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
  const lines: Testable[] = [...ATTRS.filter((a) => v.requirement.lines[a] !== undefined), ...ATTRS.filter((a) => v.requirement.lines[a] === undefined), 'reliability'];
  const cell = (what: Testable, b: View['bids'][number]) => {
    const real = b.measured[what];
    const claim = what === 'reliability' ? null : b.claims[what];
    const asked = what === 'reliability' ? undefined : v.requirement.lines[what];
    const claimText = claim === null ? '“Excellent”' : inUnits(what, claim);
    const short = claim !== null && asked !== undefined && claim < asked - 0.25;
    if (real === undefined) return `<td class="${short ? 'short' : ''}">${claimText}${claim === null ? '' : ` <span class="level">${claim.toFixed(1)}</span>`}</td>`;
    const lie = claim === null ? real < 4.5 : claim - real > 0.75;
    return `<td class="${lie ? 'bad' : 'good'}">${lie ? `<s>${claimText}</s>` : claimText}<br><b>${inUnits(what, real)}</b> <span class="level">${real.toFixed(1)}</span></td>`;
  };
  return `<section class="paper"><h2>Fly-off</h2>
    <p>Four companies have sent brochures. You can afford <b>${v.testsLeft} more ${v.testsLeft === 1 ? 'test' : 'tests'}</b>. A test measures one thing on every aircraft. Figures in amber admit to missing your Requirement.</p>
    <div class="scroll"><table class="bids"><thead><tr><th>Line</th><th>You asked</th>${v.bids.map((b) => `<th>${firm(v, b.contractor)}</th>`).join('')}<th></th></tr></thead><tbody>
    ${lines
      .map((what) => {
        const asked = what === 'reliability' ? undefined : v.requirement.lines[what];
        return `<tr class="${asked === undefined ? 'blank' : ''}"><th scope="row">${ATTR_NAMES[what]}</th><td>${asked === undefined ? '<span class="quiet">did not ask</span>' : `<span class="level">${asked}</span>`}</td>${v.bids.map((b) => cell(what, b)).join('')}
          <td>${v.tested.includes(what) ? 'Tested' : button('test', 'Test', what, `aria-label="Test ${ATTR_NAMES[what]}" ${v.testsLeft ? '' : 'disabled'}`)}</td></tr>`;
      })
      .join('')}
    <tr><th scope="row">Quoted price</th><td>${v.requirement.costCap ? dollars(v.requirement.costCap) : ''}</td>${v.bids.map((b) => `<td>${dollars(b.price)}</td>`).join('')}<td></td></tr>
    <tr class="award"><th scope="row">Award</th><td></td>${v.bids
      .map((b) => `<td>${button('award', 'Award', b.contractor, `class="primary" aria-label="Award to ${firm(v, b.contractor)}"`)}${b.compliant ? '' : `<br><span class="bad">Fails the Requirement. A waiver costs 1 ${v.capital ? 'Political Capital' : 'Standing with Congress'}.</span>`}</td>`)
      .join('')}<td></td></tr></tbody></table></div></section>${dossiers(v)}`;
}

const VERDICT: Record<Report['outcome'], [string, string]> = {
  triumph: ['Triumph', 'Our fighter outclassed theirs. The generals say they planned it this way.'],
  even: ['Holding the line', 'Our fighter was a match for theirs. The war was decided elsewhere.'],
  costly: ['A costly war', 'Our fighter was about a generation behind. Pilots made up the difference, and paid for it.'],
  disaster: ['Disaster', 'Our fighter was about two generations behind. Squadrons were withdrawn within a month.'],
};
const STAGE = { reach: 'Reach the fight', fight: 'Find and hurt the enemy', survive: 'Come home' };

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
    <h3>Why</h3><ul>${r.causes.map((c) => `<li>${c}</li>`).join('')}</ul></section>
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
    test: () => send({ t: 'test', what: arg as Testable }),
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
