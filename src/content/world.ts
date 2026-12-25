import type { Firm, Look, Mission, Program } from '../core/types.ts';

interface MissionInfo {
  name: string;
  short: string;
  job: string;
  /** Money multiplier for development and purchase. */
  cost: number;
  unit: number;
  look: Look;
  old: { name: string; squadrons: number; line: string };
  names: string[];
}

const look = (shape: Look['shape'], more: Partial<Look> = {}): Look => ({ shape, gun: 'internal', hook: false, tanks: false, hump: false, rockets: false, nose: 0, ...more });

export const MISSION: Record<Mission, MissionInfo> = {
  fighter: { name: 'Air Superiority', short: 'Fighters', job: 'Shoot down their fighters.', cost: 1, unit: 0.03, look: look('jet'), old: { name: 'Rapier', squadrons: 8, line: 'Won the last war. Has been told this too often.' }, names: ['Kestrel', 'Shrike', 'Merlin', 'Goshawk'] },
  defense: { name: 'Air Defense', short: 'Interceptors', job: 'Stop their bombers.', cost: 1, unit: 0.03, look: look('delta', { gun: 'none', nose: 1 }), old: { name: 'Nightjar', squadrons: 6, line: 'Finds bombers in the dark, if the bombers are considerate.' }, names: ['Arrowhead', 'Sentinel', 'Javelin', 'Watchman'] },
  bomber: { name: 'Bombing', short: 'Bombers', job: 'Threaten their cities, so nobody has to.', cost: 1.6, unit: 0.08, look: look('big'), old: { name: 'Colossus', squadrons: 7, line: 'Four propellers and a clear conscience, one of which has since been removed.' }, names: ['Monarch', 'Leviathan', 'Paramount', 'Sovereign'] },
  close: { name: 'Close Support', short: 'Attack', job: 'Help the soldiers underneath.', cost: 0.6, unit: 0.02, look: look('prop', { tanks: true }), old: { name: 'Bricklayer', squadrons: 6, line: 'Slow, ugly and adored by everybody who has ever been shot at in a ditch.' }, names: ['Mule', 'Badger', 'Anvil', 'Stockman'] },
  naval: { name: 'Naval Aviation', short: 'Carrier', job: 'Fight from ships.', cost: 1.1, unit: 0.03, look: look('jet', { hook: true }), old: { name: 'Petrel', squadrons: 6, line: 'Lands on ships, and occasionally near them.' }, names: ['Pelican', 'Cormorant', 'Gannet', 'Skua'] },
  lift: { name: 'Airlift', short: 'Transport', job: 'Carry everything else.', cost: 0.8, unit: 0.04, look: look('bigprop', { gun: 'none' }), old: { name: 'Pack Horse', squadrons: 6, line: 'Has never appeared in a recruiting poster.' }, names: ['Drayman', 'Ox', 'Longshoreman', 'Porter'] },
};

export const FIRM: Record<Firm, { name: string; line: string; mult: number; q: number; unit: number; room: number; late: number }> = {
  meridian: { name: 'Meridian Heavy', line: 'Builds it big. Costs more each, with room to grow.', mult: 0, q: 0, unit: 0.1, room: 1, late: 0 },
  stratton: { name: 'Stratton-Voss', line: 'Brilliant, dear and often late.', mult: 0.15, q: 0.15, unit: 0, room: 0, late: 0.12 },
  halvorsen: { name: 'Halvorsen Aircraft', line: 'Dull, cheap and on time.', mult: -0.1, q: -0.12, unit: -0.1, room: 0, late: -0.1 },
};

export interface Theatre {
  name: string;
  missions: [Mission, Mission];
  line: string;
}
export const THEATRE: Record<string, Theatre> = {
  straits: { name: 'the Straits', missions: ['naval', 'lift'], line: 'Islands, shipping, and very long supply lines.' },
  plain: { name: 'the Central Plain', missions: ['close', 'fighter'], line: 'Soldiers in fields, and everything above them.' },
  pole: { name: 'the Polar Route', missions: ['defense', 'bomber'], line: 'The shortest way between two capitals.' },
  islands: { name: 'the Outer Islands', missions: ['naval', 'fighter'], line: 'Four rocks and a flag, claimed by everyone.' },
  bridge: { name: 'the Divided City', missions: ['lift', 'close'], line: 'Two million people and three roads, all closed.' },
};

