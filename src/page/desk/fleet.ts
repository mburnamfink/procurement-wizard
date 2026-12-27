/** The planes in service, and retiring them. */
import { ui } from '../state.ts';
import { depot } from './depot.ts';
import { $, GOES, btn, costs, n0, undoBtn } from '../parts.ts';
import type { State } from '../../rules/types.ts';
import * as M from '../../rules/model.ts';

/** Saying goodbye to a version: who minds, and what they'd settle for. */
function goodbye(g: State): string {
  const b = ui.retiring && g.fleet.find((x) => M.titled(x) === ui.retiring!.v);
  if (!b || !ui.retiring) return '';
  const gone = g.guard.filter((x) => x.name !== b.name),
    fs = M.friends(g, b),
    v = ui.retiring.v,
    cost = M.scrapCost(g, b, ui.snub),
    save = M.keeping(b),
    next = M.drawing(g).name,
    promises = fs.filter((f) => f.wants && !ui.snub.includes(f.id));
  const row = (f: (typeof fs)[0]) =>
    `<li><b>${f.by}</b>, for ${M.low(M.item(f.id).name)}. ${f.why === 'aboard' ? `<span class="good">Doesn’t mind. It’s still being made, for the ${next}.</span>` : f.why === 'promised' ? `<span class="good">Has your promise already.</span>` : `<button data-snub="${f.id}" class="${ui.snub.includes(f.id) ? '' : 'picked'}">Promise it by ${g.year + 3}</button> <button data-snub="${f.id}" class="${ui.snub.includes(f.id) ? 'picked' : ''}">Say no</button>`}</li>`;
  return `<div class="goodbye"><h3>Goodbye to the ${v}?</h3>${fs.length ? `<p>These people got something onto it:</p><ul>${fs.map(row).join('')}</ul>` : '<p>Nobody ever asked for anything on it, so nobody will miss it.</p>'}
    <div class="rowbtns">${btn({ t: 'scrap', v, no: ui.snub }, `<span>Scrap all ${b.n}</span><span class="fact">${$(save)} a year saved${cost ? ` · ${costs(g, cost)}` : ''}${promises.length ? ` · ${promises.length} promise${promises.length > 1 ? 's' : ''} to study, <b class="bad">$${M.studies(g, promises.length) - M.studies(g)}M a year</b>, and 3 slices for each you break` : ''}</span>`)}
      ${btn({ t: 'guard', v }, `<span>Send them to the Guard</span><span class="fact">${$(save / 2)} a year saved, starting next year. Nobody minds. They stay out of crises, and two in three are called up for the war.${gone.length ? ` The Governor gives up his ${gone.map(M.titled).join(' and ')}` : ''}</span>`)}<button data-retire="">Keep them</button></div></div>`;
}
const cost = (m: number) => (m < 9.95 ? `$${m.toFixed(1)}M` : $(m));
/** What it all costs to keep, this year and next, and how much of your money that is. */
function bill(g: State): string {
  const all = [...g.fleet, ...g.guard];
  if (!all.length) return '';
  const sum = (s: State) => [...s.fleet, ...s.guard].reduce((t, b) => t + M.running(s, b), 0),
    older = (by: number) => (b: M.Batch) => ({ ...b, used: (b.used ?? 0) + by }),
    now = sum(g),
    then = sum({ ...g, year: g.year + 1, fleet: g.fleet.map(older(1)), guard: g.guard.map(older(M.WEAR.guard)) }),
    new_ = g.order ? (g.order * M.batch(g, g.plane, 1).keep) / 1e6 : 0,
    share = Math.round((100 * now) / Math.max(1, M.cash(g) + now));
  return `<p class="bill">Keeping them flying costs <b>${cost(now)}</b> this year, or <b>${share}%</b> of your money. Next year the same planes will cost <b class="${then > now + 0.05 ? 'bad' : ''}">${cost(then)}</b>${new_ ? `, and the ${n0(g.order)} you’re buying another <b>${cost(new_)}</b>` : ''}.</p>`;
}
/** What age has done to one version, and what the depot could do about it. */
function age(g: State, b: M.Batch): string {
  const [, r] = M.guess(g),
    v = M.titled(b),
    out = M.outrun(b, r),
    soon = out ? 0 : M.outrun(b, M.guessAt(g, g.year + 1)[1]),
    n = M.worn(b),
    job = b.guard || g.refit ? null : M.overhaul(g, v),
    left = Math.round(M.fitNow(b) * 100),
    says: string[] = [];
  if (out)
    says.push(
      `<span class="bad">Too slow to fight ${out >= 1 ? 'any' : `${Math.round(out * 100)}%`} of their fighters. Those it meets shoot it down.</span>`,
    );
  else if (soon) says.push('<span class="bad">May be too slow to fight their newest plane next year.</span>');
  if (n)
    says.push(
      `<span class="bad">Worn out: ${left} in 100 can fly, not ${Math.round(b.ready * 100)}, and upkeep is ${Math.round(M.WEAR.keep * n * 100)}% more.${job ? ` The depot could overhaul them for $${job.cost}M.` : ''}</span>`,
    );
  return `${says.length ? `<br><span class="fact">${says.join(' ')}</span>` : ''}`;
}
export function fleet(g: State): string {
  const [ra, rb] = M.guess(g),
    sets = M.sets(g),
    fights = sets.flatMap((n) => [ra, rb].map((r) => M.fight(g, n, r, true)));
  const row = (b: M.Batch) => {
    const name = M.titled(b) + (b.guard ? ' (Guard)' : ''),
      mine = fights.map((f) => f.rows.filter((x) => x.name === name)).filter((x) => x.length);
    const xs = mine.map((q) => ({
        worth: q.reduce((t, x) => t + x.worth, 0),
        n: q.reduce((t, x) => t + x.n, 0),
        front: q.reduce((t, x) => t + x.front, 0),
        duel: Math.min(...q.filter((x) => x.front > 0).map((x) => x.duel), 99),
      })),
      goes =
        (M.isWar(g) || M.sworn(g).length) && mine.length
          ? `${mine
              .at(-1)!
              .map((x) => `${x.n} to ${GOES[x.kind]}`)
              .join(', ')}. `
          : '',
      v = xs.map((x) => x.worth / x.n),
      a = Math.min(...v).toFixed(1),
      z = Math.max(...v).toFixed(1);
    const front = Math.max(0, ...xs.map((x) => x.front)),
      trap = xs.some((x) => x.front > 0 && x.duel < M.TRAP);
    const role = b.away
      ? `<b>At the depot until ${g.year + 1}</b>`
      : !xs.length
        ? 'Not in this one'
        : trap
          ? `<b class="bad">Death trap: up to ${front} at the front</b>`
          : front
            ? `${goes}Up to ${front} at the front`
            : `${goes}Second line, behind better planes`;
    return `<tr><td>${M.titled(b)}<br><span class="fact">${role}</span>${age(g, b)}</td><td>${b.n}</td><td>${xs.length ? (a === z ? a : `${a} to ${z}`) : '–'}</td><td><b class="${M.worn(b) ? 'bad' : ''}">${cost(M.running(g, b))}</b><br><span class="fact">$${n0((M.running(g, b) * 1e3) / b.n)}k each</span></td><td>${b.guard ? '' : `<button data-send="${M.titled(b)}" aria-expanded="${ui.sending === M.titled(b)}">Depot</button><button data-retire="${M.titled(b)}">Retire</button>`}</td></tr>${ui.sending === M.titled(b) && !b.guard ? `<tr class="open"><td colspan="5">${depot(g, b)}</td></tr>` : ''}${ui.retiring && ui.retiring.v === M.titled(b) && !b.guard ? `<tr class="open"><td colspan="5">${goodbye(g)}</td></tr>` : ''}`;
  };
  const table = (bs: M.Batch[]) =>
    `<table><tr><th>Version</th><th>Number</th><th>Each worth</th><th>Upkeep a year</th><th></th></tr>${bs.map(row).join('')}</table>`;
  const undos = ui.today
    .map((a, i) =>
      a.t === 'scrap' || a.t === 'guard'
        ? `<button class="undo" data-undo="${i}">Undo: ${a.t === 'scrap' ? 'don’t scrap' : 'keep'} the ${a.v}</button>`
        : '',
    )
    .join(' ');
  const undone = g.refit ? undoBtn('refit', 'Undo the depot’s job') : '';
  return `<section class="panel fleet"><h2>In service</h2>${bill(g)}${g.fleet.length ? `${table(g.fleet)}<p class="fact">Your best planes take the front line, one for each of theirs. The others stay behind them, where few are lost.</p>` : '<p>Nothing new. The crews are flying planes from the last war, and being polite about it.</p>'}${g.guard.length ? `<h3>With the Guard</h3>${table(g.guard)}<p class="fact">Half the upkeep. Two in three will be ready when the war comes, whatever they are by then.</p>` : ''}${undos}${undone}</section>`;
}
