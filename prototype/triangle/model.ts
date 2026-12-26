/** PROTOTYPE, throwaway. Question: is steering one plane fun, and more fun with the Navy tripping you?
 *  Pure rules. No dice after a decision: everything hidden is fixed by the seed in newGame. */
export type Ax = 's' | 'a' | 'r';
export type V = Record<Ax, number>;
export const AX: Ax[] = ['s', 'a', 'r'];
export const AXIS: Record<Ax, string> = { s: 'speed', a: 'agility', r: 'range' };
export const sum = (v: V) => v.s + v.a + v.r;
const cap = (t: string) => t[0]!.toUpperCase() + t.slice(1);

export type Cond = 'cold' | 'night' | 'dust' | 'rain' | 'long' | 'crowd';
export const COND: Record<Cond, { card: string; where: string; fault: string; cut: string; bit: string }> = {
  cold: { card: 'Given a smaller starter motor. It prefers the spring.', where: 'in deep cold', cut: 'Fit the small starter motor', fault: 'Won’t start below freezing', bit: 'Half of them never started. The ground crews lit fires under the rest.' },
  night: { card: 'Built without cockpit lights, on the grounds that days exist.', where: 'at night', cut: 'Leave out the cockpit lights', fault: 'The dials can’t be read at night', bit: 'The dials can’t be read at night. You were told this by the dials’ designer.' },
  dust: { card: 'Built without air filters. Sand was described as “a foreign issue”.', where: 'over desert', cut: 'Skip the air filters', fault: 'The engine eats sand', bit: 'The engines ate sand until they were full.' },
  rain: { card: 'Had its canopy sealed with glue. The glue was also promised to be fast.', where: 'in heavy rain', cut: 'Glue the canopy seal', fault: 'Rain leaks onto the fuses', bit: 'The canopies leaked onto the fuses, as canopies had been told not to.' },
  long: { card: 'Fitted with cheap bearings, good for ten flights. The eleventh was called “extended testing”.', where: 'for weeks on end', cut: 'Use the cheap engine bearings', fault: 'Needs a new engine every ten flights', bit: 'By the second week, more engines were in crates than in aircraft.' },
  crowd: { card: 'Wired so that the radio works or the guns do. Pilots were asked to choose early.', where: 'in crowded skies', cut: 'Run the radio off the gun circuit', fault: 'The radio works or the guns do', bit: 'Pilots could warn each other or shoot. They couldn’t do both.' },
};
const CONDS = Object.keys(COND) as Cond[];

export interface Mark { name: string; year: number; v: V; faults: Cond[] }
export interface Check { kind: 'inspection' | 'crisis' | 'war'; year: number; ax: Ax; cond: Cond; who: string; place: string }
export interface Fx { promise?: [Ax, number]; cash?: number; favor?: number; conf?: number; gift?: number; fault?: Cond; weight?: number; loan?: number; climate?: boolean; truce?: boolean }
export interface Visitor { id: string; who: 'crandall' | 'thackeray' | 'oakes' | 'pruitt' | 'whitehouse' | 'okafor' | 'lyle' | 'admiral'; name: string; at: number[]; navy?: boolean; say: string; ask: string; yes: string; no: string; fx: Fx }

