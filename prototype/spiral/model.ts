/** PROTOTYPE, throwaway. Question: is "one more fix, ship it, or start again?" a hard choice every year?
 *  Pure rules. Everything hidden, including when the crises come, is fixed by the seed in newGame.
 *  Weights are in pounds, thrust in pounds, speed in mph, climb in feet a minute, prices in dollars, budgets in $M.
 *  FIGURES.md says which numbers are real. */
/** Raise this when a change breaks old logs. */
export const RULES = 25;
/** The kinds of war. Each is a real one: NORAD, Korea, Vietnam, the German war that never came, and Malaya or Algeria. */
export type Need = 'pole' | 'dogfight' | 'long' | 'front' | 'small';
export type Who = 'crandall' | 'thackeray' | 'oakes' | 'pruitt' | 'whitehouse' | 'okafor' | 'lyle' | 'admiral' | 'colonel';
export const NEED: Record<Need, { where: string; ask: string }> = {
  pole: { where: 'as a bomber interception', ask: 'needs climb and radar' },
  dogfight: { where: 'as one big dogfight', ask: 'needs turning and speed' },
  long: { where: 'a long way from home', ask: 'needs range, and a load to drop' },
  front: { where: 'along a crowded front', ask: 'needs numbers more than quality' },
  small: { where: 'as a small war that won’t end', ask: 'needs planes that fly every day, and doesn’t care which' },
};
export const FIGHT: Record<Need, string> = { pole: 'intercepting bombers', dogfight: 'the dogfight', long: 'the long way', front: 'the crowded front', small: 'the small war' };
/** Poachers: other services' programs that would do one of the player's fights. One so far, to find out whether the choice is any good. */
export const POACHERS: Partial<Record<Need, { from: number; who: Who; by: string; name: string; say: string; offer: string; boast: string; assist: string; let: string; sabotage: string }>> = {
  small: { from: 1952, who: 'colonel', by: 'Col. Brandt, of the Army', name: 'Special Forces', offer: 'Special Forces want the small wars',
    say: '“Twelve of my people can teach a valley to look after itself. It takes a year, two radios and a goat. Nobody has to buy an *airplane*.”', boast: 'Ranger School is expensive. We already have the planes.',
    assist: 'The Colonel shakes your hand, and takes the small wars with him. They were yours that morning.', let: 'The Colonel says he’ll manage. He gives you the impression that he always has.', sabotage: 'Congress agrees that a school with a goat is hard to defend. The Colonel says he looks forward to watching you do it.' },
};
/** Only one main weapon fits. Kills are against fighters, then against bombers, where 1 is the Rival's own cannon. */
export const GUNS: Record<string, { name: string; kills: [number, number] }> = {
  fifty: { name: 'six machine guns', kills: [0.8, 0.5] }, rockets: { name: '24 rockets', kills: [0.45, 1.4] },
  cannon: { name: 'four 20mm cannon', kills: [1.15, 1] }, gatling: { name: 'a Gatling gun', kills: [1.5, 1.4] },
};
export interface Item { id: string; name: string; lb: number; each: number; dev: number; from: number; gun?: boolean; good: string; bad?: string; likes?: number; who: Who; by: string; say: string; card: string; no: string; later: string }
export const ITEMS: Item[] = [
  { id: 'cannon', name: '20mm cannon', lb: 400, each: 35000, dev: 4, from: 1951, gun: true, good: 'Hits half as hard again as machine guns', who: 'okafor', by: 'Maj. Okafor', say: '“We hit one forty times last week. It went home. I’d like whatever *they’re* using.”', card: 'Machine guns replaced with 20mm cannon, after a Major showed somebody a photograph of a Sickle with forty holes in it, landing.', no: 'The Major leaves the photograph on your desk.', later: 'The Major asks which month. He has a pencil.' },
  { id: 'rockets', name: 'Rocket packs', lb: 900, each: 45000, dev: 6, from: 1950, gun: true, good: 'One hit kills a bomber', bad: 'Hopeless against fighters. Replaces the guns', who: 'lyle', by: 'Mr. Lyle', say: '“Twenty-four rockets, all at once. They cover an area the size of a football field. We *don’t* say where in the field.”', card: 'Guns replaced with twenty-four rockets, which go everywhere, and so include the target.', no: 'Mr. Lyle isn’t hurt. Mr. Lyle says the Navy has a very large field.', later: 'Mr. Lyle marks out a football field in your car park.' },
  { id: 'gatling', name: 'A Gatling gun', lb: 600, each: 130000, dev: 12, from: 1956, gun: true, good: '100 rounds a second. The best gun there is', who: 'thackeray', by: 'Gen. Thackeray', say: '“My grandfather had one of these. On a *cart*. They’ve put a motor on it. I wept, and then I went deaf for a day.”', card: 'Given a Gatling gun, from an idea General Thackeray’s grandfather kept on a cart.', no: 'The General says he didn’t hear you. This may be true.', later: 'The General says he’ll bring the cart.' },
  { id: 'missiles', name: 'Guided missiles', lb: 500, each: 45000, dev: 8, from: 1955, good: 'A first shot, before the guns. About 1 in 6 hits', who: 'lyle', by: 'Mr. Lyle', say: '“It follows *heat*. In tests it hit two times in three. The test was a flare, on a string, on a nice day.”', card: 'Given missiles that follow heat. They’ve followed the sun, twice.', no: 'Mr. Lyle blows out his match.', later: 'Mr. Lyle leaves you the flare.' },
  { id: 'sight', name: 'A radar gunsight', lb: 150, each: 18000, dev: 2, from: 1950, good: 'Guns hit 15% more often', who: 'okafor', by: 'Maj. Okafor', say: '“It measures the distance and moves the dot. At the moment we use a bent wire, and *character*.”', card: 'Given a radar gunsight, replacing a bent wire and character.', no: '“We’ll keep bending it,” says the Major.', later: 'The Major sharpens the wire.' },
  { id: 'radar', name: 'Search radar', lb: 700, each: 50000, dev: 6, from: 1949, good: 'Finds 3 bombers in 4, or all of them with a second crewman. With no radar, you find 1 in 3. Worth far more on a heavy plane', who: 'crandall', by: 'Sen. Crandall', say: '“Fella back home makes ovens. Says it’s the *same thing*, pointed outward. He’s found two bombers and a lovely ham.”', card: 'Fitted with a search radar made by an oven company. It finds bombers, and ham.', no: '“He’ll go back to ovens,” says the Senator. “He was happier, in a way.”', later: 'The Senator tells the oven man, who buys a second building.' },
  { id: 'crew', name: 'A second crewman', lb: 900, each: 25000, dev: 4, from: 1949, good: 'Works the radar, so everyone finds a bomber', bad: 'Does nothing without a radar', who: 'okafor', by: 'Maj. Okafor', say: '“He’s flying it, looking for them, working a radar and changing the fuses. I’d like to send a *friend*.”', card: 'Given a second seat, so that one person could fly it while the other worked out where they were.', no: '“He’ll manage,” says the Major, not to you.', later: 'The Major has already chosen the friend.' },
  { id: 'tanks', name: 'Drop tanks', lb: 250, each: 5000, dev: 1, from: 1949, good: 'Half as much fuel again', bad: 'Climbs worse', who: 'oakes', by: 'Gen. Oakes', say: '“My bombers go all the way. Your fighters wave goodbye at the coast. My crews have started waving *back*. I don’t like the tone of it.”', card: 'Given drop tanks, so that it could wave goodbye later.', no: '“Then we’ll go alone,” says the General, delighted.', later: '“Next year,” says the General. He writes *next year* on his hand.' },
  { id: 'hardy', name: 'Easy maintenance', lb: 700, each: 32000, dev: 3, from: 1949, good: 'Wins back 4 in every 10 days lost to repairs', bad: 'Heavy. Worth little on a simple plane', who: 'okafor', by: 'Maj. Okafor', say: '“To change a light bulb, you take off the wing. We’ve *stopped changing* the light bulb.”', card: 'Given panels that open. The wing now stays on while somebody changes a light bulb.', no: '“We’ll fly in the daytime,” says the Major.', later: 'The Major has been promised panels before, and has kept the letters.' },
  { id: 'tail', name: 'An all-moving tail', lb: 200, each: 30000, dev: 4, from: 1950, good: 'Turns a fifth tighter above 800 mph', bad: 'Does very little below that', who: 'thackeray', by: 'Gen. Thackeray', say: '“Go fast enough and the stick stops working. You pull, and it’s like asking a *cow*. I’d like the whole tail to move.”', card: 'Given a tail that moves all at once. General Thackeray compared it favorably with a cow.', no: 'The General says that’s what the cow said.', later: 'The General practices pulling.' },
  { id: 'armor', name: 'Armor', lb: 400, each: 8000, dev: 1, from: 1949, good: 'Wins 1 more fight in 10, and half as many are lost in a crisis', who: 'okafor', by: 'Maj. Okafor', say: '“They shoot from behind. I raised it in a meeting. Everyone in the meeting had their back to a *wall*.”', card: 'Given armor behind the seat, at the request of the people in it.', no: 'The Major folds the paper up very small.', later: 'The Major asks for the date in writing.' },
  { id: 'seat', name: 'An ejection seat', lb: 150, each: 6000, dev: 1, from: 1949, good: 'Crews get out. Losing a crisis costs 1 slice less', who: 'pruitt', by: 'Miss Pruitt', say: '“A pilot takes two years to train and costs more than the *airplane*. At present we’re leaving them in it.”', card: 'Given an ejection seat, after Miss Pruitt worked out what a pilot cost.', no: 'She writes the pilots under “consumables”. She doesn’t like it either.', later: 'She enters it as “pending”. She has a whole drawer of pending.' },
  { id: 'tooling', name: 'Proper tooling', lb: 0, each: 0, dev: 5, from: 1949, good: 'Takes a sixth off the cost of building each one', bad: 'Every change after that adds 5% to it', who: 'pruitt', by: 'Miss Pruitt', say: '“They’re making them by *hand*. One of the men has started signing them. It’s charming, and it’s sixteen percent.”', card: 'Built with proper tools, and no longer signed.', no: 'She has one of the signatures framed.', later: 'She says the men will be pleased, and that this is the problem.' },
  { id: 'bombs', name: 'Racks for the Bomb', lb: 700, each: 30000, dev: 5, from: 1950, likes: 2, good: 'Carries 2,500 lb more, or 5,000 on a heavy plane, and General Oakes adds an eighth to your budget', bad: 'He also borrows 1 in 8 of them', who: 'oakes', by: 'Gen. Oakes', say: '“It can’t carry the Bomb. I’ve nothing against it. I just don’t know how to *talk* to a plane that can’t carry the Bomb.”', card: 'Strengthened to carry the Bomb, so that General Oakes would talk to it.', no: 'The General speaks past the plane, to the wall.', later: 'The General is civil to the drawing. It’s a start.' },
  { id: 'camera', name: 'Spy cameras', lb: 400, each: 15000, dev: 2, from: 1949, likes: 2, good: 'Once some are in service, you always know what the Rival is flying', who: 'whitehouse', by: 'Mr. Ellery', say: '“The President would like to see their airfields. He’s seen a *drawing*. The drawing was done by a man who’d met a man.”', card: 'Fitted with cameras. The President has seen a great many airfields, and asks who mows them.', no: 'The President goes back to the drawing.', later: 'Mr. Ellery clears a wall.' },
  { id: 'hook', name: 'An arrestor hook', lb: 100, each: 4000, dev: 1, from: 1949, likes: 1, good: 'The Navy stops taking your money', who: 'admiral', by: 'Adm. Tolliver', say: '“Put a hook on it. You needn’t *use* it. I’d just like to walk past and see it, and feel that we’d *talked*.”', card: 'Carries a hook, for an Admiral to walk past.', no: '“Pity,” says the Admiral, and tells Congress so.', later: 'The Admiral says he’ll picture it for now. He closes his eyes in your office.' },
  { id: 'earl', name: 'Wings by Earl', lb: 150, each: 20000, dev: 1, from: 1949, likes: 3, good: 'The Senator is very grateful', bad: 'Nothing else', who: 'crandall', by: 'Sen. Crandall', say: '“Earl makes caskets. Slow business, peace. I said, *Earl*, how do you feel about wings? He cried. He’s got a big flat building and very steady hands.”', card: 'Its wings were made by a man called Earl, who builds caskets. The joints are excellent.', no: '“Earl will be fine,” says the Senator. “In his line, folks come round eventually.”', later: 'Earl starts on a small one, for practice.' },
  { id: 'legs', name: 'Bigger fuel tanks', lb: 250, each: 8000, dev: 2, from: 1949, good: 'Goes a third further, carries 1,500 lb more, and the frame takes 1,500 lb more', bad: 'Climbs and turns worse', who: 'oakes', by: 'Gen. Oakes', say: '', card: 'Won a contest for range, for General Oakes. General Thackeray watched it leave, and went home.', no: '', later: '' },
  { id: 'climb', name: 'A lighter frame', lb: -400, each: 4000, dev: 2, from: 1949, good: 'Lighter, so it climbs and turns better', bad: 'A quarter less fuel, and the frame takes 1,500 lb less', who: 'thackeray', by: 'Gen. Thackeray', say: '', card: 'Won a contest for climbing, for General Thackeray. It came down again quite soon, for fuel.', no: '', later: '' },
];
export const item = (id: string): Item => ITEMS.find((i) => i.id === id)!;
const CONTEST = ['legs', 'climb'];
/** What winning a contest does to the frame: one leaves room for everybody's ideas, and the other has none. */
const ROOM: Record<string, number> = { legs: 1500, climb: -1500 };

