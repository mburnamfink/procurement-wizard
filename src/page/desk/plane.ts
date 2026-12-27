/** The plane on sale, and this year's fix. */
import { about, draw, feature, fold, stats, undoBtn } from '../parts.ts';
import type { Fix, State } from '../../rules/types.ts';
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
    ${M.depot(g) ? `${g.next ? `<p>Your engineers are all working on the ${g.next.name}.${closed ? '' : ' You can still buy this one, as it is.'}</p>` : ''}${M.refits(g).length ? `<p>The depot can still change the ones you’ve got, one job a year.</p><div class="acts"><button data-tab="fleet" data-top>See what the depot can do</button></div>` : ''}` : `<h3>One more fix <span class="fact">One a year. ${g.fixed ? 'Done for this year' : 'Percentages are what each plane is worth in a fight, and its price'}</span></h3>${g.fixed ? '<p class="reply">It’s done. The engineers are looking at it from different angles.</p>' + undoBtn('fix') : list(add)}${folded('more', 'Fit something else', more)}${folded('off', 'Cut a corner, take something out, or fix a fault', off)}`}</section>`;
}
