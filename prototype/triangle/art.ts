/** Planes and people, drawn as flat SVG from the state of the game (ADR 0018). */
// Copied from the first game, which had these drawings. See the git tag first-game.
const BLOCS = ['thackeray', 'oakes', 'pruitt', 'crandall', 'whitehouse'] as const;
type Bloc = (typeof BLOCS)[number];
type PersonId = Bloc | 'whitlock' | 'okafor' | 'lyle' | 'admiral';
interface Look {
  shape: 'jet' | 'delta' | 'big' | 'prop' | 'bigprop' | 'icbm';
  gun: 'none' | 'internal' | 'pod';
  hook: boolean;
  tanks: boolean;
  hump: boolean;
  rockets: boolean;
  nose: 0 | 1 | 2;
}

const INK = '#22303c', PAPER = '#efe6d0', RED = '#a8321f', MID = '#8d9a9c', PALE = '#c9cdbf';
const roundel = (x: number, y: number, r = 8) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${PAPER}"/><circle cx="${x}" cy="${y}" r="${r * 0.45}" fill="${RED}"/>`;
const svg = (box: string, body: string, label: string) => `<svg viewBox="${box}" role="img" aria-label="${label}">${body}</svg>`;

const underwing = (p: Look, y: number, shift = 0) => `
  ${p.gun === 'pod' ? `<g transform="translate(${shift} 0)"><path d="M 196 ${y + 18} l 0 9 M 232 ${y + 18} l 0 9" stroke="${INK}" stroke-width="4"/><path d="M 172 ${y + 32} Q 178 ${y + 25} 190 ${y + 25} L 244 ${y + 25} L 258 ${y + 32} L 244 ${y + 39} L 190 ${y + 39} Q 178 ${y + 39} 172 ${y + 32} Z" fill="${RED}"/></g>` : ''}
  ${p.tanks ? `<path d="M 262 ${y + 12} l 0 12" stroke="${INK}" stroke-width="5"/><path d="M 206 ${y + 29} Q 232 ${y + 19} 268 ${y + 21} Q 300 ${y + 23} 316 ${y + 29} Q 300 ${y + 37} 268 ${y + 38} Q 232 ${y + 38} 206 ${y + 29} Z" fill="${INK}" stroke="${PAPER}" stroke-width="1.5"/>` : ''}
  ${p.rockets ? `<path d="M 150 ${y + 26} l 44 0 l 9 3 l -9 3 l -44 0 l -7 -7 l 0 8 Z" fill="${RED}"/><path d="M 172 ${y + 16} l 0 10" stroke="${INK}" stroke-width="3"/>` : ''}
  ${p.hook ? `<path d="M 304 ${y + 16} L 350 ${y + 37} q 8 3 8 -6" stroke="${RED}" stroke-width="4.5" fill="none" stroke-linecap="round"/>` : ''}`;