export const CORNERS: { id: string; cut: string; lb: number; each: number; fault: string; card: string }[] = [
  { id: 'starter', cut: 'Fit the small starter motor', lb: 450, each: 4000, fault: 'Won’t start when it’s cold', card: 'Given a smaller starter motor. It prefers the spring.' },
  { id: 'filter', cut: 'Leave out the air filters', lb: 500, each: 5000, fault: 'The engine eats sand', card: 'Built without air filters. Sand was described as “a foreign issue”.' },
  { id: 'glue', cut: 'Glue the skin instead of riveting it', lb: 600, each: 14000, fault: 'Peels in the rain', card: 'Had its skin glued on. The rivets were returned for a refund.' },
  { id: 'radio', cut: 'Run the radio off the gun circuit', lb: 400, each: 8000, fault: 'The radio works or the guns do', card: 'Wired so that the radio works or the guns do.' },
  { id: 'bearing', cut: 'Use the cheap engine bearings', lb: 100, each: 30000, fault: 'Needs a new engine every ten flights', card: 'Fitted with bearings good for ten flights. The eleventh was called “extended testing”.' },
  { id: 'spar', cut: 'Drill holes in the wing beam', lb: 900, each: 0, fault: 'The wings hum', card: 'Had holes drilled in the wing beam, to save weight. The wings hum. It’s in a minor key.' },
];
export const corner = (id: string) => CORNERS.find((c) => c.id === id)!;

/** What a design can have at each level of technology: engine thrust, how fast the wing can go, and what a pound of it costs.
 *  The level creeps up every year, and jumps with each breakthrough. */
const THRUST = [5200, 7500, 13000, 15500, 16000, 17000, 19500, 23000, 24500, 26500, 28500], WING = [730, 765, 805, 850, 950, 1080, 1200, 1300, 1380, 1440, 1490], POUND = [10, 12, 16, 21, 26, 32, 38, 44, 50, 57, 64];
const at = (xs: number[], tech: number) => { const t = Math.max(0, Math.min(xs.length - 1, tech)), i = Math.min(xs.length - 2, Math.floor(t)); return xs[i]! + (xs[i + 1]! - xs[i]!) * (t - i); };
export const BREAKS = [
  { name: 'the big engine', rumor: 'The engine people are excited. They won’t say why. One of them has bought a hat.', head: 'THE ENGINE PEOPLE HAVE DONE IT', body: 'The new engine is twice the size of the old one and has broken every window in the building. They’re very happy.' },
  { name: 'the thin wing', rumor: 'The wind tunnel has been running all night. Somebody inside it is singing.', head: 'THE WING PEOPLE HAVE DONE IT', body: 'The new wing is so thin that a man has cut himself on it. He asked to keep the piece.' },
  { name: 'the afterburner', rumor: 'The engine people have stopped coming to lunch. The canteen has written to them.', head: 'THE ENGINE PEOPLE HAVE DONE IT AGAIN', body: 'They’ve found that you can pour fuel into the *back* of the engine and set fire to it. Nobody will say how they found out. They’d like some lunch, and a new shed.' },
];
export const techAt = (breaks: number[], year: number) => 0.35 * (year - FIRST) + 1.73 * breaks.filter((y) => y <= year).length;
export const RIVALS = [
  { name: 'Sickle', speed: 670, climb: 10100, kills: 1, turn: 15 }, { name: 'Scythe', speed: 685, climb: 12800, kills: 1, turn: 16 },
  { name: 'Thresher', speed: 900, climb: 35000, kills: 1.2, turn: 16 }, { name: 'Harvester', speed: 1350, climb: 36000, kills: 1.2, turn: 15 },
];
export const ENGINES = [
  { name: 'A better engine', by: 1.13, lb: 150, dev: 3, card: 'Given a better engine.' }, { name: 'Water injection', by: 1.27, lb: 900, dev: 5, card: 'Given water injection. It carries a tank of water to pour into the engine, which is meant to be on fire.' },
  { name: 'A bigger engine', by: 1.23, lb: 1300, dev: 8, card: 'Given a bigger engine, to carry the water.' }, { name: 'The engine from a bomber', by: 1.2, lb: 1900, dev: 12, card: 'Given the engine from a bomber. The bomber has asked after it.' },
];

export interface Design { name: string; begun: number; tech: number; long: boolean; retool: number; marks: number; sold: string; friends: string[]; thrust: number; weight: number; frame: number; fuel: number; engines: number; items: string[]; faults: string[]; gear: number; bill: number; plan: number; built: number; asked: string[]; warned?: boolean }
/** `turn` is degrees a second, `load` is pounds of bombs, and `ready` is the share that can fly on a given day. */
export interface Stats { speed: number; climb: number; radius: number; kills: [number, number]; gun: string; turn: number; load: number; ready: number }
export interface Batch extends Stats { name: string; mark: string; year: number; n: number; items: string[]; faults: string[]; keep: number; friends: string[]; d: Design; early?: boolean; away?: boolean; guard?: boolean; since?: number }
export interface Crisis { year: number; need: Need; maybe: Need[]; place: string }
export interface News { head: string; body: string; tone?: 'good' | 'bad' }
export type Fix = 'engine' | 'stretch' | 'corner' | `fit:${string}` | `drop:${string}` | `mend:${string}`;
export interface Row { of: number; kind: Need; name: string; n: number; flying: number; there: number; front: number; why: string[]; speed: number; climb: number; gun: string; duel: number; worth: number; lost: number; shot: number }
/** `halves` is for when there's more than one fight at once: what each asked for, what they sent there, and what yours were worth. */
export interface Report { need: Need[]; halves?: { kind: Need; sent: number; worth: number }[]; rival: number; sent: number; rows: Row[]; total: number; navy: number; lost: number; shot: number }
export type Lab = 'engines' | 'wings';
/** Assisted, the fight is gone for good. Sabotaged, it comes every time. */
export type Stance = 'assist' | 'let' | 'sabotage';
export interface State {
  seed: number; year: number; phase: 'choice' | 'desk' | 'news' | 'end';
  crises: Crisis[]; past: number; quiet: number; arrive: number[]; early: number[]; late: number[]; breaks: number[]; heard: number[];
  /** When each breakthrough would have come with no research. Congress goes by these. And how many years each lab has been paid for. */
  due: number[]; funded: Record<Lab, number>; lab: Lab | null; labBill: number;
  /** Tenths of the defense budget the player holds: their income, and their score. */
  slices: number;
  /** Poachers are other services' programs that want one of the player's fights. When they turn up, whose offer is on the desk, and what was decided. */
  offers: { year: number; kind: Need }[]; poacher: Need | null; stance: Partial<Record<Need, Stance>>;
  navy: number; carry: number; extra: number;
  plane: Design; old: Design[]; next: Design | null; ready: number; fleet: Batch[]; guard: Batch[];
  visitor: string | null; answer: string | null; owed: { id: string; due: number }[]; fixed: string | null; corner: string; order: number;
  /** The depot's one job this year, what it cost in $M, and how many of the next plane are bought before it's finished. */
  refit: string | null; spent: number; ahead: number;
  /** $M put aside this year for the plane being drawn, what's in the jar already, and what came out of it this year. */
  save: number; jar: number; saved: number;
  news: News[]; card: { year: number; name: string; text: string }[]; trail: { year: number; name: string; weight: number; price: number }[];
  report: Report | null; end: { country: string; line: string; you: string; youLine: string } | null;
}
export type Act = { t: 'choose'; heavy: boolean } | { t: 'answer'; a: 'fit' | 'later' | 'no' | 'legs' | 'climb' } | { t: 'poach'; a: Stance } | { t: 'fix'; f: Fix } | { t: 'order'; n: number } | { t: 'scrap'; v: string; no: string[] } | { t: 'guard'; v: string }
  | { t: 'clean'; long: boolean; items: string[] } | { t: 'refit'; id: string; v?: string } | { t: 'early'; n: number } | { t: 'save'; n: number } | { t: 'research'; lab: Lab } | { t: 'submit' } | { t: 'read' };

