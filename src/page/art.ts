/** Planes and people as pixel art. Everything is drawn on a small grid of colored squares, then written out as SVG, so it stays sharp at any size. */
import * as M from '../rules/model.ts';
import type { Design, Who } from '../rules/model.ts';

const LINE = '#3b2f5c',
  WHITE = '#fffdf2',
  RED = '#e4474f',
  STEEL = '#9aa3bd',
  DARK = '#5d6485',
  GLASS = '#8fe3f5',
  GOLD = '#f7c948',
  WOOD = '#c98b4a';
type Pt = [number, number];
class Grid {
  w: number;
  h: number;
  c: (string | null)[];
  constructor(w: number, h: number) {
    this.w = w;
    this.h = h;
    this.c = Array(w * h).fill(null);
  }
  px(x: number, y: number, k: string | null) {
    x = Math.round(x);
    y = Math.round(y);
    if (x >= 0 && y >= 0 && x < this.w && y < this.h) this.c[y * this.w + x] = k;
  }
  rect(x: number, y: number, w: number, h: number, k: string) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) this.px(x + i, y + j, k);
  }
  oval(cx: number, cy: number, rx: number, ry: number, k: string, when: (x: number, y: number) => boolean = () => true) {
    for (let y = Math.floor(cy - ry); y <= cy + ry; y++)
      for (let x = Math.floor(cx - rx); x <= cx + rx; x++)
        if (((x - cx) / (rx + 0.3)) ** 2 + ((y - cy) / (ry + 0.3)) ** 2 <= 1 && when(x, y)) this.px(x, y, k);
  }
  poly(p: Pt[], k: string) {
    for (let y = 0; y < this.h; y++)
      for (let x = 0; x < this.w; x++) {
        let inside = false;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const [xi, yi] = p[i]!,
            [xj, yj] = p[j]!;
          if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inside = !inside;
        }
        if (inside) this.px(x, y, k);
      }
  }
  /** A dark line around everything drawn so far. */
  outline(k = LINE) {
    const was = [...this.c],
      full = (x: number, y: number) => x >= 0 && y >= 0 && x < this.w && y < this.h && was[y * this.w + x] !== null;
    for (let y = 0; y < this.h; y++)
      for (let x = 0; x < this.w; x++)
        if (!full(x, y) && (full(x - 1, y) || full(x + 1, y) || full(x, y - 1) || full(x, y + 1))) this.px(x, y, k);
  }
  svg(label: string): string {
    const by = new Map<string, string>();
    for (let y = 0; y < this.h; y++)
      for (let x = 0; x < this.w;) {
        const k = this.c[y * this.w + x]!;
        let n = 1;
        while (x + n < this.w && this.c[y * this.w + x + n] === k) n++;
        if (k) by.set(k, `${by.get(k) ?? ''}M${x} ${y}h${n}v1h-${n}z`);
        x += n;
      }
    return `<svg class="pixel" viewBox="0 0 ${this.w} ${this.h}" shape-rendering="crispEdges" ${label ? `role="img" aria-label="${label}"` : 'aria-hidden="true"'}>${[...by].map(([k, d]) => `<path fill="${k}" d="${d}"/>`).join('')}</svg>`;
  }
}
/** Each new plane has its own color: main, light, shade. */
const PAINT: Record<string, [string, string, string]> = {
  Lancer: ['#5fb0ee', '#a9dcff', '#3f83c4'],
  Halberd: ['#ff8a6b', '#ffc2a6', '#d65f4c'],
  Partisan: ['#6fcf83', '#b6f0b8', '#469e68'],
  Glaive: ['#b88cf0', '#dcc4ff', '#8a5fc9'],
  Poleaxe: ['#ffcb52', '#ffe9a0', '#d79a2c'],
};