function jetSide(p: Look): string {
  const y = 80, r = [9, 14, 20][p.nose]!, delta = p.shape === 'delta';
  const tail = delta ? `M 222 ${y - 18} L 322 14 L 346 14 L 350 ${y - 14} Z` : `M 276 ${y - 18} L 322 18 L 350 18 L 346 ${y - 14} Z`;
  return `<path d="${tail}" fill="${INK}"/><path d="M 330 22 L 346 22 L 347 36 L 322 36 Z" fill="${RED}"/>
    <path d="M 122 ${y - 17} Q 138 ${y - 40} 162 ${y - 37} Q 190 ${y - 34} 208 ${y - 20} Z" fill="${PALE}" stroke="${INK}" stroke-width="3"/><path d="M 160 ${y - 37} L 164 ${y - 19}" stroke="${INK}" stroke-width="3"/>
    ${p.hump ? `<path d="M 206 ${y - 18} Q 214 ${y - 43} 240 ${y - 41} Q 268 ${y - 40} 278 ${y - 17} Z" fill="${INK}"/><path d="M 216 ${y - 27} L 268 ${y - 27}" stroke="${MID}" stroke-width="1.5" stroke-dasharray="2 4"/>` : ''}
    <path d="M ${64 - r} ${y} Q 72 ${y - r} 104 ${y - r - 3} L 190 ${y - 22} L 330 ${y - 21} L 356 ${y - 15} L 356 ${y + 13} L 316 ${y + 19} L 150 ${y + 20} Q 92 ${y + 17} 72 ${y + 9} Z" fill="${INK}"/>
    <path d="M ${64 - r} ${y} Q 72 ${y - r} 96 ${y - r - 2} L 92 ${y + 14} Q 78 ${y + 12} 72 ${y + 9} Z" fill="${MID}"/><path d="M ${64 - r} ${y} L 34 ${y}" stroke="${INK}" stroke-width="2.5"/>
    <path d="M 152 ${y - 10} L 178 ${y - 12} L 176 ${y + 15} L 158 ${y + 14} Z" fill="${PAPER}"/><path d="M 160 ${y - 8} L 178 ${y - 9} L 176 ${y + 13} L 165 ${y + 12} Z" fill="${INK}"/>
    <path d="M ${delta ? 176 : 190} ${y + 6} L ${delta ? 330 : 300} ${y + 2} L ${delta ? 336 : 312} ${y + 7} L 214 ${y + 12} Z" fill="${MID}"/>${delta ? '' : `<path d="M 310 ${y - 2} L 352 ${y - 5} L 366 ${y} L 324 ${y + 5} Z" fill="${MID}"/>`}
    <path d="M 356 ${y - 14} L 370 ${y - 10} L 370 ${y + 9} L 356 ${y + 12} Z" fill="${MID}"/>${roundel(246, y - 6)}
    ${p.gun === 'internal' ? `<path d="M 74 ${y + 8} L 110 ${y + 12}" stroke="${PAPER}" stroke-width="3"/>` : ''}${underwing(p, y, p.tanks ? -36 : 0)}`;
}

function propSide(p: Look): string {
  const y = 80;
  return `<path d="M 300 ${y - 10} Q 306 26 330 24 Q 352 26 352 ${y - 2} Z" fill="${INK}"/><path d="M 318 34 L 346 34 L 349 48 L 311 48 Z" fill="${RED}"/>
    <path d="M 146 ${y - 20} Q 160 ${y - 44} 186 ${y - 43} Q 216 ${y - 40} 232 ${y - 20} Z" fill="${PALE}" stroke="${INK}" stroke-width="3"/><path d="M 172 ${y - 42} L 172 ${y - 20} M 200 ${y - 42} L 204 ${y - 20}" stroke="${INK}" stroke-width="3"/>
    ${p.hump ? `<path d="M 226 ${y - 16} Q 236 ${y - 40} 258 ${y - 36} Q 278 ${y - 32} 286 ${y - 12} Z" fill="${INK}"/>` : ''}
    <path d="M 74 ${y - 22} Q 92 ${y - 27} 140 ${y - 24} L 236 ${y - 21} L 356 ${y - 6} L 356 ${y + 4} L 240 ${y + 21} L 110 ${y + 24} Q 82 ${y + 24} 74 ${y + 18} Z" fill="${INK}"/>
    <path d="M 74 ${y - 22} Q 90 ${y - 26} 106 ${y - 26} L 106 ${y + 24} Q 82 ${y + 24} 74 ${y + 18} Z" fill="${MID}"/><path d="M 74 ${y - 9} Q 54 ${y - 7} 50 ${y} Q 54 ${y + 7} 74 ${y + 8} Z" fill="${RED}"/>
    <ellipse cx="66" cy="${y}" rx="4" ry="46" fill="${INK}" opacity=".32"/><path d="M 66 ${y - 46} L 66 ${y - 8} M 66 ${y + 8} L 66 ${y + 46}" stroke="${INK}" stroke-width="4" stroke-linecap="round"/>
    <path d="M 132 ${y + 9} L 254 ${y + 4} L 258 ${y + 11} L 144 ${y + 18} Z" fill="${MID}"/>${roundel(272, y - 2, 9)}${p.gun === 'internal' ? `<path d="M 112 ${y + 8} l 22 4" stroke="${PAPER}" stroke-width="4"/>` : ''}${underwing(p, y)}`;
}