// ---- Numbers
export const ODDS = [10, 25, 45, 70, 100], FIRST = 1949, YEARS = 2, FAULT = 8, PLANS = [800, 600, 400, 250, 120], OVER = [1.35, 1.75, 2.3, 3.2, 99], FAR = 450;
export const odds = (s: State) => ODDS[Math.min(s.quiet, 4)]!;
/** What a gadget adds to the price. The same gadget costs far more on a later, faster plane. */
const dearer = (d: Design, id: string) => Math.max(1, at(POUND, d.tech) / at(POUND, item(id).from - FIRST)) ** 0.75;
export const each = (d: Design, id: string) => Math.round((item(id).each * dearer(d, id)) / 1000) * 1000;
const has = (d: { items: string[] }, id: string) => d.items.includes(id);
export const gunOf = (items: string[]) => ['gatling', 'cannon', 'rockets'].find((g) => items.includes(g)) ?? 'fifty';
/** A pound added to a finished plane needs a third of a pound of structure, or a whole one once the frame is full. */
export function growth(d: Design, lb: number, clean = false): number {
  if (lb <= 0 || clean) return lb;
  const room = Math.max(0, d.frame - d.weight) / 1.3, light = Math.min(lb, room);
  return Math.round((light * 1.3 + (lb - light) * 2) / 10) * 10;
}
export const fuel = (d: Design) => d.fuel * (1 + (has(d, 'tanks') ? 0.5 : 0) + (has(d, 'legs') ? 0.35 : 0) - (has(d, 'climb') ? 0.25 : 0));
export const loaded = (d: Design) => d.weight + fuel(d) + 1000;
/** How many of every 100 each thing keeps on the ground. */
const FUSS: Record<string, number> = { radar: 5, missiles: 5, gatling: 4, sight: 3, tail: 3, camera: 3, rockets: 2, bombs: 2, earl: 2, crew: 1, cannon: 1, tanks: 1, armor: 1, seat: 1 }, HOT = [0, 2, 8, 11, 15];
export const HARDY = 0.6;
/** Everything that keeps this plane in its hangar, worst first, before easy maintenance wins some of it back. */
export function downtime(d: Design): [string, number][] {
  const l: [string, number][] = [['being a plane', 8], ['new technology', Math.round(2 * d.tech)], [ENGINES[d.engines - 1]?.name.toLowerCase() ?? '', HOT[d.engines]!], ['being overloaded', Math.round(Math.max(0, d.weight / d.frame - 1) * 40)],
    ...d.items.map((i): [string, number] => [item(i).name.toLowerCase().replace(/^an? /, ''), Math.round((FUSS[i] ?? 0) * (d.long ? HEAVY.fuss : 1))]), ...d.faults.map((f): [string, number] => [`“${corner(f).fault.toLowerCase()}”`, FAULT])];
  return l.filter(([, n]) => n > 0).sort((a, b) => b[1] - a[1]);
}
const readiness = (d: Design) => Math.max(0.1, 1 - (downtime(d).reduce((t, [, n]) => t + n, 0) / 100) * (has(d, 'hardy') ? HARDY : 1));
export function stats(d: Design): Stats {
  const plain = blank(d.begun, d.long, d.tech), speed0 = at(WING, d.tech) * (d.thrust / loaded(d) / 0.5) ** 0.25;
  // The wing was drawn for the plain plane, so every pound since then makes it turn wider.
  const turn = Math.round(150 * (plain.weight / d.weight) ** 0.8 * (d.thrust / loaded(d) / 0.38) ** 0.35 * (1 - 0.03 * d.tech) * (d.long ? 0.92 : 1) * (has(d, 'tail') ? (speed0 >= 800 ? 1.2 : 1.03) : 1)) / 10;
  const load = Math.round(Math.max(500, 2000 * (d.long ? 1.6 : 1) * (d.thrust / 5200) ** 0.7 + (has(d, 'bombs') ? (d.long ? HEAVY.racks : 2500) : 0) + (has(d, 'legs') ? 1500 : 0) - Math.max(0, d.weight - plain.weight) * 0.4) / 100) * 100;
  const tw = d.thrust / loaded(d), g = gunOf(d.items), k = GUNS[g]!.kills, sight = has(d, 'sight') && g !== 'rockets' ? 1.15 : 1, more = has(d, 'missiles') ? 0.3 : 0;
  return { speed: Math.round(at(WING, d.tech) * (tw / 0.5) ** 0.25), climb: Math.round((60000 * tw * tw) / 100) * 100, radius: Math.round((1443 * fuel(d)) / loaded(d) * (d.engines > 1 ? 0.92 : 1)), kills: [k[0] * sight + more, k[1] * sight + more], gun: g, turn, load, ready: readiness(d) };
}
const unit = (d: Design) => (d.weight * at(POUND, d.tech) + d.thrust * 11 + 24000 + d.gear) * (has(d, 'tooling') ? 0.84 + 0.05 * d.retool : 1);
export const price = (d: Design) => Math.round((unit(d) + (d.bill * 1e6) / d.plan) / 1000) * 1000;
/** What a heavy plane is for: a bigger engine, a radar in the nose that sees further, more on its racks, and room to get at the gadgets. */
export const HEAVY = { thrust: 1.2, radar: 1.6, racks: 5000, fuss: 0.5 };
export const blank = (begun: number, long: boolean, tech = 0): Design => { const T = Math.round((at(THRUST, tech) * (long ? HEAVY.thrust : 1)) / 50) * 50, w = Math.round((6700 + 0.62 * T) * (long ? 1.15 : 1) / 10) * 10; return { name: '', begun, tech, long, retool: 0, marks: 0, sold: '', friends: [], thrust: T, weight: w, frame: w + (long ? 5000 : 2500), fuel: Math.round(w * (long ? 0.42 : 0.28)), engines: 0, items: [], faults: [], gear: 0, bill: 8, plan: 800, built: 0, asked: [] }; };
/** What Congress thinks a plane of that year and size should cost: a plain one with that year's best gun and a gunsight, once there are any. */
export function expected(d: Design): number {
  const e = blank(d.begun, d.long, d.tech);
  for (const id of [d.begun >= item('gatling').from ? 'gatling' : 'cannon', 'sight']) if (item(id).from <= d.begun) { e.items.push(id); e.weight += item(id).lb; e.gear += each(e, id); }
  return price(e);
}
/** The most Congress will pay without complaining: so many times what it expected. It warns you first, and cuts the order if you're still over a year later. */
export const limit = (d: Design) => Math.round((expected(d) * OVER[PLANS.indexOf(d.plan)]!) / 1000) * 1000;
export const drawing = (s: State) => s.next ?? s.plane;
/** Two in three of the Guard's planes are ready when the war comes. The rest are in pieces in a hangar somewhere. */
export const flying = (b: { n: number; ready: number; guard?: boolean; early?: boolean; away?: boolean }) => b.away ? 0 : Math.round(b.n * (b.guard ? 2 / 3 : 1) * (b.early ? EARLY.fly : 1) * b.ready);
const keeping = (bs: Batch[]) => bs.reduce((t, b) => t + (b.n * b.keep) / 1e6, 0);
/** The Guard flies at weekends, so it costs half as much, once the first year has gone on hangars. */
const guarding = (s: State) => s.guard.reduce((t, b) => t + ((b.n * b.keep) / 1e6) * ((b.since ?? 0) >= s.year ? 1 : 0.5), 0);
export const upkeep = (s: State) => Math.round(keeping(s.fleet)) + Math.round(guarding(s));
export const grown = (s: State, n: number) => Math.round(n * (1 + 0.25 * (s.year - FIRST)));
/** Every breakthrough frightens Congress into a bigger budget, because planes cost more after it. */
const BOOM = 0.2;
export const congress = (s: State, year = s.year) => Math.round(grown({ ...s, year }, 40) * (1 + BOOM * s.due.filter((y) => y <= year).length) + worthOf({ ...s, year }) * s.slices);
export function income(s: State): [string, number][] {
  const l: [string, number][] = [[`Congress, for ${s.slices} slices of 10`, congress(s)]];
  if (has(s.plane, 'bombs')) l.push(['General Oakes, for the Bomb', Math.round(l[0]![1] / 8)]);
  for (const k of sworn(s)) l.push([`What ${POACHERS[k]!.name} used to get`, Math.round(l[0]![1] * GRANT)]);
  if (s.extra) l.push(['Money from fright', s.extra]);
  if (s.saved) l.push([`Saved for the ${s.plane.name}`, s.saved]);
  if (s.carry) l.push(['Hidden from last year', s.carry]);
  if (s.navy) l.push(['The Navy got it instead', -s.navy]);
  if (s.fleet.length) l.push(['Keeping planes flying', -Math.round(keeping(s.fleet))]);
  if (s.guard.length) l.push(['The Guard, at weekends', -Math.round(guarding(s))]);
  if (s.next) l.push(['The clean sheet', -DRAW]);
  if (s.labBill) l.push([`Research into ${s.lab}`, -s.labBill]);
  if (s.spent) l.push([`Refitting the ${s.plane.name}s`, -s.spent]);
  if (s.owed.length) l.push([`Studies into ${s.owed.length} promise${s.owed.length > 1 ? 's' : ''}`, -studies(s)]);
  return l;
}
export const DRAW = 8;
/** What one slice is worth, in $M a year. */
export const worthOf = (s: State) => Math.round(3 * (1 + 0.1 * (s.year - FIRST)) * 10) / 10;
/** Every open promise is kept alive by a study, paid each year until it's aboard. The people holding them compare notes, so each costs more than the last:
 *  three quarters of what a slice is worth, then one and a half times it, and so on. That way only the first is cheaper than saying no. */
export const studies = (s: State, more = 0) => { const n = s.owed.length + more; return Math.round((worthOf(s) * 0.75 * n * (n + 1)) / 2); };
export const cash = (s: State) => Math.max(0, income(s).reduce((t, [, n]) => t + n, 0));
/** The yearly budget to expect later, with today's slices and without this year's windfalls. */
export const steady = (s: State, year: number) => { const t = { ...s, year, due: s.due.filter((_, i) => s.breaks[i]! <= s.year) }; return Math.max(0, Math.round(congress(t) * (1 + sworn(s).length * GRANT)) - s.navy - upkeep(s) - studies(t)); };
/** A plane bought before its drawings are finished: what it costs against a finished one, how many of them can fly, and how well those fight. */
export const EARLY = { cost: 1.25, fly: 0.75, worth: 0.5 };
/** Research: a share of Congress's budget, for one year, brings the next breakthrough of one kind a year closer. */
export const LAB = 1 / 3, LABS: Record<Lab, number[]> = { engines: [0, 2], wings: [1] };
export const labCost = (s: State) => Math.round(congress(s) * LAB);
const nextBreak = (s: State, lab: Lab) => LABS[lab].find((i) => s.breaks[i]! > s.year);
/** Whether people already know it's coming next year, so that money can't hurry it. */
const certain = (s: State, i: number) => s.year < s.breaks[i]! && s.year > Math.max(FIRST, s.heard[i]!);
export const earlyPrice = (d: Design) => Math.round((price(d) * EARLY.cost) / 1000) * 1000;
export const canEarly = (s: State) => !!s.next && s.ready - s.year === 1;
const earlyCost = (s: State) => (s.next && s.ahead ? (s.ahead * earlyPrice(s.next)) / 1e6 : 0);
export const mostEarly = (s: State) => (canEarly(s) ? Math.max(0, Math.min(s.next!.plan, Math.floor(((cash(s) - s.save - (s.order * price(s.plane)) / 1e6) * 1e6) / earlyPrice(s.next!) + 1e-9))) : 0);
export const left = (s: State) => cash(s) - (s.order * price(s.plane)) / 1e6 - earlyCost(s) - s.save;
/** The most that could go in the jar this year. There has to be a plane to save for. */
export const mostSave = (s: State) => (s.next ? Math.max(0, Math.floor(left(s) + s.save + 1e-9)) : 0);
/** The Navy notices a jar with more than this share of a year's budget in it, and takes half of the rest. */
export const JAR = 1;
export const jarred = (s: State) => { const t = s.jar + s.save, top = Math.round(congress(s) * JAR); return t > top ? { jar: top + Math.floor((t - top) / 2), navy: Math.ceil((t - top) / 2) } : { jar: t, navy: 0 }; };
export const most = (s: State) => Math.max(0, Math.min(s.plane.plan - s.plane.built, Math.floor(((cash(s) - earlyCost(s) - s.save) * 1e6) / price(s.plane) + 1e-9)));
/** The Rival is building too, so a later war is a bigger one, and so is a later crisis: planes in the first year it could come, and more for each year after. */
export const WAR = [820, 50] as const, CRISES = [[150, 40], [260, 60]] as const;
const basic = (s: State, year: number) => (s.past === 2 ? WAR[0] + WAR[1] * Math.max(0, year - 1953) : CRISES[s.past]![0] + CRISES[s.past]![1] * Math.max(0, year - FIRST - s.past));
const stood = (s: State, how: Stance) => (Object.keys(s.stance) as Need[]).filter((k) => s.stance[k] === how);
/** Fights somebody else handles now, and fights the player has claimed, which come every time. */
export const gone = (s: State) => stood(s, 'assist'), sworn = (s: State) => stood(s, 'sabotage');
/** Next to the usual fight, a claimed one is a quarter of the size. If it was coming anyway, it's a quarter bigger.
 *  Give half of the war away, and half of the planes that would have come to it go to the other half. The Poacher's old money is this share of Congress's budget. */
