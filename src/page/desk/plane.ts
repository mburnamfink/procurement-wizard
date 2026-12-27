/** The plane on sale, this year's fix, and the depot. */
import { ui } from '../state.ts';
import { SHORT, about, btn, draw, feature, fold, n0, span, stats, undoBtn } from '../parts.ts';
import type { Act, Fix, State } from '../../rules/types.ts';
import { asks } from './outlook.ts';
import * as M from '../../rules/model.ts';

function fixLabel(g: State, f: Fix): [string, string, string?] {
  const [k, id] = f.split(':') as [string, string],
    d = g.plane,
    c = M.corner(id ?? ''),
    now = M.corner(g.corner),
    promised = g.owed.find((o) => o.id === id);
  if (k === 'engine') return [M.ENGINES[d.engines]!.name, `More thrust${d.engines === 1 ? '. Shorter range' : ''}.`];
  if (k === 'stretch') return ['Make it longer', 'The frame takes 3,000 lb more, and there’s room for fuel.'];
  if (k === 'corner')
    return [
      `Cut a corner: ${now.cut[0]!.toLowerCase()}${now.cut.slice(1)}`,
      `<span class="bad">${now.fault}: ${M.FAULT} in 100 can’t fly.</span>`,
    ];
  if (k === 'fit') return [M.item(id).name, `${about(id)}.`, promised ? `Promised to ${M.item(id).by} by ${promised.due}` : ''];
  if (k === 'drop') return [`Take out ${M.item(id).name.toLowerCase().replace(/^an? /, 'the ')}`, ''];
  return [`Fix “${c.fault.toLowerCase()}”`, `${M.FAULT} in 100 more can fly.`];
}
/** One job for the depot: what it does to everything you have, and what it costs. */
function job(g: State, x: ReturnType<typeof M.refits>[0], v?: string): string {
  const a: Act = { t: 'refit', id: x.id, ...(v ? { v } : {}) },
    no = M.refuse(g, a),
    sets = M.sets(g),
    [, r] = M.guess(g),
    after = no ? g : M.returned(M.act(g, a));
  const cell = (label: string, b: string, cls = '') => `<span class="cell"><i>${label}</i><b class="${cls}">${b}</b></span>`;
  const nums = sets.map((n) => {
    const p = M.fight(g, n, r).total,
      q = M.fight(after, n, r).total;
    return cell(M.isWar(g) ? 'In the war' : SHORT[n[0]!], p === q ? n0(p) : `${n0(p)} → ${n0(q)}`, q > p ? 'good' : q < p ? 'bad' : '');
  });
  const e = x.id === 'engine',
    it = e ? null : M.item(x.id),
    owes = g.owed.find((o) => o.id === x.id);
  return btn(
    a,
    `<span class="line"><b>${e ? 'A new engine' : it!.name}</b>${owes ? `<span class="to">Promised to ${it!.by} by ${owes.due}</span>` : ''}</span>${no ? '' : `<span class="cells jobs n${sets.length + 1}">${nums.join('')}${cell('Cost', `$${x.cost}M`)}</span>`}<span class="what">${e ? 'More thrust, and more weight.' : `${about(x.id)}.`} <span class="fact">On ${x.n} planes${no ? `. ${no}` : ''}</span></span>`,
    'feature',
  );
}
function depot(g: State): string {
  const o = M.outlook(g),
    helps = (id: string) => {
      const a: Act = { t: 'refit', id, ...(v ? { v } : {}) },
        q = M.outlook(M.returned(M.act(g, a)));
      return !M.refuse(g, a) && (q.lo > o.lo || q.hi > o.hi);
    };
  const kinds = g.fleet.filter((b) => b.name === g.plane.name && !b.early),
    v = kinds.length > 1 && kinds.some((b) => M.titled(b) === ui.sending) ? ui.sending! : undefined;
  const all = M.refits(g, v),
    can = all.filter((x) => helps(x.id) || g.owed.some((y) => y.id === x.id)),
    rest = all.filter((x) => !can.includes(x));
  if ((!M.refits(g).length && !g.refit) || g.refit === 'overhaul') return '';
  const now = M.outlook(g),
    gone = M.outlook({ ...g, fleet: g.fleet.map((b) => (kinds.includes(b) && (!v || M.titled(b) === v) ? { ...b, away: true } : b)) }),
    n = kinds.filter((b) => !v || M.titled(b) === v).reduce((t, b) => t + b.n, 0);
  const pick =
    kinds.length > 1
      ? `<div class="acts send" role="group" aria-label="Which ones to send"><button data-send="" class="${v ? '' : 'picked'}">All of them</button>${kinds.map((b) => `<button data-send="${M.titled(b)}" class="${v === M.titled(b) ? 'picked' : ''}">Only the ${M.titled(b)}s</button>`).join('')}</div>`
      : '';
  const list = (xs: typeof all) => `<div class="rowbtns">${xs.map((x) => job(g, x, v)).join('')}</div>`;
  return `<h3>Refit the ones you’ve got <span class="fact">${g.refit ? 'Done for this year' : 'One job a year. Numbers are what your whole fleet would be worth when they’re back'}</span></h3>${g.refit ? `<p class="reply">They’re in pieces at the depot until ${g.year + 1}. Everybody has been asked not to have a crisis.</p>${undoBtn('refit')}` : `${pick}<p class="away">These <b>${n0(n)}</b> would be at the depot until ${g.year + 1}. If it comes this year (<b>${M.odds(g)}%</b>), what’s left would be worth <b class="bad">${span(gone.lo, gone.hi)}</b> of ${gone.sent}, not ${span(now.lo, now.hi)}.</p>${list(can)}${rest.length ? fold('jobs', 'Jobs that wouldn’t help, or that you can’t afford', list(rest)) : ''}`}`;
}
export function workshop(g: State): string {
  const d = g.plane,
    closed = d.built >= d.plan;
  const list = (fs: Fix[]) => `<div class="rowbtns">${fs.map((f) => feature(g, { t: 'fix', f }, ...fixLabel(g, f))).join('')}</div>`;
  const fs = M.fixes(g),
    offered = fs.filter((f) => f.startsWith('fit:')).map((f) => f.slice(4)),
    want = (f: string) =>
      !(f.startsWith('fit:') && M.outgunned(f.slice(4), offered) && !g.owed.some((o) => o.id === f.slice(4))) &&
      (/^(engine|stretch)/.test(f) ||
        (f.startsWith('fit:') &&
          (M.helps(f.slice(4)).some((n) => M.kinds(g).includes(n)) || M.item(f.slice(4)).gun || g.owed.some((o) => o.id === f.slice(4)))));
  const add = fs.filter(want),
    more = fs.filter((f) => f.startsWith('fit:') && !want(f)),
    off = fs.filter((f) => /^(corner|drop|mend)/.test(f)),
    folded = (id: string, title: string, x: Fix[]) => (x.length && !g.fixed ? fold(id, title, list(x)) : '');
  return `<section class="panel"><div class="chead"><h2>The ${d.name}${closed ? '' : ` ${M.mark(d)}`}</h2><span class="fact">Designed in ${d.begun}. ${d.built} bought, of ${Math.max(d.plan, d.built)} ordered</span></div>
    ${g.year === M.FIRST ? undoBtn('choose', 'Undo: pick a Lancer again') : ''}<div class="look"><div class="bloat">${draw(d)}</div><div>${stats(d)}${closed ? '' : asks(g, d, g.year)}</div></div>
    ${closed ? `<p class="bad"><b>The line has closed.</b> Congress won’t buy any more of these, whatever you do to them.${g.next ? '' : ' Start again, or fight with what you have.'}</p>` : ''}
    ${M.depot(g) ? `${g.next ? `<p>Your engineers are all working on the ${g.next.name}.${closed ? '' : ' You can still buy this one, as it is.'}</p>` : ''}${depot(g)}` : `<h3>One more fix <span class="fact">One a year. ${g.fixed ? 'Done for this year' : 'Percentages are what each plane is worth in a fight, and its price'}</span></h3>${g.fixed ? '<p class="reply">It’s done. The engineers are looking at it from different angles.</p>' + undoBtn('fix') : list(add)}${folded('more', 'Fit something else', more)}${folded('off', 'Cut a corner, take something out, or fix a fault', off)}`}</section>`;
}
