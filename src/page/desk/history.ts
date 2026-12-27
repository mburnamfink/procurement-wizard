/** What has happened so far: the crises, what they've made of the war, and what's been invented. */
import { $, chart, n0 } from '../parts.ts';
import type { State } from '../../rules/types.ts';
import * as M from '../../rules/model.ts';

const HOW = {
  held: ['good', 'You held it'],
  beaten: ['bad', 'You were beaten'],
  absent: ['bad', 'You had nothing there'],
} as const;
const cap = (t: string) => t[0]!.toUpperCase() + t.slice(1);

/** The two crises and the war, in order. What isn't known yet says so. */
function road(g: State): string {
  const given = (k: M.Need) => M.gone(g).includes(k);
  const past = g.fought.map((f, i) => {
    const [cls, how] = HOW[f.how];
    return `<li class="${cls}"><p class="when">${f.year}</p><h3>${cap(M.NOUN[f.kind])}</h3><p>Over ${f.place}. Whitlock said ${f.said.map((k) => `a ${M.NOUN[k]}`).join(' or ')}.</p>
      <p><b class="${cls}">${how}.</b> Yours were worth ${n0(f.worth)} of their ${n0(f.sent)}. You shot down ${f.shot} and lost ${f.lost}.</p>
      <p class="then">${given(f.half) ? `That left the Rival with nothing to try, so ${i ? 'this' : 'that'} half of the war won’t happen.` : f.how === 'held' ? `So the Rival will try a <b>${M.NOUN[f.half]}</b> in the war.` : `So the Rival will do it again in the war: a <b>${M.NOUN[f.half]}</b>.`}</p></li>`;
  });
  const next = ['The first crisis', 'The second crisis'].slice(g.past).map((name, i) =>
    i
      ? `<li class="wait"><p class="when">Later</p><h3>${name}</h3><p>Nobody knows what it will be. It decides the other half of the war.</p></li>`
      : `<li class="wait"><p class="when">${M.odds(g)}% this year</p><h3>${name}</h3><p>Whitlock says ${M.maybe(g)
          .map((k) => `a <b>${M.NOUN[k]}</b>`)
          .join(
            ' or ',
          )}.</p><p class="then">Lose it, and half of the war will be the same again. Hold it, and the Rival tries the other idea.</p></li>`,
  );
  const known = M.isWar(g) ? M.maybe(g) : M.halves(g),
    open = 2 - g.past,
    sworn = M.sworn(g).filter((k) => !known.includes(k));
  const war = [
    ...known.map((k) => `<b>${cap(M.NOUN[k])}</b>: ${M.NEED[k].ask}`),
    ...sworn.map((k) => `<b>${cap(M.NOUN[k])}</b>, because you said you’d handle it: ${M.NEED[k].ask}`),
    ...Array.from({ length: open }, () => 'Not decided yet'),
  ];
  return `<ol class="road">${past.join('')}${next.join('')}<li class="war"><p class="when">${M.isWar(g) ? `${M.odds(g)}% this year` : 'After that'}</p><h3>The war</h3><ul>${war.map((x) => `<li>${x}</li>`).join('')}</ul>${war.length > 1 ? '<p class="then">All at once, and you have to win every part.</p>' : ''}</li></ol>`;
}
/** How far each kind of technology has come, measured on a plain light plane begun this year. */
function progress(g: State): string {
  const was = M.blank(M.FIRST, false),
    now = M.blank(g.year, false, M.techAt(g.breaks, g.year)),
    up = (a: number, b: number) => Math.round((b / a - 1) * 100),
    less = Math.round((1 - M.shrunk({ gadgetry: M.gadgetryAt(g) }, 'cannon')) * 100);
  const cell = (name: string, n: number, sign: string, what: string) =>
    `<div><span>${name}</span><b>${n ? sign : ''}${n}%</b><span>${what}</span></div>`;
  return `<h3>Since ${M.FIRST}</h3><div class="stats">${cell('Engines', up(was.thrust, now.thrust), '+', 'thrust')}${cell('Wings', up(M.stats(was).speed, M.stats(now).speed), '+', 'speed')}${cell('Gadgets', less, '−', 'weight, price and repairs')}${cell('Planes', up(M.price(was), M.price(now)), '+', 'price')}</div>
    <p class="fact">For a plain light plane begun now. The ${M.drawing(g).name} was begun in ${M.drawing(g).begun}, and has that year’s.</p>`;
}
function inventions(g: State): string {
  const d = M.drawing(g),
    breaks = M.BREAKS.flatMap((b, i) => (g.breaks[i]! <= g.year ? [{ year: g.breaks[i]!, b, due: g.due[i]! }] : [])),
    items = M.ITEMS.filter((i) => !i.contest && M.since(g, i.id) <= g.year),
    years = [...new Set(items.map((i) => M.since(g, i.id)))].sort((a, b) => b - a);
  const tag = (i: M.Item) =>
    `<li class="${d.items.includes(i.id) ? 'on' : ''}">${i.name}${M.since(g, i.id) < i.from ? ' <span class="good">early</span>' : ''}</li>`;
  return `<h3>Breakthroughs</h3>${
    breaks.length
      ? `<ul class="found">${breaks.map((x) => `<li><b>${x.year}</b> ${cap(x.b.name)}${x.due > x.year ? `, ${x.due - x.year > 1 ? `${x.due - x.year} years` : 'a year'} early, thanks to your research` : ''}. ${d.begun >= x.year ? `The ${d.name} has it.` : `The ${d.name} is too old to have it.`}</li>`).join('')}</ul>`
      : '<p>None yet.</p>'
  }
    <h3>Gadgets so far <span class="fact">marked if they’re on the ${d.name}</span></h3><dl class="kit">${years
      .map(
        (y) =>
          `<dt>${y}</dt><dd><ul>${items
            .filter((i) => M.since(g, i.id) === y)
            .map(tag)
            .join('')}</ul></dd>`,
      )
      .join('')}</dl>`;
}
function services(g: State): string {
  const met = (Object.keys(g.stance) as M.Need[]).map((k) => {
    const p = M.POACHERS[k],
      a = g.stance[k]!,
      name = cap(p.name);
    return `<li><b>${name}</b>: ${a === 'assist' ? `you helped, so you’ll never have to win a ${M.NOUN[k]}` : a === 'sabotage' ? `you undercut them, so a ${M.NOUN[k]} comes with everything. It brings in ${$(M.congress(g) * M.GRANT)} a year` : 'you left them alone'}.</li>`;
  });
  return met.length ? `<h3>Other services</h3><ul class="found">${met.join('')}</ul>` : '';
}
export function history(g: State): string {
  return `<section class="panel history"><h2>The road to the war</h2>${road(g)}${services(g)}</section><section class="panel history"><h2>What’s been invented</h2>${progress(g)}${inventions(g)}</section>${g.trail.length > 1 ? `<section class="panel"><h2>The plane on sale</h2>${chart(g)}</section>` : ''}`;
}
