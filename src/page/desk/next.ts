/** Starting again, and the plane being drawn. */
import { ui } from '../state.ts';
import { $, btn, costs, fold, n0, span, stats, undoBtn } from '../parts.ts';
import { drawn, parts, sizes, versus, views } from './versus.ts';
import type { Act, State } from '../../rules/types.ts';
import * as M from '../../rules/model.ts';

/** How far today's money would go on the plane being drawn, against how many it would take. */
function afford(g: State): string {
  const n = g.next!,
    y = g.ready,
    [a, b] = M.enough(g, n, y),
    many = Math.min(n.plan, Math.floor(((M.steady(g, y) + M.jarred(g).jar) * 1e6) / M.price(n)));
  return `<p class="afford">By ${y}, a year’s budget${g.jar + g.save ? ' and the jar' : ''} would buy about <b>${n0(many)}</b> of these. On their own, it would take <b>${span(a, b)}</b> to match the Rival in ${M.isWar(g) ? 'the war' : 'the next crisis'}.</p>`;
}
export function clean(g: State): string {
  const n = g.next;
  if (n)
    return `<section class="panel clean"><div class="chead"><h2>The ${n.name}</h2><span class="fact">A clean sheet from ${n.begun}. Ready in ${g.ready}</span>${views()}</div>${versus(g)}${afford(g)}${fold('drawn', `Everything about the ${n.name}`, stats(n))}${undoBtn('clean', `Undo: don’t start the ${n.name}`)}</section>`;
  const can = M.possible(g, M.blank(g.year, false)).map((i) => i.id),
    all = [...new Set([...M.ITEMS.flatMap((i) => (i.needs ? [i.needs, i.id] : [])), ...can])].filter((i) => M.since(g, i) <= g.year);
  ui.picks ??= all.filter((i) => g.owed.some((o) => o.id === i));
  const a: Act = { t: 'clean', long: ui.long, items: ui.picks },
    no = M.refuse(g, a),
    name = drawn(g, ui.long, ui.picks).name;
  return `<section class="panel clean"><div class="chead"><h2>Draw the ${name}</h2>${sizes()}${views()}</div>
    ${M.rumors(g)
      .map(
        (r) =>
          `<div class="rumor"><p><b>${r.rumor}</b> A breakthrough is coming ${r.sure ? `in <b>${g.year + 1}</b>` : `in <b>${g.year + 1} or ${g.year + 2}</b>`}. A plain light plane begun now would do ${r.now.speed} mph. Begun after it, <b>about ${r.then.speed} mph</b>, and it would cost more.</p></div>`,
      )
      .join('')}
    ${versus(g)}${parts(g, all)}
    ${btn(a, `Start the ${name}<br><span class="fact">${costs(g, M.CLEAN)}</span>`, 'wide')}<p class="fact">It would be ready in <b>${g.year + M.YEARS}</b>, and cost ${$(M.DRAW)} a year until then. The ${g.plane.name} would get no more fixes.</p>${no ? `<p class="fact">${no}.</p>` : afford(M.act(g, a))}
    ${fold('begin', 'Why start again?', `<p>${g.year > g.plane.begun ? `Engines, wings and gadgets have moved on since you began the ${g.plane.name}.` : 'Next year’s engines will be better than this year’s.'} Equipment is cheaper and lighter designed in from the start than added later.${M.gadgetryAt(g) ? ` This year’s gadgets are ${Math.round((1 - M.shrunk({ gadgetry: M.gadgetryAt(g) }, 'cannon')) * 100)}% lighter, cheaper and less trouble than in 1949, and this plane will keep them.` : ''} What people got onto the last plane doesn’t bind this one, unless you’ve promised it.</p>`)}</section>`;
}
