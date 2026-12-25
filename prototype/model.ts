// PROTOTYPE, throwaway. Question: is arguing an impossible plane down with limited political capital a good game?
export type LineId = 'speed' | 'radar' | 'range' | 'bombs' | 'missiles' | 'field' | 'pilot' | 'gun';
export type Spec = Record<LineId, number>;
interface Step { name: string; kit: number; price: number; fuss: number }
export interface Line { id: LineId; name: string; owner: string; why: string; cost: number; wish: number; major: number; steps: Step[] }
const s = (name: string, kit: number, price: number, fuss: number): Step => ({ name, kit, price, fuss });

/** kit = tons carried, price = $M, fuss = points off readiness. cost = capital for the first step off the wish. */
export const LINES: Line[] = [
  { id: 'speed', name: 'Top speed', owner: 'General Thorne', why: 'The last one did Mach 2. I am not signing for a slower number.', cost: 2, wish: 3, major: 1,
    steps: [s('Mach 1.2', 0, 0, 0), s('Mach 1.6', 0.5, 0.2, 3), s('Mach 2.0', 1.2, 0.5, 7), s('Mach 2.5', 2.6, 1.4, 18)] },
  { id: 'radar', name: 'Radar', owner: 'Electronics Command', why: 'It should see everything, everywhere, through rain.', cost: 1, wish: 3, major: 1,
    steps: [s('None', 0, 0, 0), s('Gunsight set', 0.2, 0.2, 3), s('Finds planes at night', 0.6, 0.7, 8), s('Finds low planes in rain', 1.3, 1.6, 16)] },
  { id: 'range', name: 'Combat radius', owner: 'Plans Division', why: 'We drew a circle on the map and it looked small.', cost: 1, wish: 3, major: 1,
    steps: [s('200 miles', 0, 0, 0), s('350 miles', 0.6, 0, 0), s('600 miles', 1.3, 0.1, 1), s('1,000 miles', 2.6, 0.2, 3)] },
  { id: 'bombs', name: 'Bomb load', owner: 'Bomber Command', why: 'If it cannot bomb, why is it getting our money?', cost: 1, wish: 3, major: 0,
    steps: [s('None', 0, 0, 0), s('1 ton', 0.5, 0.1, 1), s('3 tons', 1.2, 0.2, 3), s('6 tons', 2.4, 0.4, 6)] },
  { id: 'missiles', name: 'Missiles', owner: 'The Missile Office', why: 'Eight is twice as good as four.', cost: 1, wish: 2, major: 0,
    steps: [s('2', 0.2, 0.1, 1), s('4', 0.5, 0.3, 3), s('8', 1.2, 0.7, 7)] },
  { id: 'field', name: 'Runway', owner: 'Dispersal Committee', why: 'It must also operate from a road.', cost: 1, wish: 1, major: 1,
    steps: [s('Needs a proper one', 0, 0, 0), s('Can use a road', 0.9, 0.4, 6)] },
  { id: 'pilot', name: 'Automatic pilot', owner: "The Secretary's brother-in-law", why: 'My firm happens to make one.', cost: 2, wish: 1, major: 0,
    steps: [s('A stick', 0, 0, 0), s('Fully automatic', 0.8, 0.8, 8)] },
  { id: 'gun', name: 'Gun', owner: 'The Missile Office', why: 'Guns are obsolete. We have a study.', cost: 1, wish: 0, major: 1,
    steps: [s('No gun', 0, 0, 0), s('20 mm cannon', 0.4, 0.05, 1)] },
];
export const lineOf = (id: LineId) => LINES.find((l) => l.id === id)!;
export const WISH = Object.fromEntries(LINES.map((l) => [l.id, l.wish])) as Spec;
export const MAJOR = Object.fromEntries(LINES.map((l) => [l.id, l.major])) as Spec;

/** Capital to hold a line `n` steps away from the wish: each further step costs one more. */
export const lineCost = (l: Line, step: number) => {
  const n = Math.abs(step - l.wish);
  return n * l.cost + (n * (n - 1)) / 2;
};
/** The Major testifies once: his line's first step is free, but only where he agrees with the direction. */
export const majorAgrees = (l: Line, step: number) =>
  step !== l.wish && Math.sign(step - l.wish) === Math.sign(l.major - l.wish) && Math.abs(step - l.wish) <= Math.abs(l.major - l.wish);