function bigSide(p: Look): string {
  const y = 80, prop = p.shape === 'bigprop';
  const pod = (x: number) => prop
    ? `<path d="M ${x} ${y + 3} L ${x + 44} ${y + 5} L ${x + 44} ${y + 15} L ${x} ${y + 20} Z" fill="${INK}" stroke="${PAPER}" stroke-width="1.5"/><path d="M ${x - 3} ${y - 14} L ${x - 3} ${y + 38}" stroke="${INK}" stroke-width="3.5" stroke-linecap="round"/><circle cx="${x - 3}" cy="${y + 12}" r="4" fill="${RED}"/>`
    : `<path d="M ${x} ${y + 21} l 42 -2 l 8 5 l -8 6 l -42 2 Z" fill="${INK}" stroke="${PAPER}" stroke-width="1.5"/><path d="M ${x + 18} ${y + 8} l 6 14" stroke="${INK}" stroke-width="5"/>`;
  return `<path d="M 306 ${y - 16} L 344 10 L 372 10 L 366 ${y - 8} Z" fill="${INK}"/><path d="M 342 16 L 369 16 L 367 32 L 331 32 Z" fill="${RED}"/>
    ${p.hump ? `<path d="M 176 ${y - 22} Q 186 ${y - 46} 214 ${y - 45} Q 244 ${y - 44} 254 ${y - 21} Z" fill="${INK}"/>` : ''}
    <path d="M 26 ${y + 4} Q 28 ${y - 16} 58 ${y - 22} L 90 ${y - 26} L 300 ${y - 22} L 382 ${y - 12} L 382 ${y - 4} L 290 ${y + 20} L 70 ${y + 22} Q 30 ${y + 20} 26 ${y + 4} Z" fill="${INK}"/>
    <path d="M 48 ${y - 12} L 60 ${y - 21} L 88 ${y - 23} L 88 ${y - 13} Z" fill="${PALE}"/><path d="M 60 ${y - 21} L 60 ${y - 12} M 74 ${y - 22} L 74 ${y - 12}" stroke="${INK}" stroke-width="2.5"/>
    ${prop ? [108, 126, 234, 252, 270].map((x) => `<circle cx="${x}" cy="${y - 9}" r="3.4" fill="${PALE}"/>`).join('') : `<path d="M 34 ${y + 12} Q 46 ${y + 20} 62 ${y + 20} L 62 ${y + 8} L 34 ${y + 4} Z" fill="${MID}"/>`}
    <path d="M 120 ${y + 5} L 268 ${y - 2} L 276 ${y + 5} L 140 ${y + 14} Z" fill="${MID}"/>${pod(132)}${pod(190)}
    <path d="M 334 ${y - 10} L 384 ${y - 16} L 392 ${y - 11} L 346 ${y - 3} Z" fill="${MID}"/>${roundel(306, y - 4, 9)}`;
}

const icbmSide = () => `<g transform="translate(18 0)"><path d="M 20 78 Q 42 60 76 58 L 300 58 L 312 50 L 330 50 L 322 78 L 330 106 L 312 106 L 300 98 L 76 98 Q 42 96 20 78 Z" fill="${INK}"/><path d="M 20 78 Q 42 60 76 58 L 76 98 Q 42 96 20 78 Z" fill="${RED}"/><path d="M 180 58 L 180 98 M 188 58 L 188 98" stroke="${PAPER}" stroke-width="2.5"/>${roundel(130, 78, 10)}<path d="M 326 64 L 344 58 L 344 98 L 326 92 Z" fill="${MID}"/></g>`;