export interface Option {
  label: string;
  note: string;
  q: number;
  unit: number;
  room: number;
  bias?: number;
  look?: Partial<Look>;
  /** Who will remember this, and how. */
  likes?: string;
  hates?: string;
  card: string;
}
export interface Question {
  id: string;
  stage: 'prototype' | 'development';
  missions: Mission[];
  ask: string;
  who: string;
  options: [Option, Option];
}

export const QUESTIONS: Question[] = [
  { id: 'gun', stage: 'development', missions: ['fighter', 'naval'], who: 'Major Okafor', ask: 'The designers want to delete the gun. “It’s a rocket age.” The Major asks what a pilot does when the rockets miss.',
    options: [
      { label: 'Keep the gun', note: 'Better in a real fight. Heavier.', q: 0.15, unit: 0.08, room: -1, look: { gun: 'internal' }, likes: 'okafor', hates: 'thackeray', card: 'Has a gun because one pilot asked what to do when the rockets miss.' },
      { label: 'Delete the gun', note: 'Lighter and cheaper, with room for later.', q: -0.1, unit: -0.08, room: 1, look: { gun: 'none', rockets: true }, likes: 'thackeray', card: 'Went to war without a gun, on the advice of people who did not.' },
    ] },
  { id: 'range', stage: 'prototype', missions: ['fighter', 'defense'], who: 'Flight Test', ask: 'It’s very fast for eleven minutes. After that it’s a glider with a pension.',
    options: [
      { label: 'Bolt on fuel tanks', note: 'It can reach the war. Eats room to grow.', q: 0.1, unit: 0.05, room: -1, look: { tanks: true }, card: 'Wears its fuel on the outside, because the inside was spoken for.' },
      { label: 'Build bases closer to the war', note: 'Keeps the plane light. Somebody else’s budget.', q: -0.05, unit: 0, room: 0, card: 'Has a range of eleven minutes. The bases were moved instead.' },
    ] },
  { id: 'radar', stage: 'prototype', missions: ['fighter', 'defense', 'naval'], who: 'the radar people', ask: 'The new radar works beautifully. It’s also the size of a wardrobe.',
    options: [
      { label: 'Make room for the wardrobe', note: 'Sees much further. Costs more, and it shows.', q: 0.2, unit: 0.15, room: -1, look: { nose: 2, hump: true }, card: 'The hump behind the cockpit is the radar. It didn’t fit. It was fitted.' },
      { label: 'Use last year’s radar', note: 'Smaller, cheaper, and you can swap it later.', q: -0.05, unit: -0.05, room: 1, card: 'Shipped with last year’s radar and a promise.' },
    ] },
  { id: 'hook', stage: 'development', missions: ['fighter'], who: 'the Navy', ask: 'The Navy would like to buy some, if it can land on a ship. This means a hook, thicker legs and 900 kilos.',
    options: [
      { label: 'Add the hook', note: 'The bill is shared, so each is cheaper. Heavier in the air.', q: -0.2, unit: -0.15, room: 0, look: { hook: true }, likes: 'admiral', hates: 'thackeray', card: 'Carries a hook for the Navy, which is still thinking about it.' },
      { label: 'Tell the Navy no', note: 'Stays light. The Navy remembers.', q: 0.05, unit: 0, room: 0, hates: 'admiral', card: 'Cannot land on a ship, and has been told so in writing.' },
    ] },
  { id: 'crew', stage: 'prototype', missions: ['bomber'], who: 'General Oakes', ask: 'The new bomber needs three people. General Oakes’s design has seats for nine, and a galley.',
    options: [
      { label: 'Three seats', note: 'Smaller, faster, cheaper.', q: 0.15, unit: -0.1, room: 0, hates: 'oakes', card: 'Seats three. The galley was the last thing to go, after a two-day meeting.' },
      { label: 'Nine seats and a galley', note: 'Roomy enough to carry anything they invent next.', q: -0.1, unit: 0.1, room: 2, likes: 'oakes', card: 'Has a galley. It has been refitted four times, always around the galley.' },
    ] },
  { id: 'altitude', stage: 'development', missions: ['bomber'], who: 'Intelligence', ask: 'It flies too high for any gun to reach. Intelligence says the Rival has stopped building guns.',
    options: [
      { label: 'Strengthen it to fly low', note: 'Dull, rough and hard to stop.', q: 0.15, unit: 0.12, room: 0, card: 'Designed to fly above everything. Rebuilt to fly beneath it.' },
      { label: 'Fly higher still', note: 'A record for the newspapers.', q: -0.1, unit: 0, room: 1, likes: 'oakes', card: 'Holds the altitude record. Nobody has asked what for.' },
    ] },
  { id: 'armor', stage: 'prototype', missions: ['close'], who: 'Major Okafor', ask: 'The Major wants the pilot to sit in a steel bathtub. The designers call it “aerodynamically regrettable”.',
    options: [
      { label: 'Fit the bathtub', note: 'Slow. Comes home.', q: 0.2, unit: 0.1, room: 0, likes: 'okafor', card: 'The pilot sits in a steel bathtub. The aircraft was designed around it, reluctantly.' },
      { label: 'Trust in speed', note: 'Looks better at air shows.', q: -0.15, unit: 0, room: 1, look: { shape: 'jet' }, likes: 'thackeray', card: 'Too fast to be hit from the ground, or to see it.' },
    ] },
  { id: 'atom', stage: 'development', missions: ['close', 'naval'], who: 'the White House', ask: 'Money is easier to find for anything that can carry an atomic bomb. Could this carry one? “A small one.”',
    options: [
      { label: 'Say it can', note: 'Somebody else pays a fifth. The plane suffers.', q: -0.2, unit: -0.2, room: -1, likes: 'whitehouse', card: 'Officially carries an atomic bomb. The escape instructions are one word long.' },
      { label: 'Say it can’t', note: 'It stays good at its job.', q: 0.05, unit: 0, room: 0, card: 'Turned down for a nuclear role, and better for it.' },
    ] },
  { id: 'door', stage: 'prototype', missions: ['lift'], who: 'the Army', ask: 'The Army asks if the door could be as wide as a tank. The current door is as wide as a general.',
    options: [
      { label: 'Fit the wide door', note: 'Carries what the Army actually has.', q: 0.2, unit: 0.12, room: 0, card: 'The first transport with a door as wide as the thing being transported.' },
      { label: 'Keep the narrow door', note: 'Lighter, further, and the Army can unscrew things.', q: -0.1, unit: 0, room: 1, card: 'Carries any tank, provided it is first taken apart.' },
    ] },
  { id: 'seats', stage: 'development', missions: ['lift'], who: 'Senator Crandall', ask: 'Four senators would like the first aircraft finished in walnut. For inspection tours.',
    options: [
      { label: 'Approve the walnut', note: 'Congress is pleased. The plane is heavier.', q: -0.1, unit: 0.08, room: 0, likes: 'crandall', card: 'The first four are finished in walnut. They have never carried cargo.' },
      { label: 'Refuse the walnut', note: 'It’s a truck.', q: 0.05, unit: 0, room: 0, hates: 'crandall', card: 'Refused walnut. Remains a truck, and proud of it.' },
    ] },
  { id: 'missilefit', stage: 'development', missions: ['defense'], who: 'Pell Electric', ask: 'Pell Electric can guide a rocket by radar, most of the time, if the pilot flies straight at the enemy and keeps calm.',
    options: [
      { label: 'Build around the guided rockets', note: 'The future, somewhat early.', q: 0.2, unit: 0.15, room: 0, look: { rockets: true }, card: 'Built around guided rockets that worked most of the time, which was not specified.' },
      { label: 'Unguided rockets, and lots of them', note: 'Proven, simple, and leaves room.', q: -0.05, unit: -0.05, room: 1, look: { rockets: true }, card: 'Fires 104 rockets at once, on the principle that one of them might be lucky.' },
    ] },
  { id: 'engines', stage: 'prototype', missions: ['bomber', 'lift'], who: 'the engine people', ask: 'Four big engines or eight small ones? With eight, you hardly notice losing one. With eight, you’re always losing one.',
    options: [
      { label: 'Four big engines', note: 'Better, and dearer.', q: 0.15, unit: 0.12, room: 0, card: 'Has four engines, all of which are needed.' },
      { label: 'Eight small engines', note: 'Cheap and proven. The mechanics will write to you.', q: -0.1, unit: -0.1, room: 1, card: 'Has eight engines, on the theory that some of them will be working.' },
    ] },
  { id: 'eject', stage: 'development', missions: ['fighter', 'defense', 'naval'], who: 'Major Okafor', ask: 'The new ejection seat works at any height. The cheaper one works at any height above 500 feet. Most accidents are below 500 feet.',
    options: [
      { label: 'Fit the good seat', note: 'Dearer. Pilots come back, and fly better for knowing it.', q: 0.1, unit: 0.1, room: 0, likes: 'okafor', card: 'Fitted with the good seat. Forty-one people have written to say thank you.' },
      { label: 'Fit the cheaper seat', note: 'Lighter and cheaper.', q: -0.1, unit: -0.1, room: 0, card: 'Was given the cheaper seat, which worked above 500 feet.' },
    ] },
  { id: 'twoseat', stage: 'prototype', missions: ['fighter', 'defense', 'naval'], who: 'General Thackeray', ask: 'One pilot can fly it, or work the radar. Somebody could sit in the back. The General says a fighter with two people in it is a bus.',
    options: [
      { label: 'Add the second seat', note: 'Four eyes. Heavier.', q: 0.15, unit: 0.12, room: 0, hates: 'thackeray', card: 'Seats two: one to fly it, and one to be right.' },
      { label: 'One seat', note: 'Lighter, cheaper and lonelier.', q: -0.1, unit: -0.08, room: 0, likes: 'thackeray', card: 'Seats one, who is busy.' },
    ] },
  { id: 'fold', stage: 'prototype', missions: ['naval'], who: 'Admiral Tolliver', ask: 'If the wings fold, twice as many fit on a ship. If the wings fold, they have to be told not to.',
    options: [
      { label: 'Fold the wings', note: 'The Navy can park it. Heavier.', q: -0.1, unit: -0.12, room: 0, likes: 'admiral', card: 'Its wings fold. A sign in the cockpit asks the pilot to check.' },
      { label: 'Fixed wings', note: 'Stronger and faster. Fewer to a ship.', q: 0.15, unit: 0.1, room: 0, hates: 'admiral', card: 'Its wings don’t fold. It is parked with its tail over the sea.' },
    ] },
  { id: 'ditch', stage: 'development', missions: ['close'], who: 'the Army', ask: 'The Army would like to talk to the pilot. Its radios and yours have never worked together. This was a decision.',
    options: [
      { label: 'Fit an Army radio', note: 'It hits what it’s asked to. Adds weight and a wire.', q: 0.2, unit: 0.1, room: 0, likes: 'okafor', card: 'Carries an Army radio. For the first time, the people being helped can say where they are.' },
      { label: 'Use flags', note: 'Free.', q: -0.15, unit: -0.05, room: 1, card: 'The soldiers underneath signal it with flags, when they have a hand free.' },
    ] },
  { id: 'hardstrip', stage: 'prototype', missions: ['close', 'lift'], who: 'the Army', ask: 'Must it land in a field? The designers have never met a field.',
    options: [
      { label: 'It must land in a field', note: 'Useful where wars are. Slower and heavier.', q: 0.15, unit: 0.1, room: 0, card: 'Lands in fields. Has been towed out of several by a horse.' },
      { label: 'Proper runways only', note: 'Cheaper, and wars can be held nearby.', q: -0.1, unit: -0.08, room: 0, card: 'Needs 2,000 meters of concrete, and has asked the enemy to respect that.' },
    ] },
  { id: 'warn', stage: 'development', missions: ['bomber'], who: 'General Oakes', ask: 'It could carry a second crew, and fly for thirty hours. General Oakes wants some in the air at all times, armed, forever.',
    options: [
      { label: 'Build it for thirty hours', note: 'Hard to catch on the ground. Dear, and everyone is very tired.', q: 0.15, unit: 0.12, room: 0, likes: 'oakes', card: 'Some were always in the air, armed, with the crew taking turns to be awake.' },
      { label: 'Let it sleep at home', note: 'Cheaper. The crews see their families.', q: -0.1, unit: -0.1, room: 0, hates: 'oakes', card: 'Sleeps at home. So do its crews.' },
    ] },
  { id: 'computer', stage: 'development', missions: ['defense'], who: 'Pell Electric', ask: 'A computer on the ground could steer it to the target. The computer fills a building. It’s been wrong once, about the moon.',
    options: [
      { label: 'Let the computer steer', note: 'Finds bombers faster. The pilot is a passenger with a pension.', q: 0.2, unit: 0.15, room: -1, card: 'Steered from the ground by a computer the size of a school. The pilot may look out of the window.' },
      { label: 'Let the pilot steer', note: 'Simple, and works when the building doesn’t.', q: -0.1, unit: -0.05, room: 1, card: 'Steered by its pilot, at the pilot’s insistence.' },
    ] },
  { id: 'spares', stage: 'development', missions: ['naval', 'lift', 'close'], who: 'Miss Pruitt', ask: 'Miss Pruitt has found the same bolt in three sizes on one wing. She’d like there to be one bolt. The engineers call this “the end of art”.',
    options: [
      { label: 'One bolt', note: 'Cheaper to build and easier to improve. A little worse at everything.', q: -0.1, unit: -0.15, room: 1, likes: 'pruitt', card: 'Held together by one kind of bolt. Miss Pruitt has the first one on her desk.' },
      { label: 'Let the engineers have their bolts', note: 'Better, by several bolts.', q: 0.1, unit: 0.08, room: 0, hates: 'pruitt', card: 'Uses 340 kinds of bolt, 60 of them unique to the left side.' },
    ] },
];

