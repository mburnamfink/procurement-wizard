// PROTOTYPE, throwaway. See NOTES.md for the question and the verdict.
import './style.css';
import * as M from './model.ts';

type Phase = 'spec' | 'bids' | 'change' | 'war';
let seed = Number(new URLSearchParams(location.search).get('seed')) || 1 + Math.floor(Math.random() * 1e6);
let S = M.setup(seed), phase: Phase = 'spec', spec: M.Spec = { ...M.WISH }, deals: M.DealId[] = [], testify: M.LineId | null = null;
let firm: M.Firm | null = null, last = '', extra = 0, built: M.Spec = spec, gaveIn = '';
const app = document.querySelector<HTMLDivElement>('#app')!;

const has = (d: M.DealId) => deals.includes(d);
const earned = (ds = deals) => M.CAPITAL + ds.reduce((t, d) => t + M.DEALS.find((x) => x.id === d)!.gain, 0);
const left = () => earned() - M.specCost(spec, testify) - extra;
const signed = (n: number, d = 0) => (n > 0 ? '+' : n < 0 ? '−' : '±') + Math.abs(n).toFixed(d);
const diff = (a: M.Plane, b: M.Plane) => `${signed(b.tons - a.tons, 1)} tons, ${signed(b.flying - a.flying)} flying`;

function drawing(p: M.Plane) {
  // Side view, to scale by weight, with the enemy's fighter for comparison.
  const k = Math.cbrt(p.tons / 9) * 1.15, x = p.spec;
  const L = 130 * k, H = 13 * k, y = 62;
  const nose = 8 + x.radar * 6, X = 14, tail = X + L;
  let o = `<path d="M${X} ${y} q${nose} ${-H * 0.5} ${nose + 14} ${-H * 0.6} l${12 * k} ${-H * 0.7} h${14 * k} l${10 * k} ${H * 0.6} H${tail - 22 * k} l${10 * k} ${-24 * k} h${11 * k} l${1 * k} ${24 * k} V${y + H * 0.5} H${X + nose + 8} Z" fill="#59665f"/>`;
  o += `<path d="M${X} ${y} q${nose} ${-H * 0.5} ${nose + 14} ${-H * 0.6} V${y + H * 0.5} H${X + nose + 8} Z" fill="${x.radar > 1 ? '#23211c' : '#59665f'}"/>`;
  o += `<path d="M${X + L * 0.4} ${y} h${L * 0.35} l${12 * k} ${5 * k} h${-L * 0.3} Z" fill="#37423c"/>`;
  for (let i = 0; i <= x.speed; i++) o += `<path d="M${tail} ${y - H * 0.4 + i * 5} l${8 + x.speed * 7} 2 l${-8 - x.speed * 7} 2 Z" fill="#c9762b"/>`;
  for (let i = 0; i < x.range; i++) o += `<ellipse cx="${X + L * 0.45 + i * 9 * k}" cy="${y + H * 0.5 + 7}" rx="${12 * k}" ry="4" fill="#7c8a80"/>`;
  for (let i = 0; i < x.bombs * 3; i++) o += `<ellipse cx="${X + L * 0.36 + i * 9}" cy="${y + H * 0.5 + 15}" rx="4" ry="2.5" fill="#23211c"/>`;
  for (let i = 0; i < [2, 4, 8][x.missiles]!; i++) o += `<path d="M${X + L * 0.32 + (i % 4) * 22} ${y + H * 0.5 + 21 + Math.floor(i / 4) * 5} h17" stroke="#a3281f" stroke-width="2"/>`;
  if (x.gun) o += `<path d="M${X + 4} ${y + 6} h${nose + 10}" stroke="#23211c" stroke-width="3"/>`;
  if (x.field) o += `<circle cx="${X + L * 0.3}" cy="${y + H * 0.5 + 12}" r="6" fill="#23211c"/><circle cx="${X + L * 0.72}" cy="${y + H * 0.5 + 12}" r="6" fill="#23211c"/>`;
  if (has('navy')) o += `<path d="M${tail - 14 * k} ${y + H * 0.5} l18 14 l5 -4" stroke="#23211c" stroke-width="2" fill="none"/>`;
  o += `<path d="M14 122 q10 -7 20 -7 l10 -6 h12 l8 6 h50 l8 -18 h9 l1 18 v12 H22 Z" fill="#a3281f" opacity=".6"/><text x="152" y="126" font-size="10" fill="#665f50">Red MiG, 9 tons, same scale</text>`;
  return `<svg viewBox="0 0 330 136" role="img" aria-label="Side view of a ${p.tons.toFixed(0)} ton aircraft beside a 9 ton MiG">${o}</svg>`;
}