export const specCost = (spec: Spec, testify: LineId | null) =>
  LINES.reduce((t, l) => t + lineCost(l, spec[l.id]) - (testify === l.id && majorAgrees(l, spec[l.id]) ? l.cost : 0), 0);

export type DealId = 'senator' | 'navy' | 'lodge';
export const CAPITAL = 4;
export const DEALS: { id: DealId; who: string; gain: number; offer: string; catch: string }[] = [
  { id: 'senator', who: 'Senator Vance', gain: 4, offer: 'Build the tail in my state.', catch: 'Every plane costs 12% more' },
  { id: 'navy', who: 'The Navy', gain: 3, offer: 'Make it land on carriers and we will back you.', catch: 'Hook and heavy legs: 1 ton of kit' },
  { id: 'lodge', who: 'Amalgamated Dynamics', gain: 4, offer: 'Come up to the lodge for the weekend.', catch: 'Amalgamated must win' },
];

export interface Firm { id: string; name: string; note: string; growth: number; price: number; ready: number; slip: [number, number]; half?: LineId; max?: [LineId, number] }
/** growth = tons of airframe, engine and fuel needed per ton of kit. slip = how far past bids ran over. */
export const FIRMS: Firm[] = [
  { id: 'halvorsen', name: 'Halvorsen', note: 'Builds light. Cannot build the big radar and says so.', growth: 1.3, price: 1, ready: 0, slip: [0, 5], max: ['radar', 2] },
  { id: 'pell', name: 'Pell Electric', note: 'Radar at half the weight, price and upkeep. Heavy airframes.', growth: 1.8, price: 1, ready: 0, slip: [5, 15], half: 'radar' },
  { id: 'stratton', name: 'Stratton-Voss', note: 'Speed at half the weight, price and upkeep. Mechanics weep.', growth: 1.6, price: 1, ready: -7, slip: [5, 20], half: 'speed' },
  { id: 'tidewater', name: 'Tidewater', note: 'Built like a tractor. Heavy, and always starts.', growth: 1.9, price: 0.95, ready: 10, slip: [0, 10] },
  { id: 'amalgamated', name: 'Amalgamated', note: 'The lightest, cheapest plane ever printed on glossy paper.', growth: 1.3, price: 0.8, ready: 5, slip: [15, 35] },
];
export const STAFF: Firm = { id: 'staff', name: 'Staff drawing', note: '', growth: 1.6, price: 1, ready: 0, slip: [0, 0] };
export const BUDGET = 600;

export interface Plane { spec: Spec; kit: number; tons: number; price: number; bought: number; ready: number; flying: number }
export function design(asked: Spec, deals: DealId[], firm: Firm = STAFF, slip = 0): Plane {
  const spec = { ...asked };
  if (firm.max) spec[firm.max[0]] = Math.min(spec[firm.max[0]], firm.max[1]);
  let kit = deals.includes('navy') ? 1 : 0, price = 0.8, fuss = 0;
  for (const l of LINES) {
    const st = l.steps[spec[l.id]]!, k = firm.half === l.id ? 0.5 : 1;
    kit += st.kit * k; price += st.price * k; fuss += st.fuss * k;
  }
  const tons = (5 + kit * (1 + firm.growth)) * (1 + slip / 100);
  price = (price + 0.06 * tons) * firm.price * (1 + slip / 100) * (deals.includes('senator') ? 1.12 : 1);
  const bought = Math.floor(BUDGET / price);
  const ready = Math.max(10, Math.min(95, 92 + firm.ready - fuss - slip / 4));
  return { spec, kit, tons, price, bought, ready, flying: Math.floor((bought * ready) / 100) };
}

