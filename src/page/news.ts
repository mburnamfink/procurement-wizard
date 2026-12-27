/** The papers, and how a fight went. */
import { GOES, SHORT, btn, md, n0 } from './parts.ts';
import type { State } from '../rules/types.ts';
import * as M from '../rules/model.ts';

/** Why each of yours was worth so little, in one paragraph. */
export function because(g: State): string {
  const r = g.report!,
    e = M.foe(r.rival),
    sum = (f: (x: M.Row) => number) => r.rows.reduce((t, x) => t + f(x), 0),
    n = sum((x) => x.n),
    got = sum((x) => x.there),
    up = sum((x) => x.flying),
    worth = sum((x) => x.worth),
    air = r.need.some((n) => n !== 'small');
  if (!n || !got) return '<p>You had nothing there to fight with.</p>';
  const mean = (f: (x: M.Row) => number) => sum((x) => f(x) * x.there) / got,
    speed = mean((x) => x.speed),
    climb = mean((x) => x.climb),
    one = worth / got;
  const lost = [
    { by: 1 - up / n, t: `**Staying ready.** Only ${n0(up)} of your ${n0(n)} could fly. The rest were in the hangar.` },
    { by: up ? 1 - got / up : 0, t: `**Getting there.** Only ${n0(got)} of the ${n0(up)} that could fly reached the fight.` },
    { by: air ? 1 - (speed / e.speed) ** 2 : 0, t: `**Speed.** Yours averaged ${n0(speed)} mph against ${n0(e.speed)}. That took away` },
    {
      by: air ? 1 - (climb / e.climb) ** 0.4 : 0,
      t: `**Climb.** Yours averaged ${n0(climb)} feet a minute against ${n0(e.climb)}. That took away`,
    },
  ]
    .filter((x) => x.by > 0.1)
    .sort((a, b) => b.by - a.by)
    .slice(0, 2);
  const main = [...r.rows].sort((a, b) => b.n - a.n)[0]!.name.split(' ')[0]!,
    d = [...g.old, g.plane].find((x) => x.name === main),
    missed = d ? g.breaks.flatMap((y, i) => (y > d.begun && y <= g.year ? [`${M.BREAKS[i]!.name} arrived in ${y}`] : [])) : [];
  return `<p>You had <b>${n0(n)}</b> planes. Each one that got there was worth <b>${one.toFixed(2)}</b> of one of theirs${worth < r.sent ? `, so you’d have needed about <b>${n0((r.sent * n) / worth)}</b>` : ''}.</p>
    ${lost.length ? `<ul>${lost.map((x) => `<li>${md(x.t)}${x.t.endsWith('away') ? ` ${Math.round(x.by * 100)}% of what each was worth.` : ''}</li>`).join('')}</ul>` : ''}${d && missed.length && worth < r.sent ? `<p>Most of them were ${main}s, drawn in ${d.begun}. After that, ${missed.join(', and ')}. The ${main} never got ${missed.length > 1 ? 'them' : 'it'}.</p>` : ''}`;
}
/** Good planes in front keep the old ones alive. */
const behind = (r: M.Report) => {
  const back = r.rows.filter((x) => x.there && !x.front),
    n = back.reduce((t, x) => t + x.there, 0),
    dead = back.reduce((t, x) => t + x.lost, 0);
  return n
    ? ` The ${back.map((x) => x.name).join(' and the ')} stayed in the second line, behind better planes, and ${n - dead} of ${n} came home.`
    : '';
};
export function fightTable(g: State): string {
  const r = g.report;
  if (!r) return '';
  return `<table class="fight"><tr><th></th><th>Could fly</th><th>Got there</th><th>Speed, climb, gun</th><th>Each worth</th><th>In all</th><th>Lost</th><th>Shot down</th></tr>${r.rows.map((x) => `<tr><td>${x.name}${r.halves ? `<br><span class="fact">to ${GOES[x.kind]}</span>` : ''}</td><td>${x.flying} of ${x.n}</td><td>${x.there}${x.there ? `<br><span class="fact">${x.front === x.there ? 'all in front' : x.front ? `${x.front} in front` : 'second line'}</span>` : ''}</td><td>${x.speed} mph, ${n0(x.climb)} ft/min, ${x.gun}</td><td>${x.duel.toFixed(2)}</td><td><b>${n0(x.worth)}</b></td><td>${x.lost}</td><td>${x.shot}</td></tr>${x.why.length ? `<tr class="why"><td></td><td colspan="7">Only ${x.why.join('. Only ')}.</td></tr>` : ''}`).join('') || '<tr><td colspan="8">Nothing new.</td></tr>'}
    ${M.sends(r.rival, r.sent)
      .map((x) => {
        const e = M.RIVALS.find((y) => y.name === x.name)!;
        return `<tr><td>Their ${e.name}</td><td>${x.n}</td><td>${x.n}</td><td>${e.speed} mph, ${n0(e.climb)} ft/min, cannon</td><td>1.00</td><td><b>${x.n}</b></td><td></td><td></td></tr>`;
      })
      .join('')}</table>
    <p class="tally">You shot down <b>${r.shot}</b> of their ${r.sent}. They shot down <b>${r.lost}</b> of yours.${behind(r)}</p>
    ${r.halves ? `<ul>${r.halves.map((h) => `<li><b>${SHORT[h.kind]}:</b> they sent ${h.sent}, and yours were worth <b class="${h.worth >= h.sent ? 'good' : 'bad'}">${n0(h.worth)}</b>. ${h.worth >= h.sent ? 'You won it.' : h.worth >= h.sent * M.HALF ? 'You held some of it.' : 'You lost it.'}</li>`).join('')}</ul><p class="fact">Winning one fight by more than you need doesn’t help the others.</p>` : ''}
    <p>They sent <b>${r.sent}</b>. Yours were worth <b>${r.total}</b> of them${r.navy ? `, counting ${r.navy} from the Navy, who’ll mention it` : ''}.</p>`;
}
export function newsPage(g: State): string {
  const fought = g.quiet === 0 && g.past > 0 && g.crises[g.past - 1]!.year === g.year - 1;
  return `<section class="sheetbox news"><p class="stamp">${g.year - 1}</p>${g.news.map((n, i) => `<article class="${n.tone ?? ''}"><h${i ? 3 : 1}>${n.head}</h${i ? 3 : 1}><p>${md(n.body)}</p>${i === 0 && fought ? fightTable(g) : ''}</article>`).join('')}<div class="acts">${btn({ t: 'read' }, `On to ${g.year}`, 'main big')}</div></section>`;
}