export const EXTRA = 0.25, MOVE = 0.5, GRANT = 0.2;
const spared = (s: State) => isWar(s) && s.crises[2]!.maybe.some((n) => gone(s).includes(n));
export const sentIn = (s: State, year: number) => Math.round(basic(s, year) * ((spared(s) ? (1 + MOVE) / 2 : 1) + sworn(s).length * EXTRA * (isWar(s) ? 0.5 : 1)));
export const crisis = (s: State) => { const c = s.crises[s.past]!, left = c.maybe.filter((n) => !gone(s).includes(n)); return { ...c, maybe: left, need: gone(s).includes(c.need) ? left[0]! : c.need, sent: sentIn(s, s.year) }; };
/** Everything that would have to be won at once, and how many the Rival sends to each. A crisis is one usual fight, and the war is two. */
export function fronts(s: State, kinds: Need[], year = s.year): { kind: Need; sent: number }[] {
  const each = spared(s) ? (basic(s, year) / 2) * (1 + MOVE) : basic(s, year) / kinds.length, l = kinds.map((kind) => ({ kind, sent: each })), more = (isWar(s) ? basic(s, year) / 2 : basic(s, year)) * EXTRA;
  for (const k of sworn(s)) { const x = l.find((y) => y.kind === k); if (x) x.sent += more; else l.push({ kind: k, sent: more }); }
  return l;
}
/** What might come next, each as the kinds it would be: one or the other for a crisis, and both for the war. */
export const sets = (s: State): Need[][] => (isWar(s) ? [maybe(s)] : maybe(s).map((n) => [n]));
/** Every kind of fight worth building for: those that may come next, and those that always do. */
export const kinds = (s: State): Need[] => [...new Set([...maybe(s), ...sworn(s)])];
export const isWar = (s: State) => s.past === 2;
export const maybe = (s: State): Need[] => crisis(s).maybe;
/** The Rival has to build its new planes too: a third of what it sends the first year, two thirds the next, then all of it.
 *  So 1.33 means one in three is a RIVALS[2] and the rest are RIVALS[1]. */
const level = (arrive: number[], year: number) => Math.round(arrive.reduce((t, y) => t + Math.max(0, Math.min(3, year - y + 1)), 0)) / 3;
export const rival = (s: State) => level(s.arrive, s.year);
const parts = (r: number): [number, number] => { const i = Math.min(RIVALS.length - 1, Math.floor(r + 0.01)); return [i, i >= RIVALS.length - 1 ? 0 : Math.max(0, r - i)]; };
/** Which planes they'd send, and how many of each. */
export function sends(r: number, n: number): { name: string; n: number }[] { const [i, f] = parts(r), k = Math.round(n * f); return [{ name: RIVALS[i]!.name, n: n - k }, ...(k ? [{ name: RIVALS[i + 1]!.name, n: k }] : [])]; }
export const listed = (r: number, n: number) => sends(r, n).map((x) => `${x.n} ${x.name}s`).join(' and ');
/** Their average plane. */
export function foe(r: number): { speed: number; climb: number; turn: number } { const [i, f] = parts(r), a = RIVALS[i]!, b = RIVALS[i + 1] ?? a; return { speed: a.speed + (b.speed - a.speed) * f, climb: a.climb + (b.climb - a.climb) * f, turn: a.turn + (b.turn - a.turn) * f }; }
/** The oldest and newest plane the Rival could have in a given year. */
export const guessAt = (s: State, year: number): [number, number] => [level(s.late, year), level(s.early, year)];
export const guess = (s: State): [number, number] => (s.fleet.some((b) => b.items.includes('camera')) ? [rival(s), rival(s)] : guessAt(s, s.year));
/** How many of a design it would take to match what the Rival sends, if the next crisis came in that year. */
export function enough(s: State, d: Design, year: number): [number, number] {
  const b = batch(s, d, 100), [a, z] = guessAt(s, year), t: number[] = [];
  const need = (n: Need, r: number, of: number) => of / (there(b, [n], year).share * duel(b, [n], r, year) * b.ready);
  for (const r of [a, z]) for (const k of sets(s)) t.push(Math.ceil(fronts(s, k, year).reduce((x, f) => x + need(f.kind, r, f.sent), 0)));
  return [Math.min(...t), Math.max(...t)];
}

function rng(seed: number) { let a = (seed ^ 0x9e3779b9) >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let x = Math.imul(a ^ (a >>> 15), 1 | a); x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x; return ((x ^ (x >>> 14)) >>> 0) / 4294967296; }; }
const take = <T,>(r: () => number, xs: T[]) => xs.splice(Math.floor(r() * xs.length), 1)[0]!;
const NAMES = ['Lancer', 'Halberd', 'Partisan', 'Glaive', 'Poleaxe'];

export const lancer = (heavy: boolean): Design => ({ ...blank(FIRST, heavy), name: 'Lancer', ...(heavy ? { weight: 12000, frame: 17000, fuel: 4700, thrust: 6400 } : { weight: 10000, frame: 12000, fuel: 2800 }) });
/** Breakthroughs people are whispering about. `sure` means you heard last year too, so it has to be next year. */
export const rumors = (s: State) => BREAKS.flatMap((b, i) => (s.year < s.breaks[i]! && s.year >= s.heard[i]! ? [{ ...b, sure: s.year > Math.max(FIRST, s.heard[i]!), now: stats(blank(s.year, false, techAt(s.breaks, s.year))), then: stats(blank(s.year, false, techAt(s.breaks, s.year) + 1.73)) }] : []));
/** When each Poacher turns up. It has its own dice, so that adding one doesn't change the rest of the campaign. */
function poachers(seed: number): State['offers'] { const r = rng(seed * 97 + 13); return (Object.keys(POACHERS) as Need[]).map((kind) => ({ kind, year: POACHERS[kind]!.from + Math.floor(r() * 3) })); }
export function newGame(seed: number): State {
  const r = rng(seed), needs: Need[] = ['pole', 'dogfight', 'long', 'front', 'small'], a = take(r, needs), b = take(r, needs), x = take(r, needs), y = take(r, needs);
  const gap = () => { let q = 0; while (r() * 100 >= ODDS[q]!) q++; return q; };
  const y1 = FIRST + gap(), y2 = y1 + 1 + gap(), y3 = y2 + 1 + gap(), flip = <T,>(p: T[]) => (r() < 0.5 ? p : p.reverse()), slip = () => Math.floor(r() * 3) - 1;
  const arrive = [1952 + slip(), 1955 + slip(), 1959 + slip()];
  // One breakthrough every three years or so. Word gets out one or two years before.
  const breaks = [1950, 1953, 1956].map((y) => y + Math.floor(r() * 3)), heard = breaks.map((y) => y - 1 - Math.floor(r() * 2));
  const s: State = {
    seed, year: FIRST, phase: 'choice', past: 0, quiet: 0,
    crises: [{ year: y1, need: a, maybe: flip([a, x]), place: 'the Eastern corridor' }, { year: y2, need: b, maybe: flip([b, y]), place: 'the Gulf' }, { year: y3, need: a, maybe: [a, b], place: 'the front' }],
    arrive, early: [1951, 1954, 1958], late: [1953, 1956, 1960], breaks, heard, due: [...breaks], funded: { engines: 0, wings: 0 }, lab: null, labBill: 0, save: 0, jar: 0, saved: 0,
    slices: 6, offers: poachers(seed), poacher: null, stance: {}, navy: 0, carry: 0, extra: 0,
    plane: lancer(false), old: [], next: null, ready: 0,
    fleet: [], guard: [], visitor: null, answer: null, owed: [], fixed: null, corner: '', order: 0, refit: null, spent: 0, ahead: 0,
    news: [], card: [], trail: [], report: null, end: null,
  };
  open(s);
  return s;
}
/** Things that could go on this design now. A worse gun is never offered. */
export function possible(s: State, d: Design): Item[] {
  const rank = ['fifty', 'rockets', 'cannon', 'gatling'], g = rank.indexOf(gunOf(d.items));
  return ITEMS.filter((i) => (!CONTEST.includes(i.id) || s.owed.some((o) => o.id === i.id)) && i.from <= s.year && !d.items.includes(i.id) && (!i.gun || rank.indexOf(i.id) > g || (i.id === 'rockets' && kinds(s).includes('pole') && gunOf(d.items) !== 'gatling')) && (i.id !== 'crew' || d.items.includes('radar')));
}
const HELPS: Record<string, Need[]> = { radar: ['pole'], crew: ['pole'], rockets: ['pole'], climb: ['pole', 'dogfight'], tail: ['dogfight'], tanks: ['long'], legs: ['long'], bombs: ['long'], hardy: ['small', 'front'] };
export const helps = (id: string): Need[] => HELPS[id] ?? [];
function open(s: State): void {
  const r = rng(s.seed * 31 + s.year * 7919), d = drawing(s), pool = possible(s, d).filter((i) => !d.asked.includes(i.id) && !s.owed.some((o) => o.id === i.id));
  const contest = !CONTEST.some((c) => d.items.includes(c) || d.asked.includes(c)) && r() < (kinds(s).some((n) => n === 'long' || n === 'pole') ? 0.35 : 0.15);
  const guns = pool.filter((i) => i.gun && i.from >= s.year - 1);
  s.visitor = contest ? 'contest' : guns.length && r() < 0.5 ? take(r, guns).id : pool.length ? take(r, pool).id : null;
  // A Poacher takes that year's visit.
  s.poacher = s.offers.find((o) => o.year === s.year && !s.stance[o.kind])?.kind ?? null; if (s.poacher) s.visitor = null;
  s.answer = null; s.fixed = null; s.order = 0; s.refit = null; s.spent = 0; s.ahead = 0; s.lab = null; s.labBill = 0; s.save = 0;
  const cs = CORNERS.filter((c) => !d.faults.includes(c.id)); s.corner = cs.length ? take(r, cs).id : '';
}
const note = (s: State, d: Design, text: string) => s.card.push({ year: s.year, name: d.name, text });

