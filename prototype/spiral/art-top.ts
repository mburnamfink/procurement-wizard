/** PROTOTYPE. The plane from above, nose to the left. Every plane is drawn to one scale, so they can be compared.
 *  Body width is weight, sweep is technology, the jet pipe is thrust, and the wing is the one it was designed with. */
import * as M from './model.ts';
import type { Design } from './model.ts';
import { INK, RED, MID, PALE, PAPER } from './art-ink.ts';

const WOOD = '#c9a04a', EDGE = `stroke="${PAPER}" stroke-width="1.5"`;
export function above(d: Design): string {
  const plain = d.name === 'Lancer' ? M.lancer(d.long) : M.blank(d.begun, d.long, d.tech), has = (i: string) => d.items.includes(i), tech = Math.min(8, d.tech), Y = 135;
  const long = 228 + (d.long ? 42 : 0) + Math.min(45, Math.max(0, d.frame - plain.frame) / 100) + tech * 5, x1 = 52, x2 = x1 + long;
  const pipe = 2 + Math.sqrt(d.thrust) / 7.5, fat = d.weight / plain.weight - 1, half = Math.max(pipe - 1, Math.min(44, (d.long ? 19 : 12) + fat * 55));
  // The wing: swept further with better technology, and never any bigger than the day it was drawn.
  const sweep = Math.tan(((30 + tech * 3.4) * Math.PI) / 180), span = Math.min(124, 58 + Math.sqrt(plain.weight) * 0.42 + (d.long ? 10 : 0)) * (1 - tech * 0.02), root = 74 + tech * 6, tip = Math.max(12, 38 - tech * 3), wx = x1 + long * (0.4 - tech * 0.018);
  const lead = (s: number) => wx + s * sweep, trail = (s: number) => wx + root + (lead(span) + tip - wx - root) * (s / span);
  const p: string[] = [], both = (f: (k: 1 | -1) => string) => p.push(f(1), f(-1)), at = (s: number, k: number) => Y + s * k;
  const pod = (x: number, y: number, l: number, r: number, fill: string) => `<path d="M ${x} ${y} Q ${x + l * 0.15} ${y - r} ${x + l * 0.45} ${y - r} L ${x + l * 0.8} ${y - r * 0.7} L ${x + l} ${y} L ${x + l * 0.8} ${y + r * 0.7} L ${x + l * 0.45} ${y + r} Q ${x + l * 0.15} ${y + r} ${x} ${y} Z" fill="${fill}" ${EDGE}/>`;
  // Under the wing first, so that it sticks out in front.
  if (has('tanks')) both((k) => pod(lead(span * 0.62) - 38, at(span * 0.62, k), 92, 7.5, INK));
  if (has('bombs')) both((k) => pod(lead(span * 0.4) - 34, at(span * 0.4, k), 74, 11, MID));
  if (has('rockets')) both((k) => `<rect x="${lead(span * 0.8) - 22}" y="${at(span * 0.8, k) - 7}" width="46" height="14" rx="3" fill="${RED}" ${EDGE}/><path d="M ${lead(span * 0.8) - 18} ${at(span * 0.8, k) - 3} v 6 m 5 -6 v 6 m 5 -6 v 6" stroke="${PAPER}" stroke-width="2"/>`);
  if (has('missiles')) both((k) => `<path d="M ${lead(span) - 24} ${at(span + 3, k)} l 8 -2.5 h 44 l 7 -5 v 15 l -7 -5 h -44 Z" fill="${PAPER}" stroke="${INK}" stroke-width="1.5"/>`);
  if (has('cannon')) both((k) => [0.3, 0.38].map((s) => `<path d="M ${lead(span * s) - 17} ${at(span * s, k)} h 24" stroke="${MID}" stroke-width="4.5"/>`).join(''));
  else if (!has('rockets') && !has('gatling')) both((k) => [0.28, 0.34, 0.4].map((s) => `<path d="M ${lead(span * s) - 8} ${at(span * s, k)} h 14" stroke="${INK}" stroke-width="2.5"/>`).join(''));
  if (d.engines > 1) p.push(`<path d="M ${x2 + 8} ${Y - pipe * 0.75} L ${x2 + 14 + d.engines * 7} ${Y} L ${x2 + 8} ${Y + pipe * 0.75} Z" fill="${RED}"/>`);
  if (has('hook')) p.push(`<path d="M ${x2 - 10} ${Y + pipe + 3} h 34 q 9 0 7 -8" stroke="${RED}" stroke-width="4.5" fill="none" stroke-linecap="round"/>`);
  // Wings and tail
  const wing = (k: number, a = 0, b = 1) => `M ${lead(span * a)} ${at(span * a, k)} L ${lead(span * b)} ${at(span * b, k)} L ${trail(span * b)} ${at(span * b, k)} L ${trail(span * a)} ${at(span * a, k)} Z`;
  both((k) => `<path d="${wing(k)}" fill="${INK}"/>`);
  if (has('earl')) both((k) => `<path d="${wing(k, 0.55, 0.96)}" fill="${WOOD}"/>${[0.65, 0.75, 0.85].map((s) => `<path d="M ${lead(span * s) + 3} ${at(span * s, k)} L ${trail(span * s) - 3} ${at(span * s, k)}" stroke="#8a6a26" stroke-width="1.5"/>`).join('')}`);
  if (has('climb')) both((k) => [0.24, 0.38, 0.52].map((s) => `<circle cx="${(lead(span * s) + trail(span * s)) / 2 + 12}" cy="${at(span * s, k)}" r="4.5" fill="${PAPER}"/>`).join(''));
  if (has('wheels')) both((k) => `<rect x="${(lead(span * 0.33) + trail(span * 0.33)) / 2 - 17}" y="${at(span * 0.33, k) - 8}" width="34" height="16" rx="7" fill="${MID}" stroke="${PAPER}" stroke-width="2"/><path d="M ${(lead(span * 0.33) + trail(span * 0.33)) / 2 - 9} ${at(span * 0.33, k) - 7} v 14 m 9 -14 v 14 m 9 -14 v 14" stroke="${INK}" stroke-width="2"/>`);
  both((k) => { const x = (lead(span * 0.72) + trail(span * 0.72)) / 2, y = at(span * 0.72, k); return has('earl') ? '' : `<circle cx="${x}" cy="${y}" r="8.5" fill="${PAPER}"/><circle cx="${x}" cy="${y}" r="4" fill="${RED}"/>`; });
  const ts = span * 0.42, tx = x2 - 44 - tech; both((k) => `<path d="M ${tx} ${Y} L ${tx + ts * sweep} ${at(ts, k)} h 17 L ${tx + 38} ${Y} Z" fill="${has('tail') ? RED : INK}" ${EDGE}/>`);
  // Body
  p.push(`<rect x="${x2 - 6}" y="${Y - pipe}" width="15" height="${pipe * 2}" rx="2" fill="${MID}" ${EDGE}/>`);
  const n = has('radar') ? 11 : 7;
  p.push(`<path d="M ${x1} ${Y - n} C ${x1 + 22} ${Y - half * 0.75} ${x1 + 45} ${Y - half} ${x1 + 85} ${Y - half} L ${x2 - 78} ${Y - half} Q ${x2 - 30} ${Y - half} ${x2} ${Y - pipe} L ${x2} ${Y + pipe} Q ${x2 - 30} ${Y + half} ${x2 - 78} ${Y + half} L ${x1 + 85} ${Y + half} C ${x1 + 45} ${Y + half} ${x1 + 22} ${Y + half * 0.75} ${x1} ${Y + n} Z" fill="${INK}" ${EDGE}/>`);
  p.push(has('radar') ? `<path d="M ${x1 + 5} ${Y - 14} Q ${x1 - 30} ${Y - 13} ${x1 - 32} ${Y} Q ${x1 - 30} ${Y + 13} ${x1 + 5} ${Y + 14} Z" fill="${MID}" ${EDGE}/>` : `<ellipse cx="${x1 + 1}" cy="${Y}" rx="3.5" ry="${n}" fill="${MID}"/>`);
  if (has('legs')) both((k) => `<path d="M ${x1 + 110} ${at(half, k)} q 45 ${9 * k} 90 0" fill="${INK}" ${EDGE}/>`);
  if (has('gatling')) p.push(`<path d="M ${x1 - 16} ${Y + n + 7} h 44 M ${x1 - 16} ${Y + n + 11} h 44 M ${x1 - 16} ${Y + n + 15} h 44" stroke="${RED}" stroke-width="2.8"/>`);
  // Everything on top of it
  const seats = has('crew') ? [x1 + 34, x1 + 72] : [x1 + 34];
  if (has('armor')) p.push(`<rect x="${x1 + 28}" y="${Y - 13}" width="${has('crew') ? 88 : 50}" height="26" rx="4" fill="none" stroke="${MID}" stroke-width="4"/>`);
  for (const x of seats) p.push(`<ellipse cx="${x + 17}" cy="${Y}" rx="18" ry="9" fill="${PALE}" stroke="${PAPER}" stroke-width="1.5"/><path d="M ${x + 13} ${Y - 8} v 16" stroke="${INK}" stroke-width="2"/>${has('seat') ? `<rect x="${x + 18}" y="${Y - 4}" width="9" height="8" rx="2" fill="${RED}"/>` : ''}`);
  if (has('sight')) p.push(`<circle cx="${x1 + 26}" cy="${Y}" r="3.5" fill="${RED}"/>`);
  if (has('camera')) p.push([0, 17].map((o) => `<circle cx="${x1 + 132 + o}" cy="${Y}" r="6.5" fill="${MID}" ${EDGE}/><circle cx="${x1 + 132 + o}" cy="${Y}" r="2.5" fill="${INK}"/>`).join(''));
  p.push(`<path d="M ${x2 - 66} ${Y} L ${x2 - 10} ${Y - 2.5} L ${x2 + 6} ${Y} L ${x2 - 10} ${Y + 2.5} Z" fill="${RED}" stroke="${PAPER}" stroke-width="1"/>`);
  d.faults.forEach((_, i) => { const x = x1 + 130 + (has('camera') ? 32 : 0) + i * 30, y = Y + (i % 2 ? 2 : -13); p.push(`<g transform="rotate(${i % 2 ? 9 : -8} ${x} ${y})"><rect x="${x}" y="${y}" width="22" height="13" fill="${PALE}"/><path d="M ${x + 3} ${y + 3} h 16 M ${x + 3} ${y + 10} h 16" stroke="${INK}" stroke-width="1.5" stroke-dasharray="2 3"/></g>`); });
  const reach = Math.max(span + (has('missiles') ? 12 : 4), half + 6);
  return `<svg viewBox="12 ${(Y - reach).toFixed(0)} 416 ${(reach * 2).toFixed(0)}" role="img" aria-label="The ${d.name} from above, weight ${d.weight.toLocaleString('en-US')} pounds${has('crew') ? ', with two seats' : ''}">${p.join('')}</svg>`;
}