export const VISITORS: Visitor[] = [
  { id: 'fast', who: 'crandall', name: 'Sen. Crandall', at: [0], fx: { promise: ['s', 1], cash: 60 },
    say: '“I told a school it could outrun a bullet. They asked which bullet. I said *all* of them. Lovely children. They’ve written a song.”',
    ask: 'Say it’s as fast as the song.', yes: 'It has four verses. The third is about you.', no: 'The Senator will tell the children personally. The Senator will mention your name.' },
  { id: 'turn', who: 'thackeray', name: 'Gen. Thackeray', at: [0, 1], fx: { promise: ['a', 1], favor: 1 },
    say: '“I flew one that wouldn’t turn. I flew it into a barn. It was a good barn. I’ve felt bad about it since.”',
    ask: 'Promise it will turn inside a barn.', yes: '“Outside will do,” says the General, and owes you one.', no: 'The General salutes, slowly, like a man remembering a barn.' },
  { id: 'escort', who: 'oakes', name: 'Gen. Oakes', at: [0, 1], fx: { promise: ['r', 2], cash: 90 },
    say: '“My bombers go all the way. Your fighters wave goodbye at the coast. My crews have started waving *back*. I don’t like the tone of it.”',
    ask: 'Promise to escort bombers the whole way there.', yes: 'He doesn’t ask about the way back. Nobody has ever asked him about the way back.', no: '“Then we’ll go alone,” says the General, delighted.' },
  { id: 'burner', who: 'lyle', name: 'Mr. Lyle', at: [1, 2, 3], fx: { gift: 1, fault: 'long' },
    say: '“We’ve found some extra engine. It was behind the engine. It’s *free*. I’d run it in short bursts, and I’d stand over there.”',
    ask: 'Take the free engine: 2 more points, and a fault.', yes: 'It arrives in a crate marked THIS WAY UP on all six sides.', no: 'Mr. Lyle isn’t hurt. Mr. Lyle has a list, and the Navy is on it.' },
  { id: 'mud', who: 'okafor', name: 'Maj. Okafor', at: [1, 2, 3], fx: { cash: -40, climate: true },
    say: '“Nobody’s asked my squadron what the weather’s like out there. We keep a diary. It’s mostly one word.”',
    ask: 'Pay for a proper weather survey of where the war might be.', yes: 'The word varies by region. The Major has annotated it.', no: '“It’s a short word,” says the Major. “You’ll pick it up.”' },
  { id: 'loan', who: 'pruitt', name: 'Miss Pruitt', at: [1, 2, 3], fx: { cash: 100, loan: 130 },
    say: '“I can let you have next year’s money this year. I’d write it down as *weather*. In the next budget there would be less weather.”',
    ask: 'Borrow $100M now and owe $130M from the next budget.', yes: 'She writes it in pencil. She has never used the eraser on that pencil.', no: 'She closes the ledger. It sounds like a small, distant door.' },
  { id: 'record', who: 'whitehouse', name: 'Mr. Ellery', at: [1, 2, 3], fx: { promise: ['s', 2], conf: 1 },
    say: '“The President has announced a speed record. It’s for Tuesday. We’d be grateful if somebody *set* it.”',
    ask: 'Let the President’s number stand.', yes: 'The number is engraved on a plaque. The plaque is now ahead of the plane.', no: 'The President is told the record was “rounded”.' },
  { id: 'wingplant', who: 'crandall', name: 'Sen. Crandall', at: [2, 3, 4], fx: { cash: -60, conf: 1 },
    say: '“There’s a fella back home builds caskets. Slow business, peace. He’s got a big flat building and very steady hands. I said, *Earl*, how do you feel about wings?”',
    ask: 'Move the wing contract to Earl.', yes: 'The wings arrive with brass handles. They’re removed. They were very good handles.', no: '“Earl will be fine,” says the Senator. “In his line, folks come round eventually.”' },
  { id: 'cover', who: 'whitehouse', name: 'Mr. Ellery', at: [2, 3], fx: { promise: ['r', 1], conf: 1 },
    say: '“A magazine wants it on the cover, over the pole. It needn’t *go* to the pole. They have a painting of the pole.”',
    ask: 'Pose for the cover.', yes: 'In the painting, a seal looks up. Readers write in about the seal.', no: 'They use the seal alone. It’s their best-selling issue.' },
  { id: 'gunner', who: 'thackeray', name: 'Gen. Thackeray', at: [2, 3], fx: { promise: ['a', 1], cash: 70 },
    say: '“I’ve a little fund. For *morale*. It was going to be a band. But I think men would rather turn quickly than hear a tuba.”',
    ask: 'Promise more agility for the tuba money.', yes: 'One tuba had already been ordered. It’s yours now.', no: 'You’ll hear the tuba from your office, on and off, for years.' },
  { id: 'hook', who: 'admiral', name: 'Adm. Tolliver', at: [2, 3], navy: true, fx: { weight: 1, favor: 1, truce: true },
    say: '“Put a hook on yours. You needn’t *use* it. I’d just like to walk past and see it. In return, I’ll be unwell on the day I was going to be difficult.”',
    ask: 'Fit a hook. It weighs one point, and stops the Navy’s next move.', yes: 'The Admiral visits the hook. They’re left alone together.', no: '“Pity,” says the Admiral, who is feeling very well indeed.' },
];

export interface Navy { promise: V; real: V; seen: V; conf: number; dead: boolean }
export type Intent = { kind: 'wall'; ax: Ax } | { kind: 'steer'; ax: Ax } | null;
export interface News { head: string; body: string; tone?: 'good' | 'bad' }
export interface State {
  seed: number; withNavy: boolean; t: number; phase: 'desk' | 'news' | 'end';
  engine: number; engineKnown: boolean; bought: number; gift: number; weight: number;
  design: V; start: V; faults: Cond[]; service: Mark | null; marks: Mark[];
  promise: V; lies: Partial<V>; paint: boolean;
  conf: number; favors: number; cash: number; income: [string, number][]; owed: number;
  met: string[]; visitors: string[]; answers: Record<string, boolean>; corners: Cond[]; cutNow: boolean;
  politics: string | null; truce: boolean; steered: boolean;
  checks: Check[]; need: V; lo: V; hi: V; climate: Cond[]; climateKnown: Cond[];
  navy: Navy | null; intent: Intent;
  news: News[]; card: { year: number; text: string }[]; path: { year: number; v: V }[]; promised: { year: number; v: V }[];
  end: { country: string; line: string; you: string; youLine: string; short: number; rows: string[] } | null;
}