/** The plane from above, nose to the left, and rather fatter than life. Width is weight, sweep is technology, the jet pipe is thrust. */
export function pixelPlane(d: Design): string {
  const g = new Grid(112, 80),
    plain = d.name === 'Lancer' ? M.lancer(d.long) : M.blank(d.begun, d.long, d.tech),
    has = (i: string) => d.items.includes(i),
    tech = Math.min(8, d.tech),
    Y = 40,
    [main, light, shade] = PAINT[d.name] ?? ['#c3c9d9', '#eef1f8', '#8f97b0'];
  const len = 58 + (d.long ? 10 : 0) + tech * 1.2 + Math.min(8, Math.max(0, d.frame - plain.frame) / 500),
    x1 = 16,
    x2 = x1 + len,
    fat = d.weight / plain.weight - 1,
    half = Math.round(Math.max(6, Math.min(13, (d.long ? 8.5 : 6.5) + fat * 16))),
    pipe = Math.round(Math.min(half, 3 + Math.sqrt(d.thrust) / 45));
  const span = Math.round((d.long ? 33 : 29) - tech * 0.5),
    sweep = 0.45 + tech * 0.09,
    root = 21 + tech,
    wx = x1 + len * 0.36,
    tip = 9 - tech * 0.4;
  const lead = (s: number) => wx + s * sweep,
    trail = (s: number) => wx + root + (lead(span) + tip - wx - root) * (s / span),
    both = (f: (k: 1 | -1) => void) => {
      f(-1);
      f(1);
    };
  const wing = (k: number, a: number, b: number, c: string) =>
    g.poly(
      [
        [lead(a), Y + a * k],
        [lead(b), Y + b * k],
        [trail(b), Y + b * k],
        [trail(a), Y + a * k],
      ],
      c,
    );
  // Under the wings
  both((k) => {
    if (has('tanks')) g.oval(lead(span * 0.62) + 2, Y + span * 0.62 * k, 11, 2, STEEL);
    if (has('bombs')) {
      g.oval(lead(span * 0.42) - 1, Y + span * 0.42 * k, 8, 2.4, DARK);
      g.px(lead(span * 0.42) - 6, Y + span * 0.42 * k, RED);
    }
    if (has('rockets')) g.rect(lead(span * 0.8) - 5, Y + span * 0.8 * k - 2, 9, 4, RED);
    if (has('radarmissiles'))
      for (const s of [0.36, 0.56]) {
        g.rect(lead(span * s) - 7, Y + span * s * k, 13, 2, WHITE);
        g.rect(lead(span * s) - 9, Y + span * s * k, 2, 2, DARK);
      }
    if (has('missiles')) {
      g.rect(lead(span) - 5, Y + (span + 1) * k, 15, 2, WHITE);
      g.rect(lead(span) - 6, Y + (span + 1) * k, 2, 2, RED);
    }
    const guns = has('cannon')
      ? [0.34, 0.42]
      : has('rockets') || has('gatling') || has('atomic') || has('radarmissiles')
        ? []
        : [0.3, 0.36, 0.42];
    for (const s of guns) g.rect(lead(span * s) - (has('cannon') ? 6 : 3), Math.round(Y + span * s * k), has('cannon') ? 8 : 5, 1, DARK);
    wing(k, 0, span, main);
    wing(k, span - 4, span, light);
    if (has('earl')) {
      wing(k, span * 0.5, span, WOOD);
      for (const s of [0.6, 0.72, 0.84]) g.rect(lead(span * s) + 1, Math.round(Y + span * s * k), 6, 1, '#94602c');
    }
    const tx = x2 - 13,
      ts = span * 0.45;
    g.poly(
      [
        [tx, Y],
        [tx + ts * sweep, Y + ts * k],
        [tx + ts * sweep + 6, Y + ts * k],
        [tx + 12, Y],
      ],
      has('tail') ? RED : main,
    );
  });
  g.rect(x2 - 3, Y - pipe, 5, pipe * 2, DARK);
  // The body, fat in the middle and round at the nose
  for (let x = x1; x < x2; x++) {
    const u = (x - x1) / len,
      r = Math.round(u < 0.28 ? half * Math.sqrt(1 - ((0.28 - u) / 0.29) ** 2) : u < 0.7 ? half : half + (pipe - half) * ((u - 0.7) / 0.3));
    for (let y = -r; y < r; y++) g.px(x, Y + y, y < -r * 0.45 ? light : y >= r * 0.5 ? shade : main);
  }
  if (has('radar')) g.oval(x1 + 2, Y - 0.5, 6, 5, STEEL);
  if (has('atomic')) {
    g.rect(x1 + 10, Y + half - 1, 20, 4, WHITE);
    g.rect(x1 + 6, Y + half, 4, 2, RED);
    g.rect(x1 + 17, Y + half, 3, 2, GOLD);
  }
  if (has('probe')) {
    g.rect(x1 - 8, Y - half + 1, 18, 1, DARK);
    g.rect(x1 - 10, Y - half, 3, 3, GOLD);
  }
  if (has('gatling')) for (const o of [2, 4]) g.rect(x1 - 7, Y + half - 5 + o, 12, 1, DARK);
  if (has('hook')) g.rect(x2 - 2, Y + pipe + 1, 9, 2, GOLD);
  g.outline();
  // Fire, which has no outline
  if (d.engines) {
    const f = 3 + d.engines * 2;
    for (let i = 0; i < f; i++) {
      const r = Math.round((pipe - 1) * (1 - i / f));
      g.rect(x2 + 3 + i, Y - r, 1, Math.max(1, r * 2), i < f / 2 ? GOLD : '#ff8b3d');
    }
  }
  // On top: stars, a stripe, then whatever people asked for
  if (!has('earl'))
    both((k) => {
      const x = Math.round((lead(span * 0.7) + trail(span * 0.7)) / 2),
        y = Math.round(Y + span * 0.7 * k);
      g.oval(x, y, 3, 3, WHITE);
      g.rect(x - 1, y - 1, 3, 3, RED);
    });
  g.rect(x2 - 17, Y - 1, 16, 2, shade);
  g.rect(x2 - 9, Y - 1, 8, 2, RED);
  if (has('climb'))
    both((k) => {
      for (const s of [0.36, 0.5]) g.rect((lead(span * s) + trail(span * s)) / 2, Y + span * s * k - 1, 2, 2, LINE);
    });
  if (has('flaps'))
    both((k) =>
      g.poly(
        [
          [trail(span * 0.3) - 4, Y + span * 0.3 * k],
          [trail(span * 0.68) - 4, Y + span * 0.68 * k],
          [trail(span * 0.68), Y + span * 0.68 * k],
          [trail(span * 0.3), Y + span * 0.3 * k],
        ],
        WHITE,
      ),
    );
  if (has('hardy'))
    both((k) => {
      const x = Math.round((lead(span * 0.42) + trail(span * 0.42)) / 2) + 3,
        y = Math.round(Y + span * 0.42 * k);
      g.rect(x - 3, y - 2, 7, 4, STEEL);
      g.px(x - 2, y - 1, LINE);
      g.px(x + 2, y, LINE);
    });
  if (has('legs')) both((k) => g.oval(x1 + len * 0.6, Y + (half - 2) * k, 7, 1, shade));
  if (has('armor')) g.rect(x1 + 8, Y - 5, has('crew') ? 27 : 17, 10, DARK);
  for (const x of has('crew') ? [x1 + 15, x1 + 26] : [x1 + 16]) {
    g.oval(x, Y - 0.5, 6, 4, LINE);
    g.oval(x, Y - 0.5, 5, 3, GLASS);
    g.rect(x - 3, Y - 3, 3, 1, WHITE);
    g.px(x - 4, Y - 2, WHITE);
    if (has('seat')) g.rect(x + 2, Y - 1, 2, 2, RED);
  }
  if (has('sight')) g.rect(x1 + 7, Y - 1, 2, 2, RED);
  if (has('transistors')) for (const o of [0, 3, 6]) g.px(x1 + len * 0.44 + o, Y - 1, '#7dffb0');
  if (has('camera'))
    for (const o of [0, 6]) {
      g.oval(x1 + len * 0.56 + o, Y, 2, 2, LINE);
      g.px(x1 + len * 0.56 + o, Y, GLASS);
    }
  d.faults.forEach((_, i) => {
    const x = Math.round(x1 + len * 0.52 + i * 6),
      y = Y + (i % 2 ? 2 : -6);
    g.rect(x, y, 5, 3, '#f3d9a4');
    g.px(x, y + 1, LINE);
    g.px(x + 4, y + 1, LINE);
  });
  return g.svg(`The ${d.name} from above, weight ${d.weight.toLocaleString('en-US')} pounds${has('crew') ? ', with two seats' : ''}`);
}

