/** Everything that can be invented, fitted or skipped: breakthroughs, engines, equipment and cut corners.
 *  To add equipment, add one entry to ITEMS. The rules, the page, the inquiry and the bots all read what it does from here. Only its picture is elsewhere, in src/page/art.ts.
 *  Then run `npm run sim`, and raise RULES in src/rules/types.ts. */
import type { Lab, Need, Who } from '../rules/types.ts';

/** What a design can have at each level of technology: engine thrust in pounds, how fast the wing can go in mph, and what a pound of plane costs. */
export const LEVELS = {
  thrust: [5200, 7500, 13000, 15500, 16000, 17000, 19500, 23000, 24500, 26500, 28500],
  wing: [730, 765, 805, 850, 950, 1080, 1200, 1300, 1380, 1440, 1490],
  pound: [10, 12, 16, 21, 26, 32, 38, 44, 50, 57, 64],
};
/** Technology creeps up this much every year, and jumps this much with each breakthrough. */
export const CREEP = 0.35, JUMP = 1.73;
/** Gadgets get better every year, with no breakthroughs. Each year since 1949 takes `step` off their weight, price and time in the hangar, and a year of research counts as `push` more years.
 *  A design keeps the gadgets of the year it was begun. A year of research also brings the next gadget `sooner` years closer. */
export const GADGETS = { step: 0.04, push: 2, sooner: 1 };
/** Who does each kind of research. */
export const PEOPLE: Record<Lab, string> = { engines: 'engine', wings: 'wing', gadgets: 'gadget' };
/** How many different years each breakthrough, and each other service, might turn up in. */
export const SPREAD = 3;

/** In the order they come. Each arrives in `from` or later, within SPREAD years, and `lab` is the research that brings it closer. */
export const BREAKS: { name: string; lab: Lab; from: number; rumor: string; head: string; body: string }[] = [
  {
    name: 'the big engine', lab: 'engines', from: 1950,
    rumor: 'The engine people are excited. They won’t say why. One of them has bought a hat.',
    head: 'THE ENGINE PEOPLE HAVE DONE IT',
    body: 'The new engine is twice the size of the old one and has broken every window in the building. They’re very happy.',
  },
  {
    name: 'the thin wing', lab: 'wings', from: 1953,
    rumor: 'The wind tunnel has been running all night. Somebody inside it is singing.',
    head: 'THE WING PEOPLE HAVE DONE IT',
    body: 'The new wing is so thin that a man has cut himself on it. He asked to keep the piece.',
  },
  {
    name: 'the afterburner', lab: 'engines', from: 1956,
    rumor: 'The engine people have stopped coming to lunch. The canteen has written to them.',
    head: 'THE ENGINE PEOPLE HAVE DONE IT AGAIN',
    body: 'They’ve found that you can pour fuel into the *back* of the engine and set fire to it. Nobody will say how they found out. They’d like some lunch, and a new shed.',
  },
];

/** Engine upgrades, in the order they're fitted. `by` multiplies thrust, and `hangar` is how many planes in 100 it keeps on the ground. */
export const ENGINES = [
  { name: 'A better engine', by: 1.13, lb: 150, dev: 3, hangar: 2, card: 'Given a better engine.' },
  { name: 'Water injection', by: 1.27, lb: 900, dev: 5, hangar: 8, card: 'Given water injection. It carries a tank of water to pour into the engine, which is meant to be on fire.' },
  { name: 'A bigger engine', by: 1.23, lb: 1300, dev: 8, hangar: 11, card: 'Given a bigger engine, to carry the water.' },
  { name: 'The engine from a bomber', by: 1.2, lb: 1900, dev: 12, hangar: 15, card: 'Given the engine from a bomber. The bomber has asked after it.' },
];

export interface Gun { name: string; /** Against fighters, then against bombers, where 1 is the Rival's own cannon. */ kills: [number, number]; /** A higher one is a better gun. */ rank: number; /** For bombers. No ordinary gun replaces it, and aiming doesn't help. */ special?: boolean }
export interface Item {
  id: string; name: string;
  /** The year it's invented, unless research hurries it. */
  from: number;
  /** Weight in pounds, price on each plane in dollars, and design bill in $M. These and `hangar` are for 1949: see GADGETS. */
  lb: number; each: number; dev: number;
  /** How many planes in 100 it keeps on the ground. */
  hangar: number;
  /** Slices for saying yes, if it isn't 1. */
  likes?: number;
  /** Slices for designing it in from the start, before anybody asks. */
  gift?: number;