export type Act =
  | { t: 'move'; v: V } | { t: 'grow' } | { t: 'cut'; c: Cond } | { t: 'fix'; c: Cond } | { t: 'bench' } | { t: 'ship' } | { t: 'paint' }
  | { t: 'answer'; id: string; yes: boolean } | { t: 'spy'; what: Ax | 'climate' } | { t: 'soften'; ax: Ax } | { t: 'help'; ax: Ax } | { t: 'steer'; ax: Ax } | { t: 'truce' }
  | { t: 'submit' } | { t: 'read' };

export const BROCHURE = 10, SHIP = 100, BENCH = 50, PAINT = 60, MECHANIC = 20, BUDGETS = 5;
export const year = (s: State) => 1947 + 2 * s.t;
export const price = (s: State) => 60 + 40 * s.bought;
export const fixPrice = (s: State) => price(s) + 20;
export const stepPrice = (s: State) => (s.t === 0 ? 0 : 30 + 10 * s.t);
export const points = (s: State) => (s.engineKnown ? s.engine : BROCHURE) + s.bought + s.gift - s.weight + s.faults.length;
/** Points moved from one quality to another. Growing or shrinking is free, and so is choosing where. */
export const steps = (s: State) => (AX.reduce((n, k) => n + Math.abs(s.design[k] - s.start[k]), 0) - Math.abs(sum(s.design) - sum(s.start))) / 2;
export const left = (s: State) => s.cash - steps(s) * stepPrice(s);
export const check = (s: State) => s.checks[Math.min(s.t, BUDGETS - 1)]!;
/** The Navy's wall lands just before the Checkpoint, so the promise it tests includes it. */
export const duePromise = (s: State, k: Ax) => s.promise[k] + (s.intent?.kind === 'wall' && !s.truce && s.intent.ax === k ? 1 : 0);
export const testAx = (s: State): Ax => (check(s).kind === 'crisis' && s.intent?.kind === 'steer' && !s.truce && !s.steered ? s.intent.ax : check(s).ax);

function rng(seed: number) { let a = (seed ^ 0x9e3779b9) >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let x = Math.imul(a ^ (a >>> 15), 1 | a); x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x; return ((x ^ (x >>> 14)) >>> 0) / 4294967296; }; }
const pickOut = <T,>(r: () => number, xs: T[]) => xs.splice(Math.floor(r() * xs.length), 1)[0]!;
const OLD: Mark = { name: 'Rapier', year: 1943, v: { s: 1, a: 3, r: 2 }, faults: [] };
export const flying = (s: State): Mark => s.service ?? OLD;

export function newGame(seed: number, withNavy: boolean): State {
  const r = rng(seed);
  // What the war needs: 13 points, no quality below 2, and rarely what was promised.
  const need: V = { s: 2, a: 2, r: 2 };
  for (let i = 0; i < 7; i++) { const ks = AX.filter((k) => need[k] < 6); need[ks[Math.floor(r() * ks.length)]!]++; }
  const lo = {} as V, hi = {} as V;
  for (const k of AX) { lo[k] = Math.max(1, need[k] - Math.floor(r() * 4)); hi[k] = lo[k] + 3; }
  const conds = [...CONDS], climate = [pickOut(r, conds), pickOut(r, conds)];
  const first = pickOut(r, [...AX]), order = AX.filter((k) => k !== first);
  const c1 = pickOut(r, [...AX]), c2 = pickOut(r, AX.filter((k) => k !== c1));
  const ins2 = pickOut(r, order);
  const checks: Check[] = [
    { kind: 'inspection', year: 1949, ax: first, cond: 'cold', who: 'Sen. Crandall and eleven colleagues', place: 'the test field' },
    { kind: 'crisis', year: 1951, ax: c1, cond: climate[0]!, who: 'the Rival', place: 'the Eastern corridor' },
    { kind: 'inspection', year: 1953, ax: ins2, cond: 'cold', who: 'the press, with cameras', place: 'the test field' },
    { kind: 'crisis', year: 1955, ax: c2, cond: climate[1]!, who: 'the Rival', place: 'the Gulf' },
    { kind: 'war', year: 1957, ax: 's', cond: 'cold', who: 'the Rival', place: 'the front' },
  ];
  const s: State = {
    seed, withNavy, t: 0, phase: 'desk', engine: 6 + Math.floor(r() * 4), engineKnown: false, bought: 0, gift: 0, weight: 0,
    design: { s: 4, a: 3, r: 3 }, start: { s: 4, a: 3, r: 3 }, faults: [], service: null, marks: [],
    promise: { s: 4, a: 3, r: 2 }, lies: {}, paint: false, conf: 3, favors: 1, cash: 0, income: [], owed: 0,
    met: [], visitors: [], answers: {}, corners: [], cutNow: false, politics: null, truce: false, steered: false,
    checks, need, lo, hi, climate, climateKnown: [], navy: null, intent: null, news: [], card: [{ year: 1947, text: 'Ordered as a simple fighter. The word “simple” appears once, in the title.' }], path: [], promised: [], end: null,
  };
  open(s);
  return s;
}

