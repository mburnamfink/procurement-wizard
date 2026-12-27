/** Three ways to compare planes, for the owner to judge. Uses the real rules, and changes nothing in the game. */
import '../../src/page/style.css';
import './compare.css';
import * as M from '../../src/rules/model.ts';
import { pixelPlane } from '../../src/page/art.ts';
import { campaign } from './campaign.ts';

type Version = 'lineup' | 'board' | 'versus';
type Need = M.Need;
interface Plane {
  id: string;
  name: string;
  sub: string;
  d: M.Design;
  b: M.Batch;
  price: number;
}
interface Axis {
  id: string;
  name: string;
  /** Against the Rival or what the war asks for, where 1 is just enough. */
  of: (p: Plane) => number;
  say: (p: Plane) => string;
  needs: string;
  hot?: boolean;
}
const g = campaign(),
  year = g.year + M.YEARS,
  r = M.guessAt(g, year)[1],
  foe = M.foe(r),
  coming = M.kinds(g),
  ui = {
    version: 'lineup' as Version,
    jobs: false,
    money: false,
    pair: ['new', 'Halberd A'] as [string, string],
    slot: 1 as 0 | 1,
    long: true,
    picks: ['cannon', 'sight', 'radar', 'crew', 'tooling'],
  };
const n0 = (n: number) => Math.round(n).toLocaleString('en-US'),
  usd = (n: number) => `$${n0(n)}`,
  low = (t: string) => t[0]!.toLowerCase() + t.slice(1);

// ---- Planes and axes
const design = (long: boolean, items: string[]) => M.act(g, { t: 'clean', long, items }).next!;
const made = (d: M.Design): Plane => ({
  id: 'new',
  name: d.name,
  sub: 'on the drawing board',
  d,
  b: M.batch(g, d, 100),
  price: M.price(d),
});
const fleet: Plane[] = [...g.fleet]
  .reverse()
  .map((b) => ({ id: M.titled(b), name: M.titled(b), sub: `${b.n} in service`, d: b.d, b, price: M.price(b.d) }));
const planes = () => [made(design(ui.long, ui.picks)), ...fleet];
const find = (id: string) => planes().find((p) => p.id === id)!;

const GUN = Math.max(...M.sends(r, 9).map((x) => M.RIVALS.find((y) => y.name === x.name)!.kills));
const AIR: Axis[] = [
  { id: 'speed', name: 'Speed', of: (p) => p.b.speed / foe.speed, say: (p) => `${n0(p.b.speed)} mph`, needs: `${n0(foe.speed)} mph` },
  { id: 'climb', name: 'Climb', of: (p) => p.b.climb / foe.climb, say: (p) => `${n0(p.b.climb)} ft/min`, needs: `${n0(foe.climb)} ft/min` },
  { id: 'turn', name: 'Turn', of: (p) => p.b.turn / foe.turn, say: (p) => `${p.b.turn.toFixed(1)}°/s`, needs: `${foe.turn.toFixed(1)}°/s` },
  { id: 'gun', name: 'Gun', of: (p) => p.b.kills[0] / GUN, say: (p) => p.b.kills[0].toFixed(2), needs: GUN.toFixed(2) },
  {
    id: 'load',
    name: 'Load',
    of: (p) => p.b.load / M.loadNeeded(year),
    say: (p) => `${n0(p.b.load)} lb`,
    needs: `${n0(M.loadNeeded(year))} lb`,
  },
  { id: 'range', name: 'Range', of: (p) => p.b.radius / M.FAR, say: (p) => `${n0(p.b.radius)} miles`, needs: `${M.FAR} miles` },
  { id: 'ready', name: 'Ready', of: (p) => p.b.ready / 0.8, say: (p) => `${Math.round(p.b.ready * 100)} in 100`, needs: '80 in 100' },
];
const KIND: Record<Need, string> = { pole: 'Bombers', dogfight: 'Dogfight', long: 'Long Way', front: 'Crowded', small: 'Small war' };
const worth = (p: Plane, k: Need) => {
  const each = M.there(p.b, [k], year).share * M.duel(p.b, [k], r, year) * p.b.ready;
  return ui.money ? (each * 1e6) / p.price : each;
};
const JOBS: Axis[] = (['dogfight', 'pole', 'long', 'small', 'front'] as Need[]).map((k) => ({
  id: k,
  name: KIND[k],
  of: (p) => worth(p, k),
  say: (p) => worth(p, k).toFixed(2),
  needs: '1.00',
  hot: coming.includes(k),
}));
const axes = () => (ui.jobs ? JOBS : AIR);
/** 0 at the middle, 0.5 on the ring where a plane is just good enough, 1 at the edge. Missions vary so much that they need a gentler scale. */
const reach = (v: number) => Math.min(1, ui.jobs ? Math.sqrt(v / 4) : v / 2);