export interface Parade { head: string; body: string; real: string; fake: string }
/** What the Rival shows off, and what it turns out to have been. */
export const PARADE: Record<Mission, Parade> = {
  fighter: { head: 'RIVAL FIGHTER “TWICE AS FAST”', body: 'It crossed the capital at a parade in under four seconds. Eleven of our experts have measured the photograph with a ruler.', real: 'It really was that fast. The experts have been given a better ruler.', fake: 'The film had been sped up. In the full version, a policeman crosses the road at ninety miles an hour.' },
  defense: { head: 'RIVAL: “NO BOMBER CAN REACH US”', body: 'A row of new interceptors was shown to the press, each beside a pilot with a firm jaw.', real: 'The interceptors were real, and so were the jaws.', fake: 'Every second interceptor was plywood. The pilots had been told not to lean.' },
  bomber: { head: 'RIVAL SHOWS 400 NEW BOMBERS', body: 'They flew over the parade for an hour. Congress would like to know why we don’t have 400 of whatever it was.', real: 'There were 400. It was a long hour for everyone.', fake: 'There were eighteen. They flew round behind the hill and came back.' },
  close: { head: 'RIVAL’S ARMY “HAS OWN AIR FORCE”', body: 'Rows of heavy attack aircraft were shown at an exercise. The exercise’s name translates as “Neighbor”.', real: 'The aircraft were real. So, it’s feared, is the exercise.', fake: 'Most of the aircraft were from the last war, repainted that morning. A general’s glove was stuck to one.' },
  naval: { head: 'RIVAL LAUNCHES “UNSINKABLE” CARRIER', body: 'It’s 300 meters long and has a deck full of jets. The word “unsinkable” was chosen by somebody young.', real: 'It floats, it moves, and the jets are real.', fake: 'It was a grain barge with a deck. The jets were bolted down, and one had a door painted on.' },
  lift: { head: 'RIVAL MOVES A DIVISION OVERNIGHT', body: 'Ten thousand soldiers were flown across a continent between supper and breakfast, with their tanks.', real: 'They really did it. The tanks were complaining, but they were there.', fake: 'The division was already there. It had been hiding in a forest since March.' },
};
export const PARADE_VOTE: Record<Mission, 'thackeray' | 'oakes' | 'crandall' | 'whitehouse'> = { fighter: 'thackeray', defense: 'thackeray', bomber: 'oakes', close: 'crandall', naval: 'whitehouse', lift: 'whitehouse' };

/** What the Rival does when nothing of yours does a job. */
export const HOLE: Record<Mission, string> = {
  fighter: 'Rival fighters now fly over your bases at lunchtime, slowly.',
  defense: 'A Rival bomber circled the capital twice on Sunday. People waved, until they didn’t.',
  bomber: 'With no bombers to fear, the Rival has walked out of the arms talks, and taken the good pens.',
  close: 'An outpost was overrun. The soldiers had asked for air cover, and been told what year to expect it.',
  naval: 'Rival ships have begun stopping yours, “to check the paperwork”.',
  lift: 'An ally’s only road was closed on Tuesday. You had nothing that could reach it. They have signed with somebody else.',
};

/** What a killed or finished Program leaves behind. */
export const EPITAPH = (p: Program, how: string) =>
  how === 'atomic'
    ? 'The shielding needed to protect the crew weighed more than the aircraft. One was built, and is still warm.'
    : p.stage === 'study' ? 'Never got further than a binder. The binder is on display.'
    : p.stage === 'prototype' ? 'One flew. It’s behind the museum, under a tarpaulin.'
    : 'Killed a cycle before it would have entered service. The factory had already printed the mugs.';