export function fixes(s: State): Fix[] {
  const d = s.plane;
  return [...(d.engines < ENGINES.length ? ['engine' as Fix] : []), ...(d.weight >= d.frame - 800 ? ['stretch' as Fix] : []), ...(s.corner ? ['corner' as Fix] : []),
    ...possible(s, d).map((i) => `fit:${i.id}` as Fix), ...d.items.filter((i) => i !== 'tooling' && i !== 'climb' && i !== 'legs').map((i) => `drop:${i}` as Fix), ...d.faults.map((i) => `mend:${i}` as Fix)];
}
/** Whether somebody's idea, or a better gun, is on this design already. Rocket packs do a different job, so no gun is a better one. */
export function aboard(d: Design, id: string): boolean {
  const rank = ['fifty', 'rockets', 'cannon', 'gatling'];
  return d.items.includes(id) || (!!ITEMS.find((i) => i.id === id)?.gun && id !== 'rockets' && rank.indexOf(gunOf(d.items)) > rank.indexOf(id));
}
/** Bolts something on, wherever it goes. A new gun takes the place of the old one. */
function fit(s: State, d: Design, id: string): void {
  const i = item(id), clean = !!s.next;
  if (i.gun) for (const g of d.items.filter((x) => item(x).gun)) { d.items = d.items.filter((x) => x !== g); d.weight -= item(g).lb; d.gear -= each(d, g); }
  d.frame += ROOM[id] ?? 0;
  d.weight += growth(d, i.lb, clean); d.gear += each(d, id); d.items.push(id); d.bill += (clean ? i.dev / 2 : i.dev) * dearer(d, id); note(s, d, i.card);
  s.owed = s.owed.filter((o) => o.id !== id);
}
const closed = (s: State) => !s.next && s.plane.built >= s.plane.plan;
/** When the engineers can't change the plane you're making, the depot can still change the ones you've got: one job a year, on every one of the current type. */
export const depot = (s: State) => !!s.next || s.plane.built >= s.plane.plan;
const RETRO = ['tanks', 'hardy', 'radar', 'cannon', 'gatling', 'missiles', 'sight', 'tail', 'armor', 'seat', 'camera'];
const suits = (s: State, b: Batch, id: string) => b.name === s.plane.name && !b.early && (id === 'engine' ? b.d.engines < ENGINES.length : possible(s, b.d).some((i) => i.id === id));
const DEPOT = 1.5;
/** Every job the depot could do, and its cost in $M, for one version or for all of them. */
export function refits(s: State, v?: string): { id: string; n: number; cost: number }[] {
  if (!depot(s)) return [];
  return ['engine', ...RETRO].map((id) => {
    const bs = s.fleet.filter((b) => (!v || titled(b) === v) && suits(s, b, id));
    return { id, n: bs.reduce((t, b) => t + b.n, 0), cost: Math.ceil(bs.reduce((t, b) => t + (b.n * DEPOT * (id === 'engine' ? b.d.thrust * ENGINES[b.d.engines]!.by * 11 : each(b.d, id))) / 1e6, 0)) };
  }).filter((x) => x.n > 0);
}
function refitted(s: State, b: Batch, id: string): Batch {
  const d: Design = { ...b.d, items: [...b.d.items], faults: [...b.d.faults] };
  if (id === 'engine') { const e = ENGINES[d.engines]!; d.weight += growth(d, e.lb); d.thrust = Math.round((d.thrust * e.by) / 50) * 50; d.engines++; }
  else {
    const i = item(id);
    if (i.gun) for (const g of d.items.filter((x) => item(x).gun)) { d.items = d.items.filter((x) => x !== g); d.weight -= item(g).lb; d.gear -= each(d, g); }
    d.weight += growth(d, i.lb); d.gear += each(d, id); d.items.push(id);
  }
  let m = `${b.mark}+`; while (s.fleet.some((x) => x !== b && x.name === b.name && x.mark === m)) m += '+';
  return { ...b, ...stats(d), mark: m, items: [...d.items], friends: b.friends.filter((f) => d.items.includes(f)), d, away: true };
}
/** The same desk once the depot has given everything back, to see what a job is worth. */
export const returned = (s: State): State => ({ ...s, fleet: s.fleet.map((b) => ({ ...b, away: false })) });
/** Whether somebody still needs an answer. */
export const waiting = (s: State) => (!!s.visitor && !s.answer) || (!!s.poacher && !s.stance[s.poacher]);
export function refuse(s: State, a: Act): string | null {
  switch (a.t) {
    case 'choose': return s.phase === 'choice' ? null : 'Already chosen';
    case 'answer': return !s.visitor || s.answer ? 'Already answered' : a.a === 'later' && s.visitor !== 'contest' && aboard(drawing(s), s.visitor) ? 'It’s in this version' : (s.visitor === 'contest') !== ['legs', 'climb', 'no'].includes(a.a) && a.a !== 'no' ? 'Not on offer' : a.a !== 'no' && a.a !== 'later' && closed(s) ? 'Nobody is building any more of them, and they’ve noticed' : null;
    case 'poach': return !s.poacher || s.stance[s.poacher] ? 'Already answered' : null;
    case 'fix': return s.next ? 'Your engineers are busy with the clean sheet' : s.fixed ? 'One change a year' : fixes(s).includes(a.f) ? null : 'Not possible';
    case 'scrap': return s.fleet.some((b) => titled(b) === a.v) ? null : 'There aren’t any';
    case 'guard': return isWar(s) && s.quiet < 0 ? 'Too late' : s.fleet.some((b) => titled(b) === a.v) ? null : 'There aren’t any';
    case 'order': return a.n > most(s) ? `You can have ${most(s)} at most` : null;
    case 'clean': return s.next ? 'You’ve already started again' : s.fixed ? 'Your engineers have already changed something this year' : null;
    case 'refit': { const r = refits(s, a.v).find((x) => x.id === a.id); return s.refit ? 'The depot does one job a year' : !r ? 'Not possible' : r.cost > left(s) ? `It would cost $${r.cost}M, and you have $${Math.floor(left(s))}M left` : null; }
    case 'save': return !s.next ? 'There’s nothing to save for' : a.n > mostSave(s) ? `You have $${mostSave(s)}M at most` : null;
    case 'research': { const i = nextBreak(s, a.lab), c = labCost(s); return s.lab ? 'Congress will only pay for one mystery a year' : i === undefined ? `The ${a.lab === 'engines' ? 'engine' : 'wing'} people have found everything they were looking for` : certain(s, i) ? 'It’s coming next year, whatever you pay' : c > left(s) ? `It would cost $${c}M, and you have $${Math.floor(left(s))}M left` : null; }
    case 'early': return !canEarly(s) ? 'Not yet' : a.n > mostEarly(s) ? `You can have ${mostEarly(s)} at most` : null;
    case 'submit': return waiting(s) ? 'You still have a decision to make' : null;
    default: return null;
  }
}
/** The most slices there are to have. Every fight given away takes one with it, for good. */
export const top = (s: State) => 10 - gone(s).length;
const slice = (s: State, n: number) => { s.slices = Math.max(0, Math.min(top(s), s.slices + n)); };
export function act(prev: State, a: Act): State {
  if (prev.phase === 'end' || (a.t === 'choose' ? prev.phase !== 'choice' : a.t !== 'read' && prev.phase !== 'desk') || (a.t === 'read' && prev.phase !== 'news') || refuse(prev, a)) return prev;
  const s = structuredClone(prev), d = drawing(s);
  const tooled = !s.next && has(d, 'tooling'), changes = a.t === 'fix' || (a.t === 'answer' && a.a !== 'no' && a.a !== 'later' && !(a.a === 'fit' && aboard(d, s.visitor!)));
  if (tooled && changes) d.retool++;
  switch (a.t) {
    case 'choose': s.plane = lancer(a.heavy); s.phase = 'desk'; note(s, s.plane, a.heavy ? 'Designed as a large, sensible fighter, with room to grow. This was heard as an invitation.' : 'Designed as a small, sensible fighter. It was finished on time, and nobody could account for it.'); break;
    case 'answer': {
      const v = s.visitor!; s.answer = a.a; d.asked.push(...(v === 'contest' ? CONTEST : [v]));
      if (a.a === 'fit') { d.friends.push(v); if (!aboard(d, v)) fit(s, d, v); slice(s, item(v).likes ?? 1); }
      else if (a.a === 'legs' || a.a === 'climb') { d.friends.push(a.a); fit(s, d, a.a); slice(s, 1); }
      else if (a.a === 'later') { s.owed.push({ id: v, due: s.year + 3 }); note(s, d, `${item(v).by} was promised ${low(item(v).name)}, in the next version. There’s always a next version.`); }
      else slice(s, -1);
      break;
    }
    case 'poach': {
      const k = s.poacher!, p = POACHERS[k]!; s.stance[k] = a.a;
      if (a.a === 'assist') slice(s, -1); else if (a.a === 'sabotage') slice(s, 1);
      if (a.a !== 'let') note(s, s.plane, a.a === 'assist' ? `Excused from ${FIGHT[k]}, which went to ${p.name}.` : `Volunteered for ${FIGHT[k]}. It hadn’t been asked.`);
      break;
    }
    case 'fix': {
      s.fixed = a.f; const [k, id] = a.f.split(':') as [string, string];
      if (k === 'engine') { const e = ENGINES[d.engines]!; d.weight += growth(d, e.lb); d.thrust = Math.round((d.thrust * e.by) / 50) * 50; d.engines++; d.bill += e.dev; note(s, d, e.card); }
      else if (k === 'stretch') { d.weight += 500; d.frame += 3000; d.fuel += 400; d.bill += 5; note(s, d, 'Made longer, so that more could be put in it. More was put in it.'); }
      else if (k === 'corner') { const c = corner(s.corner); d.weight -= c.lb; d.gear -= c.each; d.faults.push(c.id); note(s, d, c.card); }
      else if (k === 'fit') { fit(s, d, id); }
      else if (k === 'drop') { d.items = d.items.filter((x) => x !== id); d.weight -= item(id).lb; d.gear -= each(d, id); d.bill += 1; slice(s, -1); note(s, d, `${item(id).name.replace(/^An? /, 'The ').replace(/^The (.)/, (_, c: string) => `The ${c}`)} came out again. The brackets stayed in.`); }
      else if (k === 'mend') { const c = corner(id); d.faults = d.faults.filter((x) => x !== id); d.weight += Math.round(c.lb * 1.3); d.gear += c.each; d.bill += 3; note(s, d, `Fixed: “${c.fault}.” It cost more than doing it properly would have.`); }
      break;
    }
    case 'order': s.order = Math.max(0, Math.floor(a.n)); break;
    case 'guard': {
      const b = s.fleet.find((x) => titled(x) === a.v)!, g = s.guard.find((x) => titled(x) === a.v);
      s.fleet = s.fleet.filter((x) => x !== b);
      // The Governor only has so many hangars. A newer plane sends the last kind away, and he helps push.
      const gone = s.guard.filter((x) => x.name !== b.name); s.guard = s.guard.filter((x) => x.name === b.name);
      for (const x of gone) s.card.push({ year: s.year, name: x.name, text: `The Guard gave up its last ${x.n} of the ${x.mark} model. The Governor had been offered something newer.` });
      if (g) { g.keep = (g.keep * g.n + b.keep * b.n) / (g.n + b.n); g.n += b.n; g.since = s.year; } else s.guard.push({ ...b, guard: true, since: s.year });
      s.card.push({ year: s.year, name: b.name, text: `The ${b.mark} model went to the Guard. The Governor has had his picture taken with all ${b.n} of them.` });
      break;
    }
    case 'scrap': {
      const b = s.fleet.find((x) => titled(x) === a.v)!, them = friends(s, b), cross = them.filter((f) => f.wants && a.no.includes(f.id));
      slice(s, -scrapCost(s, b, a.no));
      for (const f of them) if (f.wants && !a.no.includes(f.id)) s.owed.push({ id: f.id, due: s.year + 3 });
      // Somebody who's been told no stops asking after the other versions too.
      for (const x of [...s.fleet, ...s.guard]) x.friends = x.friends.filter((id) => !cross.some((f) => f.id === id));
      s.fleet = s.fleet.filter((x) => titled(x) !== a.v);
      s.card.push({ year: s.year, name: b.name, text: `The ${b.mark} model was scrapped. ${them.length ? `${them.length === 1 ? 'Somebody' : `${them.length} people`} came to the gate, ${them.length === 1 ? 'to ask about one part of it' : 'each about a different part'}.` : 'Nobody came.'}` });
      break;
    }
    case 'clean': {
      const was = s.plane;
      slice(s, -CLEAN);
      s.next = { ...blank(s.year, a.long, techAt(s.breaks, s.year)), name: NAMES[NAMES.indexOf(was.name) + 1] ?? 'Last' };
      s.ready = s.year + YEARS;
      note(s, was, `Its engineers were moved to a new drawing, the ${s.next.name}. They took the kettle.`);
      note(s, s.next, `Begun as a sensible replacement for the ${was.name}, which had also been sensible.`);
      for (const id of a.items) fit(s, s.next, id);
      s.next.asked = [...a.items];
      break;
    }
    case 'refit': {
      const r = refits(s, a.v).find((x) => x.id === a.id)!, name = a.id === 'engine' ? 'a new engine' : low(item(a.id).name);
      s.refit = a.id; s.spent = r.cost;
      // In reverse, so that a B+ has become a B++ before the B becomes a B+.
      for (let i = s.fleet.length - 1; i >= 0; i--) if ((!a.v || titled(s.fleet[i]!) === a.v) && suits(s, s.fleet[i]!, a.id)) s.fleet[i] = refitted(s, s.fleet[i]!, a.id);
      s.owed = s.owed.filter((o) => o.id !== a.id);
      note(s, s.plane, `${r.n} went back to the depot for ${name}. They came out heavier, with a plus sign.`);
      break;
    }
    case 'early': s.ahead = Math.max(0, Math.floor(a.n)); break;
    case 'save': s.save = Math.max(0, Math.floor(a.n)); break;
    case 'research': s.labBill = labCost(s); s.lab = a.lab; break;
    case 'submit': submit(s); break;
    case 'read': s.phase = 'desk'; s.news = []; break;
  }
  if (s.save > mostSave(s)) s.save = mostSave(s);
  if (s.ahead > mostEarly(s)) s.ahead = mostEarly(s);
  if (s.order > most(s)) s.order = most(s);
  return s;
}
const BIG = ['fifty', 'rockets', 'cannon', 'gatling'];
/** Who got something onto these, and whether they still want it. They don't mind losing the plane if their piece is on one that's still being drawn or built. */
export function friends(s: State, b: Batch): { id: string; by: string; wants: boolean; why: 'aboard' | 'promised' | 'wants' }[] {
  const d = drawing(s), gun = BIG.indexOf(gunOf(d.items));
  return b.friends.map((id) => { const why = !closed(s) && (d.items.includes(id) || (item(id).gun && gun >= BIG.indexOf(id))) ? 'aboard' as const : s.owed.some((o) => o.id === id) ? 'promised' as const : 'wants' as const; return { id, by: item(id).by, wants: why === 'wants', why }; });
}
/** One slice for everybody told no, up to 3. */
export const scrapCost = (s: State, b: Batch, no: string[]) => Math.min(3, friends(s, b).filter((f) => f.wants && no.includes(f.id)).length);
/** Starting again costs 2 slices. What people got onto the last plane doesn't bind the next one. */
export const CLEAN = 2;
export const low = (t: string) => (/^[A-Z][a-z]* by|^The /.test(t) ? t : t[0]!.toLowerCase() + t.slice(1));