// ---- The spider plot
type Line = { p: Plane; cls: 'a' | 'b' | 'next' | 'one' };
function spider(lines: Line[], big: boolean): string {
  const ax = axes(),
    W = big ? 420 : 120,
    H = big ? 350 : 112,
    R = big ? 128 : 50,
    cx = W / 2,
    cy = H / 2 + (big ? 4 : 2),
    pt = (i: number, f: number): [number, number] => {
      const t = (i / ax.length) * Math.PI * 2 - Math.PI / 2;
      return [cx + Math.cos(t) * R * f, cy + Math.sin(t) * R * f];
    },
    poly = (f: (i: number) => number) =>
      ax
        .map((_, i) =>
          pt(i, f(i))
            .map((n) => n.toFixed(1))
            .join(','),
        )
        .join(' ');
  const web =
    (big ? [0.25, 0.75, 1] : [1]).map((f) => `<polygon class="web" points="${poly(() => f)}"/>`).join('') +
    ax.map((x, i) => `<line class="web ${x.hot ? 'hot' : ''}" x1="${cx}" y1="${cy}" x2="${pt(i, 1)[0]}" y2="${pt(i, 1)[1]}"/>`).join('') +
    `<polygon class="ring" points="${poly(() => 0.5)}"/>`;
  const shapes = lines
    .map(
      (l) =>
        `<polygon class="shape ${l.cls}" points="${poly((i) => reach(ax[i]!.of(l.p)))}"/>${
          big && l.cls !== 'next'
            ? ax
                .map((x, i) => {
                  const [px, py] = pt(i, reach(x.of(l.p)));
                  return l.cls === 'b'
                    ? `<rect class="dot b" x="${px - 4.5}" y="${py - 4.5}" width="9" height="9"/>`
                    : `<circle class="dot ${l.cls}" cx="${px}" cy="${py}" r="5"/>`;
                })
                .join('')
            : ''
        }`,
    )
    .join('');
  const words = big
    ? ax
        .map((x, i) => {
          const [px, py] = pt(i, 1.12),
            side = px > cx + 12 ? 'start' : px < cx - 12 ? 'end' : 'middle';
          return `<g class="axis" data-axis="${x.id}"><rect x="${side === 'start' ? px - 4 : side === 'end' ? px - 96 : px - 50}" y="${py - 16}" width="100" height="26"/><text x="${px}" y="${py + 4}" text-anchor="${side}" class="${x.hot ? 'hot' : ''}">${x.name}</text></g>`;
        })
        .join('')
    : '';
  return `<svg class="spider ${big ? 'big' : 'small'}" viewBox="0 0 ${W} ${H}" role="img" aria-label="${lines.map((l) => `${l.p.name}: ${ax.map((x) => `${x.name} ${x.say(l.p)}`).join(', ')}`).join('. ')}">${web}${shapes}${words}</svg>`;
}

