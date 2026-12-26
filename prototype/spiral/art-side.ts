/** PROTOTYPE. The plane from the side, drawn from its weight. The wings never grow. */
import * as M from './model.ts';
import type { Design } from './model.ts';
import { INK, RED, MID, PALE, PAPER } from './art-ink.ts';

export function side(d: Design): string {
  const plain = d.name === 'Lancer' ? M.lancer(d.long) : M.blank(d.begun, d.long, d.tech), fat = d.weight / plain.weight, y = 105, h = Math.max(8, Math.min(62, (d.long ? 17 : 11) + (fat - 1) * 48)), x1 = 96 - Math.min(14, (d.begun - 1949) * 5), x2 = 330 + (d.long ? 34 : 0) + Math.min(40, Math.max(0, d.frame - plain.frame) / 150), has = (i: string) => d.items.includes(i), e = Math.min(h * 0.95, 11 + d.engines * 5), top = y - h, bot = y + h;
  const nose = has('radar') ? 19 : 7, seat2 = has('crew'), L = x2 - x1;
  const p: string[] = [];
  p.push(`<path d="M ${x2 - 62} ${top + 6} L ${x2 - 22} ${top - 42} L ${x2 + 4} ${top - 42} L ${x2 + 2} ${y} Z" fill="${INK}"/><path d="M ${x2 - 17} ${top - 37} l 18 0 l -1 13 l -25 0 Z" fill="${RED}"/>`);
  if (has('camera')) p.push(`<rect x="${x1 + 172}" y="${top - 15}" width="28" height="19" fill="${INK}"/><circle cx="${x1 + 180}" cy="${top - 20}" r="8" fill="${MID}" stroke="${INK}" stroke-width="2.5"/><circle cx="${x1 + 194}" cy="${top - 18}" r="6" fill="${MID}" stroke="${INK}" stroke-width="2.5"/>`);
  for (const cx of seat2 ? [x1 + 24, x1 + 68] : [x1 + 24]) p.push(`<path d="M ${cx} ${top + 10} Q ${cx + 10} ${top - 22} ${cx + 30} ${top - 20} Q ${cx + 48} ${top - 15} ${cx + 54} ${top + 10} Z" fill="${PALE}" stroke="${INK}" stroke-width="3"/>`);
  p.push(`<path d="M ${x1 - 48} ${y + 2} Q ${x1 - 34} ${y - nose} ${x1} ${y - Math.max(nose, h * 0.8)} Q ${x1 + 30} ${top} ${x1 + 76} ${top} L ${x2 - 70} ${top + 1} Q ${x2 - 18} ${top + 4} ${x2} ${y - e} L ${x2} ${y + e} Q ${x2 - 20} ${bot - 2} ${x2 - 74} ${bot} L ${x1 + 66} ${bot} Q ${x1} ${bot} ${x1 - 26} ${y + Math.max(nose, 8)} Q ${x1 - 44} ${y + 8} ${x1 - 48} ${y + 2} Z" fill="${INK}"/>`);
  if (has('radar')) p.push(`<ellipse cx="${x1 - 32}" cy="${y + 1}" rx="22" ry="19" fill="${MID}"/><path d="M ${x1 - 36} ${y - 27} q 5 -6 0 -12 q -5 -6 0 -12 M ${x1 - 26} ${y - 25} q 5 -6 0 -12" stroke="${MID}" stroke-width="2.5" fill="none"/>`);
  p.push(`<path d="M ${x2} ${y - e} l 16 4 l 0 ${2 * e - 8} l -16 4 Z" fill="${MID}"/>`);
  if (d.engines > 1) p.push(`<path d="M ${x2 + 18} ${y - e / 2} l ${10 + 6 * d.engines} ${e / 2} l ${-10 - 6 * d.engines} ${e / 2} Z" fill="${RED}"/>`);
  p.push(`<path d="M ${x1 + L * 0.36} ${y + 5} L ${x1 + L * 0.68} ${y} L ${x1 + L * 0.72} ${y + 7} L ${x1 + L * 0.44} ${y + 13} Z" fill="${MID}" stroke="${PAPER}" stroke-width="1.5"/>`);
  p.push(`<circle cx="${x1 + L * 0.78}" cy="${y - 6}" r="9" fill="${PAPER}"/><circle cx="${x1 + L * 0.78}" cy="${y - 6}" r="4" fill="${RED}"/>`);
  if (has('earl')) p.push([0.2, 0.32].map((f) => `<path d="M ${x1 + L * f} ${y - 4} q 9 13 18 0" stroke="#d2a84a" stroke-width="4" fill="none"/>`).join(''));
  if (has('armor')) p.push(`<path d="M ${x1 + 20} ${bot - 1} L ${x2 - 60} ${bot - 1}" stroke="${MID}" stroke-width="8"/>`);
  if (has('tanks')) p.push(`<path d="M ${x1 + 118} ${bot + 8} q 40 -10 86 3 q -46 14 -86 -3" fill="${INK}" stroke="${PAPER}" stroke-width="1.5"/><path d="M ${x1 + 158} ${bot - 4} v 10" stroke="${INK}" stroke-width="5"/>`);
  if (has('rockets')) p.push(`<path d="M ${x1 + 44} ${bot + 9} l 58 0 l 9 3 l -9 3 l -58 0 l -8 -7 l 0 9 Z" fill="${RED}"/><path d="M ${x1 + 74} ${bot - 2} v 11" stroke="${INK}" stroke-width="3"/>`);
  if (has('missiles')) p.push(`<path d="M ${x1 + 150} ${y + 22} l 54 0 l 10 3 l -10 3 l -54 0 l -9 -7 l 0 8 Z" fill="${PAPER}" stroke="${INK}" stroke-width="1.5"/>`);
  if (has('gatling')) p.push(`<path d="M ${x1 - 34} ${y + 15} h 34 M ${x1 - 34} ${y + 19} h 34 M ${x1 - 34} ${y + 23} h 34" stroke="${RED}" stroke-width="2.5"/>`);
  else if (has('cannon')) p.push(`<path d="M ${x1 - 26} ${y + 14} h 30 M ${x1 - 20} ${y + 21} h 28" stroke="${MID}" stroke-width="4.5"/>`);
  else if (!has('rockets')) p.push(`<path d="M ${x1 - 6} ${y + 6} h 18 M ${x1 - 4} ${y + 11} h 18" stroke="${PALE}" stroke-width="2"/>`);
  if (has('bombs')) p.push(`<path d="M ${x1 + 92} ${bot + 16} q 10 -13 38 -12 l 14 -8 l 0 40 l -14 -8 q -28 1 -38 -12" fill="${MID}" stroke="${INK}" stroke-width="2.5"/>`);
  if (has('hook')) p.push(`<path d="M ${x2 - 42} ${bot - 4} L ${x2 - 4} ${bot + 20} q 9 3 8 -7" stroke="${RED}" stroke-width="5" fill="none" stroke-linecap="round"/>`);
  if (has('wheels')) p.push([x1 + 26, x2 - 92].map((x) => `<path d="M ${x} ${bot - 4} v 22" stroke="${INK}" stroke-width="5"/><circle cx="${x}" cy="${bot + 24}" r="13" fill="${INK}"/><circle cx="${x}" cy="${bot + 24}" r="5" fill="${PALE}"/>`).join(''));
  d.faults.forEach((_, i) => { const px = x1 + 86 + i * 44; p.push(`<g transform="rotate(${i % 2 ? 9 : -8} ${px} ${y - 10})"><rect x="${px}" y="${y - 17}" width="24" height="16" fill="${PALE}"/><path d="M ${px + 4} ${y - 13} h 16 M ${px + 4} ${y - 5} h 16" stroke="${INK}" stroke-width="1.5" stroke-dasharray="2 3"/></g>`); });
  return `<svg viewBox="20 ${Math.min(30, top - 48)} 440 ${Math.max(178, bot + 42) - Math.min(30, top - 48)}" role="img" aria-label="Side view of the ${d.name}, weight ${d.weight.toLocaleString('en-US')} pounds">${p.join('')}</svg>`;
}