const worst = (f: (k: Ax) => number) => AX.reduce((b, k) => (f(k) > f(b) ? k : b));
export const mid = (s: State, k: Ax) => (s.lo[k] + s.hi[k]) / 2;

function open(s: State): void {
  const r = rng(s.seed * 31 + s.t * 7919 + 5);
  s.start = { ...s.design };
  s.answers = {}; s.politics = null; s.truce = false; s.steered = false; s.paint = false; s.cutNow = false;
  if (s.t === 1 && s.withNavy) {
    s.navy = { promise: { s: 4, a: 2, r: 4 }, real: { s: 3, a: 3, r: 4 }, seen: { s: 0, a: 0, r: 0 }, conf: 4, dead: false };
    s.news.push({ head: 'NAVY UNVEILS THE MARLIN', body: 'It’s a fighter. You already have a fighter. The Navy says theirs “goes further, faster, from a ship”, and has brought a brass band and four Congressmen. It’ll be paid for from the same pot as yours.', tone: 'bad' });
  }
  const pool = VISITORS.filter((v) => v.at.includes(s.t) && (!v.navy || (s.navy && !s.navy.dead)) && !s.met.includes(v.id) && !(v.fx.fault && s.faults.includes(v.fx.fault)) && !(v.fx.climate && s.climateKnown.length >= 2));
  s.visitors = [];
  while (s.visitors.length < 2 && pool.length) { const v = pickOut(r, pool); if (!s.visitors.some((x) => visitor(x).who === v.who)) s.visitors.push(v.id); }
  s.met.push(...s.visitors);
  const left6 = CONDS.filter((c) => !s.faults.includes(c));
  s.corners = [];
  while (s.corners.length < 2 && left6.length) s.corners.push(pickOut(r, left6));
  // Money: a base, plus whatever the brochure is worth, plus your standing against the Navy.
  const lines: [string, number][] = [['Base budget', 10], [`The brochure: ${sum(s.promise)} points promised`, 18 * sum(s.promise)]];
  if (s.navy && !s.navy.dead) lines.push([s.conf >= s.navy.conf ? 'Congress prefers you to the Navy' : 'Congress prefers the Navy', 25 * (s.conf - s.navy.conf)]);
  if (s.navy?.dead) lines.push(['The Navy’s old share', 50]);
  if (s.faults.length) lines.push([`Mechanics, for ${s.faults.length} fault${s.faults.length > 1 ? 's' : ''}`, -MECHANIC * s.faults.length]);
  if (s.owed) { lines.push(['Miss Pruitt’s “weather”', -s.owed]); s.owed = 0; }
  s.income = lines.filter(([, n]) => n);
  s.cash = Math.max(0, s.income.reduce((n, [, x]) => n + x, 0));
  // A crisis has the war's weather, so announcing one gives it away.
  if (check(s).kind === 'crisis' && !s.climateKnown.includes(check(s).cond)) s.climateKnown.push(check(s).cond);
  s.intent = null;
  if (s.navy && !s.navy.dead) {
    const k = check(s);
    if (k.kind === 'crisis') { const f = s.service?.v ?? s.design; const ax = worst((a) => mid(s, a) - f[a]); if (ax !== k.ax) s.intent = { kind: 'steer', ax }; else s.intent = { kind: 'wall', ax }; }
    else if (k.kind === 'inspection') s.intent = { kind: 'wall', ax: k.ax };
  }
}
export const visitor = (id: string) => VISITORS.find((v) => v.id === id)!;

/** Give a new point to whichever promise is furthest from being kept, or take one from the safest. */
function settle(s: State): void {
  const p = points(s);
  while (sum(s.design) < p) s.design[worst((k) => Math.max(duePromise(s, k), s.t ? mid(s, k) : 0) - s.design[k])]++;
  while (sum(s.design) > p) s.design[worst((k) => (s.design[k] > 0 ? s.design[k] - s.promise[k] : -99))]--;
}
export function helpCost(n: Navy, ax: Ax): Ax { return worst((k) => (k === ax ? -99 : n.real[k] - n.promise[k] + n.real[k] / 10)); }