export const plane = (p: Look, name: string): string =>
  svg('20 4 380 126', p.shape === 'icbm' ? icbmSide() : p.shape === 'prop' ? propSide(p) : p.shape === 'big' || p.shape === 'bigprop' ? bigSide(p) : jetSide(p), `Side view of ${name}`);

// ---- People

interface Face {
  skin: [string, string];
  hair: string;
  style: 'swept' | 'cap' | 'bun' | 'slick' | 'crop' | 'bald' | 'curl';
  coat: string;
  neck: 'bow' | 'tie' | 'medals' | 'collar' | 'scarf';
  wide?: number;
  glasses?: boolean;
  mustache?: string;
  smile: 'grin' | 'line' | 'small' | 'down';
  wall: (c: boolean) => string;
}
const dim = (c: boolean, light: string, dark: string) => (c ? dark : light);
const FACE: Record<PersonId, Face> = {
  crandall: { skin: ['#dcae88', '#c08e69'], hair: '#f0ece0', style: 'swept', coat: '#2f4152', neck: 'bow', wide: 4, smile: 'grin',
    wall: (c) => `<g transform="translate(12 22)"><path d="M 0 22 L 34 16 Q 62 -4 98 14 L 122 0 L 116 20 L 126 38 L 100 26 Q 66 40 36 22 Z" fill="${dim(c, '#54758a', '#2b3f4a')}"/><path d="M 52 7 L 64 -10 L 88 8 Z" fill="${dim(c, '#3f5c6e', '#2b3f4a')}"/></g>` },
  thackeray: { skin: ['#c98f6b', '#a87150'], hair: '#5a4a3a', style: 'cap', coat: '#4c5a48', neck: 'medals', mustache: '#5a4a3a', smile: 'line',
    wall: (c) => `<g fill="${dim(c, '#8b8f79', '#33352c')}"><path d="M 20 62 L 72 34 L 82 38 L 48 66 L 70 76 L 66 82 L 34 74 Z"/><path d="M 96 34 L 148 6 L 158 10 L 124 38 L 146 48 L 142 54 L 110 46 Z"/></g>` },
  oakes: { skin: ['#e0b596', '#c4937a'], hair: '#cfcabb', style: 'cap', coat: '#3a4a63', neck: 'medals', wide: 9, smile: 'down',
    wall: (c) => `<g fill="${dim(c, '#8b8f79', '#33352c')}"><path d="M 14 48 L 164 34 L 170 42 L 100 54 L 60 84 L 48 84 L 72 56 L 16 58 Z"/><circle cx="66" cy="60" r="6"/><circle cx="96" cy="55" r="6"/></g>` },
  pruitt: { skin: ['#8a5d43', '#6e4731'], hair: '#2b2320', style: 'bun', coat: '#6d5a3f', neck: 'collar', wide: -7, glasses: true, smile: 'line',
    wall: (c) => `<g fill="${dim(c, '#a28f68', '#38342a')}">${[0, 1, 2].map((r) => [0, 1, 2, 3].map((x) => `<rect x="${14 + x * 42}" y="${16 + r * 40}" width="36" height="34"/><rect x="${27 + x * 42}" y="${30 + r * 40}" width="10" height="4" fill="${PAPER}" opacity=".6"/>`).join('')).join('')}</g>` },
  whitehouse: { skin: ['#e6c3a4', '#c99f80'], hair: '#7a5230', style: 'slick', coat: '#3c3f46', neck: 'tie', wide: -4, smile: 'small',
    wall: (c) => `<g fill="${dim(c, '#e6dcc0', '#57524a')}"><rect x="22" y="26" width="12" height="150"/><rect x="62" y="26" width="12" height="150"/><rect x="152" y="26" width="12" height="150"/><path d="M 10 24 L 90 -8 L 176 24 Z"/></g>` },
  whitlock: { skin: ['#d8b79c', '#b5917a'], hair: '#3a3733', style: 'curl', coat: '#5c5648', neck: 'scarf', wide: -5, glasses: true, smile: 'small',
    wall: (c) => `<g fill="${PAPER}" opacity="${c ? 0.25 : 0.9}"><rect x="18" y="24" width="46" height="36" transform="rotate(-6 40 40)"/><rect x="92" y="14" width="46" height="36" transform="rotate(4 110 30)"/></g><path d="M 60 40 L 98 32" stroke="${RED}" stroke-width="2"/>` },
  okafor: { skin: ['#6b4530', '#523322'], hair: '#1d1917', style: 'crop', coat: '#66704f', neck: 'scarf', smile: 'small',
    wall: (c) => `<path d="M 0 96 L 190 96" stroke="${dim(c, '#8d8567', '#35322a')}" stroke-width="5"/><g fill="${dim(c, '#8b8f79', '#33352c')}"><path d="M 24 96 L 34 58 L 60 58 L 66 96 Z"/><path d="M 100 96 L 112 48 L 132 48 L 144 96 Z"/></g>` },
  lyle: { skin: ['#f0c9a8', '#d6a282'], hair: '#caa04a', style: 'slick', coat: '#7b3b4a', neck: 'tie', smile: 'grin',
    wall: (c) => `<g><rect x="18" y="18" width="110" height="72" fill="${dim(c, '#7fa3a8', '#2f3f42')}"/><path d="M 18 70 L 54 40 L 78 62 L 98 48 L 128 72 L 128 90 L 18 90 Z" fill="${dim(c, '#5b7a5c', '#26332a')}"/><rect x="18" y="18" width="110" height="72" fill="none" stroke="#7a5a3c" stroke-width="5"/></g>` },
  admiral: { skin: ['#b98262', '#99674b'], hair: '#8f8a80', style: 'cap', coat: '#1f2b45', neck: 'medals', mustache: '#8f8a80', smile: 'down',
    wall: (c) => `<g fill="none" stroke="${dim(c, '#7a5a3c', '#3a3026')}" stroke-width="7"><circle cx="70" cy="58" r="34"/><path d="M 70 10 L 70 106 M 22 58 L 118 58 M 36 24 L 104 92 M 104 24 L 36 92" stroke-width="4"/></g>` },
};

