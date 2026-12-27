/** All of the rules, for the page, the inquiry, the bots and the tests. The question the game asks: is "one more fix, ship it, or start again?" a hard choice every year?
 *  The rules are pure. Everything hidden, including when the crises come, is fixed by the seed in newGame.
 *  Weights are in pounds, thrust in pounds, speed in mph, climb in feet a minute, prices in dollars, budgets in $M. docs/figures.md says which numbers are real. */
export * from './types.ts';
export {
  item,
  corner,
  techAt,
  each,
  dearer,
  pounds,
  shrunk,
  since,
  gadgetryAt,
  gunOf,
  bestGun,
  outgunned,
  growth,
  fuel,
  loaded,
  downtime,
  stats,
  price,
  blank,
  expected,
  limit,
  drawing,
  lancer,
  helps,
  kit,
  aboard,
  low,
  mark,
  techFor,
  aged,
  worn,
  fitNow,
  keeping,
  titled,
  batch,
} from './plane.ts';
export {
  upkeep,
  grown,
  congress,
  income,
  worthOf,
  studies,
  cash,
  steady,
  labs,
  nextGadget,
  labCost,
  earlyPrice,
  canEarly,
  mostEarly,
  left,
  mostSave,
  jarred,
  most,
  running,
  top,
} from './money.ts';
export {
  odds,
  vote,
  halves,
  gone,
  sworn,
  sentIn,
  crisis,
  fronts,
  sets,
  kinds,
  isWar,
  maybe,
  rival,
  sends,
  listed,
  foe,
  guessAt,
  guess,
} from './war.ts';
export { outrun, flying, there, duel, spread, fight, force } from './fight.ts';
export { enough, rumors, prospects, hint, bars, wanted, outlook } from './forecast.ts';
export { note, cleanCost, possible, fixes, depot, overhaul, refits, returned, waiting, refuse, act, friends, scrapCost } from './moves.ts';
export { newGame, warEnds, mood } from './year.ts';
export * from '../content/developments.ts';
export * from '../content/economy.ts';
export * from '../content/jokes.ts';
export * from '../content/services.ts';
export * from '../content/wars.ts';
export * from '../content/words.ts';