/** Why an action can't be taken, or null. */
export function refuse(s: State, a: Act): string | null {
  const poor = (n: number) => (left(s) < n ? `Costs $${n}M, and you have $${left(s)}M` : null);
  const pol = () => (s.politics ? 'One political move per budget' : s.favors < 1 ? 'Nobody owes you a favor' : null);
  const navy = () => (!s.navy || s.navy.dead ? 'There’s no Navy plane' : null);
  switch (a.t) {
    case 'move': { if (sum(a.v) !== points(s) || AX.some((k) => a.v[k] < 0)) return 'Off the triangle'; const n = left({ ...s, design: a.v }); return n < 0 ? `Redesigning that far costs $${-n}M more than you have` : null; }
    case 'grow': return poor(price(s));
    case 'cut': return s.cutNow ? 'One corner per budget. Any more and it’s a circle' : s.corners.includes(a.c) && !s.faults.includes(a.c) ? null : 'Already cut';
    case 'fix': return poor(fixPrice(s));
    case 'bench': return s.engineKnown ? 'Already tested' : poor(BENCH);
    case 'ship': return s.t === 0 ? 'It’s still a drawing. Nothing ships in 1947' : same(s) ? 'That’s the plane already in service' : poor(SHIP);
    case 'paint': return s.paint ? null : check(s).kind !== 'inspection' ? 'Nobody is inspecting' : poor(PAINT);
    case 'answer': { const c = visitor(a.id).fx.cash ?? 0; return s.answers[a.id] !== undefined ? 'Already answered' : a.yes && c < 0 ? poor(-c) : null; }
    case 'spy': return pol() ?? (a.what === 'climate' ? (s.climateKnown.length > 1 ? 'You already know' : null) : s.lo[a.what] === s.hi[a.what] ? 'You already know' : null);
    case 'soften': return pol() ?? (s.promise[a.ax] <= 1 ? 'There’s nothing left to take back' : null);
    case 'help': return navy() ?? pol();
    case 'steer': return navy() ?? (check(s).kind !== 'crisis' ? 'There’s no crisis to steer' : pol() ?? (testAx(s) === a.ax ? 'It’s already going there' : null));
    case 'truce': return navy() ?? (!s.intent ? 'They aren’t planning anything' : s.truce ? 'Already agreed' : pol());
    default: return null;
  }
}
export const same = (s: State) => !!s.service && AX.every((k) => s.service!.v[k] === s.design[k]) && s.service.faults.join() === s.faults.join();

export function act(prev: State, a: Act): State {
  const s = structuredClone(prev);
  if (a.t !== 'read' && s.phase !== 'desk') return prev;
  if (refuse(s, a)) return prev;
  const note = (text: string) => s.card.push({ year: year(s), text });
  const spend = (what: string) => { s.favors--; s.politics = what; };
  switch (a.t) {
    case 'move': s.design = { ...a.v }; break;
    case 'grow': s.cash -= price(s); s.bought++; settle(s); break;
    case 'cut': s.cutNow = true; s.faults.push(a.c); settle(s); note(COND[a.c].card); break;
    case 'fix': s.cash -= fixPrice(s); s.bought++; s.faults = s.faults.filter((c) => c !== a.c); note(`Fixed: “${COND[a.c].fault}.” It cost more than doing it properly would have.`); break;
    case 'bench': s.cash -= BENCH; s.engineKnown = true; settle(s); s.start = { ...s.design }; break;
    case 'ship': {
      s.cash -= SHIP;
      const mark: Mark = { name: `Lancer ${['I', 'II', 'III', 'IV', 'V', 'VI'][s.marks.length] ?? 'Last'}`, year: year(s), v: { ...s.design }, faults: [...s.faults] };
      s.service = mark; s.marks.push(mark);
      const short = AX.filter((k) => mark.v[k] < s.promise[k]);
      note(`${mark.name} entered service${mark.faults.length ? `, with ${mark.faults.length} known fault${mark.faults.length > 1 ? 's' : ''}` : ''}. ${short.length ? `It didn’t have the promised ${short.map((k) => AXIS[k]).join(' or ')}. It had a manual.` : 'It was what the brochure said, which alarmed the brochure’s author.'}`);
      break;
    }
    case 'paint': s.paint = !s.paint; s.cash += s.paint ? -PAINT : PAINT; break;
    case 'answer': {
      s.answers[a.id] = a.yes;
      if (!a.yes) break;
      const { fx, name } = visitor(a.id);
      if (fx.promise) { s.promise[fx.promise[0]] += fx.promise[1]; note(`${cap(AXIS[fx.promise[0]])} was promised to ${name}. ${['The plane was not consulted.', 'The engineers read about it in a newspaper.', 'A new brochure was printed. It was the best-built part of the program.', 'Nobody asked where it would come from, which was considered good manners.'][s.card.filter((c) => c.text.includes('was promised to')).length % 4]}`); }
      s.cash += fx.cash ?? 0; s.favors += fx.favor ?? 0; s.conf = Math.min(5, s.conf + (fx.conf ?? 0)); s.owed += fx.loan ?? 0;
      if (fx.gift) { s.gift += fx.gift; s.faults.push(fx.fault!); settle(s); note('Fitted with some extra engine that Mr. Lyle had found.'); }
      if (fx.weight) { s.weight += fx.weight; settle(s); note('Carries a hook, for an Admiral to look at.'); }
      if (fx.climate) s.climateKnown = [...s.climate];
      if (fx.truce) s.truce = true;
      if (a.id === 'wingplant') note('Its wings were made by a man called Earl, who had previously made caskets. The joints are excellent.');
      break;
    }
    case 'spy': spend('spy'); if (a.what === 'climate') s.climateKnown = [...s.climate]; else s.lo[a.what] = s.hi[a.what] = s.need[a.what]; break;
    case 'soften': spend('soften'); s.promise[a.ax]--; note(`The promised ${AXIS[a.ax]} was corrected in a footnote, by agreement, in small type.`); break;
    case 'help': { spend('help'); const n = s.navy!, from = helpCost(n, a.ax); n.promise[a.ax] += 2; if (n.real[from] > 0) { n.real[from]--; n.real[a.ax]++; } note(`You helpfully suggested the Navy’s Marlin should have more ${AXIS[a.ax]}. It took it from the ${AXIS[from]}.`); break; }
    case 'steer': spend('steer'); s.checks[s.t]!.ax = a.ax; s.steered = true; break;
    case 'truce': spend('truce'); s.truce = true; break;
    case 'submit': submit(s); break;
    case 'read': if (s.phase === 'news') s.phase = 'desk'; break;
  }
  return s;
}

