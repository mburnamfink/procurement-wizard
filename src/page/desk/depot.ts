/** What the depot can do to planes you already have. It opens under one version on the In service tab. */
import { ui } from '../state.ts';
import { SHORT, about, btn, fold, n0, span } from '../parts.ts';
import type { Act, State } from '../../rules/types.ts';
import * as M from '../../rules/model.ts';

type Job = ReturnType<typeof M.refits>[0];
const act = (x: Job, v?: string): Act => ({ t: 'refit', id: x.id, ...(v ? { v } : {}) });
/** One job: what your whole fleet would be worth when they're back, and what it costs. */
function job(g: State, x: Job, v?: string): string {
  const a = act(x, v),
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
  if (x.id === 'overhaul') {
    const old = g.fleet.find((b) => M.titled(b) === v)!,
      saves = M.keeping(old) - M.keeping({ ...old, used: 0 });
    nums.push(cell('Upkeep a year', `−$${saves.toFixed(1)}M`, 'good'));
  }
  const [name, what] =
      x.id === 'engine'
        ? ['A new engine', 'More thrust, and more weight.']
        : x.id === 'overhaul'
          ? ['Overhaul', 'As good as new: more of them fly, and they cost less to keep. No faster.']
          : [M.item(x.id).name, `${about(x.id)}.`],
    owes = g.owed.find((o) => o.id === x.id);
  return btn(
    a,
    `<span class="line"><b>${name}</b>${owes ? `<span class="to">Promised to ${M.item(x.id).by} by ${owes.due}</span>` : ''}</span><span class="cells jobs n${no ? 1 : nums.length + 1}">${no ? '' : nums.join('')}${cell('Cost', `$${x.cost}M`)}</span><span class="what">${what} <span class="fact">${[v ? '' : `On ${x.n} planes`, no ?? ''].filter(Boolean).join('. ')}</span></span>`,
    'feature',
  );
}
/** Why there's nothing but an overhaul to offer. */
function why(g: State, b: M.Batch): string {
  const old = M.WEAR.from + 1 - Math.floor(b.used ?? 0),
    later = M.worn(b) ? '' : ` It can overhaul them once they wear out, from <b>${g.year + Math.max(1, old)}</b>.`;
  if (b.early) return `Nobody will ever finish these.${later}`;
  if (b.name !== g.plane.name)
    return `The depot only fits new things to the ${g.plane.name}. Nobody remembers how the ${b.name} goes together.${later}`;
  if (!M.depot(g))
    return `Your engineers are still changing the ${b.name}, on its own tab. The depot can fit things to the ones you’ve got once the line closes, or once you start the next plane.${later}`;
  return `There’s nothing left to fit to these.${later}`;
}
export function depot(g: State, b: M.Batch): string {
  const name = M.titled(b),
    kinds = g.fleet.filter((x) => x.name === g.plane.name && !x.early),
    many = kinds.length > 1 && kinds.includes(b) && M.refits(g).length > 0,
    v = many && ui.every ? undefined : name,
    going = v ? [b] : kinds,
    n = going.reduce((t, x) => t + x.n, 0),
    old = M.overhaul(g, name),
    fits = M.refits(g, v),
    all = [...(old && v ? [old] : []), ...fits];
  const close = '<div class="acts"><button data-send="">Close</button></div>';
  if (g.refit)
    return `<div class="goodbye depot"><h3>The depot is busy until ${g.year + 1}</h3><p>It does one job a year.</p>${close}</div>`;
  const now = M.outlook(g),
    gone = M.outlook({ ...g, fleet: g.fleet.map((x) => (going.includes(x) ? { ...x, away: true } : x)) });
  const helps = (x: Job) => {
    if (M.refuse(g, act(x, v))) return false;
    const q = M.outlook(M.returned(M.act(g, act(x, v))));
    return x.id === 'overhaul' || q.lo > now.lo || q.hi > now.hi || g.owed.some((o) => o.id === x.id);
  };
  const can = all.filter(helps),
    rest = all.filter((x) => !can.includes(x)),
    list = (xs: Job[]) => `<div class="rowbtns">${xs.map((x) => job(g, x, v)).join('')}</div>`;
  return `<div class="goodbye depot"><h3>The ${v ?? `${g.plane.name}s`} at the depot <span class="fact">One job a year</span></h3>
    ${many ? `<div class="acts send" role="group" aria-label="Which ones to send"><button data-every="" class="${v ? 'picked' : ''}">Only the ${name}s</button><button data-every="1" class="${v ? '' : 'picked'}">Every ${g.plane.name}</button></div>` : ''}
    ${all.length ? `<p class="away">These <b>${n0(n)}</b> would be away until ${g.year + 1}. If a fight comes this year (<b>${M.odds(g)}%</b>), what’s left would be worth <b class="bad">${span(gone.lo, gone.hi)}</b> of ${gone.sent}, not ${span(now.lo, now.hi)}.</p>` : ''}
    ${fits.length ? '' : `<p>${why(g, b)}</p>`}${can.length ? `<p class="fact">Numbers are what your whole fleet would be worth when they’re back.</p>${list(can)}` : ''}${rest.length ? (can.length ? fold('jobs', 'Jobs that wouldn’t help, or that you can’t afford', list(rest)) : `<p class="fact">None of these would help, or you can’t afford them.</p>${list(rest)}`) : ''}${close}</div>`;
}
