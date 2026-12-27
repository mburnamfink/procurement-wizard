/** The first tab: whoever has come to see you. */
import { $, about, btn, costs, feature, less, md, slices, undoBtn, useful } from '../parts.ts';
import { pixelPortrait } from '../art.ts';
import type { State } from '../../rules/types.ts';
import * as M from '../../rules/model.ts';

/** Another service wants one of your fights. Each answer shows what it does to this year's forecast and to everything after. */
function poacher(g: State): string {
  const k = g.poacher!,
    p = M.POACHERS[k]!,
    a = g.stance[k],
    war = M.isWar(g),
    open = a ? { ...g, stance: { ...g.stance, [k]: undefined } } : g,
    coming = M.maybe(open),
    due = coming.includes(k),
    // What would come if they took it, when it was the only thing coming.
    swap = M.maybe({ ...open, stance: { ...open.stance, [k]: 'assist' } })[0]!,
    fight = `a ${M.NOUN[k]}`;
  const row = (how: M.Stance, name: string, what: string) => {
    const x = M.act(g, { t: 'poach', a: how }),
      o = M.outlook(x),
      was = M.outlook(g),
      n = x.slices - g.slices,
      grant = how === 'sabotage' ? Math.round(M.congress(x) * M.GRANT) : 0,
      lost = how === 'assist' ? 1 : 0;
    const cell = (l: string, b: string, cls = '') => `<span class="cell"><i>${l}</i><b class="${cls}">${b}</b></span>`,
      money = M.cash(x) - M.cash(g);
    return btn(
      { t: 'poach', a: how },
      `<span class="line"><b>${name}</b></span><span class="cells n3 offer">${cell('Slices', n ? `${n > 0 ? '+' : '−'}${Math.abs(n)}` : lost ? '−1' : '0', n > 0 ? 'good' : n < 0 ? 'bad' : '')}${cell('Money', `${money > 0 ? '+' : ''}${$(money)} a year`, money > 0 ? 'good' : money < 0 ? 'bad' : '')}${cell(war ? 'The war' : 'Next crisis', o.sent === was.sent ? 'no bigger' : `${was.sent} → ${o.sent}`, o.sent > was.sent ? 'bad' : o.sent < was.sent ? 'good' : '')}</span><span class="what">${what}${grant && g.slices >= M.top(g) ? ' <span class="fact">You have every slice there is, so you only get the money.</span>' : ''}</span>`,
      'feature',
    );
  };
  const never = `<b>You’ll never have to win ${fight} again</b>, and that slice is gone for good.${!due ? (M.halves(open).includes(k) ? ' <b>It’s already half of the war</b>, so that half won’t happen, and half of the planes in it go to the other half.' : ' It isn’t what’s coming next.') : coming.length === 1 ? ` It was all that was coming, so ${war ? 'the war' : 'the next one'} will be fought ${M.NEED[swap].where} instead.` : war ? ' Half of the war disappears, and half of the planes in it go to the other half.' : ` So the next one will be fought ${M.NEED[coming.find((n) => n !== k)!].where}. Hold that, and the Rival has nothing left to try for that half of the war.`}`;
  const always = `You get a slice and their money. In return, <b>${fight} ${due ? (war ? 'is still coming, and gets bigger' : coming.length === 1 ? 'is still coming, and gets a quarter bigger. After that, one comes with everything' : 'is a quarter bigger if it comes, and comes anyway if it doesn’t') : 'comes with every crisis, and with the war'}</b>. Lose it, and you’ve lost.`;
  return `<section class="panel"><h2>${p.offer}</h2><div class="visitor ${a ? 'done' : ''}"><div class="face">${pixelPortrait(p.who, !!a)}</div><div><h3>${p.by}</h3><p class="say">${md(p.say)}</p>
    ${a ? `<p class="reply">${p[a]}</p>${undoBtn('poach')}` : `<div class="rowbtns">${row('assist', `Help them: ${p.gives}`, never)}${row('let', 'Leave them alone', 'Nothing changes. They do what they do, and so do you.')}${row('sabotage', `Undercut them: “${p.boast}”`, always)}</div>`}</div></div></section>`;
}
export function visitor(g: State): string {
  if (g.poacher) return poacher(g);
  if (!g.visitor) return '<section class="panel"><h2>A visitor</h2><p>Nobody. You check the corridor twice.</p></section>';
  if (g.visitor === 'contest') return contest(g);
  const v = M.item(g.visitor),
    a = g.answer,
    d = M.drawing(g);
  return `<section class="panel"><h2>A visitor</h2><div class="visitor ${a ? 'done' : ''}"><div class="face">${pixelPortrait(v.who, !!a)}</div><div><h3>${v.by}</h3><p class="say">${md(v.say)}</p>
    ${
      a
        ? `<p class="reply">${md(a === 'fit' ? (g.card.filter((c) => c.key === `fit:${v.id}`).at(-1)?.text ?? 'It’s there already. They go to look at it anyway.') : a === 'later' ? v.later : v.no)}</p>${undoBtn('answer')}`
        : `<p><b>Wants: ${v.name[0]!.toLowerCase() === '2' ? v.name : v.name.replace(/^[A-Z](?=[a-z ])/, (c) => c.toLowerCase())} on the ${d.name}.</b> ${about(v.id)}.${useful(g, v.id)}</p><div class="rowbtns">
      ${M.aboard(d, v.id) ? btn({ t: 'answer', a: 'fit' }, `<span>Tell them ${d.items.includes(v.id) ? 'it’s already aboard' : 'it already has something better'}</span><span class="fact good">Costs nothing. +${slices(v.likes ?? 1)}</span>`) : feature(g, { t: 'answer', a: 'fit' }, 'Fit it', '')}
      ${M.aboard(d, v.id) ? '' : btn({ t: 'answer', a: 'later' }, `<span>“It’ll be in the next version”</span><span class="fact">A study: <b class="bad">$${M.studies(g, 1) - M.studies(g)}M a year</b>, from now until it’s aboard. If it isn’t by ${g.year + 3}: −3 slices, or ${less(g, 3)}</span>`)}
      ${btn({ t: 'answer', a: 'no' }, `<span>Say no</span><span class="fact">${costs(g, 1)}</span>`)}</div>`
    }</div></div></section>`;
}
/** Who's been promised what. Red in the last year there is to keep it. */
export function owed(g: State): string {
  const last = (o: { due: number }) => o.due <= g.year + 1,
    xs = [...g.owed].sort((a, b) => a.due - b.due);
  return `<div class="owed ${xs.some(last) ? 'late' : ''}" data-see="promises"><h3>Promised <span class="fact">${xs.length ? `studies cost $${M.studies(g)}M a year` : ''}</span></h3>${
    xs.length
      ? `<ul>${xs
          .map((o) => {
            const it = M.item(o.id);
            return `<li class="${last(o) ? 'bad' : ''}"><b>${it.name}</b> to ${it.by}<span class="when">${last(o) ? 'this year, or else' : `by ${o.due}`}</span></li>`;
          })
          .join('')}</ul><p class="fact">Fit it before then, or lose 3 slices for each.</p>`
      : '<p class="fact">Nothing, to anybody. It won’t last.</p>'
  }</div>`;
}
/** Range against climb: each General wants the other's plane to lose. */
function contest(g: State): string {
  const a = g.answer,
    d = M.drawing(g);
  const row = (id: 'legs' | 'climb', label: string) => feature(g, { t: 'answer', a: id }, label, `${about(id)}.`);
  return `<section class="panel"><h2>Two visitors, both at once</h2><div class="visitor ${a ? 'done' : ''}"><div class="face">${pixelPortrait('oakes', !!a)}${a ? '' : pixelPortrait('thackeray', false)}</div><div><h3>Gen. Oakes and Gen. Thackeray</h3><p class="say">“It should go <em>further</em>,” says General Oakes. “It should go <em>up</em>,” says General Thackeray. They’ve arranged a contest, for Saturday. There’s a cup. Each has already had his name put on it.</p>
    ${a ? `<p class="reply">${a === 'legs' ? 'General Oakes wins the cup. General Thackeray says it’s a long way to go for a cup.' : a === 'climb' ? 'General Thackeray wins the cup. General Oakes says it came down again awfully soon.' : 'You cancel Saturday. They leave together, which is worse.'}</p>${undoBtn('answer')}` : `<p><b>The ${d.name} can be built to win one of them.</b></p><div class="rowbtns">${row('legs', 'Build it for range')}${row('climb', 'Build it for climb')}${btn({ t: 'answer', a: 'no' }, `<span>Cancel the contest</span><span class="fact">${costs(g, 1)}</span>`)}</div>`}</div></div></section>`;
}