  /** The kinds of war it's for. The page, the inquiry and the bots suggest it when one is coming. */
  helps: Need[];
  /** The depot can fit it to planes already in service. */
  depot?: boolean;
  /** The inquiry asks what would have happened with it. */
  inquiry?: boolean;
  /** Congress expects every plane to have one, and allows for the price. */
  expected?: boolean;
  /** It can't be taken out again. */
  stays?: boolean;
  /** Only comes from winning a contest. */
  contest?: boolean;
  /** Does nothing without this other item. */
  needs?: string;

  /** Replaces the guns. */
  gun?: Gun;
  /** Kills added to any gun's, against fighters and bombers. */
  shot?: [number, number];
  /** Multiplies what ordinary guns hit. */
  aim?: number;
  /** The share of bombers it finds. */
  find?: number;
  /** Multiplies what a heavy plane is worth against bombers. */
  onHeavy?: number;
  /** Fuel added, as a share of the plane's own. */
  fuel?: number;
  /** Miles added. */
  miles?: number;
  /** Pounds of bombs added, on a light plane and a heavy one. */
  load?: [number, number];
  /** Multiplies turning, above and below a speed in mph. */
  turn?: { over: number; fast: number; slow: number };
  /** Multiplies everything one is worth in a fight, and what's lost in one. */
  tough?: number; losses?: number;
  /** Multiplies what one is worth on the crowded front, where everybody on the ground is shooting. */
  low?: number;
  /** Multiplies the share of bombs that hit. */
  precise?: number;
  /** Multiplies the days lost to everything, or only to equipment. */
  repairs?: number; gadgets?: number;
  /** Pounds added to what the frame takes. */
  room?: number;
  /** Multiplies the cost of building each one, then adds this for each later change. */
  tooling?: { build: number; change: number };
  /** The share of them that's busy elsewhere when there's a fight. */
  away?: number;
  /** A share of Congress's budget that comes with it, or goes to somebody if it's negative. */
  pays?: { who: string; share: number };
  /** Losing a crisis costs a slice less. The Rival's planes are always known. The Navy stops taking money. */
  crewsLive?: boolean; spies?: boolean; navyLeaves?: boolean;

