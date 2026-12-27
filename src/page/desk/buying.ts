/** This year's money: buying, saving and going on to the next year. */
import { owed } from './visitor.ts';
import { outlook, wanted } from './outlook.ts';
import { ui, unfolded } from '../state.ts';
import { $, btn, fold, n0, pips, span, undoBtn, usd } from '../parts.ts';
import type { State } from '../../rules/types.ts';
import * as M from '../../rules/model.ts';

export function money(g: State): string {
  return `<p class="left"><span>Left</span><b>${$(M.left(g))}</b></p>${M.left(g) >= 1 ? '<p class="fact">Half of what’s left disappears. The other half is hidden until next year.</p>' : ''}`;
}
const goLabel = (g: State) =>
  `${g.order || g.ahead ? `Buy ${g.order + g.ahead}${g.save ? `, save ${$(g.save)},` : ''} and go` : g.save ? `Save ${$(g.save)} and go` : 'Buy nothing and go'} on to ${g.year + 1}`;
/** The next plane, bought while people are still drawing it. */
function ahead(g: State): string {
  const n = g.next;
  if (!n) return '';
  if (!M.canEarly(g))
    return `<p class="fact">You can buy the ${n.name} from ${g.ready - 1}, a year before it’s finished, if you can’t wait.</p>`;
  const m = M.mostEarly(g);
  if (g.ahead) unfolded.add('early');
  return fold(
    'early',
    `Or buy the ${n.name} X now, unfinished, at ${usd(M.earlyPrice(n))} <span class="fact" id="many2">${g.ahead} of ${m}</span>`,
    `<p class="fact">They fight this year. They cost a quarter more, one in four can’t fly, and the rest fight half as well as finished ones. Nobody will ever finish them.</p>
    <div class="slide"><input type="range" min="0" max="${m}" value="${g.ahead}" id="early" aria-label="How many to buy before it’s finished" ${m ? '' : 'disabled'}><div class="acts">${btn({ t: 'early', n: 0 }, 'None')}${btn({ t: 'early', n: Math.floor(m / 2) }, 'Half')}${btn({ t: 'early', n: m }, 'All')}${undoBtn('early')}</div></div>`,
  );
}
/** The jar: money for the plane that's still being drawn. */
function jar(g: State): string {
  const n = g.next;
  if (!n) return '';
  const m = M.mostSave(g);
  return `<h3>Save for the ${n.name} <span class="fact" id="many3">${$(g.save)} of ${$(m)}</span></h3>
    <div class="slide"><input type="range" min="0" max="${m}" value="${g.save}" id="save" aria-label="How much to save, in millions" ${m ? '' : 'disabled'}><div class="acts">${btn({ t: 'save', n: 0 }, 'None')}${btn({ t: 'save', n: Math.floor(m / 2) }, 'Half')}${btn({ t: 'save', n: m }, 'All')}${undoBtn('save')}</div></div>
    <p id="injar">${injar(g)}</p>`;
}
export function injar(g: State): string {
  const n = g.next!,
    j = M.jarred(g),
    many = (x: number) => Math.min(n.plan, Math.floor(((M.steady(g, g.ready) + x) * 1e6) / M.price(n)));
  return `${j.jar ? `<b>${$(j.jar)}</b> in the jar. ` : 'It goes in a jar, and you get all of it back. '}In ${g.ready} you could buy about <b>${n0(many(j.jar))}</b> ${n.name}s${j.jar ? `, not ${n0(many(0))}` : ''}. A jar can’t fight if something comes first.${j.navy ? ` <b class="bad">It’s more than a year’s budget, so the Navy will take ${$(j.navy)}.</b>` : ''}`;
}
export function ledger(g: State): string {
  const m = M.most(g),
    d = g.plane;
  return `<aside class="panel ledger"><h2 class="only-phone">Buy planes</h2>${outlook(g)}
    ${
      d.built >= d.plan
        ? `<p class="fact">The ${d.name} line has closed.</p>`
        : `<h3>Buy the ${d.name} ${M.mark(d)}, at ${usd(M.price(d))} <span class="fact" id="many">${g.order} of ${m}</span></h3>
    <div class="slide"><input type="range" min="0" max="${m}" value="${g.order}" id="order" aria-label="How many to buy" ${m ? '' : 'disabled'}><div class="acts">${btn({ t: 'order', n: 0 }, 'None')}${btn({ t: 'order', n: Math.floor(m / 2) }, 'Half')}${btn({ t: 'order', n: m }, 'All')}${undoBtn('order')}</div></div>
    <p id="wanted">${wanted(g)}</p><p class="fact">Each costs ${usd(M.batch(g, d, 1).keep)} a year to keep.</p>${d.plan > M.PLANS.at(-1)! ? `<p class="fact ${M.price(d) > M.limit(d) ? 'bad' : ''}">Congress’s limit is ${usd(M.limit(d))} each.</p>` : ''}`
    }
    ${ahead(g)}
    ${jar(g)}
    <div id="money">${money(g)}</div>
    ${fold(
      'money',
      `This year’s money: ${$(M.cash(g))}`,
      `<ul class="money">${M.income(g)
        .map(([n, x]) => `<li><span>${n}</span><b class="${x < 0 ? 'bad' : ''}">${$(x)}</b></li>`)
        .join(
          '',
        )}</ul><p class="fact">${g.plane.items.some((i) => M.item(i).navyLeaves) ? 'The Navy is leaving your money alone, because of the hook.' : 'Buy nothing, and the Navy gets $3M a year more of what was yours.'}</p>`,
    )}
    ${g.owed.length ? owed(g) : ''}</aside>`;
}
/** The year, how far off the war is, and the slices. A phone hides the forecast behind a tab, so it gets the numbers here. */
function status(g: State): string {
  const o = M.outlook(g),
    gone = 10 - M.top(g);
  return `<div class="status"><p><b class="yr">${g.year}</b> ${['Two crises, then the war', 'One more crisis, then the war', 'The next one is the war'][g.past]}</p><p data-see="slices" title="Each slice is worth $${M.worthOf(g)}M a year">${pips(g.slices, 10, gone)} ${g.slices} slices of 10${gone ? `<span class="wide-only">, and ${gone} gone for good</span>` : ''}<span class="wide-only">, worth $${M.worthOf(g)}M a year each</span>${g.slices <= 2 ? ' <b class="alarm">At 0 you’re out</b>' : ''}</p><p class="phone-only">${M.odds(g)}% this year. Yours: <b class="${o.lo >= o.sent ? 'fine' : o.hi < o.sent ? 'alarm' : ''}">${span(o.lo, o.hi)} of ${o.sent}</b></p></div>`;
}
/** Always at the bottom of the screen: where things stand, and on to next year or whatever has to be decided first. */
export function goBar(g: State): string {
  const no = M.refuse(g, { t: 'submit' });
  return `${status(g)}${ui.today.length ? `<button class="undo" data-reset>Start ${g.year} again</button>` : ''}${no ? `${ui.tab === 'door' ? `<p><b>${no}</b></p>` : `<button class="main big" data-tab="door" data-top>${no}</button>`}` : `<button class="main big" id="go" data-act='{"t":"submit"}'>${goLabel(g)}</button>`}`;
}