export type FightId = 'night' | 'swarm' | 'bridge' | 'escort' | 'rain' | 'runway';
export interface Test { label: string; miss: string; ok: (p: Plane) => boolean }
const step = (id: LineId, min: number, miss: string): Test => ({ label: `${lineOf(id).name}: ${lineOf(id).steps[min]!.name.toLowerCase()}${min < lineOf(id).steps.length - 1 ? ' or better' : ''}`, miss, ok: (p) => p.spec[id] >= min });
const light = (t: number, miss: string): Test => ({ label: `Under ${t} tons`, miss, ok: (p) => p.tons < t });
const many = (n: number): Test => ({ label: `${n} planes flying`, miss: 'Too few of ours got off the ground.', ok: (p) => p.flying >= n });
export const FIGHTS: { id: FightId; name: string; intel: string; tests: Test[] }[] = [
  { id: 'night', name: 'Bombers at night', intel: 'A new Red bomber regiment is training after dark.', tests: [step('radar', 2, 'Nobody could find them in the dark.'), step('speed', 2, 'They were found, and could not be caught.'), many(70)] },
  { id: 'swarm', name: 'MiGs at noon', intel: 'Red factories are turning out small day fighters by the hundred.', tests: [light(18, 'The MiGs turned inside ours every time.'), step('gun', 1, 'At close range the missiles would not lock, and there was no gun.'), many(110)] },
  { id: 'bridge', name: 'The bridge', intel: 'All Red supplies cross one bridge, 500 miles back.', tests: [step('range', 2, 'It could not reach the bridge.'), step('bombs', 2, 'The bombs scratched the paint. The bridge stood.'), many(70)] },
  { id: 'escort', name: 'Escort to the capital', intel: 'Our own bombers have orders for the Red capital, and want company.', tests: [step('range', 3, 'The escorts turned for home halfway there.'), light(25, 'The escorts were too heavy to protect anyone.'), many(60)] },
  { id: 'rain', name: 'Raiders in the rain', intel: 'Red pilots are practising at treetop height in bad weather.', tests: [step('radar', 3, 'They came in low, and no radar saw them.'), step('missiles', 1, 'Two missiles each ran out in the first minute.'), many(60)] },
  { id: 'runway', name: 'The first morning', intel: 'Every one of our runways is marked on a captured Red map.', tests: [step('field', 1, 'With the runways gone, nothing could take off.'), many(100)] },
];
export const fightOf = (id: FightId) => FIGHTS.find((f) => f.id === id)!;
/** won = 1, one miss = 0.5 (bloody), otherwise 0. */
export const fight = (p: Plane, id: FightId) => {
  const missed = fightOf(id).tests.filter((t) => !t.ok(p));
  return { missed, score: missed.length === 0 ? 1 : missed.length === 1 ? 0.5 : 0 };
};

function rng(seed: number) {
  let a = seed * 7919 + 13;
  return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 2 ** 32; };
}
export interface Setup { sure: FightId; maybe: FightId[]; no: FightId[]; war: FightId[]; bidders: Firm[]; slips: Record<string, number>; roll: number }
export function setup(seed: number): Setup {
  const r = rng(seed);
  const shuffle = <T,>(xs: T[]) => xs.map((x) => [r(), x] as const).sort((a, b) => a[0] - b[0]).map((x) => x[1]);
  const f = shuffle(FIGHTS.map((x) => x.id));
  const maybe = f.slice(1, 4);
  const slips = Object.fromEntries(FIRMS.map((x) => [x.id, Math.round(x.slip[0] + r() * (x.slip[1] - x.slip[0]))]));
  return { sure: f[0]!, maybe, no: f.slice(4), war: [f[0]!, ...shuffle(maybe).slice(0, 2)], bidders: [...shuffle(FIRMS.slice(0, 4)).slice(0, 2), FIRMS[4]!], slips, roll: r() };
}
/** After the Award, one line you moved comes back. Refusing costs what its last step cost. */
export function comeback(spec: Spec, roll: number): { id: LineId; to: number; cost: number } | null {
  const moved = LINES.filter((l) => spec[l.id] < l.wish);
  if (!moved.length) return null;
  const l = moved[Math.floor(roll * moved.length)]!;
  return { id: l.id, to: spec[l.id] + 1, cost: l.cost };
}