const nums = (p: M.Plane) => `<div class="nums"><div><b>${p.tons.toFixed(1)}</b>tons</div><div><b>$${p.price.toFixed(1)}M</b>each</div><div><b>${p.ready.toFixed(0)}%</b>fit to fly</div><div><b>${p.flying}</b>flying</div></div>`;
const fleet = (p: M.Plane) => `<p class="quiet">$${M.BUDGET}M buys ${p.bought}. On a normal morning ${p.flying} fly and ${p.bought - p.flying} are in the hangar.</p><div class="fleet" aria-hidden="true">${'✈'.repeat(Math.round(p.flying / 2))}<i>${'✈'.repeat(Math.round((p.bought - p.flying) / 2))}</i></div>`;

function fights(p: M.Plane, worst?: M.Plane) {
  const one = (id: M.FightId) => `<b>${M.fightOf(id).name}</b><ul class="tests">${M.fightOf(id).tests.map((t) => {
    const a = t.ok(p), b = worst ? t.ok(worst) : a;
    return `<li class="${a && b ? 'good' : a ? 'amber' : 'bad'}">${a ? (b ? '✔' : '?') : '✘'} ${t.label}${a && !b ? ', unless it overruns' : ''}</li>`;
  }).join('')}</ul>`;
  return `<h3>Certain</h3>${one(S.sure)}<h3>Two of these three</h3>${S.maybe.map(one).join('')}`;
}

function header() {
  const n = left();
  return `<header><b>PROCUREMENT WIZARD <span class="quiet">prototype</span></b><span>Political capital <span class="pips">${'●'.repeat(Math.max(0, n))}${'○'.repeat(Math.max(0, earned() - n))}</span> ${n} left</span></header>`;
}

function lineRow(l: M.Line) {
  const now = M.design(spec, deals);
  const steps = l.steps.map((st, i) => {
    const next = { ...spec, [l.id]: i };
    const cost = M.specCost(next, testify) - M.specCost(spec, testify);
    const on = spec[l.id] === i;
    const marks = [i === l.wish ? '★ they want this' : '', i === l.major ? 'Major’s pick' : ''].filter(Boolean).join(', ');
    return `<button data-act="step" data-arg="${l.id}:${i}" class="${on ? 'on' : ''}" ${!on && cost > left() ? 'disabled' : ''}>${st.name}${marks ? `<small>${marks}</small>` : ''}<small>${on ? 'In the requirement' : `${cost > 0 ? `Costs ${cost}` : cost < 0 ? `Returns ${-cost}` : 'Free'}: ${diff(now, M.design(next, deals))}`}</small></button>`;
  }).join('');
  const canTestify = testify === l.id || (!testify && l.major !== l.wish);
  return `<div class="line"><b>${l.name}</b> <span class="quiet">${l.owner}: “${l.why}”</span>
    ${canTestify ? `<button data-act="testify" data-arg="${l.id}" class="${testify === l.id ? 'on' : ''}" ${testify === l.id && left() < l.cost ? 'disabled' : ''}>${testify === l.id ? 'Major testifying' : 'Send the Major'}</button>` : ''}<div class="steps">${steps}</div></div>`;
}

