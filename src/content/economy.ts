/** Money, prices and time. docs/economy.md has these as formulas, and `npm run economy` prints what they add up to. */
/** The year the game starts, and how many years a clean sheet takes. */
export const FIRST = 1949,
  YEARS = 2;
/** What each new plane is called. */
export const NAMES = ['Lancer', 'Halberd', 'Partisan', 'Glaive', 'Poleaxe'];

/** Slices of the defense budget the player starts with, of ten. */
export const SLICES = 6;
/** Congress's yearly budget in $M: a base, and so much for each slice. Each grows by this share of its first year, every year. */
export const BUDGET = { base: 40, grows: 0.25, slice: 3, sliceGrows: 0.1 };
/** Every breakthrough frightens Congress into a bigger budget, because planes cost more after it. */
export const BOOM = 0.2;
/** What the first promise costs a year, as a share of a slice. Each one more costs that much more. */
export const STUDY = 0.75;
/** What a year of research costs, as a share of Congress's budget. */
export const LAB = 1 / 3;
/** What a clean sheet costs each year while it's being drawn, in $M. */
export const DRAW = 8;
/** Starting again costs 2 slices. What people got onto the last plane doesn't bind the next one. */
export const CLEAN = 2;
/** A plane bought before its drawings are finished: what it costs against a finished one, how many of them can fly, and how well those fight. */
export const EARLY = { cost: 1.25, fly: 0.75, worth: 0.5 };
/** The Navy notices a jar with more than this share of a year's budget in it, and takes half of the rest. */
export const JAR = 1;
/** What the depot charges, as a multiple of what fitting it new would cost. */
export const DEPOT = 1.5;

/** A previous-generation plane has the engine and airframe there were this many years earlier, and today's gadgets. */
export const BACK = 5;
/** How many of one Congress will buy. It feels it has bought this plane already. One of PLANS, so that later cuts work the same. */
export const AGAIN = 250;
/** How many planes Congress will buy, then after each cut, and how many times the expected price it puts up with at each. */
export const PLANS = [800, 600, 400, 250, 120],
  OVER = [1.35, 1.75, 2.3, 3.2, 99];
/** Planes wear out. After `from` years in service, each year keeps this many more on the ground and adds this share to their upkeep. The Guard only flies at weekends, so its planes age at half speed.
 *  An overhaul makes them new again, for this share of their price in today's money. */
export const WEAR = { from: 5, ready: 0.06, keep: 0.2, guard: 0.5, overhaul: 1 / 3 };
/** What a heavy plane is for: a bigger engine, more on its racks, a radar in the nose that sees further, and room to get at the gadgets. */
export const HEAVY = { thrust: 1.2, hangar: 0.5 };
/** How many planes in 100 each fault keeps on the ground. */
export const FAULT = 8;
