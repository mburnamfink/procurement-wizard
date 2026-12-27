/** Mr. Lyle, who shows new players around. He only looks at the campaign and the page: nothing else knows he's here, and he never stops anybody doing anything.
 *  What he says is in lessons.ts. */
import { ui } from './state.ts';
import { md } from './parts.ts';
import { pixelPortrait } from './art.ts';
import { HOME, due, type Lesson } from './lessons.ts';
import type { State } from '../rules/types.ts';

const app = document.getElementById('app')!,
  KEY = 'procurement-wizard-lyle';
/** `on` is null until the player has chosen. */
const memory: { on: boolean | null; taught: Set<string> } = { on: null, taught: new Set() };
// Some browsers don't allow storage for a page opened from a file. Then he forgets between visits.
try {
  const m = JSON.parse(localStorage.getItem(KEY) ?? 'null') as { on: boolean; taught: string[] } | null;
  if (m) Object.assign(memory, { on: m.on, taught: new Set(m.taught) });
} catch {}
const save = () => {
  try {
    localStorage.setItem(KEY, JSON.stringify({ on: memory.on, taught: [...memory.taught] }));
  } catch {}
};
/** Whether this player has never decided about him. */
export const stranger = () => memory.on === null;
/** A new campaign, with him or without. Starting with him begins the lessons again. */
export function invite(yes: boolean): void {
  memory.on = yes;
  if (yes) memory.taught.clear();
  save();
}
/** The lesson showing, and how often its button had been used when it came up. */
let now: { l: Lesson; used: number } | null = null;
const used = (l: Lesson) => {
  const t = l.at && 'act' in l.at ? l.at.act : null;
  return t ? [...ui.log, ...ui.today].filter((a) => a.t === t).length : 0;
};
const finish = (l: Lesson) => {
  memory.taught.add(l.id);
  save();
};
const seen = (e: Element) => e.getClientRects().length > 0,
  all = (sel: string) => [...app.querySelectorAll<HTMLElement>(sel)].filter(seen);
/** What to point at: the thing itself, or the tab it's on, or nothing. `here` is false if the player has to open a tab first. */
function find(l: Lesson): { els: HTMLElement[]; here: boolean } {
  const p = l.at;
  if (!p) return { els: [], here: true };
  const tab = 'tab' in p ? p.tab : HOME['act' in p ? p.act : p.see];
  const els = 'tab' in p ? [] : 'act' in p ? all(`[data-act*='"t":"${p.act}"']:not([disabled])`) : all(`[data-see~="${p.see}"]`);
  if (els.length || !tab || ('tab' in p && ui.tab === tab)) return { els, here: true };
  return { els: all(`.tabs [data-tab="${tab}"]`), here: false };
}
/** One box for a few buttons, or for whatever holds them if there are many. */
function boxes(els: HTMLElement[]): HTMLElement[] {
  if (els.length < 4) return els;
  let up = els[0]!;
  while (!els.every((e) => up.contains(e))) up = up.parentElement!;
  return [up];
}
const layer = document.createElement('div');
layer.className = 'pointing';
layer.setAttribute('aria-hidden', 'true');
document.body.append(layer);
/** Says he's still up there, once the page has been scrolled past him. */
const call = document.createElement('button');
call.className = 'lyle-call';
call.dataset.lyle = 'up';
call.textContent = '▲ Mr. Lyle';
call.hidden = true;
document.body.append(call);
/** Draws around what he's pointing at. The boxes lie over the page, so they can't move anything on it. */
function place(): void {
  const els = now && memory.on ? boxes(find(now.l).els) : [],
    bar = app.querySelector('.gobar'),
    floor = bar?.getBoundingClientRect().top ?? innerHeight;
  call.hidden = !now || (app.querySelector('.lyle')?.getBoundingClientRect().bottom ?? 1) > 0;
  let arrow = false;
  layer.innerHTML = els
    .map((e) => {
      const r = e.getBoundingClientRect(),
        low = bar?.contains(e) ? innerHeight : floor,
        top = Math.max(r.top - 4, -8),
        end = Math.min(r.bottom + 4, low);
      if (end - top < 12) return '';
      const box = `<i class="around" style="left:${r.left - 4}px;top:${top}px;width:${r.width + 8}px;height:${end - top}px"></i>`;
      if (arrow) return box;
      arrow = true;
      const x = r.left + Math.min(r.width / 2, 60);
      return `${box}<i class="arrow ${top > 34 ? '' : 'up'}" style="left:${x}px;top:${top > 34 ? top - 30 : end + 4}px"></i>`;
    })
    .join('');
}
const card = (l: Lesson, g: State) => {
  const { els } = find(l);
  return `<aside class="lyle" data-lesson="${l.id}" role="status" aria-label="Mr. Lyle"><div class="face">${pixelPortrait('lyle', false)}</div><div class="words"><p class="who">Mr. Lyle, who’s showing you around</p><p class="say">${md(typeof l.say === 'string' ? l.say : l.say(g))}</p><p>${md(l.fact(g))}</p></div><div class="acts">${els.length ? '<button data-lyle="show">Show me</button>' : ''}<button data-lyle="next">Got it</button><button class="undo" data-lyle="away">Send him away</button></div></aside>`;
};
/** Called after the page is drawn. */
export function guide(): void {
  const g = ui.state;
  if (now && (!g || !now.l.when(g, memory.taught) || used(now.l) > now.used)) {
    if (g) finish(now.l);
    now = null;
  }
  const l = g && g.phase !== 'end' && memory.on ? due(g, memory.taught) : undefined;
  if (l !== now?.l) now = l ? { l, used: used(l) } : null;
  if (now) app.insertAdjacentHTML('afterbegin', card(now.l, g!));
  else if (g && g.phase === 'desk' && ui.tab === 'door')
    app.querySelector('main')?.insertAdjacentHTML('beforeend', '<p class="recall"><button data-lyle="back">Ask Mr. Lyle</button></p>');
  place();
}
document.addEventListener('click', (e) => {
  const what = (e.target as Element).closest<HTMLElement>('[data-lyle]')?.dataset.lyle;
  if (!what) return;
  const redraw = () => dispatchEvent(new Event('redraw'));
  if (what === 'show' && now) {
    const f = find(now.l);
    // Opening the tab draws the page again, and then the thing itself is there.
    if (!f.here) f.els[0]?.click();
    const el = boxes(find(now.l).els)[0];
    el?.scrollIntoView({ block: el.offsetHeight > innerHeight / 2 ? 'start' : 'center' });
    place();
  } else if (what === 'up') scrollTo(0, 0);
  else if (what === 'next' && now) {
    finish(now.l);
    now = null;
    redraw();
  } else if (what === 'away') {
    memory.on = false;
    now = null;
    save();
    redraw();
  } else if (what === 'back') {
    // Whatever's true now can be told again.
    memory.on = true;
    const g = ui.state!;
    for (let l = due(g, new Set()), told = new Set<string>(); l; told.add(l.id), l = due(g, told)) memory.taught.delete(l.id);
    save();
    redraw();
    scrollTo(0, 0);
  }
});
addEventListener('scroll', place, { passive: true });
addEventListener('resize', place);
app.addEventListener('input', () => requestAnimationFrame(place));
app.addEventListener('toggle', place, true);