/** How one plane does against one wall. Faults that suit the weather cost it two points. */
export const fights = (m: Mark, ax: Ax, cond: Cond) => m.v[ax] - (m.faults.includes(cond) ? 2 : 0);

function submit(s: State): void {
  const c = check(s), y = c.year, news: News[] = [];
  const conf = (n: number) => { s.conf = Math.max(0, Math.min(5, s.conf + n)); };
  const nconf = (n: number) => { if (s.navy) s.navy.conf = Math.max(0, Math.min(5, s.navy.conf + n)); };
  s.path.push({ year: year(s), v: { ...s.design } });
  // The engine is run before anyone visits. Choosing where a lost point comes from stays free next budget.
  let was: V | null = null, engine: News | null = null;
  if (!s.engineKnown) {
    was = { ...s.design }; s.engineKnown = true; settle(s);
    const d = s.engine - BROCHURE, lost = AX.filter((k) => s.design[k] < was![k]).map((k) => AXIS[k]);
    engine = d < 0 ? { head: 'ENGINE “A DOG”, SAY ENGINEERS', body: `The brochure said the engine was good for 10 points. It’s good for **${s.engine}**. Your staff have taken the difference out of ${lost.join(' and ')}. You can move that loss somewhere else for free this budget, but it has to come from somewhere.`, tone: 'bad' } : { head: 'ENGINE WORKS', body: 'It does exactly what the brochure said. The company has asked to see how you tested it.', tone: 'good' };
    if (d < 0) s.card.push({ year: y, text: `Its engine was found to be a dog. ${-d} point${d < -1 ? 's' : ''} of performance left the drawing and were never seen again.` });
  }
  const ax = testAx(s), n = s.navy && !s.navy.dead ? s.navy : null;
  if (s.intent && !s.truce && !(s.intent.kind === 'steer' && s.steered)) {
    if (s.intent.kind === 'wall') { s.promise[s.intent.ax]++; news.push({ head: 'NAVY “DISAPPOINTED” BY LANCER', body: `An Admiral has told Congress that any modern fighter needs more ${AXIS[s.intent.ax]}. Congress has written it into yours. Nobody has written in any money.`, tone: 'bad' }); s.card.push({ year: y, text: `More ${AXIS[s.intent.ax]} was required of it by the Navy, as a kindness.` }); }
    else s.checks[s.t]!.ax = ax;
  }
  s.promised.push({ year: year(s), v: { ...s.promise } });
  if (n && n.conf >= 1) n.real[worst((k) => n.promise[k] - n.real[k])]++;

  if (c.kind === 'inspection') {
    const has = s.design[ax], want = s.promise[ax], name = cap(AXIS[ax]);
    if (has >= want) { s.favors++; news.unshift({ head: 'LANCER DOES WHAT IT SAYS', body: `${c.who[0]!.toUpperCase() + c.who.slice(1)} came to see the ${AXIS[ax]}, and saw it. There was a silence, and then somebody clapped, as if to check that it was allowed. You’re owed a favor.`, tone: 'good' }); }
    else if (s.paint) { s.lies[ax] = want; news.unshift({ head: 'VISITORS “DAZZLED”', body: `${name} was demonstrated with a slide projector, a wind machine and lunch. The visitors left happy, with a figure of ${want} written down. The plane manages ${has}. If a fight ever shows that, they’ll remember the lunch.` }); s.card.push({ year: y, text: `Its ${AXIS[ax]} was demonstrated by a slide projector.` }); }
    else { conf(-1); news.unshift({ head: 'LANCER “NOT THERE YET”', body: `${c.who[0]!.toUpperCase() + c.who.slice(1)} asked for a ${AXIS[ax]} of ${want} and were shown ${has}. You explained that ${has} was nearly ${want}. A Congressman asked for that in writing. Confidence falls.`, tone: 'bad' }); }
  } else if (c.kind === 'crisis') {
    const need = s.need[ax], mine = flying(s), got = fights(mine, ax, c.cond), bitten = mine.faults.includes(c.cond);
    const ok = got >= need, scene = `Rival fighters came to ${c.place}, ${COND[c.cond].where}, and it was all about ${AXIS[ax]}.`;
    if (s.service) { s.lo[ax] = s.hi[ax] = need; }
    if (ok) {
      conf(1); s.favors++; s.need[ax]++; s.lo[ax]++; s.hi[ax]++;
      news.unshift({ head: `${mine.name.toUpperCase()} HOLDS ${c.place.toUpperCase()}`, body: `${scene} It took ${need}, and ${mine.name} had ${got}. Everyone came home. The Rival has taken notes: by the war, you’ll need **${AXIS[ax]} ${need + 1}**. You’re owed a favor.`, tone: 'good' });
      s.card.push({ year: y, text: `Won an argument over ${c.place}. The Rival began building something to win the next one.` });
    } else {
      const lied = s.lies[ax] !== undefined && s.service;
      conf(lied ? -2 : -1);
      news.unshift({ head: s.service ? `${mine.name.toUpperCase()} OUTFOUGHT OVER ${c.place.toUpperCase()}` : `LAST WAR’S FIGHTERS LOST OVER ${c.place.toUpperCase()}`, tone: 'bad',
        body: `${scene} ${bitten ? COND[c.cond].bit + ' ' : ''}${s.service ? `It took ${need}, and ${mine.name} had ${got}. Crews were lost. **Now you know: the war will need ${AXIS[ax]} ${need}.**` : 'Your new fighter was still in the workshop, so the crews flew Rapiers. Some didn’t come back. Nobody learned what a new plane would have needed.'}${lied ? ' Congress has found its notes from the lunch.' : ''}` });
      s.card.push({ year: y, text: s.service ? `Was sent to ${c.place} with too little ${AXIS[ax]}. Crews were lost.` : `Was in the workshop when it was needed over ${c.place}. Others went, in older aircraft.` });
    }
    if (n) {
      const nok = n.real[ax] >= need; n.seen[ax] = 1;
      nconf(nok ? 1 : -1);
      news.push(nok ? { head: 'MARLIN “SPLENDID”, SAYS NAVY', body: `The Navy’s plane was there too, and had the ${AXIS[ax]} for it. The Admiral was photographed looking at the horizon.`, tone: 'bad' }
        : { head: 'MARLIN SQUADRON LOST', body: `The Navy’s plane was there too. It had ${n.real[ax]} of ${AXIS[ax]}, and needed ${need}. ${s.steered ? 'You had arranged for it to be there. The report blames the weather. You read the report before it was written.' : 'The Admiral has asked for the names, and is writing the letters by hand.'}` });
      if (!nok && s.steered) s.card.push({ year: y, text: `You moved a crisis so that the Navy’s plane would fail in it. It failed. People were aboard.` });
      if (n.conf <= 0) { n.dead = true; news.push({ head: 'MARLIN CANCELLED', body: 'Congress has cancelled the Navy’s fighter. Its money is yours. So is the piece of sky it was going to cover.' }); s.card.push({ year: y, text: 'Outlived the Navy’s Marlin, which had been going to help.' }); }
    }
  } else return war(s, news);

  if (s.conf <= 0) { finish(s, 'NO VERDICT', 'The program was cancelled before the war. Somebody else will have to lose it.', 'CANCELLED', 'Congress stopped believing you, all at once, like a tent. Your desk has been given to a Marlin salesman.', 0, []); s.news = news; return; }
  if (engine) news.unshift(engine);
  s.t++; s.phase = 'news'; s.news = news;
  open(s);
  if (was) s.start = was;
}