// ---- Pieces every version shares
const press = (on: boolean) => `aria-pressed="${on}" class="${on ? 'on' : ''}"`;
const toggles = () =>
  `<div class="toggles"><div class="seg" role="group" aria-label="What to compare"><button data-jobs="0" ${press(!ui.jobs)}>Performance</button><button data-jobs="1" ${press(ui.jobs)}>Missions</button></div>${
    ui.jobs
      ? `<div class="seg" role="group" aria-label="Counted how"><button data-money="0" ${press(!ui.money)}>For each plane</button><button data-money="1" ${press(ui.money)}>For each $1M</button></div>`
      : ''
  }</div>`;
const key = () =>
  `<p class="fact ringkey"><i></i> ${ui.jobs ? `The ring is one of the Rival’s planes in ${year}${ui.money ? ', for every $1M you spend' : ''}. <b class="warkind">Gold</b> marks what the war will be. The scale is squeezed, so that weak planes still show.` : `The ring is just good enough for ${year}: as fast as the Rival, far enough for the Long Way, 80 in 100 ready.`}</p>`;
const mark = (cls: 'a' | 'b') => `<i class="mark ${cls}" aria-hidden="true"></i>`;
const options = () =>
  M.possible(g, M.blank(g.year, ui.long))
    .map((i) => i.id)
    .concat(ui.picks)
    .filter((x, i, l) => l.indexOf(x) === i);
const list = () => {
  const can = options();
  return M.ITEMS.filter((i) => can.includes(i.id) || (i.needs && can.includes(i.needs) && M.since(g, i.id) <= g.year)).filter(
    (i) => !i.contest,
  );
};
const flip = (id: string) =>
  ui.picks.includes(id)
    ? ui.picks.filter((x) => x !== id && M.item(x).needs !== id)
    : [
        ...ui.picks.filter((x) => !(M.item(id).gun && M.item(x).gun)),
        ...(M.item(id).needs && !ui.picks.includes(M.item(id).needs!) ? [M.item(id).needs!] : []),
        id,
      ];
const size = () =>
  `<div class="seg" role="group" aria-label="Size"><button data-long="0" ${press(!ui.long)}>Light</button><button data-long="1" ${press(ui.long)}>Heavy</button></div>`;
const chips = () =>
  `<section class="panel build"><h2>What goes on the ${find('new').name}</h2><div class="chips">${size()}${list()
    .map((i) => `<button data-pick="${i.id}" ${press(ui.picks.includes(i.id))}>${i.name}</button>`)
    .join('')}</div><p class="fact">${usd(find('new').price)} each. Change something, and every plot changes with it.</p></section>`;
/** The numbers behind the plot. The plot shows the shape, and this says how much. */
function table(a: Plane, b: Plane): string {
  const rows = axes().map((x) => {
    const p = x.of(a),
      q = x.of(b),
      by = Math.round((p / q - 1) * 100),
      times =
        p / q >= 3
          ? `${(p / q).toFixed(0)} times`
          : q / p >= 3
            ? `1 in ${(q / p).toFixed(0)}`
            : `${by > 0 ? '+' : by < 0 ? '−' : ''}${Math.abs(by)}%`;
    return `<tr data-row="${x.id}"><th scope="row">${x.name}${x.hot ? ' <span class="warkind">war</span>' : ''}</th><td>${x.say(a)}</td><td>${x.say(b)}</td><td class="${by > 0 ? 'good' : by < 0 ? 'bad' : ''}">${times}</td></tr>`;
  });
  const dear = Math.round((a.price / b.price - 1) * 100);
  return `<table class="numbers"><thead><tr><td></td><th scope="col">${mark('a')}${a.name}</th><th scope="col">${mark('b')}${b.name}</th><th scope="col">Difference</th></tr></thead><tbody>${rows.join('')}<tr><th scope="row">Price</th><td>${usd(a.price)}</td><td>${usd(b.price)}</td><td class="${dear > 0 ? 'bad' : dear < 0 ? 'good' : ''}">${dear > 0 ? '+' : dear < 0 ? '−' : ''}${Math.abs(dear)}%</td></tr></tbody></table>`;
}
const thumb = (p: Plane, attrs: string, cls: string, tag = '') =>
  `<button ${attrs} class="thumb ${cls}"><span class="tname">${p.name}</span>${spider([{ p, cls: cls.includes('isa') ? 'a' : cls.includes('isb') ? 'b' : 'one' }], false)}<span class="fact">${p.id === 'new' ? 'New' : p.sub}</span>${tag}</button>`;