  /** What the page says it does, and what's wrong with it. */
  good: string; bad?: string;
  /** Who asks for it and how, what the history says, and what they do if you say no or later. */
  who: Who; by: string; say: string; card: string; no: string; later: string;
}
/** What a plane has until somebody fits something else. */
export const PLAIN_GUN: Gun = { name: 'six machine guns', kills: [0.8, 0.5], rank: 0 };
export const ITEMS: Item[] = [
  {
    id: 'cannon', name: '20mm cannon', from: 1951, lb: 400, each: 35000, dev: 4, hangar: 1,
    helps: [], depot: true, inquiry: true, gun: { name: 'four 20mm cannon', kills: [1.15, 1], rank: 2 },
    good: 'Hits half as hard again as machine guns',
    who: 'okafor', by: 'Maj. Okafor',
    say: '“We hit one forty times last week. It went home. I’d like whatever *they’re* using.”',
    card: 'Machine guns replaced with 20mm cannon, after a Major showed somebody a photograph of a Sickle with forty holes in it, landing.',
    no: 'The Major leaves the photograph on your desk.',
    later: 'The Major asks which month. He has a pencil.',
  },
  {
    id: 'rockets', name: 'Rocket packs', from: 1950, lb: 900, each: 45000, dev: 6, hangar: 2,
    helps: ['pole'], gun: { name: '24 rockets', kills: [0.45, 1.4], rank: 1, special: true },
    good: 'One hit kills a bomber', bad: 'Hopeless against fighters. Replaces the guns',
    who: 'lyle', by: 'Mr. Lyle',
    say: '“Twenty-four rockets, all at once. They cover an area the size of a football field. We *don’t* say where in the field.”',
    card: 'Guns replaced with twenty-four rockets, which go everywhere, and so include the target.',
    no: 'Mr. Lyle isn’t hurt. Mr. Lyle says the Navy has a very large field.',
    later: 'Mr. Lyle marks out a football field in your car park.',
  },
  {
    id: 'flaps', name: 'Blown flaps', from: 1955, lb: 350, each: 45000, dev: 8, hangar: 4,
    helps: ['small', 'front'], inquiry: true, precise: 1.6,
    good: 'Flies slowly when it needs to, so 6 bombs in 10 more hit', bad: 'Hard to keep working. Does nothing in the air',
    who: 'okafor', by: 'Maj. Okafor',
    say: '“We sent forty after a bridge. The bridge is *fine*. I’d like them to slow down, and look at it.”',
    card: 'Given flaps that blow engine air over the wing, so that it could slow down and look at a bridge.',
    no: 'The Major sends you a postcard of the bridge.',
    later: 'The Major says the bridge isn’t going anywhere, and that this is the complaint.',
  },
  {
    id: 'gatling', name: 'A Gatling gun', from: 1956, lb: 600, each: 130000, dev: 12, hangar: 4,
    helps: [], depot: true, inquiry: true, gun: { name: 'a Gatling gun', kills: [1.5, 1.4], rank: 3 },
    good: '100 rounds a second. The best gun there is',
    who: 'thackeray', by: 'Gen. Thackeray',
    say: '“My grandfather had one of these. On a *cart*. They’ve put a motor on it. I wept, and then I went deaf for a day.”',
    card: 'Given a Gatling gun, from an idea General Thackeray’s grandfather kept on a cart.',
    no: 'The General says he didn’t hear you. This may be true.',
    later: 'The General says he’ll bring the cart.',
  },
  {
    id: 'missiles', name: 'Guided missiles', from: 1955, lb: 500, each: 45000, dev: 8, hangar: 5,
    helps: [], depot: true, inquiry: true, shot: [0.3, 0.3],
    good: 'A first shot, before the guns. About 1 in 6 hits',
    who: 'lyle', by: 'Mr. Lyle',
    say: '“It follows *heat*. In tests it hit two times in three. The test was a flare, on a string, on a nice day.”',
    card: 'Given missiles that follow heat. They’ve followed the sun, twice.',
    no: 'Mr. Lyle blows out his match.',
    later: 'Mr. Lyle leaves you the flare.',
  },
  {
    id: 'sight', name: 'A radar gunsight', from: 1950, lb: 150, each: 18000, dev: 2, hangar: 3,
    helps: [], depot: true, inquiry: true, aim: 1.15, expected: true,
    good: 'Guns hit 15% more often',
    who: 'okafor', by: 'Maj. Okafor',
    say: '“It measures the distance and moves the dot. At the moment we use a bent wire, and *character*.”',
    card: 'Given a radar gunsight, replacing a bent wire and character.',
    no: '“We’ll keep bending it,” says the Major.',
    later: 'The Major sharpens the wire.',
  },
  {
    id: 'radar', name: 'Search radar', from: 1949, lb: 700, each: 50000, dev: 6, hangar: 5,
    helps: ['pole'], depot: true, inquiry: true, find: 0.75, onHeavy: 1.6,
    good: 'Finds 3 bombers in 4, or all of them with a second crewman. With no radar, you find 1 in 3. Worth far more on a heavy plane',
    who: 'crandall', by: 'Sen. Crandall',
    say: '“Fella back home makes ovens. Says it’s the *same thing*, pointed outward. He’s found two bombers and a lovely ham.”',
    card: 'Fitted with a search radar made by an oven company. It finds bombers, and ham.',
    no: '“He’ll go back to ovens,” says the Senator. “He was happier, in a way.”',
    later: 'The Senator tells the oven man, who buys a second building.',
  },
  {
    id: 'crew', name: 'A second crewman', from: 1949, lb: 900, each: 25000, dev: 4, hangar: 1,
    helps: ['pole'], find: 1, needs: 'radar',
    good: 'Works the radar, so everyone finds a bomber', bad: 'Does nothing without a radar',
    who: 'okafor', by: 'Maj. Okafor',
    say: '“He’s flying it, looking for them, working a radar and changing the fuses. I’d like to send a *friend*.”',
    card: 'Given a second seat, so that one person could fly it while the other worked out where they were.',
    no: '“He’ll manage,” says the Major, not to you.',
    later: 'The Major has already chosen the friend.',
  },
  {
    id: 'tanks', name: 'Drop tanks', from: 1949, lb: 250, each: 5000, dev: 1, hangar: 1,
    helps: ['long'], depot: true, inquiry: true, fuel: 0.5,
    good: 'Half as much fuel again', bad: 'Climbs worse',
    who: 'oakes', by: 'Gen. Oakes',
    say: '“My bombers go all the way. Your fighters wave goodbye at the coast. My crews have started waving *back*. I don’t like the tone of it.”',
    card: 'Given drop tanks, so that it could wave goodbye later.',
    no: '“Then we’ll go alone,” says the General, delighted.',
    later: '“Next year,” says the General. He writes *next year* on his hand.',
  },
  {
    id: 'hardy', name: 'Easy maintenance', from: 1949, lb: 700, each: 32000, dev: 3, hangar: 0,
    helps: ['small', 'front'], depot: true, inquiry: true, repairs: 0.6,
    good: 'Wins back 4 in every 10 days lost to repairs', bad: 'Heavy. Worth little on a simple plane',
    who: 'okafor', by: 'Maj. Okafor',
    say: '“To change a light bulb, you take off the wing. We’ve *stopped changing* the light bulb.”',
    card: 'Given panels that open. The wing now stays on while somebody changes a light bulb.',
    no: '“We’ll fly in the daytime,” says the Major.',
    later: 'The Major has been promised panels before, and has kept the letters.',
  },
  {
    id: 'tail', name: 'An all-moving tail', from: 1950, lb: 200, each: 30000, dev: 4, hangar: 3,
    helps: ['dogfight'], depot: true, inquiry: true, turn: { over: 800, fast: 1.2, slow: 1.03 },
    good: 'Turns a fifth tighter above 800 mph', bad: 'Does very little below that',
    who: 'thackeray', by: 'Gen. Thackeray',
    say: '“Go fast enough and the stick stops working. You pull, and it’s like asking a *cow*. I’d like the whole tail to move.”',
    card: 'Given a tail that moves all at once. General Thackeray compared it favorably with a cow.',
    no: 'The General says that’s what the cow said.',
    later: 'The General practices pulling.',
  },
  {
    id: 'armor', name: 'Armor', from: 1949, lb: 400, each: 8000, dev: 1, hangar: 1,
    helps: ['front'], depot: true, inquiry: true, tough: 1.1, losses: 0.5, low: 1.25,
    good: 'Wins 1 more fight in 10, or 3 in 10 on a crowded front, and half as many are lost in a crisis',
    who: 'okafor', by: 'Maj. Okafor',
    say: '“They shoot from behind. I raised it in a meeting. Everyone in the meeting had their back to a *wall*.”',
    card: 'Given armor behind the seat, at the request of the people in it.',
    no: 'The Major folds the paper up very small.',
    later: 'The Major asks for the date in writing.',
  },
  {
    id: 'seat', name: 'An ejection seat', from: 1949, lb: 150, each: 6000, dev: 1, hangar: 1,
    helps: [], depot: true, crewsLive: true,
    good: 'Crews get out. Losing a crisis costs 1 slice less',
    who: 'pruitt', by: 'Miss Pruitt',
    say: '“A pilot takes two years to train and costs more than the *airplane*. At present we’re leaving them in it.”',
    card: 'Given an ejection seat, after Miss Pruitt worked out what a pilot cost.',
    no: 'She writes the pilots under “consumables”. She doesn’t like it either.',
    later: 'She enters it as “pending”. She has a whole drawer of pending.',
  },
  {
    id: 'tooling', name: 'Proper tooling', from: 1949, lb: 0, each: 0, dev: 5, hangar: 0,
    helps: [], inquiry: true, tooling: { build: 0.84, change: 0.05 }, stays: true,
    good: 'Takes a sixth off the cost of building each one', bad: 'Every change after that adds 5% to it',
    who: 'pruitt', by: 'Miss Pruitt',
    say: '“They’re making them by *hand*. One of the men has started signing them. It’s charming, and it’s sixteen percent.”',
    card: 'Built with proper tools, and no longer signed.',
    no: 'She has one of the signatures framed.',
    later: 'She says the men will be pleased, and that this is the problem.',
  },
  {
    id: 'bombs', name: 'Racks for the Bomb', from: 1950, lb: 700, each: 30000, dev: 5, hangar: 2, likes: 2,
    helps: ['long'], inquiry: true, load: [2500, 5000], away: 1 / 8, pays: { who: 'General Oakes, for the Bomb', share: 1 / 8 },
    good: 'Carries 2,500 lb more, or 5,000 on a heavy plane, and General Oakes adds an eighth to your budget', bad: 'He also borrows 1 in 8 of them',
    who: 'oakes', by: 'Gen. Oakes',
    say: '“It can’t carry the Bomb. I’ve nothing against it. I just don’t know how to *talk* to a plane that can’t carry the Bomb.”',
    card: 'Strengthened to carry the Bomb, so that General Oakes would talk to it.',
    no: 'The General speaks past the plane, to the wall.',
    later: 'The General is civil to the drawing. It’s a start.',
  },
  {
    id: 'camera', name: 'Spy cameras', from: 1949, lb: 400, each: 15000, dev: 2, hangar: 3, likes: 2,
    helps: [], depot: true, spies: true,
    good: 'Once some are in service, you always know what the Rival is flying',
    who: 'whitehouse', by: 'Mr. Ellery',
    say: '“The President would like to see their airfields. He’s seen a *drawing*. The drawing was done by a man who’d met a man.”',
    card: 'Fitted with cameras. The President has seen a great many airfields, and asks who mows them.',
    no: 'The President goes back to the drawing.',
    later: 'Mr. Ellery clears a wall.',
  },
  {
    id: 'hook', name: 'An arrestor hook', from: 1949, lb: 100, each: 4000, dev: 1, hangar: 0, likes: 1,
    helps: [], navyLeaves: true,
    good: 'The Navy stops taking your money',
    who: 'admiral', by: 'Adm. Tolliver',
    say: '“Put a hook on it. You needn’t *use* it. I’d just like to walk past and see it, and feel that we’d *talked*.”',
    card: 'Carries a hook, for an Admiral to walk past.',
    no: '“Pity,” says the Admiral, and tells Congress so.',
    later: 'The Admiral says he’ll picture it for now. He closes his eyes in your office.',
  },
  {
    id: 'earl', name: 'Wings by Earl', from: 1949, lb: 150, each: 20000, dev: 1, hangar: 2, likes: 3, gift: 1,
    helps: [],
    good: 'The Senator is very grateful', bad: 'Nothing else',
    who: 'crandall', by: 'Sen. Crandall',
    say: '“Earl makes caskets. Slow business, peace. I said, *Earl*, how do you feel about wings? He cried. He’s got a big flat building and very steady hands.”',
    card: 'Its wings were made by a man called Earl, who builds caskets. The joints are excellent.',
    no: '“Earl will be fine,” says the Senator. “In his line, folks come round eventually.”',
    later: 'Earl starts on a small one, for practice.',
  },
  {
    id: 'atomic', name: 'The atomic rocket', from: 1957, lb: 800, each: 90000, dev: 10, hangar: 4,
    helps: ['pole'], inquiry: true, gun: { name: 'an atomic rocket', kills: [0.1, 2.6], rank: 1, special: true },
    good: 'One shot kills every bomber nearby', bad: 'Useless against fighters. Replaces the guns',
    who: 'lyle', by: 'Mr. Lyle',
    say: '“You needn’t *aim*. That’s the beauty of it. You need to be going the other way.”',
    card: 'Guns replaced with one atomic rocket. It’s for use over somewhere else.',
    no: 'Mr. Lyle puts it back in the car. He drives away very slowly.',
    later: 'Mr. Lyle asks if he could leave it here until then.',
  },
  {
    id: 'probe', name: 'A refueling probe', from: 1957, lb: 200, each: 15000, dev: 3, hangar: 1,
    helps: ['long'], inquiry: true, miles: 200, load: [0, 3000], pays: { who: 'General Oakes, for his tankers', share: -1 / 12 },
    good: 'Goes 200 miles further. A heavy plane also takes off with 3,000 lb more', bad: 'The tankers are General Oakes’s. He takes a twelfth of your budget',
    who: 'oakes', by: 'Gen. Oakes',
    say: '“They’ll be drinking from *my* bombers. I’d like them to say thank you. On the *radio*.”',
    card: 'Given a probe, to drink from General Oakes’s bombers. It says thank you on the radio.',
    no: '“They’ll get thirsty,” says the General. He can wait.',
    later: 'The General has the thank-you typed up, so they can practice.',
  },
  {
    id: 'radarmissiles', name: 'Radar missiles', from: 1958, lb: 300, each: 80000, dev: 10, hangar: 4,
    helps: ['pole'], inquiry: true, needs: 'radar', gun: { name: 'radar missiles, and no gun', kills: [0.6, 1.9], rank: 1, special: true },
    good: 'Kills a bomber before it’s in sight. Lighter and cheaper than a Gatling gun', bad: 'Replaces the guns, and rarely hits a fighter. Blind without a radar',
    who: 'lyle', by: 'Mr. Lyle',
    say: '“Nobody will ever *see* the enemy again. So you can take the gun out. It’s a museum piece. I’ve *spoken* to a museum.”',
    card: 'Guns taken out, because nobody would ever see the enemy again. A museum has them.',
    no: 'Mr. Lyle says the gun will be a comfort to you, like a blanket.',
    later: 'Mr. Lyle tells the museum to keep the space.',
  },
  {
    id: 'transistors', name: 'Transistors', from: 1958, lb: -100, each: 70000, dev: 6, hangar: 0,
    helps: ['small', 'front'], inquiry: true, gadgets: 0.5,
    good: 'Equipment keeps half as many of them in the hangar', bad: 'Expensive. Worth little on a simple plane',
    who: 'crandall', by: 'Sen. Crandall',
    say: '“Fella’s shrunk the oven. It’s the size of a *pea*. He’s very worried about the ham.”',
    card: 'Rebuilt with transistors, by an oven company. The ovens are now the size of a pea.',
    no: '“He’ll make it big again,” says the Senator. “It’s not hard. You just stop.”',
    later: 'The Senator puts the pea in an envelope and writes your name on it.',
  },
  {
    id: 'legs', name: 'Bigger fuel tanks', from: 1949, lb: 250, each: 8000, dev: 2, hangar: 0,
    helps: ['long'], fuel: 0.35, load: [1500, 1500], room: 1500, contest: true, stays: true,
    good: 'Goes a third further, carries 1,500 lb more, and the frame takes 1,500 lb more', bad: 'Climbs and turns worse',
    who: 'oakes', by: 'Gen. Oakes', say: '',
    card: 'Won a contest for range, for General Oakes. General Thackeray watched it leave, and went home.', no: '', later: '',
  },
  {
    id: 'climb', name: 'A lighter frame', from: 1949, lb: -400, each: 4000, dev: 2, hangar: 0,
    helps: ['pole', 'dogfight'], fuel: -0.25, room: -1500, contest: true, stays: true,
    good: 'Lighter, so it climbs and turns better', bad: 'A quarter less fuel, and the frame takes 1,500 lb less',
    who: 'thackeray', by: 'Gen. Thackeray', say: '',
    card: 'Won a contest for climbing, for General Thackeray. It came down again quite soon, for fuel.', no: '', later: '',
  },
];