/** How many of every ten get to the fight, and why the rest don't. */
export function there(b: { items: string[]; radius: number; climb: number; ready: number }, needs: Need[], year: number): { share: number; why: string[] } {
  let share = 1; const why: string[] = [], cut = (f: number, t: string) => { if (f < 0.995) { share *= f; why.push(`${Math.round(f * 100)}% ${t}`); } };
  for (const n of needs) {
    if (n === 'long') cut(Math.min(1, (b.radius / FAR) ** 2), `had the fuel to stay: it goes ${b.radius} miles, and the fight was ${FAR} away`);
    if (n === 'pole') {
      cut(Math.min(1, b.climb / climbNeeded(year)), `got up in time: it climbs ${b.climb.toLocaleString('en-US')} feet a minute, and needed ${climbNeeded(year).toLocaleString('en-US')}`);
      cut(b.items.includes('radar') ? (b.items.includes('crew') ? 1 : 0.75) : 0.35, b.items.includes('radar') ? 'found a bomber, with a radar and nobody to work it' : 'found a bomber, with no radar');
    }
    if (n === 'small') cut(b.ready ** 2, `kept up with a war that needed them every day, because ${Math.round(b.ready * 100)} in 100 are ready on any one of them`);
  }
  if (b.items.includes('bombs')) cut(0.875, 'weren’t off carrying the Bomb');
  return { share, why };
}
/** Bombers get higher and faster every year. */
export const climbNeeded = (year: number) => { const y = year - FIRST; return Math.min(36000, 10000 + 1000 * y + 140 * y * y); };
/** What a load worth sending weighs. */
export const loadNeeded = (year: number) => 2000 + 400 * (year - FIRST);
/** What one is worth against one of theirs. Each kind of war cares about different things, and a war that's two kinds at once takes the average. */
export function duel(b: Stats & { items: string[]; d?: Design; early?: boolean }, needs: Need[], r: number, year: number): number {
  const [i, f] = parts(r), k = b.early ? EARLY.worth : 1;
  return k * (f ? versus(b, needs, i, year) * (1 - f) + versus(b, needs, i + 1, year) * f : versus(b, needs, i, year));
}
/** Keeps the five wars about as hard as each other. Bombers don't shoot back much, and a crowded front is crowded for you too. */
const EVEN: Record<Need, number> = { pole: 2.3, dogfight: 0.88, long: 1.6, front: 0.8, small: 0.8 };
function versus(b: Stats & { items: string[]; d?: Design }, needs: Need[], i: number, year: number): number {
  const e = RIVALS[i]!, speed = b.speed / e.speed, climb = (b.climb / e.climb) ** 0.4, turn = b.turn / e.turn, gun = b.kills[0] / e.kills, tough = b.items.includes('armor') ? 1.1 : 1;
  const any = speed ** 2 * climb * turn * gun * tough;
  const each: Record<Need, number> = {
    pole: speed ** 1.5 * (b.d?.long && b.items.includes('radar') ? HEAVY.radar : 1) * (b.kills[1] / e.kills) * tough,
    dogfight: speed ** 1.5 * turn ** 2.5 * climb * gun * tough,
    long: any ** 0.5 * Math.max(0.25, Math.min(2, b.load / loadNeeded(year))),
    front: any ** 0.4,
    small: 1,
  };
  return needs.reduce((t, n) => t * each[n] * EVEN[n], 1) ** (1 / needs.length);
}
/** What one of this design would be worth in each fight that may be coming, against the newest plane the Rival might have. */
export function prospects(s: State, d: Design, year: number): { where: string; worth: number }[] {
  const b = batch(s, d, 100), [, r] = guessAt(s, year), sets = kinds(s).map((n) => [n]);
  return sets.map((n) => ({ where: NEED[n[0]!].where, worth: there(b, n, year).share * duel(b, n, r, year) * b.ready }));
}
type Seen = { b: Batch; of: number; f: number; share: number[]; why: string[][]; duel: number[] };
/** Splits planes between two fights, so as to match as much as possible of what's sent to each. `v` is what each kind of plane is worth in the first and the second, and `f` is how many there are.
 *  Sorted by which fight they're better at, the best split is always a single cut through the list. */
function split(v: [number, number][], f: number[], need: [number, number]): number[] {
  const order = v.map((_, i) => i).sort((p, q) => v[q]![0] * v[p]![1] - v[p]![0] * v[q]![1] || p - q), total = f.reduce((t, x) => t + x, 0);
  const at = (cut: number) => { const m = v.map(() => 0); let k = cut, a = 0, b = 0; for (const i of order) { const n = Math.min(f[i]!, k); k -= n; m[i] = n; a += n * v[i]![0]; b += (f[i]! - n) * v[i]![1]; } return { m, score: Math.min(need[0], a) + Math.min(need[1], b) + Math.min(a / need[0], b / need[1]) * need[0] * 1e-3 }; };
  // The first gains and the second loses as the cut moves, so the score climbs to one peak.
  let lo = 0, hi = total; while (hi - lo > 2) { const p = Math.floor(lo + (hi - lo) / 3), q = Math.ceil(hi - (hi - lo) / 3); if (at(p).score < at(q).score) lo = p; else hi = q; }
  let best = at(lo); for (let c = lo + 1; c <= hi; c++) { const x = at(c); if (x.score > best.score) best = x; }
  return best.m;
}
/** How many of each kind of plane go to each fight. With three or more, it starts from a fair guess, weighting whichever fight is going worst, then settles each pair in turn. */
export function spread(v: number[][], f: number[], need: number[]): number[][] {
  const K = need.length;
  if (K === 1) return f.map((n) => [n]);
  if (K === 2) { const m = split(v as [number, number][], f, need as [number, number]); return f.map((n, i) => [m[i]!, n - m[i]!]); }
  const w = need.map(() => 1), sum = f.map(() => need.map(() => 0)), T = 60;
  for (let t = 0; t < T; t++) {
    const got = need.map(() => 0);
    f.forEach((n, i) => { let b = 0; for (let k = 1; k < K; k++) if ((w[k]! * v[i]![k]!) / need[k]! > (w[b]! * v[i]![b]!) / need[b]!) b = k; got[b]! += n * v[i]![b]!; sum[i]![b]! += n / T; });
    const mean = got.reduce((q, x, k) => q + x / need[k]!, 0) / K || 1; got.forEach((x, k) => { w[k]! *= Math.exp(-0.25 * Math.min(3, x / need[k]! / mean)); });
  }
  const m = sum.map((row, i) => { const q = row.map(Math.floor); q[row.indexOf(Math.max(...row))]! += f[i]! - q.reduce((a, b) => a + b, 0); return q; });
  for (let t = 0; t < 4; t++) for (let a = 0; a < K; a++) for (let b = a + 1; b < K; b++) {
    const n = m.map((row) => row[a]! + row[b]!), x = split(v.map((q) => [q[a]!, q[b]!]), n, [need[a]!, need[b]!]);
    m.forEach((row, i) => { row[a] = x[i]!; row[b] = n[i]! - x[i]!; });
  }
  return m;
}
export function fight(s: State, base: Need[], r: number, withOrder = false): Report {
  const all = force(s, withOrder), sent = crisis(s).sent, parts = fronts(s, base), needs = parts.map((x) => x.kind), many = parts.length > 1;
  const seen = all.map((b, of): Seen => { const t = needs.map((n) => there(b, [n], s.year)); return { b, of, f: flying(b), share: t.map((x) => x.share), why: t.map((x) => x.why), duel: needs.map((n) => duel(b, [n], r, s.year)) }; });
  const goes = spread(seen.map((x) => needs.map((_, k) => x.share[k]! * x.duel[k]!)), seen.map((x) => x.f), parts.map((x) => x.sent)), rows: Row[] = [];
  for (const [i, x] of seen.entries()) {
    let rest = x.b.n; const used = needs.map((_, k) => k).filter((k) => goes[i]![k]! > 0); if (!used.length) used.push(0);
    used.forEach((k, q) => {
      const m = goes[i]![k]!, b = x.b, n = q === used.length - 1 ? rest : Math.round((b.n * m) / x.f); rest -= n;
      rows.push({ of: x.of, kind: needs[k]!, name: titled(b) + (b.guard ? ' (Guard)' : ''), front: 0, n, flying: m, there: Math.round(m * x.share[k]!), why: b.away ? ['were in pieces at the depot, being improved'] : x.why[k]!, speed: b.speed, climb: b.climb, gun: GUNS[b.gun]!.name, duel: x.duel[k]!, worth: m * x.share[k]! * x.duel[k]!, lost: 0, shot: 0 });
    });
  }
  // The best planes that got there take the front line, one against each of theirs. The rest stay behind them.
  for (const part of parts) { let gap = Math.round(part.sent); for (const x of rows.filter((y) => y.kind === part.kind).sort((p, q) => q.duel - p.duel)) { x.front = Math.min(x.there, gap); gap -= x.front; } }
  const navy = isWar(s) ? Math.round(s.navy / 2) : 0, report = { need: needs, rival: r, sent, rows, navy, lost: 0, shot: 0 };
  if (!many) return { ...report, total: Math.round(rows.reduce((t, x) => t + x.worth, 0)) + navy };
  const worth = needs.map((kind) => rows.filter((x) => x.kind === kind).reduce((t, x) => t + x.worth, 0)), short = worth.map((w, k) => w / parts[k]!.sent);
  worth[short.indexOf(Math.min(...short))]! += navy; // The Navy turns up where it's most noticeable.
  // Winning one fight twice over doesn't win the others.
  const won = worth.every((w, k) => w >= parts[k]!.sent), total = won ? Math.round(worth.reduce((t, w) => t + w, 0)) : Math.min(sent - 1, Math.round(worth.reduce((t, w, k) => t + Math.min(w, parts[k]!.sent), 0)));
  return { ...report, halves: parts.map((x, k) => ({ kind: x.kind, sent: Math.round(x.sent), worth: Math.floor(worth[k]! + 1e-6) })), total };
}
/** Fills in who shot down whom. Planes in the front line are lost more often the worse they are. Behind it, few are.
 *  Theirs grow with how well you did, and are only for the record: what they send next time doesn't change. */