// ---- 1. Line-up
function lineup(): string {
  const [a, b] = ui.pair.map(find) as [Plane, Plane];
  return `<section class="panel"><div class="phead"><h2>Compare your planes</h2>${toggles()}</div>
    <div class="toggles"><span>Choose the</span><div class="seg" role="group" aria-label="Which side to choose">${([a, b] as const).map((p, i) => `<button data-slot="${i}" ${press(ui.slot === i)}>${mark(i ? 'b' : 'a')}${p.name}</button>`).join('')}</div><span class="fact">then press any plane below to put it there.</span></div>
    <div class="row">${planes()
      .map((p) => {
        const cls = p.id === a.id ? 'isa' : p.id === b.id ? 'isb' : '';
        return thumb(p, `data-pair="${p.id}" aria-pressed="${!!cls}"`, cls);
      })
      .join('')}</div>
    <div class="detail"><div>${spider(
      [
        { p: b, cls: 'b' },
        { p: a, cls: 'a' },
      ],
      true,
    )}</div><div>${table(a, b)}</div></div>${key()}</section>${chips()}`;
}
// ---- 2. Drawing board
function boardChart(hover?: string): string {
  const a = find('new'),
    b = find(ui.pair[1] === 'new' ? ui.pair[0] : ui.pair[1]),
    then = hover ? made(design(ui.long, flip(hover))) : null;
  const gap = then
    ? axes()
        .map((x) => ({ x, by: Math.round((x.of(then) / x.of(a) - 1) * 100) }))
        .filter((q) => q.by)
        .sort((p, q) => Math.abs(q.by) - Math.abs(p.by))
        .slice(0, 4)
    : [];
  const price = then ? Math.round((then.price / a.price - 1) * 100) : 0,
    sign = (n: number) => `${n > 0 ? '+' : '−'}${Math.abs(n)}%`;
  return `${spider([{ p: b, cls: 'b' }, { p: a, cls: 'a' }, ...(then ? [{ p: then, cls: 'next' as const }] : [])], true)}
    <p class="whatif">${
      then
        ? `<b>${ui.picks.includes(hover!) ? 'Without' : 'With'} ${low(M.item(hover!).name)}:</b> ${gap.map((q) => `${q.x.name.toLowerCase()} <b class="${q.by > 0 ? 'good' : 'bad'}">${sign(q.by)}</b>`).join(', ') || 'nothing here changes'}${price ? `, price <b class="${price > 0 ? 'bad' : 'good'}">${sign(price)}</b>` : ''}`
        : `${mark('a')} ${a.name}, ${usd(a.price)} &nbsp; ${mark('b')} ${b.name}, ${usd(b.price)}`
    }</p>`;
}
function board(): string {
  const b = ui.pair[1] === 'new' ? ui.pair[0] : ui.pair[1];
  return `<div class="bench"><section class="panel"><h2>Draw the ${find('new').name}</h2>${size()}<p class="fact">Point at something to see what it would do. Press it to fit it, or take it off.</p><div class="parts">${list()
    .map((i) => {
      const on = ui.picks.includes(i.id);
      return `<button data-pick="${i.id}" data-peek="${i.id}" ${press(on)}><b>${on ? '✓ ' : ''}${i.name}</b><span class="fact">${i.good}</span></button>`;
    })
    .join('')}</div></section>
    <section class="panel stick"><div class="phead"><h2>Against the ${find(b).name}</h2>${toggles()}</div><div id="chart">${boardChart()}</div>${key()}
    <h3>Against something else</h3><div class="row">${fleet.map((p) => thumb(p, `data-against="${p.id}" aria-pressed="${p.id === b}"`, p.id === b ? 'isb' : '')).join('')}</div><details><summary>The numbers</summary>${table(find('new'), find(b))}</details></section></div>`;
}
// ---- 3. Versus
function versus(): string {
  const [a, b] = ui.pair.map(find) as [Plane, Plane],
    ax = axes(),
    better = ax.filter((x) => x.of(a) > x.of(b) * 1.02),
    worse = ax.filter((x) => x.of(b) > x.of(a) * 1.02),
    names = (xs: Axis[]) => xs.map((x) => x.name.toLowerCase()).join(', ');
  const side = (p: Plane, i: 0 | 1) =>
    `<div class="corner c${i}"><div class="who"><button data-step="${i},-1" aria-label="Previous plane">◀</button><h2>${mark(i ? 'b' : 'a')}${p.name}</h2><button data-step="${i},1" aria-label="Next plane">▶</button></div><div class="bloat">${pixelPlane(p.d)}</div><p><b>${usd(p.price)}</b> <span class="fact">${p.sub}</span></p></div>`;
  const tug = ax
    .map((x) => {
      const p = x.of(a),
        q = x.of(b),
        top = Math.max(p, q, 1);
      return `<tr data-row="${x.id}"><td class="${p >= q ? 'win' : ''}">${x.say(a)}</td><td class="bar l"><i style="width:${(p / top) * 100}%"></i></td><th scope="row" class="${x.hot ? 'warkind' : ''}">${x.name}</th><td class="bar r"><i style="width:${(q / top) * 100}%"></i></td><td class="${q >= p ? 'win' : ''}">${x.say(b)}</td></tr>`;
    })
    .join('');
  return `<section class="panel"><div class="phead"><h2>Which would you rather have?</h2>${toggles()}</div>
    <div class="ringside">${side(a, 0)}<div class="mid">${spider(
      [
        { p: b, cls: 'b' },
        { p: a, cls: 'a' },
      ],
      true,
    )}</div>${side(b, 1)}</div>
    <p class="verdict">${better.length ? `The ${a.name} is ahead on <b>${names(better)}</b>.` : `The ${a.name} isn’t ahead on anything.`} ${worse.length ? `The ${b.name} is ahead on <b>${names(worse)}</b>.` : `The ${b.name} isn’t ahead on anything.`} ${a.price === b.price ? '' : `One ${a.price > b.price ? a.name : b.name} costs as much as <b>${(Math.max(a.price, b.price) / Math.min(a.price, b.price)).toFixed(1)}</b> ${a.price > b.price ? b.name : a.name}s.`}</p>
    <table class="tug"><tbody>${tug}</tbody></table>${key()}
    <h3>Choose your planes</h3><p class="fact">Press one to put it on the right. Press it again to move it to the left.</p><div class="row">${planes()
      .map((p) => {
        const cls = p.id === a.id ? 'isa' : p.id === b.id ? 'isb' : '';
        return thumb(p, `data-choose="${p.id}" aria-pressed="${!!cls}"`, cls);
      })
      .join('')}</div></section>${chips()}`;
}