function war(s: State, news: News[]): void {
  const m = flying(s), rows: string[] = [];
  let short = 0;
  for (const k of AX) { const d = Math.max(0, s.need[k] - m.v[k]); short += d; rows.push(`${cap(AXIS[k])}: needed ${s.need[k]}, had ${m.v[k]}.${d ? ` **${d} short.**` : ''}`); }
  for (const c of m.faults) if (s.climate.includes(c)) { short += 2; rows.push(`${COND[c].fault}. It was fought ${COND[c].where}. **Counts as 2 short.**`); } else rows.push(`${COND[c].fault}. It never came up.`);
  if (s.withNavy && s.navy) {
    const n = s.navy, gap = n.dead ? 99 : AX.reduce((t, k) => t + Math.max(0, s.need[k] - n.real[k]), 0);
    if (n.dead) { short += 2; rows.push('The Navy had no fighter, because you’d won. **Counts as 2 short.**'); }
    else if (gap >= 6) { short += 1; rows.push(`The Navy’s Marlin was ${gap} short of what was needed. **Counts as 1 short.**`); }
    else if (gap <= 1) { short = Math.max(0, short - 1); rows.push('The Navy’s Marlin arrived, and was good. **It covered 1 of your shortfall.** You’ll never hear the end of it.'); }
    else rows.push('The Navy’s Marlin did its share, and no more.');
  }
  const [country, line] = short <= 0 ? ['VICTORY', 'It was the right plane. It was the right plane by accident, by paint and by lunch, but it was the right plane.']
    : short <= 2 ? ['THE LINE HOLDS', 'The plane was nearly good enough, and the crews made up the difference. They shouldn’t have had to.']
    : short <= 5 ? ['A COSTLY PEACE', 'There’s a line on a map, and a long list of names. The brochure isn’t mentioned by either side.']
    : ['DEFEAT', 'The brochure was found in the wreckage. It was in excellent condition.'];
  const lied = AX.some((k) => s.lies[k] !== undefined && m.v[k] < s.lies[k]!);
  if (lied && short > 2) { s.conf = Math.max(0, s.conf - 1); rows.push('Congress still had its notes from the lunch. −1 Confidence.'); }
  const ahead = !s.navy || s.conf >= s.navy.conf;
  const [you, youLine] = short > 5 ? ['RETIRED, WITH A MEDAL', 'Nobody could agree whose fault it was, so everyone got one.']
    : s.conf >= 4 ? [ahead ? 'CHIEF OF STAFF' : 'ADMIRED, WITHIN LIMITS', ahead ? 'You now decide which brochures are true.' : 'Congress loves you. It loves the Navy slightly more, and says so at dinner.']
    : s.conf >= 2 ? ['A CORNER OFFICE', 'It has a window. The window faces the Navy.'] : ['CONSULTANT', 'You’re paid three times as much to say it was somebody else’s idea.'];
  s.card.push({ year: 1957, text: `${m.name} went to war${m.faults.length ? ` with ${m.faults.length} known fault${m.faults.length > 1 ? 's' : ''}` : ''}. ${short <= 0 ? 'It won.' : short <= 2 ? 'It held.' : short <= 5 ? 'It wasn’t enough, and it was all there was.' : 'It lost, and so did the people in it.'}` });
  finish(s, country!, line!, you!, youLine!, short, rows);
  s.news = news;
}
function finish(s: State, country: string, line: string, you: string, youLine: string, short: number, rows: string[]): void {
  s.phase = 'end'; s.end = { country, line, you, youLine, short, rows };
}