interface Look {
  skin: [string, string];
  hair: string;
  coat: string;
  trim: string;
  wall: string;
  style: 'swept' | 'cap' | 'bun' | 'slick' | 'crop' | 'beret';
  cap?: string;
  glasses?: boolean;
  mustache?: boolean;
  grin?: boolean;
  medals?: boolean;
  tie?: string;
}
const LOOK: Record<Who, Look> = {
  crandall: {
    skin: ['#f3c7a0', '#dfa27c'],
    hair: '#fbf8ee',
    coat: '#4b6fb3',
    trim: WHITE,
    tie: RED,
    wall: '#f6d58a',
    style: 'swept',
    grin: true,
  },
  thackeray: {
    skin: ['#d99c74', '#b87a58'],
    hair: '#6b4c35',
    coat: '#5f8f5a',
    trim: GOLD,
    wall: '#bfe3c0',
    style: 'cap',
    cap: '#4c7548',
    mustache: true,
    medals: true,
  },
  oakes: {
    skin: ['#f3c7a0', '#dfa27c'],
    hair: '#d8d4e2',
    coat: '#4a68a8',
    trim: GOLD,
    wall: '#b9d8f5',
    style: 'cap',
    cap: '#3a5390',
    medals: true,
  },
  pruitt: { skin: ['#a06a4a', '#824f36'], hair: '#3a2a35', coat: '#e2b04a', trim: WHITE, wall: '#e8d5f2', style: 'bun', glasses: true },
  whitehouse: {
    skin: ['#f7d3b2', '#e0ab88'],
    hair: '#9a6638',
    coat: '#5d5a78',
    trim: WHITE,
    tie: '#4b6fb3',
    wall: '#fff0c9',
    style: 'slick',
  },
  okafor: { skin: ['#7d4f36', '#613a28'], hair: '#2c2230', coat: '#7f9b56', trim: WHITE, wall: '#c8ecf5', style: 'crop' },
  lyle: {
    skin: ['#fbd6b4', '#e6ae8c'],
    hair: '#f0bd45',
    coat: '#c2517a',
    trim: WHITE,
    tie: GOLD,
    wall: '#ffd3cf',
    style: 'slick',
    grin: true,
  },
  colonel: {
    skin: ['#c68a62', '#a56d4a'],
    hair: '#4a3528',
    coat: '#7d8a4e',
    trim: '#4c7548',
    wall: '#cfe6b8',
    style: 'beret',
    cap: '#2f7a4c',
    medals: true,
  },
  admiral: {
    skin: ['#cb8f6a', '#a96f50'],
    hair: '#cfcbd8',
    coat: '#2f3d70',
    trim: GOLD,
    wall: '#a9dfe6',
    style: 'cap',
    cap: WHITE,
    mustache: true,
    medals: true,
  },
  stroud: {
    skin: ['#f3c7a0', '#dfa27c'],
    hair: '#8a5a3a',
    coat: '#6f7a45',
    trim: GOLD,
    wall: '#f3d9a4',
    style: 'cap',
    cap: '#5c6638',
    medals: true,
  },
  moody: {
    skin: ['#a06a4a', '#824f36'],
    hair: '#6e6470',
    coat: '#7d8a4e',
    trim: GOLD,
    wall: '#d9c7b0',
    style: 'crop',
    mustache: true,
    medals: true,
  },
  lindqvist: {
    skin: ['#f7d3b2', '#e0ab88'],
    hair: '#d8b45a',
    coat: '#f4f1ea',
    trim: '#4b6fb3',
    wall: '#c9cdf2',
    style: 'bun',
    glasses: true,
  },
};
/** A visitor: a very large head on a small, important body. They close their eyes once they've had their answer. */
export function pixelPortrait(who: Who, answered: boolean): string {
  const g = new Grid(40, 42),
    l = LOOK[who],
    [skin, shade] = l.skin,
    X = 19.5;
  // Shoulders, then the head and hair
  g.oval(X, 42, 14, 10, l.coat);
  g.rect(17, 32, 6, 4, shade);
  if (l.style === 'bun') g.oval(X, 4, 4.5, 4, l.hair);
  g.oval(X, 19, 14, 13, l.hair, (_, y) => y < (l.style === 'bun' ? 25 : 21));
  g.oval(X, 21, 12, 12, skin);
  g.oval(X - 13, 23, 1.5, 2.5, skin);
  g.oval(X + 13, 23, 1.5, 2.5, skin);
  g.oval(X, 21, 12, 12, shade, (_, y) => y > 30);
  if (l.style === 'cap') {
    g.oval(X, 10, 15, 7, l.cap!, (_, y) => y < 12);
    g.rect(6, 12, 28, 2, LINE);
    g.oval(X, 14, 11, 2, DARK, (_, y) => y >= 14);
    g.oval(X, 8, 2, 2, GOLD);
  } else if (l.style === 'beret') {
    g.oval(X - 2, 9, 15, 6, l.cap!, (_, y) => y < 12);
    g.oval(X - 13, 12, 4, 3, l.cap!);
    g.rect(8, 12, 24, 2, LINE);
    g.rect(26, 7, 3, 4, GOLD);
  } else if (l.style === 'crop') g.oval(X, 13, 12, 6, l.hair, (_, y) => y < 14);
  else if (l.style === 'bun') g.oval(X, 13, 12, 6, l.hair, (x, y) => y < 13 + Math.abs(x - X) / 4);
  else if (l.style === 'swept') {
    g.oval(X, 11, 14, 7, l.hair, (x, y) => y < 12 + (x < X ? 3 : 0));
    g.oval(X + 5, 5, 7, 3, l.hair);
  } else g.oval(X, 12, 13, 6, l.hair, (x, y) => y < 11 + (x > X ? (x - X) / 3 : 0));
  g.outline();
  if (l.style !== 'cap' && l.style !== 'beret')
    g.rect(14, l.style === 'swept' ? 4 : 8, 7, 1, l.hair === '#fbf8ee' ? '#e0d8ec' : '#ffffff55');
  // The face
  for (const x of [13, 24]) {
    if (answered) {
      g.rect(x, 23, 4, 1, LINE);
      g.px(x, 22, LINE);
      g.px(x + 3, 22, LINE);
    } else {
      g.rect(x, 19, 3, 6, LINE);
      g.rect(x, 20, 2, 2, WHITE);
      g.px(x + 2, 24, '#7d8ad0');
    }
    if (l.glasses) {
      g.rect(x - 2, 17, 7, 1, RED);
      g.rect(x - 2, 26, 7, 1, RED);
      g.rect(x - 2, 18, 1, 8, RED);
      g.rect(x + 4, 18, 1, 8, RED);
    }
  }
  if (l.glasses) g.rect(18, 21, 4, 1, RED);
  else if (l.style !== 'cap') {
    g.rect(12, 16, 5, 1, l.hair);
    g.rect(23, 16, 5, 1, l.hair);
  }
  for (const x of [9, 27]) g.rect(x, 26, 4, 2, '#ff9a9a');
  if (l.mustache) {
    g.rect(14, 27, 12, 2, l.hair);
    g.rect(13, 28, 3, 2, l.hair);
    g.rect(24, 28, 3, 2, l.hair);
  } else if (l.grin && !answered) {
    g.rect(15, 27, 10, 1, LINE);
    g.rect(16, 28, 8, 2, WHITE);
    g.rect(17, 30, 6, 1, LINE);
    g.px(15, 28, LINE);
    g.px(24, 28, LINE);
  } else {
    g.rect(18, 29, 4, 1, LINE);
    if (!answered) {
      g.px(17, 28, LINE);
      g.px(22, 28, LINE);
    }
  }
  // Clothes
  g.rect(16, 35, 8, 1, l.trim);
  g.rect(17, 36, 6, 1, l.trim);
  g.rect(18, 37, 4, 1, l.trim);
  if (l.tie) g.rect(19, 36, 2, 6, l.tie);
  if (l.medals) {
    g.rect(25, 37, 2, 2, RED);
    g.rect(28, 37, 2, 2, GOLD);
    g.rect(25, 40, 2, 1, GOLD);
    g.rect(28, 40, 2, 1, WHITE);
  }
  g.c = g.c.map((k) =>
    k === '#ffffff55' ? (l.hair === '#3a2a35' || l.hair === '#2c2230' ? '#6a5568' : '#ffe9b8') : (k ?? (answered ? '#b8b3c9' : l.wall)),
  );
  return g.svg('');
}
