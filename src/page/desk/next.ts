/** Starting again, and the plane being drawn. */
import { ui } from '../state.ts';
import { $, btn, costs, fold, n0, span, stats, undoBtn } from '../parts.ts';
import { drawn, now, parts, versus } from './versus.ts';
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
    return `<section class="panel clean">${versus(g, `The ${n.name} <small>${n.old ? 'previous generation, ' : ''}ready in ${g.ready}</small>`)}${afford(g)}${fold('drawn', `Everything about the ${n.name}`, stats(n))}${undoBtn('clean', `Undo: don’t start the ${n.name}`)}</section>`;
  const can = M.possible(g, M.blank(g.year, false)).map((i) => i.id),
    all = [...new Set([...M.ITEMS.flatMap((i) => (i.needs ? [i.needs, i.id] : [])), ...can])].filter((i) => M.since(g, i) <= g.year);
  ui.picks ??= all.filter((i) => g.owed.some((o) => o.id === i));
  const a: Act = { t: 'clean', long: ui.long, old: ui.old, items: ui.picks },
    no = M.refuse(g, a),
    name = drawn(g, now()).name;
  const wait = M.rumors(g).map(
    (r) =>
      `<p class="rumor"><b>${r.rumor}</b> A breakthrough is coming ${r.sure ? `in <b>${g.year + 1}</b>` : `in <b>${g.year + 1} or ${g.year + 2}</b>`}. Wait for it, and a plain light plane would do <b>about ${r.then.speed} mph</b>, not ${r.now.speed}, and cost more.</p>`,
  );
  return `<section class="panel clean">${versus(g, `Draw the ${name}`)}${wait.join('')}
    ${parts(g, all, btn(a, `Start the ${name}<br><span class="fact">${costs(g, M.cleanCost(ui.picks))}</span>`))}
    <p class="fact">It would be ready in <b>${g.year + M.YEARS}</b>, and cost ${$(M.DRAW)} a year until then. The ${g.plane.name} would get no more fixes.${ui.old ? ` It would have the engine and airframe of ${M.BACK} years ago, and this year’s gadgets. Congress feels it has bought this plane already, so it will only pay for <b>${M.AGAIN}</b>.` : ''}</p>${no ? `<p class="fact">${no}.</p>` : afford(M.act(g, a))}
    ${fold('begin', 'Why start again?', `<p>${g.year > g.plane.begun ? `Engines, wings and gadgets have moved on since you began the ${g.plane.name}.` : 'Next year’s engines will be better than this year’s.'} Equipment is cheaper and lighter designed in from the start than added later.${M.gadgetryAt(g) ? ` This year’s gadgets are ${Math.round((1 - M.shrunk({ gadgetry: M.gadgetryAt(g) }, 'cannon')) * 100)}% lighter, cheaper and less trouble than in 1949, and this plane will keep them.` : ''} What people got onto the last plane doesn’t bind this one, unless you’ve promised it.</p>`)}</section>`;
}