/** What the coming Checkpoint would say today: sure pass, sure fail, or how it depends. */
export function outlook(s: State): { word: 'pass' | 'fail' | 'unsure'; text: string } {
  const c = check(s), ax = testAx(s), k = AXIS[ax];
  if (c.kind === 'inspection') {
    const want = duePromise(s, ax), has = s.design[ax];
    if (!s.engineKnown) return has >= want ? { word: 'unsure', text: `You’ve promised ${k} ${want}. The drawing has ${has}, if the engine is as good as the brochure says.` } : s.paint ? { word: 'pass', text: `The drawing has ${has} and you’ve promised ${want}, but lunch is booked.` } : { word: 'fail', text: `You’ve promised ${k} ${want}. The drawing has ${has}.` };
    return has >= want ? { word: 'pass', text: `You’ve promised ${k} ${want}, and the plane has ${has}.` } : s.paint ? { word: 'pass', text: `The plane has ${k} ${has}, not the promised ${want}, but lunch is booked.` } : { word: 'fail', text: `You’ve promised ${k} ${want}. The plane has ${has}.` };
  }
  if (c.kind === 'crisis') {
    const m = flying(s), got = fights(m, ax, c.cond), b = m.faults.includes(c.cond) ? ' (after a fault that this weather brings out)' : '';
    const range = s.lo[ax] === s.hi[ax] ? `${s.lo[ax]}` : `${s.lo[ax]} to ${s.hi[ax]}`;
    const text = `It will take ${k} ${range}. ${m.name}${s.service ? '' : ', from the last war,'} has ${got}${b}.`;
    return { word: got >= s.hi[ax] ? 'pass' : got < s.lo[ax] ? 'fail' : 'unsure', text };
  }
  const m = flying(s), miss = (v: V) => AX.reduce((t, a) => t + Math.max(0, v[a] - m.v[a]), 0), bites = m.faults.filter((f) => s.climateKnown.includes(f)).length * 2;
  const best = miss(s.lo) + bites, bad = miss(s.hi) + bites;
  return { word: bad === 0 ? 'pass' : best > 2 ? 'fail' : 'unsure', text: `${m.name}, in service now, would be ${best === bad ? best : `${best} to ${bad}`} short. 0 is victory, up to 2 holds the line, up to 5 is a costly peace.` };
}