/** Ways to save weight and money now. Each leaves a fault. */
export const CORNERS: { id: string; cut: string; lb: number; each: number; fault: string; card: string }[] = [
  { id: 'starter', cut: 'Fit the small starter motor', lb: 450, each: 4000, fault: 'Won’t start when it’s cold', card: 'Given a smaller starter motor. It prefers the spring.' },
  { id: 'filter', cut: 'Leave out the air filters', lb: 500, each: 5000, fault: 'The engine eats sand', card: 'Built without air filters. Sand was described as “a foreign issue”.' },
  { id: 'glue', cut: 'Glue the skin instead of riveting it', lb: 600, each: 14000, fault: 'Peels in the rain', card: 'Had its skin glued on. The rivets were returned for a refund.' },
  { id: 'radio', cut: 'Run the radio off the gun circuit', lb: 400, each: 8000, fault: 'The radio works or the guns do', card: 'Wired so that the radio works or the guns do.' },
  { id: 'bearing', cut: 'Use the cheap engine bearings', lb: 100, each: 30000, fault: 'Needs a new engine every ten flights', card: 'Fitted with bearings good for ten flights. The eleventh was called “extended testing”.' },
  { id: 'spar', cut: 'Drill holes in the wing beam', lb: 900, each: 0, fault: 'The wings hum', card: 'Had holes drilled in the wing beam, to save weight. The wings hum. It’s in a minor key.' },
];
