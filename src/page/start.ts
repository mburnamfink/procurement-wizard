/** Before the first year: the rules, and which Lancer. */
import { btn, draw, n0, span, stats } from './parts.ts';
import { stranger } from './guide.ts';
import type { State } from '../rules/types.ts';
import * as M from '../rules/model.ts';

export function start(): string {
  return `<main class="intro first"><section class="sheetbox"><p class="stamp">Prototype</p><h1>It’s 1949. You have a sensible plane.</h1>
    <p>The Lancer is finished, on time, and does what it’s supposed to. You’re the civilian at the Pentagon who buys planes for the Air Force, and everybody has had an idea.</p>
    <div class="rules"><div><h3>Winning and Losing</h3>
    <ul><li>There are five kinds of war. Different planes are good at different wars.</li>
    <li>There will be two crises and then a war. A crisis will be one of two predicted conflicts. </li>
    <li>Each crisis decides half of the war. Lose one, and the Rival does the same again. Hold it, and it tries the other thing that was predicted. The war is both halves at once, and you have to win both.</li>
    <li>No one knows when a crisis will hit, but the odds rise every quiet year.</li>
    <li>The Rival gets stronger every year.</li>
    <li>Only planes in the air can fight. Planes on the drawing board or in the depot don’t count.</li></ul></div>
    <div><h3>Plane Design</h3>
    <ul><li>Every pound costs you speed, climb and range.</li>
    <li>Gadgets reduce reliability. They get lighter, cheaper and more reliable every year, but a plane keeps the kind it was designed with.</li>
    <li>You get one engineering choice a year.</li>
    <li>There will be breakthroughs in engines and aerodynamics. You can fund research to bring them sooner, or to improve gadgets. You need a clean sheet design to use them.</li>
    <li>You can retire old planes, or send them to the National Guard. The Guard costs half as much to run, and only fights in the war.</li></ul></div>
    <div><h3>Politics</h3>
    <ul><li>You start with six of the ten slices of the defense budget. Lose them all and you’re out. How many you have at the end is your score.</li>
    <li>Other services will want to do your fighting for you. Help them, leave them alone, or undercut them.</li>
    <li>People will come to you with their own ideas for planes. Sometimes they’re bad.</li>
    <li>You can defer an idea by promising to study it. Studies cost money every year, and breaking a promise really hurts.</li>
    <li>Each plane has a maximum price. Stay over it for two years and Congress will cut the number you can buy.</li>
    <li>You can save money for a plane on the drawing board.</li></ul></div></div>
    <p class="fact">The weights, speeds and prices are based on real American fighters of the 1950s. The light Lancer is very nearly an F-86A.</p>
    <div class="acts"><button class="${stranger() ? 'main ' : ''}big" data-new="lyle">Let Mr. Lyle show you around</button><button class="${stranger() ? '' : 'main '}big" data-new="alone">Go to work</button></div></section></main>`;
}
/** The first decision: which Lancer. */
export function choice(g: State): string {
  const w = M.maybe(g).map((n) => `<b>${M.NEED[n].where}</b> (${M.NEED[n].ask})`);
  const card = (heavy: boolean) => {
    const d = M.lancer(heavy),
      t = { ...g, plane: d },
      [a, b] = M.enough(t, d, g.year);
    return `<section class="panel"><h2>The ${heavy ? 'heavy' : 'light'} Lancer</h2><div class="bloat">${draw(d)}</div><p>${heavy ? 'For bombers and long distances. It goes further, its radar sees further, and gadgets ground it half as often. It turns worse and costs more.' : 'For dogfights, and for buying in numbers. It’s cheaper, and turns and climbs better. It’s short of fuel, and has 2,000 lb of room before the frame is full.'}</p>${stats(d)}
      <p class="afford">This year’s money would buy <b>${n0(M.most(t))}</b>. On their own, it would take <b>${span(a, b)}</b> to match the Rival in a crisis this year.</p>${btn({ t: 'choose', heavy }, `Build the ${heavy ? 'heavy' : 'light'} one`, 'main big wide')}</section>`;
  };
  return `<main class="intro choose"><section class="sheetbox"><p class="stamp">1949</p><h1>Which Lancer?</h1><p>Both are sensible. The factory can only build one. Whitlock thinks the first crisis will be fought ${w[0]} or ${w[1]}.</p></section><div class="two">${card(false)}${card(true)}</div></main>`;
}
