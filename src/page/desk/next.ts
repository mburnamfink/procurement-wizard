/** Starting again, and the plane being drawn. */
import { ui } from '../state.ts';
import { $, about, btn, cells, costs, draw, fold, n0, span, stats, undoBtn, usd } from '../parts.ts';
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
    return `<section class="panel clean"><div class="chead"><h2>The ${n.name}</h2><span class="fact">A clean sheet from ${n.begun}. Ready in ${g.ready}</span></div><div class="look"><div class="bloat">${draw(n)}</div><div>${stats(n)}</div></div>${afford(g)}${undoBtn('clean', `Undo: don’t start the ${n.name}`)}</section>`;
  const can = M.possible(g, M.blank(g.year, false)).map((i) => i.id),
    all = [...new Set([...M.ITEMS.flatMap((i) => (i.needs ? [i.needs, i.id] : [])), ...can])].filter((i) => M.since(g, i) <= g.year);
  ui.picks ??= all.filter((i) => g.owed.some((o) => o.id === i));
  const a: Act = { t: 'clean', long: ui.long, items: ui.picks },
    no = M.refuse(g, a),
    t = no ? null : M.act(g, a).next!,
    q = t && M.stats(t);
  const row = (id: string) => {
    const it = M.item(id),
      o = g.owed.find((x) => x.id === id),
      rest = ui.picks!.filter((i) => i !== id && M.item(i).needs !== id);
    const base = M.act(g, { t: 'clean', long: ui.long, items: rest }).next,
      more = M.act(g, { t: 'clean', long: ui.long, items: [...rest, id] }).next;
    return `<label class="feature pickrow"><input type="checkbox" data-pick="${id}" ${ui.picks!.includes(id) ? 'checked' : ''}><span class="body"><span class="line"><b>${it.name}</b>${o ? `<span class="to">Promised to ${it.by} by ${o.due}</span>` : ''}</span>${base && more ? cells(g, base, more, g.year + M.YEARS) : ''}<span class="what">${about(id)}. <span class="fact weigh">${it.lb || it.each ? `${n0(more ? M.pounds(more, id) : it.lb)} lb, ${usd(more ? M.each(more, id) : it.each)}` : ''}</span></span></span></label>`;
  };
  // What the coming fight wants, guns, promises and anything chosen. The rest is folded away.
  const main = (id: string) =>
      ui.picks!.includes(id) ||
      g.owed.some((o) => o.id === id) ||
      ((!M.item(id).needs || ui.picks!.includes(M.item(id).needs!)) &&
        !M.outgunned(id, all) &&
        (id === 'tooling' || !!M.item(id).gun || M.helps(id).some((n) => M.kinds(g).includes(n)))),
    rest = all.filter((id) => !main(id));
  return `<section class="panel clean"><h2>Start again</h2><p>${g.year > g.plane.begun ? `Engines, wings and gadgets have moved on since you began the ${g.plane.name}. A clean sheet begun now` : 'Next year’s engines will be better than this year’s. A clean sheet begun now'} will be ready in <b>${g.year + M.YEARS}</b>. Until then it costs <b>${$(M.DRAW)} a year</b>, and the ${g.plane.name} gets no more fixes.</p>
    ${M.rumors(g)
      .map(
        (r) =>
          `<div class="rumor"><p><b>${r.rumor}</b></p><p>A breakthrough is coming ${r.sure ? `in <b>${g.year + 1}</b>` : `in <b>${g.year + 1} or ${g.year + 2}</b>`}. A plain light plane begun now would do ${r.now.speed} mph. Begun after it, <b>about ${r.then.speed} mph</b>, and it would cost more.</p></div>`,
      )
      .join('')}
    <div class="acts"><label class="pick"><input type="radio" name="size" data-long="0" ${ui.long ? '' : 'checked'}> Light, for dogfights and numbers</label><label class="pick"><input type="radio" name="size" data-long="1" ${ui.long ? 'checked' : ''}> Heavy, for bombers and long distances</label></div>
    <h3>Design in from the start</h3><p class="fact">${M.gadgetryAt(g) ? `This year’s gadgets are ${Math.round((1 - M.shrunk({ gadgetry: M.gadgetryAt(g) }, 'cannon')) * 100)}% lighter, cheaper and less trouble than in 1949, and this plane will keep them. ` : ''}Cheaper and lighter than adding it later. What people got onto the last plane doesn’t bind this one, unless you’ve promised it.</p><div class="picks">${all.filter(main).map(row).join('')}</div>${rest.length ? fold('picks', `${rest.length} more ideas`, `<div class="picks">${rest.map(row).join('')}</div>`) : ''}
    ${t && q ? `<table><tr><th></th><th>Speed</th><th>Climb</th><th>Turn</th><th>Range</th><th>Load</th><th>Ready</th><th>Price</th></tr>${[[t.name, q, M.price(t)] as const, [g.plane.name, M.stats(g.plane), M.price(g.plane)] as const].map(([n1, x, p], i) => `<tr><td>${i ? `${n1}, now` : `<b>${n1}</b>, if nobody has any more ideas`}</td><td>${x.speed} mph</td><td>${n0(x.climb)}</td><td>${x.turn}</td><td>${x.radius} miles</td><td>${n0(x.load)} lb</td><td>${Math.round(x.ready * 100)}</td><td>${usd(p)}</td></tr>`).join('')}</table>${afford(M.act(g, a))}` : ''}
    ${btn(a, `Start the ${t?.name ?? 'next one'}<br><span class="fact">${costs(g, M.CLEAN)}</span>`, 'wide')}${no ? `<p class="fact">${no}.</p>` : ''}</section>`;
}