function toll(s: State, r: Report, f: number): void {
  const down = r.sent * Math.min(0.6, (0.3 * r.total) / r.sent);
  const all = force(s), won = r.total >= r.sent, pull = (x: Row) => x.duel * (x.front + 0.3 * (x.there - x.front)), pulls = r.rows.reduce((t, x) => t + pull(x), 0), yours = r.total ? (r.total - r.navy) / r.total : 0;
  r.rows.forEach((x) => {
    const b = all[x.of]!, rate = Math.min(won ? 0.35 : 0.7, f / Math.sqrt(Math.max(0.1, x.duel)));
    x.lost = b.away ? 0 : f === 1 ? b.n : Math.round((x.front * rate + (x.there - x.front) * f * 0.15) * (b.items.includes('armor') ? 0.5 : 1));
    x.shot = pulls ? Math.round((down * yours * pull(x)) / pulls) : 0;
  });
  r.lost = r.rows.reduce((t, x) => t + x.lost, 0); r.shot = r.rows.reduce((t, x) => t + x.shot, 0) + (r.total ? Math.round((down * r.navy) / r.total) : 0);
}
/** Everything about a design that makes it a different plane to fly. */
const shape = (d: Design) => JSON.stringify([d.weight, d.thrust, d.fuel, [...d.items].sort(), [...d.faults].sort()]);
/** The letter the next ones bought will carry. It moves on when the design has changed since the last ones. The Air Force skips I and O. */
export const mark = (d: Design) => 'ABCDEFGHJKLMNPQRSTUVWXYZ'[Math.max(0, d.sold === shape(d) ? d.marks - 1 : d.marks)]!;
export const titled = (b: { name: string; mark: string }) => `${b.name} ${b.mark}`;
/** The fleet with this year's order in it. More of the same version join the ones already in service. */
function mustered(s: State): Batch[] {
  const all = s.fleet.map((b) => ({ ...b }));
  // Bought off the drawing board. The X is for "experimental", which is one word for it.
  if (s.ahead && s.next) all.push({ ...batch(s, s.next, s.ahead), mark: 'X', early: true });
  if (!s.order) return all;
  const b = batch(s), same = all.find((x) => x.name === b.name && x.mark === b.mark);
  if (same) { same.keep = (same.keep * same.n + b.keep * b.n) / (same.n + b.n); same.n += b.n; } else all.push(b);
  return all;
}
/** Everything that would fight: the fleet, and the Guard if it's the war. */
export const force = (s: State, withOrder = false): Batch[] => [...(withOrder ? mustered(s) : s.fleet), ...(isWar(s) ? s.guard : [])];
export const TRAP = 0.25;
export const batch = (s: State, d = s.plane, n = s.order): Batch => ({ ...stats(d), name: d.name, mark: mark(d), year: s.year, n, items: [...d.items], faults: [...d.faults], keep: price(d) / 10, friends: d.friends.filter((i, k, l) => d.items.includes(i) && l.indexOf(i) === k), d: { ...d, items: [...d.items], faults: [...d.faults] } });
/** What a war's two kinds mean for what you buy. */
export function hint(needs: Need[]): string {
  const crowd = needs.filter((n) => n === 'front' || n === 'small'), fine = needs.filter((n) => n !== 'front' && n !== 'small');
  if (!fine.length) return 'It’s all about numbers, so it wants a lot of cheap planes. Nobody will ask how fast they were.';
  if (!crowd.length) return 'None of it is about numbers. A few good planes will do more than a crowd of old ones.';
  return `You’ll want a lot of cheap planes for ${FIGHT[crowd[0]!]}, and good ones for ${FIGHT[fine[0]!]}.`;
}
/** How each kind of fight would go this year: what's there already, the least and most with this year's order, and what's needed. `join` is how it goes with the one before: or else, or as well. */
export function bars(s: State): { kind: Need; have: number; lo: number; hi: number; need: number; join: 'or' | 'and' }[] {
  const rs = guess(s), bare = { ...s, order: 0, ahead: 0 }, always = sworn(s).filter((k) => !maybe(s).includes(k)), last: ReturnType<typeof bars> = [];
  const parts = (g: State, base: Need[], r: number) => { const f = fight(g, base, r, true); return f.halves ?? [{ kind: f.need[0]!, sent: f.sent, worth: f.total }]; };
  const all = sets(s).flatMap((base) => {
    const now = rs.map((r) => parts(s, base, r)), was = rs.map((r) => parts(bare, base, r));
    return now[0]!.map((x, k) => { const w = now.map((p) => p[k]!.worth), lo = Math.min(...w); return { kind: x.kind, have: Math.min(lo, ...was.map((p) => p[k]!.worth)), lo, hi: Math.max(...w), need: x.sent, join: k ? 'and' as const : 'or' as const }; });
  });
  if (isWar(s)) return all;
  // A claimed fight that comes with either of two others is shown once, at its worst.
  for (const kind of always) { const xs = all.filter((x) => x.kind === kind); last.push({ kind, have: Math.min(...xs.map((x) => x.have)), lo: Math.min(...xs.map((x) => x.lo)), hi: Math.min(...xs.map((x) => x.hi)), need: xs[0]!.need, join: 'and' }); }
  return [...all.filter((x) => !always.includes(x.kind)), ...last];
}
/** The smallest order, with the fleet you have, that might be enough, and that would be enough whatever comes. Null if no number would do. */
export function wanted(s: State): { chance: number | null; sure: number | null } {
  const least = (ok: (o: { lo: number; hi: number; sent: number }) => boolean) => { const at = (n: number) => ok(outlook({ ...s, order: n })); if (!at(4000)) return null; let lo = 0, hi = 4000; while (lo < hi) { const n = (lo + hi) >> 1; if (at(n)) hi = n; else lo = n + 1; } return lo; };
  return { chance: least((o) => o.hi >= o.sent), sure: least((o) => o.lo >= o.sent) };
}
/** If it came this year: the worst and best it could go, given what isn't known. */
export function outlook(s: State): { lo: number; hi: number; sent: number } {
  const [a, b] = guess(s);
  const t = sets(s).flatMap((n) => { const o = []; for (const r of [a, b]) o.push(fight(s, n, r, true).total); return o; });
  return { lo: Math.min(...t), hi: Math.max(...t), sent: crisis(s).sent };
}
function submit(s: State): void {
  const p = s.plane, news: News[] = [];
  s.carry = Math.floor(left(s) / 2); s.extra = 0; s.saved = 0;
  { const j = jarred(s); s.jar = j.jar; if (j.navy) news.push({ head: 'THE NAVY HAS FOUND THE JAR', tone: 'bad', body: `You’d saved more than a year’s budget for the ${s.next!.name}. An Admiral asked whether anybody was using it. He’s taken **$${j.navy}M**, which leaves **$${j.jar}M**.` }); }
  if (s.order || s.ahead) s.fleet = mustered(s);
  if (s.ahead) { s.next!.built += s.ahead; note(s, s.next!, `${s.ahead} were bought before the drawings were finished. The test pilots and the squadrons are now the same people.`); }
  if (s.order) {
    if (p.sold !== shape(p)) { p.marks++; p.sold = shape(p); }
    if (!p.built) note(s, p, `Entered service${p.faults.length ? `, with ${p.faults.length} known fault${p.faults.length > 1 ? 's' : ''}` : ''}.`);
    p.built += s.order;
  }
  s.trail.push({ year: s.year, name: p.name, weight: p.weight, price: price(p) });
  const c = crisis(s);
  if (c.year === s.year) {
    const war = isWar(s), r = rival(s), rep = fight(s, war ? c.maybe : [c.need], r), ratio = rep.total / c.sent, present = s.fleet.reduce((t, b) => t + (b.away ? 0 : b.n), 0) >= 20, them = sends(r, c.sent).map((x) => x.name);
    s.report = rep;
    if (war) { toll(s, rep, [0.45, 0.3, 0.15][warEnds(ratio)]!); return ending(s, ratio); }
    const last = s.fleet.length ? titled(s.fleet.at(-1)!) : p.name, scene = `The Rival came to ${c.place} with ${listed(r, c.sent)}, and it was fought ${rep.need.map((n) => NEED[n].where).join(', and ')}.${rep.halves && ratio < 1 ? ` You had to win ${rep.halves.length > 2 ? 'all of it' : 'both'}, and lost ${rep.halves.filter((h) => h.worth < h.sent).map((h) => FIGHT[h.kind]).join(' and ')}.${rep.halves.some((h) => h.worth < h.sent && sworn(s).includes(h.kind)) ? ' You’d told Congress that the Air Force could handle that.' : ''}` : ''}`;
    const lose = (f: number) => { toll(s, rep, f); for (const x of rep.rows) s.fleet[x.of]!.n -= x.lost; s.fleet = s.fleet.filter((b) => b.n > 0); return rep.lost; };
    const force0 = s.fleet.map((b) => ({ ...b }));
    s.past++; s.quiet = 0;
    if (present) s.arrive.forEach((y, i) => { if (y <= s.year) s.late[i] = s.early[i] = y; else s.early[i] = Math.max(s.early[i]!, s.year + 1); });
    if (present && ratio >= 1) {
      const n = lose(0.15); slice(s, 3); s.navy = Math.max(0, s.navy - 6);
      let sooner = '';
      s.arrive.forEach((y, i) => { if (!sooner && y > s.year + 1) { s.arrive[i]!--; s.early[i]!--; s.late[i]!--; sooner = RIVALS[i + 1]!.name; } });
      news.push({ head: `${last.toUpperCase()} HOLDS ${c.place.toUpperCase()}`, tone: 'good', body: `${scene} You shot down **${rep.shot}** and lost **${n}**. The rest of theirs went home.${sooner ? ` The Rival is hurrying: its next plane, the **${sooner}**, will arrive **a year sooner**.` : ''} Congress is pleased, and would like to be photographed.` });
      note(s, p, `Held ${c.place}. The Rival took notes.`);
    } else if (present) {
      const seat = s.fleet.every((b) => b.items.includes('seat')), n = lose(0.45); slice(s, seat ? -1 : -2); s.extra = grown(s, 15);
      news.push({ head: `BEATEN OVER ${c.place.toUpperCase()}`, tone: 'bad', body: `${scene} You shot down **${rep.shot}** and lost **${n}**${seat ? '. Most of the crews got out, because somebody had asked for a seat that let them' : ', and many of the people in them'}. Congress is frightened, and has found $${s.extra}M. It would like the ${p.name} fixed at once.` });
      note(s, p, `Beaten over ${c.place}. ${seat ? 'Most of the crews got out.' : 'Crews were lost.'}`);
    } else {
      toll(s, rep, 1); s.fleet = s.fleet.filter((b) => b.away); slice(s, -4); s.navy += 6;
      news.push({ head: `LAST WAR’S PLANES SENT TO ${c.place.toUpperCase()}`, tone: 'bad', body: `${scene} ${s.fleet.length ? 'Your new planes were at the depot' : 'You had nothing new to send'}, so the crews went in planes from the last war. Few came back. Congress has asked what it’s been paying for, and the Navy has brought a slide.` });
      note(s, p, `Wasn’t at ${c.place}. Others went, in older planes.`);
    }
    // Keeping a hopeless plane is a decision too.
    const trap = present ? rep.rows.map((x) => ({ x, b: force0[x.of]! })).filter(({ x, b }) => x.front > 0 && x.duel < TRAP && x.lost >= 15 && !b.items.includes('seat')).sort((p, q) => q.x.lost - p.x.lost)[0] : undefined;
    if (trap) {
      slice(s, -1);
      news.push({ head: `THE ${trap.x.name.toUpperCase()} WAS SENT TO THE FRONT`, tone: 'bad', body: `There weren’t enough good planes to go ahead of it. Each was worth ${trap.x.duel.toFixed(2)} of a ${them.join(' or ')}, and **${trap.x.lost} didn’t come back**. You’d kept it in service since ${trap.b.year}. Congress has read their names aloud, and then yours. That’s 1 slice, or **$${Math.round(worthOf(s))}M a year**.` });
      note(s, s.old.find((d) => d.name === trap.b.name) ?? s.plane, `Sent to the front at ${c.place}, because there was nothing better to send.`);
    }
    const w = maybe(s).map((n) => NEED[n].where), extra = sworn(s).map((k) => (isWar(s) || maybe(s).includes(k) ? '' : ` There’ll be ${FIGHT[k]} as well, because you said you’d handle it.`)).join(''), also = isWar(s) ? kinds(s).map((n) => NEED[n].where) : w;
    const size = `against **${sentIn(s, s.year + 1)}** of theirs if it comes this year, and ${isWar(s) ? WAR[1] : CRISES[s.past]![1]} or more for every year it doesn’t`;
    news.push({ head: isWar(s) ? 'THE NEXT ONE IS THE WAR' : 'WHITLOCK HAS BEEN LISTENING', body: isWar(s) ? `Everyone agrees there’ll be one more. It’ll be fought **${also.join(' and ')}**, ${size}. Yours will go wherever they’re most use.${also.length > 1 ? ` **You have to win ${also.length > 2 ? 'all of it' : 'both'}.**` : ''} ${hint(kinds(s))} Nobody will say when. Whitlock says it like a man reading out a menu.` : `The next one will be fought **${w.join(' or ')}**, ${size}.${w.length > 1 ? ' Whitlock couldn’t hear which kind. Somebody was running a bath.' : ''}${extra}` });
  } else s.quiet++;
  for (const b of [...s.fleet, ...s.guard]) delete b.away;
  if (!has(p, 'hook')) s.navy = Math.max(0, s.navy + (s.order || s.ahead || s.spent || s.lab ? -3 : 3));
  if (s.lab) {
    // Both move together, so a rumor stays true. Nothing can come in a year that's already over.
    const i = nextBreak(s, s.lab)!; s.funded[s.lab]++;
    if (s.breaks[i]! > s.year + 1) { s.breaks[i]!--; s.heard[i]!--; }
  }
  s.year++;
  for (const o of s.owed.filter((x) => x.due <= s.year)) { slice(s, -3); s.owed = s.owed.filter((x) => x !== o); news.push({ head: `${item(o.id).by.toUpperCase()} HAS KEPT THE LETTER`, tone: 'bad', body: `You promised ${low(item(o.id).name)} in ${o.due - 3}, and it isn’t there. The letter has been read out in Congress, in your voice. That’s 3 slices, or **$${Math.round(3 * worthOf(s))}M a year**.` }); note(s, drawing(s), `Was still without ${low(item(o.id).name)}. The promise was found in writing, and was genuine.`); }
  if (s.next && s.ready <= s.year) {
    const old = s.plane; s.old.push(old); s.plane = s.next; s.next = null; s.saved = s.jar; s.jar = 0; const st = stats(s.plane);
    news.push({ head: `THE ${s.plane.name.toUpperCase()} IS READY`, tone: 'good', body: `It does **${st.speed} mph**, climbs **${st.climb.toLocaleString('en-US')} feet a minute**, and costs **$${price(s.plane).toLocaleString('en-US')}**. The ${old.name} line has closed. The last one off it was signed by everybody, including some people who’d never been seen before.` });
  }
  s.breaks.forEach((y, i) => {
    const b = BREAKS[i]!, due = s.due[i]!, more = congress(s) - congress({ ...s, due: s.due.filter((_, k) => k !== i) });
    if (y === s.year) {
      const x = stats(blank(y, false, techAt(s.breaks, y - 1))), z = stats(blank(y, false, techAt(s.breaks, y)));
      news.push({ head: b.head, body: `${b.body} ${due > y ? `Your research brought it forward. Congress hadn’t planned to pay for planes this good until **${due}**, and still doesn’t.` : `Congress has seen what the Rival might do with it, and found **$${more}M a year** more.`} A plain clean sheet begun now would do **${z.speed.toLocaleString('en-US')} mph**. Last year’s would have done ${x.speed.toLocaleString('en-US')}.${s.next ? ` The ${s.next.name} was drawn before this, and will be the last to know.` : ''}` });
    } else if (due === s.year) news.push({ head: `CONGRESS HAS HEARD ABOUT ${b.name.toUpperCase()}`, tone: 'good', body: `You’ve had it since ${y}. Congress has now seen what the Rival might do with it, and found **$${more}M a year** more. It would like to know why nobody told it.` });
  });
  const q = s.plane, usd = (n: number) => `$${n.toLocaleString('en-US')}`;
  if (price(q) <= limit(q)) q.warned = false;
  else if (!q.warned) {
    q.warned = true;
    news.push({ head: `CONGRESS HAS SEEN THE PRICE OF THE ${q.name.toUpperCase()}`, tone: 'bad', body: `It’s ${usd(price(q))} each, and Congress won’t pay more than **${usd(limit(q))}**. You have **this year** to bring it down. If it’s still over next year, they’ll buy ${PLANS[PLANS.indexOf(q.plan) + 1]!} instead of ${q.plan}, and each one will cost more.` });
  } else {
    q.warned = false;
    const was = q.plan, cost = price(q); q.plan = PLANS[PLANS.indexOf(q.plan) + 1]!;
    news.push({ head: `CONGRESS CUTS THE ${q.name.toUpperCase()}`, tone: 'bad', body: `At ${usd(cost)} each, it’s too expensive, so Congress will buy ${q.plan} instead of ${was}. ${q.built >= q.plan ? `You already have ${q.built}, so **the line has closed**. Only a clean sheet will get you more planes.` : `The cost of designing it is now shared among fewer planes, so **each one now costs ${usd(price(q))}.** Congress is shocked by the price.`}` });
    note(s, q, `Congress cut the order from ${was} to ${q.plan}, because of the price. This raised the price.`);
  }
  if (s.slices <= 0) { s.news = news; finish(s, 'NO VERDICT', 'You were removed before the war. Somebody else will have to lose it.', 'REPLACED BY THE NAVY', 'Your desk has gone to an Admiral. He’s put a hook on it.'); return; }
  s.news = news; s.phase = news.length ? 'news' : 'desk';
  open(s);
}
function finish(s: State, country: string, line: string, you: string, youLine: string): void { s.phase = 'end'; s.end = { country, line, you, youLine }; }
/** How the war goes: match them and you win, manage half and nobody does. */
export const HALF = 0.5;
export const warEnds = (ratio: number): 0 | 1 | 2 => (ratio >= 1 ? 2 : ratio >= HALF ? 1 : 0);
export const OUTCOMES: { name: string; line: string; card: string }[] = [
  { name: 'HUMILIATING DEFEAT', line: 'The brochures were found in excellent condition.', card: 'Was there for the war, and so were the people in it.' },
  { name: 'COSTLY STALEMATE', line: 'The line on the map is where it was. It has been a very expensive line.', card: 'Was there for the war. Nobody won it.' },
  { name: 'VICTORY', line: 'It was the right force at the right time. The time was picked by somebody else.', card: 'Was there for the war, and won it.' },
];
/** How big your empire is once it's over: 0 is small, 1 is fair, 2 is large. */
export const mood = (slices: number): 0 | 1 | 2 => (slices >= 7 ? 2 : slices >= 4 ? 1 : 0);
/** What becomes of you: the war first, then the size of your empire. */
export const FATES: [string, string][][] = [
  [['CALLED TO TESTIFY', 'It’s on television. The Admiral has brought a slide for every question.'], ['VICE PRESIDENT, SALES', 'The company that built it was impressed by how many you bought.'], ['PROMOTED', 'You lost the war, and most of the budget still goes through your office. Nobody else knows where anything is.']],
  [['THE SAME DESK', 'It’s in Alaska now. They sent it ahead.'], ['EARLY RETIREMENT', 'Your golf swing is coming along. Every evening at the club, you win the war again, with the salt and pepper.'], ['SECRETARY OF THE NAVY', 'Congress agrees that it was the Navy’s fault. You’ve been sent over there to fix the nuclear submarine program. So far, it floats.']],
  [['CONSULTANT', 'You won the war, and the Navy got the money. You’re paid three times as much to say it was their idea.'], ['A CORNER OFFICE', 'It has a window. The window faces the Navy.'], ['SECRETARY OF DEFENSE', 'You now decide which planes are sensible. The Admiral has to stand up when you come in, so he now holds all his meetings standing.']],
];
function ending(s: State, ratio: number): void {
  s.slices = Math.max(1, s.slices - s.owed.length); // everybody still holding a promise turns up at the end
  const w = warEnds(ratio), o = OUTCOMES[w]!, [you, youLine] = FATES[w]![mood(s.slices)]!;
  note(s, s.plane, o.card);
  finish(s, o.name, o.line, you, youLine);
}
