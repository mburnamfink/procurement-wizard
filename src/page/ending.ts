/** The last page: the war, what became of you, the inquiry, and every plane's history. */
import { ui } from './state.ts';
import { $, chart, draw, md, n0, pips } from './parts.ts';
import { because, fightTable } from './news.ts';
import type { State } from '../rules/types.ts';
import * as M from '../rules/model.ts';
import type { Lessons, Result } from '../inquiry.ts';

const ended = (r: Result) =>
  r.country === 'NO VERDICT'
    ? '<b>Removed before the war</b>'
    : `<b>${r.country[0]}${r.country.slice(1).toLowerCase()}</b>, worth ${r.total} of their ${r.sent}`;
/** The report of the inquiry. There are no dice, so the same campaign can be run again with one thing changed. */
export function studied(): string {
  const l = ui.lesson,
    head = '<p class="stamp">Report of the inquiry</p>';
  if (!l)
    return `${head}<h2>Findings</h2><p class="fact" role="status">The inquiry is running your campaign again, with one thing different each time…</p>`;
  const won = l.base.country === 'VICTORY',
    cap = (x: string) => x[0]!.toUpperCase() + x.slice(1);
  const finding = (x: Lessons['best'][0], i: number) =>
    `<li><h3>${i + 1}. If ${x.text}</h3>${x.why ? `<p>${x.why}</p>` : ''}<p class="then">${ended(x.r)}</p></li>`;
  const list = won ? l.worst : l.best,
    last = l.together.at(-1);
  const dear = l.spent.filter((x) => x.cost > 5),
    rate = (x: (typeof dear)[0]) => (x.worth / x.cost) * 10,
    order = [...dear].sort((a, b) => rate(b) - rate(a));
  return `${head}<h2>${won ? 'How it nearly went wrong' : 'What it would have taken'}</h2><p class="fact">Finished eleven years later, and delivered to the wrong building. Yours: ${ended(l.base)}.</p>
    ${list.length ? `<ol class="findings">${list.map(finding).join('')}</ol>` : `<p>${won ? 'No single change would have lost it. Nobody will ever believe you.' : 'No single decision would have made much difference. It took all of them.'}</p>`}
    ${last && l.together.length > 1 ? `<h3>${last.r.country === 'VICTORY' ? 'All it would have taken to win' : 'All of these together'}</h3><ol class="steps">${l.together.map((x) => `<li>${cap(x.text)}: ${ended(x.r)}.</li>`).join('')}</ol><p class="fact">Each one is added to those above it.</p>` : ''}
    ${dear.length > 1 ? `<h3>What the money bought</h3><table><tr><th></th><th>Bought</th><th>Cost</th><th>Worth in the war</th><th>For every $10M</th></tr>${dear.map((x) => `<tr><td>${x.name}</td><td>${n0(x.bought)}</td><td>${$(x.cost)}</td><td>${n0(x.worth)}</td><td><b>${rate(x).toFixed(1)}</b></td></tr>`).join('')}</table><p class="fact">${rate(order[0]!) >= rate(order.at(-1)!) * 1.5 ? `In this war, a dollar of ${order[0]!.name} did ${(rate(order[0]!) / Math.max(0.1, rate(order.at(-1)!))).toFixed(1)} times as much as a dollar of ${order.at(-1)!.name}. ` : ''}Older planes also fought the crises, and lost some there.</p>` : ''}
    <h3>Could it have been won?</h3><p>${l.wins ? `The inquiry tried ${l.tried} simple plans, knowing what kind of war was coming. <b>${l.wins}</b> of them won it.` : `The inquiry tried ${l.tried} simple plans, knowing what kind of war was coming. <b>None of them won it.</b> ${won ? 'It has asked how you did.' : 'It would like that noted, in your defense.'}`}</p>`;
}
export function ending(g: State): string {
  const e = g.end!,
    names = [...new Set(g.card.map((c) => c.name))],
    cur = [...g.old, g.plane, ...(g.next ? [g.next] : [])];
  return `<main class="intro">${g.news.length ? `<section class="sheetbox news">${g.news.map((n) => `<article><h3>${n.head}</h3><p>${md(n.body)}</p></article>`).join('')}</section>` : ''}<section class="sheetbox"><p class="stamp">${g.year}</p><div class="two"><div><p class="stamp">The country</p><h1>${e.country}</h1><p>${e.line}</p></div><div><p class="stamp">You</p><h1>${e.you}</h1><p>${pips(g.slices, 10)} <b>${g.slices} of 10 slices</b></p><p>${e.youLine}</p></div></div>
    ${M.isWar(g) && g.report && e.country !== 'NO VERDICT' ? `<h2>Why</h2>${because(g)}${fightTable(g)}<p class="fact">Match them, and it’s a victory. Manage half, and it’s a costly stalemate. Below that, it’s a humiliating defeat.</p><p class="fact">You finished with ${g.slices} of the 10 slices${g.owed.length ? `, after ${g.owed.length} promise${g.owed.length > 1 ? 's' : ''} you hadn’t kept` : ''}. That’s the size of your empire. It and the war decided what became of you.</p>` : ''}</section>
    <section class="sheetbox" id="lessons">${studied()}</section>
    <section class="sheetbox card">${chart(g)}${names
      .map((n) => {
        const d = cur.find((c) => c.name === n);
        return `<h2>${n.toUpperCase()}</h2>${d ? `<div class="bloat">${draw(d)}</div>` : ''}<ul>${g.card
          .filter((c) => c.name === n)
          .map((c) => `<li><b>${c.year}</b> ${c.text}</li>`)
          .join('')}</ul>`;
      })
      .join('')}
    <div class="acts"><button class="main big" data-new>Again</button><button data-copy>${ui.copied ? 'Copied' : 'Copy the log'}</button></div></section></main>`;
}