function specPage() {
  const p = M.design(spec, deals);
  return `<main><div>
    <section><h2>The war they expect</h2>
      <p><b>Intelligence is sure of this:</b> ${M.fightOf(S.sure).intel}</p>
      <p><b>Two of these three will also happen:</b></p><ul>${S.maybe.map((f) => `<li>${M.fightOf(f).intel}</li>`).join('')}</ul>
      <p><b>No sign of:</b> ${S.no.map((f) => M.fightOf(f).name).join(', ')}. The services want to be ready anyway.</p>
      <p><b>Major Okafor, who flew the last one:</b> “Small, simple, a gun, lots of them. The rest is for the brochure.” <span class="quiet">The Major only ever fought in daylight.</span></p></section>
    <section><h2>What the services want</h2>
      <p>This is their dream plane. Every change costs political capital, and going further on one line costs more each time. The Major will testify once, which makes the first step free on a line where you go the Major’s way. After the contract is signed, one thing you cut will come back, so keep some capital.</p>
      ${M.LINES.map(lineRow).join('')}</section>
    <section><h2>Where to find more capital</h2><div class="deals">${M.DEALS.map((d) => {
      const on = has(d.id), next = on ? deals.filter((x) => x !== d.id) : [...deals, d.id];
      return `<button data-act="deal" data-arg="${d.id}" class="${on ? 'on' : ''}" ${on && left() < d.gain ? 'disabled' : ''}><b>${d.who}</b> (+${d.gain})<small>“${d.offer}”</small><small>${d.catch}</small>${d.id === 'lodge' ? '' : `<small>${on ? 'Backing out' : 'Now'}: ${diff(p, M.design(spec, next))}</small>`}</button>`;
    }).join('')}</div></section></div>
    <section class="side"><h2>The plane this describes</h2>${drawing(p)}${nums(p)}${fleet(p)}
      <p class="last">${last || 'Each ton of kit needs about 1.6 more tons of airframe, engine and fuel to carry it. Cut something and watch.'}</p>
      ${fights(p)}<button class="go" data-act="issue">Issue it to industry</button></section></main>`;
}

function bidPage() {
  const list = has('lodge') ? [M.FIRMS.find((f) => f.id === 'amalgamated')!] : S.bidders;
  return `<main class="one"><section><h2>The bids</h2><p>Each company draws your plane its own way. Their promise is on top. Below it is what happens if they overrun as badly as they ever have. A <span class="amber">?</span> means the promise passes and the bad case does not.</p>
    ${has('lodge') ? '<p class="bad">It was a lovely weekend at the lodge. Only one bid arrived.</p>' : ''}
    <div class="bids">${list.map((f) => {
      const a = M.design(spec, deals, f), b = M.design(spec, deals, f, f.slip[1]);
      const short = f.max && spec[f.max[0]] > f.max[1] ? `<p class="bad">Will deliver a lesser radar: ${M.lineOf('radar').steps[f.max[1]]!.name.toLowerCase()}.</p>` : '';
      const row = (n: string, x: string, y: string) => `<tr><th>${n}</th><td>${x}</td><td>${y}</td></tr>`;
      return `<div class="bid"><h2>${f.name}</h2><p>${f.note}</p><p>Past overruns: ${f.slip[0]}–${f.slip[1]}%</p>${short}${drawing(a)}
        <table><tr><th></th><th>Promise</th><th>Bad case</th></tr>${row('Weight', a.tons.toFixed(1) + ' t', b.tons.toFixed(1) + ' t')}${row('Price', `$${a.price.toFixed(1)}M`, `$${b.price.toFixed(1)}M`)}${row('Fit to fly', a.ready.toFixed(0) + '%', b.ready.toFixed(0) + '%')}${row('Flying', `${a.flying}`, `${b.flying}`)}</table>
        ${fights(a, b)}<button class="go" data-act="award" data-arg="${f.id}">Sign with ${f.name}</button></div>`;
    }).join('')}</div><p><button data-act="back">Back to the requirement</button></p></section></main>`;
}

function changePage() {
  const c = M.comeback(spec, S.roll)!, l = M.lineOf(c.id), f = firm!;
  const a = M.design(spec, deals, f), b = M.design({ ...spec, [c.id]: c.to }, deals, f);
  return `<main class="one"><section><h2>Eighteen months later</h2><p>${l.owner} has been to lunch with someone important. ${l.name} is back: they want “${l.steps[c.to]!.name.toLowerCase()}”, and ${f.name} would be delighted to charge for it.</p>
    <p>Giving in does this: <b>${diff(a, b)}</b>.</p>
    <p><button data-act="refuse" ${left() < c.cost ? 'disabled' : ''}>Refuse (costs ${c.cost}, you have ${left()})</button> <button data-act="givein">Give in</button></p>
    ${left() < c.cost ? '<p class="bad">You spent everything getting here. Nobody returns your calls.</p>' : ''}
    <h3>If you refuse</h3>${nums(a)}<h3>If you give in</h3>${nums(b)}${fights(b)}</section></main>`;
}

