/** What the next fight asks for, and how it would go. */
import { fold, n0, span, theirs, them, usd } from '../parts.ts';
import type { Design, Need, State } from '../../rules/types.ts';
import * as M from '../../rules/model.ts';

/** What the coming fight asks of a plane, and how near this one is. */
export function asks(g: State, d: Design, year: number): string {
  const s = M.stats(d),
    has = (i: string) => d.items.includes(i),
    tick = (ok: boolean, t: string) => `<span class="pin ${ok ? 'ok' : 'short'}">${ok ? '✓' : '✗'} ${t}</span>`;
  const e = M.foe(M.guessAt(g, year)[1]),
    ready = Math.round(s.ready * 100),
    load = () => tick(s.load >= M.loadNeeded(year), `load ${n0(s.load)} of ${n0(M.loadNeeded(year))} lb`),
    hits = () => tick(s.precise >= M.PRECISE.share - 0.005, `bombs hit ${Math.round(s.precise * 100)} in 100, of ${M.PRECISE.share * 100}`),
    asked: Record<Need, () => string> = {
      pole: () =>
        tick(s.climb >= M.climbNeeded(year), `climb ${n0(s.climb)} of ${n0(M.climbNeeded(year))}`) +
        tick(has('radar'), 'radar') +
        tick(has('crew'), 'second crewman') +
        tick(s.kills[1] >= 1, 'gun for bombers'),
      dogfight: () =>
        tick(s.turn >= e.turn, `turn ${s.turn} against ${e.turn.toFixed(1)}`) +
        tick(s.speed >= e.speed, `speed ${s.speed} against ${n0(e.speed)}`),
      long: () => tick(s.radius >= M.FAR, `${s.radius} of ${M.FAR} miles`) + load(),
      front: () => load() + hits() + tick(has('armor'), 'armor'),
      small: () => tick(ready >= 80, `ready ${ready} of 80`) + hits(),
    };
  const lim = M.limit(d);
  // Two fights may ask for the same thing.
  const all = M.kinds(g).flatMap((n) => asked[n]().match(/<span.*?<\/span>/g) ?? []);
  return `<p class="checks">${[...new Set(all)].join('')}${d.plan > M.PLANS.at(-1)! ? tick(M.price(d) <= lim, `limit ${usd(lim)}`) : ''}</p>`;
}
const KIND: Record<Need, string> = {
  pole: 'Bomber interception',
  dogfight: 'Dogfight',
  long: 'The Long Way',
  front: 'Crowded front',
  small: 'Small war',
};
/** How likely it is this year, and how that grows with every quiet one. */
const chance = (g: State) =>
  `<span class="odds" role="img" aria-label="${M.odds(g)}% chance">${M.ODDS.map((o, i) => `<i class="${i === Math.min(g.quiet, 4) ? 'now' : i < g.quiet ? 'past' : ''}">${o}</i>`).join('')}%</span>`;
/** The bars, in the box where planes are bought: one for each kind it might be, or for each half of the war. The scale never moves, so only your planes do. */
export function outlook(g: State): string {
  const o = M.outlook(g),
    war = M.isWar(g),
    en = them(g),
    cls = o.lo >= o.sent ? 'good' : o.hi < o.sent ? 'bad' : '',
    buying = g.order + g.ahead;
  const verdict =
    o.lo >= o.sent
      ? war
        ? 'You’d win.'
        : 'You’d hold.'
      : o.hi < o.sent
        ? o.hi < 1
          ? 'You’d have nothing there.'
          : war
            ? o.lo >= o.sent * M.HALF
              ? 'A costly stalemate.'
              : o.hi < o.sent * M.HALF
                ? 'A humiliating defeat.'
                : 'A stalemate, or worse.'
            : 'You’d be beaten.'
        : 'It could go either way.';
  const bar = (b: ReturnType<typeof M.bars>[0]) => {
    const pc = (n: number) => Math.min(100, (n / (b.need * 1.5)) * 100),
      seg = (c: string, a: number, z: number) => `<i class="${c}" style="left:${pc(a)}%;width:${pc(z) - pc(a)}%"></i>`;
    return `<div class="kind"><p><b>${KIND[b.kind]}</b><b class="num ${b.lo >= b.need ? 'good' : b.hi < b.need ? 'bad' : ''}">${span(b.lo, b.hi)} of ${b.need}</b></p><p class="ask">${M.NEED[b.kind].ask[0]!.toUpperCase()}${M.NEED[b.kind].ask.slice(1)}</p><div class="outbar" role="img" aria-label="${KIND[b.kind]}: yours would be worth ${span(b.lo, b.hi)}, and you need ${b.need}. You have ${n0(b.have)} without this year’s order">${seg('sure', 0, b.have)}${seg('add', b.have, b.lo)}${seg('maybe', b.lo, b.hi)}<i class="need" style="left:${pc(b.need)}%"></i></div></div>`;
  };
  const bs = M.bars(g),
    extra = bs.some((b) => b.join === 'and'),
    one = M.maybe(g).length > 1 ? 'One of these. Nobody knows which.' : 'This one, for certain.';
  const how = war
    ? bs.length > 2
      ? 'All at once, and you have to win them all.'
      : bs.length > 1
        ? 'Both at once, and you have to win both.'
        : 'Just the one fight, and a bigger one.'
    : extra
      ? `${one} And ${bs.filter((b) => b.join === 'and').length > 1 ? 'the ones' : 'the one'} you claimed, which you have to win too.`
      : one;
  return `<div class="coming ${cls}" id="outlook" data-see="forecast"><h3>If ${war ? 'the war' : 'a crisis'} comes this year ${chance(g)}</h3><p class="verdict ${cls}">${verdict}</p>
    <p class="how">${how}</p>${bs.map((b, i) => `${i ? `<p class="join">${b.join}${!war && b.join === 'and' ? ' always' : ''}</p>` : ''}${bar(b)}`).join('')}
    <p class="fact key"><i class="k sure"></i>have <i class="k add"></i>${buying ? `buying ${n0(buying)}` : 'buying'} <i class="k maybe"></i>maybe <i class="k need"></i>needed</p>
    ${fold('them', `They’d send ${o.sent}`, `<p class="fact">${theirs(g, o.sent)}. ${en.map((e) => `${e.name}: ${e.speed} mph, climbs ${n0(e.climb)}`).join('. ')}.</p>`)}${war ? `<p class="hint">${M.hint(M.kinds(g))}</p>` : ''}</div>`;
}
/** How many of the plane on sale it would take, on top of what's in service. */
export function wanted(g: State): string {
  const w = M.wanted(g),
    of = M.isWar(g) ? 'win' : 'hold';
  return w.chance === null
    ? `No number of these would ${of}.`
    : w.sure === 0
      ? `You’d ${of} without buying any.`
      : w.sure === null
        ? `${w.chance ? `<b>${n0(w.chance)}</b> of these might ${of}` : `You might ${of} without any`}. No number is sure to.`
        : w.chance === w.sure
          ? `It would take <b>${n0(w.sure)}</b> of these to ${of}.`
          : `${w.chance ? `<b>${n0(w.chance)}</b> of these might ${of}` : `You might ${of} without any`}. <b>${n0(w.sure)}</b> would be sure to.`;
}
