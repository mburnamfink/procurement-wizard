/** Puts the pages together, and listens for clicks. */
import './style.css';
import { type Tab, ui, unfolded } from './state.ts';
import { choice, start } from './start.ts';
import { $, n0, pips } from './parts.ts';
import { newsPage } from './news.ts';
import { ending, studied } from './ending.ts';
import { visitor } from './desk/visitor.ts';
import { research } from './desk/research.ts';
import { workshop } from './desk/plane.ts';
import { outlook, wanted } from './desk/outlook.ts';
import { clean } from './desk/next.ts';
import { choose, face, peek } from './desk/versus.ts';
import { history } from './desk/history.ts';
import { fleet } from './desk/fleet.ts';
import { goBar, injar, ledger, money } from './desk/buying.ts';
import type { Act, State } from '../rules/types.ts';
import * as M from '../rules/model.ts';
import { lessons } from '../inquiry.ts';
import { guide, invite } from './guide.ts';

const app = document.getElementById('app')!;
function go(a: Act): void {
  if (!ui.state) return;
  const no = M.refuse(ui.state, a);
  if (no) {
    ui.msg = no;
    render();
    return;
  }
  const next = M.act(ui.state, a);
  if (next === ui.state) return;
  if (a.t === 'order' || a.t === 'early' || a.t === 'save') ui.today = ui.today.filter((x) => x.t !== a.t);
  if (a.t === 'refit') ui.sending = null;
  if (a.t === 'scrap' || a.t === 'guard') {
    ui.retiring = null;
    ui.snub = [];
  }
  ui.today.push(a);
  ui.state = next;
  ui.msg = '';
  if (a.t === 'submit' || a.t === 'read') {
    ui.log.push(...ui.today);
    ui.today = [];
    ui.begin = ui.state;
    ui.retiring = null;
    ui.sending = null;
    ui.picks = null;
    ui.done = null;
    ui.pair = null;
    ui.long = false;
    ui.old = false;
    ui.tab = 'door';
  }
  if (ui.state.phase === 'end') study();
  render();
  if (a.t === 'submit' || a.t === 'read') scrollTo(0, 0);
}
const TOLD: Record<string, string> = {
  answer: 'your answer to the visitor',
  fix: 'this year’s fix',
  clean: 'the clean sheet',
  order: 'the order',
  choose: 'the choice of Lancer',
  poach: 'your answer to the other service',
  scrap: 'the scrapping',
  guard: 'the move to the Guard',
  refit: 'the depot’s job',
  early: 'the unfinished planes',
  research: 'the research',
  save: 'the saving',
};
/** Takes back one decision made this year, and anything that only made sense because of it. */
function undo(i: number): void {
  if (!ui.begin || !ui.today[i]) return;
  const rest = ui.today.filter((_, j) => j !== i),
    kept: Act[] = [],
    lost: string[] = [],
    gone = ui.today[i]!;
  let g = ui.begin;
  for (const a of rest) {
    const n = M.act(
      g,
      a.t === 'order'
        ? { ...a, n: Math.min(a.n, M.most(g)) }
        : a.t === 'early'
          ? { ...a, n: Math.min(a.n, M.mostEarly(g)) }
          : a.t === 'save'
            ? { ...a, n: Math.min(a.n, M.mostSave(g)) }
            : a,
    );
    if (n === g) lost.push(TOLD[a.t]!);
    else {
      g = n;
      kept.push(a.t === 'order' ? { ...a, n: g.order } : a.t === 'early' ? { ...a, n: g.ahead } : a.t === 'save' ? { ...a, n: g.save } : a);
    }
  }
  if (g.order < (ui.state?.order ?? 0) && gone.t !== 'order') lost.push(`${ui.state!.order - g.order} of the planes you were buying`);
  ui.state = g;
  ui.today = kept;
  ui.msg = lost.length ? `Undone. That also undid ${lost.join(' and ')}.` : '';
  render();
}
/** Works out what would have changed the ending, a little at a time. */
function study(): void {
  const mine = ++ui.game,
    work = lessons(ui.state!.seed, ui.log);
  ui.lesson = null;
  const step = () => {
    if (mine !== ui.game) return;
    const t = performance.now();
    while (performance.now() - t < 40) {
      const r = work.next();
      if (r.done) {
        ui.lesson = r.value;
        const el = document.getElementById('lessons');
        if (el) el.innerHTML = studied();
        return;
      }
    }
    setTimeout(step);
  };
  setTimeout(step);
}
function tabs(g: State): string {
  const closed = g.plane.built >= g.plane.plan,
    wait = M.waiting(g),
    n = g.fleet.reduce((q, b) => q + b.n, 0);
  const all: [Tab, string, string, boolean?][] = [
    [
      'door',
      g.visitor === 'contest' ? 'Visitors' : g.poacher ? 'Another service' : 'Visitor',
      wait ? 'Needs a decision' : g.visitor || g.poacher ? 'Answered' : 'Nobody',
      wait,
    ],
    ['plane', `The ${g.plane.name}`, closed ? 'Line closed' : g.next ? 'No more fixes' : g.fixed ? 'Fixed this year' : 'One fix to make'],
    ['next', g.next ? `The ${g.next.name}` : 'Next plane', g.next ? `Ready ${g.ready}` : 'Not started', closed && !g.next],
    ['lab', 'Research', g.lab ? 'Paid for' : M.rumors(g).length ? 'A rumor' : 'Quiet'],
    ['fleet', 'In service', `${n0(n)} planes${n ? `, ${$(M.upkeep(g))} a year` : ''}`],
    ['past', 'History', ['No crises yet', 'One crisis so far', 'Two crises so far'][g.past]!],
    ['buy', 'Buy planes', `${$(M.left(g))} left`],
  ];
  return all
    .map(
      ([id, name, sub, hot]) =>
        `<button role="tab" aria-selected="${ui.tab === id}" data-tab="${id}" data-top class="${ui.tab === id ? 'on' : ''} ${hot ? 'hot' : ''}"><b>${name}</b><span>${sub}</span></button>`,
    )
    .join('');
}
/** One line about the next plane, so that starting again isn't forgotten. */
function nextLine(g: State): string {
  const closed = g.plane.built >= g.plane.plan,
    r = M.rumors(g);
  const say = g.next
    ? `The <b>${g.next.name}</b> is being drawn, and will be ready in <b>${g.ready}</b>.`
    : `${closed ? `<b class="bad">The ${g.plane.name} line has closed, and nothing is being drawn.</b>` : 'Nothing is being drawn.'} Started now, a new plane would be ready in <b>${g.year + M.YEARS}</b>.`;
  return `<section class="panel nextline ${closed && !g.next ? 'alarmed' : ''}"><p>${say}${g.lab ? ` The ${M.PEOPLE[g.lab]} people have been paid.` : ''}${r.map((x) => ` <em>${x.rumor}</em> Something’s coming in <b>${x.sure ? g.year + 1 : `${g.year + 1} or ${g.year + 2}`}</b>.`).join('')}</p><button data-tab="next" data-top>${g.next ? `See the ${g.next.name}` : 'The next plane'}</button></section>`;
}
/** What's in the chosen tab. A phone hides this while the buying tab is open. */
function body(g: State, now: number): string {
  if (ui.tab === 'plane') return workshop(g);
  if (ui.tab === 'next') return clean(g);
  if (ui.tab === 'lab') return research(g);
  if (ui.tab === 'fleet') return fleet(g);
  if (ui.tab === 'past') return history(g);
  return `${g.quiet ? `<p class="quiet">${['', 'A quiet year. Whitlock says he didn’t care for it.', 'Another quiet year. People have started to whistle.', 'A third quiet year. The whistling has stopped.', 'Four quiet years. Whitlock has bought a boat.'][now]}</p>` : ''}${visitor(g)}${nextLine(g)}`;
}
/** The bars stick to the edges of the screen, so everything else has to know how tall they are. */
function measure(): void {
  for (const [name, el] of [
    ['--head', 'header'],
    ['--foot', '.gobar'],
  ] as const)
    document.documentElement.style.setProperty(name, `${document.querySelector<HTMLElement>(el)?.offsetHeight ?? 0}px`);
}
/** Draws the page, and then Mr. Lyle on top of it. */
function render(): void {
  paint();
  guide();
}
function paint(): void {
  const g = ui.state;
  if (!g) {
    app.innerHTML = start();
    return;
  }
  if (g.phase === 'choice') {
    app.innerHTML = choice(g);
    return;
  }
  if (g.phase === 'end') {
    app.innerHTML = ending(g);
    return;
  }
  const was = document.activeElement,
    kept = was && ['part', 'face', 'jobs', 'money'].find((k) => (was as HTMLElement).dataset?.[k]),
    focus = kept && `[data-${kept}="${(was as HTMLElement).dataset[kept]}"]`,
    along = app.querySelector('.lineup')?.scrollLeft ?? 0;
  const now = Math.min(g.quiet, 4);
  const head = `<header class="on-${ui.tab}"><div class="year"><b>${g.year}</b><span>${['Two crises, then the war', 'One more crisis, then the war', 'The next one is the war'][g.past]}</span></div><div>Chance this year <span class="odds">${M.ODDS.map((o, i) => `<i class="${i === now ? 'now' : i < now ? 'past' : ''}">${o}</i>`).join('')}</span>%</div><div>Your slices ${pips(g.slices, 10, 10 - M.top(g))} <span class="worth">${g.slices} of 10${M.top(g) < 10 ? `, and ${10 - M.top(g)} gone for good` : ''}. Each is worth $${M.worthOf(g)}M a year</span> ${g.slices <= 2 ? '<b class="alarm">At 0 you’re out</b>' : ''}</div></header>`;
  app.innerHTML =
    g.phase === 'news'
      ? `${head}<main class="intro">${newsPage(g)}</main>`
      : `<main class="desk on-${ui.tab}"><div class="tabs" role="tablist">${tabs(g)}</div><div class="side body">${body(g, now)}</div><div class="side buying">${ledger(g)}</div></main><div class="gobar" id="gobar">${goBar(g)}</div>${ui.msg ? `<p class="toast" role="status">${ui.msg}</p>` : ''}`;
  const row = app.querySelector('.lineup');
  if (row) row.scrollLeft = along;
  if (focus) app.querySelector<HTMLElement>(focus)?.focus({ preventScroll: true });
  measure();
}
app.addEventListener('click', (e) => {
  const b = (e.target as Element).closest<HTMLElement>('button');
  if (!b) return;
  if ('new' in b.dataset) {
    if (b.dataset.new) invite(b.dataset.new === 'lyle');
    const q = new URLSearchParams(location.search).get('seed');
    ui.state = M.newGame(q ? Number(q) : Math.floor(Math.random() * 1e9));
    ui.begin = ui.state;
    ui.today = [];
    ui.log = [];
    ui.lesson = null;
    ui.game++;
    ui.msg = '';
    ui.copied = false;
    ui.picks = null;
    ui.done = null;
    ui.pair = null;
    ui.long = false;
    ui.old = false;
    ui.tab = 'door';
    render();
    scrollTo(0, 0);
  } else if (b.dataset.retire !== undefined) {
    ui.retiring = b.dataset.retire ? { v: b.dataset.retire } : null;
    ui.snub = [];
    ui.sending = null;
    render();
  } else if (b.dataset.tab) {
    ui.tab = b.dataset.tab as typeof ui.tab;
    render();
    if (b.dataset.top !== undefined) scrollTo(0, 0);
  } else if (b.dataset.send !== undefined) {
    ui.sending = b.dataset.send === ui.sending ? null : b.dataset.send || null;
    ui.every = false;
    ui.retiring = null;
    render();
  } else if (b.dataset.every !== undefined) {
    ui.every = !!b.dataset.every;
    render();
  } else if (b.dataset.snub) {
    const id = b.dataset.snub;
    ui.snub = ui.snub.includes(id) ? ui.snub.filter((x) => x !== id) : [...ui.snub, id];
    render();
  } else if (b.dataset.undo) undo(Number(b.dataset.undo));
  else if ('reset' in b.dataset) {
    ui.state = ui.begin;
    ui.retiring = null;
    ui.today = [];
    ui.msg = '';
    ui.picks = null;
    ui.done = null;
    ui.pair = null;
    ui.long = false;
    ui.old = false;
    render();
    scrollTo(0, 0);
  } else if ('copy' in b.dataset) {
    const t = JSON.stringify({ prototype: 'spiral', rules: M.RULES, seed: ui.state!.seed, log: ui.log });
    navigator.clipboard.writeText(t).catch(() => prompt('Copy this:', t));
    ui.copied = true;
    render();
  } else if (b.dataset.part) {
    choose(b.dataset.part);
    render();
  } else if (b.dataset.face) {
    face(ui.state!, b.dataset.face);
    render();
  } else if (b.dataset.jobs) {
    ui.jobs = b.dataset.jobs === '1';
    render();
  } else if (b.dataset.money) {
    ui.perMoney = b.dataset.money === '1';
    render();
  } else if (b.dataset.act) go(JSON.parse(b.dataset.act) as Act);
});
app.addEventListener(
  'toggle',
  (e) => {
    const d = e.target as HTMLDetailsElement,
      id = d.dataset?.fold;
    if (id && d.isConnected) unfolded[d.open ? 'add' : 'delete'](id);
  },
  true,
);
app.addEventListener('change', (e) => {
  const t = e.target as HTMLInputElement;
  if (t.id === 'order') {
    ui.state = { ...ui.state!, order: ui.orderWas };
    go({ t: 'order', n: Number(t.value) });
  } else if (t.id === 'early') {
    ui.state = { ...ui.state!, ahead: ui.orderWas };
    go({ t: 'early', n: Number(t.value) });
  } else if (t.id === 'save') {
    ui.state = { ...ui.state!, save: ui.orderWas };
    go({ t: 'save', n: Number(t.value) });
  }
});
/** Pointing at equipment, or tabbing to it, shows what it would do. */
let peeked: string | null = null;
const point = (e: Event) => {
  if (!ui.state || ui.tab !== 'next' || (e as PointerEvent).pointerType === 'touch') return;
  const key = (e.target as Element).closest<HTMLElement>('[data-part]')?.dataset.part ?? null;
  if (key === peeked) return;
  peeked = key;
  peek(ui.state, key);
};
addEventListener('resize', measure);
addEventListener('redraw', render);
app.addEventListener('pointerover', point);
app.addEventListener('focusin', point);
const grab = (e: Event) => {
  const id = (e.target as Element).id;
  if (id === 'order') ui.orderWas = ui.state!.order;
  else if (id === 'early') ui.orderWas = ui.state!.ahead;
  else if (id === 'save') ui.orderWas = ui.state!.save;
};
app.addEventListener('pointerdown', grab);
app.addEventListener('keydown', grab);
app.addEventListener('input', (e) => {
  const t = e.target as HTMLInputElement;
  if (!['order', 'early', 'save'].includes(t.id) || !ui.state) return;
  ui.state =
    t.id === 'order'
      ? { ...ui.state, order: Number(t.value) }
      : t.id === 'early'
        ? { ...ui.state, ahead: Number(t.value) }
        : { ...ui.state, save: Number(t.value) };
  document.getElementById('outlook')!.outerHTML = outlook(ui.state);
  document.getElementById('money')!.innerHTML = money(ui.state);
  if (t.id === 'order') document.getElementById('many')!.textContent = `${ui.state.order} of ${M.most(ui.state)}`;
  else if (t.id === 'early') document.getElementById('many2')!.textContent = `${ui.state.ahead} of ${M.mostEarly(ui.state)}`;
  else {
    document.getElementById('many3')!.textContent = `${$(ui.state.save)} of ${$(M.mostSave(ui.state))}`;
    document.getElementById('injar')!.innerHTML = injar(ui.state);
  }
  document.getElementById('gobar')!.innerHTML = goBar(ui.state);
  measure();
  if (t.id === 'early') {
    const w = document.getElementById('wanted');
    if (w) w.innerHTML = wanted(ui.state);
  }
});
render();