function warPage() {
  const f = firm!, slip = S.slips[f.id]!, p = M.design(built, deals, f, slip), promise = M.design(built, deals, f);
  const rs = S.war.map((id) => ({ id, ...M.fight(p, id) })), total = rs.reduce((t, r) => t + r.score, 0);
  const verdict = total >= 2.5 ? 'You won the air war' : total >= 1.5 ? 'You held the line' : total >= 1 ? 'A bloody stalemate' : 'The Reds own the sky';
  const words = { 1: ['Won', 'good'], 0.5: ['Bloody', 'amber'], 0: ['Lost', 'bad'] } as Record<number, string[]>;
  return `<main class="one"><section><h2>${verdict}</h2>${drawing(p)}${nums(p)}${fleet(p)}
    <p>${f.name} overran by ${slip}%: ${promise.tons.toFixed(1)} tons promised, ${p.tons.toFixed(1)} delivered. That cost you ${promise.flying - p.flying} flying planes.</p>${gaveIn ? `<p>${gaveIn}</p>` : ''}
    ${rs.map((r) => `<h3 class="${words[r.score]![1]}">${words[r.score]![0]}: ${M.fightOf(r.id).name}</h3><p>${r.missed.length ? r.missed.map((t) => `${t.miss} <span class="quiet">(Needed: ${t.label.toLowerCase()})</span>`).join(' ') : 'The plane did what this fight needed.'}</p>`).join('')}
    <p class="quiet">Did not happen: ${S.maybe.filter((m) => !S.war.includes(m)).map((m) => M.fightOf(m).name).join(', ')}.</p>
    <h3>If you had signed what they wanted</h3>${nums(M.design(M.WISH, [], f, slip))}
    <p><button class="go" data-act="new">New war</button> <button data-act="retry">Same war, try again</button></p></section></main>`;
}

function render() {
  app.innerHTML = header() + { spec: specPage, bids: bidPage, change: changePage, war: warPage }[phase]();
}
function reset(s: number) { seed = s; S = M.setup(s); phase = 'spec'; spec = { ...M.WISH }; deals = []; testify = null; firm = null; last = ''; extra = 0; gaveIn = ''; }
const go = (p: Phase) => { phase = p; scrollTo(0, 0); };

app.addEventListener('click', (e) => {
  const b = (e.target as HTMLElement).closest<HTMLButtonElement>('[data-act]');
  if (!b || b.disabled) return;
  const { act, arg = '' } = b.dataset;
  const was = M.design(spec, deals);
  const tell = (what: string) => {
    const now = M.design(spec, deals);
    last = `<b>${what}</b><br>Kit ${signed(now.kit - was.kit, 1)} t, so the whole plane ${signed(now.tons - was.tons, 1)} t. Price ${signed(now.price - was.price, 1)}M. Fit to fly ${signed(now.ready - was.ready)}%. <b>${signed(now.flying - was.flying)} flying.</b>`;
  };
  if (act === 'step') { const [id, i] = arg.split(':') as [M.LineId, string]; const l = M.lineOf(id), from = l.steps[spec[id]]!.name; if (spec[id] === +i) return; spec = { ...spec, [id]: +i }; tell(`${l.name}: ${from} → ${l.steps[+i]!.name}`); }
  if (act === 'testify') testify = testify === arg ? null : (arg as M.LineId);
  if (act === 'deal') { const d = arg as M.DealId; const on = has(d); deals = on ? deals.filter((x) => x !== d) : [...deals, d]; tell(`${on ? 'Dropped' : 'Took'} the deal with ${M.DEALS.find((x) => x.id === d)!.who}`); }
  if (act === 'issue') go('bids');
  if (act === 'back') go('spec');
  if (act === 'award') { firm = M.FIRMS.find((f) => f.id === arg)!; built = spec; go(M.comeback(spec, S.roll) ? 'change' : 'war'); }
  if (act === 'refuse' || act === 'givein') {
    const c = M.comeback(spec, S.roll)!, n = M.lineOf(c.id).name.toLowerCase();
    if (act === 'refuse') extra = c.cost; else built = { ...spec, [c.id]: c.to };
    gaveIn = act === 'refuse' ? `You kept their ${n} out of it.` : `You gave in on ${n}.`; go('war');
  }
  if (act === 'new') { reset(1 + Math.floor(Math.random() * 1e6)); scrollTo(0, 0); }
  if (act === 'retry') { reset(seed); scrollTo(0, 0); }
  render();
});
render();