// ---- The page
const VERSIONS: Record<Version, { name: string; what: string; draw: () => string }> = {
  lineup: {
    name: '1. Line-up',
    what: 'What you described: a row of small plots, and a big one for any two. Best for asking which old plane to keep. The equipment is a step away from the plot.',
    draw: lineup,
  },
  board: {
    name: '2. Drawing board',
    what: 'The plot sits beside the equipment, always about the new plane. Point at a gadget and a dashed outline shows what it would do. Best for designing. It can’t compare two old planes.',
    draw: board,
  },
  versus: {
    name: '3. Versus',
    what: 'Two planes face each other, like a fighting game, and the page says who’s better at what. The easiest to read, and the most fun. It takes the most room.',
    draw: versus,
  },
};
const app = document.getElementById('app')!;
function render(): void {
  const el = document.activeElement as HTMLElement | null,
    at = el && app.contains(el) ? [...el.attributes].find((x) => x.name.startsWith('data-')) : undefined,
    v = VERSIONS[ui.version],
    rows = app.querySelector('.row')?.scrollLeft ?? 0;
  app.innerHTML = `<header class="demo"><h1>Three ways to compare planes</h1><p>It’s ${g.year}, and the war will be ${coming.map((k) => `a ${M.NOUN[k]}`).join(' and ')}. Everything here works, and uses the game’s real rules.</p><nav class="tabs three">${(Object.keys(VERSIONS) as Version[]).map((k) => `<button data-version="${k}" ${press(k === ui.version)}><b>${VERSIONS[k].name}</b></button>`).join('')}</nav></header><main class="demo"><p class="about">${v.what}</p>${v.draw()}</main>`;
  const row = app.querySelector('.row');
  if (row) row.scrollLeft = rows;
  if (at) app.querySelector<HTMLElement>(`[${at.name}="${CSS.escape(at.value)}"]`)?.focus({ preventScroll: true });
}
const step = (i: 0 | 1, by: number) => {
  const ids = planes().map((p) => p.id);
  let k = ids.indexOf(ui.pair[i]);
  do k = (k + by + ids.length) % ids.length;
  while (ids[k] === ui.pair[1 - i]);
  ui.pair[i] = ids[k]!;
};
app.addEventListener('click', (e) => {
  const b = (e.target as Element).closest('button');
  if (!b) return;
  const d = b.dataset;
  if (d.version) {
    ui.version = d.version as Version;
    history.replaceState(null, '', `#${d.version}`);
  } else if (d.jobs) ui.jobs = d.jobs === '1';
  else if (d.money) ui.money = d.money === '1';
  else if (d.long) ui.long = d.long === '1';
  else if (d.pick) ui.picks = flip(d.pick);
  else if (d.against) ui.pair = ['new', d.against];
  else if (d.step) step(Number(d.step.split(',')[0]) as 0 | 1, Number(d.step.split(',')[1]));
  else if (d.slot) ui.slot = Number(d.slot) as 0 | 1;
  else if (d.pair) {
    // Picking the one on the other side swaps them.
    if (d.pair === ui.pair[1 - ui.slot]) ui.pair = [ui.pair[1], ui.pair[0]];
    else ui.pair[ui.slot] = d.pair;
  } else if (d.choose) {
    if (d.choose === ui.pair[1]) ui.pair = [ui.pair[1], ui.pair[0]];
    else if (d.choose !== ui.pair[0]) ui.pair = [ui.pair[0], d.choose];
  }
  render();
});
// Pointing at a gadget only redraws the plot, so that nothing moves under the pointer.
const peek = (e: Event) => {
  const b = (e.target as Element).closest?.<HTMLElement>('[data-peek]'),
    c = document.getElementById('chart');
  if (c) c.innerHTML = boardChart(b?.dataset.peek);
  const x = (e.target as Element).closest?.<HTMLElement>('[data-axis], [data-row]'),
    id = x?.dataset.axis ?? x?.dataset.row;
  for (const r of app.querySelectorAll<HTMLElement>('[data-row], [data-axis]'))
    r.classList.toggle('lit', !!id && (r.dataset.row ?? r.dataset.axis) === id);
};
app.addEventListener('pointerover', peek);
app.addEventListener('focusin', peek);
const hash = () => {
  const h = location.hash.slice(1);
  if (h in VERSIONS) ui.version = h as Version;
  render();
};
addEventListener('hashchange', hash);
hash();