export function portrait(who: PersonId, closed: boolean): string {
  const f = FACE[who], c = closed, w = f.wide ?? 0, id = `${who}${c ? 'c' : 'o'}`;
  const [skin, shade] = f.skin;
  const cap = f.style === 'cap';
  const hair = {
    swept: `<path d="M 78 128 Q 66 62 112 60 Q 134 44 164 62 Q 196 76 182 128 Q 176 98 152 96 Q 116 104 94 94 Q 82 104 78 128 Z" fill="${f.hair}"/>`,
    cap: `<path d="M ${78 - w} 126 L ${78 - w} 104 L ${182 + w} 104 L ${182 + w} 126 Q 176 112 130 112 Q 84 112 ${78 - w} 126 Z" fill="${f.hair}"/><path d="M ${70 - w} 92 Q 74 46 130 44 Q 186 46 ${190 + w} 92 L ${180 + w} 104 L ${80 - w} 104 Z" fill="${f.coat}"/><path d="M ${80 - w} 98 L ${180 + w} 98 L ${180 + w} 108 L ${80 - w} 108 Z" fill="#1a1f24"/><path d="M ${84 - w} 108 Q 130 128 ${176 + w} 108 L ${168 + w} 118 Q 130 132 ${92 - w} 118 Z" fill="#11161a"/><circle cx="130" cy="78" r="9" fill="#d2a84a"/><path d="M 118 78 h 24" stroke="#d2a84a" stroke-width="3"/>`,
    bun: `<circle cx="130" cy="54" r="19" fill="${f.hair}"/><path d="M ${80 - w} 140 Q 72 74 130 70 Q 188 74 ${180 + w} 140 Q 172 102 130 98 Q 88 102 ${80 - w} 140 Z" fill="${f.hair}"/>`,
    slick: `<path d="M ${80 - w} 126 Q 74 70 126 66 Q 184 66 ${180 + w} 126 Q 176 102 160 92 Q 118 100 100 88 Q 86 100 ${80 - w} 126 Z" fill="${f.hair}"/><path d="M 100 84 Q 130 74 164 86" stroke="${PAPER}" stroke-width="2" opacity=".4" fill="none"/>`,
    crop: `<path d="M ${81 - w} 122 Q 78 72 130 70 Q 182 72 ${179 + w} 122 Q 174 98 130 94 Q 86 98 ${81 - w} 122 Z" fill="${f.hair}"/>`,
    bald: '',
    curl: `<g fill="${f.hair}">${[[88, 100, 15], [98, 80, 16], [120, 70, 18], [144, 72, 18], [164, 84, 16], [173, 104, 14]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}"/>`).join('')}</g>`,
  }[f.style];
  const neck = {
    bow: `<path d="M 100 216 L 130 262 L 160 216 Z" fill="#f0ece0"/><path d="M 130 236 L 106 224 L 106 250 Z M 130 236 L 154 224 L 154 250 Z" fill="${RED}"/><circle cx="130" cy="237" r="5.5" fill="#7d2315"/>`,
    tie: `<path d="M 100 216 L 130 262 L 160 216 Z" fill="#f0ece0"/><path d="M 122 224 L 138 224 L 135 236 L 142 292 L 118 292 L 125 236 Z" fill="${who === 'lyle' ? '#d2a84a' : INK}"/>`,
    medals: `<path d="M 104 218 L 130 250 L 156 218 Z" fill="#d9d2ba"/><path d="M 125 226 L 135 226 L 138 270 L 122 270 Z" fill="${INK}"/><g>${[0, 1, 2].map((x) => `<rect x="${166 + x * 16}" y="258" width="14" height="6" fill="${[RED, '#d2a84a', '#54758a'][x]}"/><rect x="${166 + x * 16}" y="267" width="14" height="6" fill="${['#d2a84a', '#5b7a5c', RED][x]}"/>`).join('')}</g>`,
    collar: `<path d="M 98 216 L 130 250 L 162 216 L 172 236 L 136 264 L 124 264 L 88 236 Z" fill="${PAPER}"/><circle cx="130" cy="256" r="5" fill="#54758a"/>`,
    scarf: `<path d="M 92 214 Q 130 246 168 214 L 172 236 Q 130 264 88 236 Z" fill="${who === 'okafor' ? PAPER : '#8d6f4a'}"/>`,
  }[f.neck];
  const eyes = c
    ? `<path d="M 100 147 h 17 M 143 147 h 17" stroke="${INK}" stroke-width="4.5" stroke-linecap="round"/><path d="M 101 155 q 8 5 16 0 M 143 155 q 8 5 16 0" stroke="${shade}" stroke-width="2.5" fill="none"/>`
    : `<circle cx="109" cy="146" r="4.5" fill="${INK}"/><circle cx="151" cy="146" r="4.5" fill="${INK}"/>`;
  const browColor = f.style === 'cap' || f.style === 'swept' ? f.hair : f.hair;
  const brows = c ? `<path d="M 97 132 L 120 136" stroke="${browColor}" stroke-width="6" stroke-linecap="round"/><path d="M 140 ${who === 'crandall' ? 131 : 136} L 164 ${who === 'crandall' ? 121 : 131}" stroke="${browColor}" stroke-width="6" stroke-linecap="round"/>`
    : `<path d="M 97 ${cap ? 134 : 130} Q 108 ${cap ? 127 : 122} 120 ${cap ? 133 : 129} M 140 ${cap ? 133 : 129} Q 152 ${cap ? 127 : 122} 163 ${cap ? 134 : 130}" stroke="${browColor}" stroke-width="6" stroke-linecap="round" fill="none"/>`;
  const mouth = c
    ? { grin: 'M 112 192 Q 134 197 152 184', line: 'M 114 191 L 146 191', small: 'M 116 190 Q 130 195 146 188', down: 'M 114 194 Q 130 186 146 194' }[f.smile]
    : { grin: '', line: 'M 112 190 Q 130 193 148 190', small: 'M 112 188 Q 130 200 148 188', down: 'M 112 195 Q 130 184 148 195' }[f.smile];
  const grin = `<path d="M 103 182 Q 130 190 157 182 Q 152 208 130 208 Q 108 208 103 182 Z" fill="${INK}"/><path d="M 107 185 Q 130 192 153 185 L 151 193 Q 130 199 109 193 Z" fill="#fff"/>`;
  const body = `<defs><clipPath id="f${id}"><rect width="260" height="300"/></clipPath><radialGradient id="l${id}" cx=".28" cy=".3" r=".85"><stop offset="0" stop-color="#ffd98a" stop-opacity=".5"/><stop offset=".55" stop-color="#ffd98a" stop-opacity=".1"/><stop offset="1" stop-color="#000" stop-opacity=".45"/></radialGradient></defs>
    <g clip-path="url(#f${id})"><rect width="260" height="300" fill="${c ? '#46423a' : '#c8bd9d'}"/>
    ${c ? `<rect x="190" y="40" width="70" height="260" fill="#2e2a24"/><rect x="201" y="54" width="48" height="84" fill="none" stroke="#46423a" stroke-width="3"/><circle cx="200" cy="176" r="5" fill="#d2a84a"/>` : `<rect x="190" y="40" width="70" height="260" fill="#fbf3d9"/><path d="M 190 40 L 208 54 L 208 300 L 190 300 Z" fill="#7a5a3c"/><circle cx="202" cy="180" r="4" fill="#d2a84a"/>`}
    ${f.wall(c)}<g transform="${c ? 'translate(-10 12) rotate(-4 130 200) scale(1.06)' : ''}">
    <path d="M ${22 - w} 306 Q ${26 - w} 236 92 222 L 168 222 Q ${234 + w} 236 ${238 + w} 306 Z" fill="${f.coat}"/><path d="M 108 200 L 152 200 L 154 226 L 130 240 L 106 226 Z" fill="${shade}"/>${neck}
    <ellipse cx="${80 - w}" cy="148" rx="9" ry="15" fill="${shade}"/><ellipse cx="${180 + w}" cy="148" rx="9" ry="15" fill="${shade}"/>
    <path d="M ${82 - w} 122 Q ${82 - w} 78 130 78 Q ${178 + w} 78 ${178 + w} 122 L ${180 + w} 176 Q ${174 + w} 224 130 226 Q ${86 - w} 224 ${80 - w} 176 Z" fill="${skin}"/>
    <path d="M ${80 - w} 176 Q ${86 - w} 224 130 226 Q ${174 + w} 224 ${180 + w} 176 Q ${168 + w} 210 130 212 Q ${92 - w} 210 ${80 - w} 176 Z" fill="${shade}"/>
    ${hair}${brows}${eyes}${f.glasses ? `<g fill="none" stroke="${who === 'pruitt' ? '#d2a84a' : INK}" stroke-width="3"><circle cx="109" cy="148" r="15"/><circle cx="151" cy="148" r="15"/><path d="M 124 146 h 12"/></g>` : ''}
    <path d="M 130 142 Q 119 166 125 171 Q 131 175 138 170" stroke="${shade}" stroke-width="4" fill="none" stroke-linecap="round"/>
    ${f.mustache ? `<path d="M 104 184 Q 118 172 130 179 Q 142 172 156 184 Q 142 188 130 185 Q 118 188 104 184 Z" fill="${f.mustache}"/>` : ''}
    ${!c && f.smile === 'grin' ? grin : `<path d="${mouth}" stroke="${INK}" stroke-width="4" fill="none" stroke-linecap="round"/>`}
    </g>${c ? `<rect width="260" height="300" fill="url(#l${id})"/>` : ''}</g>`;
  return svg('0 0 260 300', body, `Portrait, door ${c ? 'closed' : 'open'}`);
}
